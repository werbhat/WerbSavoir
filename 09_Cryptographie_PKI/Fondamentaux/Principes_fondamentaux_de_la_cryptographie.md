---
id: SAV-09-031
titre: Principes fondamentaux de la cryptographie
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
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

#### Chaque objectif, défini

Alice envoie à Bob l'ordre « virement de 100 € ». Mallory peut lire et modifier ce qui circule.

- **Confidentialité** : Mallory ne tire **aucune information** du message, hormis sa longueur. Le chiffrement cache le contenu ; il ne cache ni qui parle à qui, ni quand, ni la taille.
- **Intégrité** : toute modification est **détectée**. Le mot important est « détectée » : la cryptographie n'empêche pas de modifier un message, elle permet de le refuser.
- **Authenticité de l'origine** : Bob sait que le message vient bien d'un détenteur de la clé attendue. Elle implique l'intégrité : un message modifié ne vient plus d'Alice.
- **Non-répudiation** : Bob peut **prouver à un tiers** que le message vient d'Alice. Il faut une clé qu'Alice est seule à détenir, donc une signature. C'est une propriété technique ; sa valeur juridique dépend aussi de l'identité liée à la clé ([[Signature_electronique]]).
- **Authentification d'une entité** : Bob vérifie que c'est Alice qui est en face **maintenant**. Un message authentique mais enregistré hier ne suffit pas : il faut une preuve de fraîcheur, d'où le défi-réponse.

##### Le défi-réponse, pas à pas

**Problème résolu** : prouver que l'on connaît un secret **sans l'envoyer**, et sans que la preuve soit réutilisable.

```mermaid
sequenceDiagram
    participant A as Alice (secret K)
    participant B as Bob (secret K)
    A->>B: Je suis Alice
    B->>A: Défi : nombre aléatoire neuf R
    A->>B: Réponse : HMAC(K, R)
    B->>B: Recalcule HMAC(K, R) et compare
```

1. Bob tire un nombre `R` jamais utilisé.
2. Alice renvoie `HMAC(K, R)` : seul un détenteur de `K` peut le calculer ([[MAC_et_derivation_de_cles]]).
3. Bob refait le calcul et compare.

Mallory, qui a tout enregistré, ne possède que la réponse à l'ancien `R`. Au prochain essai le défi est différent, et sa réponse est fausse : c'est la protection contre le **rejeu**. Avec une clé privée, Alice **signe** `R` au lieu de calculer un MAC ; Bob n'a alors besoin que de la clé publique.

> **Limite** : le défi-réponse prouve l'identité à l'instant du test, pas pour la suite de l'échange. Sans clé de session liée à cette preuve, Mallory peut prendre la main juste après. C'est pourquoi TLS lie l'authentification et l'échange de clés ([[Protocoles_cryptographiques]]).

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

#### Ces termes, expliqués et reliés

**Primitive, schéma, protocole** sont trois étages. Une faille peut exister à un étage alors que celui du dessous est parfait.

```mermaid
flowchart LR
    P["Primitive<br/>AES, SHA-256"] --> S["Schéma<br/>AES-GCM, HMAC"]
    S --> R["Protocole<br/>TLS, SSH"]
    R --> A["Application<br/>site, VPN"]
```

| Étage | Ce qu'il promet | Ce qu'il ne promet pas | Exemple d'erreur à cet étage |
|---|---|---|---|
| **Primitive** | Une transformation difficile à inverser sans la clé, pour **un** bloc ou **un** calcul | Rien sur un message long, répété ou modifié | Utiliser DES, dont la clé est trop courte |
| **Schéma** | Une garantie précise (confidentialité, authenticité) pour un message entier | Rien sur l'ordre, le rejeu ou l'identité | Chiffrer une image avec AES en mode ECB |
| **Protocole** | Une garantie sur un **échange** : qui, quand, dans quel ordre | Rien sur ce que l'application fait des données | Accepter une ancienne version négociée par l'attaquant |

- **Suite cryptographique** : la liste des mécanismes retenus pour une session. `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384` se lit : échange de clés **ECDHE**, authentification du serveur par **RSA**, chiffrement authentifié **AES-256-GCM**, fonction de hachage **SHA-384** pour dériver les clés.
- **Clé** : une suite de bits **tirée au hasard**. Un mot de passe n'est pas une clé : il est court et prévisible, il faut le passer dans une fonction de dérivation lente.
- **Nonce, IV, sel** : trois valeurs publiques, trois rôles.

