---
id: SAV-09-008
titre: Génération d'aléa cryptographique
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Génération d'aléa cryptographique

## L'essentiel en 3 lignes
- Clés, vecteurs d'initialisation, sels et jetons dépendent tous de **nombres imprévisibles**.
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

### L'aléa — la fondation invisible

Toutes les clés, IV, nonces, sels et nonces de signature dépendent de **nombres aléatoires**. Un mauvais aléa casse **n'importe quel** algorithme, même parfait.

#### Types de générateurs

| Type | Exemple | Usage crypto ? |
|---|---|---|
| PRNG statistique | `rand()`, `Math.random()`, `random` (Python), Mersenne Twister | ❌ **Jamais** — prédictible [S4] |
| **CSPRNG** (cryptographiquement sûr) | `/dev/urandom`, `getrandom()`, `BCryptGenRandom`, `secrets` (Python), `crypto.getRandomValues` | ✅ |
| TRNG (source physique) | bruit thermique, RDRAND/RDSEED, TPM | ✅ comme **source d'entropie** pour le CSPRNG |

#### Bonnes pratiques

- Python : `secrets.token_bytes(32)` et non `random.getrandbits()` [S5].
- Linux : `/dev/urandom` ou `getrandom()` : `/dev/random` est une interface héritée, qui ne bloque plus depuis Linux 5.6 sauf au tout début du démarrage [S6]. À ce moment-là, préférer `getrandom()`.
- **Systèmes embarqués / OT** : au démarrage, l'entropie est faible (pas de disque, pas d'utilisateur) → risque de clés identiques sur des milliers d'équipements. Une étude de 2012 (« Mining your Ps and Qs ») a obtenu les clés privées RSA de **0,5 %** des serveurs TLS observés, parce que leurs clés **partageaient un facteur premier** [S7]. Les équipements réseau et embarqués étaient les plus touchés.

> **Cas réel — Debian OpenSSL (CVE-2008-0166)** : une modification propre à Debian rendait le générateur **prévisible**. Toutes les clés créées par OpenSSL à partir de la version 0.9.8c-1, publiée en septembre 2006, étaient à refaire ; l'avis date du 13 mai 2008 [S8].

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
