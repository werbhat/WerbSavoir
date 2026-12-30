---
id: SAV-09-037
titre: Créer un certificat selon l'outil - certreq, PowerShell, keytool, mkcert, Vault
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 2986 - PKCS #10 - Certification Request Syntax Specification Version 1.7"
    organisme: IETF
    version: "Informational"
    date: 2000-11
    url: https://www.rfc-editor.org/rfc/rfc2986.txt
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "certreq"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certreq_1
  - titre: "The keytool Command"
    organisme: Oracle
    version: "JDK 21"
    date: 2026-12-26
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/keytool.html
  - titre: "Baseline Requirements for Code-Signing Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
  - titre: "Quickstart - Set up Artifact Signing"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart
  - titre: "Certificate resource"
    organisme: cert-manager
    version: "page consultée"
    date: 2026-12-26
    url: https://cert-manager.io/docs/usage/certificate/
  - titre: "mkcert - README"
    organisme: FiloSottile/mkcert
    version: "branche master"
    date: 2026-12-30
    url: https://raw.githubusercontent.com/FiloSottile/mkcert/master/README.md
  - titre: "PKI secrets engine (API)"
    organisme: HashiCorp
    version: "page consultée"
    date: 2026-12-30
    url: https://developer.hashicorp.com/vault/api-docs/secret/pki
  - titre: "Certificate resource - rotation of the private key"
    organisme: cert-manager
    version: "page consultée"
    date: 2026-12-30
    url: https://cert-manager.io/docs/usage/certificate/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Créer un certificat selon l'outil : certreq, PowerShell, keytool, mkcert, Vault

## L'essentiel en 3 lignes
- Quel que soit l'outil, l'ordre est le même : **clé, demande, signature, installation**.
- La clé privée reste là où elle a été créée ; seule la **demande** circule.
- Les certificats auto-signés sont réservés aux essais.

## Fonctionnement
Pour OpenSSL, voir [[Monter_une_PKI_avec_OpenSSL]] ; pour ACME et `step-ca`, [[Automatisation_ACME]].

### La même recette, avec des mots différents

| Étape | OpenSSL | Windows | Java | ACME |
|---|---|---|---|---|
| **Créer la clé** | `genpkey` | `certreq -new` | `-genkeypair` | Fait par le client |
| **Créer la demande** | `req -new` | `certreq -new` | `-certreq` | Fait par le client |
| **Faire signer** | `ca` ou `x509 -req` | `certreq -submit` | Hors de l'outil | Automatique, après le défi |
| **Installer** | Copier les fichiers | `certreq -accept` | `-importcert` | Script de déploiement |
| **Où est la clé ?** | Un fichier `.key` | Magasin de la machine | Le *keystore* | Un fichier |

```mermaid
flowchart LR
    A["Clé privée<br/>reste ici"] --> B["Demande<br/>(CSR)"]
    B -->|envoyée| C["AC<br/>relit et signe"]
    C -->|renvoyé| D["Certificat"]
    D --> E["Réuni avec<br/>la clé"]
    A --> E
```

**Le dernier maillon est celui qui échoue le plus** : le certificat reçu doit rejoindre **la clé qui a servi à la demande**. Refaire la demande entre-temps, ou installer sur une autre machine, donne un certificat sans clé.

### Demande manuelle avec `certreq`
Syntaxe et clés du fichier `.inf` : [S3].

`web.inf`
```ini
[NewRequest]
Subject = "CN=web01.exemple.lan, O=Exemple SAS, C=FR"
KeySpec = 1
KeyLength = 3072
Exportable = FALSE
MachineKeySet = TRUE
SMIME = FALSE
PrivateKeyArchive = FALSE
UserProtected = FALSE
UseExistingKeySet = FALSE
ProviderName = "Microsoft RSA SChannel Cryptographic Provider"
ProviderType = 12
RequestType = PKCS10
HashAlgorithm = SHA256

[Extensions]
2.5.29.17 = "{text}"
_continue_ = "dns=web01.exemple.lan&"
_continue_ = "dns=www.exemple.lan&"
_continue_ = "ipaddress=10.0.0.10&"

[RequestAttributes]
CertificateTemplate = WebServerExemple
```
```powershell
certreq -new web.inf web.req
certreq -submit -config "CASRV\Exemple Issuing CA G1" web.req web.cer
certreq -accept web.cer            # lie le certificat à la clé privée stockée sur la machine
```

**Les lignes du fichier `.inf` à comprendre** [S3] :

| Ligne | Effet | Pourquoi ce choix |
|---|---|---|
| `Exportable = FALSE` | La clé ne pourra pas sortir par les outils normaux | Empêche de créer un PFX « pour dépanner » |
| `MachineKeySet = TRUE` | Clé de l'ordinateur, pas de l'utilisateur | Sinon le service ne la verra pas |
| `KeySpec = 1` | Clé d'échange, avec les anciens fournisseurs | Attendue par certains services anciens |
| `ProviderName` | Le composant qui fabrique et garde la clé | Un fournisseur TPM la rendrait liée au matériel |
| `2.5.29.17` | OID du **SAN** | Les noms réellement vérifiés par les clients |
| `CertificateTemplate` | Modèle demandé à AD CS | C'est l'AC qui décide des usages |

**Ce que fait `certreq -accept`** : il cherche dans la machine la clé qui correspond au certificat, et crée le lien. L'exécuter sur un autre serveur échoue, car la clé n'y est pas. C'est le comportement voulu.

### PowerShell : certificats de test (Windows)

```powershell
# TLS serveur (machine)
$c = New-SelfSignedCertificate -DnsName "srv.exemple.lan","srv" `
     -CertStoreLocation Cert:\LocalMachine\My -KeyAlgorithm RSA -KeyLength 3072 `
     -HashAlgorithm SHA256 -NotAfter (Get-Date).AddMonths(6)

# Code signing
$cs = New-SelfSignedCertificate -Type CodeSigningCert -Subject "CN=Lab Code Signing" `
      -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 `
      -CertStoreLocation Cert:\CurrentUser\My -NotAfter (Get-Date).AddYears(1)

# Exporter
Export-Certificate -Cert $cs -FilePath C:\lab\codesign.cer                     # clé publique seule (DER) : c'est CE fichier que l'on partage
$pwd = Read-Host -AsSecureString "Mot de passe PFX"
Export-PfxCertificate -Cert $cs -FilePath C:\lab\codesign.pfx -Password $pwd   # AVEC clé privée : sauvegarde personnelle, ne jamais l'envoyer

# Faire confiance (labo) : racine ET éditeurs approuvés
Import-Certificate -FilePath C:\lab\codesign.cer -CertStoreLocation Cert:\CurrentUser\Root            # ⚠ confirmation UI
Import-Certificate -FilePath C:\lab\codesign.cer -CertStoreLocation Cert:\CurrentUser\TrustedPublisher

# Lister / chercher
Get-ChildItem Cert:\LocalMachine\My | Select Subject, Thumbprint, NotAfter
Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert
```

> 🔒 **Qui reçoit quoi** : les postes qui doivent faire confiance reçoivent le `.cer`. Le `.pfx` reste chez celui qui signe : avec lui, n'importe qui signe à votre place. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

> **Pourquoi un auto-signé dans *Root* est risqué, même en laboratoire** : `New-SelfSignedCertificate` crée un certificat dont la clé privée est **sur votre poste**. Approuvé comme racine, il permet à qui vole cette clé de se faire accepter par ce poste. Notez l'empreinte, et retirez-le des **deux** magasins à la fin de l'essai.

### Java : `keytool`
Depuis JDK 9, le magasin par défaut est au format PKCS12 [S4].

```bash
# Paire de clés + certificat auto-signé dans un PKCS12 (contient la clé privée : ne pas partager)
keytool -genkeypair -alias srv -keyalg RSA -keysize 3072 -sigalg SHA256withRSA \
  -validity 365 -keystore keystore.p12 -storetype PKCS12 \
  -dname "CN=srv.exemple.lan, O=Exemple SAS, C=FR" \
  -ext "SAN=dns:srv.exemple.lan,ip:10.0.0.10"

# CSR à faire signer par une CA
keytool -certreq -alias srv -file srv.csr -keystore keystore.p12 -ext "SAN=dns:srv.exemple.lan"

# Importer : d'abord la chaîne CA, puis la réponse signée
keytool -importcert -alias root -file root.crt -keystore keystore.p12 -storetype PKCS12
keytool -importcert -alias inter -file intermediate.crt -keystore keystore.p12
keytool -importcert -alias srv -file srv.crt -keystore keystore.p12      # remplace le cert auto-signé

keytool -list -v -keystore keystore.p12
keytool -delete -alias srv -keystore keystore.p12
```

**L'alias, et l'ordre des imports.** Un *keystore* Java range des **entrées** nommées par un alias. Deux types existent :
- `PrivateKeyEntry` : une clé et sa chaîne ;
- `trustedCertEntry` : un certificat d'autorité, sans clé.

