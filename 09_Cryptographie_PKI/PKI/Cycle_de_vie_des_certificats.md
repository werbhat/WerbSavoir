---
id: SAV-09-007
titre: Cycle de vie des certificats
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Baseline Requirements for the Issuance and Management of Publicly-Trusted TLS Server Certificates"
    organisme: CA/Browser Forum
    version: "2.3.2"
    date: 2026-12-03
    url: https://raw.githubusercontent.com/cabforum/servercert/main/docs/BR.md
  - titre: "RFC 8555 - Automatic Certificate Management Environment (ACME)"
    organisme: IETF
    version: "Standards Track"
    date: 2019-03
    url: https://www.rfc-editor.org/rfc/rfc8555.txt
  - titre: "RFC 5280 - Internet X.509 Public Key Infrastructure Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "Enable LDAP over SSL with a third-party certification authority"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-over-ssl-3rd-certification-authority
  - titre: "Certificate Rebind in IIS 8.5"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/iis/get-started/whats-new-in-iis-85/certificate-rebind-in-iis85
  - titre: "Audit Certification Services"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/audit-certification-services
  - titre: "certreq"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certreq_1
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Cycle de vie des certificats

## L'essentiel en 3 lignes
- Un certificat se **demande, délivre, installe, surveille, renouvelle et révoque**.
- Les durées des certificats TLS publics raccourcissent : **200 jours** depuis le 15/03/2026, **100** au 15/03/2027, **47** au 15/03/2029 [S1].
- L'**automatisation** devient indispensable (ACME) [S2].

## Fonctionnement
| Certificats TLS serveur publics [S1] | Validité maximale |
|---|---|
| À partir du 15/03/2026 | 200 jours |
| À partir du 15/03/2027 | 100 jours |
| À partir du 15/03/2029 | 47 jours |

Ces limites concernent les certificats publiquement reconnus, pas ceux d'une PKI interne. **ACME** automatise la preuve de contrôle d'un nom, la délivrance et le renouvellement [S2].

### Le cycle de vie universel

Quel que soit l'outil, un certificat suit toujours ces étapes :

```mermaid
flowchart LR
    A["1. Générer la paire de clés<br/>(la clé privée ne quitte jamais<br/>son lieu de génération)"] --> B["2. Créer une CSR (PKCS#10)<br/>sujet + clé publique + SAN<br/>signée par la clé privée"]
    B --> C["3. Validation / approbation<br/>(DCV, identité, workflow RA)"]
    C --> D["4. Signature par la CA<br/>→ certificat"]
    D --> E["5. Installation<br/>cert + chaîne + clé"]
    E --> F["6. Utilisation<br/>supervision"]
    F --> G["7. Renouvellement<br/>ou révocation"]
    G --> A
```

> **Principe fondamental** : on envoie **la CSR (clé publique)** à la CA, **jamais la clé privée**. Si un fournisseur génère votre clé privée et vous l'envoie par mail, vous avez déjà perdu une partie de la sécurité.

#### Chaque étape, avec ce qui peut mal tourner

| Étape | Ce qui se passe vraiment | Erreur classique |
|---|---|---|
| **1. Générer** | Tirage aléatoire de la clé privée, sur la machine qui l'emploiera | Créer la clé sur son poste, puis la copier par courriel |
| **2. Demander** | La CSR porte le nom et la clé **publique** | Oublier un nom dans le SAN |
| **3. Valider** | On prouve que le demandeur contrôle le nom | Validation automatique sans regarder |
| **4. Signer** | L'AC fixe durée, usages, numéro de série | Recopier les extensions demandées |
| **5. Installer** | Certificat + intermédiaires + clé, puis **rechargement** du service | Remplacer le fichier sans recharger : l'ancien reste en mémoire |
| **6. Superviser** | On interroge le **service**, pas le fichier | Surveiller le disque, et rater l'oubli de rechargement |
| **7. Renouveler ou révoquer** | Nouvelle clé, ou retrait anticipé | Attendre le dernier jour |

**DCV** (*Domain Control Validation*) : preuve que l'on contrôle le nom, en publiant une valeur imposée par l'AC dans une page web ou dans le DNS ([[Automatisation_ACME]]). La « durée de réutilisation » est le temps pendant lequel l'AC peut se contenter de la preuve précédente.

### Durées de vie possibles pour une PKI privée (avis)

