---
id: SAV-09-001
titre: Chiffrement symétrique et asymétrique
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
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
  - titre: "Sweet32 - Birthday attacks on 64-bit block ciphers"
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
  - titre: "RFC 8017 - PKCS #1 - RSA Cryptography Specifications Version 2.2"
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
  - titre: "RFC 6090 - Fundamental Elliptic Curve Cryptography Algorithms"
    organisme: IETF
    version: "Informational"
    date: 2011-02
    url: https://www.rfc-editor.org/rfc/rfc6090.txt
  - titre: "FIPS 203 - Module-Lattice-Based Key-Encapsulation Mechanism Standard"
    organisme: NIST
    version: "FIPS 203"
    date: 2024-08-13
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf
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
    A["Clair"] --> E["Chiffrer"]
    E --> B["Chiffré"]
    B --> D["Déchiffrer"]
    D --> C["Clair"]
    K(("Clé K")) --> E
    K --> D
```

**Problème fondamental** : comment partager la clé K de façon sûre ? → résolu par l'asymétrique.

**Pourquoi c'est vraiment un problème** : chaque paire de personnes a besoin de sa propre clé. Pour `n` personnes, il en faut `n × (n − 1) / 2` : 10 personnes demandent 45 clés, 100 en demandent **4 950**, toutes à remettre par un canal déjà sûr. Avec l'asymétrique, 100 personnes publient 100 clés publiques.

#### Chiffrement par blocs vs par flot

| | Par blocs (block cipher) | Par flot (stream cipher) |
|---|---|---|
| Principe | Transforme un bloc de taille fixe (64 ou 128 bits) | Génère une suite pseudo-aléatoire (keystream) XORée avec le clair |
| Exemples modernes | **AES** | **ChaCha20** |
| Exemples legacy | DES, 3DES, Blowfish, IDEA, RC2 | **RC4**, A5/1 |
| Remarque | A besoin d'un **mode d'opération** ([[Modes_de_chiffrement_et_AEAD]]) | Ne **jamais** réutiliser (clé, nonce) |

**Chiffrement par blocs, défini.** C'est une **permutation** choisie par la clé : à chaque bloc de 128 bits correspond un seul autre bloc, et réciproquement. La clé sélectionne une permutation parmi un nombre immense ; sans elle, la permutation doit ressembler à un tirage au hasard. Un tel mécanisme ne traite qu'**un** bloc : pour un message, il faut un **mode**.

**Chiffrement par flot, défini.** Le générateur étire la clé et le nonce en une longue suite d'octets, le **flot** (*keystream*), et le chiffrement est un simple XOR :

```text
C = M ⊕ flot(K, nonce)          M = C ⊕ flot(K, nonce)
```

Chiffrer et déchiffrer sont la même opération, car `x ⊕ x = 0`. **Pourquoi ne jamais réutiliser (clé, nonce)** : le flot serait identique, et `C₁ ⊕ C₂ = M₁ ⊕ M₂`. Le flot disparaît ; il suffit alors de deviner des morceaux d'un message pour lire l'autre.

#### Les algorithmes

##### AES (Advanced Encryption Standard) — FIPS 197, 2001
- Issu du concours NIST, algorithme **Rijndael** (Daemen & Rijmen).
- **Bloc 128 bits**, clés **128 / 192 / 256 bits** → **10 / 12 / 14 tours** [S2].
- Accélération matérielle quasi universelle (AES-NI sur x86, extensions ARMv8).
- Aucune attaque pratique connue sur l'algorithme complet. Les failles réelles viennent des **implémentations** (canaux auxiliaires, tables T non constantes) et des **modes** mal utilisés.
- **Recommandation** : l'ANSSI admet AES-128, et conseille **192 bits ou plus** quand on vise la résistance quantique [S1] ; en pratique, AES-256 ([[Cryptographie_post_quantique]]).

###### Ce qui se passe dans AES, pas à pas

**Deux idées de construction** :
- **Confusion** : rendre compliqué le lien entre la clé et le chiffré, avec une opération **non linéaire** (la table S).
- **Diffusion** : faire dépendre chaque bit de sortie de **tous** les bits d'entrée, avec des déplacements et des mélanges.

**L'état** : les 16 octets du bloc sont rangés dans un carré de 4 × 4, **colonne par colonne**. Chaque tour lui applique quatre opérations [S2].

```mermaid
flowchart LR
    K0["Bloc clair<br/>⊕ clé 0"] --> SB["SubBytes"]
    SB --> SR["ShiftRows"]
    SR --> MC["MixColumns"]
    MC --> AK["⊕ clé de tour"]
    AK -->|tours suivants| SB
    AK -->|dernier tour| C["Bloc chiffré"]
