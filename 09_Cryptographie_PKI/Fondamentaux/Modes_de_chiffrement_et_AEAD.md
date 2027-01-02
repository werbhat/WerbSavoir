---
id: SAV-09-009
titre: Modes de chiffrement et chiffrement authentifié (AEAD)
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
public: technicien
statut: À vérifier
version: 2.0
date_verification: 2026-12-30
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
  - titre: "RFC 8452 - AES-GCM-SIV - Nonce Misuse-Resistant Authenticated Encryption"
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
  - titre: "Authenticated encryption"
    organisme: "Wikipédia (en), CC BY-SA 4.0"
    version: "page consultée"
    date: 2026-12-30
    url: https://en.wikipedia.org/wiki/Authenticated_encryption
  - titre: "RFC 7366 - Encrypt-then-MAC for TLS and DTLS"
    organisme: "IETF"
    version: "Standards Track"
    date: 2014-09
    url: https://www.rfc-editor.org/rfc/rfc7366.txt
  - titre: "RFC 4303 - IP Encapsulating Security Payload (ESP)"
    organisme: "IETF"
    version: "Standards Track"
    date: 2005-12
    url: https://www.rfc-editor.org/rfc/rfc4303.txt
  - titre: "RFC 2406 - IP Encapsulating Security Payload (ESP), remplacée par la RFC 4303"
    organisme: "IETF"
    version: "obsolète"
    date: 1998-11
    url: https://www.rfc-editor.org/rfc/rfc2406.txt
  - titre: "RFC 4253 - SSH Transport Layer Protocol"
    organisme: "IETF"
    version: "Standards Track"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4253.txt
  - titre: "Authenticated Encryption - Relations among notions and analysis of the generic composition paradigm (résumé)"
    organisme: "IACR ePrint, Bellare et Namprempre"
    version: "2000/025, rév. 2007-07-15"
    date: 2000-05-29
    url: https://eprint.iacr.org/2000/025
  - titre: "The order of encryption and authentication for protecting communications (résumé)"
    organisme: "IACR ePrint, Krawczyk"
    version: "2001/045"
    date: 2001-06-06
    url: https://eprint.iacr.org/2001/045
  - titre: "Breaking and Provably Repairing the SSH Authenticated Encryption Scheme (résumé)"
    organisme: "IACR ePrint, Bellare, Kohno et Namprempre"
    version: "2002/078, rév. 2004-03-30"
    date: 2002-06-18
    url: https://eprint.iacr.org/2002/078
  - titre: "RFC 5246 - TLS 1.2"
    organisme: "IETF"
    version: "obsolète, remplacée par la RFC 8446"
    date: 2008-08
    url: https://www.rfc-editor.org/rfc/rfc5246.txt
  - titre: "OpenSSH 6.2 - notes de version"
    organisme: "OpenSSH"
    version: "6.2"
    date: 2026-12-30
    url: https://www.openssh.com/txt/release-6.2
  - titre: "Lucky Thirteen - Breaking the TLS and DTLS Record Protocols"
    organisme: "Royal Holloway, University of London"
    version: "page du 2013-02-04"
    date: 2013-02-04
    url: https://www.isg.rhul.ac.uk/tls/Lucky13.html
  - titre: "RFC 8446 - TLS 1.3"
    organisme: "IETF"
    version: "Standards Track"
    date: 2018-08
    url: https://www.rfc-editor.org/rfc/rfc8446.txt
  - titre: "RFC 9325 - Recommendations for Secure Use of TLS and DTLS"
    organisme: "IETF"
    version: "BCP 195"
    date: 2022-11
    url: https://www.rfc-editor.org/rfc/rfc9325.txt
  - titre: "sshd_config(5)"
    organisme: "OpenBSD"
    version: "page consultée"
    date: 2026-12-30
    url: https://man.openbsd.org/sshd_config
  - titre: "Terrapin Attack"
    organisme: "Ruhr-Universität Bochum"
    version: "page consultée"
    date: 2026-12-30
    url: https://terrapin-attack.com/
  - titre: "RFC 5652 - Cryptographic Message Syntax (CMS), section 6.3"
    organisme: "IETF"
    version: "Standards Track"
    date: 2009-09
    url: https://www.rfc-editor.org/rfc/rfc5652.txt
  - titre: "SP 800-38C - The CCM Mode for Authentication and Confidentiality"
    organisme: "NIST"
    version: "SP 800-38C"
    date: 2004-05
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38c.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Modes de chiffrement et chiffrement authentifié (AEAD)

## L'essentiel en 3 lignes
- AES ne chiffre qu'un bloc : le **mode** définit comment traiter un message entier, et il compte autant que l'algorithme.
- Chiffrer **ne garantit pas** que le message n'a pas été modifié : CBC et CTR seuls ne protègent pas l'intégrité.
- Par défaut, choisissez un chiffrement **authentifié** (AEAD) : AES-GCM ou ChaCha20-Poly1305.

## Fonctionnement

**Légende** : ✅ oui · ❌ non

| Mode | Principe | Intégrité | Usage |
|---|---|---|---|
| **ECB** | Chaque bloc chiffré séparément : deux blocs identiques donnent le même résultat [S2] | ❌ Non | À proscrire pour des données (avis) |
| **CBC** | Chaque bloc dépend du précédent ; le vecteur d'initialisation doit être **imprévisible** [S2] | ❌ Non [S1] | Existant, avec un code d'authentification en plus |
| **CTR** | Transforme AES en flot de clé | ❌ Non [S1] | Brique interne |
| **GCM** | CTR et authentification en une opération [S3] | ✅ **Oui** | Choix courant |
| **ChaCha20-Poly1305** | Flot et code d'authentification, nonce de 96 bits [S5] | ✅ **Oui** | Sans accélération matérielle AES (avis) |

- Un AEAD protège aussi des **données associées** non chiffrées, comme un en-tête [S4].
- Au déchiffrement, si un seul bit a changé, l'opération **échoue** et rien n'est rendu.
- Le **nonce** (valeur à usage unique) n'est pas secret, mais il doit être **distinct** à chaque chiffrement sous une même clé [S4].

### Les définitions à connaître

#### Les trois garanties
| Garantie | Définition | Question à laquelle elle répond |
|---|---|---|
| **Confidentialité** | Seul le détenteur de la clé peut lire le contenu | « Quelqu'un d'autre a-t-il pu lire ? » |
| **Intégrité** | Toute modification du message est détectée | « Le message a-t-il changé en route ? » |
| **Authenticité** | Le message vient bien d'un détenteur de la clé | « Qui a pu fabriquer ce message ? » |

Ces garanties sont **indépendantes**. Un message peut être illisible pour l'attaquant, et pourtant modifiable par lui : c'est le cas en CBC et en CTR.

