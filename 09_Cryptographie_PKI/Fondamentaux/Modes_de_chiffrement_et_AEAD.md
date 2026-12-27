---
id: SAV-09-009
titre: Modes de chiffrement et chiffrement authentifié (AEAD)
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
  - titre: "SP 800-38A - Recommendation for Block Cipher Modes of Operation"
    organisme: NIST
    version: "2001 Edition"
    date: 2001-12
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38a.pdf
  - titre: "SP 800-38D - Galois/Counter Mode (GCM) and GMAC"
    organisme: NIST
    version: "SP 800-38D"
    date: 2007-11
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf
  - titre: "RFC 5116 - An Interface and Algorithms for Authenticated Encryption"
    organisme: IETF
    version: "Standards Track"
    date: 2008-01
    url: https://www.rfc-editor.org/rfc/rfc5116.txt
  - titre: "RFC 8439 - ChaCha20 and Poly1305 for IETF Protocols"
    organisme: IETF
    version: "Informational"
    date: 2018-06
    url: https://www.rfc-editor.org/rfc/rfc8439.txt
  - titre: "openssl-enc - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man1/openssl-enc/
  - titre: "RFC 7457 - Summarizing Known Attacks on TLS and DTLS"
    organisme: IETF
    version: "Informational"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7457.txt
  - titre: "SP 800-38E - The XTS-AES Mode for Confidentiality on Storage Devices"
    organisme: NIST
    version: "finale"
    date: 2010-01
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38e.pdf
  - titre: "Configure BitLocker"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/configure
  - titre: "Cryptsetup FAQ"
    organisme: cryptsetup
    version: "page consultée"
    date: 2026-12-26
    url: https://gitlab.com/cryptsetup/cryptsetup/-/raw/main/FAQ.md
  - titre: "Volume encryption with FileVault"
    organisme: Apple
    version: "page consultée"
    date: 2026-12-26
    url: https://support.apple.com/guide/security/volume-encryption-with-filevault-sec4c6dc1b6e/web
  - titre: "XChaCha20-Poly1305 construction"
    organisme: libsodium
    version: "page consultée"
    date: 2026-12-26
    url: https://doc.libsodium.org/secret-key_cryptography/aead/chacha20-poly1305/xchacha20-poly1305_construction
  - titre: "RFC 8452 - AES-GCM-SIV: Nonce Misuse-Resistant Authenticated Encryption"
    organisme: IETF
    version: "Informational"
    date: 2019-04
    url: https://www.rfc-editor.org/rfc/rfc8452.txt
  - titre: "RFC 5297 - Synthetic Initialization Vector (SIV) Authenticated Encryption Using AES"
    organisme: IETF
    version: "Informational"
    date: 2008-10
    url: https://www.rfc-editor.org/rfc/rfc5297.txt
  - titre: "SP 800-232 - Ascon-Based Lightweight Cryptography Standards"
    organisme: NIST
    version: "finale"
    date: 2025-08
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-232.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Modes de chiffrement et chiffrement authentifié (AEAD)

## L'essentiel en 3 lignes
- AES ne chiffre qu'un bloc : le **mode** définit comment traiter un message entier, et il compte autant que l'algorithme.
- Chiffrer **ne garantit pas** que le message n'a pas été modifié : CBC et CTR seuls ne protègent pas l'intégrité.
- Par défaut, choisissez un chiffrement **authentifié** (AEAD) : AES-GCM ou ChaCha20-Poly1305.

## Fonctionnement
| Mode | Principe | Intégrité | Usage |
|---|---|---|---|
| **ECB** | Chaque bloc chiffré séparément : deux blocs identiques donnent le même résultat [S2] | Non | À proscrire pour des données (avis) |
| **CBC** | Chaque bloc dépend du précédent ; le vecteur d'initialisation doit être **imprévisible** [S2] | Non [S1] | Existant, avec un code d'authentification en plus |
| **CTR** | Transforme AES en flot de clé | Non [S1] | Brique interne |
| **GCM** | CTR et authentification en une opération [S3] | **Oui** | Choix courant |
| **ChaCha20-Poly1305** | Flot et code d'authentification, nonce de 96 bits [S5] | **Oui** | Sans accélération matérielle AES (avis) |