| Certificat | Validité | Remarque |
|-----------|----------|----------|
| Racine | 15–25 ans | RSA 3072 au moins, ou courbe de 384 bits |
| Intermédiaire | 5–10 ans | `pathlen:0`, Name Constraints |
| Serveur interne | **≤ 90 jours** (idéal 24 h–30 j avec ACME) | Automatiser |
| Client / mTLS | 30 j – 1 an | Selon degré d'automatisation |
| Code signing interne | 1 an + **horodatage** | |
| OCSP responder | 7–30 jours | |
| TSA | 5–10 ans | Clé en HSM |

**Comment choisir une durée ?** Deux forces s'opposent :
- **plus court** : une clé volée sert moins longtemps, la révocation compte moins, les erreurs disparaissent plus vite ;
- **plus long** : moins d'opérations, donc moins de pannes **si elles sont manuelles**.

L'automatisation supprime le second argument. Une règle simple en découle : **la durée peut être courte dès que personne n'a besoin d'intervenir**.

**La règle d'emboîtement** : un certificat ne sert plus après la fin de **son émetteur**, même si sa propre date est plus lointaine. Une AC qui expire dans un an ne peut utilement émettre que pour un an, car chaque certificat de la chaîne doit être valide au moment du contrôle [S3]. C'est ce qui oblige à renouveler l'AC **à mi-vie** :

```text
AC d'émission (10 ans)  ├──────────── émet ────────────┤── ne fait plus que des CRL ──┤
Certificats de 5 ans                                   ├──────── le dernier émis ─────┤
Nouvelle AC                                            ├──────────── émet ───────────►
```

### Pourquoi et comment automatiser

Calendrier public : 200 j (en vigueur) → **100 j (mars 2027)** → **47 j (mars 2029)** ; réutilisation de la validation de domaine ramenée à 10 j en 2029. Une gestion manuelle (tableur + rappel) n'est plus tenable.

```mermaid
flowchart LR
    INV["1. Inventaire<br/>(scan réseau, CT logs, AD CS, cloud)"] --> OWN["2. Propriétaires<br/>par certificat"]
    OWN --> AUTO["3. Automatiser l'émission<br/>ACME · cert-manager · Vault · AD CS autoenroll"]
    AUTO --> DEP["4. Déploiement automatique<br/>hooks · reload sans coupure"]
    DEP --> MON["5. Supervision<br/>alertes J-14/J-7/J-3"]
    MON --> INV
```

**Le calcul qui convainc.** En renouvelant aux deux tiers de la durée, comme le fait l'exercice 2 :

| Durée maximale | Renouvellement tous les… | Opérations par an et par certificat | Pour 200 certificats |
|---|---|---|---|
| 398 jours | 265 jours | 1,4 | 275 |
| 200 jours | 133 jours | 2,7 | 549 |
| 100 jours | 66 jours | 5,5 | 1 106 |
| 47 jours | 31 jours | 11,8 | 2 355 |

À 20 minutes par renouvellement manuel, 2 355 opérations représentent 785 heures, soit près d'un demi-poste, pour une tâche où chaque oubli est une panne.

**Les cinq étapes de l'automatisation, définies** :
1. **Inventaire** : on n'automatise que ce que l'on connaît. Croiser au moins deux sources, par exemple un balayage du réseau et les journaux de l'AC.
2. **Propriétaire** : une **équipe**, pas une personne, joignable par une adresse commune.
3. **Émission** : un programme demande et reçoit, sans secret partagé avec l'AC.
4. **Déploiement** : écrire dans un fichier temporaire, contrôler, remplacer d'un coup, recharger.
5. **Supervision** : elle doit être **indépendante** de l'automate. S'il tombe en panne, c'est elle qui prévient.

#### Contrôles rapides d'expiration
```bash
# Code retour 1 si le certificat expire dans moins de 14 jours (1 209 600 s)
openssl x509 -checkend 1209600 -noout -in /etc/ssl/exemple/web01.crt || echo "⚠️ expire bientôt"

# Surveiller une liste d'hôtes
while read -r host; do
  end=$(echo | openssl s_client -connect "$host:443" -servername "$host" 2>/dev/null | openssl x509 -noout -enddate | cut -d= -f2)
  echo "$host expire le : $end"
done < hosts.txt
```
Outils : `blackbox_exporter` (Prometheus, `probe_ssl_earliest_cert_expiry`), `x509-certificate-exporter` (certs dans K8s/fichiers), Zabbix/Nagios (`check_http -C 14`), supervision des **CT logs** (crt.sh, Cert Spotter) pour vos domaines.

### Le cycle de vie opérationnel

