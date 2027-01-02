---
id: SAV-02-017
titre: BitLocker - chiffrer et récupérer un poste Windows
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Windows
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "BitLocker overview"
    organisme: Microsoft
    version: "page du 2026-11-17"
    date: 2026-11-17
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/
  - titre: "BitLocker countermeasures"
    organisme: Microsoft
    version: "page du 2025-07-29"
    date: 2025-07-29
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/countermeasures
  - titre: "Configure BitLocker"
    organisme: Microsoft
    version: "page du 2025-07-29"
    date: 2025-07-29
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/configure
  - titre: "BitLocker planning guide"
    organisme: Microsoft
    version: "page du 2025-07-29"
    date: 2025-07-29
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/planning-guide
  - titre: "Suspend-BitLocker"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/bitlocker/suspend-bitlocker
  - titre: "BitLocker FAQ"
    organisme: Microsoft
    version: "page du 2026-10-08"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/faq
  - titre: "BitLocker operations guide"
    organisme: Microsoft
    version: "page du 2025-07-29"
    date: 2025-07-29
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/operations-guide
  - titre: "BitLocker recovery overview"
    organisme: Microsoft
    version: "page du 2025-07-29"
    date: 2025-07-29
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-overview
  - titre: "BitLocker recovery process"
    organisme: Microsoft
    version: "page du 2025-07-29"
    date: 2025-07-29
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-process
---
<!-- WerbSavoir – Développé par @WerbHat -->
# BitLocker : chiffrer et récupérer un poste Windows

## L'essentiel en 3 lignes
- BitLocker chiffre des volumes entiers sous Windows. Il protège les données d'un appareil perdu, volé ou mal mis au rebut [S1], **pas** celles d'une session ouverte.
- Avec la puce **TPM seule**, l'appareil s'ouvre sans rien demander : c'est suffisant contre un voleur ordinaire. Contre un attaquant compétent qui a l'appareil en main, il faut **TPM et code PIN**, et pas de mise en veille [S2].
- La **clé de récupération** doit être enregistrée dans l'annuaire **avant** le chiffrement. Sans elle, une panne de carte mère fait perdre les données ; mal gardée, elle annule la protection.

## Fonctionnement
### Les clés
```text
protecteurs (TPM, PIN, mot de passe de récupération…)
        │ déverrouillent
        ▼
clé principale du volume (VMK) ──► clé de chiffrement du volume (FVEK) ──► données
```

Comme pour LUKS, on peut avoir plusieurs protecteurs pour un même volume, et en changer sans rechiffrer le disque. Le TPM ne contient pas les données ni leur clé de chiffrement : il **libère** la clé principale si le démarrage est conforme.

### Chiffrement utilisé
| Réglage | Valeur |
|---|---|
| Par défaut | **XTS-AES 128 bits** [S3] |
| Possible | XTS-AES 256, et AES-CBC pour les disques amovibles lus par d'anciens Windows |
| Recommandé par Microsoft | XTS-AES pour tous les disques ; 256 bits si le matériel suit, ou si la réglementation l'impose [S3] |

Le choix doit être fait **avant** le chiffrement : changer la stratégie ne modifie pas les volumes déjà chiffrés. Il faut les déchiffrer, puis les chiffrer de nouveau.

### Protecteurs du disque système
**Légende** : ✅ protégé · ⚠️ protection partielle · ❌ protection insuffisante

| Protecteur | L'utilisateur doit | Contre un voleur ordinaire | Contre un attaquant équipé |
|---|---|---|---|
| TPM seul | Rien | ✅ Oui | ❌ Insuffisant |
| TPM + PIN | Saisir un code avant Windows | ✅ Oui | ✅ **Oui**, surtout avec un code étendu |
| TPM + clé de démarrage | Brancher une clé USB | ✅ Oui | ⚠️ Oui, si la clé n'est pas dans le même sac |
| TPM + PIN + clé | Les deux | ✅ Oui | ✅ Oui |
| Clé de démarrage sans TPM | Brancher la clé USB | ✅ Oui | ❌ Aucun contrôle du démarrage |
| Mot de passe seul | Le saisir | ⚠️ Partiel | ❌ Aucun blocage après plusieurs essais |