```

| Opération | Ce qu'elle fait | Rôle |
|---|---|---|
| **SubBytes** | Remplace chaque octet par un autre à l'aide de la **S-box**, une table de 256 valeurs | Confusion : la seule étape non linéaire |
| **ShiftRows** | Décale la ligne 0 de 0 case, la ligne 1 de 1, la ligne 2 de 2, la ligne 3 de 3 | Diffusion entre les colonnes |
| **MixColumns** | Mélange les 4 octets de chaque colonne par une multiplication de matrice | Diffusion dans la colonne |
| **AddRoundKey** | XOR avec la **clé de tour** | Seule étape où la clé intervient |

- Une première clé est ajoutée **avant** le premier tour ; le **dernier** tour n'a pas de MixColumns [S2].
- **Extension de clé (*key schedule*)** : la clé de 128 bits est étirée en 11 clés de tour de 128 bits (une au départ, puis une par tour), chacune calculée à partir de la précédente.
- **La S-box n'est pas arbitraire** : chaque octet est remplacé par son **inverse** dans un corps de 256 éléments, noté GF(2⁸), puis transformé par une formule fixe. Sans cette étape, AES serait un système d'équations linéaires, résoluble en un instant.
- **Déchiffrer**, c'est appliquer les opérations inverses, dans l'ordre inverse.

**Exemple : le premier tour**, avec l'exemple de l'annexe B de FIPS 197 (clé `2b7e1516…09cf4f3c`, clair `3243f6a8…e0370734`) :

```text
clair ⊕ clé 0  193de3be a0f4e22b 9ac68d2a e9f84808
SubBytes       d42711ae e0bf98f1 b8b45de5 1e415230     0x19 est devenu 0xd4
ShiftRows      d4bf5d30 e0b452ae b84111f1 1e2798e5     les octets ont changé de colonne
MixColumns     046681e5 e0cb199a 48f8d37a 2806264c     chaque colonne est mélangée
AddRoundKey    a49c7ff2 689f352b 6b5bea43 026a5049
… après 10 tours : 3925841d 02dc09fb dc118597 196a0b32
```

**La diffusion, mesurée** : on change **un seul bit** du clair et on compte les bits différents après chaque tour.

| Départ | Tour 1 | Tour 2 | Tour 3 | Tour 10 |
|---|---|---|---|---|
| 1 | 19 | 70 | 62 | 68 |

Dès le deuxième tour, environ la moitié des 128 bits ont changé. Les tours suivants servent à empêcher les attaques qui suivent la trace de ces différences.

> **128 ou 256 bits ?** AES-256 garde le **même bloc** de 128 bits : seuls la clé et le nombre de tours changent. Les limites liées à la taille du bloc sont donc identiques.

##### ChaCha20 — D. J. Bernstein, RFC 8439
- Chiffrement par flot (ARX : additions, rotations, XOR), **clé 256 bits**, nonce 96 bits [S3] ou 192 bits (**XChaCha20**, [S4]).
- Très rapide **en logiciel**, naturellement en temps constant → idéal sur ARM, mobiles, microcontrôleurs **sans AES matériel**.
- Utilisé avec **Poly1305** → **ChaCha20-Poly1305** (TLS 1.3, SSH, WireGuard).

###### Ce qui se passe dans ChaCha20

**L'état** contient 16 mots de 32 bits [S3] :

```text
constante  constante  constante  constante
clé        clé        clé        clé
clé        clé        clé        clé
compteur   nonce      nonce      nonce
```

1. L'état est mélangé par **20 tours**, alternant colonnes et diagonales. Chaque tour applique quatre **quarts de tour** à 4 mots `a, b, c, d` :

```text
a = a + b ;  d = (d ⊕ a) tourné de 16 bits
c = c + d ;  b = (b ⊕ c) tourné de 12 bits
a = a + b ;  d = (d ⊕ a) tourné de 8 bits
c = c + d ;  b = (b ⊕ c) tourné de 7 bits
```

2. L'état **de départ** est ajouté au résultat. Sans cela, on pourrait dérouler les tours à l'envers et retrouver la clé.
3. On obtient 64 octets de flot. Le compteur augmente de 1 pour les 64 suivants.

**ARX** résume ces trois opérations : addition (*Add*), rotation (*Rotate*), XOR. L'addition apporte la non-linéarité, rôle tenu par la S-box dans AES. **Intérêt** : aucune **table** n'est lue. La durée ne dépend donc pas des données, et un voisin de cache ne peut rien observer.

**Limite** : le compteur tient sur 32 bits, soit 2³² blocs de 64 octets = **256 Gio** par couple (clé, nonce) [S3].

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

#### L'idée centrale : la fonction à sens unique avec trappe

- **Fonction à sens unique** : facile à calculer, infaisable à inverser. Multiplier deux nombres premiers est immédiat ; retrouver ces nombres à partir du produit est infaisable s'ils sont assez grands.
- **Trappe** : information secrète qui rend l'inversion facile. Pour RSA, c'est la connaissance de `p` et `q`.

La **clé publique** décrit la fonction, la **clé privée** est la trappe. Tout le monde peut fermer le cadenas ; seul celui qui a la clé l'ouvre.

> **Limite** : personne n'a **démontré** que ces problèmes sont difficiles ; on constate qu'aucune méthode rapide n'est connue. Un progrès mathématique, ou un ordinateur quantique, peut faire tomber toute une famille d'un coup.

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

##### Les notions derrière l'exemple

- **`a mod n`** : le reste de la division de `a` par `n`. `61 777 mod 30 888 = 1`. Calculer « modulo `n` », c'est tourner sur un cadran de `n` cases.
- **`φ(N)`, indicatrice d'Euler** : combien de nombres entre 1 et `N` n'ont aucun facteur commun avec `N`. Pour `N = p × q`, c'est `(p − 1)(q − 1)`. La calculer demande de connaître `p` et `q` : c'est la trappe.
- **Théorème d'Euler** : si `m` n'a pas de facteur commun avec `N`, alors `m^φ(N) ≡ 1 (mod N)`. Les puissances tournent en rond ; élever à `e × d = 1 + k × φ(N)` ramène donc au point de départ.
- **Inverse modulaire** : `d = e⁻¹ mod φ(N)` est le nombre tel que `e × d` donne 1. On le trouve par l'algorithme d'Euclide étendu :

```text
30 888 = 189 × 163 + 81        163 = 2 × 81 + 1
1 = 163 − 2 × 81 = 163 − 2 × (30 888 − 189 × 163) = 379 × 163 − 2 × 30 888
donc d = 379
```

- **Exponentiation rapide** : `13¹⁶³` se calcule en une dizaine de multiplications, en élevant au carré à chaque étape, sans jamais manipuler de nombre plus grand que `N²`.
- **Pourquoi `e = 65537`** : ce nombre premier vaut `2¹⁶ + 1`. Il n'a que deux bits à 1, donc chiffrer et vérifier sont rapides, tout en évitant les attaques des très petits exposants.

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

**Déterministe**, défini : le même message donne toujours le même chiffré. Avec la clé de l'exemple, 13 donne toujours 16 341. Un attaquant qui hésite entre `OUI` et `NON` chiffre les deux lui-même, avec la clé **publique**, et compare.

**Malléable**, défini : on peut transformer un chiffré en un autre dont le clair est lié au premier, **sans rien déchiffrer**. En RSA brut :

```text
c × 2ᵉ mod N  =  (2m)ᵉ mod N
```

L'attaquant multiplie le chiffré de 13 par `2ᵉ` ; Bob déchiffre et trouve **26**. Un virement vient de doubler.

**Trop court**, enfin : si `mᵉ` est plus petit que `N`, le modulo ne sert à rien. Avec `e = 3` et un message court, une simple racine cubique rend le clair.

| Usage | Padding | Verdict |
|---|---|---|
| Chiffrement | **PKCS#1 v1.5** | ❌ legacy — oracle de **Bleichenbacher** (1998) [S1], **ROBOT** (2017) |
| Chiffrement | **OAEP** (avec SHA-256) | ✅ exigé pour les nouvelles applications [S9] |
| Signature | **PKCS#1 v1.5** | ⚠️ aucune attaque connue sur la méthode, gardé pour compatibilité [S9] ; non conforme avec un petit exposant et une vérification mal faite [S1] |
| Signature | **PSS** | ✅ exigé pour les nouvelles applications [S9] |

###### Les remplissages, définis

Un remplissage transforme un message court en un nombre de la **taille du module**, structuré et, pour le chiffrement, **aléatoire**.

**PKCS#1 v1.5 (chiffrement)** [S9] : `00 ‖ 02 ‖ octets aléatoires non nuls (8 au moins) ‖ 00 ‖ message`. **Sa faiblesse** : si le serveur dit, par une erreur ou un délai, que le début n'est pas `00 02`, il devient un **oracle**. Grâce à la malléabilité, l'attaquant envoie des milliers de variantes du chiffré, et chaque réponse réduit l'intervalle où se trouve le message : c'est l'attaque de Bleichenbacher.

**OAEP** (*Optimal Asymmetric Encryption Padding*) [S9] : tout est mélangé avec une graine aléatoire.

```mermaid
flowchart LR
    DB["Bloc DB<br/>empreinte + message"] --> X1(("⊕"))
    G["Graine<br/>aléatoire"] -->|MGF| X1
    X1 --> D2["DB masqué"]
    D2 -->|MGF| X2(("⊕"))
    G --> X2
    X2 --> G2["Graine<br/>masquée"]
    D2 --> R["RSA"]
    G2 --> R
