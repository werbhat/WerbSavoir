---
id: SAV-09-035
titre: Types de certificats et usages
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
  - titre: "RFC 9525 - Service Identity in TLS"
    organisme: IETF
    version: "Standards Track"
    date: 2023-11
    url: https://www.rfc-editor.org/rfc/rfc9525.txt
  - titre: "ssh-keygen(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/ssh-keygen.1
  - titre: "Baseline Requirements for TLS Server Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://cabforum.org/working-groups/server/baseline-requirements/requirements/
  - titre: "Baseline Requirements for Code-Signing Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
  - titre: "Driver code signing requirements"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-hardware/drivers/dashboard/code-signing-reqs
  - titre: "SmartScreen reputation for Windows app developers"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation
  - titre: "6-day and IP Address Certificates are Generally Available"
    organisme: Let's Encrypt
    version: "annonce"
    date: 2026-01-15
    url: https://letsencrypt.org/2026/01/15/6day-and-ip-general-availability
  - titre: "Application signing"
    organisme: Android Open Source Project
    version: "page consultée"
    date: 2026-12-26
    url: https://source.android.com/docs/security/features/apksigning
  - titre: "S/MIME Baseline Requirements"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://cabforum.org/working-groups/smime/requirements/
  - titre: "sshd_config(5)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-30
    url: https://man.openbsd.org/sshd_config
  - titre: "RFC 4556 - Public Key Cryptography for Initial Authentication in Kerberos (PKINIT)"
    organisme: IETF
    version: "Standards Track"
    date: 2006-06
    url: https://www.rfc-editor.org/rfc/rfc4556.txt
  - titre: "Web Authentication Level 3"
    organisme: W3C
    version: "page consultée"
    date: 2026-12-30
    url: https://www.w3.org/TR/webauthn-3/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Types de certificats et usages

## L'essentiel en 3 lignes
- C'est l'**usage étendu** (EKU) qui distingue un certificat de serveur, de client, de signature de code ou d'horodatage.
- Le bon choix dépend de ce que l'on veut prouver, et à **qui**.
- Les certificats SSH ne sont **pas** du X.509.

## Fonctionnement
La structure commune est décrite dans [[Certificat_X509_et_chaine_de_confiance]].

### Ce qui fait le « type » d'un certificat

Il n'existe pas de champ « type ». Un certificat de serveur et un certificat de signature de code ont le **même format**. Ce qui les distingue :

| Élément | Question à laquelle il répond | Exemple |
|---|---|---|
| **EKU** | Pour quelle **application** ? | `serverAuth`, `codeSigning` |
| **KU** | Pour quelle **opération** ? | `digitalSignature`, `keyCertSign` |
| **Forme du nom** | Qui est identifié ? | Nom DNS, adresse IP, adresse électronique, UPN |
| **Contrainte de base** | A-t-il le droit d'en signer d'autres ? | `CA:FALSE` |
| **Émetteur** | Qui va lui faire confiance ? | AC publique ou interne |

**Exemple** : le certificat d'un serveur porte `serverAuth` et `DNS:www.exemple.test`. Présenté pour signer un programme, il est refusé : l'usage `codeSigning` manque. Sa clé fonctionne parfaitement, mais elle n'est pas **autorisée** à cela.

> **Sans EKU, tout est permis.** Quand l'extension est absente, aucune restriction d'application ne s'applique [S1]. L'usage `anyExtendedKeyUsage` a presque le même effet. **Nuance** : la norme laisse une application libre d'exiger un usage précis [S1] ; certaines refusent donc ces deux cas. Un certificat interne sans EKU, dont la clé est volée, peut donc servir de serveur, de client et parfois d'ouverture de session.

### Catalogue des types de certificats et de leurs usages

#### Carte des familles

```mermaid
flowchart TB
    ROOT((Certificats X.509))
    ROOT --> CA[Autorités<br/>Root · Intermédiaire · Issuing]
    ROOT --> NET[Réseau / identité machine]
    ROOT --> SIGN[Signature]
    ROOT --> USER[Identité utilisateur]
    ROOT --> INFRA[Infrastructure PKI]
    NET --> N1[TLS serveur<br/>DV · OV · EV · Wildcard · SAN/multi-domaine]
    NET --> N2[TLS client / mTLS]
    NET --> N3[VPN / IPsec / 802.1X / Wi-Fi EAP-TLS]
    NET --> N4[Appareils / IoT / MDM]
    SIGN --> S1[Code signing<br/>OV · EV]
    SIGN --> S2[Document signing<br/>PDF · Office · eIDAS]
    SIGN --> S3[Horodatage TSA]
    SIGN --> S4[Firmware / Secure Boot]
    USER --> U1[S/MIME mail]
    USER --> U2[Smart card logon]
    USER --> U3[Authentification forte client]
    INFRA --> I1[OCSP signing]
    INFRA --> I2[Enrollment agent / RA]
    INFRA --> I3[Domain Controller / Kerberos PKINIT]
```

#### Tableau récapitulatif des usages

*Les durées sont des ordres de grandeur (avis), sauf pour TLS public [S4] et la signature de code [S5].*

| Type | EKU / marqueur | Qui le délivre | Durée typique | Stockage clé | Exemples d'usage |
|------|---------------|----------------|---------------|--------------|------------------|
| **TLS serveur DV** | serverAuth | CA publique / ACME | 200 j → 47 j | Fichier / KMS | Site web, API |
| **TLS serveur OV/EV** | serverAuth + identité | CA publique | idem | Fichier / HSM | Sites réglementés (apparence/contrat) |
| **Wildcard** `*.exemple.test` | SAN `*.exemple.test` | CA publique (DNS-01 pour ACME) | idem | **À protéger +** (un vol = tous les sous-domaines) | Nombreux sous-domaines |
| **Multi-SAN (UCC)** | Plusieurs SAN | CA | idem | — | Exchange, plusieurs sites |
| **TLS client (mTLS)** | clientAuth | PKI privée surtout | 1–2 ans | Fichier/TPM/token | API B2B, zero-trust |
| **Code signing (OV)** | codeSigning | CA publique | ≤ 460 j | **HSM/token obligatoire** | Exe, DLL, MSI, scripts PS |
| **Code signing EV** | codeSigning + EV | CA publique | ≤ 460 j | HSM/token | Pilotes Windows, via le portail Microsoft [S6]. **Ne donne plus** d'avantage face à SmartScreen [S7] |
| **Cloud signing** (Azure Artifact Signing ex-Trusted Signing, DigiCert KeyLocker, SSL.com eSigner…) | codeSigning (certificat de courte durée) | Service managé | Heures–jours | Clés dans HSM du fournisseur | CI/CD sans token USB |
| **S/MIME** | emailProtection | CA publique / interne | 1–3 ans | Fichier/carte | Signature et chiffrement de mails |
| **Document signing** | documentSigning / PDF | CA / TSP qualifié | 1–3 ans | HSM / QSCD | PDF, Office, contrats |
| **Horodatage (TSA)** | timeStamping (critique) | TSA | 5–15 ans | HSM | RFC 3161 |
| **OCSP Responder** | OCSPSigning | Issuing CA | Semaines | Fichier/HSM | Répondeur OCSP |
| **Smart card logon** | smartcardLogon + UPN | AD CS | 1–3 ans | Carte à puce | Logon Windows |
| **Domain Controller** | Kerberos Auth + clientAuth + serverAuth | AD CS | 1 an | TPM/fichier | LDAPS, Kerberos PKINIT |
| **Device / MDM** | clientAuth | SCEP/EST/MDM | 1 an | TPM / Secure Enclave | Wi-Fi/VPN entreprise |
| **SSH certificate** | **Pas X.509** : format OpenSSH | CA SSH | Minutes–heures | — | Accès serveurs sans `authorized_keys` |
| **Firmware / Secure Boot** | Chaîne UEFI (PK/KEK/db) | Microsoft UEFI CA, OEM | Longue | HSM | Boot signé |
| **CA Racine / Intermédiaire** | CA:TRUE, keyCertSign | Racine | 10–25 / 3–10 ans | HSM offline | Fondation PKI |

#### TLS serveur — détail

##### DV / OV / EV
Voir [[PKI_infrastructure_de_gestion_de_cles]]. **DV + ACME** couvre presque tous les besoins techniques ; OV et EV répondent à une demande de conformité ou de contrat (avis).

##### Wildcard vs multi-SAN vs un certificat par service

| Option | Avantages | Inconvénients |
|--------|-----------|---------------|
| **Wildcard** | Simplicité, couvre les futurs sous-domaines | **Un vol de clé = tous les hôtes** ; ne couvre qu'un niveau (`*.a.fr` ≠ `x.y.a.fr`) ; exige DNS-01 en ACME |
| **Multi-SAN** | Un fichier pour N noms | Révélation de la liste des noms ; renouvellement groupé |
| **1 cert / service** (recommandé avec ACME) | Isolation, rotation indépendante, blast-radius minimal | Nécessite automatisation |

**La règle exacte du joker** [S2] : l'étoile remplace **un seul** niveau, le plus à gauche.

| Nom visité | `*.exemple.test` | Pourquoi |
|---|---|---|
| `www.exemple.test` | ✅ | Un niveau |
| `exemple.test` | ❌ | Aucun niveau à remplacer : il faut l'ajouter au SAN |
| `a.b.exemple.test` | ❌ | Deux niveaux |

**« Un vol = tous les hôtes », concrètement** : la même clé privée est copiée sur le site, la messagerie et le serveur de test. Le serveur de test, le moins surveillé, suffit à l'attaquant pour imiter la messagerie. Avec un certificat par service, il n'aurait obtenu que le serveur de test.

