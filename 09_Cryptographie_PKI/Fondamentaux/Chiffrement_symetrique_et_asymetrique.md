---
id: SAV-09-001
titre: Chiffrement symétrique et asymétrique
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)"
    organisme: ANSSI
    version: "3.00"
    date: 2026-03-20
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
  - titre: "FIPS 197 - Advanced Encryption Standard (AES)"
    organisme: NIST
    version: "FIPS 197-upd1"
    date: 2023-05-09
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197-upd1.pdf
  - titre: "RFC 8439 - ChaCha20 and Poly1305 for IETF Protocols"
    organisme: IETF
    version: "Informational"
    date: 2018-06
    url: https://www.rfc-editor.org/rfc/rfc8439.txt
  - titre: "XChaCha20-Poly1305 construction"
    organisme: libsodium
    version: "page consultée"
    date: 2026-12-26
    url: https://doc.libsodium.org/secret-key_cryptography/aead/chacha20-poly1305/xchacha20-poly1305_construction
  - titre: "EFF DES Cracker machine brings honesty to crypto debate"
    organisme: EFF
    version: "page consultée"
    date: 1998-07-17
    url: https://w2.eff.org/Privacy/Crypto/Crypto_misc/DESCracker/HTML/19980716_eff_descracker_pressrel.html
  - titre: "Sweet32: Birthday attacks on 64-bit block ciphers"
    organisme: Inria
    version: "page consultée"
    date: 2026-12-26
    url: https://sweet32.info/
  - titre: "SP 800-131A Rev. 2 - Transitioning the Use of Cryptographic Algorithms and Key Lengths"
    organisme: NIST
    version: "Rev. 2"
    date: 2019-03
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-131Ar2.pdf
  - titre: "RFC 7465 - Prohibiting RC4 Cipher Suites"
    organisme: IETF
    version: "Standards Track"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7465.txt
  - titre: "RFC 8017 - PKCS #1: RSA Cryptography Specifications Version 2.2"
    organisme: IETF
    version: "Informational"
    date: 2016-11
    url: https://www.rfc-editor.org/rfc/rfc8017.txt
  - titre: "Factorization of a 768-bit RSA modulus (ePrint 2010/006)"
    organisme: Kleinjung et al., IACR
    version: "résumé"
    date: 2010
    url: https://eprint.iacr.org/2010/006
  - titre: "SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management"
    organisme: NIST
    version: "Rev. 5"
    date: 2020-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "SP 800-56B Rev. 2 - Pair-Wise Key-Establishment Using Integer Factorization Cryptography"
    organisme: NIST
    version: "Rev. 2"
    date: 2019-03
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-56Br2.pdf
  - titre: "CVE-2017-15361 (ROCA), bibliothèque RSA d'Infineon"
    organisme: CVE Program
    version: "page consultée"
    date: 2017-10-16
    url: https://www.cve.org/CVERecord?id=CVE-2017-15361
  - titre: "RFC 7748 - Elliptic Curves for Security"
    organisme: IETF
    version: "Informational"
    date: 2016-01
    url: https://www.rfc-editor.org/rfc/rfc7748.txt
  - titre: "RFC 8032 - Edwards-Curve Digital Signature Algorithm (EdDSA)"
    organisme: IETF
    version: "Informational"
    date: 2017-01
    url: https://www.rfc-editor.org/rfc/rfc8032.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Chiffrement symétrique et asymétrique

## L'essentiel en 3 lignes
- **Symétrique** : la même clé chiffre et déchiffre ; rapide.
- **Asymétrique** : une clé publique et une clé privée ; résout le partage de secret.
- En pratique on **combine** les deux.

## Fonctionnement
- **Symétrique** (par exemple AES) : la difficulté est de partager la clé. L'ANSSI demande des clés d'au moins 128 bits, et recommande au moins 192 bits pour une sécurité post-quantique [S1].
- **Asymétrique** (RSA, courbes elliptiques) : la clé publique se diffuse, la clé privée reste secrète.
- **Combinaison** : un mécanisme asymétrique établit une clé symétrique qui protège les données.
- Le chiffrement seul ne garantit pas l'intégrité : utiliser un mode **authentifié** ou un contrôle d'intégrité.

### Le chiffrement symétrique

**Une seule clé** sert à chiffrer et à déchiffrer. C'est **rapide**, surtout avec une accélération matérielle (AES-NI) : on l'utilise pour **toutes les données en volume**.

