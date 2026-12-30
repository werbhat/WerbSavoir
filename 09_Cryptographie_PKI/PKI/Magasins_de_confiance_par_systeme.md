---
id: SAV-09-036
titre: Magasins de confiance par système et par logiciel
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "X509_STORE_CTX_get_error - codes d'erreur"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man3/X509_STORE_CTX_get_error/
  - titre: "Firefox 120.0 Release Notes"
    organisme: Mozilla
    version: "120.0"
    date: 2023-11-21
    url: https://www.mozilla.org/en-US/firefox/120.0/releasenotes/
  - titre: "SmartScreen reputation for Windows app developers"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation
  - titre: "about_Execution_Policies"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
  - titre: "Requirements to use AppLocker"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/applocker/requirements-to-use-applocker
  - titre: "Firefox Policy Templates"
    organisme: Mozilla
    version: "page consultée"
    date: 2026-12-26
    url: https://mozilla.github.io/policy-templates/
  - titre: "About upcoming limits on trusted certificates"
    organisme: Apple
    version: "page consultée"
    date: 2023-08-21
    url: https://support.apple.com/en-us/102028
  - titre: "Trust manually installed certificate profiles in iOS, iPadOS, and visionOS"
    organisme: Apple
    version: "page consultée"
    date: 2026-12-26
    url: https://support.apple.com/en-us/102390
  - titre: "Network security configuration"
    organisme: Android Developers
    version: "page consultée"
    date: 2026-12-26
    url: https://developer.android.com/privacy-and-security/security-config
  - titre: "Certificate Management with kubeadm"
    organisme: Kubernetes
    version: "page consultée"
    date: 2026-12-26
    url: https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/
  - titre: "HTTPS Certificates"
    organisme: pip
    version: "page consultée"
    date: 2026-12-26
    url: https://pip.pypa.io/en/stable/topics/https-certificates/
  - titre: "Command-line API"
    organisme: Node.js
    version: "page consultée"
    date: 2026-12-26
    url: https://nodejs.org/api/cli.html
  - titre: "TLS Certificate Verification"
    organisme: curl
    version: "page consultée"
    date: 2026-12-26
    url: https://curl.se/docs/sslcerts.html
  - titre: "Package crypto/x509"
    organisme: Go
    version: "page consultée"
    date: 2026-12-26
    url: https://pkg.go.dev/crypto/x509
  - titre: "update-ca-certificates(8)"
    organisme: Debian
    version: "page consultée"
    date: 2026-12-26
    url: https://manpages.debian.org/stable/ca-certificates/update-ca-certificates.8.en.html
  - titre: "Using Shared System Certificates"
    organisme: Fedora
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.fedoraproject.org/en-US/quick-docs/using-shared-system-certificates/
  - titre: "Verify repository client with certificates"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/security/certificates/
  - titre: "Apache Module mod_ssl"
    organisme: Apache
    version: "page consultée"
    date: 2026-12-26
    url: https://httpd.apache.org/docs/current/mod/mod_ssl.html
  - titre: "Advanced Usage - SSL Cert Verification"
    organisme: Requests
    version: "page consultée"
    date: 2026-12-30
    url: https://requests.readthedocs.io/en/latest/user/advanced/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Magasins de confiance par système et par logiciel

## L'essentiel en 3 lignes
- Un certificat n'est approuvé que dans le **magasin du logiciel qui le vérifie**.
- « Ça marche dans le navigateur, pas dans mon script » : deux magasins différents.
- On installe la **racine**, jamais une clé privée, et on ne désactive pas la vérification.

## Fonctionnement
Cette fiche dit où installer une racine interne, système par système, et comment le vérifier.

### Les définitions à connaître

- **Magasin de confiance** (*trust store*) : liste de certificats que le logiciel accepte **sans autre preuve**. Y ajouter une racine, c'est lui déléguer le droit de dire « ce serveur est bien le bon » pour **n'importe quel nom**, sauf contrainte.
- **Magasin de clés** (*key store*) : endroit où sont rangées **vos** clés privées et vos certificats. Il répond à « qui suis-je ? », le premier à « qui est-ce que je crois ? ». Java sépare les deux ; Windows les range dans des dossiers d'une même console.
- **Programme de racines** : règles et audits par lesquels Microsoft, Apple, Mozilla ou Google acceptent ou retirent une autorité publique.
- **Bundle** : simple fichier texte contenant des certificats PEM à la suite.
- **NSS** : bibliothèque cryptographique de Mozilla, avec son propre format de magasin.
- **Ancrage par hachage** : sous Linux, OpenSSL cherche un certificat par un nom de fichier tiré de l'empreinte de son **sujet**, comme `4a6481c9.0`. Copier un fichier sans lancer la commande de mise à jour ne crée pas ce lien : il reste invisible.

