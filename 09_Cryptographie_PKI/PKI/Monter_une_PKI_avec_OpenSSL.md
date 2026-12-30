---
id: SAV-09-018
titre: Monter une PKI à deux niveaux avec OpenSSL
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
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
  - titre: "openssl-ca - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man1/openssl-ca/
  - titre: "Certification Authority role service"
    organisme: Microsoft
    version: "page"
    date: 2023-06-20
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certification-authority-role
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Monter une PKI à deux niveaux avec OpenSSL

## L'essentiel en 3 lignes
- Deux niveaux : une **racine** gardée hors ligne, une **autorité d'émission** qui travaille au quotidien.
- Si l'autorité d'émission est compromise, on la révoque et on en crée une autre sans changer la racine sur tous les postes.
- C'est la meilleure façon de **comprendre** une PKI ; pour la production, prenez un logiciel dédié.

## Fonctionnement
1. La **racine** signe son propre certificat. On distribue ce certificat, et lui seul, dans les magasins de confiance.
2. La racine signe l'**autorité d'émission**, avec `pathlen:0` : celle-ci ne pourra pas créer d'autres autorités [S1].
3. L'autorité d'émission signe les certificats des **serveurs** et des **clients**.
4. Un serveur envoie son certificat **et** celui de l'autorité d'émission, pas la racine.

La commande `openssl ca` tient une petite base des certificats émis (`index.txt`), nécessaire pour révoquer. Sa documentation la présente comme une application **minimale**, à employer avec prudence en production [S2].

Avec `copy_extensions = copy`, l'autorité reprend les noms demandés dans la CSR : **relisez chaque demande** avant de la signer.

#### Ce que contient le dossier d'une autorité

| Fichier | Rôle | S'il est perdu | S'il est volé |
|---|---|---|---|
| `private/*.key` | **La clé de l'AC** | L'AC ne peut plus rien signer | Tout est à refaire |
| `certs/*.crt` | Son certificat | Se récupère chez les clients | Rien : il est public |
| `index.txt` | Le registre : tout ce qui a été émis ou révoqué | On ne sait plus quoi révoquer | Révèle les noms internes |
| `serial` | Prochain numéro de série | Risque de doublon | Sans effet |
| `crlnumber` | Prochain numéro de CRL | Des clients peuvent refuser une liste « plus ancienne » | Sans effet |
| `newcerts/` | Copie de chaque certificat | Preuves perdues | Sans effet |

**Lire une ligne d'`index.txt`** : les champs sont séparés par des tabulations.

```text
R    270629120000Z    261230101500Z,keyCompromise    1003    unknown    /CN=web03.labo.test
│    │                │                              │       │          └ sujet
│    │                │                              │       └ fichier (toujours « unknown »)
│    │                │                              └ numéro de série
│    │                └ date et raison de révocation (vide si V)
│    └ fin de validité, AAMMJJHHMMSS en temps universel
└ V valide, R révoqué, E expiré
```

**Le numéro de série** : `1000`, puis `1001`… convient à un laboratoire. Une AC réelle emploie des numéros **aléatoires** : avec un ancien algorithme comme MD5, un numéro prévisible a permis de préparer une collision et d'obtenir une fausse autorité ([[Attaques_celebres_et_lecons]]). La ligne `rand_serial = yes` de la configuration en produit, comme dans l'exercice 2.

### Certificat auto-signé (labo)

#### Une commande (ECDSA P-384, SAN, 1 an)
```bash
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes \
  -keyout lab.key -out lab.crt -days 365 \
  -subj "/C=FR/O=Labo/CN=lab.exemple.lan" \
  -addext "subjectAltName=DNS:lab.exemple.lan,DNS:localhost,IP:127.0.0.1" \
  -addext "basicConstraints=critical,CA:FALSE" \
  -addext "keyUsage=critical,digitalSignature" \
  -addext "extendedKeyUsage=serverAuth"
chmod 600 lab.key
openssl x509 -in lab.crt -noout -subject -ext subjectAltName
```

#### Tester
```bash
openssl s_server -accept 8443 -cert lab.crt -key lab.key -www &
sleep 1
curl --cacert lab.crt https://localhost:8443/        # OK : on fait confiance explicitement à ce cert
curl https://localhost:8443/                         # KO : self-signed certificate
```
❗ Un certificat auto-signé feuille **ne devrait pas** être ajouté au magasin racine du système. Si vous le faites, vous donnez à ce certificat le pouvoir d'être *une autorité*. Mieux : montez une mini-CA.

