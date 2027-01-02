---
id: SAV-09-008
titre: Génération d'aléa cryptographique
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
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
  - titre: "SP 800-90A Rev. 1 - Random Number Generation Using Deterministic Random Bit Generators"
    organisme: NIST
    version: "Rev. 1"
    date: 2015-06
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-90Ar1.pdf
  - titre: "RFC 4086 - Randomness Requirements for Security"
    organisme: IETF
    version: "Best Current Practice"
    date: 2005-06
    url: https://www.rfc-editor.org/rfc/rfc4086.txt
  - titre: "random - Generate pseudo-random numbers"
    organisme: Python Software Foundation
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.python.org/3/library/random.html
  - titre: "secrets - Generate secure random numbers"
    organisme: Python Software Foundation
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.python.org/3/library/secrets.html
  - titre: "random(4)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man4/random.4.html
  - titre: "Widespread Weak Keys in Network Devices"
    organisme: factorable.net
    version: "page consultée"
    date: 2026-12-26
    url: https://factorable.net/
  - titre: "DSA-1571-1 - openssl, predictable random number generator"
    organisme: Debian
    version: "DSA-1571-1"
    date: 2008-05-13
    url: https://www.debian.org/security/2008/dsa-1571
  - titre: "SP 800-90B - Recommendation for the Entropy Sources Used for Random Bit Generation"
    organisme: NIST
    version: "finale"
    date: 2018-01
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-90B.pdf
  - titre: "random(7)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-30
    url: https://man7.org/linux/man-pages/man7/random.7.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Génération d'aléa cryptographique

## L'essentiel en 3 lignes
- Clés, **IV** (vecteur d'initialisation, valeur aléatoire et non secrète utilisée comme point de départ d'un chiffrement), sels et jetons dépendent tous de **nombres imprévisibles**.
- Un générateur « statistique » (`random` en Python, `Math.random()`) est **prévisible** : il ne sert jamais à la sécurité.
- Utilisez toujours le générateur **cryptographique du système** : `secrets` en Python, `getrandom()` sous Linux.

## Fonctionnement
- Un générateur d'aléa combine en général plusieurs **sources d'aléa** et un **retraitement** cryptographique qui produit la sortie [S1].
- Le retraitement est un algorithme **déterministe** : si sa graine est connue ou devinable, toute la suite l'est aussi [S2].
- Avoir l'air aléatoire ne suffit pas : ce qui compte est l'**imprévisibilité** pour l'attaquant [S3].

| Besoin | À utiliser | À éviter |
|---|---|---|
| Jeton, clé en Python | `secrets.token_bytes(32)` | `random.getrandbits()` |
| Clé en ligne de commande | `openssl rand`, `openssl genpkey` | `$RANDOM`, date, identifiant de processus |
| Page web | `crypto.getRandomValues()` | `Math.random()` |

*Ce tableau est un avis pratique.*

### Les définitions à connaître

- **Aléa cryptographique** : valeur que l'attaquant ne peut pas prévoir mieux qu'au hasard, même s'il connaît l'algorithme, l'heure et toutes les valeurs précédentes.
- **Bit** ici : un tirage à pile ou face équilibré. 128 bits d'aléa = 128 tirages indépendants = 2¹²⁸ résultats aussi probables les uns que les autres.
- **Source d'aléa (source d'entropie)** : phénomène **physique** difficile à prévoir : bruit électronique, instants exacts des interruptions du matériel.
- **Graine (*seed*)** : valeur secrète qui initialise un générateur.
- **Générateur déterministe (PRNG)** : calcul qui étire une graine en longue suite. **Même graine, même suite.**
- **CSPRNG ou DRBG** : générateur déterministe pour lequel il est impossible de prédire la suite, ou de retrouver le passé, à partir de ce qu'il a déjà produit.

#### Comment les pièces s'assemblent

```mermaid
flowchart LR
    S1["Interruptions"] --> M["Réserve<br/>d'entropie"]
    S2["Bruit matériel<br/>RDSEED, TPM"] --> M
    M -->|graine| D["DRBG<br/>calcul déterministe"]
    D --> O["Clés, nonces,<br/>sels, jetons"]
    M -.->|réensemencement| D
```

**Pourquoi deux étages ?** La source physique est lente et souvent biaisée ; le DRBG est rapide et sa sortie est uniforme, mais il n'invente rien : il ne contient jamais plus d'imprévisibilité que sa graine. **Pourquoi plusieurs sources ?** Si l'une tombe en panne ou est contrôlée par l'attaquant, les autres suffisent.

#### L'entropie, et comment la mesurer

**Définition** : quantité d'imprévisibilité, en bits. Il en existe deux mesures.

