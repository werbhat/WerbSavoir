---
id: SAV-13-043
titre: "RSAT - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Install and manage RSAT"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows-server/administration/install-remote-server-administration-tools
  - titre: "Available Features on Demand"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/features-on-demand-non-language-fod?view=windows-11
  - titre: "ActiveDirectory module"
    organisme: Microsoft
    version: "Windows Server 2025"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/?view=windowsserver2025-ps
  - titre: "Search-ADAccount"
    organisme: Microsoft
    version: "Windows Server 2025"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/search-adaccount?view=windowsserver2025-ps
  - titre: "Securing privileged access overview"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/security/privileged-access-workstations/overview
  - titre: "Enterprise access model"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/security/privileged-access-workstations/privileged-access-access-model
  - titre: "Windows Admin Center overview"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows-server/manage/windows-admin-center/overview
---
<!-- WerbSavoir – Développé par @WerbHat -->
# RSAT : guide et aide-mémoire

## L'essentiel en 3 lignes
- RSAT (*Remote Server Administration Tools*) installe sur un **poste** Windows les consoles des serveurs : Active Directory, DNS, DHCP, stratégies de groupe…
- Commande à connaître : `Add-WindowsCapability -Online -Name Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0`.
- But de sécurité : **ne plus ouvrir de bureau à distance sur les contrôleurs de domaine**. Condition : le poste d'administration doit être aussi protégé qu'eux.

## Fonctionnement
```text
poste d'administration ──LDAP, RPC, WinRM, SMB──> contrôleur de domaine, DNS, DHCP…
  (RSAT, compte d'administration)                    (pas de session ouverte dessus)
```
RSAT comprend des consoles (`.msc`), des modules PowerShell, des commandes, et le Gestionnaire de serveur [S1]. **Installer RSAT ne donne aucun droit** : ce sont ceux du compte qui comptent.

### Où l'installer
| Système | Moyen [S1] |
|---|---|
| Windows 10 et 11, éditions **Pro ou Entreprise** | Fonctionnalités à la demande |
| Windows Server | `Install-WindowsFeature` |
| Édition Famille | Impossible |

### Les principaux outils
| Nom de la fonctionnalité [S2] | Donne |
|---|---|
| `Rsat.ActiveDirectory.DS-LDS.Tools` | `dsa.msc`, `dssite.msc`, `domain.msc`, `adsiedit.msc`, centre d'administration, module `ActiveDirectory` |
| `Rsat.GroupPolicy.Management.Tools` | `gpmc.msc`, module `GroupPolicy` |
| `Rsat.Dns.Tools` | `dnsmgmt.msc`, module `DnsServer` |
| `Rsat.DHCP.Tools` | `dhcpmgmt.msc`, module `DhcpServer` |
| `Rsat.CertificateServices.Tools` | `certsrv.msc`, `certtmpl.msc`, `pkiview.msc` |
| `Rsat.FileServices.Tools` | Partages, quotas |
| `Rsat.ServerManager.Tools` | Gestionnaire de serveur |
| `Rsat.BitLocker.Recovery.Tools` | Onglet des clés de récupération BitLocker |
| `Rsat.WSUS.Tools` | Console WSUS |
| `Rsat.FailoverCluster.Management.Tools` | Grappes |
| `Rsat.RemoteDesktop.Services.Tools` | Services Bureau à distance |

Tous les noms finissent par `~~~~0.0.1.0`.

## Aide-mémoire
### Installer, lister, retirer
```powershell
# Poste Windows, en administrateur
Get-WindowsCapability -Online | Where-Object Name -like 'RSAT*' | Select-Object Name, State
Add-WindowsCapability -Online -Name Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0
Add-WindowsCapability -Online -Name Rsat.GroupPolicy.Management.Tools~~~~0.0.1.0
Remove-WindowsCapability -Online -Name Rsat.WSUS.Tools~~~~0.0.1.0

# Windows Server
Get-WindowsFeature -Name RSAT*
Install-WindowsFeature -Name RSAT-AD-Tools -IncludeAllSubFeature
```
N'installer que ce qui sert : chaque console est un moyen de plus pour qui prendrait le poste.

### Consoles
| Commande | Console |
|---|---|
| `dsa.msc` | Utilisateurs et ordinateurs Active Directory |
| `dsac.exe` | Centre d'administration (corbeille, stratégies de mot de passe) |
| `gpmc.msc` | Stratégies de groupe |
| `dnsmgmt.msc`, `dhcpmgmt.msc` | DNS, DHCP |
| `dssite.msc`, `domain.msc` | Sites, approbations |
| `certsrv.msc`, `pkiview.msc` | Autorité de certification, état de la PKI |

