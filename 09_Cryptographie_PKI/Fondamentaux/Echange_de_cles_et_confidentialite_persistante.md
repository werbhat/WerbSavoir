---
id: SAV-09-011
titre: Échange de clés et confidentialité persistante
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3"
    organisme: IETF
    version: "Standards Track"
    date: 2018-08
    url: https://www.rfc-editor.org/rfc/rfc8446.txt
  - titre: "RFC 7919 - Negotiated Finite Field Diffie-Hellman Ephemeral Parameters for TLS"
    organisme: IETF
    version: "Standards Track"
    date: 2016-08
    url: https://www.rfc-editor.org/rfc/rfc7919.txt
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)"
    organisme: ANSSI
    version: "3.00"
    date: 2026-03-20
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
  - titre: "SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management"
    organisme: NIST
    version: "Rev. 5"
    date: 2020-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
  - titre: "Weak Diffie-Hellman and the Logjam Attack"
    organisme: weakdh.org
    version: "page consultée"
    date: 2026-12-26
    url: https://weakdh.org/
  - titre: "RFC 7748 - Elliptic Curves for Security"
    organisme: IETF
    version: "Informational"
    date: 2016-01
    url: https://www.rfc-editor.org/rfc/rfc7748.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Échange de clés et confidentialité persistante

## L'essentiel en 3 lignes
- L'échange **Diffie-Hellman** permet de construire un secret commun sur un canal public, sans jamais l'envoyer.
- Avec des clés **éphémères**, jetées après usage, le vol de la clé du serveur ne révèle pas les échanges passés : c'est la **confidentialité persistante**.
- Diffie-Hellman seul n'authentifie personne : il faut le lier à un certificat, une clé d'hôte ou une clé partagée.

## Fonctionnement
Exemple jouet avec `p = 29` et `g = 3` : Alice garde 13 et envoie 19 ; Bob garde 15 et envoie 26. Chacun calcule **10**. L'espion voit 29, 3, 19 et 26, mais doit retrouver un exposant : trivial ici, hors de portée avec de vraies tailles.

**Légende** : ✅ oui · ❌ non

| Variante | Confidentialité persistante |
|---|---|
| Transport de clé RSA (TLS 1.2, suites sans `DHE`) | ❌ **Non** |
| DH ou ECDH à clé fixe | ❌ **Non** |
| **ECDHE / DHE** (clé neuve à chaque session) | ✅ **Oui** |

- TLS 1.3 a **supprimé** les suites RSA et Diffie-Hellman statiques [S1].
- En Diffie-Hellman classique, préférez les groupes normalisés `ffdhe` [S2]. Pour les tailles minimales, voir [[Tailles_de_cles_et_algorithmes]] : l'avis de l'ANSSI du 18/12/2026 [S3] s'applique aussi aux échanges de clés.

### Les définitions à connaître

- **Échange (ou établissement) de clés** : procédure au bout de laquelle deux parties possèdent le même secret, sans qu'il ait circulé et sans qu'elles en aient partagé un avant.
- **Clé de session** : clé symétrique qui ne sert que pour **une** connexion.
- **Clé à long terme (statique)** : clé gardée des mois ou des années, comme celle d'un certificat. Elle sert à prouver **qui** on est.
- **Clé éphémère** : clé créée pour une session, puis effacée. Elle sert à fabriquer **le secret**.
- **Transport de clé** : une partie choisit la clé et l'envoie chiffrée (ancien TLS avec RSA). **Accord de clé** : les deux parties contribuent, aucune ne choisit seule (Diffie-Hellman).
- **Confidentialité persistante** (*forward secrecy*) : le vol d'une clé à long terme **demain** ne permet pas de lire les échanges d'**hier**.
- **Homme du milieu** (*MITM*) : attaquant placé entre les deux parties, qui fait croire à chacune qu'il est l'autre.

**L'idée en une image** : chacun mélange un ingrédient secret à un ingrédient public, envoie le mélange, puis ajoute son secret au mélange reçu. Les deux obtiennent la même recette. Celui qui n'a vu que les mélanges ne sait pas en extraire les ingrédients.

### Diffie-Hellman « classique » (corps finis, 1976)

Permet à deux parties de **construire un secret commun** sur un canal public, sans jamais le transmettre :

```text
Public : grand premier p, générateur g
Alice : secret a → envoie A = gᵃ mod p
Bob   : secret b → envoie B = gᵇ mod p
Secret commun : Bᵃ = Aᵇ = gᵃᵇ mod p
```