```text
Shannon      : H    = − Σ pᵢ × log₂(pᵢ)       la surprise moyenne
min-entropie : Hmin = − log₂( max pᵢ )         la chance du meilleur pari
```

`pᵢ` est la probabilité de la valeur `i`. La **min-entropie** ne regarde que la valeur **la plus probable**, car c'est elle que l'attaquant essaiera en premier. C'est la mesure retenue par le NIST ; avec une min-entropie de `H` bits, aucune valeur n'a une probabilité supérieure à `2⁻ᴴ` [S9].

| Source d'un octet | Shannon | Min-entropie |
|---|---|---|
| 256 valeurs équiprobables | 8,00 bits | 8,00 bits |
| Une même valeur une fois sur deux, le reste au hasard | 5,00 bits | **1,00 bit** |

La seconde source paraît correcte en moyenne, mais l'attaquant gagne une fois sur deux au premier essai.

**Exemples d'entropie réelle** :

| Valeur | Possibilités | Entropie au plus |
|---|---|---|
| Code à 4 chiffres | 10 000 | 13,3 bits |
| Heure à la seconde dans une journée | 86 400 | 16,4 bits |
| Identifiant de processus sur 15 bits | 32 768 | 15 bits |
| `secrets.token_bytes(16)` | 2¹²⁸ | 128 bits |

> **Erreur courante** : hacher une valeur faible pour la rendre « aléatoire ». `SHA-256(heure)` fait 256 bits de **longueur**, mais garde 16,4 bits d'**entropie** : l'attaquant hache les 86 400 heures possibles.

### L'aléa — la fondation invisible

Toutes les clés, IV, nonces, sels et nonces de signature dépendent de **nombres aléatoires**. Un mauvais aléa casse **n'importe quel** algorithme, même parfait.

#### Types de générateurs

| Type | Exemple | Usage crypto ? |
|---|---|---|
| PRNG statistique | `rand()`, `Math.random()`, `random` (Python), Mersenne Twister | ❌ **Jamais** — prédictible [S4] |
| **CSPRNG** (cryptographiquement sûr) | `/dev/urandom`, `getrandom()`, `BCryptGenRandom`, `secrets` (Python), `crypto.getRandomValues` | ✅ |
| TRNG (source physique) | bruit thermique, RDRAND/RDSEED, TPM | ✅ comme **source d'entropie** pour le CSPRNG |

#### Pourquoi un générateur statistique est prévisible

Un **générateur linéaire congruentiel** calcule chaque valeur à partir de la précédente :

```text
x(n+1) = ( a × x(n) + c ) mod m
```

`a`, `c` et `m` sont des constantes, `x(n)` l'état. **La sortie est l'état** : une seule valeur observée suffit pour calculer toutes les suivantes, et si `a` et `c` sont inconnus mais `m` connu, trois sorties suffisent en général pour les retrouver. L'exercice le montre. Le Mersenne Twister de Python est bien meilleur en statistique, mais son état (624 mots de 32 bits) se reconstitue aussi à partir de ses sorties. La documentation de Python le déclare totalement inadapté à la cryptographie [S4].

**La distribution n'est pas l'imprévisibilité** : ces générateurs passent les tests d'équilibre. Ils conviennent à une simulation ou à un jeu, pas à une clé.

#### Comment fonctionne un DRBG : l'exemple de HMAC_DRBG

**État interne** : une clé `K` et une valeur `V`, toutes deux secrètes [S2].

1. **Initialisation** : `K` et `V` partent de constantes, puis la graine y est mélangée par HMAC.
2. **Production** : `V = HMAC(K, V)`, on sort `V`, et l'on recommence tant qu'il faut des octets.
3. **Mise à jour**, après chaque demande : `K` et `V` sont remplacés par de nouvelles valeurs calculées avec HMAC.
4. **Réensemencement**, de temps en temps : de l'entropie neuve est mélangée à l'état.

```mermaid
flowchart LR
    G["Graine"] --> E["État secret<br/>K et V"]
    E --> P["V = HMAC(K, V)"]
    P --> S["Sortie"]
    P --> U["Mise à jour<br/>de K et V"]
    U --> E
    N["Entropie neuve"] -.-> U
```

Deux garanties distinctes [S2] :

| Garantie | Scénario : l'attaquant lit la mémoire à l'instant T | Obtenue par |
|---|---|---|
| **Résistance au retour en arrière** (*backtracking resistance*) | Il ne peut pas retrouver les sorties **d'avant** T | L'étape 3 : HMAC ne s'inverse pas |
| **Résistance à la prédiction** (*prediction resistance*) | Il ne peut pas prévoir les sorties **d'après** T | L'étape 4 : seule une entropie neuve peut « guérir » l'état |

