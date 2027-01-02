---
id: SAV-02-019
titre: Administrer Active Directory en PowerShell - commandes essentielles
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Active_Directory
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2027-01-02
sources:
  - titre: "ActiveDirectory Module (AD DS Administration Cmdlets)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/
  - titre: "Set-ADAccountPassword (ActiveDirectory)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/set-adaccountpassword
  - titre: "Search-ADAccount (ActiveDirectory)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/search-adaccount
  - titre: "New-ADComputer (ActiveDirectory)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/new-adcomputer
  - titre: "Find out when your Password Expires (AD PowerShell)"
    organisme: Microsoft
    version: "archive"
    date: 2024-11-06
    url: https://learn.microsoft.com/en-us/archive/blogs/adpowershell/find-out-when-your-password-expires
---
<!-- WerbSavoir – Développé par @WerbHat -->

# Administrer Active Directory en PowerShell - commandes essentielles

## L'essentiel en 3 lignes

- Le module **ActiveDirectory** (fourni par RSAT) regroupe les cmdlets d'administration d'un annuaire AD DS - sur le modèle verbe-nom `Get-ADUser`, `New-ADGroup`, `Set-ADComputer` - pour agir sur utilisateurs, groupes, ordinateurs, unités d'organisation (OU) et domaine.
- Cette fiche est un **aide-mémoire de gestion quotidienne** (créer, modifier, déplacer, désactiver, supprimer, rechercher) ; l'installation du module et les requêtes d'**audit/surveillance** sont traitées dans [[Guide_RSAT]], les notions d'annuaire dans [[Fondamentaux_Active_Directory]].
- Toutes les commandes s'exécutent depuis un poste d'administration disposant de RSAT et d'un compte habilité ; elles modifient directement l'annuaire, donc à tester **en lab isolé** avant tout usage réel.

> **Statut - À vérifier.** Chaque cmdlet et ses paramètres sont vérifiés dans la documentation Microsoft (pages datées du 2025-05-14, voir *Sources*). Les exemples **n'ont pas été exécutés contre un domaine de production** : valider la syntaxe exacte (noms d'attributs, OU, filtres) dans votre environnement avant emploi.

## Fonctionnement

### Convention et prérequis

- **Modèle de nommage** : `Verbe-ADNom`. Verbes courants : `Get` (lire), `New` (créer), `Set` (modifier), `Remove` (supprimer), `Add`/`Remove` (appartenance), `Enable`/`Disable`/`Unlock` (état du compte), `Move` (déplacer), `Rename` (renommer).
- **Où trouver les cmdlets** : le module liste plus de 130 cmdlets AD DS (source [S1]). Cette fiche ne reprend que le socle de gestion.
- **Chargement du module** (poste avec RSAT) :

```powershell
Import-Module ActiveDirectory          # charge le module (auto-chargé depuis PowerShell 3.0)
Get-Command -Module ActiveDirectory    # liste toutes les cmdlets disponibles
Get-Help Get-ADUser -Full              # aide détaillée d'une cmdlet
```

- **Identité d'un objet** (`-Identity`) : se désigne par `sAMAccountName`, nom unique (DN), GUID ou SID (source [S2]). Ex. `-Identity jdupont` ou `-Identity "CN=Jean Dupont,OU=Comptes,DC=exemple,DC=lan"`.
- **Cibler un contrôleur de domaine précis** : `-Server dc01.exemple.lan`. **Agir avec un autre compte** : `-Credential (Get-Credential)`.
- **Filet de sécurité** : la plupart des cmdlets de modification acceptent `-WhatIf` (simule sans appliquer) et `-Confirm` (demande confirmation). Les utiliser systématiquement avant une action de masse.

### Variables de travail (à régler une fois en tête de script)

Comme dans [[Integrer_une_machine_Windows_au_domaine]], on fixe les paramètres au début pour ne plus toucher aux commandes :

```powershell
$Domaine = "exemple.lan"                          # nom DNS du domaine
$DC      = "dc01.exemple.lan"                      # contrôleur de domaine ciblé (FQDN)
$OU      = "OU=Comptes,DC=exemple,DC=lan"          # OU de travail (DN)
$Identite = "jdupont"                              # compte cible (sAMAccountName)
```

| Variable | Rôle | Exemple |
| --- | --- | --- |
| `$Domaine` | Nom DNS du domaine | `exemple.lan` |
| `$DC` | Contrôleur de domaine ciblé (FQDN) | `dc01.exemple.lan` |
| `$OU` | Unité d'organisation de travail (DN) | `OU=Comptes,DC=exemple,DC=lan` |
| `$Identite` | Compte cible (`sAMAccountName`) | `jdupont` |