| Valeur | Sert à | Exigence | Si on la réutilise |
|---|---|---|---|
| **Nonce** | Rendre chaque chiffrement différent avec la même clé | Unique pour une clé ; un compteur convient | En CTR ou GCM : perte de confidentialité, et d'authenticité en GCM |
| **IV** (mode CBC) | Masquer le premier bloc | Unique **et** imprévisible | Deux débuts de messages identiques se voient |
| **Sel** | Rendre chaque empreinte de mot de passe différente | Unique par mot de passe, aléatoire | Deux comptes au même mot de passe se voient, et se cassent ensemble |

Détail des deux premiers : [[Modes_de_chiffrement_et_AEAD]].

- **Entropie** : mesure, en bits, de l'**imprévisibilité** d'une valeur pour l'attaquant. Une clé AES-128 bien tirée a 128 bits d'entropie. Un code à 4 chiffres a au plus `log₂(10 000) ≈ 13,3` bits, même stocké dans un champ de 128 bits. Calcul détaillé : [[Generation_d_alea]].
- **Attaque exhaustive (force brute)** : essayer toutes les clés. C'est la référence : une primitive est dite **cassée** dès qu'il existe une attaque nettement moins coûteuse, même si elle reste irréalisable en pratique.

#### Le principe de Kerckhoffs (XIXᵉ siècle)

> *La sécurité d'un système doit reposer uniquement sur le secret de la clé, pas sur le secret de l'algorithme.*

Conséquences :
- **Ne jamais** utiliser d'algorithme « maison » ou propriétaire secret (cf. CSS des DVD, Crypto-1 des cartes MIFARE Classic, A5/1 GSM : tous cassés après rétro-ingénierie).
- Utiliser des algorithmes **publics, standardisés et analysés** pendant des années.

**Pourquoi ce principe tient** :
- Un algorithme est présent dans chaque appareil vendu : il suffit d'en démonter **un** pour le connaître. Une clé, elle, est différente pour chaque usage.
- Une clé qui fuit se remplace en quelques minutes. Un algorithme secret qui fuit oblige à changer tous les équipements.
- Un algorithme public a été attaqué par des spécialistes qui publient leurs résultats. Un algorithme secret n'a été relu que par ses auteurs.

> **Erreur courante** : lire « tout peut être public ». Cacher la configuration ou les versions reste utile pour ralentir un attaquant ; ce n'est simplement pas une protection sur laquelle **compter**.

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

##### Comment lire « 2ⁿ opérations »

Le NIST définit le niveau de sécurité comme un nombre lié à la **quantité de travail**, donc d'opérations, nécessaire pour casser un mécanisme [S2]. L'échelle est **exponentielle** : un bit de plus **double** le travail.

Durée pour essayer toutes les clés, avec l'hypothèse d'un attaquant capable de **mille milliards d'essais par seconde** (10¹²) :

| n | Nombre d'essais | Durée |
|---|---|---|
| 56 (DES) | 2⁵⁶ ≈ 7,2 × 10¹⁶ | 20 heures |
| 80 | 2⁸⁰ ≈ 1,2 × 10²⁴ | 38 000 ans |
| 112 | 2¹¹² ≈ 5,2 × 10³³ | 1,6 × 10¹⁴ ans |
| 128 | 2¹²⁸ ≈ 3,4 × 10³⁸ | 1,1 × 10¹⁹ ans |

En moyenne la clé est trouvée à mi-parcours, donc en deux fois moins de temps : cela ne retire qu'**un** bit. *(Calcul de l'auteur, refait dans l'exercice.)*

##### Pourquoi la taille n'est pas toujours le niveau

| Famille | Meilleure attaque générale | Conséquence |
|---|---|---|
| **Symétrique** (AES) | Essayer les clés : 2ⁿ | n bits de clé = n bits de sécurité |
| **Hachage**, collision | Paradoxe des anniversaires : 2^(n/2) | 256 bits d'empreinte = 128 bits de sécurité |
| **Courbe elliptique** | Calcul du logarithme discret en ≈ 2^(n/2) | 256 bits de courbe ≈ 128 bits de sécurité |
| **RSA, Diffie-Hellman classique** | Factorisation ou logarithme discret, bien plus rapides que l'essai de toutes les clés | Il faut 3 072 bits pour ≈ 128 bits de sécurité [S2] |

##### Le paradoxe des anniversaires