**Légende** : ✅ public · 🔒 secret

| Symbole | Signification | Public ? |
|---|---|---|
| `p` | Grand nombre premier : tous les calculs se font modulo `p` | ✅ Oui |
| `g` | **Générateur** : ses puissances successives parcourent un grand nombre de valeurs différentes | ✅ Oui |
| `a`, `b` | Exposants tirés au hasard | 🔒 **Non** |
| `A`, `B` | Valeurs échangées | ✅ Oui |
| `gᵃᵇ` | Secret commun | 🔒 **Non**, et jamais envoyé |

**Pourquoi les deux résultats sont égaux** : `Bᵃ = (gᵇ)ᵃ = gᵇᵃ` et `Aᵇ = (gᵃ)ᵇ = gᵃᵇ`. L'ordre des exposants ne compte pas.

**Pourquoi l'espion est bloqué** : multiplier `A` par `B` lui donne `gᵃ⁺ᵇ`, pas `gᵃᵇ`. Il lui faut un des exposants, donc résoudre le **logarithme discret** : l'opération inverse de la puissance. Dans les nombres ordinaires, elle est facile, car les puissances grandissent régulièrement. Modulo `p`, les résultats semblent sauter au hasard, et l'on ne sait plus si l'on se rapproche.

#### Exemple numérique (jouet)

1. Alice et Bob conviennent publiquement de `p = 29` (premier) et `g = 3` (générateur).
2. Alice choisit le secret `a = 13` → `A = 3¹³ mod 29 = 19`, envoyée à Bob.
3. Bob choisit le secret `b = 15` → `B = 3¹⁵ mod 29 = 26`, envoyée à Alice.
4. Alice calcule `Bᵃ = 26¹³ mod 29 = 10`.
5. Bob calcule `Aᵇ = 19¹⁵ mod 29 = 10` → **même clé : 10** ✅.

Un espion connaît `p`, `g`, `A` et `B`, mais doit résoudre le **logarithme discret** (retrouver `a` à partir de `gᵃ mod p`) pour obtenir la clé : trivial avec `p = 29`, infaisable avec un `p` de 2 048 bits ou plus.

```bash
openssl genpkey -genparam -algorithm DH -pkeyopt dh_paramgen_prime_len:2048 -out dhparams.pem
openssl pkeyparam -in dhparams.pem -text -noout     # affiche P (prime) et G (generator)
# Ancienne syntaxe, toujours valide : openssl dhparam -out dhparams.pem 2048 ; openssl dhparam -in dhparams.pem -text -noout
```

> ⚠️ un `p` de **256 bits** ne suffit **pas** pour le DH classique (corps finis) — il faut **≥ 2 048 bits**, et 3 072 au-delà de 2030 [S4]. Ce sont les **courbes elliptiques** (X25519, P-256) qui offrent environ 128 bits de sécurité avec 256 bits [S5] ([[Chiffrement_symetrique_et_asymetrique]]).

- Préférez **ffdhe3072** ou plus [S2]. L'avis de l'ANSSI ne parle que de RSA et des courbes, mais le guide fixe déjà 3 072 bits pour les nouveaux usages après 2030 [S4].
- Legacy : groupes 512 bits « export » (**Logjam**, 2015) et groupes 1024 bits partagés par de nombreux serveurs, à la portée d'un État selon les chercheurs [S6].
- **DH seul n'authentifie personne** → vulnérable à l'**homme du milieu** s'il n'est pas combiné à une signature ou un certificat.

#### Les groupes, et pourquoi on n'invente pas les siens

Un **groupe** est le couple (`p`, `g`), ou une courbe et son point de base. Trois pièges [S6] :

- **Trop petit** : 512 bits se cassent. L'attaque Logjam forçait les deux parties à utiliser cette taille « export » alors qu'elles savaient mieux faire.
- **Partagé et moyen** : pour casser un échange, la plus longue partie du calcul ne dépend **que de `p`**. Une fois faite, elle sert contre tous ceux qui emploient ce `p`. Avec 1 024 bits, l'investissement devient rentable pour un État.
- **Mal construit** : si `p − 1` n'a que de petits facteurs, le calcul se découpe en morceaux faciles. D'où les groupes `ffdhe`, dont la construction est publiée et vérifiable [S2].

Partager un groupe de 3 072 bits reste sûr : le calcul préparatoire lui-même est hors de portée.

### Diffie-Hellman sur courbe elliptique : ECDH et X25519