### 1. Utilisateurs

```powershell
# Lire
Get-ADUser -Identity $Identite -Properties *                  # toutes les propriétés d'un compte
Get-ADUser -Filter "Department -eq 'Finance'" -SearchBase $OU # recherche filtrée sous une OU
Get-ADUser -Filter * -SearchBase $OU | Select SamAccountName,Enabled

# Créer (compte activé avec un mot de passe initial)
New-ADUser -Name "Jean Dupont" -SamAccountName jdupont `
  -UserPrincipalName "jdupont@$Domaine" -Path $OU `
  -AccountPassword (Read-Host -AsSecureString "Mot de passe initial") `
  -Enabled $true -ChangePasswordAtLogon $true

# Modifier un attribut
Set-ADUser -Identity $Identite -Title "Comptable" -Department "Finance"

# Activer / désactiver / déverrouiller
Enable-ADAccount  -Identity $Identite
Disable-ADAccount -Identity $Identite
Unlock-ADAccount  -Identity $Identite

# Réinitialiser le mot de passe (administrateur, sans l'ancien) - source [S2]
Set-ADAccountPassword -Identity $Identite -Reset `
  -NewPassword (ConvertTo-SecureString -AsPlainText "MotDePasseFort!2027" -Force)

# Forcer le changement au prochain ouverture de session
Set-ADUser -Identity $Identite -ChangePasswordAtLogon $true

# Supprimer
Remove-ADUser -Identity $Identite -WhatIf      # simuler d'abord
```

> `Set-ADAccountPassword -Reset` exige `-NewPassword` et n'a pas besoin de l'ancien mot de passe ; il ne fonctionne **pas** sur un contrôleur en lecture seule (RODC) ni via le port catalogue global (source [S2]).

### 2. Groupes et appartenances

```powershell
# Lire un groupe et ses membres
Get-ADGroup  -Identity "G_Finance" -Properties Description,GroupScope,GroupCategory
Get-ADGroupMember -Identity "G_Finance" -Recursive       # membres, y compris imbriqués
Get-ADPrincipalGroupMembership -Identity $Identite       # groupes d'un utilisateur

# Créer un groupe de sécurité global
New-ADGroup -Name "G_Finance" -GroupScope Global -GroupCategory Security -Path $OU

# Gérer l'appartenance
Add-ADGroupMember    -Identity "G_Finance" -Members jdupont,mmartin
Remove-ADGroupMember -Identity "G_Finance" -Members jdupont -WhatIf

# Modifier / supprimer
Set-ADGroup    -Identity "G_Finance" -Description "Service comptabilité"
Remove-ADGroup -Identity "G_Finance" -WhatIf
```

### 3. Ordinateurs

```powershell
# Lire
Get-ADComputer -Identity "POSTE-01" -Properties OperatingSystem,LastLogonDate
Get-ADComputer -Filter * -SearchBase $OU | Select Name,Enabled,OperatingSystem

# Pré-créer un compte machine (ne joint pas la machine) - source [S4]
New-ADComputer -Name "POSTE-01" -SamAccountName "POSTE-01" -Path $OU

# Désactiver / supprimer un compte machine
Disable-ADAccount -Identity "POSTE-01$"          # noter le $ final pour un compte machine
Remove-ADComputer -Identity "POSTE-01" -WhatIf
```

> La jonction d'une machine au domaine et la pré-création de compte (`New-ADComputer`, `djoin`) sont détaillées dans [[Integrer_une_machine_Windows_au_domaine]].

### 4. Unités d'organisation (OU) et déplacement d'objets

```powershell
# Créer une OU (protégée contre la suppression accidentelle par défaut)
New-ADOrganizationalUnit -Name "Comptes" -Path "DC=exemple,DC=lan"

# Lire / modifier
Get-ADOrganizationalUnit -Filter * | Select Name,DistinguishedName
Set-ADOrganizationalUnit -Identity $OU -Description "Comptes utilisateurs"

# Déplacer un objet vers une autre OU
Move-ADObject -Identity "CN=Jean Dupont,OU=Comptes,DC=exemple,DC=lan" `
  -TargetPath "OU=Finance,DC=exemple,DC=lan"

# Renommer un objet (change le CN, pas le sAMAccountName)
Rename-ADObject -Identity "CN=Jean Dupont,OU=Comptes,DC=exemple,DC=lan" -NewName "Jean P. Dupont"