Un code PIN fait 4 à 20 chiffres selon la stratégie, 6 au minimum si elle n'est pas configurée [S3]. Un **code étendu** accepte lettres et symboles ; tous les claviers de démarrage ne les gèrent pas, il faut tester [S3]. La puce se verrouille après trop d'essais [S4] : un code court résiste donc bien mieux qu'un mot de passe de même longueur sur un disque copié.

### Autres protecteurs
| Protecteur | Usage |
|---|---|
| **Mot de passe de récupération** | 48 chiffres, à saisir sur l'écran bleu de récupération |
| Clé de récupération | Fichier sur clé USB |
| Agent de récupération (DRA) | Certificat de l'entreprise qui ouvre tous les volumes configurés |
| Déverrouillage réseau | Un poste avec PIN démarre sans code sur le réseau filaire de l'entreprise |
| Mot de passe, carte à puce | Disques de données et amovibles |

### Conformité du démarrage
Le TPM mesure chaque étape du démarrage dans ses registres (PCR). Si la configuration le permet, BitLocker s'appuie sur le **démarrage sécurisé** : il vérifie *qui a signé* le démarrage (PCR 7), au lieu du contenu exact de chaque composant. Les mises à jour de micrologiciel provoquent alors moins de demandes de récupération [S3].

Le PCR 11 change dès que le gestionnaire de démarrage passe la main. Un autre système lancé ensuite sur la même machine ne peut donc plus demander la clé au TPM [S2].

### Exigences
- TPM 1.2 ou plus récent pour le contrôle du démarrage. TPM 2.0 exige un mode **UEFI natif** [S1]. `mbr2gpt.exe` prépare un ancien disque.
- Deux partitions : celle de Windows et une partition système non chiffrée.
- Gestion de BitLocker : éditions **Pro, Entreprise et Éducation** [S1].

### « Chiffrement de l'appareil » et BitLocker
Le **chiffrement de l'appareil** active BitLocker tout seul, sur toutes les éditions de Windows, donc aussi Famille [S1].

- À l'installation, les disques sont chiffrés avec une **clé en clair**, équivalente à une protection suspendue. La protection ne devient réelle qu'une fois la clé de récupération enregistrée (compte Microsoft, Entra ID ou annuaire).
- Depuis Windows 11 24H2, les conditions matérielles sont allégées : beaucoup plus d'appareils sont concernés [S1].
- Conséquence pour le support : un particulier ou un petit service peut avoir un disque chiffré **sans le savoir**, et sans savoir où est sa clé.

### Chiffrement par le disque, chiffrement par le processeur
- **Disques qui se chiffrent eux-mêmes** : BitLocker peut leur déléguer le travail. La sécurité dépend alors du micrologiciel du disque. Si la stratégie n'est pas configurée, Windows utilise le chiffrement logiciel [S3]. Gardez ce choix (avis).
- **BitLocker accéléré par le matériel** : à partir de Windows 11 25H2, et 24H2 avec la mise à jour de septembre, les calculs peuvent être confiés à un moteur du processeur [S1]. C'est un autre mécanisme, qui dépend de puces récentes.

### État d'un volume
| État | Sens |
|---|---|
| Activé | Volume protégé |
| Désactivé | Volume en clair |
| **Suspendu** | Données chiffrées, mais **clé en clair sur le disque** : aucune protection |
| En attente d'activation | Chiffré avec une clé en clair, aucun vrai protecteur |

Un inventaire qui ne regarde que « chiffré à 100 % » se trompe : il faut aussi lire l'**état de la protection**.

### Suspendre sans oublier
Avant une mise à jour de micrologiciel ou une modification matérielle, on suspend la protection pour éviter la demande de récupération :

