---
id: SAV-09-013
titre: Protéger, renouveler et détruire les clés
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management"
    organisme: NIST
    version: "Rev. 5"
    date: 2020-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
  - titre: "Key Management Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
  - titre: "FIPS 140-3 - Security Requirements for Cryptographic Modules"
    organisme: NIST
    version: "FIPS 140-3"
    date: 2019-03-22
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.140-3.pdf
  - titre: "Baseline Requirements for TLS Server Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://cabforum.org/working-groups/server/baseline-requirements/requirements/
  - titre: "Baseline Requirements for Code-Signing Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
  - titre: "How to Share a Secret"
    organisme: Adi Shamir, Communications of the ACM
    version: "vol. 22, n° 11"
    date: 1979-11
    url: https://web.mit.edu/6.857/OldStuff/Fall03/ref/Shamir-HowToShareASecret.pdf
  - titre: "Implementation Guidance for FIPS PUB 140-3"
    organisme: NIST (CMVP)
    version: "guide du 2026-12-03"
    date: 2026-12-03
    url: https://csrc.nist.gov/csrc/media/Projects/cryptographic-module-validation-program/documents/fips%20140-3/FIPS%20140-3%20IG.pdf
  - titre: "AWS KMS cryptography essentials"
    organisme: AWS
    version: "page consultée"
    date: 2026-12-30
    url: https://docs.aws.amazon.com/kms/latest/developerguide/kms-cryptography.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Protéger, renouveler et détruire les clés

## L'essentiel en 3 lignes
- Un bon algorithme ne sert à rien si la clé traîne dans un fichier, un script ou une sauvegarde.
- Une clé a une **durée de vie** : création, distribution, usage, renouvellement, archivage, destruction.
- Le **chiffrement d'enveloppe** permet de changer la clé principale sans rechiffrer toutes les données.

## Fonctionnement
**Une clé, un usage** : le NIST demande qu'une clé ne serve qu'à une seule fonction [S1].

**Enveloppe** : une clé de données (*DEK*) chiffre les données ; une clé de chiffrement de clés (*KEK*) chiffre la DEK. Pour retirer une KEK, on chiffre à nouveau les DEK sous la nouvelle, avant de détruire l'ancienne [S2].

| Où ranger la clé | Protection (avis) | Usage |
|---|---|---|
| Code, dépôt Git | Aucune | Jamais |
| Fichier aux droits restreints | Faible | Serveur simple |
| Coffre de secrets | Bonne, avec journal | Applications |
| Puce TPM, carte à puce, clé matérielle | Très bonne, non exportable | Poste, administrateur, signature |
| Module matériel (HSM) | La meilleure | Autorité de certification, clés maîtresses |

**Durée d'usage** : le NIST propose des ordres de grandeur par type de clé, par exemple un à deux ans au plus pour une clé qui protège d'autres clés [S1].

### Les définitions à connaître

- **Crypto-période** : durée pendant laquelle une clé a le droit d'être **employée** [S1]. Elle peut être plus courte pour protéger que pour relire : on cesse de chiffrer avec une clé après un an, et l'on déchiffre encore les archives pendant dix.
- **Rotation** : remplacer une clé par une autre, à date prévue ou après un incident.
- **Emballage** (*wrapping*) : chiffrer une clé avec une autre clé.
- **Séquestre** (*escrow*) : copie de secours confiée à un tiers interne, sous double contrôle.
- **Non exportable** : le matériel **utilise** la clé sur demande, mais refuse de la livrer. Celui qui pirate la machine peut s'en servir tant qu'il y est ; il ne peut pas l'emporter.
- **HSM** (*Hardware Security Module*) : boîtier ou carte qui crée, garde et emploie des clés. **L'effacement automatique en cas d'ouverture n'est pas général** : dans FIPS 140-3, cette réaction relève des niveaux 3 et 4 [S7]. Lisez donc le **niveau** du certificat, pas seulement le mot « HSM ».
- **Attestation** : preuve signée par le matériel que la clé y est bien née.

**Pourquoi changer une clé que personne n'a volée ?**
1. On ne **sait pas** si elle l'a été : un vol de clé ne laisse souvent aucune trace.
2. Moins de données dépendent d'une seule clé : les dégâts d'une fuite sont limités dans le temps.
3. Certains modes ont une **limite de volume** par clé ([[Modes_de_chiffrement_et_AEAD]]).
4. Une procédure exécutée chaque année **fonctionne** le jour de l'incident.