# Supprimer une OU protégée : retirer d'abord la protection
Set-ADOrganizationalUnit -Identity $OU -ProtectedFromAccidentalDeletion $false
Remove-ADOrganizationalUnit -Identity $OU -Recursive -WhatIf
```

### 5. Recherche, filtres et objets génériques

```powershell
# Filtre PowerShell (-Filter) et filtre LDAP (-LDAPFilter)
Get-ADUser -Filter "Enabled -eq $true -and Title -like 'Compt*'"
Get-ADObject -LDAPFilter "(objectClass=organizationalUnit)" -SearchBase "DC=exemple,DC=lan"

# Portée de recherche
Get-ADUser -Filter * -SearchBase $OU -SearchScope OneLevel   # Base | OneLevel | Subtree

# Comptes à risque - commutateurs de Search-ADAccount (source [S3])
Search-ADAccount -AccountDisabled -UsersOnly                 # comptes désactivés
Search-ADAccount -LockedOut -UsersOnly                       # comptes verrouillés
Search-ADAccount -PasswordExpired -UsersOnly                 # mot de passe DÉJÀ expiré
Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00      # inactifs depuis 90 jours
Search-ADAccount -AccountExpiring -TimeSpan 15.00:00:00      # COMPTE (pas le mot de passe) expirant sous 15 jours
```

> `Search-ADAccount -PasswordExpired` ne retourne que les mots de passe **déjà** expirés ; il n'existe pas de commutateur pour ceux qui vont **bientôt** expirer. `-AccountExpiring` porte sur l'expiration du **compte** (attribut `accountExpires`), pas sur celle du mot de passe.

```powershell
# Mot de passe expirant PROCHAINEMENT - attribut calculé msDS-UserPasswordExpiryTimeComputed (source [S5])
# La date n'est pas exposée par Search-ADAccount : on la lit sur chaque compte, au format FILETIME, puis on la convertit.
$Limite = (Get-Date).AddDays(15)                             # fenêtre d'alerte : 15 jours
Get-ADUser -Filter "Enabled -eq $true -and PasswordNeverExpires -eq $false" `
  -Properties "msDS-UserPasswordExpiryTimeComputed" |
  Select-Object SamAccountName,
    @{Name="Expiration"; Expression={[datetime]::FromFileTime($_."msDS-UserPasswordExpiryTimeComputed")}} |
  Where-Object { $_.Expiration -le $Limite } |
  Sort-Object Expiration
```

> `msDS-UserPasswordExpiryTimeComputed` est un **attribut calculé** : il reste vide si on demande `-Properties *`, d'où le nom explicite dans `-Properties`. On écarte les comptes « mot de passe n'expire jamais » (`PasswordNeverExpires -eq $false`), dont la valeur brute vaut `9223372036854775807`. Cette méthode tient compte des **stratégies de mot de passe affinées** (FGPP), contrairement à un calcul manuel sur `PasswordLastSet`.

> Les requêtes d'**audit et de chasse** (SPN/kerberoast, pré-auth désactivée, inventaire des OS, membres de *Domain Admins*) figurent dans l'aide-mémoire de [[Guide_RSAT]], pour ne pas les dupliquer ici.

### 6. Domaine, forêt et politique de mot de passe

```powershell
Get-ADDomain                              # FQDN, SID, DN, niveau fonctionnel, maîtres d'opérations
Get-ADForest                              # forêt, domaines, niveau fonctionnel
Get-ADDomainController -Filter *          # contrôleurs de domaine
Get-ADDefaultDomainPasswordPolicy         # longueur, historique, durée de vie des mots de passe
```

## Risques et attaques

- **Action irréversible ou de masse** : `Remove-AD*`, `Set-ADAccountPassword`, `Disable-ADAccount` appliqués sans `-WhatIf` sur un filtre trop large peuvent désactiver ou supprimer de nombreux comptes. Toujours simuler d'abord.
- **Comptes à privilèges exposés** : exécuter ces commandes avec un compte membre de *Domain Admins* sur un poste non durci expose le secret à un vol d'identifiants (pass-the-hash, keylogger). Voir [[Modele_d_administration_en_niveaux]].
- **Mots de passe en clair dans les scripts** : `ConvertTo-SecureString -AsPlainText ... -Force` inscrit le mot de passe en clair dans le script et l'historique PowerShell. À proscrire hors lab ; préférer `Read-Host -AsSecureString` ou un coffre.
- **Délégation trop large** : donner le droit de créer/modifier des comptes sur une OU entière à un technicien dépasse souvent le besoin. Déléguer au plus juste (principe du moindre privilège).
- **Traçabilité** : les modifications d'annuaire doivent être journalisées côté contrôleur de domaine (voir [[Journaux_d_evenements_Windows]]) pour être imputables.

## Protections et exigences