```powershell
Suspend-BitLocker -MountPoint C: -RebootCount 1   # reprise automatique après un redémarrage
Resume-BitLocker  -MountPoint C:
```

Sans `-RebootCount`, la protection reprend après le redémarrage suivant [S5]. Sur un appareil joint à Entra ID, elle peut toutefois ne pas reprendre si une stratégie exige l'enregistrement de la clé et que le réseau est absent [S6]. `-RebootCount 0` suspend **jusqu'à une reprise manuelle** [S5] : c'est ainsi que des postes restent sans protection pendant des mois.

### Commandes
```powershell
Get-BitLockerVolume                                   # état de tous les volumes
(Get-BitLockerVolume -MountPoint C:).KeyProtector     # protecteurs
manage-bde -status C:                                 # même chose, sans PowerShell
manage-bde -protectors -get C:                        # AFFICHE le mot de passe de récupération

# Chiffrer le disque système avec TPM et PIN
$pin = Read-Host -AsSecureString "Code PIN"
Add-BitLockerKeyProtector -MountPoint C: -RecoveryPasswordProtector
Enable-BitLocker -MountPoint C: -EncryptionMethod XtsAes256 -TpmAndPinProtector -Pin $pin

# Enregistrer la clé de récupération dans l'annuaire
$id = ((Get-BitLockerVolume C:).KeyProtector |
       Where-Object KeyProtectorType -eq RecoveryPassword).KeyProtectorId
manage-bde -protectors -adbackup  C: -id $id          # Active Directory
manage-bde -protectors -aadbackup C: -id $id          # Microsoft Entra ID
```

`-UsedSpaceOnly` ne chiffre que l'espace occupé. C'est rapide, et adapté à un disque neuf. Sur un disque qui a **déjà contenu** des données en clair, il faut chiffrer tout le disque : les fichiers supprimés y sont encore [S7].

### Déployer dans une entreprise
Stratégies sous *Configuration ordinateur › Modèles d'administration › Composants Windows › Chiffrement de lecteur BitLocker*, ou équivalent dans Intune :

| Stratégie | Réglage conseillé (avis) |
|---|---|
| Choisir la méthode de chiffrement | XTS-AES 256 pour les disques internes |
| Exiger une authentification supplémentaire au démarrage | TPM + PIN pour les portables sensibles et les postes d'administration |
| Longueur minimale du code PIN | 8 |
| Autoriser les codes PIN étendus | Oui, après essai des claviers |
| Méthodes de récupération du disque système | Enregistrer dans l'annuaire, et **ne pas activer BitLocker tant que ce n'est pas fait** |
| Rotation du mot de passe de récupération | Activée (appareils Entra) |
| Désactiver les nouveaux périphériques DMA quand l'ordinateur est verrouillé | Activé sur les appareils sans protection DMA du noyau |
| Refuser l'écriture sur les disques amovibles non protégés | Selon l'usage des clés USB |

Par défaut, **aucune** information de récupération n'est enregistrée dans l'annuaire ou Entra ID [S4]. Et si BitLocker était déjà activé avant l'entrée dans le domaine, l'enregistrement n'est pas fait après coup [S6] : lancez les commandes ci-dessus. Pour créer et lier ces stratégies, voir [[GPO_de_securite]].

### Récupération
Causes fréquentes d'une demande de clé [S8] : trop d'erreurs de PIN, mise à jour du micrologiciel, ordre de démarrage modifié, TPM effacé ou désactivé, carte mère changée, station d'accueil, disque déplacé dans un autre ordinateur, démarrage par le réseau.

Procédure pour le support [S9] :
1. **Vérifier l'identité** du demandeur par un autre canal. Une clé donnée au mauvais interlocuteur ouvre le disque volé.
2. Demander l'**identifiant de clé** affiché à l'écran, et retrouver le mot de passe correspondant dans l'annuaire ou Entra ID.
3. Chercher la **cause**. Une demande inexpliquée peut signaler une tentative de modification du démarrage.
4. Après usage, **changer** le mot de passe de récupération : Microsoft recommande de l'invalider [S7]. La rotation automatique le fait pour les appareils Entra.

