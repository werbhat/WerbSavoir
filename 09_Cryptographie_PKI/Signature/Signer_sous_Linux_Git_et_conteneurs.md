---
id: SAV-09-041
titre: Signer sous Linux, dans Git et pour les conteneurs
domaine: 09_Cryptographie_PKI
sous_domaine: Signature
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "ssh-keygen(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/ssh-keygen.1
  - titre: "Sigstore - Overview"
    organisme: Sigstore (OpenSSF)
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.sigstore.dev/about/overview/
  - titre: "Minisign"
    organisme: F. Denis
    version: "page consultée"
    date: 2026-12-26
    url: https://jedisct1.github.io/minisign/
  - titre: "Signing Blobs"
    organisme: Sigstore
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.sigstore.dev/cosign/signing/signing_with_blobs/
  - titre: "Verifying Signatures"
    organisme: Sigstore
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.sigstore.dev/cosign/verifying/verify/
  - titre: "Fulcio - README"
    organisme: Sigstore
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/sigstore/fulcio/main/README.md
  - titre: "fs-verity - read-only file-based authenticity protection"
    organisme: Noyau Linux
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.kernel.org/filesystems/fsverity.html
  - titre: "dm-verity"
    organisme: Noyau Linux
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.kernel.org/admin-guide/device-mapper/verity.html
  - titre: "Kernel module signing facility"
    organisme: Noyau Linux
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.kernel.org/admin-guide/module-signing.html
  - titre: "rpmsign(8)"
    organisme: RPM
    version: "4.20"
    date: 2026-12-26
    url: https://rpm.org/docs/4.20.x/man/rpmsign.8
  - titre: "sources.list(5)"
    organisme: Debian
    version: "page consultée"
    date: 2026-12-26
    url: https://manpages.debian.org/stable/apt/sources.list.5.en.html
  - titre: "git-config"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/git-config
  - titre: "gitsign - README"
    organisme: Sigstore
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/sigstore/gitsign/main/README.md
  - titre: "Retiring Docker Content Trust"
    organisme: Docker
    version: "billet"
    date: 2025-07-29
    url: https://www.docker.com/blog/retiring-docker-content-trust/
  - titre: "apksigner"
    organisme: Android Developers
    version: "page consultée"
    date: 2026-12-26
    url: https://developer.android.com/tools/apksigner
  - titre: "Use Play App Signing"
    organisme: Google
    version: "page consultée"
    date: 2026-12-26
    url: https://support.google.com/googleplay/android-developer/answer/9842756?hl=en
  - titre: "Generating provenance statements"
    organisme: npm
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.npmjs.com/generating-provenance-statements
  - titre: "PEP 740 - Index support for digital attestations"
    organisme: Python
    version: "page consultée"
    date: 2026-12-26
    url: https://peps.python.org/pep-0740/
  - titre: "Working with PGP Signatures"
    organisme: Sonatype
    version: "page consultée"
    date: 2026-12-26
    url: https://central.sonatype.org/publish/requirements/gpg/
  - titre: "Go Modules Reference"
    organisme: Go
    version: "page consultée"
    date: 2026-12-26
    url: https://go.dev/ref/mod
  - titre: "crates.io - development update"
    organisme: Rust
    version: "billet"
    date: 2025-07-11
    url: https://blog.rust-lang.org/2025/07/11/crates-io-development-update-2025-07/
  - titre: "SecureBoot (wiki)"
    organisme: Debian
    version: "page consultée"
    date: 2026-12-26
    url: https://wiki.debian.org/SecureBoot
  - titre: "apt-secure(8)"
    organisme: Debian
    version: "page consultée"
    date: 2026-12-30
    url: https://manpages.debian.org/bookworm/apt/apt-secure.8.en.html
  - titre: "dpkg(1)"
    organisme: Debian
    version: "page consultée"
    date: 2026-12-30
    url: https://manpages.debian.org/bookworm/dpkg/dpkg.1.en.html
  - titre: "Pro Git - Git Objects"
    organisme: Git
    version: "page consultée"
    date: 2026-12-30
    url: https://git-scm.com/book/en/v2/Git-Internals-Git-Objects
  - titre: "OCI Content Descriptors"
    organisme: Open Container Initiative
    version: "branche main"
    date: 2026-12-30
    url: https://raw.githubusercontent.com/opencontainers/image-spec/main/descriptor.md
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Signer sous Linux, dans Git et pour les conteneurs

