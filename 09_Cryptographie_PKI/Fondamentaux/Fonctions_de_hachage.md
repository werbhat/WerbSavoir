---
id: SAV-09-002
titre: Fonctions de hachage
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
  - titre: "FIPS 180-4 - Secure Hash Standard"
    organisme: NIST
    version: "FIPS 180-4"
    date: 2015-08
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
  - titre: "RFC 6151 - Updated Security Considerations for MD5 and HMAC-MD5"
    organisme: IETF
    version: "Informational"
    date: 2011-03
    url: https://www.rfc-editor.org/rfc/rfc6151.txt
  - titre: "MD5 considered harmful today"
    organisme: Sotirov, Stevens et al.
    version: "page consultée"
    date: 2008-12-30
    url: https://www.win.tue.nl/hashclash/rogue-ca/
  - titre: "Counter-cryptanalysis (ePrint 2013/358)"
    organisme: Marc Stevens, IACR
    version: "résumé"
    date: 2013-06
    url: https://eprint.iacr.org/2013/358
  - titre: "SHA-1 is a Shambles"
    organisme: Leurent et Peyrin
    version: "page consultée"
    date: 2026-12-26
    url: https://sha-mbles.github.io/
  - titre: "NIST Retires SHA-1 Cryptographic Algorithm"
    organisme: NIST
    version: "page consultée"
    date: 2022-12-15
    url: https://www.nist.gov/news-events/news/2022/12/nist-retires-sha-1-cryptographic-algorithm
  - titre: "FIPS 202 - SHA-3 Standard"
    organisme: NIST
    version: "FIPS 202"
    date: 2015-08
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.202.pdf
  - titre: "RFC 7693 - The BLAKE2 Cryptographic Hash and MAC"
    organisme: IETF
    version: "Informational"
    date: 2015-11
    url: https://www.rfc-editor.org/rfc/rfc7693.txt
  - titre: "BLAKE3"
    organisme: BLAKE3 team
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/BLAKE3-team/BLAKE3/master/README.md
  - titre: "RFC 6962 - Certificate Transparency"
    organisme: IETF
    version: "Experimental"
    date: 2013-06
    url: https://www.rfc-editor.org/rfc/rfc6962.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Fonctions de hachage

## L'essentiel en 3 lignes
- Elles produisent une **empreinte** de taille fixe à partir de données quelconques.
- La moindre modification change l'empreinte.
- Un hachage **n'est pas** un chiffrement : on ne « déchiffre » pas une empreinte.

## Fonctionnement
Propriétés attendues : difficile de retrouver une donnée à partir de son empreinte et de trouver deux données de même empreinte. L'ANSSI exige des empreintes d'au moins 256 bits, et recommande au moins 384 bits pour une sécurité post-quantique [S1]. La famille SHA-2 est normalisée par le NIST [S2].

Pour les **mots de passe**, on n'utilise pas un hachage rapide mais une fonction lente avec sel [S3].

### Les fonctions de hachage

Une **fonction de hachage cryptographique** transforme une entrée de taille quelconque en une **empreinte (digest)** de taille fixe.

#### Propriétés requises

1. **Résistance à la préimage** : à partir de `h`, impossible de trouver `m` tel que `H(m) = h`.
2. **Résistance à la seconde préimage** : à partir de `m₁`, impossible de trouver `m₂ ≠ m₁` avec le même hash.
3. **Résistance aux collisions** : impossible de trouver **n'importe quelle** paire `m₁ ≠ m₂` de même hash. Par le paradoxe des anniversaires, un hash de *n* bits offre au mieux **n/2 bits** de résistance aux collisions.

> ⚠️ Un hachage **n'est pas** un chiffrement : il n'y a **pas de clé** et c'est **irréversible**. « Déchiffrer un MD5 » = deviner l'entrée (dictionnaire, rainbow tables).

#### Les trois résistances, expliquées