- Un AEAD protège aussi des **données associées** non chiffrées, comme un en-tête [S4].
- Au déchiffrement, si un seul bit a changé, l'opération **échoue** et rien n'est rendu.
- Le **nonce** (valeur à usage unique) n'est pas secret, mais il doit être **distinct** à chaque chiffrement sous une même clé [S4].

### Les modes d'opération et l'AEAD

Un chiffrement par blocs ne traite **qu'un bloc**. Le **mode** définit comment chiffrer un message de longueur quelconque. **Le mode compte autant que l'algorithme.**

#### ECB — Electronic Code Book

Chaque bloc est chiffré **indépendamment** → deux blocs de clair identiques donnent deux blocs chiffrés identiques.

- L'exemple célèbre : le **« pingouin ECB »** (une image chiffrée en ECB reste reconnaissable).
- Fuite de structure, rejeu et réordonnancement de blocs possibles.
- **Verdict** : ❌ ne **jamais** utiliser pour des données (seul usage toléré : chiffrer un unique bloc aléatoire, comme une clé).

#### CBC — Cipher Block Chaining

```text
C₀ = IV
Cᵢ = AES_K(Pᵢ ⊕ Cᵢ₋₁)
```

- Exige un **IV aléatoire et imprévisible** pour chaque message (IV prévisible → **BEAST**, TLS 1.0 [S7]).
- Nécessite un **padding** (PKCS#7) → risque d'**oracle de padding** (Vaudenay 2002, **POODLE**, **Lucky13**).
- **Non authentifié** : modification possible par bit-flipping (inverser un bit de Cᵢ₋₁ inverse le même bit de Pᵢ).
- **Verdict** : ⚠️ legacy. Acceptable **uniquement** en *Encrypt-then-MAC* (CBC + HMAC sur le chiffré). Préférer un AEAD.

#### CTR — Counter

Transforme le chiffrement par blocs en chiffrement par flot : `keystream = AES_K(nonce ‖ compteur)`.
- Parallélisable, pas de padding.
- **Réutilisation de nonce = catastrophe** : `C₁ ⊕ C₂ = P₁ ⊕ P₂` (« two-time pad »).
- Non authentifié.
- **Verdict** : ⚠️ brique de base, pas à utiliser seule.

#### XTS — pour les disques (usage spécifique)

- Conçu pour le **chiffrement de secteurs de disque** [S8] : chaque secteur est chiffré selon sa position, sans place pour un IV ni un tag.
- Utilisé par **BitLocker** (XTS-AES 128 par défaut, 256 conseillé si le matériel suit [S9]), **LUKS** (`aes-xts-plain64` [S10]) et **FileVault** [S11].
- **Pas d'authentification** : un attaquant ayant accès au disque peut corrompre ou restaurer d'anciens blocs (attaques « evil maid »). Il protège contre le **vol**, pas contre la **modification**.

#### L'AEAD — Authenticated Encryption with Associated Data

L'AEAD fournit en **une seule opération** :
- la **confidentialité** du message ;
- l'**intégrité et l'authenticité** du message **et** de données associées non chiffrées (AAD : en-têtes, numéros de séquence, identifiants…).

```text
Chiffrer :   (chiffré, tag) = AEAD_Enc(K, nonce, clair, AAD)
Déchiffrer : clair | ÉCHEC = AEAD_Dec(K, nonce, chiffré, tag, AAD)
```

Si un seul bit change → **échec**, aucun clair n'est renvoyé.

| AEAD | Points clés | Verdict |
|---|---|---|
| **AES-GCM** | Nonce 96 bits ; tag 128 bits ; très rapide avec AES-NI + CLMUL. **Réutilisation de nonce = confidentialité perdue et messages falsifiables** [S3]. Limite du NIST : 2³² chiffrements par clé, sauf nonces de 96 bits construits de façon déterministe [S3]. | ✅ standard (TLS 1.3, IPsec) |
| **ChaCha20-Poly1305** | Nonce 96 bits ; rapide sans matériel AES ; temps constant. | ✅ standard (TLS 1.3, SSH, WireGuard) |
| **XChaCha20-Poly1305** | Nonce **192 bits** → on peut le tirer au hasard [S12]. | ✅ applications (libsodium) |
| **AES-CCM** | CTR + CBC-MAC ; utilisé en IoT (Zigbee, Bluetooth LE, 802.15.4, WPA2-CCMP). | ✅ |
| **AES-GCM-SIV** [S13] | **Résistant à la réutilisation de nonce** (une réutilisation ne révèle que l'égalité de deux messages identiques). | ✅ quand l'unicité du nonce est difficile à garantir |
| **AES-SIV** [S14] | Déterministe ; prévu pour protéger des clés. | ✅ usage spécifique |
| **Ascon** [S15] | Cryptographie légère normalisée par le NIST en août 2025, pour microcontrôleurs et capteurs. | ✅ embarqué contraint |

> **Règle d'or** : **chiffrement = AEAD**. Si vous voyez `AES-CBC` sans HMAC, `AES-CTR` seul ou `AES-ECB` dans un code ou une configuration, c'est une **vulnérabilité**.

#### Ordre chiffrement / MAC (si pas d'AEAD)

| Construction | Exemple | Verdict |
|---|---|---|
| **Encrypt-then-MAC** | IPsec ESP, TLS avec extension EtM (RFC 7366) | ✅ sûr |
| MAC-then-Encrypt | TLS ≤ 1.2 en CBC | ⚠️ source de Lucky13 et POODLE [S7] |
| Encrypt-and-MAC | SSH historique | ⚠️ le MAC du clair peut fuiter des informations |

### Python — les bonnes recettes (`cryptography`)
```python
from cryptography.hazmat.primitives.ciphers.aead import AESGCM, ChaCha20Poly1305
import os

key = AESGCM.generate_key(bit_length=256)
aead = AESGCM(key)
nonce = os.urandom(12)                         # 96 bits, UNIQUE par message
ct = aead.encrypt(nonce, b"donnees", b"entete-AAD")
pt = aead.decrypt(nonce, ct, b"entete-AAD")    # lève InvalidTag si altéré

# Mots de passe
from argon2 import PasswordHasher             # pip install argon2-cffi
ph = PasswordHasher()                         # Argon2id, paramètres sûrs par défaut
h = ph.hash("motdepasse")
ph.verify(h, "motdepasse")

# Signature Ed25519
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
sk = Ed25519PrivateKey.generate()
sig = sk.sign(b"message")
sk.public_key().verify(sig, b"message")       # lève InvalidSignature sinon
```

> **Ne jamais écrire sa propre cryptographie** (algorithme, mode, padding, protocole). Utiliser des bibliothèques de haut niveau : **libsodium / PyNaCl**, **cryptography**, **Tink** (Google), **age**.

## Risques et attaques
- **Modification à l'aveugle** : en CTR, inverser un bit du chiffré inverse le même bit du clair, sans connaître la clé.
- **Nonce réutilisé** : le document du NIST prévient que la sécurité de GCM peut être perdue presque entièrement [S3]. Le « ou exclusif » des deux messages devient visible.
- **Oracle de bourrage** : avec CBC sans authentification, une simple différence de message d'erreur peut suffire à déchiffrer (avis).
- **`openssl enc`** ne gère pas GCM ni CCM, et ne le fera pas [S6] : ce n'est pas un outil de chiffrement de fichiers sûr.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Compléter le chiffrement par un mécanisme d'intégrité | Essentiel | Recommandation | [S1] |
| AES-GCM : garantir qu'un même vecteur n'est jamais réutilisé sous une même clé | Essentiel | Recommandation | [S1] |
| CBC : vecteurs aléatoires issus d'un générateur sûr | Essentiel | Recommandation | [S1] |
| Limiter GCM à des vecteurs de 96 bits | Renforcé | Recommandation | [S3] |
| Utiliser une bibliothèque reconnue plutôt qu'assembler soi-même les briques | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `python3`, `python3-cryptography`.

```bash
python3 - <<'P'
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
k, iv, n = os.urandom(32), os.urandom(16), os.urandom(12)
def chiffre(mode, d):
    e = Cipher(algorithms.AES(k), mode).encryptor(); return e.update(d) + e.finalize()
def dechiffre(mode, d):
    e = Cipher(algorithms.AES(k), mode).decryptor(); return e.update(d) + e.finalize()
x = chiffre(modes.ECB(), b"SOLDE=0000000001" * 2)
print("ECB, blocs identiques :", x[:16] == x[16:])
c = bytearray(chiffre(modes.CTR(iv), b"virement=0100")); c[9] ^= ord("0") ^ ord("9")
print("CTR modifié sans la clé :", dechiffre(modes.CTR(iv), bytes(c)))
g = AESGCM(k); t = bytearray(g.encrypt(n, b"virement=0100", b"id=42")); t[9] ^= 9
try: g.decrypt(n, bytes(t), b"id=42")
except InvalidTag: print("GCM : modification refusée")
P
```

1. Le montant est passé de 0100 à 9100 : quelle information l'attaquant devait-il connaître ?
2. Changez les données associées (`id=42`) au déchiffrement : que se passe-t-il ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[Chiffrement_symetrique_et_asymetrique]]
- [[MAC_et_derivation_de_cles]]
- [[Generation_d_alea]]
- [[TLS_configuration_et_versions]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *SP 800-38A - Recommendation for Block Cipher Modes of Operation*, NIST, version 2001 Edition, 2001-12 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38a.pdf
- [S3] *SP 800-38D - Galois/Counter Mode (GCM) and GMAC*, NIST, version SP 800-38D, 2007-11 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf
- [S4] *RFC 5116 - An Interface and Algorithms for Authenticated Encryption*, IETF, version Standards Track, 2008-01 — https://www.rfc-editor.org/rfc/rfc5116.txt
- [S5] *RFC 8439 - ChaCha20 and Poly1305 for IETF Protocols*, IETF, version Informational, 2018-06 — https://www.rfc-editor.org/rfc/rfc8439.txt
- [S6] *openssl-enc - documentation*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man1/openssl-enc/
- [S7] *RFC 7457 - Summarizing Known Attacks on TLS and DTLS*, IETF, version Informational, 2015-02 — https://www.rfc-editor.org/rfc/rfc7457.txt
- [S8] *SP 800-38E - The XTS-AES Mode for Confidentiality on Storage Devices*, NIST, version finale, 2010-01 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38e.pdf
- [S9] *Configure BitLocker*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/configure
- [S10] *Cryptsetup FAQ*, cryptsetup, version page consultée, 2026-12-26 — https://gitlab.com/cryptsetup/cryptsetup/-/raw/main/FAQ.md
- [S11] *Volume encryption with FileVault*, Apple, version page consultée, 2026-12-26 — https://support.apple.com/guide/security/volume-encryption-with-filevault-sec4c6dc1b6e/web
- [S12] *XChaCha20-Poly1305 construction*, libsodium, version page consultée, 2026-12-26 — https://doc.libsodium.org/secret-key_cryptography/aead/chacha20-poly1305/xchacha20-poly1305_construction
- [S13] *RFC 8452 - AES-GCM-SIV: Nonce Misuse-Resistant Authenticated Encryption*, IETF, version Informational, 2019-04 — https://www.rfc-editor.org/rfc/rfc8452.txt
- [S14] *RFC 5297 - Synthetic Initialization Vector (SIV) Authenticated Encryption Using AES*, IETF, version Informational, 2008-10 — https://www.rfc-editor.org/rfc/rfc5297.txt
- [S15] *SP 800-232 - Ascon-Based Lightweight Cryptography Standards*, NIST, version finale, 2025-08 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-232.pdf