## L'essentiel en 3 lignes
- Linux n'a pas d'équivalent d'Authenticode pour les scripts : on emploie une **signature détachée**, vérifiée avant l'exécution.
- Une signature que personne ne **vérifie** ne protège de rien.
- Pour une image, on signe l'**empreinte** (digest), pas l'étiquette.

## Fonctionnement
La signature GPG détachée est détaillée dans [[OpenPGP_avec_GnuPG]].

### Les définitions à connaître

- **Artefact** : tout ce qu'une chaîne de construction produit : archive, image, paquet.
- **Empreinte** (*digest*) : hachage du contenu. Elle désigne **ce** contenu, pour toujours.
- **Étiquette** (*tag*) : nom pratique, comme `1.4` ou `latest`. Le propriétaire du dépôt peut la faire pointer ailleurs, **sans prévenir**.
- **Attestation** : déclaration signée **à propos** d'un artefact : « construit par ce pipeline, depuis ce commit ».
- **SBOM** (*Software Bill of Materials*) : liste des composants d'un logiciel.
- **Provenance** : attestation qui dit où, quand et comment l'artefact a été construit.
- **Sans clé** (*keyless*) : une clé est créée pour **une** signature, puis détruite. Ce qui compte n'est plus la clé, mais l'**identité** qui l'a demandée.

**Les trois décisions du vérificateur**, dans l'ordre. Un « oui » à la première seule est l'erreur la plus fréquente :

```mermaid
flowchart LR
    A["1. La signature<br/>est-elle juste ?"] --> B["2. Ce signataire<br/>est-il autorisé ?"]
    B --> C["3. Pour cet<br/>usage-là ?"]
    C --> D["Exécuter la copie<br/>vérifiée"]
```

Exemple de la question 3 : la clé qui signe la **documentation** ne doit pas pouvoir valider un **installateur**. C'est le rôle du paramètre `-n file` de `ssh-keygen -Y` : un espace de noms inscrit dans la signature.

**Comment fonctionne le mode sans clé, étape par étape** :
1. L'outil crée une paire de clés temporaire.
2. Vous vous identifiez (GitHub, Google…) ; il reçoit un jeton qui prouve qui vous êtes.
3. L'autorité **Fulcio** vérifie ce jeton et délivre un certificat de 10 minutes [S6] liant l'identité à la clé.
4. La signature est faite, puis inscrite dans le journal public **Rekor**, avec sa date.
5. La clé privée est effacée.

Des années après, le certificat est expiré, mais le journal prouve que la signature a eu lieu **pendant** ces 10 minutes. C'est l'équivalent de l'horodatage. **La contrepartie** : votre identité et le nom du projet deviennent publics.

### Scripts et fichiers sous Linux / macOS (shell, Python, config…)

Il n'y a **pas d'équivalent natif d'Authenticode** pour les scripts : on choisit un schéma de **signature détachée** + une **étape de vérification** obligatoire avant exécution.

```mermaid
flowchart TD
    A{Besoin} -->|Dépôt interne, équipe technique| G[GPG ou minisign<br/>signature détachée]
    A -->|Identité d'entreprise via PKI| C[OpenSSL CMS / S-MIME<br/>avec certificat code signing]
    A -->|CI/CD sans gestion de clés| S[cosign sign-blob<br/>keyless Sigstore]
    A -->|Imposer à l'exécution au niveau noyau| I[IMA/EVM · fs-verity<br/>binaires et fichiers]
```

#### Minisign (simple)
Les versions récentes créent par défaut une clé **post-quantique** (SLH-DSA), illisible pour les versions 0.12 et antérieures. L'option `-E` garde Ed25519 [S3]. Commandes essayées avec la version 0.12 de Debian.

```bash
minisign -G                                  # 0.12 : minisign.pub ; plus récent : minisign2.pub (ou « minisign -G -E »)
minisign -Sm deploy.sh -t "release 1.4"      # → deploy.sh.minisig
minisign -Vm deploy.sh -p minisign.pub
```
Alternative équivalente : **signify** (OpenBSD).