**ECDH** reprend le même principe avec des points ([[Chiffrement_symetrique_et_asymetrique]]) :

| Diffie-Hellman classique | Sur courbe elliptique |
|---|---|
| Public : `p`, `g` | Public : la courbe, le point `G` |
| Alice envoie `gᵃ mod p` | Alice envoie le point `a × G` |
| Bob envoie `gᵇ mod p` | Bob envoie le point `b × G` |
| Secret : `gᵃᵇ` | Secret : l'abscisse de `a × b × G` |

**X25519** est une fonction ECDH prête à l'emploi sur Curve25519 [S7]. Elle évite les erreurs classiques :
- la clé privée est une suite de 32 octets quelconques, dont quelques bits sont **imposés** par la norme : le résultat tombe toujours dans un bon groupe, et la durée du calcul ne dépend pas de la taille du nombre ;
- la clé publique tient en 32 octets, car on n'échange que l'abscisse du point [S7] ;
- l'**échelle de Montgomery** effectue les mêmes opérations pour chaque bit de la clé, qu'il vaille 0 ou 1 : le chronomètre n'apprend rien.

**Exemple vérifié** (RFC 7748, section 6.1) :

```text
clé publique d'Alice : 8520f0098930a754…8eaa9b4e6a   (32 octets, vus par tout le monde)
secret commun        : 4a5d9d5ba4ce2de1…3c1e161742   (identique des deux côtés, jamais envoyé)
```

> **Le secret commun n'est pas encore une clé.** Ses bits ne sont pas uniformes. On le passe toujours dans une fonction de dérivation (HKDF), avec les messages échangés ([[MAC_et_derivation_de_cles]]).

### Échange de clés et confidentialité persistante (PFS)

#### Échange statique vs éphémère

| Mode | Principe | Si la clé privée du serveur fuite demain… |
|---|---|---|
| **Transport de clé RSA** (TLS ≤ 1.2, suites `TLS_RSA_*`) | Le client chiffre le secret avec la clé publique RSA du serveur | ❌ **Tout le trafic passé enregistré est déchiffrable** |
| DH / ECDH **statique** | Mêmes valeurs DH réutilisées | ❌ idem |
| **DHE / ECDHE** (éphémère) | Nouvelle paire DH à chaque session, détruite ensuite | ✅ **Le passé reste protégé** = **PFS** |

> **Perfect Forward Secrecy (PFS)** : la compromission d'une clé à long terme ne compromet pas les sessions passées. **TLS 1.3 l'impose** pour l'échange à clé publique [S1]. Exception : la reprise par **clé pré-partagée seule**, sans Diffie-Hellman, la perd [S1].

> **Lien avec la surveillance de masse** : le modèle « *harvest now, decrypt later* » (enregistrer aujourd'hui, déchiffrer demain) concerne aussi le futur ordinateur quantique ([[Cryptographie_post_quantique]]).

#### Comment l'éphémère protège le passé

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur
    C->>S: Clé éphémère publique du client
    S->>C: Clé éphémère publique du serveur + signature par la clé du certificat
    Note over C,S: Secret commun, puis clés de session
    Note over C,S: Fin : clés éphémères et de session effacées
```

Dans TLS 1.3, la clé du certificat ne sert **qu'à signer** [S1]. La voler permet de se faire passer pour le serveur **à partir de maintenant**, mais elle n'entre pas dans le calcul du secret : elle n'ouvre aucun enregistrement ancien.

| Clé volée | Sessions passées | Sessions futures |
|---|---|---|
| Clé RSA qui **transporte** la clé de session | ❌ lisibles | ❌ lisibles |
| Clé du certificat, avec ECDHE | ✅ protégées | ❌ usurpation possible, jusqu'à la révocation |
| Clé éphémère d'**une** session | ❌ cette session seulement | ✅ protégées |

> **Trois façons de perdre cette propriété sans le voir** :
> - garder la même valeur « éphémère » pendant des heures pour gagner du temps ;
> - conserver longtemps la clé des **tickets de reprise** TLS : elle ouvre les sessions reprises sans nouvel échange ;
> - enregistrer les clés de session dans un fichier de débogage (`SSLKEYLOGFILE`) et l'oublier.

#### L'authentification de l'échange

L'échange DH doit **toujours** être authentifié (sinon MITM) :
- par **signature** de la valeur DH avec une clé certifiée (TLS, SSH) ;
- par une **clé pré-partagée** (PSK) ;
- par un **mot de passe** via un protocole **PAKE** (SAE / Dragonfly dans WPA3, OPAQUE, SRP).

**L'homme du milieu, calculé.** Avec `p = 29` et `g = 3`, Mallory choisit `m = 7` et intercepte les deux envois :

```mermaid
sequenceDiagram
    participant A as Alice (a = 13)
    participant M as Mallory (m = 7)
    participant B as Bob (b = 15)
    A->>M: A = 19
    M->>B: M = 12, à la place de A
    B->>M: B = 26
    M->>A: M = 12, à la place de B
    Note over A,M: secret commun 12
    Note over M,B: secret commun 17
```

Alice et Mallory partagent 12, Mallory et Bob partagent 17. Mallory déchiffre d'un côté, lit, rechiffre de l'autre. Les deux connexions fonctionnent, **sans aucun signe visible**.

**La parade** : signer les valeurs échangées avec une clé que l'autre peut vérifier. Mallory peut remplacer `A` par `M`, mais ne peut pas produire la signature d'Alice sur `M`. TLS signe **toute** la négociation, pas seulement la valeur : l'attaquant ne peut pas non plus retirer les bonnes suites de la liste [S1].

**Les deux autres moyens, définis** :
- **PSK** (*pre-shared key*) : secret installé d'avance des deux côtés. Simple, mais celui qui le connaît peut se faire passer pour l'autre. Il faut un secret **aléatoire et long**, différent pour chaque liaison.
- **PAKE** (*password-authenticated key exchange*) : échange où un simple mot de passe suffit à s'authentifier, sans qu'un espion puisse le tester chez lui. L'attaquant n'a droit qu'à **un essai par connexion**, ce qui rend le blocage après plusieurs échecs efficace.

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Homme du milieu** : un échange non authentifié peut être mené avec l'attaquant sans que personne ne le voie.
- **Enregistrer maintenant, déchiffrer plus tard** : un trafic capturé aujourd'hui peut attendre le vol d'une clé, ou un ordinateur quantique. La réponse est l'échange **hybride** ([[Cryptographie_post_quantique]]).
- **Groupes trop petits** : des paramètres faibles rendent l'échange cassable [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| N'accepter que des échanges éphémères (ECDHE, ou TLS 1.3) | Essentiel | Avis | — |
| Retirer les suites RSA statiques de TLS 1.2 | Essentiel | Avis | — |
| Utiliser les groupes normalisés plutôt que des paramètres maison | Renforcé | Recommandation | [S2] |
| Respecter les tailles minimales de l'ANSSI | Essentiel | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `python3`, `openssl`.

```bash
cd "$(mktemp -d)"
python3 -c 'p,g,a,b=29,3,13,15; A,B=pow(g,a,p),pow(g,b,p); print(A,B,pow(B,a,p),pow(A,b,p))'
for n in alice bob; do
  openssl genpkey -algorithm EC -pkeyopt group:P-384 -out $n.key
  openssl pkey -in $n.key -pubout -out $n.pub
done
openssl pkeyutl -derive -inkey alice.key -peerkey bob.pub | sha256sum
openssl pkeyutl -derive -inkey bob.key -peerkey alice.pub | sha256sum
# Avec ou sans clé éphémère en TLS 1.2
openssl req -x509 -newkey rsa:3072 -nodes -keyout s.key -out s.crt -days 1 -subj "/CN=localhost" 2>/dev/null
openssl s_server -accept 4433 -cert s.crt -key s.key -tls1_2 -cipher 'ALL:@SECLEVEL=0' -quiet &
sleep 1
for c in AES256-GCM-SHA384 ECDHE-RSA-AES256-GCM-SHA384; do
  echo | openssl s_client -connect localhost:4433 -tls1_2 -cipher $c 2>/dev/null | grep -E "Cipher is|Temp Key"
done
kill %1
```

1. Les deux empreintes sont-elles identiques ? Qu'est-ce qui a circulé entre Alice et Bob ?
2. Quelle suite n'affiche pas de clé temporaire (*Temp Key*) ? Que permet-elle à qui volera `s.key` ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : casser un petit échange, puis en calculer un vrai

```bash
python3 - <<'P'
import hashlib, hmac, secrets

# 1. L'espion essaie tous les exposants : possible seulement avec un petit p
p, g, A, B = 29, 3, 19, 26
a = next(x for x in range(1, p) if pow(g, x, p) == A)
print("exposant d'Alice retrouvé :", a, "-> secret", pow(B, a, p))

# 2. Homme du milieu, si personne n'est authentifié (Alice a = 13, Bob b = 15, Mallory m = 7)
M = pow(g, 7, p)
print("Alice et Mallory :", pow(M, 13, p), "=", pow(A, 7, p), "| Bob et Mallory :", pow(M, 15, p), "=", pow(B, 7, p))

# 3. X25519 complet, d'après la RFC 7748
P = 2**255 - 19
def x25519(k, u):
    k = bytearray(k); k[0] &= 248; k[31] &= 127; k[31] |= 64          # valeurs imposées par la norme
    k, x1 = int.from_bytes(k, "little"), int.from_bytes(u, "little") % 2**255
    x2, z2, x3, z3, swap = 1, 0, x1, 1, 0
    for t in range(254, -1, -1):                                      # échelle de Montgomery : un tour par bit
        b = (k >> t) & 1
        if swap ^ b: x2, x3, z2, z3 = x3, x2, z3, z2
        swap = b
        A_, B_ = (x2 + z2) % P, (x2 - z2) % P
        C, D = (x3 + z3) % P, (x3 - z3) % P
        DA, CB, AA, BB = D * A_ % P, C * B_ % P, A_ * A_ % P, B_ * B_ % P
        E = AA - BB
        x3, z3 = pow(DA + CB, 2, P), x1 * pow(DA - CB, 2, P) % P
        x2, z2 = AA * BB % P, E * (AA + 121665 * E) % P
    if swap: x2, z2 = x3, z3
    return (x2 * pow(z2, P - 2, P) % P).to_bytes(32, "little")
base = (9).to_bytes(32, "little")
a = bytes.fromhex("77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a")
b = bytes.fromhex("5dab087e624a8a4b79e17f8b83800ee66f3bb1292618b6fd1c2f8b27ff88e0eb")
KA, KB = x25519(a, base), x25519(b, base)
K = x25519(a, KB)
print("clé publique d'Alice :", KA.hex())
print("secret commun        :", K.hex(), "| identique chez Bob :", K == x25519(b, KA))
print("conforme RFC 7748    :", K.hex() == "4a5d9d5ba4ce2de1728e3bf480350f25e07e21c947d19e3376f09b3c1e161742")

# 4. Clé fixe ou éphémère : que lit celui qui vole la clé du serveur APRÈS coup ?
def session(prive_serveur):
    c = secrets.token_bytes(32)
    return x25519(c, base), x25519(c, x25519(prive_serveur, base))    # (vu sur le réseau, secret de session)
fixe = secrets.token_bytes(32)
vu, secret = session(fixe)
print("clé fixe volée      : secret retrouvé =", x25519(fixe, vu) == secret)
ephemere = secrets.token_bytes(32)
vu, secret = session(ephemere); del ephemere                          # détruite après usage
print("clé éphémère        : secret retrouvé =", x25519(fixe, vu) == secret)
P
```

3. Combien d'essais faut-il pour casser `p = 29` ? Et si `p` avait 3 072 bits ?
4. Dans la ligne « homme du milieu », combien de secrets différents existe-t-il ? Qui les connaît tous ?
5. Les deux dernières lignes diffèrent : à quoi sert alors la clé fixe d'un serveur moderne ?

Script exécuté le 2026-12-30 avec Python 3 : conforme au vecteur de la RFC 7748. Ce code sert à comprendre ; il n'est pas protégé contre les fuites temporelles.

## Fiches liées
- [[Chiffrement_symetrique_et_asymetrique]]
- [[Cryptographie_post_quantique]]
- [[Tailles_de_cles_et_algorithmes]]
- [[TLS_configuration_et_versions]]
- [[VPN_IPsec]]

## Sources
- [S1] *RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3*, IETF, version Standards Track, 2018-08 — https://www.rfc-editor.org/rfc/rfc8446.txt
- [S2] *RFC 7919 - Negotiated Finite Field Diffie-Hellman Ephemeral Parameters for TLS*, IETF, version Standards Track, 2016-08 — https://www.rfc-editor.org/rfc/rfc7919.txt
- [S3] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S4] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S5] *SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management*, NIST, version Rev. 5, 2020-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
- [S6] *Weak Diffie-Hellman and the Logjam Attack*, weakdh.org, version page consultée, 2026-12-26 — https://weakdh.org/
- [S7] *RFC 7748 - Elliptic Curves for Security*, IETF, version Informational, 2016-01 — https://www.rfc-editor.org/rfc/rfc7748.txt
