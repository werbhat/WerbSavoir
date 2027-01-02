---
id: SAV-09-017
titre: Formats de certificats et conversions
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 7468 - Textual Encodings of PKIX, PKCS, and CMS Structures"
    organisme: IETF
    version: "Standards Track"
    date: 2015-04
    url: https://www.rfc-editor.org/rfc/rfc7468.txt
  - titre: "RFC 7292 - PKCS #12 - Personal Information Exchange Syntax v1.1"
    organisme: IETF
    version: "Informational"
    date: 2014-07
    url: https://www.rfc-editor.org/rfc/rfc7292.txt
  - titre: "RFC 2986 - PKCS #10 - Certification Request Syntax Specification Version 1.7"
    organisme: IETF
    version: "Informational"
    date: 2000-11
    url: https://www.rfc-editor.org/rfc/rfc2986.txt
  - titre: "openssl-pkcs12 - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man1/openssl-pkcs12/
  - titre: "PFXExportCertStoreEx function"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/api/wincrypt/nf-wincrypt-pfxexportcertstoreex
  - titre: "Export-PfxCertificate"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/pki/export-pfxcertificate?view=windowsserver2025-ps
  - titre: "The keytool Command"
    organisme: Oracle
    version: "JDK 21"
    date: 2026-12-26
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/keytool.html
  - titre: "Export-Certificate (pki)"
    organisme: Microsoft
    version: "page"
    date: 2016-12-20
    url: https://learn.microsoft.com/en-us/powershell/module/pki/export-certificate
  - titre: "X509Certificate2.GetCertContentType Method"
    organisme: Microsoft
    version: "page"
    date: 2025-07-01
    url: https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.x509certificates.x509certificate2.getcertcontenttype
  - titre: "certutil"
    organisme: Microsoft
    version: "page"
    date: 2025-05-01
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
  - titre: "Quick Start"
    organisme: WireGuard
    version: "page consultée"
    date: 2026-12-30
    url: https://www.wireguard.com/quickstart/
  - titre: "Configuring HTTPS servers"
    organisme: nginx
    version: "page consultée"
    date: 2026-12-30
    url: https://nginx.org/en/docs/http/configuring_https_servers.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Formats de certificats et conversions

## L'essentiel en 3 lignes
- Un même certificat peut être emballé de plusieurs façons : **PEM** (texte) ou **DER** (binaire).
- Le **PFX / P12** contient la **clé privée** : il se traite comme un mot de passe et ne se **partage jamais**. On partage le `.cer`.
- L'extension du fichier ne prouve rien : regardez l'en-tête ou inspectez le contenu.

## Fonctionnement

**Légende** : 🔒 secret, ne pas transmettre · ✅ pas de clé privée · ⚠️ à contrôler

| Fichier | Contenu | Clé privée ? |
|---|---|---|
| `.pem`, `.crt`, `.cer` | Certificat, en texte ou en binaire | ⚠️ Rarement |
| `.der` | Certificat en binaire | ✅ Non |
| `.key` | Clé privée | 🔒 **Oui** |
| `.csr`, `.req` | Demande de certificat : nom, clé publique, signature [S3] | ✅ Non |
| `.p7b` | Chaîne de certificats | ✅ Non |
| `.pfx`, `.p12` | Clé, certificat et chaîne, protégés par mot de passe [S2] | 🔒 **Oui** |

En PEM, l'en-tête dit ce que contient le fichier [S1] : `CERTIFICATE`, `CERTIFICATE REQUEST`, `PRIVATE KEY` (clé **en clair**) ou `ENCRYPTED PRIVATE KEY`.

Avec OpenSSL 3, un PFX est protégé par défaut par AES-256 et PBKDF2 ; l'option `-legacy` permet de relire d'anciens fichiers en RC2 [S4].

### Les définitions à connaître

Trois notions se mélangent souvent :

| Notion | Question | Exemples |
|---|---|---|
| **Structure** | Quels champs, dans quel ordre ? | X.509, PKCS#8, PKCS#10, PKCS#12 |
| **Encodage** | Comment les écrire en octets ? | **DER** (binaire), **PEM** (texte) |
| **Extension du fichier** | Comment l'a-t-on nommé ? | `.crt`, `.cer`, `.pem` : **simple convention** |

Convertir de PEM en DER change l'**encodage**, pas le certificat : la signature reste valable et l'empreinte SHA-256 du certificat est la même. Passer d'un PFX à un `.cer` change la **structure**, et abandonne la clé.

- **DER** : écriture binaire unique d'une structure ASN.1. Commence par l'octet `30`.
- **PEM** : le même DER en Base64, entre deux lignes `-----BEGIN…` et `-----END…` [S1]. Se copie dans un courriel, et peut contenir **plusieurs** éléments à la suite.
- **Base64** : écriture de 3 octets avec 4 caractères. **Ce n'est pas un chiffrement** : une clé en PEM est en clair.
- **PKCS** : série de formats, chacun avec un numéro.

| Numéro | Contient | À retenir |
|---|---|---|
| PKCS#1 | Clé **RSA** seule | Ancien, en-tête `RSA PRIVATE KEY` |
| PKCS#7 | Certificats et signatures | `.p7b`, sans clé privée |
| **PKCS#8** | **Toute** clé privée, chiffrée ou non | Format actuel |
| PKCS#10 | Demande (CSR) | Sans clé privée |
| PKCS#11 | Rien : c'est une **interface** vers un matériel | HSM, cartes à puce |
| **PKCS#12** | Clé, certificat, chaîne | `.pfx`, `.p12` |

### Que partager, et avec qui ?

> 🔒 **La règle** : la **clé publique** (le certificat, `.cer`) se donne à tout le monde. La **clé privée** (`.key`, `.pfx`, `.p12`) ne se donne à **personne** : elle reste sur la machine qui l'utilise. Un **PFX contient la clé privée**. Si quelqu'un vous le demande « pour faire confiance au serveur », il se trompe de fichier.

#### Pourquoi c'est l'erreur la plus fréquente

Quatre raisons expliquent la confusion, et chacune a sa réponse.

| Ce que l'on croit | La réalité |
|---|---|
| « Il lui faut le certificat, j'exporte le PFX » | Le certificat seul est le `.cer`. Le PFX, c'est le certificat **plus** la clé privée |
| « Avec le PFX, ça marche » | Oui, car il contient aussi le certificat. Mais on a donné la clé de la maison pour montrer son adresse |
| « Il est protégé par un mot de passe » | Le destinataire reçoit aussi le mot de passe. Une fois le fichier copié, il peut le garder, l'ouvrir et le transmettre |
| « C'est un fournisseur de confiance » | Il devient capable d'**être** votre serveur. Son poste, ses sauvegardes et sa messagerie doivent alors être aussi protégés que votre serveur |

**Ce que permet une clé privée volée** :
- clé d'un **serveur** : se faire passer pour lui, sans aucune alerte chez les clients ;
- clé d'un **utilisateur** : se connecter à sa place, signer à sa place, lire les messages chiffrés pour lui ;
- clé de **signature de code** : diffuser un logiciel malveillant qui semble venir de vous ;
- clé d'une **AC** : fabriquer n'importe quelle identité. Toute la PKI est à refaire.

#### Qui reçoit quoi

```mermaid
flowchart LR
    K["Serveur<br/>clé privée"] -->|"CSR<br/>demande"| AC["AC"]
    AC -->|".cer<br/>certificat signé"| K
    AC -->|".cer de la racine"| C["Clients et<br/>prestataires"]
```

La clé privée n'est sur **aucune** flèche : elle est créée dans le serveur et n'en sort pas.