Si le disque est endommagé, `repair-bde` tente de reconstruire les données avec la clé de récupération, vers un **autre** disque.

## Risques et attaques
**Légende** : ✅ protégé · ⚠️ dépend du cas · ❌ exposé

| Situation | TPM seul | TPM + PIN |
|---|---|---|
| Disque retiré et lu ailleurs | ✅ Protégé | ✅ Protégé |
| Portable éteint volé, voleur ordinaire | ⚠️ Protégé par le mot de passe Windows | ✅ Protégé |
| Portable éteint, attaquant équipé (écoute des composants) | ❌ **Exposé** | ✅ Protégé, code à trouver |
| Portable volé en **veille** | ❌ Exposé : clé en mémoire | ❌ **Exposé** aussi : aucun PIN n'est demandé à la reprise |
| Portable en hibernation ou éteint | ⚠️ Selon les lignes ci-dessus | ✅ Protégé |
| Session ouverte, programme malveillant | ❌ Non protégé | ❌ Non protégé |
| Protection suspendue | ❌ Non protégé | ❌ Non protégé |

Microsoft distingue deux profils [S2] :
- **Attaquant occasionnel**, accès bref, pas de matériel : le TPM seul convient.
- **Attaquant compétent avec du temps**, qui ouvre l'appareil et soude : TPM et code PIN étendu, veille désactivée, appareil éteint ou en hibernation dès qu'il quitte les mains de l'utilisateur.

Pour les postes d'administration, Microsoft recommande cette seconde configuration [S2].

### Attaques à connaître
| Attaque | Idée | Parade |
|---|---|---|
| Écoute du bus entre TPM et processeur | Avec le TPM seul, la clé circule au démarrage | PIN ; TPM intégré au processeur |
| Accès direct à la mémoire (DMA) | Un périphérique branché lit la mémoire | Protection DMA du noyau, stratégie DMA |
| Mémoire encore lisible après coupure | La clé y reste un court instant | PIN, arrêt complet, effacement par le micrologiciel |
| Démarrage modifié (*bootkit*) | Capturer la clé au démarrage | Démarrage sécurisé, TPM |
| Vol de la clé de récupération | Compte d'annuaire compromis, clé imprimée dans la sacoche | Droits limités, journalisation, rotation |
| **Abus de BitLocker** | Un intrus chiffre les disques et change les protecteurs | Limiter les administrateurs, sauvegardes hors ligne : voir [[Repondre_a_un_rancongiciel]] |

### Erreurs fréquentes
- Clé de récupération enregistrée sur le disque chiffré lui-même, ou collée sous l'ordinateur.
- Appareil déclaré « chiffré », mais protection suspendue.
- Tous les techniciens peuvent lire toutes les clés de récupération.
- Ordinateur supprimé de l'annuaire, clé perdue avec lui.
- PIN imposé sans prévoir les postes distants qui redémarrent la nuit.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Enregistrer les clés de récupération dans Entra ID ou Active Directory | Essentiel | Recommandation | [S9] |
| XTS-AES pour tous les disques | Essentiel | Recommandation | [S3] |
| TPM + PIN, sans veille, sur les postes d'administration sécurisés | Élevé | Recommandation | [S2] |
| Chiffrer le disque entier s'il a déjà contenu des données confidentielles en clair | Renforcé | Recommandation | [S7] |
| Remplacer le mot de passe de récupération après usage | Renforcé | Recommandation | [S7] |
| Chiffrer tous les ordinateurs portables | Essentiel | Avis | WerbSavoir |
| Suspendre avec un nombre de redémarrages limité | Essentiel | Avis | WerbSavoir |
| Contrôler chaque semaine l'état de la **protection**, pas seulement du chiffrement | Renforcé | Avis | WerbSavoir |
| Limiter et journaliser la lecture des clés de récupération | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Machine virtuelle Windows 11 Pro de test, sans donnée réelle, dans une console PowerShell élevée. L'exercice utilise un **disque virtuel** : le disque système n'est pas touché.