```mermaid
flowchart LR
    A[Clair] -->|Chiffrer avec K| B[Chiffré]
    B -->|Déchiffrer avec K| C[Clair]
    K((Clé secrète K)) -.partagée.- A
    K -.partagée.- C
```

**Problème fondamental** : comment partager la clé K de façon sûre ? → résolu par l'asymétrique.

#### Chiffrement par blocs vs par flot

| | Par blocs (block cipher) | Par flot (stream cipher) |
|---|---|---|
| Principe | Transforme un bloc de taille fixe (64 ou 128 bits) | Génère une suite pseudo-aléatoire (keystream) XORée avec le clair |
| Exemples modernes | **AES** | **ChaCha20** |
| Exemples legacy | DES, 3DES, Blowfish, IDEA, RC2 | **RC4**, A5/1 |
| Remarque | A besoin d'un **mode d'opération** ([[Modes_de_chiffrement_et_AEAD]]) | Ne **jamais** réutiliser (clé, nonce) |

#### Les algorithmes

##### AES (Advanced Encryption Standard) — FIPS 197, 2001
- Issu du concours NIST, algorithme **Rijndael** (Daemen & Rijmen).
- **Bloc 128 bits**, clés **128 / 192 / 256 bits** → **10 / 12 / 14 tours** [S2].
- Accélération matérielle quasi universelle (AES-NI sur x86, extensions ARMv8).
- Aucune attaque pratique connue sur l'algorithme complet. Les failles réelles viennent des **implémentations** (canaux auxiliaires, tables T non constantes) et des **modes** mal utilisés.
- **Recommandation** : l'ANSSI admet AES-128, et conseille **192 bits ou plus** quand on vise la résistance quantique [S1] ; en pratique, AES-256 ([[Cryptographie_post_quantique]]).

##### ChaCha20 — D. J. Bernstein, RFC 8439
- Chiffrement par flot (ARX : additions, rotations, XOR), **clé 256 bits**, nonce 96 bits [S3] ou 192 bits (**XChaCha20**, [S4]).
- Très rapide **en logiciel**, naturellement en temps constant → idéal sur ARM, mobiles, microcontrôleurs **sans AES matériel**.
- Utilisé avec **Poly1305** → **ChaCha20-Poly1305** (TLS 1.3, SSH, WireGuard).

##### Legacy à proscrire

| Algorithme | Bloc / Clé | Pourquoi c'est mort |
|---|---|---|
| **DES** (1977) | 64 / 56 bits | Recherche exhaustive : 56 heures en 1998 avec une machine dédiée [S5]. |
| **3DES / TDEA** | 64 / 112 ou 168 bits | Bloc de 64 bits → **Sweet32** [S6]. Le NIST l'interdit pour chiffrer depuis fin 2023 [S7] ; il n'est pas conforme au guide de l'ANSSI [S1]. |
| **RC4** | flot | Biais statistiques du keystream ; interdit dans TLS [S8]. En voie de retrait dans **Kerberos** (etype 23). |
| **Blowfish** | 64 / ≤ 448 | Bloc 64 bits (Sweet32). *(bcrypt, qui en dérive, reste acceptable pour les mots de passe.)* |
| **RC2, IDEA, CAST5** | 64 | Blocs de 64 bits, legacy PGP/PKCS#12. |

> **Règle des blocs de 64 bits** : par le paradoxe des anniversaires, des collisions de blocs apparaissent après ≈ 2³² blocs (32 Go) → fuite d'information. L'ANSSI exige des blocs d'**au moins 128 bits** [S1].

### La cryptographie asymétrique

Chaque entité possède une **paire de clés** :
- une **clé publique**, diffusable à tous ;
- une **clé privée**, qui ne doit **jamais** quitter son propriétaire (idéalement dans un TPM, un HSM ou une carte à puce).

```mermaid
flowchart LR
    subgraph Chiffrement
    A[Alice] -->|chiffre avec la clé PUBLIQUE de Bob| M[Chiffré]
    M -->|déchiffre avec sa clé PRIVÉE| B[Bob]
    end
    subgraph Signature
    B2[Bob] -->|signe avec sa clé PRIVÉE| S[Message + signature]
    S -->|vérifie avec la clé PUBLIQUE de Bob| A2[N'importe qui]
    end
```

Elle repose sur des **problèmes mathématiques difficiles** :