```mermaid
flowchart LR
    E[Émission] --> D[Déploiement<br/>+ liaison au service]
    D --> S[Supervision<br/>J-30 / J-14 / J-7]
    S --> R{Avant expiration}
    R -->|Renouvellement| E
    D -->|Compromission / départ / erreur| V[Révocation]
    V --> P[Publication CRL / OCSP]
    R -->|Service retiré| X[Retrait + révocation<br/>cessationOfOperation]
```

#### Renouveler, ré-émettre, changer de clé : le vocabulaire

| Opération | Même clé ? | Même sujet ? | Quand ? |
|---|---|---|---|
| **Renouvellement avec réutilisation de clé** (*renew, reuse keys*) | ✅ Oui | ✅ | À éviter, sauf contrainte (clé épinglée, matériel ancien) |
| **Renouvellement avec nouvelle clé** (*rekey*) | ❌ Non | ✅ | ✅ **Pratique recommandée** à chaque renouvellement |
| **Ré-émission** (*reissue*) | Au choix | Modifié (nouveau SAN…) | Ajout d'un nom, correction d'erreur |
| **Révocation** | — | — | Clé compromise, départ, erreur, service retiré |

> **Règle** : un nouveau certificat = **une nouvelle clé**. Réutiliser la clé prolonge indéfiniment l'exposition d'une clé potentiellement copiée.

**Renouveler n'est pas prolonger.** On ne change jamais la date d'un certificat existant : la signature porterait sur un autre contenu. On émet toujours un **nouveau** certificat, avec un nouveau numéro de série. L'ancien reste valable jusqu'à sa date ou sa révocation.

**Comment savoir si la clé a changé ?** Comparez l'empreinte de la clé publique, et non celle du certificat :

```bash
openssl x509 -in web.crt -noout -pubkey | openssl pkey -pubin -outform DER | openssl dgst -sha256
```

Empreinte identique dans l'ancien et le nouveau : la clé a été **réutilisée**.

#### Qui fait quoi, à quelle fréquence

| Opération | Fréquence typique | Automatisable ? |
|---|---|---|
| Renouvellement TLS public | Aujourd'hui ≤ 200 j, 100 j en 2027, 47 j en 2029 | ✅ obligatoire (ACME) |
| Renouvellement TLS interne | 90 j à 1 an | ✅ (autoenrollment, ACME interne, certmonger) |
| Publication CRL de la CA d'émission | Hebdomadaire (base) + quotidienne (delta) | ✅ automatique par AD CS |
| Publication CRL de la racine hors ligne | Tous les 3 à 12 mois | ❌ **manuelle** (cérémonie) |
| Renouvellement de la CA d'émission | Tous les 2 à 5 ans | ❌ manuel, planifié |
| Renouvellement de la racine | Tous les 10 à 20 ans | ❌ projet |
| Sauvegarde de la CA | Quotidienne (base) + à chaque changement de configuration | ✅ |

### Renouveler un certificat final

#### Windows — autoenrollment (méthode recommandée)

**Prérequis** :
- Modèle avec *Autoenroll* accordé au groupe concerné ([[Modeles_et_inscription_automatique_AD_CS]]).
- GPO *Certificate Services Client – Auto-Enrollment* = **Activé** + cocher *Renouveler les certificats expirés…* et *Mettre à jour les certificats qui utilisent des modèles*.

**Comportement** : le client renouvelle automatiquement lorsqu'il entre dans la **période de renouvellement** définie dans le modèle (onglet *Général* → *Période de renouvellement*). Le nouveau certificat porte une **nouvelle clé** si le modèle l'impose.

**Remplacer un ancien modèle** : dans le nouveau modèle, onglet *Modèles remplacés* (*Superseded Templates*) → ajouter l'ancien → tous les clients migrent à la prochaine actualisation.

**Forcer et suivre** :
```powershell
gpupdate /force
certutil -pulse                                   # déclenche l'autoenrollment
Get-WinEvent -LogName Application -FilterXPath "*[System[Provider[@Name='Microsoft-Windows-CertificateServicesClient-AutoEnrollment']]]" -MaxEvents 20 |
  Format-Table TimeCreated, Id, Message -Wrap
```

**Les services suivent-ils le nouveau certificat ?**

