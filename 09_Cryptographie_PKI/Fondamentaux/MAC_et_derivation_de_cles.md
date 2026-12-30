---
id: SAV-09-010
titre: Codes d'authentification (MAC) et dérivation de clés
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)"
    organisme: ANSSI
    version: "3.00"
    date: 2026-03-20
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
  - titre: "RFC 2104 - HMAC - Keyed-Hashing for Message Authentication"
    organisme: IETF
    version: "Informational"
    date: 1997-02
    url: https://www.rfc-editor.org/rfc/rfc2104.txt
  - titre: "RFC 5869 - HMAC-based Extract-and-Expand Key Derivation Function (HKDF)"
    organisme: IETF
    version: "Informational"
    date: 2010-05
    url: https://www.rfc-editor.org/rfc/rfc5869.txt
  - titre: "RFC 9106 - Argon2 Memory-Hard Function for Password Hashing and Proof-of-Work Applications"
    organisme: IETF
    version: "Informational"
    date: 2021-09
    url: https://www.rfc-editor.org/rfc/rfc9106.txt
  - titre: "Password Storage Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
  - titre: "SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management"
    organisme: NIST
    version: "Rev. 5"
    date: 2020-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
  - titre: "NIST Retires SHA-1 Cryptographic Algorithm"
    organisme: NIST
    version: "page consultée"
    date: 2022-12-15
    url: https://www.nist.gov/news-events/news/2022/12/nist-retires-sha-1-cryptographic-algorithm
  - titre: "SP 800-185 - SHA-3 Derived Functions (KMAC)"
    organisme: NIST
    version: "finale"
    date: 2016-12
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-185.pdf
  - titre: "SP 800-38B - The CMAC Mode for Authentication"
    organisme: NIST
    version: "finale"
    date: 2005-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-38B.pdf
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
  - titre: "Do not store LAN Manager hash value on next password change"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/network-security-do-not-store-lan-manager-hash-value-on-next-password-change
  - titre: "Passwords technical overview"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/security/kerberos/passwords-technical-overview
  - titre: "Example hashes"
    organisme: hashcat
    version: "page consultée"
    date: 2026-12-26
    url: https://hashcat.net/wiki/doku.php?id=example_hashes
  - titre: "crypt(5)"
    organisme: Debian (libxcrypt)
    version: "trixie"
    date: 2026-12-26
    url: https://manpages.debian.org/trixie/libcrypt-dev/crypt.5.en.html
  - titre: "NewInBullseye"
    organisme: Debian Wiki
    version: "page consultée"
    date: 2026-12-26
    url: https://wiki.debian.org/NewInBullseye
  - titre: "New attack on WPA/WPA2 using PMKID"
    organisme: hashcat
    version: "page consultée"
    date: 2018-08-04
    url: https://hashcat.net/forum/thread-7717.html
  - titre: "RFC 8018 - PKCS #5, Password-Based Cryptography Specification Version 2.1"
    organisme: IETF
    version: "Informational"
    date: 2017-01
    url: https://www.rfc-editor.org/rfc/rfc8018.txt
  - titre: "RFC 4231 - Identifiers and Test Vectors for HMAC-SHA-224, HMAC-SHA-256, HMAC-SHA-384, and HMAC-SHA-512"
    organisme: IETF
    version: "Standards Track"
    date: 2005-12
    url: https://www.rfc-editor.org/rfc/rfc4231.txt
  - titre: "RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3"
    organisme: IETF
    version: "Standards Track"
    date: 2018-08
    url: https://www.rfc-editor.org/rfc/rfc8446.txt
  - titre: "RFC 8439 - ChaCha20 and Poly1305 for IETF Protocols"
    organisme: IETF
    version: "Informational"
    date: 2018-06
    url: https://www.rfc-editor.org/rfc/rfc8439.txt
  - titre: "RFC 7914 - The scrypt Password-Based Key Derivation Function"
    organisme: IETF
    version: "Informational"
    date: 2016-08
    url: https://www.rfc-editor.org/rfc/rfc7914.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Codes d'authentification (MAC) et dérivation de clés

