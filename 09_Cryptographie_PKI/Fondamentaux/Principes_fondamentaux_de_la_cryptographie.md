---
id: SAV-09-031
titre: Principes fondamentaux de la cryptographie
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
  - titre: "SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management"
    organisme: NIST
    version: "Rev. 5"
    date: 2020-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Principes fondamentaux de la cryptographie

## L'essentiel en 3 lignes
- La cryptographie répond à plusieurs objectifs distincts : **confidentialité, intégrité, authenticité, non-répudiation**.
- La sécurité repose sur le **secret de la clé**, jamais sur celui de l'algorithme.
- La robustesse se mesure en **bits de sécurité** ; une même taille de clé ne vaut pas la même chose d'une famille à l'autre.

## Fonctionnement
Cette fiche pose le vocabulaire utilisé par toutes les autres. Lisez-la en premier.

### Pourquoi la cryptographie ? Les objectifs de sécurité

La cryptographie ne sert pas qu'à « cacher ». Elle répond à **plusieurs objectifs distincts**, et chaque outil n'en couvre qu'une partie :

| Objectif | Question posée | Outil cryptographique |
|---|---|---|
| **Confidentialité** | Qui peut lire ? | Chiffrement (symétrique / asymétrique) |
| **Intégrité** | Le message a-t-il été modifié ? | Hachage, MAC, signature, AEAD |
| **Authenticité** (de l'origine) | Qui l'a envoyé ? | MAC (secret partagé), signature (clé privée) |
| **Non-répudiation** | L'émetteur peut-il nier ? | Signature numérique **uniquement** |
| **Authentification** (d'une entité) | Est-ce bien vous ? | Défi-réponse, certificats, protocoles (Kerberos, TLS mutuel) |

> ⚠️ **Erreur classique** : penser que *chiffrer* garantit l'*intégrité*. Un chiffrement non authentifié (AES-CBC, AES-CTR seuls) peut être **modifié par un attaquant sans connaître la clé** (bit-flipping, padding oracle). C'est pourquoi on utilise aujourd'hui l'**AEAD** (voir [[Modes_de_chiffrement_et_AEAD]]).

> ⚠️ **Autre erreur** : un **MAC** ne fournit **pas** la non-répudiation, car les deux parties connaissent la même clé ; l'une ou l'autre a pu produire le MAC.

### Vocabulaire et principes fondamentaux

#### Les termes à maîtriser

- **Clair (plaintext)** : la donnée d'origine.
- **Chiffré (ciphertext)** : la donnée transformée, illisible sans la clé.
- **Chiffrer / déchiffrer** : opérations avec la clé. *(« Crypter » est un anglicisme impropre ; « décrypter » = retrouver le clair **sans** la clé, c'est-à-dire casser.)*
- **Clé** : le secret (ou la paire de clés) qui paramètre l'algorithme.
- **Algorithme / primitive** : la brique mathématique (AES, SHA-256, RSA…).
- **Schéma / construction** : l'assemblage de primitives pour un usage (AES-GCM, RSA-OAEP, HMAC…).
- **Protocole** : l'enchaînement d'échanges (TLS, SSH, Kerberos…).
- **Suite cryptographique (cipher suite)** : la combinaison négociée dans un protocole.
- **IV / Nonce** : valeur publique, unique (et parfois imprévisible) utilisée à chaque chiffrement.
- **Sel (salt)** : valeur aléatoire publique ajoutée avant hachage d'un mot de passe.

#### Le principe de Kerckhoffs (XIXᵉ siècle)

> *La sécurité d'un système doit reposer uniquement sur le secret de la clé, pas sur le secret de l'algorithme.*

Conséquences :
- **Ne jamais** utiliser d'algorithme « maison » ou propriétaire secret (cf. CSS des DVD, Crypto-1 des cartes MIFARE Classic, A5/1 GSM : tous cassés après rétro-ingénierie).
- Utiliser des algorithmes **publics, standardisés et analysés** pendant des années.

#### Le niveau de sécurité en bits

On exprime la robustesse en **bits de sécurité** : *n* bits = l'attaque la plus efficace connue coûte ≈ 2ⁿ opérations. Les équivalences ci-dessous viennent du NIST [S2].

| Bits de sécurité | Statut | Symétrique | Hachage (collision) | RSA / DH | Courbe elliptique |
|---|---|---|---|---|---|
| ≤ 80 | ❌ Interdit | 3DES 2 clés | SHA-1 (collision en ≈ 2⁶³ calculs [S1]) | 1024 | 160 |
| 112 | ⚠️ Minimum transitoire (→ 2030) | 3DES 3 clés | SHA-224 | 2048 | 224 |
| **128** | ✅ Standard actuel | **AES-128** | **SHA-256** | **3072** | **256 (P-256, X25519)** |
| 192 | ✅ Élevé | AES-192 | SHA-384 | 7680 | 384 (P-384) |
| 256 | ✅ Très élevé / long terme | **AES-256** | SHA-512 | 15360 | 512/521 (P-521) |

> **À ne pas confondre avec un seuil recommandé** : la ligne « 128 » vaut comme équivalence de calcul. Pour les courbes, l'ANSSI recommande depuis décembre 2026 **384 bits au moins** [S3].

> **Lecture** : une clé RSA-2048 n'offre qu'environ **112 bits** de sécurité ; une clé AES-128 en offre **128**. La taille de clé n'est **pas** comparable d'une famille à l'autre.

#### Les modèles d'attaque

Du plus faible au plus fort pour l'attaquant :
1. **Chiffré seul** (ciphertext-only) : l'attaquant n'a que des chiffrés.
2. **Clair connu** (known-plaintext) : il connaît des couples clair/chiffré.
3. **Clair choisi** (CPA) : il peut faire chiffrer ce qu'il veut → un bon chiffrement doit être **IND-CPA** (indistinguable).
4. **Chiffré choisi** (CCA2) : il peut faire déchiffrer ce qu'il veut (sauf la cible) → exigence moderne : **IND-CCA2**, atteinte par l'AEAD, RSA-OAEP, ML-KEM.

> **Côté pentest** : un **oracle de padding**, un message d'erreur différent, un temps de réponse variable… transforment un serveur en « oracle de déchiffrement » → attaque CCA.

### Glossaire

| Terme | Définition |
|---|---|
| **AAD** | *Additional Authenticated Data* : données authentifiées mais non chiffrées dans un AEAD |
| **AEAD** | Chiffrement authentifié avec données associées |
| **AC / CA** | Autorité de certification |
| **CBOM** | *Cryptographic Bill of Materials* : inventaire des usages cryptographiques |
| **CRL** | Liste de révocation de certificats |
| **CRQC** | Ordinateur quantique capable de casser la cryptographie actuelle |
| **CSPRNG** | Générateur pseudo-aléatoire cryptographiquement sûr |
| **CSR** | *Certificate Signing Request*, demande de certificat |
| **DEK / KEK** | Clé de chiffrement de données / clé de chiffrement de clés |
| **ECDHE** | Diffie-Hellman éphémère sur courbes elliptiques |
| **EtM** | *Encrypt-then-MAC* |
| **HSM** | *Hardware Security Module*, boîtier matériel protégeant les clés |
| **IV** | Vecteur d'initialisation |
| **KDF** | Fonction de dérivation de clé |
| **KEM** | *Key Encapsulation Mechanism* (ex. ML-KEM) |
| **MAC** | Code d'authentification de message |
| **mTLS** | TLS avec authentification mutuelle par certificats |
| **Nonce** | *Number used once* : valeur qui ne doit jamais être réutilisée avec la même clé |
| **OCSP** | Protocole de vérification en ligne de la révocation |
| **PAKE** | Échange de clés authentifié par mot de passe (SAE, OPAQUE) |
| **PFS** | *Perfect Forward Secrecy* — confidentialité persistante |
| **PKI / IGC** | Infrastructure de gestion de clés |
| **PQC** | Cryptographie post-quantique |
| **SAN** | *Subject Alternative Name* (noms couverts par un certificat) |
| **Sel / Poivre** | Valeur aléatoire publique / secret global ajouté au hachage des mots de passe |
| **TPM** | Puce de sécurité intégrée à la carte mère |
| **XOF** | Fonction de hachage à sortie extensible (SHAKE, BLAKE3) |

## Risques et attaques
- **Croire que chiffrer protège l'intégrité** : un chiffrement non authentifié peut être modifié sans connaître la clé ([[Modes_de_chiffrement_et_AEAD]]).
- **Algorithme maison ou secret** : il n'a pas été analysé publiquement et finit par être compris.
- **Comparer les tailles de clés entre familles** : RSA 2048 est plus faible qu'AES-128.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Employer des mécanismes publics et reconnus, aux tailles recommandées | Essentiel | Recommandation | [S1] |
| Attribuer un seul usage à chaque clé | Essentiel | Recommandation | [S2] |
| Choisir l'outil d'après l'objectif visé, pas d'après l'habitude | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"; echo "virement 100" > m
openssl dgst -sha256 m                                   # empreinte : n'importe qui peut la refaire
openssl dgst -sha256 -hmac "cle-partagee" m              # MAC : il faut la clé partagée
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out k; openssl pkey -in k -pubout -out p
openssl dgst -sha384 -sign k -out s m; openssl dgst -sha384 -verify p -signature s m
echo "virement 900" > m; openssl dgst -sha384 -verify p -signature s m || echo "modification détectée"
```

1. Lequel des trois procédés prouve l'auteur à un tiers ? Pourquoi pas le MAC ?
2. Lequel protège la confidentialité ? (Aucun : dites pourquoi.)

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[Chiffrement_symetrique_et_asymetrique]]
- [[Generation_d_alea]]
- [[Fonctions_de_hachage]]
- [[Signature_electronique]]
- [[Protocoles_cryptographiques]]
- [[Attaques_celebres_et_lecons]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management*, NIST, version Rev. 5, 2020-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
- [S3] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