Lancer une console avec un autre compte :
```powershell
runas /user:LABO\adm-alice "mmc.exe dsa.msc"
runas /netonly /user:LABO\adm-alice "mmc.exe dsa.msc /domain=labo.test"   # poste hors du domaine
```
**Attention :** `runas` depuis un poste bureautique y dépose les secrets du compte d'administration. C'est ce qu'il faut éviter.

### PowerShell : surveiller un domaine
```powershell
Import-Module ActiveDirectory
# comptes sans connexion depuis 90 jours
Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled | Select-Object Name, LastLogonDate
# mots de passe qui n'expirent jamais, comptes verrouillés, désactivés
Search-ADAccount -PasswordNeverExpires -UsersOnly | Select-Object Name
Search-ADAccount -LockedOut | Unlock-ADAccount -Confirm
Search-ADAccount -AccountDisabled -UsersOnly | Measure-Object
# qui est administrateur, groupes imbriqués compris ?
Get-ADGroupMember 'Domain Admins' -Recursive | Select-Object Name, SamAccountName
# comptes de service attaquables par Kerberoasting
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties ServicePrincipalName, PasswordLastSet
# comptes sans préauthentification Kerberos
Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'
# ordinateurs sous un système ancien
Get-ADComputer -Filter * -Properties OperatingSystem | Group-Object OperatingSystem | Sort-Object Count -Descending
```
Sur un domaine en français, le groupe s'appelle « Admins du domaine » ; son identifiant finit toujours par `-512` :
```powershell
Get-ADGroup -Identity "$((Get-ADDomain).DomainSID)-512"
```

### Stratégies de groupe et DNS
```powershell
Get-GPO -All | Sort-Object ModificationTime -Descending | Select-Object -First 10 DisplayName, ModificationTime
Backup-GPO -All -Path D:\Sauvegardes\GPO
Get-GPOReport -All -ReportType Html -Path D:\rapport_gpo.html
Get-DnsServerZone -ComputerName dc1
Get-DhcpServerv4Scope -ComputerName dhcp1
```

### Flux nécessaires vers un contrôleur de domaine
| Port | Usage |
|---|---|
| 53 | DNS |
| 88, 464 | Kerberos, changement de mot de passe |
| 135 + ports dynamiques 49152-65535 | RPC : la plupart des consoles |
| 389, 636, 3268, 3269 | LDAP, LDAPS, catalogue global |
| 445 | SMB : `SYSVOL`, stratégies de groupe |
| 9389 | Module PowerShell et centre d'administration |
| 5985, 5986 | WinRM |

À ouvrir **depuis le réseau d'administration seulement**.

## Cas d'usage commentés
### Le poste d'administration
Microsoft demande de fermer tous les chemins vers les accès privilégiés, sauf quelques-uns, protégés et surveillés [S5] ; un niveau plus faible ne doit jamais commander un niveau plus fort [S6].

| Règle | Raison |
|---|---|
| Poste réservé, sans messagerie ni navigation | C'est par là que l'attaquant entre |
| Compte d'administration distinct du compte courant | Un hameçonnage ne donne pas le domaine |
| Un compte par niveau (domaine, serveurs, postes) | Voir [[Modele_d_administration_en_niveaux]] |
| Membre de *Protected Users* | Pas de NTLM, pas de secret gardé en mémoire |
| Sortie Internet coupée | Pas d'ordres reçus de l'extérieur |

### RSAT, Windows Admin Center ou PowerShell ?
| Outil | Pour |
|---|---|
| RSAT | Active Directory, stratégies, DNS, DHCP, PKI |
| [[Guide_PowerShell]] | Tout ce qui se répète, avec une trace |
| Windows Admin Center [S7] | Un serveur ou une grappe, depuis un navigateur ; utile pour [[Guide_Windows_Server_Core]] |
| Bureau à distance | En dernier recours |