| Mesure | Niveau | Nature | Source |
| --- | --- | --- | --- |
| Administrer depuis un poste d'administration dédié et durci (PAW), jamais depuis un poste bureautique | Renforcé | Recommandation | [[Modele_d_administration_en_niveaux]] ; ANSSI - Administration sécurisée (À VÉRIFIER - référence exacte à ouvrir) |
| Utiliser des comptes d'administration distincts des comptes bureautiques, selon le modèle en niveaux (tiering) | Essentiel | Recommandation | [[Modele_d_administration_en_niveaux]] |
| Simuler toute action de modification ou de suppression avec `-WhatIf` avant exécution | Essentiel | Avis | Bonne pratique d'exploitation |
| Ne jamais stocker de mot de passe en clair dans un script ; saisie par `Read-Host -AsSecureString` ou coffre | Essentiel | Recommandation | Microsoft - Set-ADAccountPassword [S2] |
| Déléguer les droits d'administration AD au plus juste (moindre privilège, par OU) | Renforcé | Recommandation | [[Fondamentaux_Active_Directory]] |
| Journaliser et auditer les modifications d'annuaire sur les contrôleurs de domaine | Renforcé | Recommandation | [[Journaux_d_evenements_Windows]] |
| Exiger le changement du mot de passe initial à la première ouverture de session (`-ChangePasswordAtLogon $true`) | Essentiel | Recommandation | Microsoft - ActiveDirectory Module [S1] |

## Exercice pratique en lab isolé

> **Cadre** : à réaliser uniquement sur un domaine de laboratoire isolé (VM/conteneur), jamais sur un annuaire de production.

1. Sur un poste RSAT du lab, charger le module : `Import-Module ActiveDirectory`, puis `Get-ADDomain` pour confirmer la connexion.
2. Créer une OU de test : `New-ADOrganizationalUnit -Name "Lab-Test" -Path "DC=exemple,DC=lan"`.
3. Créer un utilisateur dans cette OU avec `New-ADUser` (mot de passe via `Read-Host -AsSecureString`, `-ChangePasswordAtLogon $true`).
4. Créer un groupe `G_Lab` (`New-ADGroup`), y ajouter l'utilisateur (`Add-ADGroupMember`), puis vérifier avec `Get-ADGroupMember -Recursive`.
5. Réinitialiser le mot de passe du compte (`Set-ADAccountPassword -Reset`), le verrouiller/déverrouiller (simuler un échec puis `Unlock-ADAccount`), le désactiver (`Disable-ADAccount`).
6. Lister les comptes désactivés (`Search-ADAccount -AccountDisabled -UsersOnly`) et retrouver le compte de test. Lister ensuite les mots de passe expirés (`Search-ADAccount -PasswordExpired`), puis ceux qui expirent sous 15 jours avec la requête `msDS-UserPasswordExpiryTimeComputed` ci-dessus.
7. Déplacer le compte vers une seconde OU (`Move-ADObject`), puis nettoyer : retirer la protection de l'OU, supprimer l'utilisateur, le groupe et les OU (`-WhatIf` d'abord, puis pour de vrai).
8. Comparer chaque commande avec son aide : `Get-Help <cmdlet> -Examples`.

## Fiches liées

- [[Fondamentaux_Active_Directory]]
- [[Guide_RSAT]]
- [[Integrer_une_machine_Windows_au_domaine]]
- [[Modele_d_administration_en_niveaux]]
- [[Journaux_d_evenements_Windows]]
- [[Comptes_locaux_et_LAPS]]
- [[GPO_de_securite]]

## Sources

- [S1] ActiveDirectory Module (AD DS Administration Cmdlets) - Microsoft - windowsserver2025-ps - 2025-05-14 - https://learn.microsoft.com/en-us/powershell/module/activedirectory/
- [S2] Set-ADAccountPassword (ActiveDirectory) - Microsoft - windowsserver2025-ps - 2025-05-14 - https://learn.microsoft.com/en-us/powershell/module/activedirectory/set-adaccountpassword
- [S3] Search-ADAccount (ActiveDirectory) - Microsoft - windowsserver2025-ps - 2025-05-14 - https://learn.microsoft.com/en-us/powershell/module/activedirectory/search-adaccount
- [S4] New-ADComputer (ActiveDirectory) - Microsoft - windowsserver2025-ps - 2025-05-14 - https://learn.microsoft.com/en-us/powershell/module/activedirectory/new-adcomputer
- [S5] Find out when your Password Expires (AD PowerShell) - Microsoft - archive - 2024-11-06 - https://learn.microsoft.com/en-us/archive/blogs/adpowershell/find-out-when-your-password-expires