**Ce que la rotation ne fait pas** : protéger ce qui a déjà été copié. Si l'attaquant a la clé **et** les données anciennes, il les lit toujours.

### Gestion du cycle de vie des clés

> *« La cryptographie transforme un problème de protection de données en un problème de protection de clés. »*
> La plupart des incidents réels ne viennent **pas** d'un algorithme cassé mais d'une **clé mal gérée** (clé dans Git, clé jamais renouvelée, clé partagée…).

#### Le cycle de vie (NIST SP 800-57)

```mermaid
flowchart LR
    G[Génération<br/>CSPRNG, HSM] --> D[Distribution<br/>canal sûr, wrapping]
    D --> S[Stockage<br/>HSM, TPM, KMS, coffre]
    S --> U[Utilisation<br/>un usage par clé]
    U --> R[Rotation<br/>crypto-période]
    R --> A[Archivage<br/>pour déchiffrer l'ancien]
    A --> X[Destruction<br/>effacement sûr]
    U -.compromission.-> V[Révocation]
    V --> X
```

#### La hiérarchie de clés et le chiffrement d'enveloppe

```text
Clé racine / clé maître (HSM, ne sort jamais)
   └── KEK — Key Encryption Key (chiffre d'autres clés)
         └── DEK — Data Encryption Key (chiffre les données, une par fichier / objet / table)
```

**Enveloppe** : les données sont chiffrées avec une DEK, la DEK est chiffrée (« wrappée ») par la KEK et stockée **à côté** des données. Rotation de la KEK = rechiffrer quelques octets, pas des téraoctets. Modèle d'AWS KMS, Azure Key Vault, GCP KMS, HashiCorp Vault Transit.

**L'enveloppe, étape par étape** [S8] :

```mermaid
flowchart LR
    D["Données"] -->|chiffrées par| K["DEK"]
    K -->|emballée par| E["KEK"]
    E -->|gardée dans| H["HSM ou KMS"]
```

- **Écrire** : créer une DEK aléatoire, chiffrer, demander au KMS de l'emballer, ranger la DEK emballée avec les données, **effacer** la DEK de la mémoire.
- **Lire** : envoyer la DEK emballée au KMS, recevoir la DEK, déchiffrer.
- **Ce que voit le KMS** : 32 octets, jamais les données.
- **Ce que cela apporte** : chaque lecture passe par un point qui **journalise** et peut **refuser**. Retirer un droit coupe l'accès à des téraoctets, instantanément.

**Légende** : ✅ à faire · ⚠️ par prudence · ❌ inutile

| Situation | KEK à changer | DEK à changer | Données à rechiffrer |
|---|---|---|---|
| Rotation prévue | ✅ Oui | ❌ Non | ❌ Non |
| KEK volée, DEK emballées restées hors de portée | ✅ Oui | ⚠️ Par prudence | ⚠️ Par prudence |
| KEK **et** DEK emballées volées | ✅ Oui | ✅ **Oui** | ✅ **Oui** |

#### Où stocker les clés ?

| Support | Niveau | Usage |
|---|---|---|
| Fichier en clair dans le code ou Git | ❌❌ | Jamais (scanner avec `gitleaks`, `trufflehog`) |
| Variable d'environnement | ⚠️ | Acceptable pour du développement ; fuite possible via `/proc`, logs, crash dumps |
| **Gestionnaire de secrets** (Vault, AWS Secrets Manager, Azure Key Vault, CyberArk) | ✅ | Secrets applicatifs, rotation automatique, audit |
| **TPM 2.0** | ✅ | Clés liées à la machine (BitLocker, attestation, Windows Hello) |
| **Carte à puce / YubiKey / token FIDO2** | ✅ | Clés utilisateur, administrateurs, signature de code |
| **HSM** (FIPS 140-3 niveau 3 ou Critères Communs) | ✅✅ | AC racines, signature de code, paiement, KMS |

**FIPS 140-3** (certification des modules cryptographiques) : quatre niveaux croissants, de 1 à 4 [S3]. En France, l'ANSSI délivre des **certifications** (CSPN, Critères Communs) et des **qualifications** : démarches différentes, pas une équivalence.

