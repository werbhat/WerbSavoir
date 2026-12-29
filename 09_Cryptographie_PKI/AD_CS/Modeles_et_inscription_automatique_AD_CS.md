---
id: SAV-09-024
titre: AD CS - modèles et inscription automatique
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "Certificate template concepts"
    organisme: Microsoft
    version: "page"
    date: 2024-02-18
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
  - titre: "Configure certificate auto-enrollment"
    organisme: Microsoft
    version: "page"
    date: 2025-05-30
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-server-certificate-auto-enrollment
  - titre: "Certificates security posture assessments (Defender for Identity)"
    organisme: Microsoft
    version: "page"
    date: 2026-07-02
    url: https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AD CS : modèles et inscription automatique

## L'essentiel en 3 lignes
- Un **modèle** décrit ce que l'autorité délivre : usage, durée, clé, et surtout **qui** peut le demander.
- On ne modifie pas un modèle d'origine : on le **duplique**.
- Avec une GPO d'inscription automatique, les machines obtiennent et renouvellent seules leurs certificats.

## Fonctionnement
- Les modèles de **version 1**, présents par défaut, ne permettent de changer que les autorisations. Les versions suivantes gèrent l'inscription automatique [S1].
- Les nouveaux modèles se créent en modifiant une **copie** d'un modèle existant [S1].

| Onglet du modèle | Réglage conseillé (avis) |
|---|---|
| Général | Nom sans espace, validité courte |
| Traitement de la demande | Clé privée **non exportable** |
| Chiffrement | Fournisseur KSP, 3072 bits, SHA-256 ou plus |
| Nom du sujet | **Construit à partir d'Active Directory** |
| Extensions | Le seul usage nécessaire |
| Conditions d'émission | Approbation manuelle pour les modèles sensibles |
| Sécurité | *Inscription* pour un groupe dédié, pas pour tous |

**Inscription automatique** : dans une GPO, activez le client d'inscription, puis cochez le renouvellement des certificats expirés et la mise à jour des certificats qui utilisent des modèles [S2].

| Besoin | Modèle de départ (avis) |
|---|---|
| Contrôleurs de domaine, LDAPS | Authentification Kerberos |
| Wi-Fi et filaire 802.1X | Authentification de station de travail |
| Serveur web interne | Serveur Web |
| Scripts | Signature du code |

### Modèles de certificats — la méthode commune

Toutes les procédures (RDP, 802.1X, LDAPS, signature) suivent **le même schéma** :

1. Console **Autorité de certification** → clic droit **Modèles de certificats** → **Gérer** (ouvre `certtmpl.msc`).
2. Clic droit sur un modèle de base → **Dupliquer le modèle**.
3. Régler les onglets :

| Onglet | Réglage | Remarque |
|---|---|---|
| **Compatibilité** | Version la plus récente supportée par l'AC et le parc (≥ 2012 R2) | Débloque KSP, ECDSA, SHA-2 |
| **Général** | *Nom complet* + **nom du modèle sans espaces** (utilisé par GPO, `certreq`, `Get-Certificate`) ; validité ; période de renouvellement | Ne cocher *Publier dans AD* que si nécessaire ([[Durcissement_AD_CS]]) |
| **Traitement de la demande** | *Autoriser l'exportation de la clé privée* : **non** par défaut | Oui seulement si le certificat doit être copié (ex. LDAPS partagé) |
| **Chiffrement** | Fournisseur **KSP**, taille ≥ 3072, SHA-256 | |
| **Nom du sujet** | **Construire à partir des informations d'AD** (recommandé) ou **Fournir dans la demande** | ⚠️ *Fournir dans la demande* + EKU d'authentification + inscription large = **ESC1** |
| **Extensions** | *Stratégies d'application* (EKU) adaptées et **seulement** celles-ci | |
| **Exigences d'émission** | *Approbation du gestionnaire de certificats* pour les modèles sensibles | |
| **Sécurité** | **Lecture + Inscription (+ Inscription automatique)** pour un **groupe dédié** ; retirer les droits inutiles | Garder *Utilisateurs authentifiés* en **lecture** (sinon erreur `0x80094800`) |
| **Modèles remplacés** | Ajouter l'ancien modèle lors d'une migration | Les clients migrent automatiquement |

4. **Publier** : console **Autorité de certification** → clic droit **Modèles de certificats** → **Nouveau** → **Modèle de certificat à délivrer** → choisir le modèle (absent ? attendre la réplication AD ou `repadmin /syncall`).

> Exception : le modèle RDP ne reçoit **pas** *Inscription automatique* ([[Certificats_RDP_et_802_1X_avec_AD_CS]]).

#### Activer l'inscription automatique (GPO)

**Configuration ordinateur** (et/ou **utilisateur**) → *Stratégies* → *Paramètres Windows* → *Paramètres de sécurité* → *Stratégies de clé publique* → **Client des services de certificats – Inscription automatique** :
- *Modèle de configuration* : **Activé**
- ☑ **Renouveler les certificats expirés, mettre à jour les certificats en attente et supprimer les certificats révoqués**
- ☑ **Mettre à jour les certificats qui utilisent les modèles de certificats**

Puis `gpupdate /force` et `certutil -pulse` sur le client.

### Modèles de certificats (templates)
1. `certtmpl.msc` → dupliquer le modèle **Web Server**, version 2012 R2 minimum.
2. Onglet *Request Handling* : clé non exportable ; onglet *Cryptography* : KSP + ECDSA P-384 ou RSA ≥ 3072 ; onglet *Subject Name* : « Supply in the request » (serveurs non-AD) **ou** « Build from AD » (autoenrollment) ; onglet *Security* : groupe avec **Read + Enroll (+ Autoenroll)**.
3. Dans `certsrv.msc` → Certificate Templates → New → Certificate Template to Issue.
4. GPO `Computer Configuration → Policies → Windows Settings → Security Settings → Public Key Policies → Certificate Services Client – Auto-Enrollment` = Enabled.
5. Forcer : `gpupdate /force` puis `certutil -pulse`.