#### OpenSSL — signature brute ou CMS (certificat X.509)
```bash
# a) Signature brute avec clé RSA/ECDSA (le hash est inclus dans la commande)
openssl dgst -sha256 -sign codesign.key -out deploy.sh.sig deploy.sh
openssl x509 -in codesign.crt -pubkey -noout > codesign.pub
openssl dgst -sha256 -verify codesign.pub -signature deploy.sh.sig deploy.sh      # "Verified OK"

# b) Ed25519 (pas de pré-hash : utiliser pkeyutl -rawin, OpenSSL 3.x)
openssl pkeyutl -sign   -rawin -inkey ed25519.key -in deploy.sh -out deploy.sh.sig
openssl pkeyutl -verify -rawin -pubin -inkey ed25519.pub -in deploy.sh -sigfile deploy.sh.sig

# c) CMS détaché AVEC certificat + chaîne embarqués → vérifiable avec la PKI
openssl cms -sign -binary -in deploy.sh -signer codesign.crt -inkey codesign.key \
        -certfile ca-chain.crt -md sha256 -outform DER -out deploy.sh.p7s
openssl cms -verify -binary -in deploy.sh.p7s -inform DER -content deploy.sh \
        -CAfile root.crt -purpose any -out /dev/null
#   « Verification successful »
# NB : sans -purpose any, openssl cms exige EKU S/MIME ; un cert codeSigning seul échouerait.
# Pour exiger aussi l'EKU codeSigning, contrôler l'EKU du certificat signataire séparément
# (openssl x509 -noout -ext extendedKeyUsage) avant d'accepter.
```
Pour de **l'horodatage RFC 3161** d'un fichier (preuve d'antériorité) :
```bash
openssl ts -query -data deploy.sh -sha256 -cert -out req.tsq
curl -s -H "Content-Type: application/timestamp-query" --data-binary @req.tsq \
     http://timestamp.digicert.com -o resp.tsr
openssl ts -reply -in resp.tsr -text
openssl ts -verify -data deploy.sh -in resp.tsr -CAfile tsa-ca-chain.pem
```

#### Sigstore `cosign sign-blob`
**Depuis `cosign` v3**, signature, certificat et preuves tiennent dans un seul fichier, le *bundle* [S4]. Les anciennes options `--output-signature` et `--signature` ont disparu de l'aide de la version 3.1.7. Attention : par défaut, signer **publie** une entrée dans un journal public.

```bash
# Avec clé
cosign generate-key-pair                                  # cosign.key (chiffrée) / cosign.pub
cosign sign-blob --key cosign.key --bundle deploy.sh.sigstore.json deploy.sh
cosign verify-blob --key cosign.pub --bundle deploy.sh.sigstore.json deploy.sh

# Sans clé durable (« keyless ») : identité OIDC (GitHub, Google…) → certificat Fulcio de 10 minutes + entrée au journal Rekor
cosign sign-blob --yes deploy.sh --bundle deploy.sh.sigstore.json
cosign verify-blob deploy.sh --bundle deploy.sh.sigstore.json \
   --certificate-identity "https://github.com/<organisation>/repo/.github/workflows/release.yml@refs/heads/main" \
   --certificate-oidc-issuer "https://token.actions.githubusercontent.com"
```
La vérification porte sur **l'identité** (quel workflow, quelle personne) [S5] et non sur une clé à protéger. Durée du certificat : [S6].

#### Imposer la vérification au niveau système
| Mécanisme | Ce qu'il impose |
|-----------|-----------------|
| **IMA / EVM** (Linux) | Le noyau refuse d'exécuter/ouvrir un fichier sans signature valide (`evmctl ima_sign`) |
| **fs-verity** [S7] | Intégrité de fichiers en lecture seule |
| **dm-verity** [S8] | Intégrité d'un volume entier (Android, ChromeOS, images immuables) |
| **SELinux/AppArmor** | Confinement, *complément* de la signature |
| **Secure Boot et modules signés** [S9] | Noyau et modules signés |

### Paquets et dépôts Linux
RPM : [S10]. APT et `signed-by` : [S11].

```bash
# --- RPM ---
echo '%_gpg_name release@exemple.test' >> ~/.rpmmacros
rpmsign --addsign mon-paquet-1.0-1.x86_64.rpm
rpm --import release-pub.asc
rpm -K mon-paquet-1.0-1.x86_64.rpm            # "digests signatures OK"
# Dépôt : /etc/yum.repos.d/exemple.repo → gpgcheck=1, repo_gpgcheck=1, gpgkey=https://repo.exemple.test/release-pub.asc

# --- APT (dépôt) : signer le fichier Release ---
gpg --default-key release@exemple.test -abs -o dists/stable/Release.gpg dists/stable/Release
gpg --default-key release@exemple.test --clearsign -o dists/stable/InRelease dists/stable/Release
# Côté client (méthode moderne, plus d'apt-key) :
sudo install -d -m 0755 /etc/apt/keyrings
gpg --dearmor < release-pub.asc | sudo tee /etc/apt/keyrings/exemple.gpg >/dev/null
echo "deb [signed-by=/etc/apt/keyrings/exemple.gpg] https://repo.exemple.test stable main" | sudo tee /etc/apt/sources.list.d/exemple.list
```
Une clé de dépôt n'est valable **que pour ce dépôt** grâce à `signed-by` (évite qu'une clé tierce valide l'ensemble de vos sources).

**Ce que protège la signature d'un dépôt APT** : elle porte sur le fichier `Release`, qui contient les empreintes des listes de paquets, qui contiennent les empreintes des paquets. Une seule signature couvre ainsi des milliers de fichiers [S23]. Le paquet `.deb` lui-même n'est en général pas signé, car la signature du mainteneur est retirée à l'entrée dans l'archive [S23]. Installé à la main avec `dpkg -i`, il n'est donc **pas** contrôlé, sauf si vous avez mis en place la vérification facultative des paquets, que l'option `--no-debsig` désactive [S24].

### Git : commits et tags signés
Signature SSH et fichier des signataires : [S12]. `gitsign` : [S13]. Méthode SSH essayée le 2026-12-26 avec Git 2.47.

> 🔒 Le fichier des signataires ne contient que des clés **publiques** (`.pub`) : on peut le partager avec toute l'équipe. Chacun signe avec **sa** clé privée, qui ne va jamais dans le dépôt. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

```bash
# --- Méthode SSH (la plus simple si vous avez déjà une clé Ed25519) ---
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true
# Pour vérifier localement : fichier des signataires autorisés
echo "alice@exemple.test $(cat ~/.ssh/id_ed25519.pub)" >> ~/.config/git/allowed_signers
git config --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers
git log --show-signature -3

# --- Méthode GPG ---
git config --global user.signingkey <ID_CLE>
git commit -S -m "message"        ;   git tag -s v1.0 -m "release 1.0"   ;   git verify-tag v1.0

# --- Sans clé (Sigstore gitsign) ---
git config --local gpg.x509.program gitsign
git config --local gpg.format x509
git config --local commit.gpgsign true
```
**Ce que signe un commit** : le message, l'auteur, la date, l'empreinte de l'**arborescence complète** des fichiers et celle du commit **parent** [S25]. Signer un commit couvre donc tout l'état du projet et, par les parents, son histoire.

**Ce que cela apporte** : sans signature, le nom de l'auteur est une simple déclaration : `git config user.name` accepte n'importe quoi. N'importe qui peut écrire un commit « de votre part ».

**Ce que cela n'apporte pas** : une preuve que le code a été relu, ni qu'il est sain.

GitHub/GitLab affichent « Verified » si la clé publique est enregistrée sur le compte ; combinez avec la **protection de branche « commits signés requis »**.

### Conteneurs, supply chain, langages

#### Images : cosign
```bash
cosign generate-key-pair
cosign sign --key cosign.key registry.exemple.test/app@sha256:<DIGEST>     # TOUJOURS signer le digest, pas un tag mutable
cosign verify --key cosign.pub registry.exemple.test/app@sha256:<DIGEST>

# Keyless en CI GitHub Actions (permissions: id-token: write)
cosign sign --yes registry.exemple.test/app@sha256:<DIGEST>
cosign verify registry.exemple.test/app@sha256:<DIGEST> \
  --certificate-identity-regexp '^https://github.com/<organisation>/.+' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com

# Attestations (SBOM, provenance SLSA)
cosign attest --yes --predicate sbom.spdx.json --type spdxjson registry.exemple.test/app@sha256:<DIGEST>
```
**Imposer côté cluster** : Kyverno `verifyImages`, Sigstore **policy-controller**, Ratify, Connaisseur. *Alternative X.509* : **Notation** (`notation sign`, `notation verify`, politique de confiance JSON). *Docker Content Trust* (Notary v1) est **en cours de retrait** [S14] : ne bâtissez rien de neuf dessus.

**Pourquoi signer l'empreinte, et pas l'étiquette ?** Vous vérifiez `app:1.4` à 10 h. À 10 h 05, quelqu'un publie une autre image sous le même nom. À 10 h 06, le cluster télécharge `app:1.4` : ce n'est plus celle que vous avez vérifiée. Avec `app@sha256:…`, le contenu reçu est comparé à l'empreinte demandée, contrôle que la norme OCI recommande [S26] : un contenu différent est refusé. L'exercice 2 rejoue ce scénario.

#### Java, Android, macOS
Android : [S15], et la clé de distribution gardée par Google [S16].

```bash
# Java
jarsigner -keystore ks.p12 -storetype PKCS12 -tsa http://timestamp.digicert.com -digestalg SHA-256 app.jar monalias
jarsigner -verify -verbose -certs app.jar

# Android (aligner d'abord, puis signer)
zipalign -p 4 app-unsigned.apk app-aligned.apk
apksigner sign --ks release.p12 --ks-key-alias release --out app-release.apk app-aligned.apk
apksigner verify --verbose --print-certs app-release.apk
# Play App Signing : Google conserve la clé de distribution ; vous gardez une clé d'upload (révocable)

# macOS : signature (Developer ID) → notarisation → agrafage
codesign --force --options runtime --timestamp --sign "Developer ID Application: Exemple SAS (TEAMID)" MonApp.app
codesign --verify --deep --strict --verbose=2 MonApp.app
ditto -c -k --keepParent MonApp.app MonApp.zip
xcrun notarytool submit MonApp.zip --keychain-profile "notary-profil" --wait
xcrun stapler staple MonApp.app
spctl --assess --type execute -vv MonApp.app
```

#### Paquets de langages
| Écosystème | Mécanisme |
|-----------|-----------|
| npm | `npm publish --provenance` (attestation [S17]) ; `npm audit signatures` |
| PyPI | **Trusted Publishing** (OIDC) + attestations (PEP 740 [S18]) ; `python -m sigstore` |
| Maven Central | Signature OpenPGP obligatoire des artefacts [S19] |
| Go | Base publique `sum.golang.org` ; modules vérifiés par empreinte [S20] |
| Rust (crates.io) | Empreintes, et *Trusted Publishing* (OIDC) depuis 2025 [S21] |

### Secure Boot et modules noyau

```mermaid
flowchart LR
    FW["Firmware UEFI<br/>PK · KEK · db · dbx"] -->|vérifie| SHIM["shim<br/>signé Microsoft UEFI CA"]
    SHIM -->|vérifie avec db / MOK| GRUB[GRUB / systemd-boot]
    GRUB -->|vérifie| KERN[Noyau signé distribution]
    KERN -->|vérifie| MOD[Modules .ko signés<br/>clé distrib. ou MOK]
```
```bash
mokutil --sb-state                                    # Secure Boot actif ?

# Créer une clé MOK (Machine Owner Key) pour modules maison — EKU codeSigning requis
# RSA 2048 : exception matérielle. Le wiki de Debian signale des blocages de shim avec RSA 4096.
openssl req -new -x509 -newkey rsa:2048 -keyout MOK.priv -outform DER -out MOK.der \
  -nodes -days 3650 -subj "/CN=Exemple Module Signing/" \
  -addext "extendedKeyUsage=codeSigning" -addext "keyUsage=digitalSignature"
sudo mokutil --import MOK.der        # définit un mot de passe ; confirmation au prochain redémarrage (écran MokManager)

# Signer un module
/usr/src/linux-headers-$(uname -r)/scripts/sign-file sha256 MOK.priv MOK.der mon_module.ko
modinfo mon_module.ko | grep -i sig

# Signer un binaire EFI (Secure Boot custom avec vos propres db)
sbsign --key db.key --cert db.crt --output grubx64.signed.efi grubx64.efi
sbverify --cert db.crt grubx64.signed.efi
```
> DKMS automatise cette signature. La clé se trouve dans `/var/lib/dkms/` sous Debian et dans `/var/lib/shim-signed/mok/` sous Ubuntu [S22]. **Ne signez jamais avec une clé laissée en clair sur un poste partagé.**

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

**Essayé le 2026-12-26** : `minisign`, OpenSSL, CMS, Git avec SSH, `cosign` 3.1.7 avec une clé et sans publication. **Non exécuté** : mode sans clé, RPM, dépôt APT, Android, macOS, Secure Boot.

## Risques et attaques
- **Vérifier un fichier puis en exécuter un autre** : vérifiez la copie que vous exécutez.
- **Accepter n'importe quel signataire valide** : fixez la liste des clés ou identités attendues.
- **Clé de signature sur un poste de développeur** : préférez un service de signature ou une clé matérielle.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Signer les artefacts publiés et vérifier l'identité du signataire | Renforcé | Avis | [S2] |
| Limiter une clé de dépôt APT à ce dépôt (`signed-by`) | Essentiel | Avis | — |
| Protéger la clé de signature dans un support matériel | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `openssh-client`.

```bash
cd "$(mktemp -d)"; printf '#!/bin/sh\necho deploiement\n' > deploy.sh
ssh-keygen -q -t ed25519 -N "" -f cle -C "release@exemple.test"
ssh-keygen -Y sign -f cle -n file deploy.sh 2>/dev/null
echo "release@exemple.test $(cat cle.pub)" > autorises
v() { ssh-keygen -Y verify -f autorises -I release@exemple.test -n file -s deploy.sh.sig < deploy.sh; }
v && sh deploy.sh
echo "echo ajout" >> deploy.sh; v && sh deploy.sh || echo "refus d'exécuter"
```

1. Qui décide des signataires acceptés ? Dans quel fichier ?
2. Transformez cet essai en script « vérifier puis exécuter ».

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : l'étiquette qui bouge, et le commit falsifié

```bash
cd "$(mktemp -d)"; export LC_ALL=C HOME=$PWD; mkdir depot
ssh-keygen -q -t ed25519 -N "" -f cle -C alice; echo "alice@exemple.test $(cat cle.pub)" > autorises
publier() { d=$(printf '%s' "$2" | sha256sum | cut -d' ' -f1); printf '%s' "$2" > depot/$d; echo $d > depot/$1; }     # étiquette -> empreinte
publier app-1.4 "programme sain"; D=$(cat depot/app-1.4)
printf '%s' $D | ssh-keygen -q -Y sign -f cle -n image - > sig 2>/dev/null
ok() { printf '%s' $1 | ssh-keygen -Y verify -f autorises -I alice@exemple.test -n ${2:-image} -s sig >/dev/null 2>&1 && echo acceptee || echo refusee; }
echo "étiquette, à 10 h 00     : $(ok $(cat depot/app-1.4)), contenu « $(cat depot/$(cat depot/app-1.4)) »"
publier app-1.4 "programme piege"                                     # même étiquette, autre contenu
echo "étiquette, sans contrôle : contenu « $(cat depot/$(cat depot/app-1.4)) »"
echo "étiquette, avec contrôle : $(ok $(cat depot/app-1.4))"
echo "empreinte figée          : $(ok $D), contenu « $(cat depot/$D) »"
echo "même signature, autre usage : $(ok $D document)"
echo "--- Git"
git init -q p; cd p; git config user.name Alice; git config user.email alice@exemple.test; git config core.autocrlf false
git config gpg.format ssh; git config user.signingkey ../cle.pub; git config gpg.ssh.allowedSignersFile ../autorises
echo v1 > a.txt; git add a.txt; git commit -q -S -m "version 1"
git cat-file -p HEAD | sed -n '/^gpgsig/,/END SSH/d;p'
etat() { git log -1 --format=%G? $1; }                                # G = bonne, B = mauvaise, N = aucune
echo "commit d'origine         : $(etat HEAD)"
faux=$(git cat-file commit HEAD | sed 's/version 1/version 1 relue/' | git hash-object -t commit -w --stdin)
echo "message modifié          : $(etat $faux)"
git commit -q --allow-empty --no-gpg-sign --author="Directeur <chef@exemple.test>" -m "urgent"
echo "auteur inventé           : $(etat HEAD), signé « $(git log -1 --format=%an) »"
```

3. Quelle ligne du commit protège le contenu des fichiers ?
4. Le dernier commit porte le nom du directeur. Quel réglage du serveur l'aurait refusé ?
5. Pourquoi la signature « image » est-elle refusée pour l'usage « document », alors que l'empreinte est la bonne ?

Exercice exécuté le 2026-12-30 sous Git Bash, avec OpenSSH 10.2.

## Fiches liées
- [[Signature_de_code_et_horodatage]]
- [[OpenPGP_avec_GnuPG]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Signature_electronique]]
- [[Guide_GnuPG]]

