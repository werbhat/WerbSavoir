---
id: SAV-09-037
titre: Créer un certificat selon l'outil : certreq, PowerShell, keytool, mkcert, Vault
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "RFC 2986 - PKCS #10: Certification Request Syntax Specification Version 1.7"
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
  - titre: "Quickstart: Set up Artifact Signing"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart
  - titre: "Certificate resource"
    organisme: cert-manager
    version: "page consultée"
    date: 2026-12-26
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
Export-Certificate -Cert $cs -FilePath C:\lab\codesign.cer                     # publique (DER)
$pwd = Read-Host -AsSecureString "Mot de passe PFX"
Export-PfxCertificate -Cert $cs -FilePath C:\lab\codesign.pfx -Password $pwd   # avec clé privée

# Faire confiance (labo) : racine ET éditeurs approuvés
Import-Certificate -FilePath C:\lab\codesign.cer -CertStoreLocation Cert:\CurrentUser\Root            # ⚠ confirmation UI
Import-Certificate -FilePath C:\lab\codesign.cer -CertStoreLocation Cert:\CurrentUser\TrustedPublisher

# Lister / chercher
Get-ChildItem Cert:\LocalMachine\My | Select Subject, Thumbprint, NotAfter
Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert
```

### Java : `keytool`
Depuis JDK 9, le magasin par défaut est au format PKCS12 [S4].

```bash
# Paire de clés + certificat auto-signé dans un PKCS12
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

### Dev local avec `mkcert`
```bash
mkcert -install                             # crée une racine locale et l'installe dans OS + navigateurs
mkcert app.local localhost 127.0.0.1 ::1    # → app.local+3.pem et app.local+3-key.pem
mkcert -CAROOT                              # emplacement de la racine locale (À NE JAMAIS PARTAGER : sa clé peut signer n'importe quoi)
```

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