#### Bonnes pratiques

- Python : `secrets.token_bytes(32)` et non `random.getrandbits()` [S5].
- Linux : `/dev/urandom` ou `getrandom()` : `/dev/random` est une interface héritée, qui ne bloque plus depuis Linux 5.6 sauf au tout début du démarrage [S6]. À ce moment-là, préférer `getrandom()`.
- **Systèmes embarqués / OT** : au démarrage, l'entropie est faible (pas de disque, pas d'utilisateur) → risque de clés identiques sur des milliers d'équipements. Une étude de 2012 (« Mining your Ps and Qs ») a obtenu les clés privées RSA de **0,5 %** des serveurs TLS observés, parce que leurs clés **partageaient un facteur premier** [S7]. Les équipements réseau et embarqués étaient les plus touchés.

> **Cas réel — Debian OpenSSL (CVE-2008-0166)** : une modification propre à Debian rendait le générateur **prévisible**. Toutes les clés créées par OpenSSL à partir de la version 0.9.8c-1, publiée en septembre 2006, étaient à refaire ; l'avis date du 13 mai 2008 [S8].

#### Deux erreurs avec un bon générateur

**Le biais du modulo.** Pour tirer un chiffre de 0 à 9, `octet % 10` paraît naturel. Mais 256 n'est pas un multiple de 10 : les chiffres 0 à 5 sortent dans 26 cas sur 256, les chiffres 6 à 9 dans 25. L'écart est petit ici, mais pour un nonce ECDSA quelques bits de biais peuvent finir par révéler la clé privée. **Solution** : rejeter les valeurs trop grandes et retirer ; `secrets.randbelow(10)` le fait.

**Le facteur partagé.** Deux équipements qui démarrent avec la même entropie tirent le même premier `p`, puis divergent : `N₁ = p × q₁` et `N₂ = p × q₂`. Chaque clé, seule, est infaisable à factoriser. Ensemble, `pgcd(N₁, N₂) = p` se calcule en un instant et casse **les deux**. **Exemple** : `N₁ = 10007 × 10009 = 100160063` et `N₂ = 10007 × 10037 = 100440259` ; leur PGCD est 10007. C'est ce qu'a exploité l'étude de 2012 citée plus haut [S7].

#### Les interfaces de Linux

D'après les pages de manuel du noyau [S6] [S10] :

**Légende** : ✅ oui · ❌ non

| Interface | Attend que le générateur soit prêt ? | Usage |
|---|---|---|
| `getrandom()` | ✅ Oui, au tout début du démarrage seulement | Le choix par défaut pour un programme |
| `/dev/urandom` | ❌ Non : peut répondre trop tôt au démarrage | Scripts, une fois le système démarré |
| `/dev/random` | ✅ Oui depuis Linux 5.6, au démarrage seulement | Anciennes applications |

Le noyau alimente un CSPRNG avec l'entropie des pilotes et d'autres sources de bruit [S10]. **Une fois initialisé, il ne « s'épuise » pas** : lire beaucoup d'octets n'affaiblit pas les suivants.

### Aléa et hachage
```bash
openssl rand -hex 32                    # 256 bits aléatoires
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
sha256sum fichier.iso                   # Linux
b3sum fichier.iso                       # BLAKE3
```
```powershell
Get-FileHash .\fichier.iso -Algorithm SHA256
certutil -hashfile .\fichier.iso SHA256
```

## Risques et attaques
- **Graine devinable** : heure, identifiant de processus, adresse MAC. L'attaquant rejoue les graines possibles (voir l'exercice).
- **Aléa pauvre au démarrage** : un équipement embarqué ou une machine virtuelle clonée peut produire les mêmes clés qu'un autre (avis).
- **Mauvais aléa dans une signature ECDSA** : un nombre à usage unique réutilisé révèle la clé privée (avis ; voir [[Signature_electronique]]).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser le générateur cryptographique du système, jamais un générateur statistique | Essentiel | Avis | — |
| Alimenter durablement le générateur et combiner plusieurs sources d'aléa | Renforcé | Recommandation | [S1] |
| Employer un algorithme déterministe normalisé (DRBG) | Renforcé | Recommandation | [S2] |
| Régénérer les clés d'hôte après clonage d'une machine virtuelle | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `python3`.

```bash
python3 - <<'P'
import random, secrets
random.seed(1735200000)             # « heure » de création du jeton
jeton = random.getrandbits(128)
for s in range(1735199990, 1735200010):
    random.seed(s)
    if random.getrandbits(128) == jeton:
        print("graine retrouvée :", s)
print("jeton sûr :", secrets.token_hex(16))
P
```

1. Combien d'essais faudrait-il si l'attaquant connaît le jour, mais pas l'heure ?
2. Remplacez `random` par `secrets` : pourquoi n'y a-t-il plus de graine à essayer ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : entropie, prédiction et DRBG

```bash
python3 - <<'P'
import hmac, math, secrets
from collections import Counter

# 1. Entropie de Shannon et min-entropie
def mesures(p): return -sum(x * math.log2(x) for x in p if x), -math.log2(max(p))
for nom, p in (("dé à 256 faces équilibré", [1/256] * 256), ("moitié du temps la même valeur", [0.5] + [0.5/255] * 255)):
    s, m = mesures(p); print(f"{nom} : Shannon {s:.2f} bits, min-entropie {m:.2f} bits")

# 2. Générateur linéaire : trois sorties suffisent pour prédire la suite
m = 2**31 - 1
def lcg(x, a=48271, c=12345): return (a * x + c) % m
s = [secrets.randbelow(m)]
for _ in range(4): s.append(lcg(s[-1]))
a = (s[2] - s[1]) * pow(s[1] - s[0], -1, m) % m; c = (s[1] - a * s[0]) % m
print("paramètres retrouvés :", a, c, "| prédiction juste :", (a * s[3] + c) % m == s[4])

# 3. HMAC_DRBG simplifié (SP 800-90A, 10.1.2), sans compteur de réensemencement
class DRBG:
    def __init__(self, graine):
        self.K, self.V = b"\0" * 32, b"\1" * 32; self._maj(graine)
    def _h(self, d): return hmac.new(self.K, d, "sha256").digest()
    def _maj(self, d=b""):
        self.K = self._h(self.V + b"\0" + d); self.V = self._h(self.V)
        if d: self.K = self._h(self.V + b"\1" + d); self.V = self._h(self.V)
    def octets(self, n):
        r = b""
        while len(r) < n: self.V = self._h(self.V); r += self.V
        self._maj(); return r[:n]
print("même graine :", DRBG(b"graine-A").octets(8).hex(), DRBG(b"graine-A").octets(8).hex())
print("autre graine :", DRBG(b"graine-B").octets(8).hex())

# 4. Biais du modulo : un octet (256 valeurs) ramené à 10 chiffres
n = Counter(o % 10 for o in range(256)); print("façons d'obtenir chaque chiffre :", [n[i] for i in range(10)])

# 5. Deux clés RSA jouets qui partagent un facteur
n1, n2 = 10007 * 10009, 10007 * 10037
print("facteur commun :", math.gcd(n1, n2))
P
```

3. Pourquoi la min-entropie de la seconde source est-elle si basse ?
4. Le générateur linéaire est cassé avec trois sorties : que faudrait-il casser pour prédire `DRBG` ?
5. Deux machines virtuelles clonées reprennent la même graine : quelle ligne du résultat montre le danger ?

Script exécuté le 2026-12-30 avec Python 3. `DRBG` est une version simplifiée pour comprendre : n'utilisez que le générateur du système.

## Fiches liées
- [[Chiffrement_symetrique_et_asymetrique]]
- [[Modes_de_chiffrement_et_AEAD]]
- [[Protection_et_rotation_des_cles]]
- [[Python_pour_l_automatisation]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *SP 800-90A Rev. 1 - Random Number Generation Using Deterministic Random Bit Generators*, NIST, version Rev. 1, 2015-06 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-90Ar1.pdf
- [S3] *RFC 4086 - Randomness Requirements for Security*, IETF, version Best Current Practice, 2005-06 — https://www.rfc-editor.org/rfc/rfc4086.txt
- [S4] *random - Generate pseudo-random numbers*, Python Software Foundation, version page consultée, 2026-12-26 — https://docs.python.org/3/library/random.html
- [S5] *secrets - Generate secure random numbers*, Python Software Foundation, version page consultée, 2026-12-26 — https://docs.python.org/3/library/secrets.html
- [S6] *random(4)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man4/random.4.html
- [S7] *Widespread Weak Keys in Network Devices*, factorable.net, version page consultée, 2026-12-26 — https://factorable.net/
- [S8] *DSA-1571-1 - openssl, predictable random number generator*, Debian, version DSA-1571-1, 2008-05-13 — https://www.debian.org/security/2008/dsa-1571
- [S9] *SP 800-90B - Recommendation for the Entropy Sources Used for Random Bit Generation*, NIST, version finale, 2018-01 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-90B.pdf
- [S10] *random(7)*, Linux man-pages, version page consultée, 2026-12-30 — https://man7.org/linux/man-pages/man7/random.7.html