**Constat** : dans un groupe de 23 personnes, il y a plus d'une chance sur deux que deux d'entre elles aient la même date d'anniversaire. On ne cherche pas une date **précise**, mais **n'importe quelle** paire, et 23 personnes forment 23 × 22 / 2 = **253 paires**.

**En cryptographie** : avec `N` valeurs possibles, une répétition devient probable après environ `√N` tirages. Pour une valeur de `n` bits, `N = 2ⁿ`, donc `√N = 2^(n/2)`.

- Empreinte de 32 bits : une collision apparaît vers 2¹⁶ = 65 536 essais, et non vers 4 milliards. L'exercice en trouve une en 95 304 essais.
- Bloc de 64 bits (3DES) : répétition vers 2³² blocs. C'est la base de l'attaque Sweet32 ([[Chiffrement_symetrique_et_asymetrique]]).
- Nonce **aléatoire** de 96 bits : répétition probable vers 2⁴⁸ messages ; on s'arrête donc bien avant.

#### Les modèles d'attaque

Du plus faible au plus fort pour l'attaquant :
1. **Chiffré seul** (ciphertext-only) : l'attaquant n'a que des chiffrés.
2. **Clair connu** (known-plaintext) : il connaît des couples clair/chiffré.
3. **Clair choisi** (CPA) : il peut faire chiffrer ce qu'il veut → un bon chiffrement doit être **IND-CPA** (indistinguable).
4. **Chiffré choisi** (CCA2) : il peut faire déchiffrer ce qu'il veut (sauf la cible) → exigence moderne : **IND-CCA2**, atteinte par l'AEAD, RSA-OAEP, ML-KEM.

##### IND-CPA et IND-CCA2, définis

**IND** signifie *indistinguable* : la définition moderne d'un bon chiffrement est un **jeu** que l'attaquant ne doit pas savoir gagner.

```mermaid
sequenceDiagram
    participant X as Attaquant
    participant D as Arbitre (clé K)
    X->>D: Deux messages de même longueur, M0 et M1
    D->>D: Tire b = 0 ou 1 en secret
    D->>X: Chiffré de Mb
    X->>D: Ma réponse : b vaut...
```

- L'attaquant choisit **lui-même** les deux messages. S'il répond juste une fois sur deux, il n'a fait que deviner : le chiffrement est bon. S'il fait nettement mieux, il est cassé.
- **IND-CPA** (*chosen plaintext attack*) : pendant le jeu, il peut faire chiffrer tout ce qu'il veut.
- **IND-CCA2** (*adaptive chosen ciphertext attack*) : il peut **en plus** faire déchiffrer tout ce qu'il veut, sauf le chiffré à deviner, et adapter ses questions aux réponses.

**Exemple 1 : un chiffrement déterministe n'est jamais IND-CPA.** L'attaquant propose `OUI` et `NON`, puis fait chiffrer `OUI`. Il compare avec le chiffré reçu et gagne à tous les coups. D'où l'obligation d'un nonce : deux chiffrements de `OUI` doivent être différents. AES-ECB et RSA « brut » échouent à ce test.

**Exemple 2 : AES-CTR est IND-CPA, mais pas IND-CCA2.** L'attaquant inverse un bit du chiffré reçu : ce n'est plus le même chiffré, il a donc le droit d'en demander le déchiffrement. Il obtient le message à un bit près et gagne. Un AEAD refuse ce chiffré modifié, et l'attaque s'arrête.

> **Oracle** : tout système qui répond à des questions choisies par l'attaquant et dont la réponse dépend du secret. Ce n'est pas forcément une réponse explicite : un code d'erreur ou un délai suffit.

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

### Glossaire approfondi

Les sigles du tableau, avec ce qu'il faut en retenir pour les utiliser.

