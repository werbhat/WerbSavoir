---
id: SAV-09-010
titre: Codes d'authentification (MAC) et dérivation de clés
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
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
  - titre: "RFC 2104 - HMAC: Keyed-Hashing for Message Authentication"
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

#### Comparer un MAC en temps constant

```python
# ❌ Vulnérable aux attaques temporelles (s'arrête au premier octet différent)
if tag == expected: ...
# ✅
import hmac
if hmac.compare_digest(tag, expected): ...
```

### Dérivation de clés et stockage des mots de passe

#### Deux problèmes différents

| Besoin | Entrée | Outil |
|---|---|---|
| Dériver des clés depuis un **secret fort** (sortie de DH, clé maître) | Haute entropie | **HKDF** (RFC 5869), KDF SP 800-108 |
| Dériver une clé / stocker un **mot de passe humain** | Faible entropie | **Argon2id**, scrypt, bcrypt, PBKDF2 → volontairement **lents** |

#### HKDF — Extract-then-Expand

```text
PRK = HMAC(sel, secret_initial)                 # Extract : concentre l'entropie
OKM = HKDF-Expand(PRK, info="contexte", L)      # Expand : produit autant de clés que nécessaire
```

Le paramètre `info` assure la **séparation des domaines** : une même clé maître produit des clés indépendantes pour « chiffrement client→serveur », « serveur→client », « MAC »… C'est le cœur de **TLS 1.3**, Signal, WireGuard.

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

**Le sel** : aléatoire, unique par utilisateur, ≥ 128 bits (R28 [S10]), stocké en clair → empêche les **rainbow tables** et le cassage simultané de comptes au même mot de passe.
**Le poivre (pepper)** : secret global stocké **hors base** (HSM, variable d'environnement) → protège en cas de fuite de la base seule.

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