| Destinataire | Son besoin | À lui donner | À ne jamais lui donner |
|---|---|---|---|
| **Client, collègue, prestataire** | Se connecter sans alerte | Le `.cer` de l'**AC racine** (et de l'intermédiaire s'il le faut), et l'empreinte par un autre canal | Le PFX du serveur, encore moins celui de l'AC |
| **Votre AC, ou un fournisseur de certificats** | Signer votre certificat | La **CSR** (`.csr`) | La clé privée : une AC n'en a **pas besoin** pour signer |
| **Administrateur qui installe un serveur** | Un certificat pour cette machine | Rien : il crée la clé **sur** le serveur et envoie une CSR | La clé d'un autre serveur |
| **Correspondant qui vous écrit chiffré** | Chiffrer pour vous | Votre `.cer` | Votre PFX : il lirait tous vos messages |
| **Celui qui vérifie vos signatures** | Contrôler l'auteur | Votre `.cer`, ou celui de l'AC | Votre PFX : il signerait à votre place |
| **Partenaire en TLS mutuel** | Reconnaître votre client | Le `.cer` de votre AC ou de votre client | Votre clé : chaque partie garde la sienne |

#### La bonne procédure : la clé naît où elle sert

1. **Sur le serveur**, créer la clé et la demande. La clé ne bouge plus.
2. Envoyer la **CSR** à l'AC. Elle contient le nom, la clé **publique** et une signature qui prouve que vous détenez la clé privée [S3].
3. L'AC renvoie le certificat (`.cer`).
4. L'installer sur le serveur, à côté de la clé qui n'a pas bougé.
5. Donner aux clients le `.cer` de la **racine**.

```bash
# 1. Sur le serveur : la clé reste ici, lisible par son seul propriétaire
umask 077
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out srv.key
openssl req -new -key srv.key -out srv.csr -subj "/CN=srv.exemple.lan" -addext "subjectAltName=DNS:srv.exemple.lan"
# 2. Seul srv.csr part vers l'AC
```

Sous Windows, exporter **sans** la clé, à donner :

```powershell
# Export-Certificate n'inclut jamais la clé privée
Export-Certificate -Cert Cert:\LocalMachine\My\<empreinte> -FilePath C:\Temp\srv.cer
```

La documentation le précise : la clé privée n'est pas incluse dans cet export [S8]. Dans l'assistant graphique, la bonne réponse est **« Non, ne pas exporter la clé privée »**.

#### Contrôler un fichier avant de l'envoyer

L'extension ne prouve rien : un PFX renommé en `.cer` reste un PFX, et un `.pem` peut contenir le certificat **et** la clé.

```bash
controle() {
  if grep -aq "PRIVATE KEY" "$1"; then echo "$1 : STOP, contient une clé privée"
  elif openssl pkcs12 -in "$1" -noout -passin pass: </dev/null 2>/dev/null; then echo "$1 : STOP, PFX sans mot de passe"
  elif openssl x509 -in "$1" -noout -passin pass: </dev/null 2>/dev/null; then echo "$1 : certificat seul, partageable"
  elif openssl req -in "$1" -noout </dev/null 2>/dev/null; then echo "$1 : demande (CSR), à envoyer à l'AC"
  else echo "$1 : STOP, PFX ou contenu inconnu"; fi
}
controle srv.cer
```

```powershell
# Cert = certificat seul. Pfx = contient une clé privée, ne pas envoyer
[Security.Cryptography.X509Certificates.X509Certificate2]::GetCertContentType("C:\Temp\srv.cer")
```

Cette méthode indique le type **réel** du contenu, quelle que soit l'extension [S9]. Pour un fichier texte (`.pem`), cherchez aussi `PRIVATE KEY` : elle ne signale pas une clé ajoutée à la suite du certificat.

#### Les rares cas où un PFX est légitime

Un PFX sert à **déplacer** une identité entre deux endroits que **vous** administrez. Il n'est jamais un moyen de partage.

| Cas | Pourquoi la clé doit bouger | Mieux, si c'est possible |
|---|---|---|
| Plusieurs machines sous le **même nom** (ferme web, répartiteur, LDAPS sur plusieurs DC) | Elles présentent la même identité | Un certificat et une clé **par machine**, avec le nom commun ajouté dans le SAN |
| Un utilisateur qui installe **son** certificat sur **son** second appareil | C'est la même personne | Une carte à puce, ou un certificat par appareil |
| Sauvegarde ou récupération d'une clé de **chiffrement** | Sans elle, les données sont perdues | L'archivage de l'AC, sous double contrôle ([[Exploitation_et_sauvegarde_AD_CS]]) |
| Remplacement d'un serveur | Continuité | Créer une nouvelle clé et un nouveau certificat |

