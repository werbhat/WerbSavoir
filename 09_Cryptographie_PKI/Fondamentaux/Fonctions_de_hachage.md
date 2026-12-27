---
id: SAV-09-002
titre: Fonctions de hachage
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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

> **Pentest** : API qui signe les paramètres avec `md5(secret + params)`.

#### Usages typiques

- Vérifier l'intégrité d'un fichier téléchargé (contre la corruption — **contre un attaquant, seule une signature protège**).
- Briques internes des signatures, MAC, KDF, PRNG.
- Engagement (commitment), arbres de Merkle (Git, blockchain, Certificate Transparency).
- ⚠️ **Pas** pour stocker des mots de passe (trop rapide) → [[MAC_et_derivation_de_cles]].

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