#### Les briques
| Terme | Définition |
|---|---|
| **Clair** (P, *plaintext*) | Le message d'origine, lisible |
| **Chiffré** (C, *ciphertext*) | Le résultat du chiffrement, illisible sans la clé |
| **Clé** (K) | Valeur **secrète** et aléatoire partagée par les deux correspondants. Pour AES : 128, 192 ou 256 bits |
| **Bloc** | Paquet de taille fixe traité en une fois. Pour AES : **128 bits, soit 16 octets**, quelle que soit la taille de la clé |
| **Chiffrement par blocs** | Fonction qui, pour une clé donnée, associe à chaque bloc de clair **un et un seul** bloc chiffré, et sait faire le chemin inverse. Même clé et même bloc : toujours le même résultat |
| **Mode d'opération** | Règle qui dit comment enchaîner cette fonction pour traiter un message de plus d'un bloc |
| **Ou exclusif** (XOR, ⊕) | Compare deux bits : 0 s'ils sont égaux, 1 s'ils diffèrent. Appliqué **deux fois** avec la même valeur, il redonne l'original : `(P ⊕ S) ⊕ S = P`. C'est ce qui permet de déchiffrer |
| **Concaténation** (‖) | Mise bout à bout : `A ‖ B` |
| **Flot de clé** (*keystream*) | Suite de bits d'apparence aléatoire, produite à partir de la clé, combinée au clair par un ou exclusif |

#### Vecteur d'initialisation et nonce : la différence
Tous deux servent à ce que le **même message**, chiffré deux fois avec la **même clé**, donne deux résultats **différents**. Aucun des deux n'est secret : ils sont envoyés avec le chiffré. Mais ils n'obéissent pas à la même exigence.

| | **Vecteur d'initialisation** (IV) en CBC | **Nonce** en CTR, GCM, ChaCha20 |
|---|---|---|
| Définition | Bloc de départ, combiné au premier bloc de clair | « Nombre utilisé une seule fois », qui sert à construire les compteurs |
| Exigence | **Imprévisible** : personne ne doit pouvoir le deviner avant le chiffrement [S2] | **Unique** pour une clé donnée [S4] ; il peut être prévisible |
| Taille | Un bloc : 16 octets | 12 octets en général |
| Comment le produire | Générateur aléatoire sûr, à chaque message | Compteur jamais remis à zéro, ou tirage aléatoire dans les limites du mode |
| Si l'exigence n'est pas tenue | Un attaquant peut **vérifier une hypothèse** sur le clair | Confidentialité **perdue** pour les messages concernés ; en GCM, falsification possible |

Un compteur 1, 2, 3… est donc un **bon** nonce pour GCM, et un **mauvais** vecteur pour CBC. Le vocabulaire prête à confusion : le document du NIST sur GCM parle d'« IV », tout en précisant qu'il s'agit en substance d'un nonce [S3].

#### Le bourrage (*padding*)
**Définition :** octets ajoutés à la fin du clair pour atteindre un multiple de la taille du bloc. Nécessaire en ECB et en CBC, qui ne traitent que des blocs complets [S2] ; inutile en CTR, GCM et ChaCha20.

La règle courante, dite **PKCS#7** : s'il manque *n* octets, on ajoute *n* fois l'octet de **valeur** *n* [S31].

| Clair | Ajout |
|---|---|
| 13 octets | `03 03 03` |
| 15 octets | `01` |
| 16 octets | **un bloc entier** : seize fois `10` (16 en hexadécimal) |

Le dernier cas surprend : il faut **toujours** ajouter quelque chose. Sinon, le destinataire ne saurait pas distinguer un bourrage d'un message qui se termine par `01`.

#### MAC, tag et données associées
| Terme | Définition |
|---|---|
| **MAC** | *Message Authentication Code* : courte empreinte calculée avec une **clé secrète**. Sans la clé, on ne peut ni la fabriquer ni la recalculer. À ne pas confondre avec un simple hachage, que tout le monde peut refaire |
| **Tag** | Nom du MAC produit par un AEAD. En GCM : 128 bits le plus souvent ; le NIST admet aussi 120, 112, 104 et 96 bits, et 64 ou 32 pour des cas particuliers [S3] |
| **Données associées** (AAD) | Données envoyées **en clair** mais couvertes par le tag : adresses, ports, numéros de séquence, version du protocole [S3]. On peut les lire, pas les modifier |
| **AEAD** | *Authenticated Encryption with Associated Data* : algorithme qui chiffre et authentifie en un seul appel |
| **Oracle** | Système qui, sans le vouloir, répond par oui ou non à une question de l'attaquant : un message d'erreur, un délai, une connexion fermée |

### Les modes d'opération et l'AEAD

Un chiffrement par blocs ne traite **qu'un bloc**. Le **mode** définit comment chiffrer un message de longueur quelconque. **Le mode compte autant que l'algorithme.**

#### ECB — Electronic Code Book

**Définition :** « carnet de codes électronique ». Pour une clé donnée, chaque bloc de clair a **un** bloc chiffré, toujours le même, comme un mot dans un carnet de codes [S2]. Il n'y a ni vecteur, ni nonce, ni lien entre les blocs.

```text
Chiffrer :    Cᵢ = AES_K(Pᵢ)
Déchiffrer :  Pᵢ = AES_K⁻¹(Cᵢ)
```

```mermaid
flowchart LR
    P1["Clair 1"] --> A1["AES (clé K)"] --> C1["Chiffré 1"]
    P2["Clair 2"] --> A2["AES (clé K)"] --> C2["Chiffré 2"]
    P3["Clair 3"] --> A3["AES (clé K)"] --> C3["Chiffré 3"]
```

Chaque bloc est chiffré **indépendamment** → deux blocs de clair identiques donnent deux blocs chiffrés identiques.

Essai avec trois fois le bloc `SOLDE=0000000001` (début de chaque bloc chiffré) :

| Mode | Bloc 1 | Bloc 2 | Bloc 3 |
|---|---|---|---|
| ECB | `a9cd5cd3` | `a9cd5cd3` | `a9cd5cd3` |
| CBC | `c9fd2f6b` | `ecdf9875` | `1e35f229` |

En ECB, sans rien déchiffrer, on sait que les trois blocs sont égaux.

- L'exemple célèbre : le **« pingouin ECB »** (une image chiffrée en ECB reste reconnaissable), ces blocs identiques produisent des blocs chiffrés identiques, donc les contours du pingouin restent visibles dans le chiffré.