### Déléguer au lieu de donner « Admins du domaine »
Dans `dsa.msc`, clic droit sur une unité d'organisation, *Délégation de contrôle* : par exemple « réinitialiser les mots de passe » pour l'assistance, sur l'unité des utilisateurs seulement. Relire ensuite les droits avec [[Guide_PingCastle]].

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `0x800f0954` à l'installation | Le poste va chercher sur WSUS, qui n'a pas ces fonctionnalités | Stratégie « installation de composants facultatifs » : télécharger depuis Windows Update, ou source locale |
| `0x800f0950` | Source absente | Image des fonctionnalités à la demande |
| Outils disparus après une mise à niveau de Windows | Fonctionnalités retirées | Réinstaller |
| « Le serveur RPC n'est pas disponible » | Pare-feu, DNS | Tableau des flux ; `Test-NetConnection dc1 -Port 135` |
| `Unable to find a default server with Active Directory Web Services running` | Port 9389 fermé | L'ouvrir, ou `-Server dc1` |
| Onglet *Éditeur d'attributs* absent | Affichage simple | *Affichage › Fonctionnalités avancées* |
| « Accès refusé » | Mauvais compte | `whoami /groups` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| RSAT sur un poste bureautique avec un compte du domaine | Le vol du poste donne le domaine | Poste réservé |
| Secrets en mémoire après `runas` | Réutilisation (*pass-the-hash*) | *Protected Users*, Credential Guard |
| Console ouverte et poste non verrouillé | Action sous votre nom | Verrouillage court |
| Attaquant qui installe RSAT, ou charge le module | Il cartographie le domaine avec des outils légitimes | Alerter sur ces installations hors des postes prévus |
| Droits trop larges « pour aller plus vite » | Tout le monde administre | Délégation, revue régulière |
| Suppression accidentelle | Unité entière effacée | Corbeille Active Directory, protection contre l'effacement, sauvegarde |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucune session interactive de routine sur un contrôleur de domaine | Essentiel | Avis | [S5] |
| Comptes d'administration séparés des comptes courants | Essentiel | Recommandation | [S5] |
| Un niveau faible ne commande jamais un niveau plus fort | Essentiel | Recommandation | [S6] |
| Seules les consoles nécessaires installées | Essentiel | Avis | — |
| Flux d'administration ouverts depuis un réseau réservé | Essentiel | Avis | — |
| Poste d'administration dédié, sans Internet | Renforcé | Recommandation | [S5] |
| Alerte sur l'installation de RSAT ailleurs | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**À VÉRIFIER :** les commandes et l'exercice n'ont **pas été exécutés** : il faut un domaine Active Directory et des droits d'administrateur sur un poste Windows. Les noms des fonctionnalités et la syntaxe d'installation ont été contrôlés chez Microsoft ; les codes d'erreur, les ports et les stratégies viennent de l'usage courant.

## Exercice pratique en lab isolé
> Lab isolé uniquement : un contrôleur de domaine `dc1` (domaine `labo.test`) et un poste Windows Pro, sur un réseau virtuel privé. Version d'évaluation de Windows Server.

1. Installer `Rsat.ActiveDirectory.DS-LDS.Tools` et `Rsat.GroupPolicy.Management.Tools` **avant** de couper Internet.
2. Créer trente comptes d'essai :
```powershell
New-ADOrganizationalUnit -Name Labo
1..30 | ForEach-Object {
    New-ADUser -Name "essai$_" -SamAccountName "essai$_" -Path "OU=Labo,DC=labo,DC=test" -Enabled $true `
               -AccountPassword (ConvertTo-SecureString "Provisoire-$_-Labo!" -AsPlainText -Force)
}
Set-ADUser essai3 -PasswordNeverExpires $true
Disable-ADAccount essai4
```
3. Retrouver `essai3` et `essai4` avec `Search-ADAccount`.
4. Créer un groupe `Assistance`, lui déléguer la réinitialisation des mots de passe sur `OU=Labo`.
5. Avec un membre d'`Assistance`, réinitialiser `essai5`, puis tenter la même chose sur `Administrator`.
6. Sauvegarder les stratégies avec `Backup-GPO`, en supprimer une, la restaurer.

**Résultat attendu** (non exécuté) : à l'étape 5, la première action réussit, la seconde est refusée : la délégation ne porte que sur `OU=Labo`.

**Questions**
1. Pourquoi l'assistance n'a-t-elle pas besoin d'être « Admins du domaine » ?
2. RSAT est installé sur un poste, mais `dsa.msc` refuse toute modification. Est-ce un défaut ?
3. Quel compte utiliser pour lire ses courriels sur le poste d'administration ?

*Réponses :* 1. La délégation donne une action précise sur une partie de l'annuaire. 2. Non : les droits viennent du compte, pas de l'outil. 3. Aucun : ce poste ne sert pas à la messagerie.

## Fiches liées
- [[Modele_d_administration_en_niveaux]]
- [[Guide_PowerShell]]
- [[Guide_Windows_Server_Core]]
- [[Guide_PingCastle]]
- [[Fondamentaux_Active_Directory]]
- [[GPO_de_securite]]
- [[Catalogue_Paquets_et_administration_distante]]

## Sources
- [S1] *Install and manage RSAT*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows-server/administration/install-remote-server-administration-tools
- [S2] *Available Features on Demand*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/features-on-demand-non-language-fod?view=windows-11
- [S3] *ActiveDirectory module*, Microsoft, version Windows Server 2025, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/activedirectory/?view=windowsserver2025-ps
- [S4] *Search-ADAccount*, Microsoft, version Windows Server 2025, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/activedirectory/search-adaccount?view=windowsserver2025-ps
- [S5] *Securing privileged access overview*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/security/privileged-access-workstations/overview
- [S6] *Enterprise access model*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/security/privileged-access-workstations/privileged-access-access-model
- [S7] *Windows Admin Center overview*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows-server/manage/windows-admin-center/overview