### 1. Créer un petit disque et le chiffrer
```powershell
# Dans diskpart :
#   create vdisk file=C:\labo.vhdx maximum=300 type=expandable
#   attach vdisk
#   create partition primary
#   format fs=ntfs quick label=LABO
#   assign letter=L
diskpart

$mdp = Read-Host -AsSecureString "Mot de passe du labo"
Set-Content L:\doc.txt "document confidentiel"
Enable-BitLocker -MountPoint L: -EncryptionMethod XtsAes256 -PasswordProtector -Password $mdp
Add-BitLockerKeyProtector -MountPoint L: -RecoveryPasswordProtector
```

### 2. Lire l'état
```powershell
Get-BitLockerVolume L: | Format-List VolumeStatus, ProtectionStatus, EncryptionMethod, KeyProtector
manage-bde -status L:
```

Repérez l'état du volume, la méthode, et l'état de la protection.

### 3. Verrouiller, puis ouvrir avec la clé de récupération
```powershell
$rec = ((Get-BitLockerVolume L:).KeyProtector | Where-Object KeyProtectorType -eq RecoveryPassword).RecoveryPassword
Lock-BitLocker -MountPoint L: -ForceDismount
Get-ChildItem L:\                                     # refusé
Unlock-BitLocker -MountPoint L: -RecoveryPassword $rec
Get-Content L:\doc.txt
```

### 4. Suspendre, et voir la différence
```powershell
Suspend-BitLocker -MountPoint L:
Get-BitLockerVolume L: | Format-List VolumeStatus, ProtectionStatus
Resume-BitLocker -MountPoint L:
```

Le volume reste « entièrement chiffré », alors que la protection est désactivée.

### 5. Nettoyer
```powershell
# Dans diskpart : select vdisk file=C:\labo.vhdx  puis  detach vdisk
diskpart
Remove-Item C:\labo.vhdx
```

**Questions**
1. Un inventaire indique « 100 % chiffré » pour tous les postes. Quelle colonne manque ?
2. Un portable d'administrateur est volé en veille, avec TPM et PIN. Que faut-il considérer comme compromis ?
3. Qui, dans votre organisation, peut lire toutes les clés de récupération ? Comment le sauriez-vous si elles avaient été consultées ?

Exercice **non exécuté** : aucune machine Windows de test n'était disponible. Les commandes viennent de la documentation de Microsoft et doivent être essayées sur une machine virtuelle.

## Fiches liées
- [[LUKS_chiffrement_de_disque]]
- [[Durcissement_d_un_poste_Windows]]
- [[GPO_de_securite]]
- [[Chiffrement_des_donnees_au_repos]]
- [[Modele_d_administration_en_niveaux]]
- [[Repondre_a_un_rancongiciel]]

## Sources
- [S1] *BitLocker overview*, Microsoft, version page du 2026-11-17, 2026-11-17 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/
- [S2] *BitLocker countermeasures*, Microsoft, version page du 2025-07-29, 2025-07-29 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/countermeasures
- [S3] *Configure BitLocker*, Microsoft, version page du 2025-07-29, 2025-07-29 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/configure
- [S4] *BitLocker planning guide*, Microsoft, version page du 2025-07-29, 2025-07-29 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/planning-guide
- [S5] *Suspend-BitLocker*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/bitlocker/suspend-bitlocker
- [S6] *BitLocker FAQ*, Microsoft, version page du 2026-10-08, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/faq
- [S7] *BitLocker operations guide*, Microsoft, version page du 2025-07-29, 2025-07-29 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/operations-guide
- [S8] *BitLocker recovery overview*, Microsoft, version page du 2025-07-29, 2025-07-29 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-overview
- [S9] *BitLocker recovery process*, Microsoft, version page du 2025-07-29, 2025-07-29 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-process