### Mini-PKI OpenSSL complète (Root → Intermediate → Leaf)

C'est la procédure de référence pour **comprendre** une PKI. Elle gère la base d'émission (`index.txt`), les numéros de série, les extensions, la révocation et les CRL.

#### Arborescence
```bash
export PKI=$HOME/pki && mkdir -p $PKI && cd $PKI
for ca in root intermediate; do
  mkdir -p $ca/{certs,crl,csr,newcerts,private}
  chmod 700 $ca/private
  touch $ca/index.txt
  echo 1000 > $ca/serial
  echo 1000 > $ca/crlnumber
done
```

```mermaid
flowchart TB
  subgraph "$PKI"
    subgraph root["root/ (à garder HORS-LIGNE)"]
      r1[private/root.key]
      r2[certs/root.crt]
      r3[index.txt · serial · crlnumber]
      r4[root.cnf]
    end
    subgraph intermediate["intermediate/ (CA d'émission)"]
      i1[private/intermediate.key]
      i2[certs/intermediate.crt · ca-chain.crt]
      i3[index.txt · serial · crlnumber]
      i4[intermediate.cnf]
    end
  end
```

#### Configuration de la racine — `root/root.cnf`
```ini
[ ca ]
default_ca = CA_default

[ CA_default ]
dir               = ./root
certs             = $dir/certs
crl_dir           = $dir/crl
new_certs_dir     = $dir/newcerts
database          = $dir/index.txt
serial            = $dir/serial
crlnumber         = $dir/crlnumber
private_key       = $dir/private/root.key
certificate       = $dir/certs/root.crt
crl               = $dir/crl/root.crl
default_md        = sha384
default_days      = 3650
default_crl_days  = 180
preserve          = no
policy            = policy_strict
unique_subject    = no

[ policy_strict ]
countryName             = match
organizationName        = match
commonName              = supplied

[ req ]
default_bits        = 4096
distinguished_name  = req_dn
string_mask         = utf8only
default_md          = sha384
prompt              = no

[ req_dn ]
C  = FR
O  = Exemple SAS
CN = Exemple Root CA G1

[ v3_root_ca ]
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid:always,issuer
basicConstraints       = critical, CA:true, pathlen:1
keyUsage               = critical, keyCertSign, cRLSign

[ v3_intermediate_ca ]
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid:always,issuer
basicConstraints       = critical, CA:true, pathlen:0
keyUsage               = critical, digitalSignature, keyCertSign, cRLSign
nameConstraints        = critical, permitted;DNS:exemple.lan, permitted;DNS:.exemple.lan
crlDistributionPoints  = URI:http://pki.exemple.lan/root.crl
authorityInfoAccess    = caIssuers;URI:http://pki.exemple.lan/root.crt
```
> `pathlen:0` sur l'intermédiaire : elle ne peut signer que des feuilles.
> `nameConstraints` : même si l'intermédiaire est compromise, elle ne pourra pas émettre pour `un-autre-domaine.test`. **Option conseillée** pour une CA interne (avis). OpenSSL refuse alors le certificat avec l'erreur 47, `permitted subtree violation`. Vérifiez que vos autres clients la respectent.

**Comprendre la section `policy`** [S2] : elle compare le sujet de la demande à celui de l'AC.

| Mot | Signification |
|---|---|
| `match` | Doit être **identique** à la valeur de l'AC |
| `supplied` | Doit être présent, quelle que soit la valeur |
| `optional` | Peut manquer |

Un champ absent de cette section est **retiré** du certificat, sans message, sauf avec l'option `-preserveDN` [S2]. La racine emploie une politique stricte, car elle ne signe que des autorités de la même organisation.

**Pourquoi une section d'extensions par usage** : l'AC applique **sa** section, choisie par `-extensions`. C'est la version artisanale des modèles d'AD CS : le demandeur ne choisit pas l'usage de son certificat, il choisit seulement à quelle porte frapper.

#### Créer la clé et le certificat racine
```bash
# Clé ECDSA P-384 chiffrée (AES-256) — la passphrase protège la clé au repos
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -aes-256-cbc \
        -out root/private/root.key
chmod 400 root/private/root.key

# Certificat racine auto-signé, 20 ans
openssl req -config root/root.cnf -key root/private/root.key -new -x509 \
        -days 7300 -sha384 -extensions v3_root_ca -out root/certs/root.crt
chmod 444 root/certs/root.crt

openssl x509 -in root/certs/root.crt -noout -text | less
```
Contrôles : `Issuer == Subject`, `CA:TRUE`, `pathlen:1`, `Certificate Sign, CRL Sign`.