```mermaid
flowchart LR
    A["Certificat reçu"] --> B["Quel logiciel<br/>vérifie ?"]
    B --> C["Quel magasin<br/>lit-il ?"]
    C --> D{"Racine<br/>présente ?"}
    D -->|oui| E["Suite des<br/>contrôles"]
    D -->|non| F["Refus"]
```

**Ce qui va dans chaque magasin** :

| Certificat | Où ? | Si l'on se trompe |
|---|---|---|
| **Racine** | *Root* / ancres | Sans elle, tout est refusé |
| **Intermédiaire** | *CA* sous Windows ; sinon **envoyé par le serveur** | Mis dans *Root*, il devient une ancre : sa révocation par la racine peut ne plus être vue |
| **Certificat d'un serveur** | *My* sur le serveur lui-même | Mis dans *Root* sur un poste, il faudra recommencer à chaque renouvellement |
| **Éditeur de code** | *TrustedPublisher* | Absent, une question est posée à l'utilisateur |
| **Clé privée** | *My*, ou fichier protégé, sur **une** machine | Copiée ailleurs, elle doit être considérée comme divulguée |

### Trust stores (magasins de confiance)

| Écosystème | Qui décide | Remarque |
|-----------|-----------|----------|
| **Windows** | Microsoft Trusted Root Program | Mise à jour dynamique (Windows Update) |
| **macOS / iOS** | Apple Root Program | Contraintes propres (durée max, CT obligatoire) |
| **Chrome / Chromium** | *Chrome Root Program* (magasin propre) | Impose exigences additionnelles |
| **Firefox** | Mozilla (NSS) | Magasin propre. Depuis la version 120, il ajoute les racines installées **par l'utilisateur ou l'administrateur** sous Windows, macOS et Android [S3] |
| **Linux** | Distribution (`ca-certificates`) basé sur Mozilla | Chaque langage peut avoir le sien (Java, Python certifi, Node) |
| **Java** | `cacerts` du JDK | Souvent oublié |
| **Android** | Système + par-app (network-security-config) | CA utilisateur non approuvées par défaut par les apps |

> **À retenir** : « Ça marche dans Chrome mais pas avec curl/Java/Python » = **trust stores différents**.

### Les certificats dans les différents environnements

#### Carte : « qui fait confiance à quoi, et où ? »

```mermaid
flowchart TB
    CA[Votre CA racine<br/>root.crt]
    CA --> W[Windows<br/>Cert:\LocalMachine\Root]
    CA --> L1[Linux système<br/>/usr/local/share/ca-certificates<br/>/etc/pki/ca-trust/source/anchors]
    CA --> M[macOS<br/>System.keychain]
    CA --> A[Android / iOS<br/>profil MDM ou installation]
    CA --> F[Firefox<br/>magasin NSS propre]
    CA --> J[Java<br/>cacerts]
    CA --> P[Python / Node / Go / curl<br/>variables d'env. ou bundle]
    CA --> D[Conteneurs<br/>à ajouter dans l'image]
    L1 --> C1[curl · wget · git · apt]
    L1 --> C2[Go · .NET Linux · OpenSSL apps]
    W --> W1[Edge · Chrome · IIS · PowerShell · .NET]
```

> **Règle d'or** : *un certificat n'est « de confiance » que dans le magasin de l'application qui le vérifie.* Installer la racine sur l'OS ne suffit pas pour Java, Python `requests/certifi`, Node, un conteneur, ni pour Firefox sous Linux.

#### Tableau synthétique

| Environnement | Magasin / emplacement | Installer une CA | Lister |
|---------------|----------------------|------------------|--------|
| **Windows** | Cert stores (LocalMachine / CurrentUser) | `certutil -addstore -f Root root.crt` | `certutil -store Root` · `certlm.msc` |
| **Debian / Ubuntu** | `/etc/ssl/certs`, bundle `/etc/ssl/certs/ca-certificates.crt` | Copier `root.crt` dans `/usr/local/share/ca-certificates/` puis `update-ca-certificates` | `awk -v cmd='openssl x509 -noout -subject' '/BEGIN/{close(cmd)};{print | cmd}' < /etc/ssl/certs/ca-certificates.crt` |
| **RHEL / Rocky / Fedora** | `/etc/pki/ca-trust/`, bundle `/etc/pki/tls/certs/ca-bundle.crt` | Copier dans `/etc/pki/ca-trust/source/anchors/` puis `update-ca-trust` | `trust list` |
| **SUSE** | `/etc/pki/trust/anchors` | Copier puis `update-ca-certificates` | `trust list` |
| **Alpine** | `/etc/ssl/certs` | `apk add ca-certificates` + copie + `update-ca-certificates` | — |
| **macOS** | Keychains | `sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain root.crt` | `security find-certificate -a -p /Library/Keychains/System.keychain` |
| **Java** | `$JAVA_HOME/lib/security/cacerts` (mot de passe par défaut : `changeit`) | `keytool -importcert -trustcacerts -cacerts -alias maroot -file root.crt` | `keytool -list -cacerts` |
| **Firefox** | Magasin NSS du profil | Paramètres → Certificats, ou stratégie | Gestionnaire de certificats |
| **Chrome/Chromium Linux** | NSS `~/.pki/nssdb` | `certutil -d sql:$HOME/.pki/nssdb -A -t "C,," -n "Exemple Root" -i root.crt` | `certutil -d sql:$HOME/.pki/nssdb -L` |
| **Python (requests)** | `certifi` ou variable | `export REQUESTS_CA_BUNDLE=/chemin/bundle.pem` | — |
| **Node.js** | Bundle compilé | `export NODE_EXTRA_CA_CERTS=/chemin/root.crt` | — |
| **curl / wget** | Bundle OS | `curl --cacert root.crt` / `CURL_CA_BUNDLE` | `curl -v` |
| **Git** | Bundle OS ou config | `git config --global http.sslCAInfo /chemin/root.crt` | `git config -l` |
| **Docker (registry privé)** | `/etc/docker/certs.d/<registry>:<port>/ca.crt` | Copier le fichier | — |
| **Kubernetes** | Secrets TLS, CA bundle ConfigMap/trust-manager | `kubectl create secret tls …` | `kubectl get secret -o yaml` |