| Service | Prise en compte du certificat renouvelé |
|---|---|
| **LDAPS** (contrôleurs de domaine) | ⚠️ le contrôleur choisit lui-même le certificat ; le magasin *NTDS* passe avant celui de la machine [S4]. À contrôler avec `openssl s_client` ([[LDAPS_sur_Active_Directory]]) |
| **RDP** (modèle fixé par GPO *Server authentication certificate template*) | ✅ automatique |
| **IIS** | ✅ si *Renouvellement automatique / Automatic Rebind* est activé (IIS → *Certificats de serveur*) ; il réagit à l'événement 1001 [S5]. Sinon ❌ manuel |
| **802.1X / NPS**, **WinRM HTTPS**, **SQL Server**, **ADFS**, **Exchange** | ⚠️ souvent **manuel** (liaison par empreinte) → à documenter |

#### Windows — renouvellement manuel

```powershell
# Renouveler un certificat machine existant (nouvelle clé)
certreq -enroll -machine -q -cert <EmpreinteOuSérie> Renew
# Même clé (déconseillé)
certreq -enroll -machine -q -cert <EmpreinteOuSérie> Renew ReuseKeys

# Nouvelle demande par modèle (PowerShell)
Get-Certificate -Template "WebServerExemple" -DnsName web01.exemple.lan,www.exemple.lan `
  -CertStoreLocation Cert:\LocalMachine\My -Url ldap:

# Machine hors domaine : refaire certreq -new / -submit / -accept (fiche Creer_un_certificat_selon_l_outil) avec une nouvelle clé
```

**Relier le nouveau certificat** à un service manuellement :
```powershell
# IIS
$cert = Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.Subject -like "*web01*" } | Sort-Object NotAfter | Select-Object -Last 1
(Get-WebBinding -Name "Default Web Site" -Protocol https).AddSslCertificate($cert.Thumbprint, "My")

# WinRM HTTPS
Set-Item -Path WSMan:\localhost\Listener\Listener_*\CertificateThumbprint -Value $cert.Thumbprint

# Liaison http.sys générique (port 443)
netsh http show sslcert
netsh http update sslcert ipport=0.0.0.0:443 certhash=$($cert.Thumbprint) appid='{4dc3e181-e14b-4a21-b022-59fc669b0914}'
```
Syntaxe de `certreq -enroll` : [S7].

Puis **révoquer l'ancien** avec la raison `superseded` (4) s'il est encore valide.

#### Linux — renouvellement manuel (mini-PKI OpenSSL)

```bash
# 1) Nouvelle clé + CSR (mêmes SAN)
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes \
  -keyout web01-2027.key -out web01-2027.csr \
  -subj "/CN=web01.exemple.lan" -addext "subjectAltName=DNS:web01.exemple.lan,DNS:www.exemple.lan"
# 2) Signature par l'intermédiaire
openssl ca -config intermediate/intermediate.cnf -extensions server_cert -days 180 -notext -md sha256 \
  -in web01-2027.csr -out web01-2027.crt
# 3) Déploiement atomique + rechargement
install -m 600 web01-2027.key /etc/nginx/pki/web01.key
cat web01-2027.crt intermediate/certs/intermediate.crt > /etc/nginx/pki/web01.fullchain.crt
nginx -t && systemctl reload nginx
# 4) Révoquer l'ancien (superseded) et republier la CRL
openssl ca -config intermediate/intermediate.cnf -revoke leafs/web01.crt -crl_reason superseded
openssl ca -config intermediate/intermediate.cnf -gencrl -out intermediate/crl/intermediate.crl.pem
```

**Recharger sans coupure** : `systemctl reload nginx` · `systemctl reload apache2` (ou `httpd`) · `systemctl reload haproxy` · Postfix `postfix reload` · Dovecot `doveadm reload`.

### Inventaire et supervision des expirations

#### Windows

```powershell
# Certificats d'une machine expirant dans les 30 jours
Get-ChildItem Cert:\LocalMachine\My -ExpiringInDays 30 |
  Select-Object Subject, NotAfter, Thumbprint, @{n='Modèle';e={($_.Extensions | Where-Object {$_.Oid.FriendlyName -match 'Mod.le|Template'}).Format(0)}}

# Sur la CA : certificats émis expirant dans les 30 prochains jours
certutil -view -restrict "NotAfter<=now+30:00,NotAfter>=now,Disposition=20" `
  -out "RequestID,RequesterName,CommonName,CertificateTemplate,NotAfter" csv > expirations.csv

# Parc complet (WinRM)
Invoke-Command -ComputerName (Get-ADComputer -Filter * -SearchBase "OU=Serveurs,DC=exemple,DC=lan").Name -ScriptBlock {
  Get-ChildItem Cert:\LocalMachine\My -ExpiringInDays 45 | Select-Object PSComputerName, Subject, NotAfter
} -ErrorAction SilentlyContinue | Export-Csv parc-expirations.csv -NoTypeInformation -Encoding UTF8
```