![OIP](data:image/webp;base64,UklGRjQFAABXRUJQVlA4ICgFAADwJQCdASqEALQAPp1Kn0ulpCKho/O7WLATiWkA12Sm2kJvftC+zn+Ay9ognLCWIT1P/55lv5PfYL96hvjV2t5nGieKpZ0ySj4BtqenH7DfHQgnFMe+wEQhUmfnT0d5N+5JXD2D33JnBiqbkf9tUikB+4nuuXgEGD4TzOU308bvCp87RJkJfH/I3BARoeibiPF2TUd4bCA+wNq5NfN3oVQdhMAhnoISs8u6PyTHA5DSqQaune/jU2O0rJjRaog0PkOPPjdcPsbBfgSYdlVljn0rW+KFK1CeuMBwTntWlagm6wfn2IL35jggNkw8NTeWNiJp1WMqk8f3nZywPsmNwwu7Tr8tdfDp/lOenKe+BTPkemF/zO1xel6sYdBHH+BmKv89ZLOPbsgts8hS1HceQ+smZ42pUdeJsDAA/uNVKOGxK4AA00aQ0tAuO1lyzMnvHF2LmVwIV5PqH1P+3jZwa4gEBdoBjenNOEe6xtM+glGNEvmJgWAMu2V45cdXHvxhiv4xOez0CharmQBCVObKAxNxF/+D9gVG5uNfJhYwWNQ9Bri6a7TSkh/IOIsZNOGsF7vEH1wdXTdd+llmG9yJ9UYdi+a/kF4gJ53IIgopza+OV5CAiamAq76zxGE/B4BH16IK0IqYRxdNKp6zwo4NUA2z3kNsoqoX1/rWNxasMKCMCE7GQE1EMSXZEzdCm5XmBRHGfEwApvem2KcrjND2VK1F/5xD6YHXCbUUAr+0K8L4pvv6awhMLLtfRWn0UdtOILyUdKziOacyKfAoUKiDkH1EI2/VXm6aWZwWi6MnBMVYYNMi8c9sDVdkbMh/ccrvzYmj5rK/erSBR1Up1MBM0qAcxIv6UkohBM7zvlMfbj4lRgFyZeEkbQ+oQEEmfeyPVDScizSYNxTBzuTTOASuLkkY51UMKsRvI2MUsv+W9t1NuZYiYlMUrywxV0m4AE9By4xEIrBfUWQQR1bSU0J4FDsJBZ1jpWKfk8tc+CaLnQ7WI437wmDOkq1UdRmB1rpMhbWwaWi1n7xZDSFozKIMUja9QvEMtFIab0XZhB/CtBVtpDP5UhSFEQodqIWt3NwiG3dNv0iX3S1v9oUVU/79Iju4xrhjrOGMi08xMYoAWOY1yNv7wxwRD12fze6HwtZmPPcdE9F3dOxdx1Va8x2ZbIQwuuwVz4+67JzUt0WsAAuhcqJxQZBvDgcX7XuL1gVZ6f9kRcHO37wC1N/JEZipxs73mpn1gUpi3kHxKacmroJfjfZtoExV2Y2jCifBRMyACos2zbYin6VwbBKjoEynOq1ZwRZ+Dk+MNDM2PPiu/mKdXWBSoPeeODCaRIcFltWqR7l69is0f+qFMdUJ0MQOKaCxqvAinlQEs0GlzaX38ijaC9PjCEe6ENqT57EjqZILeKdZGhdUaPkBxIkK6CoYPh+Dnb6fPG9tw3/UO8fL0iNvrnKf2lDD0Kg0bifedAubrLtIFfeAkLC3XZI6uigIeFnTnmKO+A6B7YifaaEs370I8TMb1aBO57s82e9wkzPfkn+sIKnrFmzBxV7DS7y4E0jPJ/MdS0fce2Nhb+IV4PbztdmC3v3iuqs5VTbYjovyLQfAGec03YT86GHo3VbMyXQ8pGBXgwhk1gZTL2+kaejmNcqfdgp/wFtXYETNX8XIuIUbC9qlBbD3z0wC8H/Xj8Ky4xcuYpqdlpAuvshnvSsw08DOYMgntAiZh0PL0f3+WjN7YWD8saWoAE4mKYKJFVMTdr9sV2QAAAA=)
- **Fuite de structure** : les répétitions du clair se voient dans le chiffré.
- **Rejeu et réordonnancement** : les blocs étant indépendants, un attaquant peut en copier, en supprimer ou en échanger. Le résultat se déchiffre sans erreur : le bloc « bénéficiaire » d'un virement peut remplacer celui d'un autre.
- **Verdict** : ❌ ne **jamais** utiliser pour des données (seul usage toléré : chiffrer un unique bloc aléatoire, comme une clé).

#### CBC — Cipher Block Chaining
Le Cipher Block Chaining (CBC) est un mode de fonctionnement par chiffrement par blocs qui relie chaque bloc de texte clair au bloc de texte chiffré précédent avant le chiffrement, améliorant la sécurité sur ECB en masquant les motifs dans les données.

**Définition :** « enchaînement des blocs ». Avant d'être chiffré, chaque bloc de clair est combiné par un ou exclusif avec le bloc **chiffré** précédent. Le premier bloc, qui n'a pas de précédent, est combiné avec le **vecteur d'initialisation** [S2].

```text
Départ :      C₀ = IV
Chiffrer :    Cᵢ = AES_K(Pᵢ ⊕ Cᵢ₋₁)
Déchiffrer :  Pᵢ = AES_K⁻¹(Cᵢ) ⊕ Cᵢ₋₁
```

| Symbole | Sens |
|---|---|
| `Pᵢ` | *i*-ième bloc de clair, de 16 octets |
| `Cᵢ` | *i*-ième bloc chiffré |
| `Cᵢ₋₁` | Bloc chiffré **précédent** |
| `C₀` | Pour le premier bloc, il n'y a pas de précédent : on prend le vecteur d'initialisation |
| `AES_K` / `AES_K⁻¹` | Chiffrement / déchiffrement d'**un** bloc par AES avec la clé `K` |

```mermaid
flowchart LR
    IV["Vecteur (IV)"] --> X1(("⊕"))
    P1["Clair 1"] --> X1
    X1 --> A1["AES (clé K)"] --> C1["Chiffré 1"]
    C1 --> X2(("⊕"))
    P2["Clair 2"] --> X2
    X2 --> A2["AES (clé K)"] --> C2["Chiffré 2"]
```

**Ce que l'enchaînement change :**
- Deux blocs de clair identiques donnent deux chiffrés différents, car le bloc précédent n'est pas le même.
- Le chiffrement est **séquentiel** : il faut `Cᵢ₋₁` pour calculer `Cᵢ`. Le déchiffrement peut se faire en parallèle, puisque tous les blocs chiffrés sont déjà connus.

**Pourquoi le vecteur doit être imprévisible**

Exige un **IV aléatoire et imprévisible** pour chaque message (IV prévisible → **BEAST**, TLS 1.0 [S7]). Dans les modes comme CBC, un IV prévisible peut permettre à un attaquant de déduire des informations sur les messages. L'imprévisibilité garantit qu'un adversaire ne peut pas anticiper l'IV avant le chiffrement. Le mécanisme, pas à pas :

1. L'attaquant a vu passer `Cᵢ = AES_K(Pᵢ ⊕ Cᵢ₋₁)` et suppose que `Pᵢ` vaut `G` (un mot de passe probable, par exemple).
2. Il connaît d'avance le prochain vecteur, `V`, et peut faire chiffrer un bloc de son choix : il soumet `G ⊕ Cᵢ₋₁ ⊕ V`.
3. Le chiffrement ajoute `V`, qui s'annule : AES reçoit `G ⊕ Cᵢ₋₁`.
4. Si le résultat est **égal** à `Cᵢ`, l'hypothèse est juste. Sinon, il essaie une autre valeur.

Avec un vecteur imprévisible, l'étape 2 est impossible.

**Pourquoi CBC ne protège pas l'intégrité**

Au déchiffrement, `Pᵢ = AES_K⁻¹(Cᵢ) ⊕ Cᵢ₋₁`. Modifier un bit de `Cᵢ₋₁` a donc deux effets [S2] :

| Bloc | Effet |
|---|---|
| `Pᵢ₋₁` | **Détruit** : devenu illisible |
| `Pᵢ` | **Le même bit**, et lui seul, est inversé |

Essai : dans `compte=000000042` suivi de `montant=00000100`, on modifie un octet du premier bloc chiffré, sans la clé. Le second bloc devient `montant=90000100`. Modifier le **vecteur** produit le même effet sur le premier bloc, cette fois **sans rien détruire** : c'est pourquoi le MAC doit aussi couvrir l'IV.

**Le bourrage et son oracle**

