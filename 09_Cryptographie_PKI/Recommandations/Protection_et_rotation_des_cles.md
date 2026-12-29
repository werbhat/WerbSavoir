---
id: SAV-09-013
titre: Protéger, renouveler et détruire les clés
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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

#### Bonnes pratiques
- **Séparation des usages** : clés différentes pour le chiffrement, la signature et l'authentification.
- **Crypto-périodes** définies (le NIST propose 1 à 3 ans pour une clé privée de signature [S1] ; pour une AC racine hors ligne, 10 à 20 ans sont courants, avis).
- **Double contrôle / partage de secret** (Shamir *m-sur-n*) pour les clés racines (cérémonie de clés).
- **Journalisation** de chaque usage de clé sensible.
- **Inventaire cryptographique (CBOM)** : savoir quels algorithmes, clés et certificats sont utilisés où → prérequis à la migration post-quantique.
- **Crypto-agilité** : pouvoir changer d'algorithme **sans** réécrire le système (configuration plutôt que code en dur).

### Où générer et stocker la clé privée

| Niveau | Support | Exportable ? | Résistance au vol | Usage conseillé |
|--------|---------|--------------|-------------------|-----------------|
| 0 | Fichier non chiffré | Oui | ❌ Faible | Labo uniquement |
| 1 | Fichier chiffré par passphrase / PFX | Oui | Moyenne | Petits besoins |
| 2 | Magasin OS (CNG/KSP Windows, Keychain macOS) non exportable | Non | Bonne | Postes, serveurs Windows |
| 3 | **TPM** (2.0) | Non | Très bonne | Certificats machine, Windows Hello |
| 4 | **Token / smartcard** (YubiKey PIV, carte à puce, SafeNet eToken) | Non | Très bonne | Admin, code signing individuel |
| 5 | **HSM** réseau/PCIe (Thales Luna, Entrust nShield, Utimaco, AWS CloudHSM, Azure Managed HSM) | Non | Excellente | CA, code signing, TSA, clés critiques |
| 6 | **KMS cloud** (AWS KMS, Azure Key Vault, GCP KMS) | Non (signature à distance) | Excellente | CI/CD cloud, cosign `--key awskms://…` |

Interface standard vers les HSM/tokens : **PKCS#11** (Linux/macOS), **CNG/KSP** (Windows), **KMIP**.

### Protéger les clés : hiérarchie des exigences

| Clé | Exigence minimale | Idéal |
|-----|-------------------|-------|
| **Racine CA** | Hors-ligne, chiffrée, ≥ 2 copies en lieux distincts, accès à 2 personnes | HSM hors-ligne, **cérémonie de clés** documentée et filmée/témoignée |
| **Intermédiaire (émission)** | Serveur durci, clé chiffrée, accès journalisé | **HSM** (PKCS#11/KSP) |
| **Code signing** | Token/HSM **obligatoire** (public) | HSM/cloud signing + approbation |
| **TLS serveur** | Fichier `0600`, jamais en dépôt Git | TPM/KMS/agent (Vault, cert-manager) |
| **Client / utilisateur** | Non exportable (TPM, smartcard) | Carte/clé FIDO-PIV |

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