> Variante RSA : `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -aes-256-cbc -out …`.

#### Configuration de l'intermédiaire — `intermediate/intermediate.cnf`
```ini
[ ca ]
default_ca = CA_default

[ CA_default ]
dir               = ./intermediate
certs             = $dir/certs
crl_dir           = $dir/crl
new_certs_dir     = $dir/newcerts
database          = $dir/index.txt
serial            = $dir/serial
crlnumber         = $dir/crlnumber
private_key       = $dir/private/intermediate.key
certificate       = $dir/certs/intermediate.crt
crl               = $dir/crl/intermediate.crl
default_md        = sha256
default_days      = 180
default_crl_days  = 14
preserve          = no
policy            = policy_loose
copy_extensions   = copy
unique_subject    = no

[ policy_loose ]
countryName             = optional
organizationName        = optional
commonName              = supplied

[ req ]
default_bits        = 3072
distinguished_name  = req_dn
string_mask         = utf8only
default_md          = sha256
prompt              = no

[ req_dn ]
C  = FR
O  = Exemple SAS
CN = Exemple Issuing CA G1

[ server_cert ]
basicConstraints       = critical, CA:FALSE
keyUsage               = critical, digitalSignature, keyEncipherment
extendedKeyUsage       = serverAuth
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid,issuer
crlDistributionPoints  = URI:http://pki.exemple.lan/intermediate.crl
authorityInfoAccess    = caIssuers;URI:http://pki.exemple.lan/intermediate.crt

[ client_cert ]
basicConstraints       = critical, CA:FALSE
keyUsage               = critical, digitalSignature
extendedKeyUsage       = clientAuth, emailProtection
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid,issuer
crlDistributionPoints  = URI:http://pki.exemple.lan/intermediate.crl

[ codesign_cert ]
basicConstraints       = critical, CA:FALSE
keyUsage               = critical, digitalSignature
extendedKeyUsage       = critical, codeSigning
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid,issuer
crlDistributionPoints  = URI:http://pki.exemple.lan/intermediate.crl

[ ocsp_cert ]
basicConstraints       = critical, CA:FALSE
keyUsage               = critical, digitalSignature
extendedKeyUsage       = critical, OCSPSigning
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid,issuer
```
> **`authorityKeyIdentifier = keyid,issuer`, sans `:always`** : avec `issuer:always`, le certificat contient aussi le numéro de série de son AC. Renouveler l'AC, même avec la même clé, rendrait alors ses certificats invalides ([[Renouveler_une_autorite_de_certification]]).

> ⚠️ `copy_extensions = copy` recopie les extensions **demandées dans la CSR** (utile pour le SAN) **sauf** celles déjà définies dans la section `-extensions` de la CA, qui **prévalent** (`basicConstraints`, `keyUsage`, EKU sont donc imposés par la CA). Contrôlez néanmoins toujours la CSR avant de signer (`openssl req -noout -text`) : en production, une RA doit filtrer les noms demandés.

#### Créer l'intermédiaire (clé → CSR → signée par la racine)
```bash
# Clé + CSR de l'intermédiaire
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -aes-256-cbc \
        -out intermediate/private/intermediate.key
chmod 400 intermediate/private/intermediate.key

openssl req -config intermediate/intermediate.cnf -new -sha384 \
        -key intermediate/private/intermediate.key \
        -out intermediate/csr/intermediate.csr

# La RACINE signe (opération rare — idéalement poste hors-ligne)
openssl ca -config root/root.cnf -extensions v3_intermediate_ca \
        -days 3650 -notext -md sha384 -batch \
        -in intermediate/csr/intermediate.csr \
        -out intermediate/certs/intermediate.crt
chmod 444 intermediate/certs/intermediate.crt

# Vérifier, puis créer la chaîne (intermédiaire puis racine)
openssl verify -CAfile root/certs/root.crt intermediate/certs/intermediate.crt
cat intermediate/certs/intermediate.crt root/certs/root.crt > intermediate/certs/ca-chain.crt
```
Dès cet instant, **la clé de la racine peut retourner au coffre** (copie sur support chiffré, plusieurs exemplaires, cérémonie documentée).