**Le « secret zéro »** : pour lire un coffre, l'application a besoin d'un mot de passe… qu'il faut bien ranger quelque part. On ne peut pas supprimer le problème, mais on peut éviter un secret **durable** : la machine prouve son identité autrement (rôle dans le cloud, compte de service Kubernetes, certificat dans un TPM) et reçoit un jeton de quelques minutes.

#### Bonnes pratiques
- **Séparation des usages** : clés différentes pour le chiffrement, la signature et l'authentification.
- **Crypto-périodes** définies (le NIST propose 1 à 3 ans pour une clé privée de signature [S1] ; pour une AC racine hors ligne, 10 à 20 ans sont courants, avis).
- **Double contrôle / partage de secret** (Shamir *m-sur-n*) pour les clés racines (cérémonie de clés).
- **Journalisation** de chaque usage de clé sensible.
- **Inventaire cryptographique (CBOM)** : savoir quels algorithmes, clés et certificats sont utilisés où → prérequis à la migration post-quantique.
- **Crypto-agilité** : pouvoir changer d'algorithme **sans** réécrire le système (configuration plutôt que code en dur).

### Où générer et stocker la clé privée

**Légende** : ✅ non, ou sans danger · ❌ oui, point faible

| Niveau | Support | Exportable ? | Résistance au vol | Usage conseillé |
|--------|---------|--------------|-------------------|-----------------|
| 0 | Fichier non chiffré | ❌ Oui | ❌ Faible | Labo uniquement |
| 1 | Fichier chiffré par passphrase / PFX | ❌ Oui | Moyenne | Petits besoins |
| 2 | Magasin OS (CNG/KSP Windows, Keychain macOS) non exportable | ✅ Non | Bonne | Postes, serveurs Windows |
| 3 | **TPM** (2.0) | ✅ Non | Très bonne | Certificats machine, Windows Hello |
| 4 | **Token / smartcard** (YubiKey PIV, carte à puce, SafeNet eToken) | ✅ Non | Très bonne | Admin, code signing individuel |
| 5 | **HSM** réseau/PCIe (Thales Luna, Entrust nShield, Utimaco, AWS CloudHSM, Azure Managed HSM) | ✅ Non | Excellente | CA, code signing, TSA, clés critiques |
| 6 | **KMS cloud** (AWS KMS, Azure Key Vault, GCP KMS) | ✅ Non (signature à distance) | Excellente | CI/CD cloud, cosign `--key awskms://…` |

Interface standard vers les HSM/tokens : **PKCS#11** (Linux/macOS), **CNG/KSP** (Windows), **KMIP**.

### Protéger les clés : hiérarchie des exigences