## L'essentiel en 3 lignes
- Un **MAC** est une empreinte calculée avec une clé secrète : il prouve qu'un message n'a pas changé et vient d'un détenteur de la clé.
- Une fonction de **dérivation** fabrique des clés à partir d'un secret : rapide si le secret est fort, volontairement **lente** si c'est un mot de passe.
- Un MAC n'apporte pas la non-répudiation : les deux parties ont la même clé.

## Fonctionnement
| Besoin | Outil |
|---|---|
| Authentifier un message avec une clé partagée | **HMAC** [S2] |
| Tirer plusieurs clés d'un secret fort (résultat d'un échange de clés) | **HKDF** [S3] |
| Stocker ou dériver à partir d'un mot de passe | **Argon2id** [S4], scrypt, bcrypt, PBKDF2 |

- **HMAC** combine la clé et le message en deux passes de hachage. L'ANSSI juge HMAC avec SHA-256 conforme à son référentiel [S1].
- **HKDF** n'est pas fait pour un mot de passe : il ne peut pas augmenter l'imprévisibilité d'un secret faible [S3].
- Un **sel** unique par mot de passe évite d'attaquer tous les comptes à la fois (avis ; voir [[Mots_de_passe_et_phrases_de_passe]]).

Réglages minimaux donnés par l'OWASP [S5] : Argon2id avec 19 Mio, 2 passes et 1 fil ; scrypt avec N = 2^17, r = 8, p = 1 ; bcrypt de coût 10 ou plus (mots de passe limités à 72 octets) ; PBKDF2-HMAC-SHA-256 avec 600 000 itérations. La RFC 9106 propose des réglages plus exigeants : 2 Gio en premier choix, 64 Mio et 3 passes si la mémoire est limitée [S4].

### L'intégrité et l'authenticité — MAC

Un **MAC** (Message Authentication Code) est un « hash avec clé » : seul celui qui connaît la clé peut produire ou vérifier le tag.

| MAC | Construction | Verdict |
|---|---|---|
| **HMAC-SHA256 / SHA-512** (RFC 2104) | `H((K⊕opad) ‖ H((K⊕ipad) ‖ m))` | ✅ universel, HMAC ne demande pas de résistance aux collisions [S1] ; éviter pourtant SHA-1, que le NIST retire d'ici fin 2030 [S7] |
| **KMAC** [S8] | Basé sur SHA-3 | ✅ |
| **Poly1305** | MAC à usage unique (clé dérivée par message) | ✅ dans ChaCha20-Poly1305 |
| **GMAC** | Partie authentification de GCM | ✅ |
| **CMAC / AES-CMAC** [S9] | Basé sur AES | ✅ embarqué, cartes à puce, automobile (AUTOSAR SecOC) |
| CBC-MAC brut | — | ❌ falsifiable avec des messages de longueur variable |

#### Ce que garantit un MAC, et ce qu'il ne garantit pas

**Définition** : une fonction `tag = MAC(K, m)`. Sans `K`, il doit être impossible de produire un tag valable pour **un message nouveau**, même après avoir vu les tags de nombreux messages choisis. On parle de résistance à la **falsification** (*forgery*).

| Question | Réponse |
|---|---|
| Pourquoi pas un simple hachage ? | Il n'a pas de clé : celui qui modifie le message recalcule l'empreinte |
| Le message est-il caché ? | Non, un MAC ne chiffre pas |
| Un ancien message peut-il être rejoué ? | **Oui** : son tag reste valable. Il faut ajouter un numéro ou une date **dans** le message |
| Un tiers peut-il savoir qui a écrit ? | Non : les deux détenteurs de la clé en sont capables |
| Quelle chance de deviner un tag ? | `1/2ᵗ` par essai pour un tag de `t` bits ; un tag de 128 bits ne se devine pas |

#### HMAC, pas à pas

**Problème résolu** : fabriquer un MAC avec une fonction de hachage, sans tomber dans l'extension de longueur de `H(K ‖ m)` ([[Fonctions_de_hachage]]).

```text
HMAC(K, m) = H( (K' ⊕ opad) ‖ H( (K' ⊕ ipad) ‖ m ) )
```

| Symbole | Signification (HMAC-SHA-256) |
|---|---|
| `H` | La fonction de hachage |
| `B` | Taille d'un bloc de `H` : 64 octets (128 pour SHA-512) |
| `K'` | La clé complétée par des zéros jusqu'à `B` octets ; une clé plus longue que `B` est d'abord hachée |
| `ipad` | L'octet `0x36` répété `B` fois (*inner pad*, interne) |
| `opad` | L'octet `0x5C` répété `B` fois (*outer pad*, externe) |
| `⊕`, `‖` | XOR bit à bit ; mise bout à bout |

```mermaid
flowchart LR
    K["Clé K'"] --> KI["K' ⊕ ipad"]
    KI --> H1["H<br/>passe interne"]
    M["Message"] --> H1
    H1 --> H2["H<br/>passe externe"]
    K --> KO["K' ⊕ opad"]
    KO --> H2
    H2 --> T["Tag"]
```

1. Compléter la clé à 64 octets.
2. **Passe interne** : hacher `K' ⊕ ipad` suivi du message.
3. **Passe externe** : hacher `K' ⊕ opad` suivi du résultat précédent.

**Pourquoi deux passes** [S2] : la passe externe cache l'état de la passe interne. L'attaquant voit le résultat d'un second hachage dont il ne connaît pas le début : il ne peut plus « continuer » le calcul. **Pourquoi deux constantes** : `ipad` et `opad` donnent deux clés différentes à partir d'une seule.

**Exemple vérifié** (cas 2 de la RFC 4231 [S18]) : clé `Jefe`, message `what do ya want for nothing?`

```text
passe interne : a2e485863d27f9d8…c629cad7
tag final     : 5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843
```

**Longueur de clé** : au moins la taille de l'empreinte, 32 octets pour SHA-256 ; en dessous, la RFC le déconseille fortement, au-dessus le gain est faible [S2]. **Troncature** : la RFC demande de garder au moins la moitié de l'empreinte, et jamais moins de 80 bits [S2].

#### Les autres MAC, définis

- **CMAC** : un CBC-MAC réparé. CBC-MAC chiffre les blocs en chaîne comme le mode CBC, avec un IV nul, et garde le dernier bloc. **Sa faille** : le tag `T` d'un message d'un bloc est l'état de la chaîne, donc le message de deux blocs `M ‖ (M ⊕ T)` a le **même** tag `T`, calculé sans la clé. **La réparation** : CMAC combine le dernier bloc avec une **sous-clé** `K₁` s'il est complet, `K₂` s'il a fallu le compléter ; les deux sont tirées du chiffrement d'un bloc nul [S9]. Intérêt : une puce qui a déjà AES n'a pas besoin de fonction de hachage.
- **GMAC** : AES-GCM utilisé **sans rien chiffrer**, tout le message étant placé dans les données associées. Il hérite de l'obligation de GCM : ne **jamais** répéter un nonce avec la même clé ([[Modes_de_chiffrement_et_AEAD]]).
- **Poly1305** : MAC **à usage unique**. La clé de 32 octets est coupée en `r` et `s`. Le message est lu comme les coefficients d'un polynôme, évalué en `r` modulo `2¹³⁰ − 5`, puis on ajoute `s` [S20]. Très rapide, mais deux messages sous la même clé permettent de retrouver `r` ; ChaCha20-Poly1305 crée donc une clé neuve à chaque message.
- **KMAC** : MAC construit sur SHA-3. L'éponge n'étant pas sensible à l'extension de longueur, il suffit d'absorber la clé **avant** le message, en une seule passe. Une chaîne de personnalisation `S` sépare les usages et la longueur demandée entre dans le calcul [S8].

#### Comparer un MAC en temps constant

```python
# ❌ Vulnérable aux attaques temporelles (s'arrête au premier octet différent)
if tag == expected: ...
# ✅
import hmac
if hmac.compare_digest(tag, expected): ...
```

#### L'attaque temporelle, expliquée

**Mécanisme** : une comparaison ordinaire s'arrête au **premier octet faux**. Un tag dont le premier octet est juste est refusé un peu plus tard qu'un tag entièrement faux.

| Méthode | Essais au pire pour un tag de 16 octets |
|---|---|
| Deviner le tag entier | 256¹⁶ = 2¹²⁸ |
| Deviner octet par octet, grâce au temps | 16 × 256 = **4 096**, multipliés par le nombre de mesures nécessaires |

**Réponse** : une comparaison **à temps constant** parcourt toujours tous les octets et accumule les différences ; sa durée ne dépend pas de l'endroit de l'erreur. En pratique, le bruit du réseau rend la mesure difficile, pas impossible.

### Dérivation de clés et stockage des mots de passe

#### Deux problèmes différents

| Besoin | Entrée | Outil |
|---|---|---|
| Dériver des clés depuis un **secret fort** (sortie de DH, clé maître) | Haute entropie | **HKDF** (RFC 5869), KDF SP 800-108 |
| Dériver une clé / stocker un **mot de passe humain** | Faible entropie | **Argon2id**, scrypt, bcrypt, PBKDF2 → volontairement **lents** |

**Haute ou basse entropie : pourquoi deux outils.** Une sortie de Diffie-Hellman contient assez d'imprévisibilité, mais mal répartie : ce n'est pas une suite de bits uniforme. Il faut la **mettre en forme**, sans la ralentir. Un mot de passe, lui, se devine : l'attaquant teste une liste. La mise en forme n'y change rien, il faut rendre **chaque test cher**.

#### HKDF — Extract-then-Expand

```text
PRK = HMAC(sel, secret_initial)                 # Extract : concentre l'entropie
OKM = HKDF-Expand(PRK, info="contexte", L)      # Expand : produit autant de clés que nécessaire
```

```mermaid
flowchart LR
    I["Secret initial<br/>(IKM)"] --> E["Extract<br/>HMAC"]
    S["Sel"] --> E
    E --> P["PRK"]
    P --> X1["Expand<br/>info = client"]
    P --> X2["Expand<br/>info = serveur"]
    X1 --> K1["Clé 1"]
    X2 --> K2["Clé 2"]
```

| Symbole | Signification [S3] |
|---|---|
| `IKM` | *Input keying material* : le secret de départ |
| `sel` | Valeur aléatoire **non secrète**, clé du premier HMAC ; à défaut, des zéros |
| `PRK` | *Pseudorandom key* : clé intermédiaire de la taille de l'empreinte |
| `info` | Texte public qui dit **à quoi** servira la clé |
| `L` | Longueur voulue, au plus 255 fois la taille de l'empreinte |
| `OKM` | *Output keying material* : la ou les clés produites |

**Extract** fait un seul HMAC, le sel jouant le rôle de la clé : `PRK = HMAC(sel, IKM)`. **Expand** enchaîne autant de HMAC que nécessaire, chacun avalant le précédent :

```text
T(1) = HMAC(PRK, info ‖ 0x01)
T(2) = HMAC(PRK, T(1) ‖ info ‖ 0x02)
T(3) = HMAC(PRK, T(2) ‖ info ‖ 0x03) …
OKM  = les L premiers octets de T(1) ‖ T(2) ‖ T(3) …
```

**Exemple vérifié** (cas 1 de la RFC 5869) : 42 octets demandés avec SHA-256. Un HMAC donne 32 octets, il en faut donc deux : `T(1)` en entier et les 10 premiers octets de `T(2)`.

Le paramètre `info` assure la **séparation des domaines** : une même clé maître produit des clés indépendantes pour « chiffrement client→serveur », « serveur→client », « MAC »… C'est le cœur de **TLS 1.3**, Signal, WireGuard.

Dans TLS 1.3, chaque `info` commence par `tls13 ` suivi d'une étiquette ; pour les secrets de session, il contient aussi l'empreinte des messages échangés [S19] : si un attaquant modifie un message de négociation, les deux côtés obtiennent des clés différentes et la connexion échoue.