> ⚠️ **Sécurité AD CS** : les modèles mal configurés sont une voie classique d'élévation de privilèges (familles **ESC1 à ESC17**, ex. *Enrollee Supplies Subject* + EKU d'authentification client accessible à tous). Audit conseillé : outil **Certify/Certipy** côté équipes autorisées, **PSPKIAudit**, ou **Locksmith**.

### Demander un certificat (console, Web, certreq, Linux)

#### Console (machine du domaine)

`certlm.msc` (ordinateur) ou `certmgr.msc` (utilisateur) → *Personnel* → clic droit *Certificats* → *Toutes les tâches* → **Demander un nouveau certificat** → *Stratégie d'inscription à Active Directory* → cocher le modèle → **Inscription**.

#### Fichier INF + `certreq` (Windows, avec SAN)

```ini
[Version]
Signature="$Windows NT$"

[NewRequest]
Subject = "CN=srv-web.exemple.lan"
KeyLength = 3072
KeySpec = 0              ; AT_NONE : clé gérée par un KSP
Exportable = FALSE
MachineKeySet = TRUE
ProviderName = "Microsoft Software Key Storage Provider"
RequestType = PKCS10
HashAlgorithm = SHA256
KeyUsage = 0xa0          ; signature numérique + chiffrement de clé

[Extensions]
2.5.29.17 = "{text}"
_continue_ = "dns=srv-web.exemple.lan&"
_continue_ = "dns=intranet.exemple.lan"

[RequestAttributes]
CertificateTemplate = ServeurWebInterne     ; nom du modèle SANS espaces
```
```powershell
certreq -new srv-web.inf srv-web.req
certreq -submit -config "SRV-AC\LABO-ISSUING-CA" srv-web.req srv-web.cer
certreq -accept srv-web.cer                 # associe le certificat à la clé privée générée sur cette machine
```

#### CSR générée sous Linux (ou par un équipement)

```bash
cat > san.conf <<'EOF'
[ req ]
prompt = no
default_md = sha256
distinguished_name = dn
req_extensions = req_ext
[ dn ]
CN = monserveur.exemple.lan
[ req_ext ]
subjectAltName = DNS:monserveur.exemple.lan, DNS:www.monserveur.exemple.lan
EOF
openssl req -new -newkey rsa:3072 -nodes -keyout monserveur.key -out monserveur.csr -config san.conf
openssl req -in monserveur.csr -noout -text | grep -A1 "Subject Alternative"
```
Soumission côté AC :
```powershell
certreq -submit -attrib "CertificateTemplate:ServeurWebInterne" -config "SRV-AC\LABO-ISSUING-CA" monserveur.csr monserveur.cer
```
Ou via l'interface Web `http(s)://<ac>/certsrv` → *Demander un certificat* → *Demande avancée* → coller la CSR → choisir le modèle (si l'inscription Web est installée — voir [[Durcissement_AD_CS]]).
Ou console : clic droit sur l'AC → *Toutes les tâches* → *Soumettre une nouvelle demande*.

> Le modèle doit autoriser **Fournir dans la demande**, sinon les noms de la CSR sont ignorés.

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **« Fournir dans la demande »** avec un usage d'authentification et une inscription ouverte : un simple utilisateur obtient un certificat au nom d'un administrateur. C'est le cas **ESC1** [S3].
- **Droit d'écriture sur un modèle** donné trop largement (ESC4) : il suffit de le modifier pour créer la faille [S3].
- **Clé exportable** par confort : le certificat se copie d'une machine à l'autre.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Dupliquer, puis restreindre l'inscription à un groupe dédié | Essentiel | Avis | — |
| Ne pas laisser le demandeur choisir le nom sur un modèle d'authentification | Essentiel | Recommandation | [S3] |
| Dépublier les modèles inutilisés | Renforcé | Avis | — |
| Renouvellement automatique par GPO | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : machines virtuelles Windows Server de test, sans lien avec un domaine réel.

1. Dans `certtmpl.msc`, dupliquez « Authentification de station de travail » et réglez les onglets selon le tableau.
2. Donnez *Inscription* et *Inscription automatique* à un groupe de deux postes de test.
3. Publiez le modèle, activez la GPO, puis sur un poste :

```powershell
gpupdate /force
certutil -pulse                                   # lance l'inscription automatique
Get-ChildItem Cert:\LocalMachine\My | Format-Table Subject, NotAfter
```

4. Un poste hors du groupe reçoit-il un certificat ? Quelle trace trouve-t-on dans le journal *Application* ?

**À VÉRIFIER** : les commandes Windows de cette fiche n'ont pas été exécutées lors de la rédaction (aucun Windows Server de test disponible). Elles viennent de la documentation citée ou de notes de travail ; essayez-les d'abord en laboratoire.

## Fiches liées
- [[Architecture_et_installation_AD_CS]]
- [[Durcissement_AD_CS]]
- [[GPO_de_securite]]
- [[Wi_Fi_WPA2_WPA3_802_1X]]
- [[LDAPS_sur_Active_Directory]]

## Sources
- [S1] *Certificate template concepts*, Microsoft, version page, 2024-02-18 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
- [S2] *Configure certificate auto-enrollment*, Microsoft, version page, 2025-05-30 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-server-certificate-auto-enrollment
- [S3] *Certificates security posture assessments (Defender for Identity)*, Microsoft, version page, 2026-07-02 — https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates
