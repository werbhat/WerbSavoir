---
id: SAV-09-033
titre: Attaques célèbres contre la cryptographie et leurs leçons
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
  - titre: "RFC 7465 - Prohibiting RC4 Cipher Suites"
    organisme: IETF
    version: "Standards Track"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7465.txt
  - titre: "EFF DES Cracker machine brings honesty to crypto debate"
    organisme: EFF
    version: "page consultée"
    date: 1998-07-17
    url: https://w2.eff.org/Privacy/Crypto/Crypto_misc/DESCracker/HTML/19980716_eff_descracker_pressrel.html
  - titre: "Weaknesses in the Key Scheduling Algorithm of RC4"
    organisme: Fluhrer, Mantin, Shamir
    version: "article"
    date: 2001
    url: https://www.cs.cornell.edu/people/egs/615/rc4_ksaproc.pdf
  - titre: "RFC 7457 - Summarizing Known Attacks on TLS and DTLS"
    organisme: IETF
    version: "Informational"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7457.txt
  - titre: "DSA-1571-1 - openssl, predictable random number generator"
    organisme: Debian
    version: "DSA-1571-1"
    date: 2008-05-13
    url: https://www.debian.org/security/2008/dsa-1571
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
  - titre: "The Heartbleed Bug"
    organisme: heartbleed.com
    version: "page consultée"
    date: 2026-12-26
    url: https://heartbleed.com/
  - titre: "CVE-2015-0204 (FREAK)"
    organisme: CVE Program
    version: "page consultée"
    date: 2015-01
    url: https://www.cve.org/CVERecord?id=CVE-2015-0204
  - titre: "Weak Diffie-Hellman and the Logjam Attack"
    organisme: weakdh.org
    version: "page consultée"
    date: 2026-12-26
    url: https://weakdh.org/
  - titre: "The DROWN Attack"
    organisme: drownattack.com
    version: "page consultée"
    date: 2026-12-26
    url: https://drownattack.com/
  - titre: "Sweet32: Birthday attacks on 64-bit block ciphers"
    organisme: Inria
    version: "page consultée"
    date: 2026-12-26
    url: https://sweet32.info/
  - titre: "CVE-2017-15361 (ROCA), bibliothèque RSA d'Infineon"
    organisme: CVE Program
    version: "page consultée"
    date: 2017-10-16
    url: https://www.cve.org/CVERecord?id=CVE-2017-15361
  - titre: "KRACK Attacks: Breaking WPA2"
    organisme: KU Leuven
    version: "page consultée"
    date: 2026-12-26
    url: https://www.krackattacks.com/
  - titre: "The ROBOT Attack"
    organisme: robotattack.org
    version: "page consultée"
    date: 2026-12-26
    url: https://robotattack.org/
  - titre: "SHA-1 is a Shambles"
    organisme: Leurent et Peyrin
    version: "page consultée"
    date: 2026-12-26
    url: https://sha-mbles.github.io/
  - titre: "EFAIL"
    organisme: efail.de
    version: "page consultée"
    date: 2026-12-26
    url: https://efail.de/
  - titre: "Dragonblood: Analysing WPA3's Dragonfly Handshake"
    organisme: Vanhoef et Ronen
    version: "page consultée"
    date: 2026-12-26
    url: https://wpa3.mathyvanhoef.com/
  - titre: "TPM-Fail"
    organisme: tpm.fail
    version: "page consultée"
    date: 2026-12-26
    url: https://tpm.fail/
  - titre: "Zerologon - Unauthenticated domain controller compromise"
    organisme: Secura
    version: "livre blanc"
    date: 2026-12-26
    url: https://www.secura.com/uploads/whitepapers/Zerologon.pdf
  - titre: "Psychic Signatures in Java (CVE-2022-21449)"
    organisme: Neil Madden
    version: "page consultée"
    date: 2022-04-19
    url: https://neilmadden.blog/2022/04/19/psychic-signatures-in-java/
  - titre: "Terrapin Attack"
    organisme: Ruhr-Universität Bochum
    version: "page consultée"
    date: 2026-12-26
    url: https://terrapin-attack.com/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Attaques célèbres contre la cryptographie et leurs leçons

## L'essentiel en 3 lignes
- Les algorithmes modernes résistent ; ce sont les **implémentations, les modes et les clés** qui cèdent.
- Les mêmes erreurs reviennent : aléa pauvre, nonce réutilisé, message d'erreur trop bavard, ancien protocole actif.
- Chaque attaque a produit une **règle simple** encore valable.

## Fonctionnement
Lecture conseillée : pour chaque ligne, cherchez si le même défaut existe chez vous.

### Attaques célèbres — ce qu'elles enseignent

| Année | Nom | Cible | Leçon | Source |
|---|---|---|---|---|
| 1998 | **Bleichenbacher** | RSA PKCS#1 v1.5 | Les messages d'erreur sont des oracles → OAEP, erreurs uniformes | [S1] |
| 1998 | EFF **Deep Crack** | DES | Clé de 56 bits retrouvée en 56 heures | [S3] |
| 2001 | **WEP** (Fluhrer-Mantin-Shamir) | RC4, clé secrète accolée à un IV connu | Ne pas bricoler l'usage d'un algorithme | [S4] |
| 2002 | **Vaudenay** | CBC + padding | Authentifier avant de déchiffrer (EtM / AEAD) | [S5] |
| 2008 | **Debian OpenSSL** | PRNG | L'aléa est critique : clés à régénérer | [S6] |
| 2008 | Certificat d'AC forgé (MD5) | MD5 | Collision à préfixe choisi = fausse autorité de certification | [S7] |
| 2011 | **BEAST** | TLS 1.0 CBC | IV prévisible | [S5] |
| 2012 | **Flame** | MD5 | Variante inconnue d'une collision, découverte dans un logiciel espion | [S8] |
| 2013 | **Lucky13** | TLS CBC | Canaux temporels sur MAC-then-Encrypt | [S5] |
| 2014 | **Heartbleed** (CVE-2014-0160) | OpenSSL | Bug mémoire → fuite des clés privées ; la crypto ne protège pas d'un mauvais code | [S9] |
| 2014 | **POODLE** | SSL 3.0 | Repli de version (downgrade) | [S5] |
| 2015 | **FREAK / Logjam** | Suites « export » RSA/DH | La crypto affaiblie volontairement revient hanter tout le monde | [S10] [S11] |
| 2016 | **DROWN** | SSLv2 | Un vieux protocole encore activé compromet le TLS moderne | [S12] |
| 2016 | **Sweet32** | 3DES, Blowfish | Blocs de 64 bits : témoin de session récupéré après 785 Go | [S13] |
| 2017 | **ROCA** | Puces Infineon | Génération de premiers RSA biaisée | [S14] |
| 2017 | **KRACK** | WPA2 | Réinstallation de clé → réutilisation de nonce | [S15] |
| 2017 | **ROBOT** | RSA PKCS#1 v1.5 (TLS) | Bleichenbacher, 19 ans plus tard | [S16] |
| 2017 / 2020 | **SHAttered / Shambles** | SHA-1 | Première collision, puis collision à préfixe choisi | [S1] [S17] |
| 2018 | **EFAIL** | PGP / S/MIME | Pas d'intégrité = exfiltration du clair | [S18] |
| 2019 | **Dragonblood** | WPA3-SAE | Canaux auxiliaires dans les implémentations | [S19] |
| 2019 | **TPM-Fail** | ECDSA dans des TPM | Fuite temporelle pendant la signature | [S20] |
| 2020 | **Zerologon** (CVE-2020-1472) | Netlogon AES-CFB8 | **IV fixé à zéro** → chaque essai réussit pour 1 clé de session sur 256 | [S21] |
| 2022 | **Psychic Signatures** (CVE-2022-21449) | ECDSA en Java | Signature `(r=0, s=0)` acceptée → toujours vérifier les bornes | [S22] |
| 2023 | **Terrapin** | SSH | Troncature de la négociation | [S23] |

> **Moralité** : les algorithmes modernes résistent ; ce qui casse, ce sont les **implémentations**, les **modes**, les **nonces**, l'**aléa**, les **replis vers le legacy** et la **gestion des clés**.

## Risques et attaques
- **Oublier une vieille version** : elle affaiblit aussi les échanges modernes.
- **Corriger l'algorithme mais pas la clé** : après une fuite de clé, il faut la remplacer, pas seulement mettre à jour.
- **Se croire à l'abri** car « personne n'a la clé » : plusieurs de ces attaques n'en ont pas besoin.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser un chiffrement authentifié | Essentiel | Recommandation | [S1] |
| Ne plus employer RC4 dans TLS | Essentiel | Norme | [S2] |
| Tenir à jour les bibliothèques cryptographiques | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `python3`.

```bash
python3 - <<'P'
# Nonce réutilisé avec un chiffrement par flot : le XOR des chiffrés donne le XOR des clairs
import os
flot=os.urandom(16); a=b"attaque a l aube"; b=b"retraite ce soir"
x=lambda p,q: bytes(i^j for i,j in zip(p,q))
c1,c2=x(a,flot),x(b,flot)
print("clair 2 retrouvé sans la clé :", x(x(c1,c2),a))
P
```

1. De quoi l'attaquant avait-il besoin ? Reliez cela à KRACK et au WEP.
2. Quel mécanisme évite ce problème ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[Modes_de_chiffrement_et_AEAD]]
- [[Generation_d_alea]]
- [[Algorithmes_obsoletes_et_audit_cryptographique]]
- [[Protocoles_cryptographiques]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *RFC 7465 - Prohibiting RC4 Cipher Suites*, IETF, version Standards Track, 2015-02 — https://www.rfc-editor.org/rfc/rfc7465.txt
- [S3] *EFF DES Cracker machine brings honesty to crypto debate*, EFF, version page consultée, 1998-07-17 — https://w2.eff.org/Privacy/Crypto/Crypto_misc/DESCracker/HTML/19980716_eff_descracker_pressrel.html
- [S4] *Weaknesses in the Key Scheduling Algorithm of RC4*, Fluhrer, Mantin, Shamir, version article, 2001 — https://www.cs.cornell.edu/people/egs/615/rc4_ksaproc.pdf
- [S5] *RFC 7457 - Summarizing Known Attacks on TLS and DTLS*, IETF, version Informational, 2015-02 — https://www.rfc-editor.org/rfc/rfc7457.txt
- [S6] *DSA-1571-1 - openssl, predictable random number generator*, Debian, version DSA-1571-1, 2008-05-13 — https://www.debian.org/security/2008/dsa-1571
- [S7] *MD5 considered harmful today*, Sotirov, Stevens et al., version page consultée, 2008-12-30 — https://www.win.tue.nl/hashclash/rogue-ca/
- [S8] *Counter-cryptanalysis (ePrint 2013/358)*, Marc Stevens, IACR, version résumé, 2013-06 — https://eprint.iacr.org/2013/358
- [S9] *The Heartbleed Bug*, heartbleed.com, version page consultée, 2026-12-26 — https://heartbleed.com/
- [S10] *CVE-2015-0204 (FREAK)*, CVE Program, version page consultée, 2015-01 — https://www.cve.org/CVERecord?id=CVE-2015-0204
- [S11] *Weak Diffie-Hellman and the Logjam Attack*, weakdh.org, version page consultée, 2026-12-26 — https://weakdh.org/
- [S12] *The DROWN Attack*, drownattack.com, version page consultée, 2026-12-26 — https://drownattack.com/
- [S13] *Sweet32: Birthday attacks on 64-bit block ciphers*, Inria, version page consultée, 2026-12-26 — https://sweet32.info/
- [S14] *CVE-2017-15361 (ROCA), bibliothèque RSA d'Infineon*, CVE Program, version page consultée, 2017-10-16 — https://www.cve.org/CVERecord?id=CVE-2017-15361
- [S15] *KRACK Attacks: Breaking WPA2*, KU Leuven, version page consultée, 2026-12-26 — https://www.krackattacks.com/
- [S16] *The ROBOT Attack*, robotattack.org, version page consultée, 2026-12-26 — https://robotattack.org/
- [S17] *SHA-1 is a Shambles*, Leurent et Peyrin, version page consultée, 2026-12-26 — https://sha-mbles.github.io/
- [S18] *EFAIL*, efail.de, version page consultée, 2026-12-26 — https://efail.de/
- [S19] *Dragonblood: Analysing WPA3's Dragonfly Handshake*, Vanhoef et Ronen, version page consultée, 2026-12-26 — https://wpa3.mathyvanhoef.com/
- [S20] *TPM-Fail*, tpm.fail, version page consultée, 2026-12-26 — https://tpm.fail/
- [S21] *Zerologon - Unauthenticated domain controller compromise*, Secura, version livre blanc, 2026-12-26 — https://www.secura.com/uploads/whitepapers/Zerologon.pdf
- [S22] *Psychic Signatures in Java (CVE-2022-21449)*, Neil Madden, version page consultée, 2022-04-19 — https://neilmadden.blog/2022/04/19/psychic-signatures-in-java/
- [S23] *Terrapin Attack*, Ruhr-Universität Bochum, version page consultée, 2026-12-26 — https://terrapin-attack.com/