La réponse de l'AC s'importe sous **le même alias** que la clé. Avec un autre alias, `keytool` crée une simple entrée de confiance [S4] : le serveur démarre, puis ne trouve aucune clé à présenter. Il faut aussi importer racine et intermédiaire **avant**, car `keytool` vérifie la chaîne.

### Dev local avec `mkcert`
```bash
mkcert -install                             # crée une racine locale et l'installe dans OS + navigateurs
mkcert app.local localhost 127.0.0.1 ::1    # → app.local+3.pem et app.local+3-key.pem
mkcert -CAROOT                              # emplacement de la racine locale (À NE JAMAIS PARTAGER : sa clé peut signer n'importe quoi)
```

**Ce que fait `mkcert`** : il crée une petite autorité **personnelle** et l'ajoute à vos magasins. Le navigateur ne signale alors plus rien pour vos sites locaux. Tout repose sur le fichier `rootCA-key.pem` : celui qui l'obtient peut imiter **n'importe quel site** face à votre navigateur, y compris votre banque. Le projet demande de ne jamais le partager, et réserve l'outil au développement [S8]. Chaque développeur doit avoir la sienne ; on ne la met ni dans Git, ni dans une image de conteneur.

### Vault PKI et cert-manager (aperçu)

```bash
# HashiCorp Vault : CA intermédiaire avec émission à la demande
vault secrets enable pki
vault secrets tune -max-lease-ttl=87600h pki
vault write pki/root/generate/internal common_name="Exemple Root" ttl=87600h   # (idéalement: racine offline + sign-intermediate)
vault write pki/roles/web allowed_domains="exemple.lan" allow_subdomains=true max_ttl=72h key_type=ec key_bits=384
vault write pki/issue/web common_name="svc.exemple.lan" ttl=24h
```

```yaml
# Kubernetes cert-manager : ClusterIssuer ACME (Let's Encrypt) + Certificate
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata: { name: letsencrypt-prod }
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: pki@exemple.test
    privateKeySecretRef: { name: le-account-key }
    solvers:
      - http01: { ingress: { class: nginx } }
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata: { name: web-tls, namespace: prod }
spec:
  secretName: web-tls
  dnsNames: [ "app.exemple.test" ]
  issuerRef: { name: letsencrypt-prod, kind: ClusterIssuer }
  privateKey: { algorithm: ECDSA, size: 384, rotationPolicy: Always }
  duration: 2160h       # en heures : l'unité « d » est refusée ; indicatif ; la CA impose sa propre durée
  renewBefore: 720h
```

**Deux idées à retenir de ces outils** :
- Dans Vault, un **rôle** fixe d'avance ce qui peut être demandé : domaines, durée, taille de clé. Le demandeur ne choisit que le nom, dans ce cadre. C'est l'équivalent du **modèle** d'AD CS.
- `vault write pki/issue/…` crée la clé **dans Vault** et la renvoie, sans en garder de copie [S9]. C'est commode, mais la clé voyage. La voie `pki/sign/…`, qui signe une CSR, évite ce trajet.
- Dans cert-manager, on ne demande pas un certificat, on **déclare** celui que l'on veut. Un contrôleur compare en permanence l'état réel à cette déclaration, et renouvelle seul. `rotationPolicy: Always` impose une nouvelle clé à chaque fois. C'est le réglage par défaut **depuis la version 1.18** ; avant, la valeur par défaut était `Never`, et la même clé était conservée [S10]. Écrivez donc le réglage au lieu de compter sur le défaut.

### Obtenir un certificat de code signing **public** (procédure type)

```mermaid
flowchart LR
    A["1. Choisir le mode de stockage<br/>HSM · token · cloud signing"] --> B["2. Générer la clé<br/>DANS le HSM/token<br/>(avec attestation)"]
    B --> C["3. Créer la CSR"]
    C --> D["4. Dossier d'identité OV/EV<br/>(Kbis, appel de vérification, mandat)"]
    D --> E["5. Émission<br/>(460 jours au plus)"]
    E --> F["6. Installer le cert sur HSM/token"]
    F --> G["7. Signer + horodater<br/>en CI/CD"]
```
Depuis le 1er mars 2026, la durée est limitée à 460 jours ; depuis le 1er juin 2023, la clé doit être dans un module matériel [S5].

Points d'attention : (1) preuve que la clé est bien dans un module matériel, (2) pour les pilotes Windows noyau, passer par le **Windows Hardware Dev Center**, (3) alternative **cloud** (par exemple Azure Artifact Signing, ouvert aux organisations de certains pays dont ceux de l'Union européenne [S6]) pour éviter les tokens USB en CI.

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