#### Émettre un certificat serveur
```bash
mkdir -p leafs && cd leafs
# 1) Clé + CSR avec SAN
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out web01.key
openssl req -new -key web01.key -out web01.csr -sha256 \
  -subj "/C=FR/O=Exemple SAS/CN=web01.exemple.lan" \
  -addext "subjectAltName=DNS:web01.exemple.lan,DNS:www.exemple.lan,IP:10.0.0.10"
cd ..

# 2) Vérifier la CSR (signature + contenu)
openssl req -in leafs/web01.csr -noout -text -verify

# 3) L'intermédiaire signe (180 jours)
openssl ca -config intermediate/intermediate.cnf -extensions server_cert \
        -days 180 -notext -md sha256 -batch \
        -in leafs/web01.csr -out leafs/web01.crt

# 4) Contrôles
openssl verify -CAfile root/certs/root.crt -untrusted intermediate/certs/intermediate.crt leafs/web01.crt
openssl verify -CAfile intermediate/certs/ca-chain.crt -verify_hostname web01.exemple.lan -purpose sslserver leafs/web01.crt

# 5) Fichier "fullchain" à déployer (feuille + intermédiaire ; la racine n'est PAS envoyée)
cat leafs/web01.crt intermediate/certs/intermediate.crt > leafs/web01-fullchain.crt
```
> **Règle** : le serveur envoie **feuille + intermédiaires** ; la racine est déjà chez le client (elle est inutile dans la chaîne envoyée, mais inoffensive).

#### Émettre un certificat client (mTLS) et un certificat de code signing
```bash
# Client
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out leafs/alice.key
openssl req -new -key leafs/alice.key -out leafs/alice.csr \
  -subj "/C=FR/O=Exemple SAS/CN=Alice Martin" \
  -addext "subjectAltName=email:alice@exemple.lan"
openssl ca -config intermediate/intermediate.cnf -extensions client_cert \
  -days 365 -notext -md sha256 -batch -in leafs/alice.csr -out leafs/alice.crt
# Pour importer dans un navigateur / Windows / macOS : conteneur PFX, clé PRIVÉE d'Alice incluse, pour Alice seule
openssl pkcs12 -export -inkey leafs/alice.key -in leafs/alice.crt \
  -certfile intermediate/certs/ca-chain.crt -name "Alice" -out leafs/alice.pfx

# Code signing (RSA 3072 = meilleure compatibilité Authenticode/Java/anciens outils)
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out leafs/codesign.key
openssl req -new -key leafs/codesign.key -out leafs/codesign.csr \
  -subj "/C=FR/O=Exemple SAS/CN=Exemple SAS Code Signing"
openssl ca -config intermediate/intermediate.cnf -extensions codesign_cert \
  -days 365 -notext -md sha256 -batch -in leafs/codesign.csr -out leafs/codesign.crt
openssl pkcs12 -export -inkey leafs/codesign.key -in leafs/codesign.crt \
  -certfile intermediate/certs/ca-chain.crt -name "codesign" -out leafs/codesign.pfx
```

> 🔒 **À qui vont ces fichiers** : `alice.pfx` est remis à **Alice seule**, `codesign.pfx` au seul responsable de la signature. Les autres reçoivent les `.crt` de l'AC. Ici, l'AC crée la clé d'Alice pour simplifier le laboratoire : en production, Alice crée sa clé sur son poste et n'envoie que `alice.csr`, ainsi l'AC ne la voit jamais. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

**Pourquoi deux commandes de vérification ?** La première, avec `-untrusted`, reproduit ce que fait un vrai client : il connaît la racine et **reçoit** l'intermédiaire. La seconde place l'intermédiaire dans les certificats approuvés : elle réussirait même si le serveur oubliait de l'envoyer. Seule la première prouve que le déploiement fonctionnera.

#### Révoquer et publier une CRL
```bash
# Révoquer (raisons : unspecified, keyCompromise, affiliationChanged, superseded, cessationOfOperation, certificateHold)
openssl ca -config intermediate/intermediate.cnf -revoke leafs/alice.crt -crl_reason keyCompromise

# Générer / régénérer la CRL (à planifier avant default_crl_days)
openssl ca -config intermediate/intermediate.cnf -gencrl -out intermediate/crl/intermediate.crl
openssl crl -in intermediate/crl/intermediate.crl -noout -text

# Vérifier avec la CRL
openssl crl -in intermediate/crl/intermediate.crl -out intermediate/crl/intermediate.crl.pem -outform PEM
cat intermediate/certs/ca-chain.crt intermediate/crl/intermediate.crl.pem > /tmp/with-crl.pem
openssl verify -crl_check -CAfile /tmp/with-crl.pem leafs/alice.crt     # doit échouer : revoked
```
Publier `root.crt`, `intermediate.crt`, `*.crl` (DER ou PEM) sur `http://pki.exemple.lan/`. Employez **HTTP, pas HTTPS**, pour AIA et CDP : la RFC 5280 signale le risque de dépendance circulaire [S1].