| Problème | Algorithmes | Menacé par l'ordinateur quantique ? |
|---|---|---|
| Factorisation de grands entiers | **RSA** | ✅ Oui (algorithme de Shor) |
| Logarithme discret (corps finis) | **DH**, DSA, ElGamal | ✅ Oui (Shor) |
| Logarithme discret sur courbes elliptiques | **ECDH, ECDSA, EdDSA** | ✅ Oui (Shor) |
| Réseaux euclidiens (lattices, MLWE) | **ML-KEM, ML-DSA** | ❌ Non (connu à ce jour) |
| Fonctions de hachage | **SLH-DSA**, LMS, XMSS | ❌ Non |

> L'asymétrique est **beaucoup plus lent** que le symétrique (mesurez avec `openssl speed`). En pratique, on l'utilise **uniquement** pour échanger ou encapsuler une clé symétrique et pour signer → c'est le **chiffrement hybride**.

#### RSA (Rivest–Shamir–Adleman, 1977)

**Principe simplifié** :
1. Choisir deux grands nombres premiers `p`, `q` ; calculer `n = p·q`.
2. Choisir `e` (en pratique **65537**) ; calculer `d = e⁻¹ mod (p−1)(q−1)`.
3. Clé publique `(n, e)` ; clé privée `d`.
4. Chiffrer : `c = mᵉ mod n` ; déchiffrer : `m = cᵈ mod n`.

