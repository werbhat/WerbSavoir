---
id: SAV-09-029
titre: Signer des scripts PowerShell
domaine: 09_Cryptographie_PKI
sous_domaine: Signature
niveau: Renforcé
public: technicien
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "about_Signing"
    organisme: Microsoft
    version: "page"
    date: 2025-01-30
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_signing?view=powershell-7.5
  - titre: "about_Execution_Policies"
    organisme: Microsoft
    version: "page"
    date: 2026-08-31
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies?view=powershell-7.5
  - titre: "Set-AuthenticodeSignature"
    organisme: Microsoft
    version: "page"
    date: 2025-03-07
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/set-authenticodesignature?view=powershell-7.5
  - titre: "Script enforcement with App Control for Business"
    organisme: Microsoft
    version: "page"
    date: 2026-10-28
    url: https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/design/script-enforcement
  - titre: "Artifact Signing certificate management"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/artifact-signing/concept-certificate-management
  - titre: "Set up signing integrations to use Artifact Signing"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/artifact-signing/how-to-signing-integrations
  - titre: "PowerShell 2.0 removal from Windows"
    organisme: Microsoft
    version: "KB 5065506"
    date: 2025-08-11
    url: https://support.microsoft.com/en-us/topic/powershell-2-0-removal-from-windows-fe6d1edc-2ed2-4c33-b297-afe82a64200a
  - titre: "about_Character_Encoding"
    organisme: Microsoft
    version: "page"
    date: 2023-03-09
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding?view=powershell-7.6
  - titre: "Unblock-File"
    organisme: Microsoft
    version: "page"
    date: 2022-12-12
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/unblock-file?view=powershell-7.6
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Signer des scripts PowerShell

## L'essentiel en 3 lignes
- Une signature **Authenticode** s'ajoute à la fin du script ; toute modification la rend invalide.
- Avec `AllSigned`, un script ne s'exécute que s'il est signé par un éditeur de confiance.
- La stratégie d'exécution **n'est pas une frontière de sécurité** : pour imposer la règle, il faut App Control.

## Fonctionnement
**Trois conditions** pour qu'un script signé s'exécute sans question : contenu intact, chaîne menant à une racine approuvée, signataire présent dans les **éditeurs approuvés** [S1].

| Origine du certificat | Usage |
|---|---|
| Auto-signé | **Essais seulement** [S1] |
| Autorité interne ([[Architecture_et_installation_AD_CS]]) | Scripts d'entreprise (avis) |
| Autorité publique | Scripts diffusés à l'extérieur (avis) |

- Microsoft rappelle que la stratégie d'exécution relève de la défense en profondeur, **pas d'une frontière de sécurité** [S2]. Fixée par GPO, elle l'emporte sur les autres réglages [S2].
- Avec **App Control**, un script non autorisé s'exécute encore, mais en **mode de langage restreint** [S4]. La console interactive y passe aussi, même avec une stratégie en mode audit [S4] : testez avant de déployer.
- L'option `-TimestampServer` évite l'échec du script quand le certificat expire [S3].

### Comprendre le mécanisme

Une signature **Authenticode** ajoute en fin de script un bloc `# SIG # Begin signature block … # SIG # End signature block` contenant :
- le **hash** du script (SHA-256) signé avec la clé privée du signataire ;
- le **certificat public** du signataire (et sa chaîne) ;
- éventuellement un **horodatage** RFC 3161.

Supprimer ce bloc retire la signature. L'onglet **Signatures numériques** des propriétés du fichier l'affiche aussi.

Avec `AllSigned`, PowerShell vérifie :

