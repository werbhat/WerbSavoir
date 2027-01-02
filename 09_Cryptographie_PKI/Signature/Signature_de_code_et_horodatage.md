---
id: SAV-09-028
titre: Signature de code et horodatage
domaine: 09_Cryptographie_PKI
sous_domaine: Signature
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 3161 - Internet X.509 PKI Time-Stamp Protocol (TSP)"
    organisme: IETF
    version: "Standards Track"
    date: 2001-08
    url: https://www.rfc-editor.org/rfc/rfc3161.txt
  - titre: "RFC 5652 - Cryptographic Message Syntax (CMS)"
    organisme: IETF
    version: "Standards Track"
    date: 2009-09
    url: https://www.rfc-editor.org/rfc/rfc5652.txt
  - titre: "Ballot CSC-31 - Maximum Validity Reduction (Code Signing)"
    organisme: CA/Browser Forum
    version: "CSC-31"
    date: 2025-11-17
    url: https://cabforum.org/2025/11/17/ballot-csc-31-maximum-validity-reduction/
  - titre: "Sigstore - Overview"
    organisme: Sigstore (OpenSSF)
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.sigstore.dev/about/overview/
  - titre: "ssh-keygen(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/ssh-keygen.1
  - titre: "SignTool"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool
  - titre: "Artifact Signing certificate management"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/artifact-signing/concept-certificate-management
  - titre: "Set up signing integrations to use Artifact Signing"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/artifact-signing/how-to-signing-integrations
  - titre: "Quickstart - Set up Artifact Signing"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart
  - titre: "osslsigncode - README"
    organisme: osslsigncode
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/mtrojnar/osslsigncode/master/README.md
  - titre: "Advanced Persistent Threat Compromise of Government Agencies (AA20-352A)"
    organisme: CISA
    version: "AA20-352A"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a
  - titre: "Supply Chain Attack Against 3CXDesktopApp"
    organisme: CISA
    version: "alerte"
    date: 2023-03-30
    url: https://www.cisa.gov/news-events/alerts/2023/03/30/supply-chain-attack-against-3cxdesktopapp
  - titre: "PE Format"
    organisme: Microsoft
    version: "page"
    date: 2026-12-17
    url: https://learn.microsoft.com/en-us/windows/win32/debug/pe-format
  - titre: "Time Stamping Authenticode Signatures"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/windows/win32/seccrypto/time-stamping-authenticode-signatures
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Signature de code et horodatage

## L'essentiel en 3 lignes
- Signer un programme prouve **qui** l'a publié et qu'il n'a **pas été modifié** ; pas qu'il est sans danger.
- L'**horodatage** prouve que la signature existait avant l'expiration ou la révocation du certificat.
- Une signature n'est utile que si quelqu'un la **vérifie** avant d'exécuter.

## Fonctionnement
| Cible | Mécanisme courant (avis) |
|---|---|
| Programmes et scripts Windows | Authenticode ([[Signer_des_scripts_PowerShell]]) |
| Paquets Linux, archives | OpenPGP ([[OpenPGP_avec_GnuPG]]) |
| Fichiers quelconques, avec une PKI | CMS [S2] |
| Fichiers et commits Git | Clé SSH : `ssh-keygen -Y sign` [S5] |
| Images de conteneurs, artefacts publics | Sigstore, avec clé éphémère liée à une identité et journal public [S4] |

**Horodatage** [S1] : on envoie l'empreinte de la signature à une autorité d'horodatage, qui rend un jeton signé portant la date. Elle utilise une clé réservée à cet usage.

**Certificats publics de signature de code** : leur durée maximale est passée de 39 mois à **460 jours** le 1er mars 2026 [S3]. Sans horodatage, les fichiers signés deviennent invalides à l'échéance.

### Les définitions à connaître

- **Signature de code** : signature électronique d'un programme par son éditeur. Le mécanisme est celui de [[Signature_electronique]] ; ce qui change, c'est **qui vérifie** : le système, avant d'exécuter.
- **Signature intégrée** : rangée **dans** le fichier (Authenticode). Elle voyage avec lui.
- **Signature détachée** : fichier à côté (`.sig`, `.p7s`). Elle convient à tous les formats, mais peut se perdre.
- **Catalogue** (`.cat`) : liste signée d'empreintes. Une seule signature couvre des centaines de fichiers.
- **Autorité d'horodatage** (*TSA*) : tiers qui atteste « j'ai vu cette empreinte à telle heure ».
- **Éditeur approuvé** : signataire que la machine accepte. C'est une décision **locale**, distincte de la validité du certificat.

**Signer un fichier en y ajoutant quelque chose : comment est-ce possible ?** Ajouter la signature modifie le fichier, donc son empreinte. Authenticode calcule donc l'empreinte en **sautant** certaines zones : la somme de contrôle de l'en-tête, l'entrée qui pointe vers les certificats, et les certificats eux-mêmes [S13].

```mermaid
flowchart LR
    F["Programme"] -->|"sauf zones exclues"| H["Empreinte"]
    H --> S["Signature<br/>+ certificats"]
    S --> T["Jeton<br/>d'horodatage"]
    T --> R["Rangés dans<br/>le fichier"]
```

**Deux conséquences** :
- on peut ajouter un horodatage ou une seconde signature **après coup**, sans casser la première ;
- l'empreinte SHA-256 du **fichier** change quand on le signe, alors que son code est le même. Publier « le SHA-256 du programme » oblige donc à dire **avant ou après** signature.

> Le contenu ajouté dans une zone exclue n'est pas protégé. Une signature valide ne garantit donc pas que **chaque octet** du fichier vient de l'éditeur.

### Horodatage (timestamping, RFC 3161)

Une signature de code est valide *tant que le certificat l'est*. Après expiration, la signature serait invalide… sauf si elle a été **contre-signée par une autorité d'horodatage (TSA)** prouvant « cette signature existait à l'instant T, alors que le certificat était valide ».

```mermaid
flowchart LR
    A[Signature du code] --> B[Hash de la signature envoyé à la TSA]
    B --> C[TSA renvoie un jeton signé RFC 3161<br/>contenant date + hash]
    C --> D[Jeton embarqué dans la signature]
    D --> E[Vérification possible<br/>des années après expiration du cert]
```

**Règle d'or : toujours horodater une signature de code** (`/tr` + `/td sha256` avec signtool, `-TimestampServer` en PowerShell, `--timestamp` ailleurs). Exemples d'autorités publiques, qui ont toutes répondu à une demande d'essai le 2026-12-26 : `http://timestamp.digicert.com`, `http://timestamp.sectigo.com`, `http://timestamp.globalsign.com/tsa/r6advanced1`, `http://time.certum.pl`.

**Ce que contient le jeton** [S1] : l'empreinte reçue, la date, un numéro de série, la politique de l'autorité, le tout signé par elle. L'autorité ne voit **jamais** le fichier, seulement 32 octets.

**Ce que vérifie le client, longtemps après** :
1. Le jeton porte-t-il sur **cette** signature ?
2. Le certificat de l'autorité d'horodatage est-il de confiance ?
3. À la date **du jeton**, le certificat du signataire était-il valide ?

La question n'est plus « le certificat est-il valide aujourd'hui ? », mais « l'était-il **ce jour-là** ? ». Microsoft le confirme pour Authenticode, y compris quand le certificat a expiré ou a été révoqué depuis [S14].

**Et si la clé a été volée ?** L'horodatage permet de trier : la révocation porte une date d'invalidité. Ce qui a été horodaté **avant** reste accepté, ce qui vient **après** est refusé. Sans horodatage, il faudrait tout refuser ou tout accepter.

**Légende** : ✅ accepté · ⛔ refusé

| Situation | Sans horodatage | Avec horodatage |
|---|---|---|
| Certificat expiré | ⛔ Refusé | ✅ **Accepté** |
| Révoqué, signature antérieure au vol | ⛔ Refusé | ✅ **Accepté** |
| Révoqué, signature postérieure au vol | ⛔ Refusé | ⛔ Refusé |

### Vue d'ensemble : une chaîne de signature fiable

```mermaid
flowchart LR
    DEV[Développeur<br/>commit signé] --> CI[CI/CD<br/>build reproductible]
    CI --> ART[Artefact<br/>exe · script · image · paquet]
    ART --> SIGN["Service de signature isolé<br/>clé dans HSM / KMS / cloud<br/>+ horodatage"]
    SIGN --> REPO[Distribution<br/>dépôt · registre · store]
    REPO --> VER["Vérification côté consommateur<br/>(politique : qui a le droit de signer ?)"]
    VER --> RUN[Exécution]
    SIGN -.log.-> TL[(Journal d'audit /<br/>transparence)]
```