#### Linux / réseau

```bash
# Fichier local : code retour 1 si expiration dans moins de 30 jours
openssl x509 -in /etc/nginx/pki/web01.fullchain.crt -noout -checkend $((30*86400)) || echo "À RENOUVELER"

# Liste d'hôtes:ports (TLS, LDAPS, RDP, Modbus Security, OPC UA…)
while read hp; do
  end=$(echo | timeout 5 openssl s_client -connect "$hp" -servername "${hp%%:*}" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
  echo "$hp;${end:-INJOIGNABLE}"
done < cibles.txt

# CRL : date de prochaine publication
curl -s http://pki.exemple.lan/CertEnroll/Exemple-Issuing-CA.crl | openssl crl -inform DER -noout -nextupdate
```

#### Supervision continue

- **Prometheus** : `blackbox_exporter` (`probe_ssl_earliest_cert_expiry`), `x509-certificate-exporter` (fichiers, secrets Kubernetes).
- **Zabbix / Centreon / Nagios** : modèles « TLS certificate » et sondes CRL.
- **Wazuh** : règle sur les événements AD CS 4887 (certificat délivré) et 4899 (modèle modifié) [S6], et sur un script d'expiration.
- **Alerter aussi sur les CRL** (`nextUpdate` à moins de 7 jours) et sur les **certificats d'AC**.

#### Quand alerter, et qui

| Reste | Avec automatisation | Sans automatisation |
|---|---|---|
| Un tiers de la durée | L'automate renouvelle, en silence | Ticket à l'équipe propriétaire |
| La moitié de ce tiers | **Alerte** : l'automate a échoué plusieurs fois | Rappel, et responsable en copie |
| 7 jours | Incident | Incident |
| 0 | Panne : procédure d'urgence | Panne |

> **Le piège des seuils fixes** : « alerter à 30 jours » n'a plus de sens pour un certificat de 47 jours, qui serait en alerte les deux tiers de sa vie, ni pour un certificat de 24 heures. Exprimez les seuils en **fraction** de la durée.

### Calendrier d'exploitation (runbook)

| Fréquence | Tâche | Windows | Linux |
|---|---|---|---|
| **Quotidien** | Vérifier les alertes d'expiration et les échecs d'autoenrollment | Journal *CertificateServicesClient-AutoEnrollment*, rapport `certutil -view` | `getcert list`, journaux certbot / step |
| Quotidien | Sauvegarde de la base CA | `Backup-CARoleService` planifié (sans clé) | Sauvegarde du répertoire CA / base EJBCA / IPA |
| **Hebdomadaire** | Santé des URL CDP / AIA / OCSP | `pkiview.msc` | `curl` + `openssl crl -nextupdate` |
| Hebdomadaire | Revue des certificats émis sur modèles sensibles | Événements 4887 | Journaux de la CA |
| **Mensuel** | Revue des modèles et des ACL (ESC) | Locksmith | — |
| **Trimestriel / semestriel** | **CRL de la racine hors ligne** | Cérémonie [[Revocation_CRL_et_OCSP]] | `openssl ca -gencrl` sur la racine |
| Annuel | Test de restauration de la CA | Lab | Lab |
| Annuel | Revue des durées de vie, algorithmes, feuille de route post-quantique | — | — |
| Mi-vie de l'AC | Renouvellement de l'AC | [[Renouveler_une_autorite_de_certification]] | [[Renouveler_une_autorite_de_certification]] |

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

**À VÉRIFIER** : les commandes propres à AD CS de cette fiche n'ont pas été exécutées (aucun Windows Server de test disponible). Leur syntaxe a été comparée à la documentation citée quand elle existe ; essayez-les d'abord en laboratoire.

