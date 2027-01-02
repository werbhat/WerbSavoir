---
id: SAV-09-025
titre: Durcir AD CS - les failles de configuration ESC
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Élevé
public: expert
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Certified Pre-Owned - Abusing Active Directory Certificate Services"
    organisme: SpecterOps
    version: "édition 2022"
    date: 2022-06
    url: https://specterops.io/wp-content/uploads/sites/3/2022/06/Certified_Pre-Owned.pdf
  - titre: "Certificates security posture assessments (Defender for Identity)"
    organisme: Microsoft
    version: "page"
    date: 2026-07-02
    url: https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates
  - titre: "KB5005413 - Mitigating NTLM Relay Attacks on Active Directory Certificate Services (AD CS)"
    organisme: Microsoft
    version: "KB5005413"
    date: 2026-09-17
    url: https://support.microsoft.com/en-us/servicing/os/windows-server/2021/07/kb5005413-mitigating-ntlm-relay-attacks-on-active-directory-certificate-services-ad-cs
  - titre: "KB5014754 - Certificate-based authentication changes on Windows domain controllers"
    organisme: Microsoft
    version: "KB5014754"
    date: 2026-10-29
    url: https://support.microsoft.com/en-us/servicing/os/windows-server/2022/05/kb5014754-certificate-based-authentication-changes-on-windows-domain-controllers
  - titre: "Privilege Escalation (wiki Certipy)"
    organisme: Certipy
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/ly4k/Certipy/wiki/06-%E2%80%90-Privilege-Escalation
  - titre: "Locksmith (README)"
    organisme: Jake Hildreth
    version: "page consultée le 2026-12-26"
    date: 2026-12-26
    url: https://github.com/jakehildreth/Locksmith
  - titre: "Securing PKI - Appendix C - Delegating Active Directory PKI Permissions"
    organisme: Microsoft
    version: "page"
    date: 2016-08-31
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/dn786430(v=ws.11)
  - titre: "Points de contrôle Active Directory"
    organisme: ANSSI (CERT-FR)
    version: "page consultée le 2026-12-26"
    date: 2026-12-26
    url: https://www.cert.ssi.gouv.fr/uploads/ad_checklist.html
  - titre: "[MS-CRTD] msPKI-Certificate-Name-Flag Attribute"
    organisme: Microsoft
    version: "page"
    date: 2026-08-24
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-crtd/1192823c-d839-4bc3-9b6b-fa8c53507ae1
  - titre: "Certificate Requirements and Enumeration (smart cards)"
    organisme: Microsoft
    version: "page"
    date: 2024-10-29
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/smart-cards/smart-card-certificate-requirements-and-enumeration
  - titre: "Extended Protection for Authentication Overview"
    organisme: Microsoft
    version: "page"
    date: 2017-03-30
    url: https://learn.microsoft.com/en-us/dotnet/framework/wcf/feature-details/extended-protection-for-authentication-overview
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcir AD CS : les failles de configuration ESC

## L'essentiel en 3 lignes
- Une autorité mal réglée permet à un simple utilisateur de devenir **administrateur du domaine**, sans exploiter de bogue.
- Les chercheurs ont numéroté ces erreurs **ESC1, ESC2…** ; la plupart se corrigent par un réglage.
- Priorités : modèles trop ouverts, inscription web en HTTP, correspondance certificat-compte.

## Fonctionnement
Le document de référence est *Certified Pre-Owned* de SpecterOps [S1]. Microsoft reprend ces numéros dans ses évaluations [S2].

| Numéro | Faiblesse | Correction |
|---|---|---|
| **ESC1** | Le demandeur choisit le nom, sur un modèle d'authentification | Nom construit depuis l'annuaire, ou approbation |
| **ESC2** | Modèle sans usage défini, ou « tout usage » | Usage précis |
| **ESC3** | Agent d'inscription ouvert à tous | Restreindre les agents |
| **ESC4** | Modèle modifiable par des comptes ordinaires | Revoir les droits et le propriétaire |
| **ESC6** | Drapeau `EDITF_ATTRIBUTESUBJECTALTNAME2` sur l'autorité | Le retirer |
| **ESC7** | Droits de gestion de l'autorité trop larges | Les réserver aux administrateurs PKI |
| **ESC8** | Inscription web qui accepte NTLM sans protection | La supprimer, ou HTTPS et protection étendue |
| **ESC11** | Inscription RPC sans chiffrement exigé | Activer `IF_ENFORCEENCRYPTICERTREQUEST` |
| **ESC15** | Stratégies d'application arbitraires (CVE-2024-49019) | Mettre à jour, revoir les modèles de version 1 |