| Propriété | L'attaquant a | Il cherche | Coût par force brute (empreinte de n bits) | Usage qui s'effondre si elle manque |
|---|---|---|---|---|
| **Préimage** | une empreinte `h` | un `m` quelconque avec `H(m) = h` | ≈ 2ⁿ | Mots de passe, engagement |
| **Seconde préimage** | un message `m₁` **imposé** | un autre `m₂` de même empreinte | ≈ 2ⁿ | Vérification d'un fichier déjà publié |
| **Collision** | rien | **deux** messages de son choix | ≈ 2^(n/2) | Signatures et certificats |

Les coûts sont ceux d'une fonction qui se comporterait comme un tirage au hasard : au mieux `n/2` bits contre les collisions et `n` bits contre les préimages [S9].

**Pourquoi la collision est plus facile** : en seconde préimage, un des messages est imposé. En collision, l'attaquant choisit **les deux**, et chaque nouvel essai est comparé à tous les précédents : c'est le paradoxe des anniversaires ([[Principes_fondamentaux_de_la_cryptographie]]).

**Exemple : pourquoi une collision casse une signature.** On signe l'empreinte, pas le document.
1. L'attaquant fabrique deux contrats de même empreinte : l'un à 100 €, l'autre à 100 000 €.
2. La victime signe le premier.
3. La signature est aussi valable pour le second, puisque l'empreinte est la même.

C'est le principe de la fausse autorité de certification de 2008 avec MD5 [S5]. À l'inverse, une collision ne permet **pas** de fabriquer un faux pour un fichier déjà publié : il faudrait une seconde préimage.

> **Irréversible ne veut pas dire introuvable.** Une fonction de hachage jette de l'information : un fichier de 1 Go et un mot de 3 lettres donnent la même taille d'empreinte. On ne peut donc pas « remonter » le calcul. Mais si l'entrée est **devinable** (mot de passe, numéro de téléphone), on calcule l'empreinte de chaque candidat et on compare.

#### L'effet avalanche

**Définition** : changer un seul bit de l'entrée change en moyenne **la moitié** des bits de l'empreinte, sans motif visible. **Exemple** : entre `abc` et `abd`, 122 bits sur 256 diffèrent en SHA-256. Deux empreintes proches ne signifient donc rien : on ne peut pas mesurer si l'on « approche » de la bonne entrée.

#### Comment SHA-256 calcule une empreinte

**Problème résolu** : une fonction ne sait mélanger qu'une quantité **fixe** de données. Comment traiter un message de longueur quelconque ? La construction **Merkle–Damgård** découpe le message en blocs et enchaîne une **fonction de compression**.

```mermaid
flowchart LR
    I["H₀<br/>constante"] --> C1["Compression"]
    B1["Bloc 1"] --> C1
    C1 -->|H₁| C2["Compression"]
    B2["Bloc 2"] --> C2
    C2 -->|H₂| C3["Compression"]
    B3["Dernier bloc<br/>+ bourrage"] --> C3
    C3 --> E["Empreinte H₃"]
```

```text
Hᵢ = compression(Hᵢ₋₁, Mᵢ)          empreinte = H_N
```

| Symbole | Signification |
|---|---|
| `Mᵢ` | Bloc numéro `i` du message complété : 512 bits, soit 64 octets |
| `Hᵢ` | État interne après le bloc `i` : 8 mots de 32 bits, soit 256 bits |
| `H₀` | Valeur de départ **publique**, fixée par la norme |
| `N` | Nombre de blocs |

**Étape 1 : le bourrage.** On ajoute un bit `1`, puis des zéros, puis la longueur du message sur 64 bits, pour tomber sur un multiple de 512 bits [S2]. Pour `abc` (24 bits), il faut 423 zéros :

```text
61 62 63 | 80 | 00 00 … 00 | 00 00 00 00 00 00 00 18
 a  b  c   bit 1   zéros       longueur : 0x18 = 24 bits
```

La longueur empêche deux messages différents de donner le même texte complété.