Trois questions à trancher pour chaque cas :
1. **Qui signe ?** (identité/clé, stockage protégé)
2. **Quoi exactement ?** (le fichier, son hash, une liste de hashes/catalogue)
3. **Qui vérifie, et selon quelle politique ?** Une signature non vérifiée ne protège de rien.

### Binaires Windows : `signtool` et alternatives
Options décrites dans la documentation de SignTool [S6].

> 🔒 **Ceux qui vérifient** reçoivent le `.cer`. **Celui qui signe** garde la clé, de préférence sur un support matériel. Pour qu'une équipe signe, on lui donne accès à un **service de signature**, pas une copie du PFX. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

```powershell
# Certificat dans le magasin (par empreinte) — recommandé : la clé n'est jamais extraite
signtool sign /fd SHA256 /sha1 <THUMBPRINT> /tr http://timestamp.digicert.com /td SHA256 /d "Mon App" app.exe

# Depuis un PFX (labo) : il contient la clé privée, il ne se partage pas entre développeurs et ne va pas dans Git
signtool sign /fd SHA256 /f codesign.pfx /p "mdp" /tr http://timestamp.digicert.com /td SHA256 app.exe

# Plusieurs fichiers
signtool sign /fd SHA256 /sha1 <THUMB> /tr http://timestamp.digicert.com /td SHA256 C:\build\out\*.dll

# Double signature (SHA-1 héritée + SHA-256) : seulement pour très anciens OS
# signtool sign /fd SHA256 /as ...

# Vérifier (politique de code par défaut)
signtool verify /pa /v app.exe
signtool verify /pa /all /v app.exe       # toutes les signatures

# Signer un catalogue (pilotes, fichiers non signables)
signtool sign /fd SHA256 /sha1 <THUMB> /tr http://timestamp.digicert.com /td SHA256 mon.cat
```
> `/fd` = algorithme de hash du **fichier**, `/td` = hash de l'**horodatage**, `/tr` = TSA **RFC 3161** (≠ `/t` ancien Authenticode, à éviter).

#### Avec Azure Artifact Signing (ex-Trusted Signing)
Service géré par Microsoft : identité validée, aucune clé à garder. Les certificats sont renouvelés **chaque jour** et valables **72 heures** [S7] : l'horodatage est donc indispensable, et l'on n'autorise jamais un signataire par son empreinte. Avec SignTool, il faut le paquet *Artifact Signing Client Tools* [S8] :
```powershell
winget install -e --id Microsoft.Azure.ArtifactSigningClientTools
signtool sign /v /debug /fd SHA256 `
  /tr "http://timestamp.acs.microsoft.com" /td SHA256 `
  /dlib "C:\Program Files (x86)\Microsoft\ArtifactSigningClientTools\bin\Azure.CodeSigning.Dlib.dll" `
  /dmdf .\metadata.json  app.exe
```
`metadata.json` : `{ "Endpoint": "https://<region>.codesigning.azure.net", "CodeSigningAccountName": "<compte>", "CertificateProfileName": "<profil>" }`.
(Chemin du module à contrôler selon votre version. Intégrations prévues : SignTool, GitHub Actions, Azure DevOps, PowerShell. En confiance publique, le service est ouvert aux organisations de certains pays, dont ceux de l'Union européenne [S9].)

#### Depuis Linux : `osslsigncode`
Options : [S10].

```bash
osslsigncode sign -pkcs12 codesign.pfx -pass "$PFX_PASS" -h sha256 \
   -ts http://timestamp.digicert.com -n "Mon App" -in app.exe -out app-signed.exe