Si vous êtes dans un de ces cas :
1. Exporter en **AES-256**, protégé par un **groupe** du domaine, ou par un mot de passe long et aléatoire.
2. Transférer par un canal chiffré, directement de machine à machine. Jamais par courriel, messagerie instantanée, ticket, dépôt Git ou partage ouvert.
3. Donner le mot de passe par un **autre canal**, à une personne identifiée.
4. Importer la clé comme **non exportable**.
5. **Supprimer** le PFX des deux côtés, corbeille et sauvegardes comprises.
6. Noter qui a fait quoi, et quand.

#### Un PFX a déjà été partagé : que faire

Il faut considérer la clé comme **compromise**, même si le destinataire est de bonne foi : on ne peut pas prouver qu'aucune copie n'existe.

1. **Créer une nouvelle paire de clés** et demander un nouveau certificat. Un renouvellement **avec la même clé** ne règle rien.
2. L'installer, et vérifier que le service présente bien le nouveau.
3. **Révoquer** l'ancien avec le motif « clé compromise », puis publier la CRL ([[Revocation_CRL_et_OCSP]]) :

```powershell
certutil -revoke <NuméroDeSérie> 1    # 1 = Key compromise
certutil -crl                         # publie une nouvelle liste
```

4. Demander la suppression du fichier, et envoyer à la place le `.cer` de la racine.
5. Chercher les autres copies : messagerie, partages, tickets, sauvegardes.
6. Contrôler les journaux depuis la date de l'envoi. Si la clé était celle d'une **AC**, traiter l'événement comme un incident majeur.

> **Changer le mot de passe du PFX ne sert à rien** : la copie déjà envoyée garde l'ancien.

Le code `1` correspond au motif *Key compromise* de `certutil` [S10].

#### La même règle avec les autres outils