**Essayé le 2026-12-26** sous Debian : `keytool` et `mkcert`. **Non exécuté** : `certreq` et les commandes PowerShell, qui écriraient dans le magasin du poste, Vault et cert-manager. Leur syntaxe vient des documentations citées ; pour cert-manager, voir [S7].

## Risques et attaques
- **Racine locale de développement partagée** : sa clé peut signer n'importe quel nom sur les postes qui l'approuvent.
- **Clé exportable sans besoin** : elle finit dans un partage ou un courriel.
- **Demande signée sans relecture** : noms non prévus.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Joindre les noms demandés (SAN) à la demande, et les relire | Essentiel | Avis | [S1] |
| Générer la clé sur la machine qui l'utilisera, non exportable | Essentiel | Avis | — |
| RSA 3072 bits ou courbe de 384 bits au moins | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
openssl req -new -newkey rsa:3072 -nodes -keyout srv.key -out srv.csr -subj "/CN=srv.exemple.lan" -addext "subjectAltName=DNS:srv.exemple.lan,IP:10.0.0.10" 2>/dev/null
openssl req -in srv.csr -noout -verify -subject
openssl req -in srv.csr -noout -text | grep -A1 "Alternative Name"
grep -c "PRIVATE KEY" srv.csr || echo "la demande ne contient pas la clé privée"
```

1. Que peut faire quelqu'un qui intercepte la demande ?
2. Qui décide finalement des usages : le demandeur ou l'autorité ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : relire une demande comme le ferait une autorité

```bash
cd "$(mktemp -d)"
dem() { openssl req -new -newkey $2 -nodes -keyout $1.key -out $1.csr -subj "/CN=$1" -addext "subjectAltName=$3" ${4:+-addext "$4"} 2>/dev/null; }
dem bon       rsa:3072 "DNS:web01.exemple.lan"
dem courte    rsa:2048 "DNS:web02.exemple.lan"
dem ailleurs  rsa:3072 "DNS:web03.exemple.lan,DNS:www.banque.test"
dem ambitieux rsa:3072 "DNS:web04.exemple.lan" "basicConstraints=critical,CA:TRUE"
relire() {
  t=$(openssl req -in $1.csr -noout -text -verify 2>&1); m=""
  echo "$t" | grep -q "verify OK" || m="$m signature;"
  [ "$(echo "$t" | grep -oE '\([0-9]+ bit' | tr -dc 0-9)" -ge 3072 ] || m="$m clé trop courte;"
  echo "$t" | grep -q "CA:TRUE" && m="$m réclame le statut d'autorité;"
  for n in $(echo "$t" | grep -oE 'DNS:[^, ]+' | cut -d: -f2); do case $n in *.exemple.lan) ;; *) m="$m nom non autorisé $n;";; esac; done
  echo "$1 : ${m:-acceptée}"
}
for r in bon courte ailleurs ambitieux; do relire $r; done
```

3. Quel contrôle, non automatisable, manque encore ? (qui a envoyé la demande ?)
4. Pourquoi vérifier la signature de la demande ne prouve-t-il pas l'identité du demandeur ?
5. Ajoutez un contrôle qui refuse les noms joker.

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Automatisation_ACME]]
- [[Modeles_et_inscription_automatique_AD_CS]]
- [[Types_de_certificats_et_usages]]
- [[Magasins_de_confiance_par_systeme]]

## Sources
- [S1] *RFC 2986 - PKCS #10: Certification Request Syntax Specification Version 1.7*, IETF, version Informational, 2000-11 — https://www.rfc-editor.org/rfc/rfc2986.txt
- [S2] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S3] *certreq*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certreq_1
- [S4] *The keytool Command*, Oracle, version JDK 21, 2026-12-26 — https://docs.oracle.com/en/java/javase/21/docs/specs/man/keytool.html
- [S5] *Baseline Requirements for Code-Signing Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
- [S6] *Quickstart: Set up Artifact Signing*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart
- [S7] *Certificate resource*, cert-manager, version page consultée, 2026-12-26 — https://cert-manager.io/docs/usage/certificate/
- [S8] *mkcert - README*, FiloSottile/mkcert, version branche master, 2026-12-30 — https://raw.githubusercontent.com/FiloSottile/mkcert/master/README.md
- [S9] *PKI secrets engine (API)*, HashiCorp, version page consultée, 2026-12-30 — https://developer.hashicorp.com/vault/api-docs/secret/pki
- [S10] *Certificate resource - rotation of the private key*, cert-manager, version page consultée, 2026-12-30 — https://cert-manager.io/docs/usage/certificate/