#### Test de bout en bout
```bash
openssl s_server -accept 8443 -cert leafs/web01.crt -cert_chain intermediate/certs/intermediate.crt -key leafs/web01.key -www &
sleep 1
openssl s_client -connect localhost:8443 -servername web01.exemple.lan \
        -CAfile root/certs/root.crt -verify_return_error -verify_hostname web01.exemple.lan </dev/null
# Attendu : "Verification: OK" / "Verify return code: 0 (ok)"
```

*Procédure exécutée en entier le 2026-12-26 dans un conteneur Debian (OpenSSL 3.5.10) : chaîne, certificats client et de signature, révocation, refus d'un nom hors domaine.*

#### Du laboratoire à la réalité : ce qui change

| Dans cette fiche | En production |
|---|---|
| Une seule personne fait tout | Rôles séparés, deux personnes pour la racine |
| Clés dans des fichiers | Module matériel (HSM), au moins pour l'AC d'émission |
| Registre dans un fichier texte | Base de données sauvegardée et auditée |
| Signature à la main | API ou ACME, avec contrôle des noms |
| Aucun journal | Journal envoyé vers une autre machine |
| Racine dans un dossier | Machine éteinte, dans un coffre |

`openssl ca` ne gère pas les accès simultanés, ne contrôle pas qui demande, et sa documentation le dit [S2]. Pour choisir un logiciel, voir [[Automatisation_ACME]], « Choisir son outil ».

#### Check-list de fin de procédure
- [ ] Clé racine sauvegardée hors-ligne, ≥ 2 copies, passphrase séparée
- [ ] `root.crt` distribué aux clients (GPO/MDM/package)
- [ ] CDP/AIA publiés et accessibles
- [ ] Rappel calendrier pour régénérer la CRL
- [ ] Journal des opérations (qui, quand, quoi)
- [ ] Procédure de renouvellement de l'intermédiaire (avant ses 10 ans)

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Racine en ligne** : si elle est prise, toute la confiance tombe.
- **Demande signée sans relecture** : le demandeur choisit lui-même les noms inscrits.
- **Base `index.txt` perdue** : on ne sait plus ce qui a été émis, donc plus quoi révoquer.
- **Clés sans protection** : dans ce laboratoire elles sont en clair ; jamais en réel.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Garder la racine hors ligne | Renforcé | Recommandation | [S3] |
| Limiter la profondeur de la chaîne (`pathlen`) | Renforcé | Avis | — |
| Ranger la clé des autorités dans un module matériel | Élevé | Avis | — |
| Clés RSA de 3072 bits ou courbes de 384 bits au moins | Essentiel | Recommandation | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
cat > ca.cnf <<'X'
[ca]
default_ca = $ENV::CA
[racine]
dir = ./racine
default_days = 3650
default_crl_days = 180
x509_extensions = ext_emission
policy = pol
database = $dir/index.txt
new_certs_dir = $dir/certs
serial = $dir/serial
crlnumber = $dir/crlnumber
certificate = $dir/ca.crt
private_key = $dir/ca.key
default_md = sha384
[emission]
dir = ./emission
default_days = 180
default_crl_days = 7
x509_extensions = ext_serveur
copy_extensions = copy
policy = pol
database = $dir/index.txt
new_certs_dir = $dir/certs
serial = $dir/serial
crlnumber = $dir/crlnumber
certificate = $dir/ca.crt
private_key = $dir/ca.key
default_md = sha384
[pol]
commonName = supplied
[req]
distinguished_name = dn
[dn]
[ext_racine]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
[ext_emission]
basicConstraints = critical,CA:TRUE,pathlen:0
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
authorityKeyIdentifier = keyid
[ext_serveur]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = serverAuth
subjectKeyIdentifier = hash
authorityKeyIdentifier = keyid
[ext_client]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = clientAuth
authorityKeyIdentifier = keyid
[ext_ocsp]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature
extendedKeyUsage = critical,OCSPSigning
X
for ca in racine emission; do
  mkdir -p $ca/certs; touch $ca/index.txt; echo 1000 > $ca/serial; echo 1000 > $ca/crlnumber