- **AAD** : la partie d'un message qui doit rester **lisible** mais **infalsifiable**. Exemple : l'adresse et le numéro d'un paquet, que les équipements doivent lire, mais que personne ne doit changer.
- **AC / CA** : l'organisme qui **signe** les certificats. Lui faire confiance, c'est accepter tout certificat qu'il signe ([[PKI_infrastructure_de_gestion_de_cles]]).
- **CRL et OCSP** : deux façons d'apprendre qu'un certificat est annulé avant sa fin. La CRL est une **liste** signée que l'on télécharge ; OCSP est une **question** posée pour un seul certificat ([[Revocation_CRL_et_OCSP]]).
- **CSPRNG** : générateur dont la sortie ne peut être prédite, même par quelqu'un qui a vu toutes les sorties précédentes ([[Generation_d_alea]]).
- **CSR** : fichier contenant la **clé publique** et les noms demandés, **signé par la clé privée** du demandeur. La signature prouve qu'il détient cette clé ; la clé privée, elle, ne part jamais.
- **DEK / KEK** : la DEK chiffre les données, la KEK chiffre la DEK. Intérêt : pour changer la clé maîtresse, on rechiffre une DEK de quelques octets au lieu de téraoctets de données ([[Protection_et_rotation_des_cles]]).
- **ECDHE** : construction d'un secret commun avec des clés **jetées après usage** (le E final, *ephemeral*) ([[Echange_de_cles_et_confidentialite_persistante]]).
- **HSM et TPM** : deux matériels qui **utilisent** la clé à votre place sans jamais la livrer. Le HSM est un boîtier partagé par des serveurs ; le TPM est lié à **une** machine.
- **KDF** : fonction qui transforme un secret en une ou plusieurs clés de bonne taille, indépendantes entre elles ([[MAC_et_derivation_de_cles]]).
- **KEM** : mécanisme qui **crée** une clé et l'emballe pour le destinataire, au lieu de chiffrer un message choisi ([[Chiffrement_symetrique_et_asymetrique]]).
- **mTLS** : le TLS habituel authentifie le serveur ; en mTLS, le client présente lui aussi un certificat ([[Authentification_mutuelle_TLS]]).
- **PAKE** : échange de clés fondé sur un mot de passe où celui qui écoute ne peut pas tester des mots de passe hors ligne. C'est la différence entre WPA3 (SAE) et WPA2.
- **PFS** : le vol **futur** de la clé du serveur ne permet pas de lire les échanges **passés**.
- **PQC et CRQC** : la PQC désigne des algorithmes exécutés sur des ordinateurs **ordinaires** et prévus pour résister au CRQC, l'ordinateur quantique assez puissant pour casser RSA et les courbes ([[Cryptographie_post_quantique]]).
- **SAN** : champ du certificat qui liste les noms valables. C'est lui que les navigateurs vérifient ([[Certificat_X509_et_chaine_de_confiance]]).
- **XOF** : fonction de hachage dont on **choisit** la longueur de sortie ([[Fonctions_de_hachage]]).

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

### Exercice 2 : mesurer les principes

Ce script ne demande que Python. Il refait les calculs de la fiche.

```bash
python3 - <<'P'
import hashlib, hmac, secrets

# 1. Que valent n bits ? Hypothèse : mille milliards d'essais par seconde
for n in (56, 80, 112, 128, 256):
    print(f"2^{n} essais : {2**n / 1e12 / 31_557_600:.1e} années")

# 2. Anniversaires : collision sur une empreinte raccourcie à 32 bits
def h32(x): return hashlib.sha256(str(x).encode()).digest()[:4]
vus, i = {}, 0
while h32(i) not in vus:
    vus[h32(i)] = i; i += 1
print(f"collision : {vus[h32(i)]} et {i}, après {i+1} essais (2^16 = 65536, 2^32 = 4294967296)")

# 3. Un chiffrement déterministe trahit les messages égaux
cle = secrets.token_bytes(32)
def deterministe(m): return hmac.new(cle, m, "sha256").digest()[:4].hex()
def avec_nonce(m):
    n = secrets.token_bytes(8); return n.hex(), hmac.new(cle, n + m, "sha256").digest()[:4].hex()
print("déterministe :", deterministe(b"OUI"), deterministe(b"NON"), deterministe(b"OUI"))
print("avec nonce   :", avec_nonce(b"OUI"), avec_nonce(b"OUI"))

# 4. Défi-réponse : le secret ne circule jamais
defi = secrets.token_bytes(16)
reponse = hmac.new(cle, defi, "sha256").digest()
print("réponse acceptée :", hmac.compare_digest(reponse, hmac.new(cle, defi, "sha256").digest()))
nouveau = secrets.token_bytes(16)
print("ancienne réponse rejouée :", hmac.compare_digest(reponse, hmac.new(cle, nouveau, "sha256").digest()))
P
```

3. Combien d'essais faut-il pour une collision sur 32 bits ? Comparez avec 2¹⁶ et 2³².
4. Pourquoi la ligne « déterministe » permet-elle de reconnaître un `OUI`, et pas la ligne « avec nonce » ?
5. Pourquoi une réponse enregistrée est-elle refusée au défi suivant ?

Script exécuté le 2026-12-30 avec Python 3 : collision entre les valeurs 69235 et 95303, ancienne réponse rejetée.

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