**Correspondance forte** : depuis les mises à jour de mai 2022, le contrôleur de domaine cherche un lien solide entre certificat et compte. Le refus des liens faibles est devenu le réglage par défaut en février 2025, et la clé de registre qui permettait de revenir en arrière n'est plus prise en charge depuis septembre 2025 [S4]. Les événements **39, 40 et 41** signalent les certificats à corriger.

### Pourquoi un certificat peut ouvrir le domaine

Dans Active Directory, un certificat portant un usage d'authentification permet d'obtenir un ticket Kerberos, **comme un mot de passe** ([[Kerberos_et_NTLM]]).

> **Quels usages exactement ? Les sources divergent.** La page de Microsoft sur les cartes à puce écrit que le contrôleur vérifie par défaut l'usage *Ouverture de session par carte à puce* [S10]. Les auteurs de Certipy constatent que *Authentification du client*, *PKINIT* et *Tous usages* conviennent aussi [S5]. Pour un audit, retenez la liste la plus large.

Le contrôleur de domaine contrôle d'abord que le certificat est valide et que l'autorité émettrice figure dans `NTAuth` [S10], puis cherche le compte :

```mermaid
flowchart LR
    C["Certificat<br/>présenté"] --> A["Émis par une AC<br/>de NTAuth ?"]
    A --> B["Usage<br/>d'authentification ?"]
    B --> D["Quel compte<br/>désigne-t-il ?"]
    D --> T["Ticket<br/>de ce compte"]
```

Il ne demande **pas** au certificat qui l'a réclamé. Si l'autorité a accepté d'écrire « administrateur » pour un simple utilisateur, le contrôleur la croit. **Toute la sécurité repose donc sur les règles de l'autorité.**

**ESC** vient d'*escalation*, « élévation ». Les cas se rangent en quatre familles, ce qui aide à les retenir (regroupement de cette fiche, d'après [S5]) :

| Famille | Question à se poser | Cas |
|---|---|---|
| **Modèle trop ouvert** | Qui peut demander, avec quel nom, pour quel usage ? | ESC1, 2, 3, 15, 17 |
| **Droits mal placés** | Qui peut **modifier** un modèle, l'autorité ou ses objets ? | ESC4, 5, 7, 12 |
| **Réglage de l'autorité** | Une option annule-t-elle les règles des modèles ? | ESC6, 16 |
| **Transport et lien au compte** | La demande peut-elle être relayée ? Le lien est-il solide ? | ESC8, 9, 10, 11, 13, 14 |

**ESC1 est une addition**, pas un réglage. Il faut que **toutes** ces conditions soient réunies :
1. un groupe large a le droit *Inscription* ;
2. le demandeur fournit le nom : dans l'annuaire, le bit `0x00000001` de `msPKI-Certificate-Name-Flag` [S9] ;
3. l'usage permet de s'authentifier ;
4. aucune approbation n'est demandée.

**En retirer une seule suffit à fermer la porte.** Un modèle de serveur web où le demandeur choisit le nom est donc acceptable s'il n'authentifie pas un client et si l'inscription est réservée à un groupe.

### Les cas ESC en détail et la correspondance forte

#### Les familles d'abus 
SpecterOps a publié les premiers cas [S1] ; d'autres chercheurs ont continué. Au 26/12/2026, le wiki de l'outil Certipy en compte **17** [S5].