| Clé | Exigence minimale | Idéal |
|-----|-------------------|-------|
| **Racine CA** | Hors-ligne, chiffrée, ≥ 2 copies en lieux distincts, accès à 2 personnes | HSM hors-ligne, **cérémonie de clés** documentée et filmée/témoignée |
| **Intermédiaire (émission)** | Serveur durci, clé chiffrée, accès journalisé | **HSM** (PKCS#11/KSP) |
| **Code signing** | Token/HSM **obligatoire** (public) | HSM/cloud signing + approbation |
| **TLS serveur** | Fichier `0600`, jamais en dépôt Git | TPM/KMS/agent (Vault, cert-manager) |
| **Client / utilisateur** | Non exportable (TPM, smartcard) | Carte/clé FIDO-PIV |

**Le partage de secret de Shamir, expliqué.** Le besoin : cinq personnes gardent une clé, trois quelconques doivent pouvoir la reconstituer, et **deux ne doivent rien apprendre**.

L'idée : par deux points passe une seule droite ; par **trois** points, une seule parabole. On choisit une parabole au hasard dont la valeur en `x = 0` est le secret. Chaque personne reçoit un point. Trois points redonnent la courbe, donc le secret ; avec deux points, il passe une parabole par **chaque** valeur possible du secret : ils n'éliminent rien [S6].

```text
f(x) = secret + a₁·x + a₂·x²   (mod p)        a₁, a₂ aléatoires, puis détruits
part n° i = (i, f(i))
```

**Ce n'est pas la même chose que couper la clé en trois morceaux** : avec un découpage, deux morceaux livrent les deux tiers de la clé, et la perte d'un seul détruit tout. La **limite** de Shamir : au moment de la reconstitution, la clé entière existe sur une machine. Un HSM évite aussi cet instant.

#### Cérémonie de la racine (résumé)
1. Machine dédiée, **air-gapped**, OS minimal, support de démarrage vérifié.
2. Participants : opérateur, témoin(s), auditeur ; script de cérémonie rédigé à l'avance.
3. Générer la clé, créer la racine, signer les intermédiaires, générer la première CRL.
4. Sauvegarder (support chiffré, **partage de secret** type Shamir 3-sur-5 pour la passphrase/le HSM).
5. Journal signé de la cérémonie ; stockage en coffre.
6. Calendrier : CRL racine (6–12 mois), renouvellement de l'intermédiaire.

### Plan de réponse : compromission d'une clé

```mermaid
flowchart TD
    A[Suspicion de vol de clé] --> B[Isoler : bloquer l'accès à la clé / au service de signature]
    B --> C[Évaluer : quels certificats, quels artefacts signés, depuis quand ?]
    C --> D[Révoquer le certificat<br/>CRL + OCSP + signaler à la CA publique<br/>l'AC publique a 24 h pour révoquer]
    D --> E[Émettre une nouvelle clé + nouveau certificat<br/>dans un environnement sain]
    E --> F[Ré-signer les artefacts légitimes<br/>retirer / invalider les autres]
    F --> G[Communiquer : clients, éditeurs, CERT]
    G --> H[Retour d'expérience + durcissement]
```
**L'ordre des actions, et pourquoi** :
1. **Remplacer avant de révoquer** quand c'est possible en quelques minutes : sinon la révocation arrête aussi votre service. Si l'attaquant agit **en ce moment**, révoquez d'abord et acceptez la panne.
2. **Chercher la cause** avant de créer la nouvelle clé : sur une machine encore piratée, elle serait volée aussitôt.
3. **Lister ce que la clé ouvrait** : c'est là que l'inventaire se rentabilise. Une clé copiée à cinq endroits, c'est cinq corrections.

Si la compromission est antérieure à l'horodatage d'un artefact, **la signature n'est plus fiable** même si le certificat était valide à l'époque : d'où l'intérêt de **limiter les fenêtres** et de journaliser chaque signature.

*Délai de révocation de 24 heures imposé aux autorités publiques quand la clé est compromise : TLS [S4], signature de code [S5]. Obligation d'un module matériel pour la signature de code publique : [S5].*

## Risques et attaques
- **Copie oubliée** : poste d'administrateur, sauvegarde, messagerie.
- **Perte** : sans la clé, les données chiffrées sont perdues. Il faut un séquestre pour les clés de **chiffrement**, mais **jamais** pour les clés de **signature** [S2].
- **Clé compromise gardée en service** : elle doit être révoquée et ne plus rien protéger de nouveau [S2].
- **Révocation sans destruction** : l'ancienne clé reste utilisable par qui l'a copiée.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Une clé ne sert qu'à un usage | Essentiel | Recommandation | [S1] |
| Garder les clés dans un coffre ou un module matériel | Renforcé | Recommandation | [S2] |
| Ne jamais mettre sous séquestre une clé de signature | Essentiel | Recommandation | [S2] |
| Fixer une durée d'usage par type de clé et la respecter | Renforcé | Recommandation | [S1] |
| Écrire et tester la procédure de compromission | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
O="-pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256"
E="-aes-256-ctr -pbkdf2 -iter 600000"      # pédagogique : sans authentification
for k in kek1 kek2; do openssl genpkey -quiet -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out $k.pem; done
head -c 5000000 /dev/urandom > donnees
openssl rand -hex 32 > dek
openssl enc $E -pass file:dek -in donnees -out donnees.enc
openssl pkeyutl -encrypt -inkey kek1.pem $O -in dek -out dek.enveloppe
rm dek
# Rotation : seule l'enveloppe change
openssl pkeyutl -decrypt -inkey kek1.pem $O -in dek.enveloppe | openssl pkeyutl -encrypt -inkey kek2.pem $O -out dek.enveloppe2
rm kek1.pem dek.enveloppe
openssl enc -d $E -pass file:<(openssl pkeyutl -decrypt -inkey kek2.pem $O -in dek.enveloppe2) -in donnees.enc | cmp - donnees && echo "KEK changée, données intactes"
ls -l donnees.enc dek.enveloppe2 | awk '{print $9, $5, "octets"}'
```

1. Combien d'octets ont été rechiffrés pour changer la clé principale ?
2. Si `kek1.pem` avait été **volée**, cette rotation suffirait-elle ? (Non : l'attaquant peut déjà avoir la DEK.)

Ce montage est pédagogique. En production, utilisez un service de gestion de clés et un chiffrement authentifié ([[Modes_de_chiffrement_et_AEAD]]).

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : le partage de Shamir, trois sur cinq

```bash
python3 - <<'P'
import secrets, itertools
p = 2**521 - 1                                             # nombre premier plus grand que le secret
def partager(s, seuil, n):
    a = [s] + [secrets.randbelow(p) for _ in range(seuil - 1)]
    return [(x, sum(c * pow(x, i, p) for i, c in enumerate(a)) % p) for x in range(1, n + 1)]
def reunir(parts):                                         # interpolation de Lagrange en x = 0
    s = 0
    for i, (xi, yi) in enumerate(parts):
        num = den = 1
        for j, (xj, _) in enumerate(parts):
            if i != j: num = num * -xj % p; den = den * (xi - xj) % p
        s = (s + yi * num * pow(den, -1, p)) % p
    return s
cle = secrets.randbits(256); parts = partager(cle, 3, 5)
print("les 10 trios possibles retrouvent la clé :", all(reunir(t) == cle for t in itertools.combinations(parts, 3)))
print("un des 10 duos la retrouve               :", any(reunir(d) == cle for d in itertools.combinations(parts, 2)))
# Deux parts n'éliminent AUCUNE valeur : pour tout secret supposé, une troisième part compatible existe
a, b = parts[0], parts[1]
for suppose in (0, 42, cle):
    tiers = reunir([(x - 3, y) for x, y in ((0, suppose), a, b)])         # valeur en x = 3 de la parabole passant par ces points
    print("secret supposé", str(suppose)[:8].ljust(8), "-> compatible :", reunir([a, b, (3, tiers)]) == suppose)
print("part modifiée, clé retrouvée             :", reunir([parts[0], parts[1], (3, parts[2][1] ^ 1)]) == cle)
P
```

3. Une personne quitte l'équipe avec sa part. Faut-il tout refaire ?
4. Une part a été modifiée : le calcul signale-t-il l'erreur ? Que faudrait-il conserver pour la détecter ?
5. Pourquoi effectuer la reconstitution sur une machine hors réseau ?

Script exécuté le 2026-12-30 avec Python 3.

## Fiches liées
- [[Gestion_des_secrets_dans_le_code]]
- [[Modes_de_chiffrement_et_AEAD]]
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[Chiffrement_des_donnees_au_repos]]
- [[Comptes_a_privileges]]
- [[Guide_Vault]]

## Sources
- [S1] *SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management*, NIST, version Rev. 5, 2020-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
- [S2] *Key Management Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
- [S3] *FIPS 140-3 - Security Requirements for Cryptographic Modules*, NIST, version FIPS 140-3, 2019-03-22 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.140-3.pdf
- [S4] *Baseline Requirements for TLS Server Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://cabforum.org/working-groups/server/baseline-requirements/requirements/
- [S5] *Baseline Requirements for Code-Signing Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
- [S6] *How to Share a Secret*, Adi Shamir, Communications of the ACM, version vol. 22, n° 11, 1979-11 — https://web.mit.edu/6.857/OldStuff/Fall03/ref/Shamir-HowToShareASecret.pdf
- [S7] *Implementation Guidance for FIPS PUB 140-3*, NIST (CMVP), version guide du 2026-12-03, 2026-12-03 — https://csrc.nist.gov/csrc/media/Projects/cryptographic-module-validation-program/documents/fips%20140-3/FIPS%20140-3%20IG.pdf
- [S8] *AWS KMS cryptography essentials*, AWS, version page consultée, 2026-12-30 — https://docs.aws.amazon.com/kms/latest/developerguide/kms-cryptography.html