- Nécessite un **padding** (PKCS#7) → risque d'**oracle de padding** (Vaudenay 2002, **POODLE**, **Lucky13**).

Un **oracle de bourrage** existe dès que le serveur réagit différemment selon que le bourrage est correct ou non. Principe, pour le dernier octet d'un bloc :
1. L'attaquant modifie le dernier octet de `Cᵢ₋₁` et envoie le tout. Il recommence avec les 256 valeurs possibles.
2. Pour l'une d'elles, le clair obtenu se termine par `01`, un bourrage valide : la réaction change.
3. Il connaît alors l'octet modifié et le résultat, `01`. Un ou exclusif lui donne le **vrai** octet du clair.
4. Il passe à l'octet précédent, en visant `02 02`, puis `03 03 03`, etc.

Il lui faut au plus 256 essais par octet, au lieu de deviner une clé de 128 bits. POODLE exploite une réaction visible, Lucky13 une différence de **durée** [S7].

- **Non authentifié** : modification possible par *bit-flipping* (inverser un bit de Cᵢ₋₁ inverse le même bit de Pᵢ).
- **Verdict** : ⚠️ legacy. Acceptable **uniquement** en *Encrypt-then-MAC* (CBC + HMAC sur le chiffré). Préférer un AEAD.

#### CTR — Counter

**Définition :** « compteur ». AES ne chiffre **pas** le message : il chiffre une suite de blocs compteurs, tous différents. Les résultats forment un flot de clé, combiné au clair par un ou exclusif [S2]. Le chiffrement par blocs devient ainsi un chiffrement **par flot** : `keystream = AES_K(nonce ‖ compteur)`.

```text
Flot de clé : Sᵢ = AES_K(nonce ‖ compteurᵢ)
Chiffrer :    Cᵢ = Pᵢ ⊕ Sᵢ
Déchiffrer :  Pᵢ = Cᵢ ⊕ Sᵢ
```

```mermaid
flowchart LR
    T1["Nonce + compteur 1"] --> A1["AES (clé K)"] --> S1["Flot 1"] --> X1(("⊕"))
    P1["Clair 1"] --> X1 --> C1["Chiffré 1"]
    T2["Nonce + compteur 2"] --> A2["AES (clé K)"] --> S2["Flot 2"] --> X2(("⊕"))
    P2["Clair 2"] --> X2 --> C2["Chiffré 2"]
```

- **Chiffrer et déchiffrer sont la même opération** : le déchiffrement d'AES n'est jamais utilisé.
- **Parallélisable, pas de bourrage** : chaque bloc se calcule seul, et pour le dernier, incomplet, on jette la fin du flot [S2]. Le chiffré a exactement la taille du clair.
- **Le compteur doit être unique pour toute la vie de la clé**, pas seulement dans un message [S2].

**Réutilisation de nonce = catastrophe.** Avec le même compteur, le flot `S` est le même :
```text
C₁ = P₁ ⊕ S     et     C₂ = P₂ ⊕ S
C₁ ⊕ C₂ = P₁ ⊕ P₂        S a disparu
```
C'est le « two-time pad ». Si l'attaquant connaît ou devine un des deux messages, il lit l'autre, **sans la clé** : c'est ce que montre la partie 6 de l'exercice « Reconstruire les modes ».

**Non authentifié :** inverser un bit de `Cᵢ` inverse le même bit de `Pᵢ`, sans rien détruire autour. C'est encore plus simple à exploiter qu'en CBC.

- **Verdict** : ⚠️ brique de base, pas à utiliser seule. C'est elle qui chiffre dans GCM et dans CCM.

#### XTS — pour les disques (usage spécifique)
XTS (XEX-based Tweaked-codebook mode with ciphertext Stealing) est un mode de chiffrement par blocs normalisé par le NIST (SP 800‑38E) et l’IEEE 1619, conçu pour chiffrer chaque secteur d’un disque dur, SSD ou clé USB de manière indépendante, sans perte de taille et avec accès aléatoire rapide

**Le problème à résoudre :** un secteur de disque a une taille fixe. Il n'y a **aucune place** pour ranger un vecteur ou un tag, et il faut pouvoir lire n'importe quel secteur directement.

**La solution :** une valeur appelée **tweak** (« ajustement »), calculée à partir de la **position** : numéro du secteur, puis numéro du bloc dans le secteur. Elle n'est ni stockée ni secrète, puisqu'on la recalcule. Le bloc est masqué par elle avant **et** après AES, d'où le nom *XOR-Encrypt-XOR* [S8].

```text
Tweak :     Tⱼ = AES_K2(numéro du secteur) ⊗ αʲ      (α : multiplication qui change T à chaque bloc)
Chiffrer :  Cⱼ = AES_K1(Pⱼ ⊕ Tⱼ) ⊕ Tⱼ
```

| Terme | Sens |
|---|---|
| **Deux clés** | `K1` chiffre les données, `K2` calcule le tweak. « XTS-AES 128 » utilise donc **256 bits** de clé |
| **Unité de données** | Le secteur ; au plus 2²⁰ blocs AES [S8] |
| ***Ciphertext stealing*** | « Emprunt de chiffré » : traite un dernier bloc incomplet sans allonger les données [S8] |

**Ce qui se voit malgré tout :** le même contenu, réécrit **au même endroit**, donne le même chiffré. Qui copie le disque deux fois sait quels blocs ont changé.

- Conçu pour le **chiffrement de secteurs de disque** [S8], et pas pour des données en transit : chaque secteur est chiffré selon sa position, sans place pour un IV ni un tag.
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

##### AES-GCM, étape par étape
*Galois/Counter Mode* : le mode **compteur** pour chiffrer, et une multiplication dans un **corps de Galois** pour authentifier. Avec un nonce de 96 bits [S3] :

| Étape | Calcul | Rôle |
|---|---|---|
| 1 | `H = AES_K(0…0)` | Clé d'authentification, dérivée de la clé : **secrète** |
| 2 | `J₀ = nonce ‖ 00000001` | Bloc compteur de départ, réservé au tag |
| 3 | `C = CTR` à partir de `J₀ + 1` | Chiffrement ; seuls les 32 derniers bits augmentent |
| 4 | `S = GHASH_H(AAD, C, longueurs)` | Résume en 128 bits tout ce qui est protégé |
| 5 | `Tag = S ⊕ AES_K(J₀)` | Masque ce résumé, pour que `H` ne puisse pas en être déduit |

```mermaid
flowchart LR
    N["Nonce"] --> CT["Mode CTR (clé K)"]
    P["Clair"] --> CT
    CT --> C["Chiffré"]
    C --> G["GHASH (clé H)"]
    A["AAD"] --> G
    G --> X(("⊕"))
    J["AES du compteur J₀"] --> X
    X --> T["Tag"]
```

- **GHASH** découpe les données en blocs et répète : ajouter le bloc (⊕), multiplier par `H`. Rapide, mais ce n'est **pas** un hachage cryptographique : il n'est sûr que masqué par l'étape 5.
- L'ordre est donc *Encrypt-then-MAC* : le tag porte sur le **chiffré**.
- **Nonce réutilisé** : le masque de l'étape 5 est le même deux fois et s'annule entre les deux tags. L'attaquant peut remonter à `H`, puis fabriquer des tags valides. C'est pire qu'en CTR : on perd **aussi** l'authenticité [S3].
- **Taille d'un message** : au plus 2³⁹ − 256 bits, soit environ 64 Gio [S3], car le compteur n'a que 32 bits.

##### ChaCha20-Poly1305, étape par étape
| Brique | Définition [S5] |
|---|---|
| **ChaCha20** | Chiffrement **par flot**, clé de 256 bits. Il fabrique le flot de clé par morceaux de 64 octets, à partir de la clé, du nonce et d'un compteur |
| **Poly1305** | Code d'authentification **à usage unique** : clé de 32 octets, tag de 16 octets. Une même clé ne doit jamais servir à deux messages |

1. Une clé Poly1305 neuve est calculée à partir de la clé et du nonce.
2. ChaCha20 chiffre le clair, compteur à 1.
3. Poly1305 calcule le tag sur les AAD, le **chiffré** et leurs longueurs.

Réutiliser un nonce redonne la même clé Poly1305 : la règle « usage unique » est violée, avec les mêmes conséquences qu'en GCM.

##### AES-CCM
*Counter with CBC-MAC* : combine le mode CTR, pour chiffrer, et CBC-MAC, pour authentifier [S32]. **CBC-MAC** est un MAC obtenu en ne gardant que le **dernier** bloc d'un chiffrement CBC : il dépend de tout le message. CCM n'a besoin que d'AES dans le sens du chiffrement, ce qui convient aux petits composants.

> **Règle d'or** : **chiffrement = AEAD**. Si vous voyez `AES-CBC` sans HMAC, `AES-CTR` seul ou `AES-ECB` dans un code ou une configuration, c'est une **vulnérabilité**.

#### Assembler chiffrement et MAC : trois approches
Avant les AEAD, on combinait soi-même un chiffrement et un **MAC** (code d'authentification, voir [[MAC_et_derivation_de_cles]]). Trois ordres sont possibles. Ils utilisent les mêmes briques, mais **n'offrent pas la même sécurité** : Bellare et Namprempre les ont comparés en 2000 [S21], Krawczyk en 2001 [S22].

*Section adaptée et traduite de l'article « Authenticated encryption » de Wikipédia (CC BY-SA 4.0) [S16], contrôlée et complétée avec les sources citées. Schémas : WerbSavoir.*

**Légende** : ✅ oui · ❌ non

| | Encrypt-then-MAC (**EtM**) | Encrypt-and-MAC (**E&M**) | MAC-then-Encrypt (**MtE**) |
|---|---|---|---|
| En français | Chiffrer **puis** authentifier | Chiffrer **et** authentifier | Authentifier **puis** chiffrer |
| Le MAC porte sur | Le **chiffré** | Le clair | Le clair |
| Le MAC est envoyé | En clair, à côté du chiffré | En clair, à côté du chiffré | **Chiffré** avec le message |
| Vérification possible avant de déchiffrer | ✅ **Oui** | ❌ Non | ❌ Non |
| Exemple | IPsec ESP [S18], TLS avec l'extension EtM [S17], SSH `-etm` [S25] | SSH d'origine [S20] | TLS jusqu'à la version 1.2, suites CBC [S24] |
| Verdict | ✅ sûr avec un MAC solide | ⚠️ le MAC du clair peut révéler des informations | ⚠️ source de Lucky13 et POODLE [S7] |

##### Encrypt-then-MAC (EtM)
Le clair est chiffré, puis le MAC est calculé sur le **chiffré**. Les deux sont envoyés ensemble.

```mermaid
flowchart LR
    P["Clair"] --> E["Chiffrement"]
    KE(("Clé 1")) --> E
    E --> C["Chiffré"]
    C --> M["MAC"]
    KM(("Clé 2")) --> M
    M --> T["Code MAC"]
    C --> S["Envoi : chiffré + MAC"]
    T --> S
```

- C'est la **seule** des trois approches qui atteint le plus haut niveau de sécurité quel que soit le chiffrement choisi, à condition que le MAC soit « fortement infalsifiable » : personne ne peut produire un nouveau couple message et code valide, même pour un message déjà vu [S16]. Krawczyk arrive à la même conclusion : un protocole qui doit accepter **n'importe quelle** combinaison sûre doit chiffrer d'abord, authentifier ensuite [S22].
- Le destinataire vérifie **avant** de déchiffrer : un paquet falsifié est rejeté tôt, ce qui réduit aussi l'effet d'un déni de service [S18].
- **IPsec** : Wikipédia date l'adoption de 2005 (RFC 4303) [S18]. L'ordre « chiffrer d'abord » figurait déjà dans la version précédente d'ESP, la RFC 2406 [S19].
- **TLS et DTLS** : extension `encrypt_then_mac`, RFC 7366, de **septembre 2014** [S17] (Wikipédia écrit novembre).
- **SSH** : variantes `-etm`, comme `hmac-sha2-256-etm@openssh.com`, ajoutées dans OpenSSH 6.2 [S25].
- **Norme** : Wikipédia présente EtM comme la méthode de l'ISO/IEC 19772:2009, mais indique aussi que cette norme retient **six** mécanismes, dont EtM [S16]. **À VÉRIFIER** : la norme est payante et n'a pas été lue.

Règles d'emploi (avis) : **deux clés distinctes**, et un MAC qui couvre **aussi** le vecteur d'initialisation et les en-têtes. Oublier le vecteur laisse modifier le premier bloc en CBC.

##### Encrypt-and-MAC (E&M)
Le MAC est calculé sur le **clair**, et le clair est chiffré séparément. Le chiffré et le MAC du clair sont envoyés ensemble.

```mermaid
flowchart LR
    P["Clair"] --> E["Chiffrement"]
    KE(("Clé 1")) --> E
    E --> C["Chiffré"]
    P --> M["MAC"]
    KM(("Clé 2")) --> M
    M --> T["Code MAC du clair"]
    C --> S["Envoi : chiffré + MAC"]
    T --> S
```

- Un MAC garantit l'authenticité, **pas le secret**. Calculé sur le clair et envoyé à découvert, il peut trahir une information : le même message donne le même code.
- **SSH** a choisi cette approche à l'origine. Son MAC inclut un **numéro de séquence** [S20] : deux paquets identiques ne donnent donc pas le même code.
- L'approche n'est pas sûre **en général** [S22]. Pour SSH, des chercheurs ont montré que le mécanisme d'origine était défaillant, et que de **légères modifications** permettaient de prouver sa sécurité [S23].

##### MAC-then-Encrypt (MtE)
Le MAC est calculé sur le clair, puis le clair **et** son MAC sont chiffrés ensemble. Seul le chiffré est envoyé : il contient le MAC.

```mermaid
flowchart LR
    P["Clair"] --> M["MAC"]
    KM(("Clé 2")) --> M
    M --> T["Code MAC"]
    P --> A["Clair + MAC + bourrage"]
    T --> A
    A --> E["Chiffrement"]
    KE(("Clé 1")) --> E
    E --> S["Envoi : chiffré seul"]
```

- Avant TLS 1.2, **toutes** les suites SSL et TLS suivaient ce modèle [S16] ; TLS 1.2 a ajouté les suites AEAD [S24], et TLS 1.3 n'utilise plus qu'elles [S27].
- Krawczyk a montré que l'approche n'est pas sûre en général, mais qu'elle l'est avec **CBC** ou un **chiffrement par flot** : les réalisations courantes de SSL semblaient donc protégées [S22].
- Cette conclusion supposait un vecteur d'initialisation **aléatoire**. Or, avant TLS 1.1, le vecteur était le **dernier bloc chiffré** de l'enregistrement précédent, donc connu d'avance [S24]. L'attaque **BEAST** (2011) l'a exploité contre les suites CBC de TLS 1.0 et des versions antérieures [S7].
- En pratique, TLS fait **MAC, puis bourrage, puis chiffrement** [S24] : le bourrage n'est **pas** couvert par le MAC. Une erreur de bourrage peut se distinguer d'une erreur de MAC : c'est l'**oracle de bourrage**. **Lucky Thirteen** (2013) y parvient par la seule mesure du **temps** de réponse, dans TLS 1.1 et 1.2 [S26].

##### Pourquoi l'ordre change tout : la réception
**Encrypt-then-MAC** : on vérifie d'abord.
```mermaid
flowchart LR
    A1["Message reçu"] --> A2{"MAC du chiffré<br/>correct ?"}
    A2 -->|non| A3["Rejet immédiat<br/>rien n'est déchiffré"]
    A2 -->|oui| A4["Déchiffrer"]
    A4 --> A5["Clair authentique"]
```

**MAC-then-Encrypt** : on déchiffre des données que personne n'a encore vérifiées.
```mermaid
flowchart LR
    B1["Déchiffrer"] --> B3{"Bourrage<br/>correct ?"}
    B3 -->|non| B4["Erreur de bourrage"]
    B3 -->|oui| B5{"MAC<br/>correct ?"}
    B5 -->|non| B6["Erreur de MAC"]
    B5 -->|oui| B7["Clair authentique"]
    B4 -.- F["Deux réactions différentes<br/>l'attaquant apprend<br/>quelque chose"]
    B6 -.- F
```

Avec EtM, une seule réponse possible à un message falsifié. Avec MtE, deux erreurs distinctes, par leur texte **ou leur durée** : en les provoquant des milliers de fois, on finit par lire le clair.

##### Et l'AEAD ?
```mermaid
flowchart LR
    P["Clair"] --> X["AEAD<br/>AES-GCM, ChaCha20-Poly1305"]
    K(("Une seule clé")) --> X
    N["Nonce unique"] --> X
    H["En-tête, non chiffré (AAD)"] --> X
    X --> C["Chiffré"]
    X --> T["Tag"]
    H --> S["Envoi : en-tête + nonce + chiffré + tag"]
    N --> S
    C --> S
    T --> S
```

L'AEAD règle la question de l'ordre **dans** l'algorithme : une clé, un appel, une seule erreur. C'est le choix par défaut.

**Quand on hérite de l'existant**
| Situation | Conduite |
|---|---|
| TLS 1.2 avec suites CBC | Les désactiver. À défaut, l'IETF demande de ne pas les employer **sans** l'extension `encrypt_then_mac` [S28] |
| SSH | Préférer les MAC en `-etm`, que la documentation d'OpenSSH recommande [S29] |
| SSH, ChaCha20-Poly1305 ou CBC en EtM | Appliquer aussi le correctif de l'attaque **Terrapin** (« strict kex ») [S30] |
| Code maison en CBC + HMAC | Vérifier l'ordre, puis migrer vers un AEAD |

**Terrapin** rappelle une limite : EtM protège **chaque message**, pas la **suite** des messages. Un attaquant placé sur le chemin pouvait supprimer des messages au début de la session sans être détecté [S30].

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
| Sans AEAD : chiffrer puis authentifier, avec deux clés distinctes | Essentiel | Avis | [S22] |
| TLS 1.2 : pas de suite CBC sans `encrypt_then_mac` | Essentiel | Recommandation | [S28] |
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

### Comparer les trois approches
Paquets : `python3`, `python3-cryptography`. Tout se passe en mémoire, sans réseau.

**`ordre_mac.py`**
```python
import collections, hashlib, hmac, os
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
KE, KM = os.urandom(32), os.urandom(32)                      # deux clés distinctes : chiffrement et MAC
dechiffrements = 0
mac = lambda d: hmac.new(KM, d, hashlib.sha256).digest()
def chiffre(d):
    iv = os.urandom(16); p = padding.PKCS7(128).padder(); e = Cipher(algorithms.AES(KE), modes.CBC(iv)).encryptor()
    return iv + e.update(p.update(d) + p.finalize()) + e.finalize()
def dechiffre(c):
    global dechiffrements; dechiffrements += 1
    e = Cipher(algorithms.AES(KE), modes.CBC(c[:16])).decryptor(); u = padding.PKCS7(128).unpadder()
    return u.update(e.update(c[16:]) + e.finalize()) + u.finalize()      # ValueError si le bourrage est faux
def ouvre_mte(c):                                            # MAC-then-Encrypt, avec des erreurs trop bavardes
    try: d = dechiffre(c)
    except ValueError: return "bourrage invalide"
    return "accepté" if hmac.compare_digest(mac(d[:-32]), d[-32:]) else "MAC invalide"
def ouvre_etm(c, t):                                         # Encrypt-then-MAC : vérifier d'abord
    return "accepté : " + dechiffre(c).decode() if hmac.compare_digest(mac(c), t) else "refusé"
def alteres(c):                                              # 255 variantes d'un seul octet de l'avant-dernier bloc
    for x in range(1, 256): b = bytearray(c); b[-17] ^= x; yield bytes(b)

m = b"virement=0100"
print("Encrypt-and-MAC, même message deux fois, MAC identiques :", mac(m) == mac(m))
c1, c2 = chiffre(m), chiffre(m)
print("Encrypt-then-MAC, même message deux fois, MAC identiques :", mac(c1) == mac(c2))
c = chiffre(m + mac(m)); print("MAC-then-Encrypt, original :", ouvre_mte(c))
print("MAC-then-Encrypt, 255 modifications :", dict(collections.Counter(map(ouvre_mte, alteres(c)))))
c = chiffre(m); t = mac(c); print("Encrypt-then-MAC, original :", ouvre_etm(c, t))
dechiffrements = 0
print("Encrypt-then-MAC, 255 modifications :", dict(collections.Counter(ouvre_etm(x, t) for x in alteres(c))), "| déchiffrements effectués :", dechiffrements)
```

```bash
python3 ordre_mac.py
```
**Résultat obtenu lors de l'essai** (2026-12-30, `cryptography` 50.0.2)
```text
Encrypt-and-MAC, même message deux fois, MAC identiques : True
Encrypt-then-MAC, même message deux fois, MAC identiques : False
MAC-then-Encrypt, original : accepté
MAC-then-Encrypt, 255 modifications : {'bourrage invalide': 254, 'MAC invalide': 1}
Encrypt-then-MAC, original : accepté : virement=0100
Encrypt-then-MAC, 255 modifications : {'refusé': 255} | déchiffrements effectués : 0
```

3. En *MAC-then-Encrypt*, pourquoi **une** modification sur 255 donne-t-elle une erreur différente ?
4. Que ferait un serveur qui renvoie ces deux messages au client ?
5. Pourquoi zéro déchiffrement en *Encrypt-then-MAC* ?

*Réponses :* 3. Pour une seule valeur, le dernier octet devient `01`, un bourrage valide d'un octet ; le contrôle va alors jusqu'au MAC, qui échoue. 4. Il servirait d'oracle : l'attaquant en déduit un octet du clair, puis recommence avec le suivant. 5. Le MAC du chiffré est faux dès le premier contrôle, et le programme s'arrête là.

### Reconstruire les modes
Le script n'utilise que deux briques : AES sur **un** bloc et le ou exclusif. Il reconstruit chaque mode avec les formules de cette fiche, puis compare aux exemples publiés par le NIST [S2] ou à la bibliothèque. Il sert à **comprendre** : ne jamais l'employer pour protéger des données.

**`modes_pas_a_pas.py`**
```python
# modes_pas_a_pas.py : chaque mode est reconstruit avec AES sur UN bloc et le « ou exclusif », puis comparé au NIST ou à la bibliothèque
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
h = bytes.fromhex
xor = lambda a, b: bytes(x ^ y for x, y in zip(a, b))
blocs = lambda d: [d[i:i + 16] for i in range(0, len(d), 16)]
def aes(k, b, inverse=False):                                 # la seule brique : AES sur un bloc de 16 octets
    c = Cipher(algorithms.AES(k), modes.ECB()); o = c.decryptor() if inverse else c.encryptor()
    return o.update(b) + o.finalize()

def ecb(k, p): return b"".join(aes(k, x) for x in blocs(p))
def cbc(k, iv, p):
    prec, r = iv, []
    for x in blocs(p): prec = aes(k, xor(x, prec)); r.append(prec)
    return b"".join(r)
def cbc_inverse(k, iv, c):
    return b"".join(xor(aes(k, x, True), prec) for x, prec in zip(blocs(c), [iv] + blocs(c)))
def ctr(k, t1, p, bits=128):                                  # t1 : premier bloc compteur ; seuls les « bits » de droite augmentent
    n, m = int.from_bytes(t1, "big"), 1 << bits
    return b"".join(xor(x, aes(k, (n - n % m + (n + i) % m).to_bytes(16, "big"))) for i, x in enumerate(blocs(p)))
def bourre(d): n = 16 - len(d) % 16; return d + bytes([n]) * n    # PKCS#7
def mult(x, y):                                               # produit dans le corps à 2^128 éléments utilisé par GHASH
    z = 0
    for i in range(127, -1, -1):
        if x >> i & 1: z ^= y
        y = y >> 1 ^ (0xe1 << 120 if y & 1 else 0)
    return z
def gcm(k, nonce, p, aad):
    H, j0 = int.from_bytes(aes(k, bytes(16)), "big"), nonce + h("00000001")
    c = ctr(k, (int.from_bytes(j0, "big") + 1).to_bytes(16, "big"), p, 32); zero = lambda d: d + bytes(-len(d) % 16); y = 0
    for b in blocs(zero(aad) + zero(c) + (8 * len(aad)).to_bytes(8, "big") + (8 * len(c)).to_bytes(8, "big")): y = mult(y ^ int.from_bytes(b, "big"), H)
    return c, xor(y.to_bytes(16, "big"), aes(k, j0))
def xts(k1, k2, secteur, p):
    t, r = int.from_bytes(aes(k2, secteur.to_bytes(16, "little")), "little"), []
    for x in blocs(p):
        T = t.to_bytes(16, "little"); r.append(xor(aes(k1, xor(x, T)), T)); t = t << 1 & (1 << 128) - 1 ^ (0x87 if t >> 127 else 0)
    return b"".join(r)

K, P = h("2b7e151628aed2a6abf7158809cf4f3c"), h("6bc1bee22e409f96e93d7e117393172aae2d8a571e03ac9c9eb76fac45af8e51")       # exemples du NIST, SP 800-38A
IV, T1 = h("000102030405060708090a0b0c0d0e0f"), h("f0f1f2f3f4f5f6f7f8f9fafbfcfdfeff")
print("== 1. Formules comparées aux valeurs du NIST")
print("ECB :", ecb(K, P) == h("3ad77bb40d7a3660a89ecaf32466ef97f5d3d58503b9699de785895a96fdbaaf"))
print("CBC :", cbc(K, IV, P) == h("7649abac8119b246cee98e9b12e9197d5086cb9b507219ee95db113a917678b2"), "| retour au clair :", cbc_inverse(K, IV, cbc(K, IV, P)) == P)
print("CTR :", ctr(K, T1, P) == h("874d6191b620e3261bef6864990db6ce9806f66b7970fdff8617187bb9fffdff"))
print("== 2. Formules comparées à la bibliothèque")
n, k2, d = os.urandom(12), os.urandom(16), os.urandom(53)
print("GCM :", b"".join(gcm(K, n, d, b"en-tete")) == AESGCM(K).encrypt(n, d, b"en-tete"))
e = Cipher(algorithms.AES(K + k2), modes.XTS((7).to_bytes(16, "little"))).encryptor(); print("XTS :", xts(K, k2, 7, P * 4) == e.update(P * 4) + e.finalize())
print("== 3. Bourrage PKCS#7")
for m in (b"virement=0100", b"0123456789abcdef"): b = bourre(m); print(f"{len(m)} octets -> {len(b)} : ajout de {len(b) - len(m)} octets {b[-1]:02x}")
print("== 4. ECB et CBC, trois blocs de clair identiques")
m = b"SOLDE=0000000001" * 3
print("ECB :", " ".join(x.hex()[:8] for x in blocs(ecb(K, m)))); print("CBC :", " ".join(x.hex()[:8] for x in blocs(cbc(K, IV, m))))
print("== 5. CBC : un bit modifié dans le premier bloc chiffré")
m = b"compte=000000042montant=00000100"; c = bytearray(cbc(K, IV, m)); c[8] ^= ord("0") ^ ord("9"); r = cbc_inverse(K, IV, bytes(c))
print("bloc 1 :", "détruit" if r[:16] != m[:16] else "intact", "| bloc 2 :", r[16:].decode())
print("== 6. CTR : le même compteur pour deux messages")
a, b = b"mot de passe=ete", b"message connu 01"; ca, cb = ctr(K, T1, a), ctr(K, T1, b)
print("sans la clé :", xor(xor(ca, cb), b).decode())
```

```bash
python3 modes_pas_a_pas.py
```
**Résultat obtenu lors de l'essai** (2026-12-30, `cryptography` 50.0.2)
```text
== 1. Formules comparées aux valeurs du NIST
ECB : True
CBC : True | retour au clair : True
CTR : True
== 2. Formules comparées à la bibliothèque
GCM : True
XTS : True
== 3. Bourrage PKCS#7
13 octets -> 16 : ajout de 3 octets 03
16 octets -> 32 : ajout de 16 octets 10
== 4. ECB et CBC, trois blocs de clair identiques
ECB : a9cd5cd3 a9cd5cd3 a9cd5cd3
CBC : c9fd2f6b ecdf9875 1e35f229
== 5. CBC : un bit modifié dans le premier bloc chiffré
bloc 1 : détruit | bloc 2 : montant=90000100
== 6. CTR : le même compteur pour deux messages
sans la clé : mot de passe=ete
```

6. Pourquoi un clair de 16 octets donne-t-il 32 octets en CBC ?
7. Dans la partie 5, comment un contrôle du premier bloc trahirait-il la modification ? Est-ce une protection suffisante ?
8. Dans la partie 6, que connaît l'attaquant, et que ne connaît-il pas ?

*Réponses :* 6. Le bourrage ajoute toujours au moins un octet : ici, un bloc entier. 7. Le numéro de compte est devenu illisible ; mais ce n'est pas un contrôle fiable, et modifier l'IV ne détruirait rien. 8. Il connaît les deux chiffrés et **un** des deux messages ; il ignore la clé et le flot.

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
- [S16] *Authenticated encryption*, Wikipédia (en), CC BY-SA 4.0, version page consultée, 2026-12-30 — https://en.wikipedia.org/wiki/Authenticated_encryption
- [S17] *RFC 7366 - Encrypt-then-MAC for TLS and DTLS*, IETF, version Standards Track, 2014-09 — https://www.rfc-editor.org/rfc/rfc7366.txt
- [S18] *RFC 4303 - IP Encapsulating Security Payload (ESP)*, IETF, version Standards Track, 2005-12 — https://www.rfc-editor.org/rfc/rfc4303.txt
- [S19] *RFC 2406 - IP Encapsulating Security Payload (ESP), remplacée par la RFC 4303*, IETF, version obsolète, 1998-11 — https://www.rfc-editor.org/rfc/rfc2406.txt
- [S20] *RFC 4253 - SSH Transport Layer Protocol*, IETF, version Standards Track, 2006-01 — https://www.rfc-editor.org/rfc/rfc4253.txt
- [S21] *Authenticated Encryption - Relations among notions and analysis of the generic composition paradigm (résumé)*, IACR ePrint, Bellare et Namprempre, version 2000/025, rév. 2007-07-15, 2000-05-29 — https://eprint.iacr.org/2000/025
- [S22] *The order of encryption and authentication for protecting communications (résumé)*, IACR ePrint, Krawczyk, version 2001/045, 2001-06-06 — https://eprint.iacr.org/2001/045
- [S23] *Breaking and Provably Repairing the SSH Authenticated Encryption Scheme (résumé)*, IACR ePrint, Bellare, Kohno et Namprempre, version 2002/078, rév. 2004-03-30, 2002-06-18 — https://eprint.iacr.org/2002/078
- [S24] *RFC 5246 - TLS 1.2*, IETF, version obsolète, remplacée par la RFC 8446, 2008-08 — https://www.rfc-editor.org/rfc/rfc5246.txt
- [S25] *OpenSSH 6.2 - notes de version*, OpenSSH, version 6.2, 2026-12-30 — https://www.openssh.com/txt/release-6.2
- [S26] *Lucky Thirteen - Breaking the TLS and DTLS Record Protocols*, Royal Holloway, University of London, version page du 2013-02-04, 2013-02-04 — https://www.isg.rhul.ac.uk/tls/Lucky13.html
- [S27] *RFC 8446 - TLS 1.3*, IETF, version Standards Track, 2018-08 — https://www.rfc-editor.org/rfc/rfc8446.txt
- [S28] *RFC 9325 - Recommendations for Secure Use of TLS and DTLS*, IETF, version BCP 195, 2022-11 — https://www.rfc-editor.org/rfc/rfc9325.txt
- [S29] *sshd_config(5)*, OpenBSD, version page consultée, 2026-12-30 — https://man.openbsd.org/sshd_config
- [S30] *Terrapin Attack*, Ruhr-Universität Bochum, version page consultée, 2026-12-30 — https://terrapin-attack.com/
- [S31] *RFC 5652 - Cryptographic Message Syntax (CMS), section 6.3*, IETF, version Standards Track, 2009-09 — https://www.rfc-editor.org/rfc/rfc5652.txt
- [S32] *SP 800-38C - The CCM Mode for Authentication and Confidentiality*, NIST, version SP 800-38C, 2004-05 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38c.pdf