## Risques et attaques
- **Certificat expiré** : service interrompu.
- **Certificat oublié** hors inventaire (avis).
- **Clé privée copiée** d'un serveur à l'autre (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Tenir l'inventaire des certificats avec responsable et échéance | Essentiel | Avis | — |
| Surveiller les échéances et alerter | Essentiel | Avis | — |
| Automatiser délivrance et renouvellement avec ACME quand c'est possible | Renforcé | Recommandation | [S2] |
| Révoquer sans délai en cas de compromission | Essentiel | Norme | [S3] |
| Respecter les durées maximales pour les certificats publics | Essentiel | Norme | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`.

```bash
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout s.key -out s.crt -days 7 -subj "/CN=srv.lab"
openssl x509 -in s.crt -noout -subject -issuer -dates
openssl x509 -in s.crt -noout -checkend 864000; echo "code $?"   # 1 = expire dans les 10 jours
```

1. Écrivez une boucle qui signale les certificats expirant sous 30 jours.
2. Qui reçoit l'alerte, et que fait-il ?

### Laboratoires
*Pistes proposées : les laboratoires 1 à 5, 7 et 8 n'ont pas été exécutés. Le 6 l'a été, sauf l’agrafage (stapling).*

1. **CRL qui expire** : dans un lab AD CS, réglez la CRL de la racine sur 1 jour, laissez-la expirer, observez l'échec LDAPS (`0x80092013`), puis corrigez avec la routine [[Revocation_CRL_et_OCSP]].
2. **Delta CRL** : révoquez un certificat client VPN/802.1X, publiez uniquement la delta, mesurez le délai de prise en compte (cache client, `certutil -urlcache crl delete`).
3. **Renouvellement automatique** : modèle avec validité 2 jours et période de renouvellement 1 jour → observez l'autoenrollment et la *reliaison automatique* IIS.
4. **Renouvellement de CA d'émission avec nouvelle clé** : observez les fichiers CRL `(1)` et vérifiez avec `pkiview.msc` que les anciennes et nouvelles chaînes sont valides.
5. **ESC1 → correction** : créez un modèle vulnérable, détectez-le avec Locksmith, corrigez, revérifiez.
6. **Linux** : mini-PKI OpenSSL + répondeur `openssl ocsp` + nginx avec stapling ; révoquez et observez `revoked`.
7. **FreeIPA** : `ipa-getcert request` avec une durée courte (profil dédié) et observez le renouvellement par certmonger.
8. **OPC UA** : serveur et client de test (ex. open62541 ou Prosys), PKI interne, liste de confiance avec CRL ; supprimez la CRL et observez le refus.

### Exercice 2 : la charge, et la clé réutilisée

```bash
python3 - <<'P'
for duree in (398, 200, 100, 47):
    pas = duree * 2 // 3
    print(f"{duree:>3} jours : tous les {pas} jours, {365 / pas:4.1f} fois par an, {round(200 * 365 / pas)} pour 200 certificats")
P
cd "$(mktemp -d)"; empreinte() { openssl x509 -in $1 -noout -pubkey | openssl pkey -pubin -outform DER | openssl dgst -sha256 | cut -d' ' -f2 | cut -c1-16; }
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout a.key -out a.crt -days 7 -subj "/CN=srv.lab" 2>/dev/null
openssl req -x509 -key a.key -out b.crt -days 7 -subj "/CN=srv.lab"                                                     # renouvelé, même clé
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout c.key -out c.crt -days 7 -subj "/CN=srv.lab" 2>/dev/null
for f in a b c; do echo "$f : série $(openssl x509 -in $f.crt -noout -serial | cut -c8-15)…  clé $(empreinte $f.crt)…"; done
```

3. Lequel des deux renouvellements protège si la première clé a été copiée ?
4. Refaites le calcul avec le nombre de certificats de votre parc.
5. Votre supervision lit-elle le fichier, ou interroge-t-elle le service ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et Python 3.

## Fiches liées
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[Certificats_cote_serveur]]
- [[TLS_configuration_et_versions]]
- [[Automatisation_ACME]]
- [[Revocation_CRL_et_OCSP]]

## Sources
- [S1] *Baseline Requirements for the Issuance and Management of Publicly-Trusted TLS Server Certificates*, CA/Browser Forum, version 2.3.2, 2026-12-03 — https://raw.githubusercontent.com/cabforum/servercert/main/docs/BR.md
- [S2] *RFC 8555 - Automatic Certificate Management Environment (ACME)*, IETF, version Standards Track, 2019-03 — https://www.rfc-editor.org/rfc/rfc8555.txt
- [S3] *RFC 5280 - Internet X.509 Public Key Infrastructure Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S4] *Enable LDAP over SSL with a third-party certification authority*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-over-ssl-3rd-certification-authority
- [S5] *Certificate Rebind in IIS 8.5*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/iis/get-started/whats-new-in-iis-85/certificate-rebind-in-iis85
- [S6] *Audit Certification Services*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/audit-certification-services
- [S7] *certreq*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certreq_1