```

- **MGF** (*Mask Generation Function*) : fonction de hachage étirée à la longueur voulue.
- La graine masque le message, puis le message masqué masque la graine. Il faut **tout** retrouver sans erreur pour lire quoi que ce soit ; un chiffré modifié est refusé.
- **Taille maximale du message** [S9] : `k − 2h − 2` octets, avec `k` la taille du module et `h` celle de l'empreinte. En RSA 3072 et SHA-256 : `384 − 64 − 2 =` **318 octets**. Assez pour une clé AES, pas pour un fichier.

**PSS** (*Probabilistic Signature Scheme*) : le même principe pour signer. L'empreinte du message est combinée à un **sel** aléatoire : deux signatures du même message sont différentes, et toutes deux valables ([[Signature_electronique]]).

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

##### Une courbe elliptique, comment ça marche

**Définition** : l'ensemble des points `(x, y)` qui vérifient une équation comme `y² = x³ + a × x + b`, les calculs étant faits **modulo un grand nombre premier** `p`, plus un point spécial `O`, le **point à l'infini**, qui joue le rôle du zéro [S17]. Modulo `p`, ce n'est plus une belle courbe, mais un nuage de points.

**Addition de points** : on sait combiner deux points `P` et `Q` pour en obtenir un troisième, sur la courbe.

| Cas | Pente `s` (modulo `p`) | Résultat |
|---|---|---|
| `P ≠ Q` | `s = (y₂ − y₁) / (x₂ − x₁)` | `x₃ = s² − x₁ − x₂` et `y₃ = s × (x₁ − x₃) − y₁` |
| `P = Q` (doublement) | `s = (3 × x₁² + a) / (2 × y₁)` | Mêmes formules, avec `x₂ = x₁` |

« Diviser » veut dire multiplier par l'inverse modulaire.

**Multiplication scalaire** : `k × G = G + G + … + G`, `k` fois. `G` est le **point de base**, public. On ne fait pas `k` additions : on **double** et on additionne selon les bits de `k`. Pour `13 = 8 + 4 + 1`, on calcule `2G`, `4G`, `8G`, puis `8G + 4G + G`. Pour un `k` de 256 bits, quelques centaines d'opérations suffisent.

**Le problème difficile** : connaissant `G` et `Q = k × G`, retrouver `k`. C'est le **logarithme discret sur courbe elliptique**. La clé privée est le nombre `k`, la clé publique le point `Q`.

##### Exemple jouet, à refaire à la main

Courbe `y² = x³ + 2x + 2` modulo 17, `G = (5, 1)`. Vérification : `1² = 1` et `125 + 10 + 2 = 137 = 8 × 17 + 1`. ✅

Calcul de `2G` :

```text
s = (3 × 25 + 2) / (2 × 1) = 77 / 2 = 9 × 9 = 81 = 13   (mod 17 : 77 = 9, et l'inverse de 2 est 9)
x = 13² − 5 − 5 = 159 = 6
y = 13 × (5 − 6) − 1 = −14 = 3          donc 2G = (6, 3)
```

Les multiples de `G` sont `(5,1) (6,3) (10,6) (3,1) (9,16) (16,13) (0,6)…` : aucun ordre visible. Au bout de 19 additions, on retombe sur `O` : l'**ordre** de `G` est 19.

| | Alice | Bob |
|---|---|---|
| Clé privée | `a = 3` | `b = 7` |
| Clé publique | `3G = (10, 6)` | `7G = (0, 6)` |
| Secret commun | `3 × (0, 6) = (6, 3)` | `7 × (10, 6) = (6, 3)` |

Les deux trouvent le même point, car `3 × 7 × G = 7 × 3 × G`. C'est **ECDH** ([[Echange_de_cles_et_confidentialite_persistante]]).

**Pourquoi des clés plus courtes qu'en RSA** : sur une bonne courbe, la meilleure attaque connue demande environ `√ordre` opérations, soit 2¹²⁸ pour 256 bits [S11]. Pour la factorisation, il existe des méthodes bien plus rapides, qu'il faut compenser par la taille.

**Point invalide**, défini : si un programme accepte un point qui **n'est pas** sur la courbe, le calcul se fait sur une autre courbe, faible, et livre des morceaux de la clé privée. Il faut donc vérifier l'équation avant tout calcul.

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

#### Chiffrer une clé ou l'encapsuler : le KEM

**Définition** : un **KEM** (*Key-Encapsulation Mechanism*) établit une clé secrète partagée sur un canal public à l'aide de trois algorithmes [S18].

| Algorithme | Entrée | Sortie |
|---|---|---|
| `KeyGen` | — | Clé publique, clé privée |
| `Encaps` | Clé publique de Bob | Un secret `K` **et** un chiffré `c` |
| `Decaps` | Clé privée de Bob, `c` | Le même secret `K` |

**Différence avec RSA-OAEP** : Alice ne **choisit** pas la clé, le mécanisme la tire et la livre avec son emballage. Il n'y a donc aucun message court à remplir ni à deviner. ML-KEM fonctionne ainsi ([[Cryptographie_post_quantique]]).

> **Ce que l'hybride ne donne pas** : l'authenticité de l'**expéditeur**. Tout le monde possède la clé publique de Bob, donc n'importe qui peut lui envoyer un message bien chiffré, y compris avec AES-GCM. Pour savoir qui écrit, il faut **signer**.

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

### Exercice 2 : ouvrir AES, ChaCha20, RSA et une courbe

Le script écrit AES-128 à partir de la norme, puis vérifie les exemples de la fiche. Il est lent et non protégé contre les fuites temporelles : il sert à comprendre, **jamais** à protéger des données.

```bash
python3 - <<'P'
# --- AES-128 complet, écrit d'après FIPS 197 (pédagogique : jamais en production) ---
def x2(b): return ((b << 1) ^ (0x1b if b & 0x80 else 0)) & 0xff
def mul(a, b):
    r = 0
    while b:
        if b & 1: r ^= a
        a, b = x2(a), b >> 1
    return r
def sbox(b):
    i = next((y for y in range(256) if mul(b, y) == 1), 0)      # inverse dans GF(2^8)
    r = 0x63
    for k in range(5): r ^= ((i << k) | (i >> (8 - k))) & 0xff
    return r
S = [sbox(b) for b in range(256)]
xor = lambda a, b: bytes(p ^ q for p, q in zip(a, b))
def cles(k):
    w, c = [k[i:i+4] for i in range(0, 16, 4)], 1
    for i in range(4, 44):
        t = w[-1]
        if i % 4 == 0:
            t = bytes(S[b] for b in t[1:] + t[:1]); t = bytes([t[0] ^ c]) + t[1:]; c = x2(c)
        w.append(xor(w[i-4], t))
    return [b"".join(w[i:i+4]) for i in range(0, 44, 4)]
def sub(e): return bytes(S[b] for b in e)
def shift(e): return bytes(e[(i + 4 * (i % 4)) % 16] for i in range(16))
def mix(e):
    r = b""
    for c in range(0, 16, 4):
        a = e[c:c+4]
        r += bytes(x2(a[i]) ^ x2(a[(i+1)%4]) ^ a[(i+1)%4] ^ a[(i+2)%4] ^ a[(i+3)%4] for i in range(4))
    return r
def aes(k, m, trace=False):
    rk = cles(k); e = xor(m, rk[0]); etats = [e]
    for t in range(1, 11):
        a = sub(e); b = shift(a); c = mix(b) if t < 10 else b; e = xor(c, rk[t]); etats.append(e)
        if trace and t == 1:
            for n, v in (("SubBytes", a), ("ShiftRows", b), ("MixColumns", c), ("AddRoundKey", e)): print(f"  {n:12}{v.hex()}")
    return etats
k = bytes.fromhex("2b7e151628aed2a6abf7158809cf4f3c"); m = bytes.fromhex("3243f6a8885a308d313198a2e0370734")
print("tour 1 :"); fin = aes(k, m, True)[-1]
print("chiffré :", fin.hex(), fin.hex() == "3925841d02dc09fbdc118597196a0b32")
m2 = bytes([m[0] ^ 1]) + m[1:]
bits = [sum(bin(p ^ q).count("1") for p, q in zip(a, b)) for a, b in zip(aes(k, m), aes(k, m2))]
print("bits différents après chaque tour :", bits)

# --- Quart de tour de ChaCha20 (vecteur de la RFC 8439, section 2.1.1) ---
M = 0xffffffff
rot = lambda v, n: ((v << n) | (v >> (32 - n))) & M
def quart(a, b, c, d):
    a = (a+b) & M; d = rot(d^a, 16); c = (c+d) & M; b = rot(b^c, 12)
    a = (a+b) & M; d = rot(d^a, 8);  c = (c+d) & M; b = rot(b^c, 7)
    return a, b, c, d
print("ChaCha :", [f"{v:08x}" for v in quart(0x11111111, 0x01020304, 0x9b8d6f43, 0x01234567)])

# --- RSA jouet : retrouver d, puis montrer que RSA brut est déterministe et malléable ---
p, q, e = 157, 199, 163; N, phi = p*q, (p-1)*(q-1); d = pow(e, -1, phi)
c = pow(13, e, N)
print("d =", d, "| chiffré de 13 :", c, "| encore :", pow(13, e, N))
print("chiffré multiplié par 2^e, puis déchiffré :", pow(c * pow(2, e, N) % N, d, N))
print("signature de 13 :", pow(13, d, N), "-> vérification :", pow(pow(13, d, N), e, N))

# --- Courbe jouet y² = x³ + 2x + 2 modulo 17, point de base G = (5, 1) ---
P17, A = 17, 2
def add(P, Q):
    if P is None: return Q
    if Q is None: return P
    if P[0] == Q[0] and (P[1] + Q[1]) % P17 == 0: return None
    s = ((3*P[0]**2 + A) * pow(2*P[1], -1, P17) if P == Q else (Q[1]-P[1]) * pow(Q[0]-P[0], -1, P17)) % P17
    x = (s*s - P[0] - Q[0]) % P17
    return x, (s * (P[0] - x) - P[1]) % P17
def fois(n, P):
    R = None
    while n:
        if n & 1: R = add(R, P)
        P, n = add(P, P), n >> 1
    return R
G = (5, 1)
print("multiples de G :", [fois(i, G) for i in range(1, 20)])
a, b = 3, 7; PA, PB = fois(a, G), fois(b, G)
print("Alice publie", PA, "| Bob publie", PB, "| secrets :", fois(a, PB), fois(b, PA))
P
```

3. Combien de tours faut-il pour qu'un bit changé touche environ la moitié du bloc ?
4. Le chiffré RSA de 13 a été transformé sans la clé privée : quelle propriété manque à RSA brut, et quel remplissage la corrige ?
5. Dans la liste des multiples de `G`, cherchez la clé privée associée à `(13, 7)`. Pourquoi cette recherche est-elle impossible sur P-384 ?

Script exécuté le 2026-12-30 avec Python 3 : conforme à l'exemple de FIPS 197 (annexe B) et au vecteur de la RFC 8439 (section 2.1.1).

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
- [S17] *RFC 6090 - Fundamental Elliptic Curve Cryptography Algorithms*, IETF, version Informational, 2011-02 — https://www.rfc-editor.org/rfc/rfc6090.txt
- [S18] *FIPS 203 - Module-Lattice-Based Key-Encapsulation Mechanism Standard*, NIST, version FIPS 203, 2024-08-13 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf
