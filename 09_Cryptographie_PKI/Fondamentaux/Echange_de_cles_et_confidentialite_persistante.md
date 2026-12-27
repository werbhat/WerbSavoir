---
id: SAV-09-011
titre: Échange de clés et confidentialité persistante
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Échange de clés et confidentialité persistante

## L'essentiel en 3 lignes
- L'échange **Diffie-Hellman** permet de construire un secret commun sur un canal public, sans jamais l'envoyer.
- Avec des clés **éphémères**, jetées après usage, le vol de la clé du serveur ne révèle pas les échanges passés : c'est la **confidentialité persistante**.
- Diffie-Hellman seul n'authentifie personne : il faut le lier à un certificat, une clé d'hôte ou une clé partagée.

## Fonctionnement
Exemple jouet avec `p = 29` et `g = 3` : Alice garde 13 et envoie 19 ; Bob garde 15 et envoie 26. Chacun calcule **10**. L'espion voit 29, 3, 19 et 26, mais doit retrouver un exposant : trivial ici, hors de portée avec de vraies tailles.

| Variante | Confidentialité persistante |
|---|---|
| Transport de clé RSA (TLS 1.2, suites sans `DHE`) | **Non** |
| DH ou ECDH à clé fixe | **Non** |
| **ECDHE / DHE** (clé neuve à chaque session) | **Oui** |

- TLS 1.3 a **supprimé** les suites RSA et Diffie-Hellman statiques [S1].
- En Diffie-Hellman classique, préférez les groupes normalisés `ffdhe` [S2]. Pour les tailles minimales, voir [[Tailles_de_cles_et_algorithmes]] : l'avis de l'ANSSI du 18/12/2026 [S3] s'applique aussi aux échanges de clés.

### Diffie-Hellman « classique » (corps finis, 1976)

Permet à deux parties de **construire un secret commun** sur un canal public, sans jamais le transmettre :

```text
Public : grand premier p, générateur g
Alice : secret a → envoie A = gᵃ mod p
Bob   : secret b → envoie B = gᵇ mod p
Secret commun : Bᵃ = Aᵇ = gᵃᵇ mod p
```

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

### Échange de clés et confidentialité persistante (PFS)

#### Échange statique vs éphémère

| Mode | Principe | Si la clé privée du serveur fuite demain… |
|---|---|---|
| **Transport de clé RSA** (TLS ≤ 1.2, suites `TLS_RSA_*`) | Le client chiffre le secret avec la clé publique RSA du serveur | ❌ **Tout le trafic passé enregistré est déchiffrable** |
| DH / ECDH **statique** | Mêmes valeurs DH réutilisées | ❌ idem |
| **DHE / ECDHE** (éphémère) | Nouvelle paire DH à chaque session, détruite ensuite | ✅ **Le passé reste protégé** = **PFS** |

> **Perfect Forward Secrecy (PFS)** : la compromission d'une clé à long terme ne compromet pas les sessions passées. **TLS 1.3 l'impose** pour l'échange à clé publique [S1]. Exception : la reprise par **clé pré-partagée seule**, sans Diffie-Hellman, la perd [S1].

> **Lien avec la surveillance de masse** : le modèle « *harvest now, decrypt later* » (enregistrer aujourd'hui, déchiffrer demain) concerne aussi le futur ordinateur quantique ([[Cryptographie_post_quantique]]).

#### L'authentification de l'échange

L'échange DH doit **toujours** être authentifié (sinon MITM) :
- par **signature** de la valeur DH avec une clé certifiée (TLS, SSH) ;
- par une **clé pré-partagée** (PSK) ;
- par un **mot de passe** via un protocole **PAKE** (SAE / Dragonfly dans WPA3, OPAQUE, SRP).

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