**Étape 2 : l'extension.** Les 16 premiers mots sont ceux du bloc ; les 48 suivants, jusqu'à `W₆₃`, sont calculés chacun à partir de quatre mots précédents [S2]. Chaque bit du bloc influence ainsi de nombreux tours.

**Étape 3 : les 64 tours.** Huit variables `a … h` partent de l'état précédent. À chaque tour, on calcule `T₁` et `T₂` avec des rotations, des choix bit à bit, une constante `Kₜ` et le mot `Wₜ`, puis on décale les variables : `a` reçoit `T₁ + T₂` et `e` reçoit `d + T₁`. Les additions se font modulo 2³² [S2].

**Étape 4 : l'addition finale.** On ajoute l'ancien état au résultat : `Hᵢ = Hᵢ₋₁ + (a … h)`. Sans cette addition, on pourrait dérouler les tours à l'envers ; elle rend la compression à sens unique.

**D'où viennent les constantes ?** `H₀` vaut les 32 premiers bits de la partie fractionnaire des racines carrées des 8 premiers nombres premiers [S2] ; les `Kₜ` viennent des racines cubiques des 64 premiers [S2]. Un choix aussi banal montre qu'elles ne cachent rien : on parle de *nothing up my sleeve numbers*.

#### Comment SHA-3 calcule une empreinte : l'éponge

**Idée** : un grand état de `b` bits, dont une partie seulement est exposée [S9].

```mermaid
flowchart LR
    M["Blocs du<br/>message"] --> X["Absorption<br/>XOR dans r bits"]
    X --> F["Permutation f<br/>sur tout l'état"]
    F -->|bloc suivant| X
    F -->|message fini| P["Pressage<br/>lire r bits"]
    P --> Z["Empreinte"]
```

| Symbole | Signification | SHA3-256 |
|---|---|---|
| `b` | Largeur de l'état, `b = r + c` | 1 600 bits |
| `r` (*rate*, débit) | Partie qui reçoit le message et donne la sortie | 1 088 bits |
| `c` (*capacity*, capacité) | Partie **jamais** montrée ni touchée directement | 512 bits |

1. **Absorption** : chaque bloc de `r` bits est combiné par XOR au début de l'état, puis la permutation `f` mélange les 1 600 bits.
2. **Pressage** : on lit `r` bits de l'état ; s'il en faut plus, on applique `f` et on relit.

Le pressage peut continuer aussi longtemps que voulu : c'est ainsi qu'on obtient une **XOF** (*extendable-output function*), une fonction dont on choisit la longueur de sortie. Une XOF ne crée pas de sécurité : demander 1 000 bits à SHAKE128 laisse la résistance à 128 bits au plus [S9].

#### Les familles