| ESC | Faiblesse | Correctif |
|---|---|---|
| **ESC1** | Modèle : *le demandeur fournit le sujet / SAN* + EKU d'authentification client + inscription ouverte | Décocher « Fournir dans la demande » ou exiger l'**approbation d'un gestionnaire** ; restreindre l'inscription |
| ESC2 | Modèle avec EKU *Any Purpose* ou sans EKU | Supprimer, ou EKU précis |
| ESC3 | Modèle *Certificate Request Agent* ouvert | Restreindre les agents d'inscription (*Enrollment Agent restrictions*) |
| **ESC4** | ACL d'un modèle modifiable par des utilisateurs non privilégiés | Revoir les droits *Write / WriteDacl / WriteOwner* |
| ESC5 | ACL faibles sur les objets PKI (CA, conteneurs AD, serveur CA) | Revoir les ACL, traiter la CA comme un **actif de niveau 0** |
| **ESC6** | Drapeau `EDITF_ATTRIBUTESUBJECTALTNAME2` sur la CA | `certutil -setreg policy\EditFlags -EDITF_ATTRIBUTESUBJECTALTNAME2` puis redémarrer |
| ESC7 | Droits *ManageCA / ManageCertificates* donnés à trop de monde | Les restreindre aux admins PKI |
| **ESC8** | Inscription web HTTP (`/certsrv`) relayable en NTLM | Supprimer l'inscription web ou HTTPS + **EPA** ; désactiver NTLM |
| ESC9 / ESC10 | Mapping faible certificat ↔ compte (`CT_FLAG_NO_SECURITY_EXTENSION`, UPN modifiable) | **Mapping fort** |
| ESC11 | Interface RPC sans chiffrement exigé (relais) | `certutil -setreg CA\InterfaceFlags +IF_ENFORCEENCRYPTICERTREQUEST` |
| ESC12 | Clé de l'autorité dans un module YubiHSM2, utilisable depuis un compte ordinaire du serveur [S5] | Mettre à jour le module, restreindre l'accès au serveur |
| ESC13 | Politique d'émission liée à un groupe (*OID group link*) | Revoir les liens OID |
| ESC14 | Lien explicite **faible** dans `altSecurityIdentities` [S5] | N'utiliser que les formes fortes |
| ESC15 | Modèles de schéma v1 + politiques d'application (« EKUwu », CVE-2024-49019) | Mise à jour Windows, dupliquer les modèles v1 en version récente |
| ESC16 | L'autorité n'ajoute plus l'extension SID à **aucun** certificat [S5] | Retirer `1.3.6.1.4.1.311.25.2` de `policy\DisableExtensionList` |
| ESC17 | Comme ESC1, mais avec l'usage *Authentification du serveur* : usurpation d'un serveur interne (WSUS, par exemple) [S5] | Approbation, ou inscription réservée à un groupe précis |

**Outils d'audit (usage autorisé)** :
```powershell
Install-Module Locksmith -Scope CurrentUser ; Invoke-Locksmith -Mode 1    # écarts et corrections proposées, sans rien modifier
```

**Attention** : le mode 2 écrit seulement les écarts dans un fichier CSV, et le mode 4 **corrige tout** [S6].

#### Mapping fort des certificats (KB5014754)

Depuis 2022, les certificats d'authentification doivent être liés **fortement** au compte (extension SID `1.3.6.1.4.1.311.25.2` dans le certificat, ou mapping explicite `altSecurityIdentities` fort). Microsoft est passé en **application complète** en 2025 [S4].

```powershell
# Contrôleurs de domaine : clé ignorée depuis la mise à jour du 9 septembre 2025 ; utile seulement sur un système en retard
Get-ItemProperty "HKLM:\SYSTEM\CurrentControlSet\Services\Kdc" -Name StrongCertificateBindingEnforcement -ErrorAction SilentlyContinue
# Événements KDC 39, 40, 41 (journal Système) = certificats non mappés fortement → à corriger avant blocage
```
➡️ Les certificats émis par une CA AD CS **à jour** via un modèle *« construire à partir d'AD »* contiennent l'extension SID. Microsoft n'ajoute l'extension par défaut qu'aux modèles « en ligne » [S4] : un certificat dont le nom est **fourni dans la demande**, ou venu d'une autorité tierce, demande un lien explicite.

**Lien faible et lien fort, avec un exemple** :

**Légende** : ✅ non, ou sans danger · ❌ oui, point faible

| | Lien faible | Lien fort |
|---|---|---|
| Ce que l'on compare | Un **nom** : `alice@exemple.lan` | Un **identifiant** : le SID du compte |
| Change-t-il si l'on renomme le compte ? | ❌ Oui | ✅ Non [S10] |
| Attaque possible | ❌ Renommer un compte pour prendre l'identité d'un autre | ✅ Aucune par simple renommage |

Le SID est inscrit dans le certificat par l'autorité au moment de l'émission. Un certificat émis avant la mise à jour de mai 2022 ne l'a pas : il faut le **réémettre**, ou poser un lien explicite fort sur le compte [S4].

#### Checklist de durcissement rapide

- [ ] Racine **hors ligne**, CA d'émission traitée comme un **DC** (niveau 0, accès restreint)
- [ ] Clés d'AC en **HSM**, sinon clé non exportable sur un serveur dédié
- [ ] `LoadDefaultTemplates=0`, modèles inutiles dépubliés
- [ ] Aucun modèle ESC1 / ESC2 / ESC3 / ESC4 (audit Locksmith propre)
- [ ] `EDITF_ATTRIBUTESUBJECTALTNAME2` absent, `IF_ENFORCEENCRYPTICERTREQUEST` présent
- [ ] Inscription web HTTP supprimée ou HTTPS + EPA
- [ ] Contrôleurs de domaine à jour (correspondance forte imposée), plus d'événement 39, 40 ou 41
- [ ] Groupe *Accès compatible pré-Windows 2000* réduit à *Utilisateurs authentifiés*
- [ ] Audit 4886 / 4887 / 4899 activé et remonté au SIEM ([[Exploitation_et_sauvegarde_AD_CS]])
- [ ] Sauvegarde testée, CRL de la racine planifiée

### Durcissement de l'AC

#### Mesurer la posture

| Outil | Type | Commande / remarque |
|---|---|---|
| **Locksmith** | Gratuit | `Install-Module Locksmith; Invoke-Locksmith -Mode 1` |
| **PSPKIAudit** | Gratuit (module PSPKI) | voir ci-dessous |
| Purple Knight (Semperis), Defender for Identity, PingCastle | Gratuit / commercial | Audit AD global incluant AD CS |

```powershell
# Prérequis : RSAT AD CS + AD, module PSPKI
Get-WindowsCapability -Online -Name "Rsat.*" | Where-Object Name -match "CertificateServices|ActiveDirectory" | Add-WindowsCapability -Online
Install-Module -Name PSPKI
# PSPKIAudit (sources GitHub GhostPack)
cd .\PSPKIAudit ; Get-ChildItem -Recurse | Unblock-File ; Import-Module .\PSPKIAudit.psd1
Invoke-PKIAudit -CAComputerName SRV-AC.exemple.lan
```

#### Groupes Active Directory

- **« Accès compatible pré-Windows 2000 »** (*Pre-Windows 2000 Compatible Access*) : le compte de l'AC y est ajouté à l'installation [S7]. Pour l'ANSSI, ce groupe ne doit contenir que *Utilisateurs authentifiés* [S8] : le compte de l'AC est donc un écart. **Le retirer**, sauf si vous utilisez les *restrictions de gestionnaires de certificats*, qui en dépendent.
- **« Éditeurs de certificats »** (*Cert Publishers*) : donne à l'AC le droit d'écrire `userCertificate` sur tous les objets, mais aussi des droits plus larges exploitables. Si aucun modèle n'utilise **Publier le certificat dans Active Directory** (utile surtout pour le chiffrement de messagerie S/MIME), on peut envisager de **retirer l'AC de ce groupe** (avis), après essai : la publication de certificats dans l'annuaire s'arrête.

#### ESC8 / PetitPotam (relais NTLM vers l'inscription Web)

Concerne les rôles **Inscription Web de l'autorité de certification** et **Service Web d'inscription de certificats** (IIS). Mesures (KB5005413) :
1. **Ne pas installer IIS / l'inscription Web sur l'AC** ; la supprimer si elle n'est pas utilisée.
2. Sinon : **HTTPS uniquement** + **protection étendue de l'authentification (EPA)** + désactiver NTLM sur ces sites.
3. Réduire NTLM dans le domaine ; exiger le chiffrement RPC : `certutil -setreg CA\InterfaceFlags +IF_ENFORCEENCRYPTICERTREQUEST` (ESC11).

**Le relais, en une phrase** : un attaquant placé entre deux machines transmet à l'autorité l'authentification d'un serveur, et reçoit un certificat **au nom de ce serveur**. **Pourquoi EPA l'arrête** : l'authentification est liée au tunnel TLS dans lequel elle a commencé. Transportée dans un autre tunnel, elle ne correspond plus [S11].

#### Modèle en niveaux (Tiering)

- **Tier 0** : identité et accès — **DC, AC, ADFS, Entra Connect**… Les AC y sont classées.
- **Tier 1** : serveurs membres et applicatifs ; **Tier 2** : postes, imprimantes, utilisateurs.
- Un compte d'un niveau **ne se connecte jamais** sur un niveau inférieur (ex. `adm-t0-alice` refusé sur un serveur T1) ; filtrage réseau + restrictions d'ouverture de session par GPO ; idéalement un **bastion** d'administration.

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Relais NTLM** : un serveur est poussé à s'authentifier, puis son authentification est rejouée vers l'inscription web [S3].
- **Certificat = accès durable** : changer le mot de passe du compte ne rend pas le certificat invalide (avis). Il faut le **révoquer**.
- **Vol de la clé de l'autorité** : l'attaquant fabrique les certificats qu'il veut.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer la protection étendue (EPA) et n'accepter que HTTPS sur l'inscription web | Essentiel | Recommandation | [S3] |
| Désactiver NTLM là où c'est possible | Renforcé | Recommandation | [S3] |
| Exiger le chiffrement des demandes RPC | Essentiel | Recommandation | [S2] |
| Corriger les certificats sans correspondance forte | Essentiel | Recommandation | [S4] |
| Auditer les modèles tous les trimestres | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Uniquement sur **votre** domaine de laboratoire, ou avec une autorisation écrite ([[Cadre_legal_et_autorisations]]). Démarche défensive : on **lit** la configuration et on corrige.

```powershell
# Lecture seule, sur l'autorité de test
certutil -getreg policy\EditFlags          # chercher EDITF_ATTRIBUTESUBJECTALTNAME2 (ESC6)
certutil -getreg CA\InterfaceFlags         # chercher IF_ENFORCEENCRYPTICERTREQUEST (ESC11)
certutil -catemplates                      # modèles publiés
Get-WindowsFeature ADCS-Web-Enrollment     # inscription web installée ? (ESC8)
# Sur un contrôleur de domaine : certificats sans correspondance forte
Get-WinEvent -FilterHashtable @{LogName='System'; Id=39,40,41} -MaxEvents 20
```

1. Pour chaque modèle publié, notez : qui peut s'inscrire, qui choisit le nom, quel usage.
2. Classez les écarts avec le tableau, puis corrigez-en un et relisez la configuration.

**À VÉRIFIER** : les commandes Windows de cette fiche n'ont pas été exécutées lors de la rédaction (aucun Windows Server de test disponible). Elles viennent de la documentation citée ou de notes de travail ; essayez-les d'abord en laboratoire.

### Exercice 2 : raisonner sur les modèles, sans domaine

Un petit audit sur des modèles **fictifs**, pour comprendre pourquoi c'est la combinaison qui compte.

```bash
python3 - <<'P'
CLIENT, SERVEUR, CODE, TOUT, AGENT = "1.3.6.1.5.5.7.3.2", "1.3.6.1.5.5.7.3.1", "1.3.6.1.5.5.7.3.3", "2.5.29.37.0", "1.3.6.1.4.1.311.20.2.1"
LARGES = {"Utilisateurs du domaine", "Utilisateurs authentifiés", "Ordinateurs du domaine"}
# nom, qui s'inscrit, qui modifie, drapeau du nom, approbation, usages
modeles = [
 ("VPN-Ancien",   {"Utilisateurs du domaine"}, {"Admins PKI"},              0x1, False, [CLIENT]),
 ("VPN-Approuve", {"Utilisateurs du domaine"}, {"Admins PKI"},              0x1, True,  [CLIENT]),
 ("Web-Interne",  {"GG-Serveurs-Web"},         {"Admins PKI"},              0x1, False, [SERVEUR]),
 ("Web-Ouvert",   {"Ordinateurs du domaine"},  {"Admins PKI"},              0x1, False, [SERVEUR]),
 ("Poste-8021X",  {"Ordinateurs du domaine"},  {"Admins PKI"},              0x0, False, [CLIENT]),
 ("Scripts",      {"GG-Signataires"},          {"Utilisateurs authentifiés"}, 0x0, True, [CODE]),
 ("Bricolage",    {"Utilisateurs du domaine"}, {"Admins PKI"},              0x0, False, []),
 ("Agent",        {"Utilisateurs du domaine"}, {"Admins PKI"},              0x0, False, [AGENT])]
def audit(inscription, ecriture, nom, approbation, usages):
    r, ouvert = [], bool(inscription & LARGES) and not approbation
    libre, tout = bool(nom & 0x1), not usages or TOUT in usages
    if ouvert and libre and (tout or CLIENT in usages): r.append("ESC1")
    if ouvert and libre and SERVEUR in usages: r.append("ESC17")
    if ouvert and tout: r.append("ESC2")
    if ouvert and AGENT in usages: r.append("ESC3")
    if ecriture & LARGES: r.append("ESC4")
    return r
for n, *m in modeles: print(f"{n:<13}", ", ".join(audit(*m)) or "rien à signaler")
print("\nVPN-Ancien, en changeant UNE condition :")
i, e, nom, ap, u = modeles[0][1:]
for quoi, m in (("groupe dédié", ({"GG-VPN"}, e, nom, ap, u)), ("nom tiré de l'annuaire", (i, e, 0, ap, u)), ("approbation", (i, e, nom, True, u))):
    print(f"  {quoi:<23}", ", ".join(audit(*m)) or "corrigé")
P
```

3. `Scripts` est réservé et soumis à approbation. Pourquoi reste-t-il dangereux ?
4. Laquelle des trois corrections de `VPN-Ancien` gêne le moins les utilisateurs ?
5. Que l'audit devrait-il lire en plus pour trouver ESC6, ESC7 et ESC8 ?

Script exécuté le 2026-12-30 avec Python 3. Il simplifie les règles : pour un vrai domaine, employez Locksmith.

## Fiches liées
- [[Architecture_et_installation_AD_CS]]
- [[Modeles_et_inscription_automatique_AD_CS]]
- [[Attaques_courantes_Active_Directory]]
- [[Kerberos_et_NTLM]]
- [[Modele_d_administration_en_niveaux]]

## Sources
- [S1] *Certified Pre-Owned - Abusing Active Directory Certificate Services*, SpecterOps, version édition 2022, 2022-06 — https://specterops.io/wp-content/uploads/sites/3/2022/06/Certified_Pre-Owned.pdf
- [S2] *Certificates security posture assessments (Defender for Identity)*, Microsoft, version page, 2026-07-02 — https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates
- [S3] *KB5005413 - Mitigating NTLM Relay Attacks on Active Directory Certificate Services (AD CS)*, Microsoft, version KB5005413, 2026-09-17 — https://support.microsoft.com/en-us/servicing/os/windows-server/2021/07/kb5005413-mitigating-ntlm-relay-attacks-on-active-directory-certificate-services-ad-cs
- [S4] *KB5014754 - Certificate-based authentication changes on Windows domain controllers*, Microsoft, version KB5014754, 2026-10-29 — https://support.microsoft.com/en-us/servicing/os/windows-server/2022/05/kb5014754-certificate-based-authentication-changes-on-windows-domain-controllers
- [S5] *Privilege Escalation (wiki Certipy)*, Certipy, version page consultée, 2026-12-26 — https://github.com/ly4k/Certipy/wiki/06-%E2%80%90-Privilege-Escalation
- [S6] *Locksmith (README)*, Jake Hildreth, version page consultée le 2026-12-26, 2026-12-26 — https://github.com/jakehildreth/Locksmith
- [S7] *Securing PKI: Appendix C: Delegating Active Directory PKI Permissions*, Microsoft, version page, 2016-08-31 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/dn786430(v=ws.11)
- [S8] *Points de contrôle Active Directory*, ANSSI (CERT-FR), version page consultée le 2026-12-26, 2026-12-26 — https://www.cert.ssi.gouv.fr/uploads/ad_checklist.html
- [S9] *[MS-CRTD] msPKI-Certificate-Name-Flag Attribute*, Microsoft, version page, 2026-08-24 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-crtd/1192823c-d839-4bc3-9b6b-fa8c53507ae1
- [S10] *Certificate Requirements and Enumeration (smart cards)*, Microsoft, version page, 2024-10-29 — https://learn.microsoft.com/en-us/windows/security/identity-protection/smart-cards/smart-card-certificate-requirements-and-enumeration
- [S11] *Extended Protection for Authentication Overview*, Microsoft, version page, 2017-03-30 — https://learn.microsoft.com/en-us/dotnet/framework/wcf/feature-details/extended-protection-for-authentication-overview