osslsigncode verify -in app-signed.exe -CAfile ca-chain.crt
# Avec un module PKCS#11 : options -provider (OpenSSL 3) ou -engine, et -pkcs11module
```

### Ce qu'une signature **ne garantit pas**

| Une signature valide prouve… | …mais ne prouve **pas** |
|------------------------------|--------------------------|
| Le contenu n'a pas été modifié depuis la signature | Que le contenu est **inoffensif** (un éditeur légitime peut publier un malware) |
| La clé du signataire a signé | Que la **clé n'a pas été volée** (voir [[Protection_et_rotation_des_cles]]) |
| Le certificat était valide (si horodatage) | Que le **processus de construction** n'a pas été compromis : la bibliothèque piégée de SolarWinds portait la signature légitime de l'éditeur [S11] ; 3CX a subi une attaque du même type [S12] |
| L'identité certifiée par la CA | Que **toutes les dépendances** sont fiables |

Contre-mesures : build reproductible, **SLSA**, SBOM, clés non exportables, **identité de signataire en liste blanche**, surveillance de l'usage du service de signature (alerte hors horaires/pipelines), séparation signer/approbateur, révocation rapide, **horodatage**.

#### Check-list « pipeline de signature »
- [ ] Clé dans HSM/KMS/cloud signing, **non exportable**
- [ ] Accès par OIDC/identité de workload, pas de secret statique
- [ ] Signature uniquement sur branches/tags protégés + approbation humaine pour les releases
- [ ] Horodatage RFC 3161 systématique
- [ ] Étape de **vérification post-signature** dans la CI
- [ ] Journal d'audit de chaque signature (qui, quoi, quand, hash)
- [ ] Procédure de révocation et de ré-signature testée
- [ ] Consommateurs configurés pour **n'accepter que** les signataires attendus

**Non exécuté** : `signtool`, Artifact Signing et `osslsigncode` ; leur syntaxe vient des documentations citées.

## Risques et attaques
- **Vol de la clé** : l'attaquant publie des logiciels « authentiques ». Révocation et nouvelle signature de tout ce qui est légitime.
- **Chaîne de construction compromise** : le programme piégé est signé normalement.
- **Fichiers annexes non couverts** : bibliothèques et configurations chargées par un script signé ne le sont pas forcément.
- **Retour en arrière** : une ancienne version vulnérable garde une signature valide (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Horodater toute signature destinée à durer | Essentiel | Avis | — |
| Clé de signature dans un module matériel ou un service dédié | Renforcé | Avis | — |
| Séparer ceux qui écrivent, relisent et signent | Renforcé | Avis | — |
| Respecter la durée maximale des certificats publics | Essentiel | Norme | [S3] |
| Vérifier la signature à l'installation, automatiquement | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `openssh-client`.

```bash
cd "$(mktemp -d)"
# Autorité, signataire et horodatage de laboratoire
EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
openssl req -x509 $EC -keyout ca.key -out ca.crt -days 30 -subj "/CN=Labo CA" 2>/dev/null
certif() {   # nom, usage étendu
  openssl req -new $EC -keyout $1.key -out $1.csr -subj "/CN=Labo $1" 2>/dev/null
  printf 'keyUsage=critical,digitalSignature\nextendedKeyUsage=%s\n' "$2" > $1.ext
  openssl x509 -req -in $1.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 10 -extfile $1.ext -out $1.crt 2>/dev/null
}
certif code codeSigning; certif tsa critical,timeStamping
cat > tsa.cnf <<'X'
[tsa]
default_tsa = t
[t]
serial = ./tsaserial
crypto_device = builtin
signer_digest = sha256
default_policy = 1.2.3.4.1
digests = sha256, sha384
ess_cert_id_alg = sha256
X
echo 'echo bonjour' > script.sh
# Signer, horodater, vérifier
openssl cms -sign -binary -in script.sh -signer code.crt -inkey code.key -md sha384 -outform DER -out script.p7s
openssl ts -query -data script.p7s -sha384 -cert -out q.tsq 2>/dev/null
openssl ts -reply -config tsa.cnf -queryfile q.tsq -signer tsa.crt -inkey tsa.key -out r.tsr 2>/dev/null
V="openssl cms -verify -binary -content script.sh -inform DER -in script.p7s -CAfile ca.crt -purpose any -out /dev/null"
$V; openssl ts -verify -data script.p7s -in r.tsr -CAfile ca.crt 2>&1 | tail -1
openssl ts -reply -in r.tsr -text 2>/dev/null | grep "Time stamp"
echo 'echo ajout' >> script.sh; $V 2>&1 | head -1
# Variante sans PKI : clé SSH
ssh-keygen -q -t ecdsa -b 384 -N '' -f cle
echo "dev@labo.test namespaces=\"file\" $(cat cle.pub)" > autorises
ssh-keygen -q -Y sign -f cle -n file script.sh
ssh-keygen -Y verify -f autorises -I dev@labo.test -n file -s script.sh.sig < script.sh
```

1. Quelle ligne prouve la date ? Qui faut-il croire pour y croire ?
2. `-purpose any` ne contrôle pas l'usage : ajoutez une vérification de *codeSigning* avec `openssl x509 -ext extendedKeyUsage`.
3. À quoi sert le fichier `autorises` ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : relire une signature un an après

```bash
cd "$(mktemp -d)"; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"; export MSYS_NO_PATHCONV=1
openssl req -x509 $EC -keyout ca.key -out ca.crt -days 3650 -subj "/CN=Labo CA" 2>/dev/null
certif() { openssl req -new $EC -keyout $1.key -out $1.csr -subj "/CN=Labo $1" 2>/dev/null
  printf 'keyUsage=critical,digitalSignature\nextendedKeyUsage=%s\n' "$2" > $1.ext
  openssl x509 -req -in $1.csr -CA ca.crt -CAkey ca.key -days $3 -extfile $1.ext -out $1.crt 2>/dev/null; }
certif code codeSigning 30; certif tsa critical,timeStamping 3650
printf '[tsa]\ndefault_tsa=t\n[t]\nserial=./n\nsigner_digest=sha256\ndefault_policy=1.2.3.4.1\ndigests=sha256,sha384\ness_cert_id_alg=sha256\n' > tsa.cnf
echo 'echo bonjour' > script.sh
openssl cms -sign -binary -in script.sh -signer code.crt -inkey code.key -md sha384 -outform DER -out s.p7s
openssl ts -query -data s.p7s -sha384 -cert -out q 2>/dev/null
openssl ts -reply -config tsa.cnf -queryfile q -signer tsa.crt -inkey tsa.key -out jeton 2>/dev/null
echo "envoyé à l'autorité : $(wc -c < q) octets"
v() { openssl cms -verify -binary -content script.sh -inform DER -in s.p7s -CAfile ca.crt -purpose any -attime $1 -out sortie 2>&1 | grep -oE "Verification successful|certificate has expired" | head -1; }
unan=$(( $(date +%s) + 365*86400 ))
echo "dans un an, sans jeton  : $(v $unan)"
openssl ts -verify -data s.p7s -in jeton -CAfile ca.crt -attime $unan 2>&1 | grep -o "Verification: OK"
d=$(openssl ts -reply -in jeton -text 2>/dev/null | sed -n 's/^Time stamp: //p'); echo "date attestée           : $d"
echo "à la date du jeton      : $(v $(date -d "$d" +%s))"
```

4. Le jeton est vérifié **avant** d'utiliser sa date : pourquoi cet ordre est-il obligatoire ?
5. Le certificat de l'autorité d'horodatage expirera aussi. Que faire pour une archive de trente ans ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[Signature_electronique]]
- [[Signer_des_scripts_PowerShell]]
- [[OpenPGP_avec_GnuPG]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Docker_bonnes_pratiques]]

## Sources
- [S1] *RFC 3161 - Internet X.509 PKI Time-Stamp Protocol (TSP)*, IETF, version Standards Track, 2001-08 — https://www.rfc-editor.org/rfc/rfc3161.txt
- [S2] *RFC 5652 - Cryptographic Message Syntax (CMS)*, IETF, version Standards Track, 2009-09 — https://www.rfc-editor.org/rfc/rfc5652.txt
- [S3] *Ballot CSC-31 - Maximum Validity Reduction (Code Signing)*, CA/Browser Forum, version CSC-31, 2025-11-17 — https://cabforum.org/2025/11/17/ballot-csc-31-maximum-validity-reduction/
- [S4] *Sigstore - Overview*, Sigstore (OpenSSF), version page consultée, 2026-12-26 — https://docs.sigstore.dev/about/overview/
- [S5] *ssh-keygen(1)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/ssh-keygen.1
- [S6] *SignTool*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool
- [S7] *Artifact Signing certificate management*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/azure/artifact-signing/concept-certificate-management
- [S8] *Set up signing integrations to use Artifact Signing*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/azure/artifact-signing/how-to-signing-integrations
- [S9] *Quickstart: Set up Artifact Signing*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart
- [S10] *osslsigncode - README*, osslsigncode, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/mtrojnar/osslsigncode/master/README.md
- [S11] *Advanced Persistent Threat Compromise of Government Agencies (AA20-352A)*, CISA, version AA20-352A, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a
- [S12] *Supply Chain Attack Against 3CXDesktopApp*, CISA, version alerte, 2023-03-30 — https://www.cisa.gov/news-events/alerts/2023/03/30/supply-chain-attack-against-3cxdesktopapp
- [S13] *PE Format*, Microsoft, version page, 2026-12-17 — https://learn.microsoft.com/en-us/windows/win32/debug/pe-format
- [S14] *Time Stamping Authenticode Signatures*, Microsoft, version page consultée, 2026-12-30 — https://learn.microsoft.com/en-us/windows/win32/seccrypto/time-stamping-authenticode-signatures