done
EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -config ca.cnf"
# 1. Racine auto-signée
export CA=racine
openssl req -x509 $EC -keyout racine/ca.key -out racine/ca.crt -days 7300 -sha384 -subj "/CN=Labo Racine" -extensions ext_racine 2>/dev/null
# 2. Autorité d'émission, signée par la racine
openssl req -new $EC -keyout emission/ca.key -out e.csr -subj "/CN=Labo Emission" 2>/dev/null
openssl ca -batch -notext -config ca.cnf -in e.csr -out emission/ca.crt 2>/dev/null
# 3. Certificat serveur, signé par l'autorité d'émission
export CA=emission
openssl req -new $EC -keyout web.key -out web.csr -subj "/CN=web.labo.test" -addext "subjectAltName=DNS:web.labo.test" 2>/dev/null
openssl ca -batch -notext -config ca.cnf -in web.csr -out web.crt 2>/dev/null
cat emission/ca.crt racine/ca.crt > chaine.crt
openssl verify -CAfile racine/ca.crt -untrusted emission/ca.crt -verify_hostname web.labo.test web.crt
openssl verify -CAfile racine/ca.crt web.crt          # sans l'autorité intermédiaire
```

1. Pourquoi la dernière commande échoue-t-elle ? Quel fichier manque ?
2. Remplacez `web.labo.test` par un autre nom dans la vérification : quelle erreur ?
3. Essayez de signer une troisième autorité avec l'autorité d'émission : la vérification passe-t-elle ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : lire le registre et mettre l'autorité à l'épreuve

Autonome : il crée sa propre petite autorité.

```bash
cd "$(mktemp -d)"; mkdir n; touch i.txt; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
printf '[ca]\ndefault_ca=d\n[d]\ndatabase=i.txt\nnew_certs_dir=n\nrand_serial=yes\ncertificate=ca.crt\nprivate_key=ca.key\ndefault_md=sha384\ndefault_days=180\ndefault_crl_days=7\npolicy=p\nx509_extensions=e\ncopy_extensions=copy\nunique_subject=yes\n[p]\norganizationName=match\ncommonName=supplied\n[e]\nbasicConstraints=critical,CA:FALSE\nextendedKeyUsage=serverAuth\n' > ca.cnf
openssl req -x509 $EC -keyout ca.key -out ca.crt -days 60 -subj "/O=Labo/CN=AC" -addext "keyUsage=critical,keyCertSign,cRLSign" 2>/dev/null
emettre() { openssl req -new $EC -keyout $1.key -out $1.csr -subj "$2" ${3:+-addext "$3"} 2>/dev/null
  openssl ca -batch -notext -config ca.cnf -in $1.csr -out $1.crt > $1.log 2>&1 && echo "$1 : émis" || echo "$1 : refusé, $(grep -iE "error|field" $1.log | head -1)"; }
emettre web1 "/O=Labo/OU=Paris/CN=web1.labo.test"
emettre web2 "/O=Labo/CN=web2.labo.test" "basicConstraints=critical,CA:TRUE"
emettre externe "/O=Pirate/CN=web3.labo.test"
emettre doublon "/O=Labo/CN=web2.labo.test"
openssl ca -config ca.cnf -revoke web1.crt -crl_reason superseded 2>/dev/null
echo "--- registre"; sed -E 's/([0-9A-F]{8})[0-9A-F]{20,}/\1…/' i.txt
echo "--- web2 est-il une autorité ? $(openssl x509 -in web2.crt -noout -ext basicConstraints | tail -1)"
echo "--- sujet de web1 : $(openssl x509 -in web1.crt -noout -subject)"
```

4. `web2` réclamait `CA:TRUE` : pourquoi ne l'a-t-il pas obtenu, alors que `copy_extensions = copy` est actif ?
5. Qu'est devenu `OU=Paris` dans le sujet de `web1` ? Quelle section l'explique ?
6. Pour quelle raison chacune des deux demandes refusées l'est-elle ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[Certificat_X509_et_chaine_de_confiance]]
- [[Revocation_CRL_et_OCSP]]
- [[Authentification_mutuelle_TLS]]
- [[Architecture_et_installation_AD_CS]]

## Sources
- [S1] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *openssl-ca - documentation*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man1/openssl-ca/
- [S3] *Certification Authority role service*, Microsoft, version page, 2023-06-20 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certification-authority-role
- [S4] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