| Vérification | Contrôle | Échec typique |
|---|---|---|
| **Intégrité** | Le hash correspond | Script modifié après signature (même l'encodage ou les fins de ligne) |
| **Chaîne de confiance** | Le certificat remonte à une **racine de confiance** | Racine non déployée |
| **Éditeur approuvé** | Le certificat du signataire est dans **Éditeurs approuvés** | Invite « Ne jamais exécuter / Exécuter une fois / Toujours exécuter » → échec en non interactif |

Le certificat doit porter l'EKU **Signature de code** (`1.3.6.1.5.5.7.3.3`).

> **À retenir** : une signature prouve l'**origine** et l'**intégrité**, pas que le script est **sûr**. Tout repose sur la protection de la clé privée et sur le contrôle de **qui** peut signer.

#### Que signe-t-on exactement ?

Pas les octets du fichier, mais le **texte** du script, converti en UTF-16, de la première ligne jusqu'au bloc de signature. *(Constaté le 2026-12-30 avec PowerShell 5.1 et un fichier UTF-8 avec BOM : voir l'exercice 2, qui recalcule l'empreinte.)*

```mermaid
flowchart LR
    F["Fichier .ps1"] -->|"sans le bloc SIG"| T["Texte en<br/>UTF-16"]
    T --> H["Empreinte<br/>SHA-256"]
    H --> S["Signature<br/>et certificat"]
    S -->|"en Base64,<br/>en commentaire"| F
```

**Pourquoi le savoir ?** Parce que l'encodage compte. Un script contenant des accents, enregistré en UTF-8 **sans** marque de début (BOM), est mal lu par Windows PowerShell 5.1, qui le croit dans l'ancien encodage « ANSI » ; PowerShell 7, lui, le lit bien [S8]. D'où la règle : **UTF-8 avec BOM** dès qu'il y a des accents. Lors d'un essai avec et sans BOM, le même texte a donné **deux empreintes différentes**.

**À VÉRIFIER** : une signature faite sans BOM par PowerShell 5.1 est-elle refusée par PowerShell 7 ? Non essayé (PowerShell 7 absent du poste).

**Le bloc est un commentaire** : chaque ligne commence par `#`. PowerShell l'ignore à l'exécution. Un script signé reste donc un script ordinaire, lisible partout.

#### Les cinq stratégies d'exécution

D'après la documentation de Microsoft [S2]. Un script signé par un éditeur **pas encore classé** provoque une question avec `AllSigned`.

**Légende** : 🔓 accepté · ⚠️ accepté avec avertissement · ⛔ refusé

| Stratégie | Script local non signé | Script téléchargé non signé |
|---|---|---|
| `Restricted` | ⛔ Refusé | ⛔ Refusé |
| `AllSigned` | ⛔ Refusé | ⛔ Refusé |
| `RemoteSigned` | 🔓 **Accepté** | ⛔ Refusé |
| `Unrestricted` | 🔓 Accepté | ⚠️ Accepté, avec un avertissement |
| `Bypass` | 🔓 Accepté | 🔓 Accepté, sans question |

« Téléchargé » signifie : porteur d'une **marque d'origine**, le flux caché `Zone.Identifier` ajouté au fichier. `Unblock-File` le supprime [S9]. L'utilisateur peut donc l'enlever lui-même : `RemoteSigned` est donc une aide contre l'erreur, pas une barrière.

### Cartographie

```mermaid
flowchart TD
    subgraph PKI["PKI interne (AD CS)"]
        ROOT["AC racine hors ligne"]
        ISS["AC d'émission (Enterprise)"]
        TPL["Modèle « Signature de scripts »"]
        ROOT -->|signe| ISS
        ISS --- TPL
    end
    subgraph DEV["Poste / serveur de signature"]
        KEY["Certificat de signature<br/>clé non exportable (TPM, carte, HSM)"]
        SCRIPT["Script .ps1 relu"]
        SIGNED["Script signé + horodaté"]
        TPL -->|"inscription (groupe autorisé)"| KEY
        SCRIPT -->|Set-AuthenticodeSignature| SIGNED
        KEY --> SIGNED
    end
    TSA["Horodatage RFC 3161 (externe :<br/>AD CS n'en fournit pas)"]
    SIGNED -.timestamp.-> TSA
    SHARE["Partage de scripts<br/>lecture seule pour les utilisateurs"]
    SIGNED --> SHARE
    subgraph GPO["GPO « Confiance scripts »"]
        G1["Racines de confiance"]
        G2["Éditeurs approuvés (.cer du signataire)"]
        G3["Stratégie d'exécution AllSigned"]
        G4["Journalisation des blocs de script"]
    end
    ROOT -. "certutil -dspublish" .-> G1
    KEY -. "export du .cer" .-> G2
    CLIENT["Postes clients"]
    SHARE --> CLIENT
    GPO --> CLIENT
```

| Composant | Rôle | Point d'attention |
|---|---|---|
| AC racine hors ligne / AC d'émission | Ancre de confiance / émission | AIA et CDP accessibles aux clients |
| Modèle « Signature de scripts » | Usage, durée, clé, droits | Clé **non exportable**, droits limités à un groupe, approbation |
| Groupe `GRP_Signataires_Scripts` | Seuls autorisés à demander le certificat | Peu de membres, revue régulière |
| Certificat de signature | Signe | Jamais copié sur des postes utilisateurs ; idéalement carte à puce / TPM / HSM |
| `.cer` public | Pour *Éditeurs approuvés* | À remplacer à chaque renouvellement |
| Serveur d'horodatage | Signature valable après expiration | Accès sortant HTTP depuis le **poste de signature** seulement |
| Partage de scripts | Source unique | Écriture réservée aux signataires / pipeline |

### Choisir sa méthode

| Critère | Auto-signé | **AD CS interne** | WDAC / AppLocker (complément) | Service cloud |
|---|---|---|---|---|
| Coût / délai | Nul / minutes | Infra existante / heures | Inclus / jours-semaines | Abonnement / jours |
| Contrôle de qui signe | Faible | **Bon** (modèle + groupe + approbation) | **Très bon** | Bon |
| Protection de la clé | Faible | Bonne (TPM, carte, HSM) | — | Très bonne (HSM) |
| Cycle de vie | Manuel | **Cadré** | Politiques versionnées | Géré |
| Production | ❌ (labo, test) | ✅ | ✅ défense en profondeur | ✅ |

> Un certificat acheté auprès d'une AC publique (DigiCert, Sectigo…) coûte cher et impose un stockage matériel : peu d'intérêt pour des scripts **internes**.
> **Recommandation** : AD CS pour signer + **WDAC/AppLocker** pour faire réellement respecter la règle.

### Méthode A — Certificat auto-signé (labo)

#### Créer le certificat

```powershell
$cert = New-SelfSignedCertificate -Type CodeSigningCert `
    -Subject 'CN=Scripts internes (AUTO-SIGNE - TEST)' -FriendlyName 'Signer scripts PowerShell' `
    -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 `
    -KeyExportPolicy NonExportable -NotAfter (Get-Date).AddYears(2) `
    -CertStoreLocation Cert:\CurrentUser\My          # ou Cert:\LocalMachine\My pour toute la machine
Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert  # contrôle
Export-Certificate -Cert $cert -FilePath .\signature-scripts.cer   # partie publique uniquement
```

#### L'approuver (poste de signature et postes cibles, en administrateur)

Un auto-signé est **sa propre racine** → il doit être dans **deux** magasins :
```powershell
Import-Certificate -FilePath .\signature-scripts.cer -CertStoreLocation Cert:\LocalMachine\Root
Import-Certificate -FilePath .\signature-scripts.cer -CertStoreLocation Cert:\LocalMachine\TrustedPublisher
```
Dans la console `certlm.msc`, le certificat apparaît alors dans *Personnel* (sur le poste de signature uniquement), *Autorités de certification racines de confiance* et *Éditeurs approuvés*.

> Sur les postes **cibles**, il est inutile de l'importer dans *Personnel* : seuls *Root* et *TrustedPublisher* comptent.

#### Limites

| Limite | Conséquence |
|---|---|
| Sa propre racine | Chaque poste lui fait confiance comme **AC** : surface d'attaque élargie |
| Clé sur le poste du développeur | Vol du poste = signature de code malveillant acceptée partout |
| Aucun contrôle ni audit | N'importe qui peut fabriquer un certificat d'apparence identique ; aucune trace |
| Pas de révocation | Retrait manuel (ou GPO) sur chaque poste |
| Renouvellement artisanal | Expiration non anticipée = scripts bloqués (sauf horodatage) |
| Un admin local peut approuver ses propres certificats | La GPO seule ne l'empêche pas |

> **Verdict** : bon pour **tester la chaîne** ; pas pour un déploiement d'entreprise.

### Méthode B — Certificat AD CS (production)

#### Architecture

- **Deux niveaux** : racine hors ligne + AC d'émission Enterprise ([[Architecture_et_installation_AD_CS]]). Option stricte : une **AC d'émission dédiée à la signature de code**.
- **AIA / CDP** HTTP accessibles à tous les clients.
- **RSA 3072** (ou 4096) + **SHA-256** minimum.

```powershell
certutil -dspublish -f racine.crt RootCA     # racine vers tous les membres du domaine
certutil -dspublish -f emettrice.crt SubCA   # AC intermédiaire
```

#### Modèle « Signature de scripts »

Dupliquer **Signature du code** (*Code Signing*) dans `certtmpl.msc` (méthode commune : [[Modeles_et_inscription_automatique_AD_CS]]) :

| Onglet | Réglage |
|---|---|
| Compatibilité | ≥ Windows Server 2012 R2 (selon le parc) |
| Général | Nom `SignatureDeScripts`, validité **1 à 2 ans**, renouvellement 6 semaines (choix de réglage, avis) ; **ne pas** publier dans AD |
| Traitement de la demande | ☐ *Autoriser l'exportation de la clé privée* |
| Chiffrement | KSP, **3072** bits, **SHA256** |
| Nom du sujet | *Construire à partir d'AD* (ou *Fournir dans la demande* selon la politique) |
| Extensions | *Signature de code* comme **seule** stratégie d'application |
| **Exigences d'émission** | ☑ **Approbation du gestionnaire de certificats de l'AC** (+ *signatures autorisées* si double validation) |
| Sécurité | Retirer *Utilisateurs authentifiés* de l'inscription ; **Lecture + Inscription** pour `GRP_Signataires_Scripts` ; **pas** d'inscription automatique |

Publier : `certsrv.msc` → *Modèles de certificats* → *Nouveau* → *Modèle de certificat à délivrer*.

#### Demander et récupérer le certificat

```powershell
# Compte membre de GRP_Signataires_Scripts, sur le poste de signature
Get-Certificate -Template 'SignatureDeScripts' -CertStoreLocation Cert:\CurrentUser\My   # nom COURT du modèle
# → demande en attente : un gestionnaire l'approuve dans certsrv.msc > Demandes en attente
Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Select-Object Subject, Thumbprint, NotAfter, HasPrivateKey
```

#### Exporter la partie publique (pour la GPO)

```powershell
$cert = Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Where-Object Thumbprint -eq 'EMPREINTE'
Export-Certificate -Cert $cert -FilePath .\signataire-scripts.cer    # aucune clé privée
```

### Signer et vérifier

#### Signer (toujours avec horodatage)

```powershell
$cert = Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Where-Object Thumbprint -eq 'EMPREINTE'
Set-AuthenticodeSignature -FilePath .\mon_script.ps1 -Certificate $cert `
    -HashAlgorithm SHA256 -TimestampServer 'http://timestamp.digicert.com'

# Tout un dossier (scripts, modules, manifestes)
Get-ChildItem .\Scripts -Include *.ps1,*.psm1,*.psd1 -Recurse |
    Set-AuthenticodeSignature -Certificate $cert -HashAlgorithm SHA256 -TimestampServer 'http://timestamp.digicert.com'
```
**Pourquoi horodater** : la signature reste valide **après** l'expiration du certificat (elle a été posée pendant sa validité). Sans horodatage, tous les scripts cessent de fonctionner le jour de l'expiration. TSA publiques : DigiCert, Sectigo (`http://timestamp.sectigo.com`)…

#### Vérifier

```powershell
Get-AuthenticodeSignature .\mon_script.ps1 | Format-List Status, StatusMessage, SignerCertificate, TimeStamperCertificate
```
Statut attendu : **`Valid`** (`UnknownError` = chaîne non approuvée, mais le fichier est bien signé).

**Statuts observés le 2026-12-26** (PowerShell 5.1, certificat auto-signé non approuvé)

| Situation | Statut |
|---|---|
| Script non signé | `NotSigned` |
| Signé, racine non approuvée | `UnknownError` |
| **Corps modifié** | `HashMismatch` |
| Ligne ajoutée **après** le bloc de signature | `NotSigned` |
| Fins de ligne converties en LF | `NotSigned` |

Un script altéré n'affiche donc pas toujours `HashMismatch` : n'acceptez que `Valid`.

#### Règles pratiques
- **Toute modification invalide la signature** (même l'encodage) → resigner après chaque édition.
- Enregistrer en **UTF-8 avec BOM** (accents sous Windows PowerShell 5.1).
- Git : `.gitattributes` avec `*.ps1 -text` pour ne pas convertir les fins de ligne.
- La signature d'un `.ps1` **ne couvre pas** les DLL, JSON ou scripts qu'il charge (voir les catalogues plus bas).

### Vérifier
```powershell
Get-AuthenticodeSignature .\deploy.ps1 | Format-List Status, StatusMessage, SignerCertificate, TimeStamperCertificate
```
| `Status` | Signification | Action |
|----------|---------------|--------|
| `Valid` | Signature OK, chaîne approuvée | ✅ |
| `NotSigned` | Pas de signature | Signer |
| `HashMismatch` | Fichier modifié **après** signature | Re-signer (ou alerte d'intégrité !) |
| `NotTrusted` | Racine/éditeur non approuvé | Déployer la racine / TrustedPublisher |
| `UnknownError` | Chaîne non construite, cert expiré sans horodatage, EKU manquant… | `certutil -verify -urlfetch` |
| `NotSupportedFileFormat` | Extension non signable | — |
| `Incompatible` | Format de signature non supporté | — |

### Imposer l'exécution de scripts signés
```powershell
Set-ExecutionPolicy AllSigned     -Scope LocalMachine   # tout doit être signé (même local)
Set-ExecutionPolicy RemoteSigned  -Scope LocalMachine   # seuls les scripts téléchargés doivent l'être
Get-ExecutionPolicy -List
```
⚠️ **L'ExecutionPolicy n'est pas une barrière de sécurité**. Pour *imposer* : **WDAC / App Control for Business** ou **AppLocker** en mode *Constrained Language* ; les scripts signés par un éditeur approuvé par la politique s'exécutent en *Full Language*, les autres en langage contraint.

Quand un script signé de **confiance non encore établie** est lancé, PowerShell demande :
`[V] Never run · [D] Do not run · [R] Run once · [A] Always run` → « Always » ajoute l'éditeur dans `TrustedPublisher` : à éviter en production, déployer plutôt par GPO.

### Bonnes pratiques spécifiques
- **Toute modification invalide la signature** (même un espace ou un changement de fin de ligne). Signez **en dernière étape du pipeline**, sur l'artefact final.
- Encodage : privilégier **UTF-8 avec BOM** pour les scripts contenant des caractères non-ASCII (PowerShell 5.1) ; évitez que l'éditeur ou Git (`autocrlf`) réécrive les fins de ligne après signature (`.gitattributes` : `*.ps1 -text` ou `eol=crlf` figé).
- **Un seul chemin de signature** : CI avec compte de service ; interdire les clés sur laptops.
- **Contrôle côté consommateur** : n'acceptez pas « n'importe quel certificat valide » mais **une empreinte autorisée** (sauf Artifact Signing, dont les certificats changent chaque jour [S5]) :
```powershell
$ok = @("A1B2C3...EMPREINTE_AUTORISEE")      # liste blanche
$sig = Get-AuthenticodeSignature $path
if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Thumbprint -notin $ok) { throw "Script non autorisé : $path" }
```
- **Modules** : signer les `.psm1`/`.psd1` **et** générer un **catalogue** pour tout le dossier :
```powershell
New-FileCatalog -Path .\MonModule -CatalogFilePath .\MonModule.cat -CatalogVersion 2.0
Set-AuthenticodeSignature .\MonModule.cat -Certificate $cert -TimestampServer http://timestamp.digicert.com
Test-FileCatalog -Path .\MonModule -CatalogFilePath .\MonModule.cat -Detailed
```

### Déploiement par GPO

GPO dédiée **« Confiance scripts PowerShell »**, liée d'abord à une UO pilote.

| Élément | Chemin GPO | Valeur |
|---|---|---|
| **Racines de confiance** | *Config. ordinateur → Stratégies → Paramètres Windows → Paramètres de sécurité → Stratégies de clé publique → Autorités de certification racines de confiance* | Automatique pour une AC d'entreprise ; sinon importer la racine (ou `certutil -dspublish`) |
| **Éditeurs approuvés** | *… → Stratégies de clé publique → Éditeurs approuvés* → Importer | `.cer` du signataire |
| **Stratégie d'exécution** | *Config. ordinateur → Modèles d'administration → Composants Windows → Windows PowerShell → Activer l'exécution des scripts* | Activé → **Autoriser uniquement les scripts signés** |
| **Journalisation** | Même dossier | *Journalisation de blocs de scripts* + *Transcription* vers un partage protégé |

```powershell
gpupdate /force
Get-ExecutionPolicy -List                         # MachinePolicy = AllSigned
Get-ChildItem Cert:\LocalMachine\TrustedPublisher
Get-AuthenticodeSignature \\serveur\scripts\mon_script.ps1
```

**Pourquoi la stratégie d'exécution ne suffit pas** : elle s'applique au **lancement d'un fichier** `.ps1`. Un utilisateur qui tape les mêmes lignes dans la console les exécute sans signature : l'exemple est de Microsoft [S2]. Elle répond à « ai-je lancé ce fichier par erreur ? », et non à « cette personne a-t-elle le droit ? ».

| Question | Stratégie d'exécution | App Control |
|---|---|---|
| Qui décide ? | PowerShell lui-même | Le système |
| Portée | Fichiers `.ps1` | Programmes, bibliothèques, scripts |
| Contournable par l'utilisateur ? | **Oui** | Non, si la politique est bien faite |

### Rendre la signature contraignante

La stratégie d'exécution **n'est pas une frontière de sécurité**. Mesures, de la plus utile à la plus lourde :

#### App Control for Business (WDAC) ou AppLocker — le vrai verrou
- Règle de **signataire** : seuls les scripts signés par votre certificat / votre AC sont approuvés.
- PowerShell passe automatiquement en **Constrained Language Mode** pour le reste.
- WDAC peut **signer sa propre politique**. Commencer en **mode audit**.

#### Protéger la clé de signature

| Option | Avantage | Contrainte |
|---|---|---|
| TPM (KSP du TPM) | Clé non exportable liée à la machine | Liée au poste de signature |
| Carte à puce / YubiKey PIV | Jamais exposée, double facteur | Gestion des jetons |
| HSM / Azure Key Vault (Managed HSM) | Protection, journalisation, partage contrôlé | Coût ; vérifier le support des `.ps1` |

#### Station de signature et pipeline
- Poste / serveur **dédié et durci** (pas de navigation ni de messagerie).
- Dépôt Git avec **revue obligatoire** ; signature par un **pipeline CI** dont la clé est en HSM.
- Séparation des rôles : qui écrit ≠ qui valide ≠ qui signe.
- Services gérés (ex. *Azure Artifact Signing*, ex-*Trusted Signing*) : la signature Authenticode de PowerShell est prise en charge [S6].

#### Catalogues pour les fichiers non signables
```powershell
New-FileCatalog -Path .\lib -CatalogFilePath .\lib.cat -CatalogVersion 2
Set-AuthenticodeSignature -FilePath .\lib.cat -Certificate $cert -HashAlgorithm SHA256 -TimestampServer 'http://timestamp.digicert.com'
Test-FileCatalog -Path .\lib -CatalogFilePath .\lib.cat     # le script peut refuser de continuer en cas d'écart
```

#### Autres pistes
JEA (administration à distance restreinte) · distribution par Intune / SCCM / MSIX · application .NET signée (PS2EXE n'est **pas** une protection) · partage en lecture seule + NTFS strict · **désactiver PowerShell 2.0** (contournement classique) ; il est retiré de Windows 11 24H2 depuis août 2025 et de Windows Server 2025 depuis septembre 2025 [S7].

### Cycle de vie — renouvellement, révocation

**Renouvellement**
1. Demander le nouveau certificat **≥ 6 semaines** avant l'expiration.
2. **Ajouter** le nouveau `.cer` aux *Éditeurs approuvés* (garder l'ancien pendant la transition).
3. **Resigner** tous les scripts (avec horodatage).
4. Retirer l'ancien certificat de la GPO après validation.

**Compromission**
1. **Retirer immédiatement** le certificat des *Éditeurs approuvés* (GPO) — parade la plus rapide et fiable.
2. Révoquer sur l'AC (raison *keyCompromise*) et publier la CRL ([[Revocation_CRL_et_OCSP]]).
3. Nouvelle clé, nouveau certificat, resignature complète.
4. Analyser quels scripts ont été signés avec la clé compromise.

> La vérification de révocation à l'exécution dépend des clients et de l'accès aux CDP : ne pas compter **uniquement** dessus.

### Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `NotSigned` | Pas de bloc de signature | Signer |
| `HashMismatch` | Fichier modifié / réencodé après signature | Resigner ; `.gitattributes` |
| `UnknownError`, « chaîne non approuvée » | Racine absente | Publication AD / GPO ; `certutil -verify -urlfetch cert.cer` |
| `NotTrusted` ou invite « éditeur non approuvé » | Absent des *Éditeurs approuvés* | Importer le `.cer` (GPO) |
| « L'exécution de scripts est désactivée » | `Restricted` ou GPO non appliquée | `gpupdate /force`, `Get-ExecutionPolicy -List` |
| Certificat introuvable avec `-CodeSigningCert` | Mauvais magasin ou EKU absent | `Get-ChildItem Cert:\CurrentUser\My` ; vérifier le modèle |
| Échec de l'horodatage | Pas d'accès HTTP vers la TSA | Ouvrir le flux depuis le poste de signature / changer de TSA |
| `Get-Certificate -Template` refusé | Nom d'affichage au lieu du nom court | Nom **sans espaces** |
| Demande en attente indéfiniment | Approbation requise | `certsrv.msc` → *Demandes en attente* |

```powershell
Get-AuthenticodeSignature .\script.ps1 | Format-List *
certutil -verify -urlfetch .\signataire-scripts.cer
Get-WinEvent -LogName 'Microsoft-Windows-PowerShell/Operational' -MaxEvents 20
```

### Checklist de mise en production

**PKI** — [ ] racine hors ligne + AC d'émission, AIA/CDP accessibles · [ ] modèle : clé non exportable, RSA 3072, SHA-256, approbation · [ ] groupe de signataires restreint · [ ] clé en TPM / carte / HSM
**Signature** — [ ] poste de signature dédié · [ ] horodatage fonctionnel · [ ] revue avant signature · [ ] `.gitattributes`
**GPO** — [ ] racine distribuée · [ ] éditeur approuvé · [ ] `AllSigned` · [ ] journalisation · [ ] testé sur UO pilote
**Défense en profondeur** — [ ] WDAC/AppLocker (audit → application) · [ ] PowerShell 2.0 désactivé · [ ] partage en lecture seule · [ ] catalogues pour les DLL
**Exploitation** — [ ] alerte 6 semaines avant expiration · [ ] procédure de révocation testée · [ ] revue du groupe de signataires

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Certificat auto-signé approuvé sur tout le parc** : qui vole la clé signe pour tout le monde.
- **Bibliothèques et fichiers de configuration** chargés par le script : non couverts par sa signature. Un catalogue signé (`New-FileCatalog`) peut les couvrir (avis).
- **Fins de ligne modifiées par Git** : la signature devient invalide. Déclarez `*.ps1 -text` dans `.gitattributes` (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Certificat délivré à un groupe restreint, après approbation, clé non exportable | Renforcé | Avis | — |
| Horodater chaque signature | Essentiel | Recommandation | [S3] |
| Diffuser racine et éditeur approuvé par GPO | Renforcé | Avis | — |
| Imposer avec App Control, d'abord en mode audit | Élevé | Recommandation | [S4] |
| Journaliser les blocs de script ([[Securite_de_PowerShell]]) | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Uniquement sur une machine virtuelle **de test** : l'exercice ajoute une racine de confiance. Prenez un instantané avant.

```powershell
$cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject 'CN=Labo scripts (TEST)' `
  -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 -KeyExportPolicy NonExportable `
  -CertStoreLocation Cert:\CurrentUser\My
'"bonjour"' | Set-Content .\essai.ps1 -Encoding UTF8
Set-AuthenticodeSignature .\essai.ps1 -Certificate $cert -HashAlgorithm SHA256
(Get-AuthenticodeSignature .\essai.ps1).Status          # chaîne non approuvée
Export-Certificate $cert -FilePath .\labo.cer
# En administrateur, sur cette machine de test seulement :
Import-Certificate .\labo.cer -CertStoreLocation Cert:\LocalMachine\Root
Import-Certificate .\labo.cer -CertStoreLocation Cert:\LocalMachine\TrustedPublisher
(Get-AuthenticodeSignature .\essai.ps1).Status          # Valid attendu
Copy-Item .\essai.ps1 .\ajout.ps1 ; Add-Content .\ajout.ps1 '# ajout'
(Get-AuthenticodeSignature .\ajout.ps1).Status          # ligne après le bloc : NotSigned
(Get-Content .\essai.ps1 -Raw).Replace('bonjour','bonsoir') | Set-Content .\essai.ps1 -Encoding UTF8 -NoNewline
(Get-AuthenticodeSignature .\essai.ps1).Status          # corps modifié : HashMismatch
```

1. Pourquoi faut-il **deux** magasins pour un certificat auto-signé ?
2. En cas de vol de la clé, quel magasin nettoyer en premier ?
3. Nettoyage : revenez à l'instantané.

Signature, horodatage, statuts et catalogue essayés le 2026-12-26 avec un certificat en mémoire.

**À VÉRIFIER** : la partie AD CS, la GPO et l'approbation dans les magasins (statut `Valid`) n'ont pas été exécutées (aucun Windows Server de test disponible).

### Exercice 2 : ouvrir le bloc de signature

Cet exercice n'ajoute **aucune** confiance à la machine : le certificat reste en mémoire et le dossier est effacé.

```powershell
$d = New-Item -ItemType Directory (Join-Path $env:TEMP "labo-$(Get-Random)"); Push-Location $d
$X = 'Security.Cryptography.X509Certificates'
$rsa = [Security.Cryptography.RSA]::Create(3072)
$dem = New-Object "$X.CertificateRequest" 'CN=Labo scripts', $rsa, 'SHA256', ([Security.Cryptography.RSASignaturePadding]::Pkcs1)
$usage = [Security.Cryptography.OidCollection]::new(); [void]$usage.Add('1.3.6.1.5.5.7.3.3')      # signature de code
$dem.CertificateExtensions.Add((New-Object "$X.X509EnhancedKeyUsageExtension" $usage, $false))
$cert = $dem.CreateSelfSigned((Get-Date).AddDays(-1), (Get-Date).AddDays(30))
[IO.File]::WriteAllText("$d\essai.ps1", "'bonjour'`r`n", [Text.UTF8Encoding]::new($true))
"Statut          : $((Set-AuthenticodeSignature .\essai.ps1 -Certificate $cert -HashAlgorithm SHA256).Status)"

$corps, $bloc = [IO.File]::ReadAllText("$d\essai.ps1") -split '\r\n# SIG # Begin signature block\r\n', 2
$b64 = ($bloc -split '\r\n' | Where-Object { $_ -notmatch 'SIG #' }) -replace '^# ', '' -join ''
Add-Type -AssemblyName System.Security
$cms = [Security.Cryptography.Pkcs.SignedCms]::new(); $cms.Decode([Convert]::FromBase64String($b64))
$hex = { param($o) -join ($o | ForEach-Object { $_.ToString('x2') }) }
"Certificat      : $($cms.Certificates[0].Subject)"
"Empreinte lue   : $(& $hex $cms.ContentInfo.Content[-32..-1])"
$u = [Text.Encoding]::Unicode; $octets = $u.GetPreamble() + $u.GetBytes($corps)
"Recalculée      : $(& $hex ([Security.Cryptography.SHA256]::Create().ComputeHash([byte[]]$octets)))"
Pop-Location; Remove-Item -Recurse $d
```

4. Les deux empreintes sont égales, et pourtant le statut n'est pas `Valid` : que manque-t-il ?
5. Ajoutez un espace à `$corps` avant le calcul. Que devient l'empreinte ?
6. Le bloc contient-il la clé privée du signataire ? Que peut-on en extraire ?

Exercice exécuté le 2026-12-30 avec Windows PowerShell 5.1 : statut `UnknownError` (chaîne non approuvée), empreintes identiques.

## Fiches liées
- [[Securite_de_PowerShell]]
- [[Bases_de_PowerShell]]
- [[Signature_de_code_et_horodatage]]
- [[GPO_de_securite]]
- [[Modeles_et_inscription_automatique_AD_CS]]

## Sources
- [S1] *about_Signing*, Microsoft, version page, 2025-01-30 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_signing?view=powershell-7.5
- [S2] *about_Execution_Policies*, Microsoft, version page, 2026-08-31 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies?view=powershell-7.5
- [S3] *Set-AuthenticodeSignature*, Microsoft, version page, 2025-03-07 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/set-authenticodesignature?view=powershell-7.5
- [S4] *Script enforcement with App Control for Business*, Microsoft, version page, 2026-10-28 — https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/design/script-enforcement
- [S5] *Artifact Signing certificate management*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/azure/artifact-signing/concept-certificate-management
- [S6] *Set up signing integrations to use Artifact Signing*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/azure/artifact-signing/how-to-signing-integrations
- [S7] *PowerShell 2.0 removal from Windows*, Microsoft, version KB 5065506, 2025-08-11 — https://support.microsoft.com/en-us/topic/powershell-2-0-removal-from-windows-fe6d1edc-2ed2-4c33-b297-afe82a64200a
- [S8] *about_Character_Encoding*, Microsoft, version page, 2023-03-09 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding?view=powershell-7.6
- [S9] *Unblock-File*, Microsoft, version page, 2022-12-12 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/unblock-file?view=powershell-7.6