#### Windows

##### Architecture des magasins

```text
Windows Certificate Stores
├── Local Computer  (certlm.msc)  ← machine : IIS, services, RDP, WinRM, LDAPS
│   ├── Personal (My)                   certs + clés privées de la machine
│   ├── Trusted Root Certification Authorities (Root)
│   ├── Intermediate Certification Authorities (CA)
│   ├── Trusted Publishers (TrustedPublisher)    ← éditeurs de code approuvés (PowerShell, Office)
│   ├── Trusted People (TrustedPeople)
│   ├── Untrusted Certificates (Disallowed)      ← certificats explicitement bloqués
│   ├── Third-Party Root CAs, Client Authentication Issuers, Remote Desktop...
│   └── Windows Update / AuthRoot (racines téléchargées à la demande)
└── Current User  (certmgr.msc)  ← par utilisateur : S/MIME, signature, auth client
    └── (mêmes dossiers, portée limitée à l'utilisateur)
```
Les clés privées machine sont dans `C:\ProgramData\Microsoft\Crypto\` (RSA/Keys pour CNG). Les droits d'accès à la clé privée (ACL) conditionnent l'accès des services (IIS_IUSRS, NETWORK SERVICE, compte de service…).

**Machine ou utilisateur ?** Le magasin de l'**ordinateur** sert aux services et profite à tous les comptes ; il faut être administrateur pour y écrire. Celui de l'**utilisateur** ne concerne que sa session. Un certificat importé dans *Utilisateur actuel* est **invisible pour IIS** : c'est l'erreur la plus fréquente après un double-clic sur un `.pfx`.

**Le certificat et la clé sont rangés séparément.** Le magasin contient le certificat et un **lien** vers la clé, stockée dans un fichier protégé par des droits. Trois pannes en découlent :
- `HasPrivateKey` vaut `False` : on a importé un `.cer` au lieu du `.pfx`, ou sur la mauvaise machine ;
- la clé existe, mais le **compte du service** n'a pas le droit de la lire ;
- la clé est marquée **non exportable** : c'est voulu. On en crée une nouvelle ailleurs, on ne la déplace pas.

##### Commandes essentielles
```powershell
# --- Lister ---
Get-ChildItem Cert:\LocalMachine\My | Format-List Subject, Thumbprint, NotAfter, HasPrivateKey, EnhancedKeyUsageList
Get-ChildItem Cert:\LocalMachine\Root | Select Subject, Thumbprint
certutil -store My
certutil -store -user My

# --- Importer ---
Import-Certificate    -FilePath .\root.crt -CertStoreLocation Cert:\LocalMachine\Root          # CA racine
Import-Certificate    -FilePath .\inter.crt -CertStoreLocation Cert:\LocalMachine\CA           # intermédiaire
$p = Read-Host -AsSecureString
Import-PfxCertificate -FilePath .\srv.pfx -CertStoreLocation Cert:\LocalMachine\My -Password $p # avec clé
certutil -addstore -f Root root.crt
certutil -f -p MotDePasse -importpfx srv.pfx

# --- Exporter ---
Export-Certificate -Cert Cert:\LocalMachine\My\<thumbprint> -FilePath srv.cer                  # certificat seul : PARTAGEABLE
Export-PfxCertificate -Cert Cert:\LocalMachine\My\<thumbprint> -FilePath srv.pfx -Password $p    # clé PRIVÉE incluse : ne jamais donner à un tiers

# --- Supprimer ---
Remove-Item Cert:\LocalMachine\My\<thumbprint>
certutil -delstore Root <thumbprint>

# --- Diagnostics de chaîne et de révocation ---
certutil -verify -urlfetch srv.cer              # télécharge AIA/CDP/OCSP et valide toute la chaîne
certutil -dump srv.cer
certutil -hashfile fichier.exe SHA256
certutil -encode in.cer out.pem                 # DER → Base64 ; -decode pour l'inverse
Test-Certificate -Cert Cert:\LocalMachine\My\<thumbprint> -Policy SSL -DnsName srv.exemple.lan

# --- Droits sur la clé privée (service) ---
$c = Get-Item Cert:\LocalMachine\My\<thumbprint>
$k = [System.Security.Cryptography.X509Certificates.RSACertificateExtensions]::GetRSAPrivateKey($c)
$f = Join-Path "$env:ProgramData\Microsoft\Crypto\RSA\MachineKeys" $k.Key.UniqueName
icacls $f /grant "NT AUTHORITY\NETWORK SERVICE:R"
# (pour ECDSA/CNG : chemin ...\Crypto\Keys ; ou gérer via certlm.msc → Toutes tâches → Gérer les clés privées)
```

##### Déploiement de confiance par GPO (AD)
`Computer Configuration → Policies → Windows Settings → Security Settings → Public Key Policies →`
- **Trusted Root Certification Authorities** → *Import* `root.crt`
- **Intermediate Certification Authorities** → *Import* `inter.crt`
- **Trusted Publishers** → certificats d'éditeurs autorisés à signer du code interne (scripts PowerShell, macros)

> Si l'AD CS Enterprise est utilisée, la racine et les intermédiaires sont **publiés automatiquement** dans l'AD (`certutil -dspublish`) et distribués aux membres du domaine.

##### Services Windows qui consomment des certificats

| Service | Où le configurer | Remarque |
|---------|------------------|----------|
| **IIS** | Binding HTTPS → choisir le certificat (Personal) | Clé privée, SNI, *Centralized Certificate Store* possible |
| **HTTP.sys direct** | `netsh http add sslcert ipport=0.0.0.0:443 certhash=<thumb> appid={GUID}` | Pour services auto-hébergés .NET |
| **RDP** | Modèle de GPO « Server authentication certificate template » ; ou `wmic /namespace:\\root\cimv2\TerminalServices PATH Win32_TSGeneralSetting Set SSLCertificateSHA1Hash="<thumb>"` | Évite l'alerte de certificat auto-signé |
| **WinRM HTTPS** | `New-Item WSMan:\localhost\Listener -Transport HTTPS -Address * -CertificateThumbPrint <thumb>` | EKU serverAuth, CN/SAN = FQDN |
| **LDAPS (AD)** | Certificat dans **Personal** du DC, EKU serverAuth, SAN = FQDN | Modèle *Domain Controller Authentication* (Kerberos Authentication) |
| **SQL Server** | SQL Server Configuration Manager → Certificate | Droit de lecture de la clé pour le compte du service |
| **Exchange / ADFS / WAP** | Consoles dédiées | |
| **802.1X / VPN** | Profils de connexion + EAP-TLS | Cert machine ou utilisateur |

##### Contrôle de l'exécution : certificats et politiques

| Technologie | Rôle des certificats | Remarque |
|-------------|---------------------|----------|
| **SmartScreen** | Réputation basée sur la signature Authenticode | Une signature seule ne suffit pas : un fichier neuf peut encore déclencher l'alerte. Les certificats **EV ne la contournent plus** [S4] |
| **PowerShell ExecutionPolicy** | `AllSigned`/`RemoteSigned` imposent la signature | **Pas une frontière de sécurité** [S5] : utiliser **WDAC/AppLocker** pour l'imposer |
| **AppLocker** | Règles *Publisher* sur le certificat de signature | Toutes les éditions depuis Windows 10 2004 avec la mise à jour KB5024351 [S6] |
| **WDAC / App Control for Business** | Règles de signataire, politiques signées | Le plus robuste ; politiques elles-mêmes signables |
| **Smart App Control** | Signature + réputation cloud (Win 11) | Grand public |
| **Driver Signature Enforcement** | Pilotes noyau signés via Microsoft | Voie : Hardware Dev Center |

#### Linux

##### Anatomie de `ca-certificates` (Debian/Ubuntu)

```text
/usr/share/ca-certificates/mozilla/*.crt      ← racines Mozilla (paquet)
/usr/local/share/ca-certificates/*.crt        ← VOS racines (extension .crt et format PEM obligatoires)
/etc/ssl/certs/*.pem  (liens symboliques)     ← vue « hash » utilisée par OpenSSL (c_rehash)
/etc/ssl/certs/ca-certificates.crt            ← bundle concaténé (le fichier que beaucoup de logiciels lisent)
/etc/ssl/private/                             ← clés privées (root:ssl-cert 0710 / fichiers 0640)
```
RHEL : `/etc/pki/ca-trust/source/anchors/` (vos racines) → `update-ca-trust` → `/etc/pki/ca-trust/extracted/` et bundle `/etc/pki/tls/certs/ca-bundle.crt`. 

**Ce que fait vraiment `update-ca-certificates`** : il lit les racines du paquet et les vôtres, crée les liens par empreinte dans `/etc/ssl/certs`, puis **réécrit** le bundle. Deux conséquences :
- ajouter une racine à la main dans le bundle marche… jusqu'à la prochaine mise à jour ;
- un fichier qui ne finit pas par `.crt` est ignoré [S16].

##### Procédures
Debian : [S16]. Fedora et RHEL : [S17]. Registre Docker privé : [S18]. Apache, chaîne dans `SSLCertificateFile` depuis la version 2.4.8 : [S19].

```bash
# Debian/Ubuntu
sudo cp root.crt /usr/local/share/ca-certificates/exemple-root.crt
sudo update-ca-certificates                 # "1 added"
# Désinstaller
sudo rm /usr/local/share/ca-certificates/exemple-root.crt && sudo update-ca-certificates --fresh

# RHEL / Rocky / Alma / Fedora
sudo cp root.crt /etc/pki/ca-trust/source/anchors/exemple-root.crt
sudo update-ca-trust
trust list | grep -i -A3 exemple

# Vérifier côté système
openssl verify -CAfile /etc/ssl/certs/ca-certificates.crt leaf.crt
curl -v https://web01.exemple.lan 2>&1 | grep -E 'SSL|issuer|verify'

# Où OpenSSL cherche-t-il ses racines ?
openssl version -d          # OPENSSLDIR
openssl s_client -connect web01.exemple.lan:443 -servername web01.exemple.lan </dev/null 2>&1 | grep -E 'Verification|verify'
```

##### Clés privées : permissions et SELinux
```bash
sudo install -m 0640 -o root -g ssl-cert web01.key /etc/ssl/private/web01.key    # Debian
sudo install -m 0600 -o root -g root web01.key /etc/pki/tls/private/web01.key    # RHEL
sudo restorecon -Rv /etc/pki/tls                                                  # RHEL : bon contexte SELinux
```
Principe : **la clé n'est lisible que par root et le service** ; utiliser `LoadCredential=` (systemd) ou un secret manager plutôt que des fichiers lisibles par tous.

##### Serveurs web : exemples

```nginx
# Nginx
server {
  listen 443 ssl;
  http2 on;
  server_name web01.exemple.lan;
  ssl_certificate     /etc/ssl/exemple/web01-fullchain.crt;   # feuille + intermédiaires
  ssl_certificate_key /etc/ssl/private/web01.key;
  ssl_protocols       TLSv1.2 TLSv1.3;
  ssl_prefer_server_ciphers off;
  ssl_session_timeout 1d;
  # OCSP stapling : seulement si votre CA publie une URL OCSP (⚠ certaines CA publiques l'ont arrêté)
  # ssl_stapling on; ssl_stapling_verify on; ssl_trusted_certificate /etc/ssl/exemple/ca-chain.crt;

  # mTLS : exiger un certificat client signé par votre CA
  ssl_client_certificate /etc/ssl/exemple/ca-chain.crt;
  ssl_verify_client      on;          # ou 'optional'
}
```
```apache
# Apache httpd
SSLEngine on
SSLCertificateFile      /etc/ssl/exemple/web01.crt
SSLCertificateKeyFile   /etc/ssl/private/web01.key
SSLCertificateChainFile /etc/ssl/exemple/intermediate.crt     # (≥2.4.8 : mettre la chaîne dans SSLCertificateFile)
SSLProtocol             all -SSLv3 -TLSv1 -TLSv1.1
```
```haproxy
# HAProxy : un seul fichier PEM = fullchain + clé privée
cat web01.crt intermediate.crt web01.key > /etc/haproxy/certs/web01.pem
bind :443 ssl crt /etc/haproxy/certs/ alpn h2,http/1.1
```
Tester la configuration puis recharger : `nginx -t && systemctl reload nginx` (un reload, **pas** un restart).

##### NSS (Chrome Linux, Firefox, outils)
```bash
sudo apt install libnss3-tools
certutil -d sql:$HOME/.pki/nssdb -A -t "C,," -n "Exemple Root CA" -i root.crt      # CA de confiance pour TLS
certutil -d sql:$HOME/.pki/nssdb -L
# Légende des flags : C = CA de confiance pour SSL client/serveur ; T = CA de confiance pour clients ; P = peer de confiance
```

#### Firefox (entreprise)
`policies.json` (dans `distribution/`) :
```json
{ "policies": {
    "Certificates": {
      "ImportEnterpriseRoots": true,
      "Install": [ "/etc/ssl/exemple/root.crt" ]
    }
}}
```
`ImportEnterpriseRoots` : Firefox lit les racines ajoutées au magasin du système. Sous Linux, utilisez plutôt `Install` [S7].

#### MacOS et iOS

```bash
# Importer une racine pour tout le système
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain root.crt
# Importer SON PROPRE PKCS#12 (cert + clé privée) dans le trousseau de session
security import alice.p12 -k ~/Library/Keychains/login.keychain-db -P 'motdepasse' -T /usr/bin/codesign
# Rechercher / vérifier / supprimer
security find-certificate -a -c "Exemple" -Z /Library/Keychains/System.keychain
security verify-cert -c leaf.crt -r root.crt -p ssl -s web01.exemple.lan
sudo security delete-certificate -Z <SHA1> /Library/Keychains/System.keychain
# Identités utilisables pour signer du code
security find-identity -v -p codesigning
```
- **Gestion de flotte** : profils de configuration `.mobileconfig` (payload *Certificate* + *SCEP/ACME*) via MDM (Jamf, Intune, Kandji…).
- **iOS** : après installation manuelle d'un profil racine, il faut **activer la confiance complète** : *Réglages → Général → Informations → Réglages des certificats de confiance* [S9].
- La limite de durée de 398 jours fixée par Apple ne vise que les racines **préinstallées**, pas celles ajoutées par l'utilisateur ou l'administrateur [S8].

**Pourquoi iOS demande une seconde confirmation** : installer un profil et accorder la confiance sont deux gestes distincts, pour qu'un utilisateur trompé par une page web n'approuve pas d'un seul geste une racine inconnue. Un appareil **géré** par l'entreprise n'a pas cette étape [S9].

#### Android

- **Installation manuelle** : Paramètres → Sécurité → Chiffrement et identifiants → Installer un certificat (CA / VPN & apps / Wi-Fi).
- **Depuis Android 7 (API 24)**, les apps ciblant ≥ API 24 **ne font pas confiance aux CA utilisateur** par défaut [S10]. Pour une app de dev/entreprise :
```xml
<!-- res/xml/network_security_config.xml -->
<network-security-config>
  <base-config cleartextTrafficPermitted="false">
    <trust-anchors>
      <certificates src="system"/>
      <certificates src="@raw/exemple_root"/>   <!-- CA embarquée dans l'app -->
    </trust-anchors>
  </base-config>
  <!-- Pour le debug uniquement -->
  <debug-overrides><trust-anchors><certificates src="user"/></trust-anchors></debug-overrides>
</network-security-config>
```
- **Certificate pinning** : possible via `<pin-set>` — à manier avec précaution (casse en cas de rotation ; épingler la clé de l'intermédiaire + une clé de secours).

**Pourquoi Android ignore les racines de l'utilisateur** : pour lire le trafic d'une application, il suffisait de convaincre quelqu'un d'installer une racine. Depuis Android 7, c'est le **développeur** qui décide [S10]. Conséquence en entreprise : un proxy qui déchiffre le HTTPS fonctionne pour le navigateur, et bloque beaucoup d'applications.

**L'épinglage** (*pinning*), défini : l'application n'accepte qu'une clé précise, même si une autre autorité de confiance a signé. Très protecteur, mais si la clé change sans que l'application ait été mise à jour, **elle ne se connecte plus**, et l'on ne peut plus la corriger par le réseau. D'où la clé de secours, créée d'avance et gardée hors ligne.

#### Conteneurs et Kubernetes

```dockerfile
# Image Debian/Ubuntu
COPY exemple-root.crt /usr/local/share/ca-certificates/exemple-root.crt
RUN apt-get update && apt-get install -y ca-certificates && update-ca-certificates

# Image Alpine
COPY exemple-root.crt /usr/local/share/ca-certificates/
RUN apk add --no-cache ca-certificates && update-ca-certificates

# Applications Java dans l'image
RUN keytool -importcert -trustcacerts -cacerts -storepass changeit -noprompt \
    -alias exemple-root -file /tmp/exemple-root.crt
```
```bash
# Kubernetes
kubectl create secret tls web-tls --cert=web01-fullchain.crt --key=web01.key -n prod
kubectl create configmap exemple-ca --from-file=ca.crt=root.crt -n prod   # monter dans les pods
kubeadm certs check-expiration        # certificats : 1 an par défaut ; autorité : 10 ans
kubeadm certs renew all
```
- Durées par défaut de `kubeadm` : [S11]. Renouveler ne suffit pas, il faut **redémarrer** les composants du plan de contrôle.
- **trust-manager** (projet cert-manager) distribue des *bundles* de CA à tous les namespaces.
- **Service mesh** (Istio/Linkerd/Cilium) : mTLS automatique avec rotation courte (SPIFFE/SPIRE : identités `spiffe://domaine/ns/…`).
- **Ne jamais** `COPY` une clé privée dans l'image ; utiliser Secrets (chiffrés au repos) / CSI Secrets Store / Vault Agent.

**Pourquoi l'image doit contenir la racine** : un conteneur possède **son propre** système de fichiers. La racine installée sur l'hôte n'y existe pas. Trois façons de l'apporter :

| Méthode | Avantage | Limite |
|---|---|---|
| Dans l'image, à la construction | Simple, reproductible | Reconstruire **toutes** les images pour changer de racine |
| Fichier monté au démarrage | Changement sans reconstruction | Chaque programme doit savoir où lire |
| Outil dédié (trust-manager) | Un seul endroit à modifier | Kubernetes seulement |

#### Environnements dev : variables à connaître

| Outil | Variable / option |
|-------|-------------------|
| OpenSSL / beaucoup d'outils C | `SSL_CERT_FILE`, `SSL_CERT_DIR` |
| Python `requests` | `REQUESTS_CA_BUNDLE`, `verify=` |
| Python `ssl` / `urllib` | `SSL_CERT_FILE`, `ssl.create_default_context(cafile=…)` |
| pip | `PIP_CERT`, `pip --cert` ; depuis la version 24.2, pip lit aussi le magasin du système [S12] |
| Node.js | `NODE_EXTRA_CA_CERTS` (**ajoute** aux racines) ; `--use-system-ca` pour lire le magasin du système [S13] |
| npm | `npm config set cafile /chemin/root.crt` |
| curl | `--cacert`, `--capath`, `CURL_CA_BUNDLE` ; sous Windows, le `curl` du système lit le magasin Windows [S14] |
| Git | `http.sslCAInfo`, `GIT_SSL_CAINFO` |
| Java | `-Djavax.net.ssl.trustStore=… -Djavax.net.ssl.trustStorePassword=…` |
| Go | Magasin du système ; `SSL_CERT_FILE` et `SSL_CERT_DIR` hors Windows et macOS [S15] |
| .NET | Magasin OS ; `X509Chain` personnalisable |

**Ajouter ou remplacer ?** C'est le piège de ce tableau. `NODE_EXTRA_CA_CERTS` **ajoute** votre racine aux autres [S13]. `REQUESTS_CA_BUNDLE` [S20], `CURL_CA_BUNDLE` [S14] et `SSL_CERT_FILE` [S15] **remplacent** la liste : si le fichier ne contient que votre racine, tous les sites publics deviennent inaccessibles. Donnez-leur un bundle **complet**, celui du système après mise à jour.

**Ce que désactive vraiment `verify=False`** : le trafic reste chiffré, mais **avec n'importe qui**. L'homme du milieu présente son propre certificat, le programme l'accepte, et lui remet les mots de passe. Le chiffrement sans vérification ne protège que d'un espion passif.

> ❌ **Anti-pattern** : `curl -k`, `verify=False`, `NODE_TLS_REJECT_UNAUTHORIZED=0`, `GIT_SSL_NO_VERIFY=1`. Ils désactivent la vérification : à proscrire autrement qu'en test jetable.

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

**Essayé le 2026-12-26** : Debian, Java et nginx en mTLS. **Non exécuté** : macOS, iOS, Android, Kubernetes et les commandes Windows qui modifient un magasin ; elles suivent les documentations citées.

## Risques et attaques
- **Vérification désactivée** (`curl -k`, `verify=False`) : plus aucune protection contre l'homme du milieu.
- **Racine de trop** : elle peut faire accepter n'importe quel nom.
- **Racine oubliée** dans Java, Firefox, un conteneur ou un équipement : panne au renouvellement.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Contrôler qui peut ajouter une racine | Essentiel | Avis | — |
| Déployer la racine par GPO, gestion de parc ou image, pas à la main | Renforcé | Avis | — |
| Ne jamais désactiver la vérification hors d'un essai jetable | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `ca-certificates` (en root).

```bash
cd "$(mktemp -d)"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout ac.key -out ac.crt -days 5 -subj "/CN=Racine labo" 2>/dev/null
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout s.key -out s.csr -subj "/CN=srv.test" 2>/dev/null
openssl x509 -req -in s.csr -CA ac.crt -CAkey ac.key -CAcreateserial -days 5 -out s.crt 2>/dev/null
echo "avant :"; openssl verify s.crt 2>&1 | tail -1
cp ac.crt /usr/local/share/ca-certificates/racine-labo.crt; update-ca-certificates 2>/dev/null | tail -2
echo "après :"; openssl verify s.crt
rm /usr/local/share/ca-certificates/racine-labo.crt; update-ca-certificates --fresh >/dev/null 2>&1
echo "retrait :"; openssl verify s.crt 2>&1 | tail -1
```

1. Quel fichier OpenSSL a-t-il consulté ?
2. Un programme Python avec `certifi` verrait-il cette racine ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : la confiance dépend du magasin, pas du certificat

Sans droits d'administrateur ni modification du système : deux magasins sont de simples fichiers.

```bash
cd "$(mktemp -d)"; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
for r in interne autre; do openssl req -x509 $EC -keyout $r.key -out $r.crt -days 9 -subj "/CN=Racine $r" 2>/dev/null; done
printf 'basicConstraints=critical,CA:TRUE\n' > ca.ext
openssl req -new $EC -keyout i.key -out i.csr -subj "/CN=Intermediaire" 2>/dev/null; openssl x509 -req -in i.csr -CA interne.crt -CAkey interne.key -days 8 -extfile ca.ext -out i.crt 2>/dev/null
openssl req -new $EC -keyout s.key -out s.csr -subj "/CN=srv.test" 2>/dev/null; openssl x509 -req -in s.csr -CA i.crt -CAkey i.key -days 5 -out s.crt 2>/dev/null
v() { echo "- $1 : $(openssl verify -no-CApath -no-CAstore "${@:2}" 2>&1 | grep -E 'OK$|^error' | head -1)"; }
cat interne.crt autre.crt > bundle.pem
v "magasin avec la bonne racine"          -CAfile interne.crt -untrusted i.crt s.crt
v "magasin avec une autre racine"         -CAfile autre.crt -untrusted i.crt s.crt
v "bundle des deux"                       -CAfile bundle.pem -untrusted i.crt s.crt
v "intermédiaire seul dans le magasin"    -CAfile i.crt s.crt
v "idem, chaîne partielle acceptée"       -partial_chain -CAfile i.crt s.crt
echo "nom de fichier attendu par OpenSSL : $(openssl x509 -in interne.crt -noout -subject_hash).0"
python3 -c "import ssl; p = ssl.get_default_verify_paths(); print('Python cherche dans', p.openssl_cafile_env, 'puis', p.openssl_cafile)"
```

3. Le certificat `s.crt` n'a jamais changé. Qu'est-ce qui décide du résultat ?
4. Pourquoi un intermédiaire placé seul dans le magasin est-il refusé par défaut ? Quels logiciels pourraient se comporter autrement ?
5. Lancez la dernière commande dans un conteneur, puis sur votre poste : les chemins sont-ils les mêmes ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et Python 3.

## Fiches liées
- [[Certificat_X509_et_chaine_de_confiance]]
- [[Depannage_des_certificats]]
- [[LDAPS_sur_Active_Directory]]
- [[Architecture_et_installation_AD_CS]]

## Sources
- [S1] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *X509_STORE_CTX_get_error - codes d'erreur*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man3/X509_STORE_CTX_get_error/
- [S3] *Firefox 120.0 Release Notes*, Mozilla, version 120.0, 2023-11-21 — https://www.mozilla.org/en-US/firefox/120.0/releasenotes/
- [S4] *SmartScreen reputation for Windows app developers*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation
- [S5] *about_Execution_Policies*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
- [S6] *Requirements to use AppLocker*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/applocker/requirements-to-use-applocker
- [S7] *Firefox Policy Templates*, Mozilla, version page consultée, 2026-12-26 — https://mozilla.github.io/policy-templates/
- [S8] *About upcoming limits on trusted certificates*, Apple, version page consultée, 2023-08-21 — https://support.apple.com/en-us/102028
- [S9] *Trust manually installed certificate profiles in iOS, iPadOS, and visionOS*, Apple, version page consultée, 2026-12-26 — https://support.apple.com/en-us/102390
- [S10] *Network security configuration*, Android Developers, version page consultée, 2026-12-26 — https://developer.android.com/privacy-and-security/security-config
- [S11] *Certificate Management with kubeadm*, Kubernetes, version page consultée, 2026-12-26 — https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/
- [S12] *HTTPS Certificates*, pip, version page consultée, 2026-12-26 — https://pip.pypa.io/en/stable/topics/https-certificates/
- [S13] *Command-line API*, Node.js, version page consultée, 2026-12-26 — https://nodejs.org/api/cli.html
- [S14] *TLS Certificate Verification*, curl, version page consultée, 2026-12-26 — https://curl.se/docs/sslcerts.html
- [S15] *Package crypto/x509*, Go, version page consultée, 2026-12-26 — https://pkg.go.dev/crypto/x509
- [S16] *update-ca-certificates(8)*, Debian, version page consultée, 2026-12-26 — https://manpages.debian.org/stable/ca-certificates/update-ca-certificates.8.en.html
- [S17] *Using Shared System Certificates*, Fedora, version page consultée, 2026-12-26 — https://docs.fedoraproject.org/en-US/quick-docs/using-shared-system-certificates/
- [S18] *Verify repository client with certificates*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/security/certificates/
- [S19] *Apache Module mod_ssl*, Apache, version page consultée, 2026-12-26 — https://httpd.apache.org/docs/current/mod/mod_ssl.html
- [S20] *Advanced Usage - SSL Cert Verification*, Requests, version page consultée, 2026-12-30 — https://requests.readthedocs.io/en/latest/user/advanced/