> Pourquoi ça marche : `e·d ≡ 1 mod φ(N)`, avec `φ(N) = (p−1)(q−1) = N − p − q + 1`. Donc `(mᵉ)ᵈ = m^(k·φ(N)+1) = (m^φ(N))ᵏ · m ≡ m mod N` (théorème d'Euler).
> La sécurité repose sur la difficulté de **factoriser** `N` : multiplier `p × q` est instantané, retrouver `p` et `q` à partir de `N` est infaisable si chacun fait ≥ 1 024 bits (plus de 300 chiffres décimaux). Si un attaquant devine `p` ou `q` (mauvais aléa, [[Generation_d_alea]]), tout s'effondre.

##### Exemple numérique (jouet — à refaire à la main ou en Python)

1. Bob choisit `p = 157`, `q = 199` → `N = 31 243`.
2. `φ(N) = 156 × 198 = 30 888`. Bob choisit `e = 163` et `d = 379` : `163 × 379 = 61 777` et `61 777 mod 30 888 = 1` ✅.
   - Clé publique : `(N, e) = (31243, 163)` — clé privée : `(N, d) = (31243, 379)`.
3. Alice chiffre `x = 13` : `y = 13¹⁶³ mod 31 243 = 16 341`.
4. Bob déchiffre : `x = 16 341³⁷⁹ mod 31 243 = 13` ✅.

```python
p, q, e, d = 157, 199, 163, 379
N = p * q
y = pow(13, e, N)      # 16341
print(y, pow(y, d, N)) # 16341 13
```

##### Voir les vraies valeurs avec OpenSSL

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out private-key.pem
openssl pkey -in private-key.pem -pubout -out public-key.pem
openssl pkey -in private-key.pem -text -noout
```

| Champ affiché | Variable mathématique |
|---|---|
| `modulus` | `N` |
| `publicExponent` | `e` (65537) |
| `privateExponent` | `d` |
| `prime1` / `prime2` | `p` / `q` |
| `exponent1` / `exponent2` / `coefficient` | `d mod (p−1)`, `d mod (q−1)`, `q⁻¹ mod p` — accélèrent le déchiffrement (théorème des restes chinois, CRT) |

**Il ne faut JAMAIS utiliser RSA « brut » (textbook)** : il est déterministe et malléable. On utilise des **remplissages (paddings)** :

| Usage | Padding | Verdict |
|---|---|---|
| Chiffrement | **PKCS#1 v1.5** | ❌ legacy — oracle de **Bleichenbacher** (1998) [S1], **ROBOT** (2017) |
| Chiffrement | **OAEP** (avec SHA-256) | ✅ exigé pour les nouvelles applications [S9] |
| Signature | **PKCS#1 v1.5** | ⚠️ aucune attaque connue sur la méthode, gardé pour compatibilité [S9] ; non conforme avec un petit exposant et une vérification mal faite [S1] |
| Signature | **PSS** | ✅ exigé pour les nouvelles applications [S9] |

**Tailles de clé** :

| Taille | Sécurité | Statut |
|---|---|---|
| 512 / 768 | — | ❌ factorisées, RSA-768 compris [S10] |
| 1024 | ≈ 80 bits [S11] | ❌ interdit |
| **2048** | ≈ 112 bits | ⚠️ minimum du guide de l'ANSSI, jusqu'à fin **2030** [S1] ; sous le seuil de l'avis de décembre 2026 [S12] |
| **3072** | ≈ 128 bits | ✅ minimum de l'avis de l'ANSSI [S12] |
| 4096 | ≈ 152 bits [S13] | ✅ (coût de calcul élevé) |

> Pièges : exposant `e = 3` avec un mauvais padding (attaque de Coppersmith, fausse signature de Bleichenbacher, 2006 [S1]), génération de premiers faibles (**ROCA**, puces Infineon [S14]).

#### Les courbes elliptiques (ECC)

Mêmes principes (DH, signatures), mais sur le groupe des points d'une courbe elliptique → **clés beaucoup plus courtes** à sécurité égale (256 bits ECC ≈ 3072 bits RSA).

| Courbe | Usage | Remarques | Verdict |
|---|---|---|---|
| **X25519 / Curve25519** (RFC 7748) | Échange de clés | Conçue pour être difficile à mal implémenter (temps constant, pas de point invalide) | ✅ très répandue, sous le seuil de 384 bits [S15] |
| **Ed25519** (RFC 8032) | Signature (EdDSA) | **Déterministe** (pas de nonce aléatoire à rater), rapide [S16] | ✅ même remarque |
| **P-256 / secp256r1** (NIST) | ECDH, ECDSA | Omniprésente (TLS, cartes, FIDO2) ; implémentation plus délicate | ✅ sous le seuil de 384 bits |
| **P-384 / P-521** | ECDH, ECDSA | Au-dessus du seuil de l'ANSSI | ✅✅ |
| X448 / Ed448 | Échange / signature | Niveau ≈ 224 bits [S15] | ✅ |
| **Brainpool** (P256r1…) | ECDH, ECDSA | Citée par l'ANSSI en 256, 384 et 512 bits [S1] | ✅ à partir de 384 bits |
| secp256k1 | ECDSA | Bitcoin / Ethereum | ✅ (domaine crypto-monnaies) |
| Sous-groupe de moins de 250 bits, courbes « maison » | — | Hors du guide [S1] | ❌ |

#### Le chiffrement hybride — comment tout s'assemble

```mermaid
sequenceDiagram
    participant A as Alice
    participant B as Bob
    Note over A: Génère une clé de session aléatoire K (AES-256)
    A->>A: Chiffre les données avec AES-GCM(K)
    A->>A: Encapsule K avec la clé publique de Bob (RSA-OAEP / ECDH / ML-KEM)
    A->>B: [K encapsulée] + [données chiffrées + tag]
    B->>B: Décapsule K avec sa clé privée
    B->>B: Déchiffre et vérifie les données avec K
```

C'est le principe de **TLS, PGP, S/MIME, age, du chiffrement d'enveloppe dans le cloud (KMS)**, etc.

> **Lire la colonne « Verdict » avec l'avis de l'ANSSI** [S12] : depuis le 18 décembre 2026, elle recommande des courbes d'au moins **384 bits**. P-256, X25519, Ed25519 et brainpoolP256r1 restent solides techniquement et très répandus, mais sont sous ce seuil. Curve25519 n'est pas citée parmi les courbes conformes du guide PG-083, qui nomme FRP256v1, P-256, P-384, P-521 et les Brainpool [S1].

### Chiffrement symétrique de fichiers
```bash
# ✅ age (recommandé)
age-keygen -o cle.txt                            # paire X25519
age -r age1xxxxxxxx... -o secret.txt.age secret.txt
age -d -i cle.txt secret.txt.age > secret.txt
age -p -o secret.age secret.txt                  # avec phrase de passe (scrypt)

# ⚠️ openssl enc : PAS d'AEAD : ni GCM ni CCM, et la documentation dit que cela ne viendra pas
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -e -in message.txt -out message.enc
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -d -in message.enc -out message.txt
# Sans -pbkdf2, OpenSSL dérive la clé avec une seule itération de hachage (EVP_BytesToKey) → cassage du mot de passe très rapide.
# Le nombre d'itérations doit être identique au chiffrement et au déchiffrement.

gpg --symmetric --cipher-algo AES256 message.txt
```

### Chiffrement asymétrique « brut » d'un petit fichier (pédagogique)
```bash
# RSA ne chiffre directement que de petits messages (< taille de clé − padding) : en pratique on chiffre une clé AES
openssl pkeyutl -encrypt -pubin -inkey public-key.pem -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 \
  -in petit.txt -out petit.enc
openssl pkeyutl -decrypt -inkey private-key.pem -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 \
  -in petit.enc -out petit.txt
# Sans -pkeyopt, pkeyutl utilise PKCS#1 v1.5 (ancien)
```

## Risques et attaques
- **Clé perdue** : données irrécupérables ; **clé volée** : données lisibles.
- **Mode ou remplissage inadapté** qui affaiblit un algorithme sûr (avis).
- **Mot de passe faible** transformé en clé (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Clés symétriques d'au moins 128 bits (RègleTailleCléSym) | Essentiel | Recommandation | [S1] |
| 192 bits ou plus quand une sécurité post-quantique est visée | Renforcé | Recommandation | [S1] |
| Utiliser des bibliothèques et protocoles éprouvés, ne pas inventer d'algorithme | Essentiel | Avis | — |
| Gérer les clés : génération, stockage, sauvegarde, renouvellement, destruction | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`.

```bash
echo "message secret" > m.txt
openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -in m.txt -out c.bin -pass pass:exercice
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in c.bin -pass pass:exercice

openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out priv.pem
openssl pkey -in priv.pem -pubout -out pub.pem
openssl pkeyutl -encrypt -pubin -inkey pub.pem -pkeyopt rsa_padding_mode:oaep -in m.txt -out r.bin
openssl pkeyutl -decrypt -inkey priv.pem -pkeyopt rsa_padding_mode:oaep -in r.bin
```

1. Quelle clé peut-on publier ? Laquelle protéger ?
2. Ce mode CBC n'authentifie pas les données : modifiez un octet de `c.bin` et observez. Ne l'utilisez pas tel quel en production.

## Fiches liées
- [[Fonctions_de_hachage]]
- [[Signature_electronique]]
- [[Tailles_de_cles_et_algorithmes]]
- [[Modes_de_chiffrement_et_AEAD]]
- [[Echange_de_cles_et_confidentialite_persistante]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *FIPS 197 - Advanced Encryption Standard (AES)*, NIST, version FIPS 197-upd1, 2023-05-09 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197-upd1.pdf
- [S3] *RFC 8439 - ChaCha20 and Poly1305 for IETF Protocols*, IETF, version Informational, 2018-06 — https://www.rfc-editor.org/rfc/rfc8439.txt
- [S4] *XChaCha20-Poly1305 construction*, libsodium, version page consultée, 2026-12-26 — https://doc.libsodium.org/secret-key_cryptography/aead/chacha20-poly1305/xchacha20-poly1305_construction
- [S5] *EFF DES Cracker machine brings honesty to crypto debate*, EFF, version page consultée, 1998-07-17 — https://w2.eff.org/Privacy/Crypto/Crypto_misc/DESCracker/HTML/19980716_eff_descracker_pressrel.html
- [S6] *Sweet32: Birthday attacks on 64-bit block ciphers*, Inria, version page consultée, 2026-12-26 — https://sweet32.info/
- [S7] *SP 800-131A Rev. 2 - Transitioning the Use of Cryptographic Algorithms and Key Lengths*, NIST, version Rev. 2, 2019-03 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-131Ar2.pdf
- [S8] *RFC 7465 - Prohibiting RC4 Cipher Suites*, IETF, version Standards Track, 2015-02 — https://www.rfc-editor.org/rfc/rfc7465.txt
- [S9] *RFC 8017 - PKCS #1: RSA Cryptography Specifications Version 2.2*, IETF, version Informational, 2016-11 — https://www.rfc-editor.org/rfc/rfc8017.txt
- [S10] *Factorization of a 768-bit RSA modulus (ePrint 2010/006)*, Kleinjung et al., IACR, version résumé, 2010 — https://eprint.iacr.org/2010/006
- [S11] *SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management*, NIST, version Rev. 5, 2020-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
- [S12] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S13] *SP 800-56B Rev. 2 - Pair-Wise Key-Establishment Using Integer Factorization Cryptography*, NIST, version Rev. 2, 2019-03 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-56Br2.pdf
- [S14] *CVE-2017-15361 (ROCA), bibliothèque RSA d'Infineon*, CVE Program, version page consultée, 2017-10-16 — https://www.cve.org/CVERecord?id=CVE-2017-15361
- [S15] *RFC 7748 - Elliptic Curves for Security*, IETF, version Informational, 2016-01 — https://www.rfc-editor.org/rfc/rfc7748.txt
- [S16] *RFC 8032 - Edwards-Curve Digital Signature Algorithm (EdDSA)*, IETF, version Informational, 2017-01 — https://www.rfc-editor.org/rfc/rfc8032.txt