> **Principe** : **une clé = un usage**. Ne jamais utiliser la même clé pour chiffrer et pour signer/MAC.

#### Hachage des mots de passe

Objectif : rendre chaque tentative de devinette **coûteuse** (temps CPU **et** mémoire, pour neutraliser GPU et ASIC).

| Algorithme | Minimums de l'OWASP [S5] | Verdict |
|---|---|---|
| **Argon2id** [S4] | m ≥ 19 Mio, t ≥ 2, p = 1 (ou m = 46 Mio, t = 1) | ✅✅ 1er choix |
| **scrypt** | N = 2¹⁷, r = 8, p = 1 | ✅ |
| **bcrypt** | coût ≥ 10 ; **72 octets au plus** | ⚠️ systèmes existants, selon l'OWASP |
| **PBKDF2-HMAC-SHA256** | ≥ 600 000 itérations | ⚠️ seulement si FIPS est imposé (pas « memory-hard ») |
| SHA-256 / SHA-512 simple, avec ou sans sel | — | ❌ beaucoup trop rapide |
| MD5 / SHA-1 simple | — | ❌❌ |

##### Les quatre fonctions, expliquées

**PBKDF2 : répéter.** Un HMAC est enchaîné `c` fois, avec le mot de passe comme clé, et tous les résultats sont combinés par XOR [S17].

```text
U₁ = HMAC(mdp, sel ‖ 1)     U₂ = HMAC(mdp, U₁)   …   U_c = HMAC(mdp, U_(c−1))
clé = U₁ ⊕ U₂ ⊕ … ⊕ U_c
```

Avec `c = 600 000`, chaque essai coûte 600 000 HMAC. **Limite** : le calcul tient dans quelques centaines d'octets, donc une carte graphique en mène des milliers à la fois.

**bcrypt : répéter avec un peu de mémoire.** Il répète la préparation de clé de Blowfish, rendue volontairement lente. Le **coût** est un exposant : 10 signifie 2¹⁰ = 1 024 répétitions, 11 en signifie le double. **Limite** : le mot de passe est limité à 72 octets dans la plupart des implémentations [S5], et la mémoire reste faible.

**« Memory-hard »** : se dit d'une fonction qui a **besoin** de beaucoup de mémoire, et devient beaucoup plus lente si on lui en donne moins. Le processeur de l'utilisateur dispose de cette mémoire. L'attaquant doit la fournir **pour chaque essai simultané** : avec 128 Mio par essai, une carte de 24 Gio ne peut en mener que 192 à la fois.

**scrypt : remplir puis relire au hasard.** Il écrit `N` blocs, puis les relit dans un ordre imprévisible. `N` règle le temps et la mémoire, `r` la taille des blocs, `p` le nombre de calculs indépendants [S21]. Mémoire ≈ `128 × N × r` octets ; avec `N = 2¹⁷` et `r = 8` : 134 217 728 octets, soit **128 Mio**.

**Argon2id : même idée, trois réglages séparés** [S4].

| Réglage | Signification | Effet |
|---|---|---|
| `m` | Mémoire, en kibioctets | Limite le nombre d'essais simultanés |
| `t` | Nombre de passes sur cette mémoire | Allonge le calcul sans changer la mémoire |
| `p` | Nombre de voies (*lanes*) calculables en parallèle | Permet d'utiliser plusieurs cœurs |

```mermaid
flowchart LR
    E["Mot de passe + sel<br/>+ réglages"] --> H["BLAKE2b"]
    H --> R["Remplir m Kio<br/>de mémoire"]
    R --> P["Relire et mélanger<br/>t passes"]
    P --> X["XOR des<br/>derniers blocs"]
    X --> T["Empreinte"]
```

Trois variantes : **Argon2d** choisit les blocs à relire selon les données (résiste mieux aux cartes graphiques, mais l'ordre des accès peut trahir le secret) ; **Argon2i** suit un ordre indépendant des données (protège contre cette fuite) ; **Argon2id** fait comme Argon2i pendant la première moitié de la première passe, puis comme Argon2d [S4].

**Lire une empreinte stockée** : `$argon2id$v=19$m=19456,t=2,p=1$<sel>$<empreinte>`. Les réglages sont **dans** la ligne : on peut donc les augmenter plus tard, et recalculer chaque empreinte à la prochaine connexion de l'utilisateur.

##### Sel et poivre

**Le sel** : aléatoire, unique par utilisateur, ≥ 128 bits (R28 [S10]), stocké en clair → empêche les **rainbow tables** et le cassage simultané de comptes au même mot de passe.
**Le poivre (pepper)** : secret global stocké **hors base** (HSM, variable d'environnement) → protège en cas de fuite de la base seule.

| | Sel | Poivre |
|---|---|---|
| Secret ? | Non | **Oui** |
| Combien ? | Un par mot de passe | Un pour toute l'application |
| Où ? | Dans la base, à côté de l'empreinte | Hors de la base |
| Contre quoi ? | Tables calculées d'avance, casse groupée | Vol de la base seule |

**Exemple** : Alice et Bob ont le même mot de passe. Sans sel, SHA-256 donne deux fois `6a5c6d59b57c5108…` : casser l'un, c'est casser l'autre, et l'égalité se voit. Avec un sel, on obtient `24a7a06f…` et `6737e379…` : il faut deux attaques séparées.

> **Limite du sel** : il ne ralentit pas l'attaque d'**un** compte précis, puisque l'attaquant le lit dans la base. C'est la lenteur de la fonction qui protège ce compte.

#### Les formats que l'on croise (pentest / audit)

| Système | Format | Algorithme | Statut |
|---|---|---|---|
| Windows | **LM hash** | DES, mot de passe en majuscules découpé en 2×7 caractères | ❌❌ non conservé par défaut [S11] |
| Windows | **NT hash** (NTLM) | MD4, **sans sel** [S12] | ❌ mais toujours omniprésent → *Pass-the-Hash* |
| Windows | **DCC2 / MSCache v2** | PBKDF2-HMAC-SHA1, 10 240 itérations [S13] | ⚠️ |
| Linux `/etc/shadow` | `$1$` | MD5-crypt | ❌ |
| Linux | `$5$` / `$6$` | SHA-256-crypt / SHA-512-crypt (5 000 tours par défaut : trop peu [S14]) | ⚠️ |
| Linux | `$y$` | **yescrypt** (par défaut depuis Debian 11 [S15]) | ✅ |
| Linux / web | `$2b$` / `$2y$` | bcrypt | ✅ |
| Web | `$argon2id$` | Argon2id | ✅✅ |
| Wi-Fi WPA2-PSK | PMK dérivée de la phrase de passe et du SSID | PBKDF2-HMAC-SHA1 | ⚠️ cassable hors ligne depuis la poignée de main ou le PMKID [S16] |

**Ce que veulent dire ces formats** :
- **LM hash** : le découpage en 2 × 7 caractères est sa faiblesse. On casse deux morceaux de 7 caractères séparément au lieu d'un mot de 14, et la mise en majuscules réduit encore le nombre de candidats.
- **NT hash** : un seul MD4, rapide et sans sel. De plus, le protocole NTLM utilise **l'empreinte elle-même** comme secret : la voler suffit pour s'authentifier, sans retrouver le mot de passe. C'est le *Pass-the-Hash*.
- **DCC2** (*Domain Cached Credentials*) : empreinte gardée par un poste Windows pour ouvrir une session quand le contrôleur de domaine est injoignable. Elle ne permet pas le *Pass-the-Hash*, il faut la casser.
- **`$id$sel$empreinte`** : dans `/etc/shadow`, le premier champ indique l'algorithme, donc la solidité, sans rien casser.
- **PMK du WPA2** : le « sel » est le **nom du réseau** (SSID). Deux réseaux au même nom et au même mot de passe ont la même PMK : un nom courant rend possibles les tables calculées d'avance.

## Risques et attaques
- **MAC maison** du type `SHA256(clé + message)` : exposé à l'extension de longueur (avis). Utilisez HMAC.
- **CBC-MAC** sur des messages de taille variable : des contrefaçons sont possibles [S1].
- **Comparaison naïve** : comparer octet par octet laisse fuir une information par le temps de réponse (avis). Utilisez une comparaison à temps constant.
- **Hachage simple d'un mot de passe** : trop rapide, donc facile à attaquer hors ligne.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser HMAC avec SHA-256 ou plus pour authentifier un message | Essentiel | Recommandation | [S1] |
| Stocker les mots de passe avec Argon2id, au minimum aux réglages de l'OWASP | Essentiel | Recommandation | [S5] |
| N'utiliser une clé que pour un seul usage | Essentiel | Recommandation | [S6] |
| Comparer les codes à temps constant | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `python3`.

```bash
python3 - <<'P'
import hmac, hashlib, os, time
cle, m = os.urandom(32), b"montant=100"
tag = hmac.new(cle, m, hashlib.sha256).digest()
for essai in (m, b"montant=900"):
    print(essai, hmac.compare_digest(tag, hmac.new(cle, essai, hashlib.sha256).digest()))
sel, mdp = os.urandom(16), b"phrase de passe de test"
def mesure(nom, f):
    d = time.perf_counter(); f(); print(f"{nom} : {(time.perf_counter()-d)*1000:.3f} ms")
mesure("SHA-256", lambda: hashlib.sha256(sel + mdp).digest())
mesure("PBKDF2, 600 000 tours", lambda: hashlib.pbkdf2_hmac("sha256", mdp, sel, 600_000))
mesure("scrypt, N = 2^17", lambda: hashlib.scrypt(mdp, salt=sel, n=2**17, r=8, p=1, maxmem=2**28))
P
```

1. Combien de fois scrypt est-il plus lent que SHA-256 sur votre machine ?
2. Pourquoi cette lenteur gêne-t-elle l'attaquant bien plus que l'utilisateur ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : reconstruire HMAC, HKDF et PBKDF2

```bash
python3 - <<'P'
import hashlib, hmac
H = lambda m: hashlib.sha256(m).digest()
def xor(a, b): return bytes(x ^ y for x, y in zip(a, b))

# HMAC-SHA-256 à la main (RFC 2104), contrôlé par le cas 2 de la RFC 4231
def hmac_main(cle, m, trace=False):
    B = 64
    if len(cle) > B: cle = H(cle)
    cle = cle.ljust(B, b"\0")
    interne = H(xor(cle, b"\x36" * B) + m)
    if trace: print("empreinte interne :", interne.hex())
    return H(xor(cle, b"\x5c" * B) + interne)
t = hmac_main(b"Jefe", b"what do ya want for nothing?", True)
print("HMAC              :", t.hex())
print("conforme RFC 4231 :", t.hex() == "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843")

# HKDF à la main (RFC 5869, cas 1)
def extract(sel, ikm): return hmac_main(sel or bytes(32), ikm)
def expand(prk, info, L):
    T, okm, i = b"", b"", 1
    while len(okm) < L:
        T = hmac_main(prk, T + info + bytes([i])); okm += T; i += 1
    return okm[:L]
prk = extract(bytes(range(13)), b"\x0b" * 22)
okm = expand(prk, bytes(range(0xf0, 0xfa)), 42)
print("PRK :", prk.hex()); print("OKM :", okm.hex())
print("conforme RFC 5869 :", okm.hex() == "3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865")
for info in (b"client vers serveur", b"serveur vers client"):
    print(info.decode(), ":", expand(prk, info, 16).hex())

# PBKDF2 à la main : c HMAC enchaînés, tous combinés par XOR
def pbkdf2(mdp, sel, c):
    u = r = hmac_main(mdp, sel + (1).to_bytes(4, "big"))
    for _ in range(c - 1): u = hmac_main(mdp, u); r = xor(r, u)
    return r
print("PBKDF2 conforme :", pbkdf2(b"secret", b"sel-unique", 1000) == hashlib.pbkdf2_hmac("sha256", b"secret", b"sel-unique", 1000))

# Le sel : deux comptes, même mot de passe
print("sans sel :", H(b"ete2026").hex()[:16], H(b"ete2026").hex()[:16])
print("avec sel :", pbkdf2(b"ete2026", b"sel-alice", 1000).hex()[:16], pbkdf2(b"ete2026", b"sel-bob", 1000).hex()[:16])
P
```

3. Pourquoi l'empreinte interne ne doit-elle jamais être publiée ?
4. Les deux clés « client » et « serveur » viennent du même `PRK` : qu'est-ce qui les distingue ?
5. Dans `pbkdf2`, quelle ligne coûte cher à l'attaquant ?

Script exécuté le 2026-12-30 avec Python 3 : résultats conformes aux vecteurs des RFC 4231 et 5869, et à `hashlib` pour PBKDF2.

## Fiches liées
- [[Fonctions_de_hachage]]
- [[Mots_de_passe_et_phrases_de_passe]]
- [[Modes_de_chiffrement_et_AEAD]]
- [[Authentification_des_API]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *RFC 2104 - HMAC: Keyed-Hashing for Message Authentication*, IETF, version Informational, 1997-02 — https://www.rfc-editor.org/rfc/rfc2104.txt
- [S3] *RFC 5869 - HMAC-based Extract-and-Expand Key Derivation Function (HKDF)*, IETF, version Informational, 2010-05 — https://www.rfc-editor.org/rfc/rfc5869.txt
- [S4] *RFC 9106 - Argon2 Memory-Hard Function for Password Hashing and Proof-of-Work Applications*, IETF, version Informational, 2021-09 — https://www.rfc-editor.org/rfc/rfc9106.txt
- [S5] *Password Storage Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- [S6] *SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management*, NIST, version Rev. 5, 2020-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
- [S7] *NIST Retires SHA-1 Cryptographic Algorithm*, NIST, version page consultée, 2022-12-15 — https://www.nist.gov/news-events/news/2022/12/nist-retires-sha-1-cryptographic-algorithm
- [S8] *SP 800-185 - SHA-3 Derived Functions (KMAC)*, NIST, version finale, 2016-12 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-185.pdf
- [S9] *SP 800-38B - The CMAC Mode for Authentication*, NIST, version finale, 2005-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-38B.pdf
- [S10] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
- [S11] *Do not store LAN Manager hash value on next password change*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/network-security-do-not-store-lan-manager-hash-value-on-next-password-change
- [S12] *Passwords technical overview*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/security/kerberos/passwords-technical-overview
- [S13] *Example hashes*, hashcat, version page consultée, 2026-12-26 — https://hashcat.net/wiki/doku.php?id=example_hashes
- [S14] *crypt(5)*, Debian (libxcrypt), version trixie, 2026-12-26 — https://manpages.debian.org/trixie/libcrypt-dev/crypt.5.en.html
- [S15] *NewInBullseye*, Debian Wiki, version page consultée, 2026-12-26 — https://wiki.debian.org/NewInBullseye
- [S16] *New attack on WPA/WPA2 using PMKID*, hashcat, version page consultée, 2018-08-04 — https://hashcat.net/forum/thread-7717.html
- [S17] *RFC 8018 - PKCS #5, Password-Based Cryptography Specification Version 2.1*, IETF, version Informational, 2017-01 — https://www.rfc-editor.org/rfc/rfc8018.txt
- [S18] *RFC 4231 - Identifiers and Test Vectors for HMAC-SHA-224, HMAC-SHA-256, HMAC-SHA-384, and HMAC-SHA-512*, IETF, version Standards Track, 2005-12 — https://www.rfc-editor.org/rfc/rfc4231.txt
- [S19] *RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3*, IETF, version Standards Track, 2018-08 — https://www.rfc-editor.org/rfc/rfc8446.txt
- [S20] *RFC 8439 - ChaCha20 and Poly1305 for IETF Protocols*, IETF, version Informational, 2018-06 — https://www.rfc-editor.org/rfc/rfc8439.txt
- [S21] *RFC 7914 - The scrypt Password-Based Key Derivation Function*, IETF, version Informational, 2016-08 — https://www.rfc-editor.org/rfc/rfc7914.txt