| Outil | À partager | À ne **jamais** partager | Comment les distinguer |
|---|---|---|---|
| **Certificats** | `.cer`, `.crt`, `.csr` (à l'AC) | `.pfx`, `.p12`, `.key`, `.jks` avec clé | Contrôle ci-dessus |
| **Let's Encrypt** | `cert.pem`, `chain.pem`, `fullchain.pem` | `privkey.pem` | Le nom, puis `PRIVATE KEY` dans le fichier |
| **SSH** ([[Guide_OpenSSH]]) | `id_ecdsa.pub` | `id_ecdsa` | `.pub` ; une seule ligne |
| **PuTTY, WinSCP** ([[Guide_PuTTY]]) | Le texte du cadre de PuTTYgen | `.ppk` | `Private-Lines` dans le fichier |
| **GnuPG** ([[Guide_GnuPG]]) | Résultat de `--export` | Résultat de `--export-secret-keys` | `PUBLIC` ou `PRIVATE` sur la première ligne |
| **WireGuard** | Résultat de `wg pubkey` | Résultat de `wg genkey` [S11], et le fichier de configuration qui contient `PrivateKey` | **Impossible à l'œil** : les deux sont en Base64 et de même longueur |

> **WireGuard, le piège** : envoyer un fichier `client.conf` tout prêt, c'est envoyer la clé privée du client. Mieux : le client crée sa paire et ne donne que sa clé publique.

### Formats et conteneurs

#### Le panorama : une clé, un certificat, plusieurs « emballages »

```mermaid
flowchart LR
    subgraph Encodage
      DER[DER<br/>binaire ASN.1]
      PEM[PEM<br/>Base64 + BEGIN/END]
    end
    subgraph Contenu
      KEY[Clé privée<br/>PKCS#8 / PKCS#1 / SEC1]
      CERT[Certificat X.509]
      CSR[Demande CSR<br/>PKCS#10]
      CHAIN[Chaîne PKCS#7 / P7B]
      BUNDLE[Clé + cert + chaîne<br/>PKCS#12 / PFX · JKS]
    end
    DER -.encode.- PEM
    KEY --> BUNDLE
    CERT --> BUNDLE
    CHAIN --> BUNDLE
```

#### Tableau des formats

| Extension | Encodage | Contient | Notes |
|-----------|----------|----------|-------|
| `.pem` | PEM (texte) | Au choix : cert, clé, chaîne, CSR | Reconnaître via l'en-tête `-----BEGIN …-----` |
| `.crt` / `.cer` | PEM **ou** DER | Certificat(s) | Windows `.cer` est souvent DER |
| `.der` | DER | Certificat ou clé | Binaire |
| `.key` | PEM | Clé privée | Pas d'extension normalisée |
| `.csr` / `.req` | PEM ou DER | Demande PKCS#10 | |
| `.p7b` / `.p7c` | PEM ou DER | Certificats + CRL, **sans clé privée** | PKCS#7, Windows/Java |
| `.pfx` / `.p12` | DER binaire | **Clé privée + cert + chaîne**, protégé par mot de passe | PKCS#12 ; IIS, Windows, import Java/macOS |
| `.jks` | Binaire Java | Clés + certs | Format propriétaire d'Oracle ; PKCS12 est le défaut depuis JDK 9 [S7] |
| `.pkcs8` | PEM/DER | Clé privée (chiffrée ou non) | Format moderne de clé |
| `.crl` | DER/PEM | Liste de révocation | |
| `.cat` | PKCS#7 | Catalogue de hashes Windows | Signature de pilotes/paquets |

##### En-têtes PEM (à savoir reconnaître)

| En-tête | Signification |
|---------|--------------|
| `-----BEGIN CERTIFICATE-----` | Certificat X.509 |
| `-----BEGIN PRIVATE KEY-----` | Clé privée PKCS#8 (non chiffrée) |
| `-----BEGIN ENCRYPTED PRIVATE KEY-----` | PKCS#8 chiffrée par passphrase |
| `-----BEGIN RSA PRIVATE KEY-----` | RSA, ancien format PKCS#1 |
| `-----BEGIN EC PRIVATE KEY-----` | EC, format SEC1 |
| `-----BEGIN CERTIFICATE REQUEST-----` | CSR |
| `-----BEGIN PKCS7-----` | Chaîne P7B |
| `-----BEGIN PUBLIC KEY-----` | Clé publique |

#### L'ordre dans un fichier de chaîne

Un fichier PEM à plusieurs certificats se lit **de haut en bas** : feuille, intermédiaire, et la racine en dernier si on la met.

```text
-----BEGIN CERTIFICATE-----   ← 1. la feuille, celle dont le serveur a la clé
-----BEGIN CERTIFICATE-----   ← 2. l'AC qui a signé la feuille
-----BEGIN CERTIFICATE-----   ← 3. facultatif : la racine
```

Si l'intermédiaire vient en premier, nginx compare à la clé privée le **premier** certificat du fichier et refuse de démarrer : `key values mismatch` [S12]. Autre piège : `openssl x509 -in chaine.pem` ne lit que le **premier** certificat du fichier et ignore les autres sans le dire (mesuré avec OpenSSL 3.5.5).

#### Comment un PFX protège la clé

1. Le mot de passe passe dans une fonction lente (PBKDF2), avec un sel et un nombre de tours.
2. Le résultat chiffre la clé et les certificats.
3. Un MAC, calculé lui aussi avec le mot de passe, détecte un mauvais mot de passe ou un fichier modifié.

La solidité dépend donc du **mot de passe**, puisque celui qui a le fichier peut essayer autant qu'il veut, chez lui. Un ancien PFX en RC2 40 bits tombe même avec un bon mot de passe : c'est la **clé** de chiffrement qui est trop courte.

#### Conversions OpenSSL (indispensables)

```bash
# --- Certificat ---
openssl x509 -in cert.crt -outform DER -out cert.der          # PEM → DER
openssl x509 -inform DER -in cert.der -out cert.pem            # DER → PEM

# --- Clé privée ---
openssl pkcs8 -topk8 -nocrypt -in rsa.key -out pkcs8.key       # PKCS#1 → PKCS#8 (sans passphrase)
openssl pkcs8 -topk8 -v2 aes-256-cbc -in rsa.key -out enc.key  # idem + chiffrée
openssl rsa -in enc.key -out plain.key                         # retirer la passphrase (RSA)
openssl pkey -in enc.key -out plain.key                        # idem, tous types de clés

# --- PFX / PKCS#12 ---
# PEM → PFX (clé + cert + chaîne)
openssl pkcs12 -export -inkey server.key -in server.crt -certfile chain.pem \
  -name "serveur" -out server.pfx
# PFX → PEM (tout)
openssl pkcs12 -in server.pfx -nodes -out all.pem
# PFX → cert seul / clé seule / chaîne seule
openssl pkcs12 -in server.pfx -clcerts -nokeys -out server.crt
openssl pkcs12 -in server.pfx -nocerts -nodes -out server.key
openssl pkcs12 -in server.pfx -cacerts -nokeys -out chain.pem

# --- P7B ---
openssl crl2pkcs7 -nocrl -certfile chain.pem -out chain.p7b    # PEM → P7B
openssl pkcs7 -print_certs -in chain.p7b -out chain.pem        # P7B → PEM

# --- Java ---
keytool -importkeystore -srckeystore server.pfx -srcstoretype PKCS12 \
        -destkeystore server.p12 -deststoretype PKCS12             # normaliser
keytool -importcert -file ca.crt -alias maca -keystore truststore.p12 -storetype PKCS12
```

> ⚠️ **OpenSSL 3.x + vieux PFX** : si l'import échoue (`unsupported`, `RC2-40`), ajoutez `-legacy` à `openssl pkcs12`. Côté Windows, la protection moderne (PBES2, AES-256) existe depuis Windows 10 1709 et Windows Server 2019 [S5]. Pour un Windows plus ancien, il faudra `-certpbe PBE-SHA1-3DES -keypbe PBE-SHA1-3DES -macalg sha1`.
>
> ⚠️ `Export-PfxCertificate` emploie encore **3DES et SHA-1 par défaut** : ajoutez `-CryptoAlgorithmOption AES256_SHA256` [S6].

#### Inspecter n'importe quoi

```bash
openssl x509 -in cert.pem -noout -text                        # tout le certificat
openssl x509 -in cert.pem -noout -subject -issuer -dates -serial
openssl x509 -in cert.pem -noout -ext subjectAltName,keyUsage,extendedKeyUsage,basicConstraints
openssl x509 -in cert.pem -noout -fingerprint -sha256
openssl req  -in req.csr  -noout -text -verify                # CSR
openssl crl  -in list.crl -noout -text                        # CRL
openssl pkcs12 -in file.pfx -info -nokeys                     # PFX (demande le mot de passe)
openssl asn1parse -in cert.pem                                # structure ASN.1 brute

# Une clé correspond-elle au certificat ? Les 3 hash doivent être IDENTIQUES
openssl x509 -in cert.pem -noout -pubkey | openssl sha256
openssl pkey -in key.pem  -pubout        | openssl sha256
openssl req  -in req.csr  -noout -pubkey | openssl sha256

# Inspecter un serveur distant (avec SNI) et récupérer sa chaîne
openssl s_client -connect www.exemple.test:443 -servername www.exemple.test -showcerts </dev/null
openssl s_client -connect www.exemple.test:443 -servername www.exemple.test </dev/null 2>/dev/null | openssl x509 -noout -dates -subject -issuer
```

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **PFX donné à un client ou à un prestataire** : il reçoit l'identité complète du serveur, alors que le `.cer` de la racine suffisait.
- **Clé envoyée par messagerie** : on transmet la **demande** (CSR), jamais la clé privée.
- **PFX oublié** sur un partage : son mot de passe peut être attaqué hors ligne (avis).
- **Clé et certificat dépareillés** : le service refuse de démarrer. Comparez les clés publiques (voir l'exercice).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Générer la clé sur la machine qui l'utilise, n'envoyer que la demande | Essentiel | Avis | — |
| Ne transmettre à un tiers que des `.cer`, jamais un PFX ni une `.key` | Essentiel | Avis | — |
| Contrôler le contenu réel d'un fichier avant de l'envoyer | Essentiel | Avis | — |
| Révoquer et remplacer toute clé privée transmise à un tiers | Essentiel | Avis | — |
| Supprimer les PFX après import | Essentiel | Avis | — |
| Régénérer les anciens PFX protégés en RC2 ou 3DES | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"; export MDP='Essai-2026'
openssl req -x509 -newkey rsa:3072 -nodes -keyout s.key -out s.crt -days 1 -subj "/CN=labo.test" 2>/dev/null
openssl x509 -in s.crt -outform DER -out s.der                                   # PEM vers DER
openssl x509 -inform DER -in s.der -noout -subject
openssl pkcs12 -export -inkey s.key -in s.crt -passout env:MDP -out s.pfx        # vers PFX
openssl pkcs12 -in s.pfx -info -noout -passin env:MDP 2>&1 | head -3             # protection utilisée
openssl pkcs12 -in s.pfx -nokeys -passin env:MDP -out seul.pem                   # certificat seul
openssl pkcs8 -topk8 -v2 aes-256-cbc -in s.key -passout env:MDP -out chiffree.key
head -1 s.key chiffree.key
# La clé correspond-elle au certificat ? Les deux empreintes doivent être identiques
openssl x509 -in s.crt -noout -pubkey | openssl sha256
openssl pkey -in s.key -pubout | openssl sha256
```

1. Lequel des deux fichiers `.key` peut être lu sans mot de passe ?
2. Combien d'itérations protègent le PFX ? Comparez avec les 600 000 conseillées pour un mot de passe ([[MAC_et_derivation_de_cles]]).

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : le fichier est-il partageable ?

```bash
cd "$(mktemp -d)"; export MDP='Essai-2026'
openssl req -x509 -newkey rsa:3072 -nodes -keyout s.key -out s.crt -days 1 -subj "/CN=labo.test" 2>/dev/null
openssl req -new -key s.key -subj "/CN=labo.test" -out s.csr
openssl pkcs12 -export -inkey s.key -in s.crt -passout env:MDP -out s.pfx
openssl pkcs12 -export -inkey s.key -in s.crt -passout pass: -out sans_mdp.pfx
cp s.pfx renomme.cer                       # un PFX déguisé en certificat
cat s.crt s.key > tout.pem                 # certificat ET clé dans un seul fichier
controle() {
  if grep -aq "PRIVATE KEY" "$1"; then echo "$1 : STOP, contient une clé privée"
  elif openssl pkcs12 -in "$1" -noout -passin pass: </dev/null 2>/dev/null; then echo "$1 : STOP, PFX sans mot de passe"
  elif openssl x509 -in "$1" -noout -passin pass: </dev/null 2>/dev/null; then echo "$1 : certificat seul, partageable"
  elif openssl req -in "$1" -noout </dev/null 2>/dev/null; then echo "$1 : demande (CSR), à envoyer à l'AC"
  else echo "$1 : STOP, PFX ou contenu inconnu"; fi
}
for f in s.crt s.csr s.key s.pfx sans_mdp.pfx renomme.cer tout.pem; do controle "$f"; done
# Ce que récupère celui qui reçoit le PFX et son mot de passe
openssl pkcs12 -in s.pfx -nocerts -nodes -passin env:MDP | grep BEGIN
```

3. Deux fichiers seulement peuvent sortir : lesquels, et vers qui ?
4. `renomme.cer` a l'extension d'un certificat : qu'auriez-vous envoyé en vous fiant au nom ?
5. Que montre la dernière commande ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

### Exercice 3 : ouvrir un PEM à la main

Pour voir qu'il n'y a rien de magique : du Base64, puis des blocs « type, longueur, valeur ».

```bash
cd "$(mktemp -d)"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout k.pem -out c.pem -days 5 -subj "/C=FR/CN=labo.test" 2>/dev/null
openssl x509 -in c.pem -outform DER -out c.der
python3 - <<'P'
import base64, hashlib
pem = open("c.pem").read()
der = base64.b64decode("".join(l for l in pem.splitlines() if not l.startswith("-----")))
print("identique au DER d'OpenSSL :", der == open("c.der", "rb").read(), "|", len(pem), "caractères pour", len(der), "octets")
print("empreinte SHA-256 :", hashlib.sha256(der).hexdigest()[:32] + "…")
NOMS = {0x30: "SEQUENCE", 0x02: "INTEGER", 0x06: "OID", 0x03: "BIT STRING", 0xA0: "[0] version", 0xA3: "[3] extensions", 0x17: "date UTC"}
def lire(d, i):                                         # un bloc : type, longueur, valeur
    t, l, j = d[i], d[i + 1], i + 2
    if l & 0x80: n = l & 0x7F; l = int.from_bytes(d[j:j + n], "big"); j += n
    return t, j, l
def montrer(d, i, fin, niveau, maxi):
    while i < fin:
        t, j, l = lire(d, i); v = d[j:j + l]
        print("  " * niveau + f"{NOMS.get(t, hex(t))}, {l} octets" + (f" : {v.decode()}" if t == 0x17 else ""))
        if t & 0x20 and niveau < maxi: montrer(d, j, j + l, niveau + 1, maxi)
        i = j + l
montrer(der, 0, len(der), 0, 2)
P
openssl x509 -in c.pem -noout -fingerprint -sha256 | tr -d ':' | cut -c1-52
cat k.pem c.pem c.pem > lot.pem; echo "certificats dans lot.pem : $(grep -c 'BEGIN CERT' lot.pem) ; lus par x509 : $(openssl x509 -in lot.pem -outform PEM | grep -c 'BEGIN CERT')"
```

6. Repérez les trois blocs du deuxième niveau : contenu à signer, algorithme, signature.
7. Pourquoi le PEM est-il environ un tiers plus gros que le DER ?
8. `lot.pem` contient aussi une clé : quelle ligne l'aurait signalé ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et Python 3.

## Fiches liées
- [[Certificat_X509_et_chaine_de_confiance]]
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Depannage_des_certificats]]
- [[Protection_et_rotation_des_cles]]

## Sources
- [S1] *RFC 7468 - Textual Encodings of PKIX, PKCS, and CMS Structures*, IETF, version Standards Track, 2015-04 — https://www.rfc-editor.org/rfc/rfc7468.txt
- [S2] *RFC 7292 - PKCS #12: Personal Information Exchange Syntax v1.1*, IETF, version Informational, 2014-07 — https://www.rfc-editor.org/rfc/rfc7292.txt
- [S3] *RFC 2986 - PKCS #10: Certification Request Syntax Specification Version 1.7*, IETF, version Informational, 2000-11 — https://www.rfc-editor.org/rfc/rfc2986.txt
- [S4] *openssl-pkcs12 - documentation*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man1/openssl-pkcs12/
- [S5] *PFXExportCertStoreEx function*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/api/wincrypt/nf-wincrypt-pfxexportcertstoreex
- [S6] *Export-PfxCertificate*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/pki/export-pfxcertificate?view=windowsserver2025-ps
- [S7] *The keytool Command*, Oracle, version JDK 21, 2026-12-26 — https://docs.oracle.com/en/java/javase/21/docs/specs/man/keytool.html
- [S8] *Export-Certificate (pki)*, Microsoft, version page, 2016-12-20 — https://learn.microsoft.com/en-us/powershell/module/pki/export-certificate
- [S9] *X509Certificate2.GetCertContentType Method*, Microsoft, version page, 2025-07-01 — https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.x509certificates.x509certificate2.getcertcontenttype
- [S10] *certutil*, Microsoft, version page, 2025-05-01 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
- [S11] *Quick Start*, WireGuard, version page consultée, 2026-12-30 — https://www.wireguard.com/quickstart/
- [S12] *Configuring HTTPS servers*, nginx, version page consultée, 2026-12-30 — https://nginx.org/en/docs/http/configuring_https_servers.html