##### Certificats pour IP et noms internes
- **Noms internes non publics** (`srv.local`, `app.corp`) : les autorités publiques n'ont plus le droit d'en émettre [S4] → **PKI privée**.
- **Adresses IP** : possibles via certaines CA publiques (dont Let's Encrypt depuis janvier 2026, avec des certificats de 6 jours environ [S8]) ; sinon PKI privée avec `subjectAltName=IP:10.0.0.5`.

#### Signature de code

**Définition** : une signature jointe à un programme. Elle permet au système de vérifier **qui** l'a publié et qu'il n'a **pas changé** depuis. Elle ne dit pas que le programme est inoffensif : un éditeur malveillant peut signer aussi.

Trois éléments sont toujours en jeu : l'**empreinte** du fichier, le **certificat** de l'éditeur, et l'**horodatage**, qui prouve que la signature a été faite pendant la validité du certificat ([[Signature_de_code_et_horodatage]]).

| Cible | Mécanisme | Outil |
|-------|-----------|-------|
| Exe/DLL/MSI/CAB/drivers Windows | **Authenticode** | `signtool`, Azure Artifact Signing, `osslsigncode` |
| Scripts PowerShell (`.ps1`, `.psm1`) | Authenticode (bloc de signature en fin de fichier) | `Set-AuthenticodeSignature` |
| Macros Office (VBA) | Signature VBA | Office / `signtool` |
| macOS / iOS apps | Apple Developer ID + **notarisation** | `codesign`, `notarytool` |
| Java JAR | JAR signing | `jarsigner` |
| Android APK/AAB | APK Signature Scheme v2 et v3 [S9] (clé de l'application, pas une autorité) | `apksigner`, Play App Signing |
| Linux paquets | GPG (rpm/deb/repos) | `rpmsign`, `gpg`, `reprepro` |
| Images conteneurs | Sigstore **cosign**, Notation | `cosign`, `notation` |
| Commits Git | GPG / SSH / **gitsign** (Sigstore) | `git` |
| Modules noyau / UEFI | Clé Secure Boot / MOK | `sbsign`, `kmodsign`, `mokutil` |
| Artefacts génériques | minisign / signify / OpenSSL CMS | `minisign`, `openssl cms` |

#### S/MIME (mail)

**Deux usages, deux clés, dans des sens opposés** :

| Je veux… | J'utilise | L'autre utilise |
|---|---|---|
| Signer un courriel | **Ma** clé privée | Mon certificat, pour vérifier |
| Envoyer un courriel chiffré à Bob | Le certificat **de Bob** | Sa clé privée, pour lire |

On ne peut donc pas écrire chiffré à quelqu'un dont on n'a pas le certificat. Le plus simple est qu'il envoie d'abord un message **signé** : son certificat y est joint.

**Pourquoi l'archivage est interdit pour la clé de signature et utile pour l'autre ?** Perdre la clé de chiffrement rend les anciens messages illisibles : une copie de secours se justifie. Perdre la clé de signature n'empêche pas de vérifier l'ancien ; et si l'entreprise en détenait une copie, elle pourrait signer à votre place, ce qui détruirait la preuve. Il faut donc **deux certificats**.

- **Signature** : prouve l'expéditeur + intégrité. **Chiffrement** : le destinataire doit posséder votre cert (clé publique) pour vous écrire chiffré.
- Cert avec `emailProtection` + SAN `rfc822Name`.
- Niveaux du CA/Browser Forum [S10] : **Mailbox-validated, Organization-validated, Sponsor-validated, Individual-validated**, profils *Legacy / Multipurpose / Strict*.
- **Archivage des clés de chiffrement** : prévoir un *key escrow* (les anciennes clés de déchiffrement doivent rester disponibles), **jamais** d'escrow pour la clé de signature.

#### Certificats SSH (spécifiques à OpenSSH)

Ce n'est **pas du X.509**. Une CA SSH signe la clé publique d'un utilisateur ou d'un hôte : fini les `authorized_keys`/`known_hosts` à maintenir.

```bash
# Créer la CA SSH : ssh_ca = clé PRIVÉE de l'autorité, hors ligne ; ssh_ca.pub = à distribuer aux serveurs
ssh-keygen -t ed25519 -f ssh_ca -C "CA SSH interne"

# Signer la clé d'un utilisateur : identité alice, principal "alice" et "ops", valable 8h
ssh-keygen -s ssh_ca -I alice@exemple.test -n alice,ops -V +8h ~/.ssh/id_ed25519.pub
# Produit id_ed25519-cert.pub

# Côté serveur (sshd_config)
# TrustedUserCAKeys /etc/ssh/ssh_ca.pub

# Signer une clé d'hôte (le client fera confiance via @cert-authority dans known_hosts)
ssh-keygen -s ssh_ca -I srv1 -h -n srv1.exemple.test,10.0.0.5 -V +52w /etc/ssh/ssh_host_ed25519_key.pub

# Inspecter
ssh-keygen -L -f id_ed25519-cert.pub
```

> 🔒 L'utilisateur envoie son **`.pub`** à l'autorité et reçoit un `-cert.pub` : sa clé privée ne circule pas. Avec le fichier `ssh_ca`, n'importe qui se donnerait accès à tous les serveurs. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

**Les champs d'un certificat SSH** [S3] :

| Champ | Rôle |
|---|---|
| **Type** | Utilisateur ou hôte |
| **Key ID** (`-I`) | Texte libre écrit dans les journaux : qui s'est connecté |
| **Principals** (`-n`) | Noms de comptes (ou d'hôtes) autorisés |
| **Valid** (`-V`) | Début et fin |
| **Critical options** | Restrictions que le serveur doit comprendre, comme `source-address` ou `force-command` |
| **Extensions** | Droits accordés : terminal, transfert de port… |

**Pourquoi c'est mieux que `authorized_keys`** : avec 50 administrateurs et 200 serveurs, les fichiers représentent jusqu'à 10 000 lignes à tenir à jour. Avec une AC SSH, chaque serveur ne connaît qu'**une** clé, celle de l'autorité. Le départ d'un administrateur ne demande rien : son certificat expire le soir même.

**La limite** : il n'y a ni CRL téléchargée ni OCSP. La révocation passe par un fichier (`RevokedKeys` [S11]) à distribuer. S'il devient illisible, le serveur refuse **toutes** les connexions par clé : testez sa mise à jour. D'où l'intérêt de durées de quelques heures.

**La première connexion est réglée aussi** : un certificat d'**hôte** supprime la question « faites-vous confiance à cette empreinte ? », à laquelle presque tout le monde répond oui sans regarder.

#### Autres : IPsec, 802.1X, EAP-TLS, Kerberos PKINIT, WebAuthn

Pour chacun, la question est la même : **qui** présente le certificat, et **à qui** ?

- **802.1X EAP-TLS** : le poste présente le sien au serveur RADIUS **avant** d'obtenir le réseau, et vérifie celui du serveur. Si l'on oublie ce second contrôle, une fausse borne Wi-Fi est acceptée.
- **PKINIT** [S12] : le certificat remplace le mot de passe à la première étape de Kerberos. Le lien entre le certificat et le compte est donc aussi sensible qu'un mot de passe ([[Durcissement_AD_CS]]).
- **WebAuthn** [S13] : le site reçoit une clé publique créée **pour lui seul**. Aucune autorité n'est nécessaire, car le site n'a pas à savoir qui vous êtes, seulement que c'est la même clé qu'à l'inscription.

| Contexte | Rôle du certificat |
|----------|-------------------|
| **IPsec/IKEv2** | Authentifie les pairs ; EKU `ipsecIKE` ou serverAuth/clientAuth selon implémentation |
| **802.1X EAP-TLS** | Certificat client (machine/utilisateur) + cert serveur RADIUS |
| **Kerberos PKINIT** | Authentification initiale par certificat (smart card) |
| **WebAuthn/Passkeys** | Pas de X.509 pour l'utilisateur ; *attestation* constructeur éventuelle |
| **JWT / JWS / JWK** | Pas de certificat obligatoire ; peut utiliser `x5c` (chaîne X.509 dans l'en-tête) |

#### Arbre de décision : quel certificat choisir ?

```mermaid
flowchart TD
    A{Que voulez-vous<br/>prouver / protéger ?} -->|Un serveur accessible publiquement| B[TLS serveur DV<br/>+ ACME · Let's Encrypt ou autre]
    A -->|Un service interne| C{Nom résolu publiquement ?}
    C -->|Oui| B
    C -->|Non| D[TLS serveur<br/>PKI privée]
    A -->|Une machine/utilisateur qui se connecte| E[TLS client mTLS<br/>PKI privée · EKU clientAuth]
    A -->|Un logiciel diffusé| F{Public externe ?}
    F -->|Oui| G[Code signing public<br/>HSM ou cloud signing]
    F -->|Non, interne| H[Code signing PKI privée<br/>déployée en GPO / MDM]
    A -->|Un document avec valeur légale| I[Signature eIDAS<br/>AdES ou QES]
    A -->|Un mail| J[S/MIME]
    A -->|Un accès SSH| K[Certificats SSH]
    A -->|Un artefact dev/ops<br/>conteneur, commit, binaire OSS| L[Sigstore cosign / gitsign / minisign]
```

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Usage trop large** : un certificat « tous usages » volé sert à tout.
- **Joker** : un seul vol de clé touche tous les sous-domaines.
- **Certificat public pour un besoin interne** : durée et règles imposées par l'extérieur, noms internes publiés.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| N'accorder que l'usage nécessaire | Essentiel | Avis | [S1] |
| Vérifier le nom avec le SAN | Essentiel | Norme | [S2] |
| Employer une autorité interne pour les noms internes | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
for u in serverAuth clientAuth codeSigning; do
  openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout $u.key -out $u.crt -days 5 -subj "/CN=$u.test" \
    -addext basicConstraints=critical,CA:FALSE -addext keyUsage=critical,digitalSignature -addext extendedKeyUsage=critical,$u 2>/dev/null
  echo "== $u"; openssl x509 -in $u.crt -noout -purpose | grep -E "^(SSL client|SSL server|Code signing) :"
done
```

1. Lequel de ces certificats un serveur web peut-il présenter ?
2. Que se passerait-il sans aucun usage étendu ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : joker et certificat SSH

```bash
cd "$(mktemp -d)"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout j.key -out j.crt -days 5 -subj "/CN=joker" -addext "subjectAltName=DNS:*.exemple.test" 2>/dev/null
for n in www.exemple.test exemple.test a.b.exemple.test www.autre.test; do
  openssl verify -CAfile j.crt -verify_hostname $n j.crt >/dev/null 2>&1 && r=accepté || r=refusé; echo "$n : $r"
done
# Une autorité SSH signe la clé PUBLIQUE d'alice, pour 8 heures et depuis un seul réseau
ssh-keygen -q -t ed25519 -N "" -f ssh_ca -C "CA SSH de test"; ssh-keygen -q -t ed25519 -N "" -f alice
ssh-keygen -q -s ssh_ca -I alice@labo -n alice,ops -V +8h -O source-address=192.0.2.0/24 -O no-port-forwarding alice.pub
ls; ssh-keygen -L -f alice-cert.pub | grep -vE "^alice|Public key|Signing CA"
```

3. Quel fichier Alice a-t-elle envoyé à l'autorité, et lequel a-t-elle reçu ? Lequel ne circule jamais ?
4. Que se passe-t-il si Alice utilise ce certificat depuis `198.51.100.7` ?
5. Quels noms faut-il mettre dans le SAN pour couvrir le site avec et sans `www` ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et OpenSSH 10.2.

## Fiches liées
- [[Certificat_X509_et_chaine_de_confiance]]
- [[Authentification_mutuelle_TLS]]
- [[Signature_de_code_et_horodatage]]
- [[SSH_securise]]
- [[Creer_un_certificat_selon_l_outil]]

## Sources
- [S1] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *RFC 9525 - Service Identity in TLS*, IETF, version Standards Track, 2023-11 — https://www.rfc-editor.org/rfc/rfc9525.txt
- [S3] *ssh-keygen(1)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/ssh-keygen.1
- [S4] *Baseline Requirements for TLS Server Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://cabforum.org/working-groups/server/baseline-requirements/requirements/
- [S5] *Baseline Requirements for Code-Signing Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
- [S6] *Driver code signing requirements*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-hardware/drivers/dashboard/code-signing-reqs
- [S7] *SmartScreen reputation for Windows app developers*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation
- [S8] *6-day and IP Address Certificates are Generally Available*, Let's Encrypt, version annonce, 2026-01-15 — https://letsencrypt.org/2026/01/15/6day-and-ip-general-availability
- [S9] *Application signing*, Android Open Source Project, version page consultée, 2026-12-26 — https://source.android.com/docs/security/features/apksigning
- [S10] *S/MIME Baseline Requirements*, CA/Browser Forum, version page consultée, 2026-12-26 — https://cabforum.org/working-groups/smime/requirements/
- [S11] *sshd_config(5)*, OpenBSD, version page consultée, 2026-12-30 — https://man.openbsd.org/sshd_config
- [S12] *RFC 4556 - Public Key Cryptography for Initial Authentication in Kerberos (PKINIT)*, IETF, version Standards Track, 2006-06 — https://www.rfc-editor.org/rfc/rfc4556.txt
- [S13] *Web Authentication Level 3*, W3C, version page consultée, 2026-12-30 — https://www.w3.org/TR/webauthn-3/