## Sources
- [S1] *ssh-keygen(1)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/ssh-keygen.1
- [S2] *Sigstore - Overview*, Sigstore (OpenSSF), version page consultée, 2026-12-26 — https://docs.sigstore.dev/about/overview/
- [S3] *Minisign*, F. Denis, version page consultée, 2026-12-26 — https://jedisct1.github.io/minisign/
- [S4] *Signing Blobs*, Sigstore, version page consultée, 2026-12-26 — https://docs.sigstore.dev/cosign/signing/signing_with_blobs/
- [S5] *Verifying Signatures*, Sigstore, version page consultée, 2026-12-26 — https://docs.sigstore.dev/cosign/verifying/verify/
- [S6] *Fulcio - README*, Sigstore, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/sigstore/fulcio/main/README.md
- [S7] *fs-verity: read-only file-based authenticity protection*, Noyau Linux, version page consultée, 2026-12-26 — https://docs.kernel.org/filesystems/fsverity.html
- [S8] *dm-verity*, Noyau Linux, version page consultée, 2026-12-26 — https://docs.kernel.org/admin-guide/device-mapper/verity.html
- [S9] *Kernel module signing facility*, Noyau Linux, version page consultée, 2026-12-26 — https://docs.kernel.org/admin-guide/module-signing.html
- [S10] *rpmsign(8)*, RPM, version 4.20, 2026-12-26 — https://rpm.org/docs/4.20.x/man/rpmsign.8
- [S11] *sources.list(5)*, Debian, version page consultée, 2026-12-26 — https://manpages.debian.org/stable/apt/sources.list.5.en.html
- [S12] *git-config*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/git-config
- [S13] *gitsign - README*, Sigstore, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/sigstore/gitsign/main/README.md
- [S14] *Retiring Docker Content Trust*, Docker, version billet, 2025-07-29 — https://www.docker.com/blog/retiring-docker-content-trust/
- [S15] *apksigner*, Android Developers, version page consultée, 2026-12-26 — https://developer.android.com/tools/apksigner
- [S16] *Use Play App Signing*, Google, version page consultée, 2026-12-26 — https://support.google.com/googleplay/android-developer/answer/9842756?hl=en
- [S17] *Generating provenance statements*, npm, version page consultée, 2026-12-26 — https://docs.npmjs.com/generating-provenance-statements
- [S18] *PEP 740 - Index support for digital attestations*, Python, version page consultée, 2026-12-26 — https://peps.python.org/pep-0740/
- [S19] *Working with PGP Signatures*, Sonatype, version page consultée, 2026-12-26 — https://central.sonatype.org/publish/requirements/gpg/
- [S20] *Go Modules Reference*, Go, version page consultée, 2026-12-26 — https://go.dev/ref/mod
- [S21] *crates.io: development update*, Rust, version billet, 2025-07-11 — https://blog.rust-lang.org/2025/07/11/crates-io-development-update-2025-07/
- [S22] *SecureBoot (wiki)*, Debian, version page consultée, 2026-12-26 — https://wiki.debian.org/SecureBoot
- [S23] *apt-secure(8)*, Debian, version page consultée, 2026-12-30 — https://manpages.debian.org/bookworm/apt/apt-secure.8.en.html
- [S24] *dpkg(1)*, Debian, version page consultée, 2026-12-30 — https://manpages.debian.org/bookworm/dpkg/dpkg.1.en.html
- [S25] *Pro Git - Git Objects*, Git, version page consultée, 2026-12-30 — https://git-scm.com/book/en/v2/Git-Internals-Git-Objects
- [S26] *OCI Content Descriptors*, Open Container Initiative, version branche main, 2026-12-30 — https://raw.githubusercontent.com/opencontainers/image-spec/main/descriptor.md