| Algorithme | Taille | Statut | Remarques |
|---|---|---|---|
| **MD4** | 128 | ❌ cassé | Encore utilisé dans le **hash NT** de Windows : `NT = MD4(UTF-16LE(mot de passe))`. |
| **MD5** | 128 | ❌ cassé [S4] | Fausse autorité de certification fabriquée en 2008 [S5] ; collision employée par **Flame**, découvert en 2012 [S6]. Acceptable uniquement en **somme de contrôle non sécuritaire**. |
| **SHA-1** | 160 | ❌ cassé | **SHAttered** (2017, première collision) ; **« SHA-1 is a Shambles »** (2020, collision à préfixe choisi ≈ 45 000 dollars [S7]). Non conforme pour l'ANSSI [S1] ; le NIST en prévoit le retrait au plus tard fin 2030 [S8]. |
| **SHA-224/256** (SHA-2) | 224/256 | ✅ (224 : sous le minimum de l'ANSSI) | Le standard de fait. **Sensible à l'extension de longueur**. |
| **SHA-384/512** (SHA-2) | 384/512 | ✅ | Souvent plus rapide que SHA-256 sur processeur 64 bits **sans** instructions SHA. SHA-384 (tronqué) **n'est pas** vulnérable à l'extension de longueur. |
| **SHA-512/256** | 256 | ✅ | Version tronquée de SHA-512, sans extension de longueur. |
| **SHA-3** (Keccak [S9]) | 224–512 | ✅ | Construction « éponge », totalement différente de SHA-2 (diversité de conception). Pas d'extension de longueur. |
| **SHAKE128/256** | variable (XOF) | ✅ | Sortie de longueur arbitraire ; utilisé par ML-KEM / ML-DSA. |
| **BLAKE2b/2s** | ≤ 512 / ≤ 256 | ✅ | Très rapide, mode à clé intégré, équivalent à un MAC [S10] ; utilisé par WireGuard (BLAKE2s). |
| **BLAKE3** | 256 (XOF) | ✅ | Très rapide, parallélisable, sans extension de longueur [S11] ; non normalisé par le NIST. |
| RIPEMD-160 | 160 | ❌ | Empreinte trop courte : sous le minimum de 256 bits de l'ANSSI [S1]. |

#### L'attaque par extension de longueur

Avec MD5, SHA-1 et SHA-256 (construction **Merkle–Damgård**), connaître `H(secret ‖ message)` et la **longueur** du secret permet de calculer `H(secret ‖ message ‖ padding ‖ ajout)` **sans connaître le secret**.

➡️ **Ne jamais** construire un MAC sous la forme `SHA256(clé ‖ message)`. Utiliser **HMAC** ([[MAC_et_derivation_de_cles]]).

**Pourquoi c'est possible** : en SHA-256, l'empreinte **est** l'état interne `H_N` complet. Celui qui la connaît peut le recharger dans l'algorithme et **continuer** le calcul avec des blocs supplémentaires, comme si l'on reprenait une lecture à la page où le marque-page est resté.

```mermaid
flowchart LR
    S["secret ‖ message<br/>‖ bourrage"] -->|calcul du serveur| E["Empreinte<br/>= état interne"]
    E -->|repris par<br/>l'attaquant| C["Compression"]
    A["Ajout"] --> C
    C --> N["Empreinte valable<br/>du message allongé"]
```

**Légende** : ✅ non, ou sans danger · ❌ oui, point faible

| Fonction | Ce que montre l'empreinte | Extension possible ? |
|---|---|---|
| SHA-256, SHA-512 | Tout l'état (256 sur 256, 512 sur 512) | ❌ Oui |
| SHA-384, SHA-512/256 | Une partie de l'état (384 ou 256 sur 512) | ✅ Non : il manque 128 ou 256 bits |
| SHA-3 | Une partie de l'état ; la capacité reste cachée | ✅ Non, la résistance est voulue par conception [S9] |
| HMAC-SHA-256 | Le résultat d'un **second** hachage avec clé | ✅ Non |

> **Pentest** : API qui signe les paramètres avec `md5(secret + params)`.

#### Usages typiques

- Vérifier l'intégrité d'un fichier téléchargé (contre la corruption — **contre un attaquant, seule une signature protège**).
- Briques internes des signatures, MAC, KDF, PRNG.
- Engagement (commitment), arbres de Merkle (Git, blockchain, Certificate Transparency).
- ⚠️ **Pas** pour stocker des mots de passe (trop rapide) → [[MAC_et_derivation_de_cles]].

#### Ces usages, expliqués

- **Engagement (*commitment*)** : s'engager sur une valeur sans la montrer. Alice publie `H(aléa ‖ choix)`, puis révèle plus tard `aléa` et `choix`. Personne n'a pu lire son choix avant (préimage), et elle n'a pas pu en changer (collision). L'aléa est indispensable : sans lui, `H("pile")` se devine en deux essais.
- **Arbre de Merkle** : une seule empreinte, la **racine**, représente des millions d'éléments.

```mermaid
flowchart LR
    A["Bloc A"] --> HA["H(A)"]
    B["Bloc B"] --> HB["H(B)"]
    C["Bloc C"] --> HC["H(C)"]
    D["Bloc D"] --> HD["H(D)"]
    HA --> AB["H(H(A) ‖ H(B))"]
    HB --> AB
    HC --> CD["H(H(C) ‖ H(D))"]
    HD --> CD
    AB --> R["Racine"]
    CD --> R
```

Pour prouver que `C` est dans l'arbre, il suffit de fournir `H(D)` et l'empreinte de la branche `AB`, puis de recalculer la racine. Pour un million d'éléments, la preuve tient en 20 empreintes (`log₂(1 000 000) ≈ 19,9`). *Certificate Transparency* ajoute un octet `0x00` devant une feuille et `0x01` devant un nœud [S12] : sans cette distinction, un nœud pourrait être présenté comme une feuille.

- **Rainbow table** : table calculée d'avance qui relie des empreintes à des mots de passe, en échangeant de la mémoire contre du temps. Un **sel** la rend inutile : il en faudrait une par sel.

## Risques et attaques
- **Fonctions affaiblies** (MD5, SHA-1) encore rencontrées (avis).
- **Empreinte publiée au même endroit que le fichier** : l'attaquant remplace les deux (avis).
- **Mots de passe hachés sans sel** [S3].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Empreintes d'au moins 256 bits (RègleHachage) | Essentiel | Recommandation | [S1] |
| Éviter les fonctions pour lesquelles une attaque partielle est connue | Essentiel | Recommandation | [S1] |
| 384 bits ou plus quand une sécurité post-quantique est visée | Renforcé | Recommandation | [S1] |
| Mots de passe : sel et fonction dédiée (R28, R29) | Essentiel | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `coreutils`.

```bash
printf 'abc' | sha256sum
printf 'abd' | sha256sum
```

1. Combien de caractères changent entre les deux empreintes ?
2. Comment vérifier un fichier téléchargé, et d'où doit venir l'empreinte de référence ?

### Exercice 2 : reconstruire SHA-256

Le script recalcule les constantes, le bourrage et les 64 tours, puis compare avec la bibliothèque standard. Tout se passe en mémoire, sur des données inventées.

```bash
python3 - <<'P'
import hashlib
from math import isqrt
M = 0xffffffff
premiers = [n for n in range(2, 312) if all(n % d for d in range(2, isqrt(n) + 1))]
def racine_cubique(n):
    r = round(n ** (1/3))
    while r**3 > n: r -= 1
    while (r+1)**3 <= n: r += 1
    return r
H0 = [isqrt(p << 64) & M for p in premiers[:8]]             # parties fractionnaires des racines carrées
K = [racine_cubique(p << 96) & M for p in premiers]          # et des racines cubiques
rot = lambda x, n: ((x >> n) | (x << (32 - n))) & M

def bourrage(longueur):                                      # longueur en octets
    return b"\x80" + bytes((55 - longueur) % 64) + (8 * longueur).to_bytes(8, "big")

def compression(h, bloc):
    w = [int.from_bytes(bloc[i:i+4], "big") for i in range(0, 64, 4)]
    for t in range(16, 64):
        s0 = rot(w[t-15], 7) ^ rot(w[t-15], 18) ^ (w[t-15] >> 3)
        s1 = rot(w[t-2], 17) ^ rot(w[t-2], 19) ^ (w[t-2] >> 10)
        w.append((w[t-16] + s0 + w[t-7] + s1) & M)
    a, b, c, d, e, f, g, i = h
    for t in range(64):
        t1 = (i + (rot(e,6) ^ rot(e,11) ^ rot(e,25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) & M
        t2 = ((rot(a,2) ^ rot(a,13) ^ rot(a,22)) + ((a & b) ^ (a & c) ^ (b & c))) & M
        a, b, c, d, e, f, g, i = (t1 + t2) & M, a, b, c, (d + t1) & M, e, f, g
    return [(x + y) & M for x, y in zip(h, (a, b, c, d, e, f, g, i))]

def sha256(m):
    m += bourrage(len(m)); h = H0
    for i in range(0, len(m), 64): h = compression(h, m[i:i+64])
    return b"".join(x.to_bytes(4, "big") for x in h)

print("bloc de « abc » :", (b"abc" + bourrage(3)).hex())
print("empreinte       :", sha256(b"abc").hex())
print("identique à hashlib :", all(sha256(b"x" * n) == hashlib.sha256(b"x" * n).digest() for n in range(200)))

ent = lambda b: int.from_bytes(b, "big")
print("bits changés entre abc et abd :", bin(ent(sha256(b"abc")) ^ ent(sha256(b"abd"))).count("1"), "sur 256")

# L'empreinte EST l'état interne : on peut reprendre le calcul sans connaître le début
debut = b"debut inconnu"
etat = [ent(sha256(debut)[i:i+4]) for i in range(0, 32, 4)]
colle = bourrage(len(debut)); fin = b"suite"
total = len(debut) + len(colle) + len(fin)
repris = compression(etat, fin + bourrage(total))
print("calcul repris depuis l'empreinte :", b"".join(x.to_bytes(4, "big") for x in repris) == hashlib.sha256(debut + colle + fin).digest())

# Arbre de Merkle de quatre blocs : changer un bloc change la racine
def racine(blocs):
    n = [hashlib.sha256(b"\0" + b).digest() for b in blocs]
    while len(n) > 1: n = [hashlib.sha256(b"\1" + n[i] + n[i+1]).digest() for i in range(0, len(n), 2)]
    return n[0].hex()[:16]
print("racines :", racine([b"A", b"B", b"C", b"D"]), racine([b"A", b"B", b"X", b"D"]))
P
```

3. Dans le bloc de `abc`, repérez le bit `1`, les zéros et la longueur.
4. L'avant-dernière ligne vaut `True` : qu'a-t-on utilisé du début du message, à part son empreinte et sa longueur ? Pourquoi HMAC bloque-t-il ce calcul ?
5. Un seul des quatre blocs change : que devient la racine ?

Script exécuté le 2026-12-30 avec Python 3 : résultats identiques à `hashlib` pour 200 longueurs de message.

## Fiches liées
- [[Signature_electronique]]
- [[Mots_de_passe_et_phrases_de_passe]]
- [[Preservation_des_preuves]]
- [[MAC_et_derivation_de_cles]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *FIPS 180-4 - Secure Hash Standard*, NIST, version FIPS 180-4, 2015-08 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf
- [S3] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
- [S4] *RFC 6151 - Updated Security Considerations for MD5 and HMAC-MD5*, IETF, version Informational, 2011-03 — https://www.rfc-editor.org/rfc/rfc6151.txt
- [S5] *MD5 considered harmful today*, Sotirov, Stevens et al., version page consultée, 2008-12-30 — https://www.win.tue.nl/hashclash/rogue-ca/
- [S6] *Counter-cryptanalysis (ePrint 2013/358)*, Marc Stevens, IACR, version résumé, 2013-06 — https://eprint.iacr.org/2013/358
- [S7] *SHA-1 is a Shambles*, Leurent et Peyrin, version page consultée, 2026-12-26 — https://sha-mbles.github.io/
- [S8] *NIST Retires SHA-1 Cryptographic Algorithm*, NIST, version page consultée, 2022-12-15 — https://www.nist.gov/news-events/news/2022/12/nist-retires-sha-1-cryptographic-algorithm
- [S9] *FIPS 202 - SHA-3 Standard*, NIST, version FIPS 202, 2015-08 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.202.pdf
- [S10] *RFC 7693 - The BLAKE2 Cryptographic Hash and MAC*, IETF, version Informational, 2015-11 — https://www.rfc-editor.org/rfc/rfc7693.txt
- [S11] *BLAKE3*, BLAKE3 team, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/BLAKE3-team/BLAKE3/master/README.md
- [S12] *RFC 6962 - Certificate Transparency*, IETF, version Experimental, 2013-06 — https://www.rfc-editor.org/rfc/rfc6962.txt
