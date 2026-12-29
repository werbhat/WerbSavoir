---
id: SAV-13-013
titre: "PowerShell - guide et aide-mémoire de l'administrateur"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "PowerShell Support Lifecycle"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/install/powershell-support-lifecycle
  - titre: "PowerShell 101 - The help system"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/02-help-system
  - titre: "PowerShell 101 - One-liners and the pipeline"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/04-pipelines
  - titre: "Get-WinEvent"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent
  - titre: "about_Execution_Policies"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
  - titre: "about_Logging_Windows"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows
  - titre: "Running Remote Commands"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/running-remote-commands
  - titre: "Differences between Windows PowerShell 5.1 and PowerShell 7"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
  - titre: "about_Functions_Advanced_Parameters"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters
  - titre: "about_Functions_CmdletBindingAttribute"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_cmdletbindingattribute
  - titre: "about_Error_Handling"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_error_handling
  - titre: "about_Try_Catch_Finally"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally
  - titre: "about_Redirection"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection
  - titre: "about_Splatting"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_splatting
  - titre: "PowerShell scripting performance considerations"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/scripting/dev-cross-plat/performance/script-authoring-considerations
  - titre: "ForEach-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/foreach-object
  - titre: "about_Character_Encoding"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding
  - titre: "about_Operators"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_operators
  - titre: "about_Modules"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_modules
  - titre: "PSScriptAnalyzer module"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/utility-modules/psscriptanalyzer/overview
  - titre: "Making the second hop in PowerShell Remoting"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/ps-remoting-second-hop
  - titre: "about_PSSessions"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pssessions
  - titre: "Antimalware Scan Interface (AMSI)"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/win32/amsi/antimalware-scan-interface-portal
  - titre: "about_Language_Modes"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_language_modes
  - titre: "Overview of Just Enough Administration (JEA)"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/jea/overview
  - titre: "Overview of the SecretManagement and SecretStore modules"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/utility-modules/secretmanagement/overview
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PowerShell : guide et aide-mémoire de l'administrateur

## L'essentiel en 3 lignes
- PowerShell manipule des **objets**, pas du texte : on filtre et trie sur des propriétés, sans découper de lignes.
- Trois commandes pour tout découvrir : `Get-Command`, `Get-Help`, `Get-Member`.
- Deux versions cohabitent : **5.1**, livrée avec Windows, et **7**, à installer [S8].

## Fonctionnement
### Quelle version ?
| | Windows PowerShell 5.1 | PowerShell 7 |
|---|---|---|
| Commande | `powershell.exe` | `pwsh.exe` |
| Fourni avec Windows | Oui | Non |
| Systèmes | Windows | Windows, Linux, macOS |
| Support | Celui de Windows [S1] | LTS **7.6** (7.6.6) ou stable 7.5 [S1] |
| Quand | Scripts devant tourner partout sans installation | Nouveaux scripts, `-Parallel` |

La 7.4 LTS n'est plus maintenue depuis le 10/11/2026 [S1] : la remplacer. Vérifier avec `$PSVersionTable.PSVersion`.

### Apprendre en explorant
```powershell
Get-Command *firewall*                      # que puis-je faire ?
Get-Help Get-NetFirewallRule -Examples      # comment ?
Get-Service | Get-Member                    # quelles propriétés ?
Get-Service spooler | Format-List *         # avec quelles valeurs ?
```
Le nom suit toujours *Verbe-Nom* : `Get-` lit, `Set-` modifie, `New-` crée, `Remove-` supprime. **`Get-` est sans danger** ; pour le reste, ajouter `-WhatIf` d'abord.

## Aide-mémoire
### Le pipeline
| Commande | Alias | Effet |
|---|---|---|
| `Where-Object Status -eq Running` | `?` | Filtrer |
| `Select-Object Name, Id -First 5` | `select` | Choisir |
| `Sort-Object CPU -Descending` | `sort` | Trier |
| `Group-Object Compte -NoElement` | `group` | Compter par groupe |
| `Measure-Object Length -Sum` | `measure` | Somme, moyenne |
| `ForEach-Object { … }` | `%` | Agir sur chacun |
| `Tee-Object f.txt` | `tee` | Afficher et écrire |

**Filtrer à gauche :** `Get-ChildItem -Filter *.log` est plus rapide que `Get-ChildItem | Where-Object …` [S3]. **`Format-Table` toujours en dernier** : il transforme les objets en mise en page.

### Comparer
| Opérateur | Sens |
|---|---|
| `-eq -ne -gt -ge -lt -le` | Comparaisons, **sans tenir compte des majuscules** |
| `-ceq` | En tenant compte des majuscules |
| `-like 'srv*'` | Joker |
| `-match '^\d+$'` | Expression rationnelle ; résultat dans `$Matches` |
| `-contains`, `-in` | Appartenance à une liste |
| `-and -or -not` | Combinaisons |

### Fichiers et données
| Besoin | Commande |
|---|---|
| Lire, écrire, ajouter | `Get-Content`, `Set-Content`, `Add-Content` |
| Suivre un journal | `Get-Content app.log -Wait -Tail 20` |
| Chercher un texte | `Select-String -Path *.log -Pattern 'erreur'` |
| CSV | `Import-Csv`, `Export-Csv -NoTypeInformation` |
| JSON | `Get-Content f.json -Raw \| ConvertFrom-Json` |
| Empreinte | `Get-FileHash f.iso -Algorithm SHA256` |
| Comparer deux listes | `Compare-Object $avant $apres` |

**Piège du CSV :** tout est relu comme du **texte**. `"False"` est une chaîne non vide, donc vraie dans un `if` : convertir avec `$_.Echec -eq 'True'`.

### Administrer Windows
| Besoin | Commande |
|---|---|
| Services automatiques arrêtés | `Get-Service \| Where-Object {$_.StartType -eq 'Automatic' -and $_.Status -ne 'Running'}` |
| Plus gros processus | `Get-Process \| Sort-Object WorkingSet64 -Descending \| Select-Object -First 5` |
| Lignes de commande | `Get-CimInstance Win32_Process \| Select-Object Name, ProcessId, CommandLine` |
| Dernier démarrage | `(Get-CimInstance Win32_OperatingSystem).LastBootUpTime` |
| Correctifs | `Get-HotFix \| Sort-Object InstalledOn -Descending` |
| Administrateurs locaux | `Get-LocalGroupMember -SID S-1-5-32-544` |
| Tâches planifiées | `Get-ScheduledTask \| Where-Object State -ne 'Disabled'` |
| Signature d'un programme | `Get-AuthenticodeSignature C:\chemin\outil.exe` |
| Gros fichiers | `Get-ChildItem C:\Temp -File -Recurse \| Where-Object Length -gt 100MB` |

`S-1-5-32-544` désigne le groupe des administrateurs **quelle que soit la langue** de Windows.

### Lire les journaux
```powershell
# erreurs système de la semaine
Get-WinEvent -FilterHashtable @{ LogName='System'; Level=1,2; StartTime=(Get-Date).AddDays(-7) }

# échecs de connexion par adresse (console administrateur)
Get-WinEvent -FilterHashtable @{ LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-1) } |
  ForEach-Object { $x=[xml]$_.ToXml(); ($x.Event.EventData.Data | Where-Object Name -eq 'IpAddress').'#text' } |
  Group-Object -NoElement | Sort-Object Count -Descending
```
`-FilterHashtable` filtre à la source [S4] : bien plus rapide que `Where-Object` après coup. Numéros utiles : [[Journaux_d_evenements_Windows]].

### Plusieurs machines
```powershell
Invoke-Command -ComputerName srv1, srv2 -ScriptBlock { Get-Service w32time } |
  Select-Object PSComputerName, Status
Enter-PSSession srv1                    # session interactive
```
Le résultat indique la machine d'origine [S7]. Une machine injoignable n'arrête pas les autres.

### Un script solide
```powershell
#Requires -Version 5.1
[CmdletBinding(SupportsShouldProcess)]
param([Parameter(Mandatory)][ValidateScript({Test-Path $_})][string]$Dossier, [int]$Jours = 30)
Set-StrictMode -Version Latest; $ErrorActionPreference = 'Stop'
Get-ChildItem $Dossier -File | Where-Object LastWriteTime -lt (Get-Date).AddDays(-$Jours) |
  ForEach-Object { if ($PSCmdlet.ShouldProcess($_.FullName, 'Supprimer')) { Remove-Item $_.FullName } }
```
`SupportsShouldProcess` donne `-WhatIf` à votre script. `Stop` évite de continuer après une erreur.

### Pièges
| Piège | Explication |
|---|---|
| `>` au lieu de `-gt` | `>` écrit dans un fichier |
| `$null -eq $x` | Mettre `$null` **à gauche** : à droite, une liste est filtrée |
| `"$obj.Name"` | Écrire `"$($obj.Name)"` |
| Guillemets simples | `'$x'` n'est pas remplacé, `"$x"` l'est |
| Un seul résultat | Ce n'est pas une liste : `@(…)` pour en forcer une |
| Accents abîmés | La 5.1 et la 7 n'ont pas le même encodage par défaut [S8] : préciser `-Encoding utf8` |
| `try` sans effet | L'erreur n'est pas bloquante : `-ErrorAction Stop` |

## Pour aller plus loin
### Une fonction qui se comporte comme une commande
`[CmdletBinding()]` donne à une fonction `-Verbose`, `-ErrorAction` et les autres options communes. Les paramètres se vérifient tout seuls [S9] :

| Attribut | Effet |
|---|---|
| `[Parameter(Mandatory)]` | Obligatoire |
| `[Parameter(ValueFromPipeline)]` | Reçoit l'**objet entier** du pipeline |
| `[Parameter(ValueFromPipelineByPropertyName)]` | Reçoit la **propriété** du même nom |
| `[ValidateSet('Test','Prod')]` | Valeurs permises, complétées par `Tab` |
| `[ValidateRange(1,1000)]`, `[ValidatePattern('^srv\d+$')]` | Limites, forme |
| `[ValidateScript({ Test-Path $_ })]` | Vérification libre |
| `[switch]$Force` | Présent ou absent |

**Trois blocs :** `begin` une fois au début, `process` pour **chaque** objet, `end` une fois à la fin. Sans bloc `process`, une fonction ne traite que le **dernier** objet reçu.

**`-WhatIf` gratuit :** déclarer `[CmdletBinding(SupportsShouldProcess)]` [S10], puis entourer l'action de `if ($PSCmdlet.ShouldProcess($cible,'Supprimer')) { … }`. À exiger de tout script qui efface ou modifie.

### Deux familles d'erreurs
| Erreur | Exemple | `catch` la voit ? |
|---|---|---|
| **Non bloquante** | Un fichier absent parmi dix | **Non**, sauf avec `-ErrorAction Stop` [S11] |
| **Bloquante** | Paramètre refusé, méthode .NET en échec, `throw` | Oui [S12] |

```powershell
try   { Copy-Item $source $cible -ErrorAction Stop }
catch [System.Management.Automation.ItemNotFoundException] { "absent : $($_.TargetObject)" }
catch { "autre : $($_.Exception.Message)"; throw }     # throw seul relance l'erreur d'origine
finally { Remove-Item $verrou -ErrorAction SilentlyContinue }
```
- `finally` s'exécute même après `Ctrl+C` ou `exit` [S12].
- Un **programme externe** ne lève pas d'exception : tester `$LASTEXITCODE`.
- `-ErrorVariable ratees` garde les erreurs pour les traiter ensuite.
- Trouver le type à mettre dans `catch` : `$Error[0].Exception.GetType().FullName`.

### Les six flux de sortie
| N° | Flux | Commande [S13] |
|---|---|---|
| 1 | Résultat | `Write-Output`, ou simplement la valeur |
| 2 | Erreurs | `Write-Error` |
| 3 | Avertissements | `Write-Warning` |
| 4 | Détails | `Write-Verbose` |
| 5 | Mise au point | `Write-Debug` |
| 6 | Information | `Write-Information`, `Write-Host` |

`*> tout.log` prend tout, `3>&1` fusionne les avertissements avec le résultat, `6>$null` fait taire `Write-Host`. **Une fonction renvoie tout ce qui n'est pas capturé** : une ligne oubliée comme `$liste.Add(1)` peut polluer le résultat. Écrire `$null = …`.

### Écrire court et lisible
```powershell
$p = @{ ComputerName = 'srv1','srv2'; ScriptBlock = { Get-Service spooler }; ThrottleLimit = 10; ErrorAction = 'SilentlyContinue' }
Invoke-Command @p                                          # « splatting » : un paramètre par ligne
$PSDefaultParameterValues['Export-Csv:NoTypeInformation'] = $true   # réglage pour toute la session
```
Le *splatting* passe un tableau de valeurs nommées à une commande, avec `@` au lieu de `$` [S14].

### Aller vite
| Au lieu de | Écrire | Pourquoi |
|---|---|---|
| `$t += $x` en boucle | `$t = foreach (…) { … }` ou `[System.Collections.Generic.List[object]]::new()` | Avant la version 7.5, chaque ajout recopie tout le tableau [S15] |
| `… \| Out-Null` en boucle | `$null = …` | Nettement plus lent, surtout en 5.1 [S15] |
| `Get-Content gros.log \| Where-Object …` | `[System.IO.File]::ReadLines($chemin)` ou `Select-String` | Lecture directe par .NET plus rapide [S15] |
| `Where-Object` après la commande | Le filtre de la commande : `-Filter`, `-FilterHashtable` | Moins d'objets à créer |
| Une machine après l'autre | `Invoke-Command -ComputerName $liste` | Travail simultané |
| `ForEach-Object` sur des attentes | `ForEach-Object -Parallel { … } -ThrottleLimit 10` | Version 7 seulement ; 5 à la fois par défaut [S16] |

Dans `-Parallel`, une variable extérieure s'écrit `$using:nom` [S16]. Pour un calcul très court, le parallèle est **plus lent** : créer les fils coûte plus que le travail.

### Le piège des accents
| Écrire avec | Version 5.1 | Version 7 |
|---|---|---|
| `-Encoding UTF8` | UTF-8 **avec** BOM [S17] | UTF-8 **sans** BOM [S17] |
| Un script `.ps1` accentué **sans** BOM | Lu dans l'ancien code Windows : `abimée` devient `abimÃ©e` | Correct |

**Règle :** enregistrer les scripts en « UTF-8 avec BOM » s'ils doivent marcher dans les deux versions [S17].

### Objets : trois surprises
- **`Format-Table` en dernier seulement** : il remplace les objets par des consignes d'affichage. `… | Format-Table | Export-Csv` donne un fichier inutile.
- **`ConvertTo-Json` s'arrête au 3ᵉ niveau** : au-delà, l'objet devient du texte. Ajouter `-Depth 5`.
- **Une liste de listes est aplatie** : dans `@(` … `)`, écrire `,@(1,'a')` sur chaque ligne. La virgule placée devant crée un tableau d'un seul élément [S18].

### Modules
Un module est un fichier `.psm1` rangé dans un dossier du même nom, sous l'un des chemins de `$env:PSModulePath` : il se charge au premier appel [S19].
```powershell
New-ModuleManifest .\Acces\Acces.psd1 -RootModule Acces.psm1 -ModuleVersion 1.0.0 -FunctionsToExport 'Get-CompteSuspect'
Test-ModuleManifest .\Acces\Acces.psd1
Get-Command -Module Acces
```
Lister les fonctions exportées, plutôt que `*`. **PSScriptAnalyzer** relit le code sans l'exécuter et signale les erreurs courantes [S20] : `Invoke-ScriptAnalyzer -Path . -Recurse -Severity Warning,Error`.

### À distance : le « second saut »
Depuis `srv1`, ouvert à distance, l'accès à un partage de `srv2` est refusé : vos droits ne sont pas transmis. Solutions [S21] :

| Solution | Avis de Microsoft [S21] |
|---|---|
| Délégation Kerberos contrainte **basée sur la ressource** | Meilleure sécurité, réglage plus simple |
| JEA | Peut offrir la meilleure sécurité, réglage plus long |
| Passer un identifiant dans le bloc de commandes | Simple, mais il faut le fournir |
| CredSSP | Garde l'identifiant **sur le serveur** : vol possible s'il est compromis |
| Délégation non contrainte | Non recommandée |

**Session durable :** `$s = New-PSSession srv1`, puis `Invoke-Command -Session $s { … }`. Les variables restent d'un appel à l'autre [S22]. Finir par `Remove-PSSession $s`.

### Défense : ce que PowerShell apporte
| Mécanisme | Effet |
|---|---|
| **AMSI** | L'antivirus voit les scripts, y compris le code fabriqué en mémoire [S23] |
| **Mode de langage restreint** | Commandes permises, objets .NET limités à une liste. Activé tout seul sous App Control ; **le poser à la main n'est pas une protection** [S24] |
| **JEA** | Un compte ordinaire lance quelques commandes choisies, avec des droits élevés, et tout est noté [S25] |
| **SecretManagement** | Mêmes commandes pour plusieurs coffres : plus de mot de passe dans le script [S26] |

Vérifier le mode en cours : `$ExecutionContext.SessionState.LanguageMode`. Voir [[Securite_de_PowerShell]] et [[Signer_des_scripts_PowerShell]].

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Se fier à la politique d'exécution | Elle **n'est pas une barrière de sécurité** [S5] | Contrôle d'applications |
| Script copié d'Internet | Exécution de code inconnu | Lire, tester avec `-WhatIf` |
| Mot de passe dans un script | Fuite | Coffre : [[Gestion_des_secrets_dans_le_code]] |
| Attaque utilisant PowerShell | Peu de traces par défaut | Journal des blocs de script [S6] |
| Suppression trop large | Perte de données | `-WhatIf`, liste relue avant |

Durcissement complet : [[Securite_de_PowerShell]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Journalisation des blocs de script activée | Renforcé | Recommandation | [S6] |
| Version maintenue de PowerShell 7 | Essentiel | Recommandation | [S1] |
| `-WhatIf` avant toute commande qui modifie en masse | Essentiel | Avis | — |
| Aucun secret en clair dans un script | Essentiel | Avis | — |
| Scripts signés sur les serveurs | Renforcé | Avis | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les commandes de lecture du tableau « Administrer Windows » ont été lancées sous Windows 11 ; `Invoke-Command`, la lecture du journal *Security* et le script de suppression ne l'ont pas été.

## Exercice pratique en lab isolé
> Lab isolé uniquement : sur votre poste de test, sans droits particuliers. Les données sont fabriquées et rien n'est lu dans le système.

**`labo.ps1`**
```powershell
# données fabriquées : aucune lecture du système
$journal = 1..200 | ForEach-Object { [pscustomobject]@{ Heure = [datetime]'2026-12-26T08:00' + [timespan]::FromMinutes($_)
    Compte = ('alice','bob','svc_web')[$_ % 3]; Machine = "PC$($_ % 4)"; Echec = ($_ % 7 -eq 0) -or ($_ -gt 180 -and $_ % 3 -eq 1) } }
"== par compte"
$journal | Where-Object Echec | Group-Object Compte -NoElement | Sort-Object Count -Descending | ForEach-Object { "{0,-8} {1}" -f $_.Name, $_.Count }
"== par heure"
$journal | Where-Object Echec | Group-Object { $_.Heure.ToString('HH') } | ForEach-Object { "$($_.Name) h : $($_.Count)" }
"== export et relecture"
$journal | Export-Csv journal.csv -NoTypeInformation -Encoding utf8
$lu = Import-Csv journal.csv; "$($lu.Count) lignes ; type de Echec relu : $($lu[0].Echec.GetType().Name)"
"== comparaison de deux inventaires"
$avant = 'nginx','ssh','cron'; $apres = 'nginx','ssh','cron','inconnu'
Compare-Object $avant $apres | ForEach-Object { "$($_.SideIndicator) $($_.InputObject)" }
"== erreurs"
try { Get-Item ./absent.txt -ErrorAction Stop } catch { "attrapée : $($_.Exception.GetType().Name)" }
"== empreinte"
Set-Content fichier.txt 'bonjour' -NoNewline; (Get-FileHash fichier.txt -Algorithm SHA256).Hash.Substring(0,16)
"== parallèle"
$t = Measure-Command { 1..5 | ForEach-Object -Parallel { Start-Sleep 1 } -ThrottleLimit 5 }; "5 attentes d'une seconde : moins de 3 s ? $($t.TotalSeconds -lt 3)"
```
```powershell
pwsh -NoProfile -File labo.ps1
```
**Résultat obtenu lors de l'essai** (PowerShell 7.4.2 sous Linux)
```text
== par compte
bob      16
alice    9
svc_web  9
== par heure
08 h : 8
09 h : 9
10 h : 8
11 h : 9
== export et relecture
200 lignes ; type de Echec relu : String
== comparaison de deux inventaires
=> inconnu
== erreurs
attrapée : ItemNotFoundException
== empreinte
2CB4B1431B84EC15
== parallèle
5 attentes d'une seconde : moins de 3 s ? True
```
**Questions**
1. Quel compte se démarque ? Que faire ensuite ?
2. Après relecture du CSV, que donne `if ($lu[0].Echec) { 'échec' }` ?
3. Pourquoi `-ErrorAction Stop` dans le `try` ?

*Réponses :* 1. `bob`, 16 échecs contre 9 : regarder l'heure et la machine d'origine. 2. « échec », à tort : `"False"` est un texte non vide. 3. Sans lui, l'erreur s'affiche mais n'est pas attrapée.

### Exercice 2 : un petit module, du journal au blocage
Un module de trois fonctions lit un journal d'accès, trouve les comptes attaqués et prépare leur blocage. Le second script montre les erreurs, `-WhatIf`, la vitesse et le mode restreint. **Enregistrer les deux fichiers en UTF-8 avec BOM.**

**`Acces.psm1`**
```powershell
Set-StrictMode -Version Latest

function ConvertFrom-JournalAcces {
    <#
    .SYNOPSIS
    Transforme des lignes « date;compte;adresse;résultat » en objets.
    .EXAMPLE
    Get-Content acces.log | ConvertFrom-JournalAcces
    #>
    [CmdletBinding()]
    param([Parameter(Mandatory, ValueFromPipeline)][AllowEmptyString()][string]$Ligne)
    begin   { $numero = 0 }
    process {
        $numero++
        $c = $Ligne -split ';'
        $ip = $null
        if ($c.Count -ne 4 -or -not [ipaddress]::TryParse($c[2], [ref]$ip)) {
            Write-Error "Ligne $numero illisible : '$Ligne'" -Category InvalidData -TargetObject $Ligne
            return      # passe à la ligne suivante ; « break » arrêterait tout
        }
        [pscustomobject]@{ Date = [datetime]$c[0]; Compte = $c[1]; Adresse = $c[2]; Reussi = $c[3] -eq 'OK' }
    }
    end     { Write-Verbose "$numero lignes lues" }
}

function Get-CompteSuspect {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, ValueFromPipeline)][psobject]$Acces,
        [ValidateRange(1, 1000)][int]$Seuil = 3
    )
    begin   { $tout = [System.Collections.Generic.List[psobject]]::new() }
    process { $tout.Add($Acces) }
    end {
        $tout | Group-Object Compte | ForEach-Object {
            $echecs = @($_.Group | Where-Object { -not $_.Reussi })
            if ($echecs.Count -ge $Seuil) {
                $dernier = ($echecs | Measure-Object Date -Maximum).Maximum
                [pscustomobject]@{
                    Compte   = $_.Name
                    Echecs   = $echecs.Count
                    Adresses = @($echecs.Adresse | Sort-Object -Unique).Count
                    EntreApres = [bool]($_.Group | Where-Object { $_.Reussi -and $_.Date -gt $dernier })
                }
            }
        }
    }
}

function Block-Compte {
    [CmdletBinding(SupportsShouldProcess, ConfirmImpact = 'Medium')]
    param([Parameter(Mandatory, ValueFromPipelineByPropertyName)][string]$Compte, [string]$Liste = 'bloques.txt')
    process { if ($PSCmdlet.ShouldProcess($Compte, 'Bloquer')) { Add-Content -Path $Liste -Value $Compte } }
}

Export-ModuleMember -Function ConvertFrom-JournalAcces, Get-CompteSuspect, Block-Compte
```
**`essais.ps1`**
```powershell
$ErrorActionPreference = 'Continue'
Import-Module ./Acces.psm1 -Force
$h = [datetime]'2026-12-27T08:00'
$lignes = 0..3 | ForEach-Object { "$($h.AddMinutes($_).ToString('s'));alice;10.10.0.$(20 + $_);ECHEC" }
$lignes += "$($h.AddMinutes(9).ToString('s'));alice;10.10.0.23;OK", 'ligne abimée', "$($h.ToString('s'));bob;10.10.0.5;ECHEC", "$($h.ToString('s'));bob;10.10.0.999;OK"
Set-Content acces.log $lignes -Encoding UTF8

'=== 1. Pipeline : une erreur par ligne, sans tout arrêter'
$acces = Get-Content acces.log -Encoding UTF8 | ConvertFrom-JournalAcces -ErrorAction SilentlyContinue -ErrorVariable ratees -Verbose 4>&1 | ForEach-Object { if ($_ -is [System.Management.Automation.VerboseRecord]) { Write-Host "bavard : $_" } else { $_ } }
"$(@($acces).Count) lignes comprises, $($ratees.Count) rejetées"; $ratees | ForEach-Object { "  $_" }
'=== 2. Résultat'
$acces | Get-CompteSuspect | Format-List
'=== 3. -WhatIf : essayer sans agir'
$acces | Get-CompteSuspect | Block-Compte -WhatIf; "fichier créé : $(Test-Path bloques.txt)"
$acces | Get-CompteSuspect | Block-Compte; "fichier créé : $(Test-Path bloques.txt)"

'=== 4. Deux familles d''erreurs'
try { Get-Item ./absent -ErrorAction SilentlyContinue; 'sans Stop : le script continue' } catch { 'jamais affiché' }
try { Get-Item ./absent -ErrorAction Stop } catch [System.Management.Automation.ItemNotFoundException] { "avec Stop : $($_.CategoryInfo.Category), $($_.FullyQualifiedErrorId.Split(',')[0])" } finally { 'finally : toujours exécuté' }
try { $acces | Get-CompteSuspect -Seuil 0 } catch { "validation : $($_.Exception.GetType().Name)" }

'=== 5. Splatting et valeurs par défaut'
$p = @{ Path = 'acces.log'; Pattern = 'ECHEC'; SimpleMatch = $true }
"échecs : $(@(Select-String @p).Count)"
$PSDefaultParameterValues['Get-CompteSuspect:Seuil'] = 1; "au seuil par défaut de 1 : $(($acces | Get-CompteSuspect).Compte -join ', ')"; $PSDefaultParameterValues.Clear()

'=== 6. Le format détruit les objets'
"propriétés avant : $(($acces | Select-Object -First 1).PSObject.Properties.Name -join ',')"
"type après Format-Table : $(($acces | Format-Table | Select-Object -First 1).GetType().Name)"
$n = [ordered]@{ a = @{ b = @{ c = @{ d = 1 } } } }
"JSON par défaut : $($n | ConvertTo-Json -Compress -WarningAction SilentlyContinue)"; "JSON -Depth 5   : $($n | ConvertTo-Json -Compress -Depth 5)"

'=== 7. Vitesse : tableau, liste, parallèle'
$a = (Measure-Command { $t = @(); foreach ($i in 1..20000) { $t += $i } }).TotalMilliseconds
$b = (Measure-Command { $l = [System.Collections.Generic.List[int]]::new(); foreach ($i in 1..20000) { $l.Add($i) } }).TotalMilliseconds
"liste plus rapide que += : $($b -lt $a)"
if ($PSVersionTable.PSVersion.Major -ge 7) {
    $s = (Measure-Command { 1..10 | ForEach-Object { Start-Sleep -Milliseconds 300 } }).TotalSeconds
    $q = (Measure-Command { 1..10 | ForEach-Object -Parallel { Start-Sleep -Milliseconds 300 } -ThrottleLimit 10 }).TotalSeconds
    "10 attentes de 0,3 s : l'une après l'autre {0:n0} s, en parallèle moins de 2 s : {1}" -f $s, ($q -lt 2)
} else { 'ForEach-Object -Parallel : absent de la version 5.1' }

'=== 8. Mode de langage restreint'
$r = [powershell]::Create(); $null = $r.AddScript('$ExecutionContext.SessionState.LanguageMode = "ConstrainedLanguage"; "cmdlet : " + (1..3 | Measure-Object -Sum).Sum; [System.Net.WebClient]::new()')
$r.Invoke(); "objet .NET : $($r.Streams.Error[0].FullyQualifiedErrorId)"; $r.Dispose()
```
```powershell
.\essais.ps1      # dans un dossier vide, avec Acces.psm1
```
**Résultat obtenu lors de l'essai** (PowerShell 7.4.2 sous Linux)
```text
=== 1. Pipeline : une erreur par ligne, sans tout arrêter
bavard : 8 lignes lues
6 lignes comprises, 2 rejetées
  Ligne 6 illisible : 'ligne abimée'
  Ligne 8 illisible : '2026-12-27T08:00:00;bob;10.10.0.999;OK'
=== 2. Résultat

Compte     : alice
Echecs     : 4
Adresses   : 4
EntreApres : True

=== 3. -WhatIf : essayer sans agir
What if: Performing the operation "Bloquer" on target "alice".
fichier créé : False
fichier créé : True
=== 4. Deux familles d'erreurs
sans Stop : le script continue
avec Stop : ObjectNotFound, PathNotFound
finally : toujours exécuté
validation : ParameterBindingValidationException
=== 5. Splatting et valeurs par défaut
échecs : 5
au seuil par défaut de 1 : alice, bob
=== 6. Le format détruit les objets
propriétés avant : Date,Compte,Adresse,Reussi
type après Format-Table : FormatStartData
JSON par défaut : {"a":{"b":{"c":"System.Collections.Hashtable"}}}
JSON -Depth 5   : {"a":{"b":{"c":{"d":1}}}}
=== 7. Vitesse : tableau, liste, parallèle
liste plus rapide que += : True
10 attentes de 0,3 s : l'une après l'autre 3 s, en parallèle moins de 2 s : True
=== 8. Mode de langage restreint
cmdlet : 6
objet .NET : CannotCreateTypeConstrainedLanguage
```
Sous **Windows PowerShell 5.1**, essayé aussi : mêmes résultats, sauf la phrase de `-WhatIf`, traduite, et `-Parallel`, absent.

**Questions**
1. La ligne 6 est fausse. Pourquoi les lignes 7 et 8 sont-elles quand même lues ?
2. Que veut dire `EntreApres : True` pour `alice` ?
3. Pourquoi `try` n'attrape-t-il rien au premier essai du point 4 ?
4. `Block-Compte` reçoit un objet à quatre propriétés. Comment trouve-t-il le compte ?

*Réponses :* 1. `Write-Error` signale une erreur non bloquante, et `return` ne quitte que ce tour de `process`. 2. Une connexion a **réussi** après quatre échecs depuis quatre adresses : mot de passe sans doute deviné, à traiter en premier. 3. Sans `Stop`, l'erreur n'est pas bloquante. 4. `ValueFromPipelineByPropertyName` prend la propriété `Compte`, de même nom que le paramètre.

## Fiches liées
- [[Guide_Windows_Server_Core]]
- [[Bases_de_PowerShell]]
- [[Securite_de_PowerShell]]
- [[Journaux_d_evenements_Windows]]
- [[Guide_Sysinternals]]
- [[Guide_commandes_reseau]]
- [[Catalogue_Systeme_et_processus]]
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_fichiers_et_dossiers]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[PowerShell_CSV_JSON_XML]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[PowerShell_variables_boucles_fonctions]]
- [[PowerShell_erreurs_et_debogage]]

## Sources
- [S1] *PowerShell Support Lifecycle*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/install/powershell-support-lifecycle
- [S2] *PowerShell 101 - The help system*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/02-help-system
- [S3] *PowerShell 101 - One-liners and the pipeline*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/04-pipelines
- [S4] *Get-WinEvent*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent
- [S5] *about_Execution_Policies*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
- [S6] *about_Logging_Windows*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows
- [S7] *Running Remote Commands*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/running-remote-commands
- [S8] *Differences between Windows PowerShell 5.1 and PowerShell 7*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
- [S9] *about_Functions_Advanced_Parameters*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters
- [S10] *about_Functions_CmdletBindingAttribute*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_cmdletbindingattribute
- [S11] *about_Error_Handling*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_error_handling
- [S12] *about_Try_Catch_Finally*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally
- [S13] *about_Redirection*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection
- [S14] *about_Splatting*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_splatting
- [S15] *PowerShell scripting performance considerations*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/scripting/dev-cross-plat/performance/script-authoring-considerations
- [S16] *ForEach-Object*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/foreach-object
- [S17] *about_Character_Encoding*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding
- [S18] *about_Operators*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_operators
- [S19] *about_Modules*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_modules
- [S20] *PSScriptAnalyzer module*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/utility-modules/psscriptanalyzer/overview
- [S21] *Making the second hop in PowerShell Remoting*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/ps-remoting-second-hop
- [S22] *about_PSSessions*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pssessions
- [S23] *Antimalware Scan Interface (AMSI)*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows/win32/amsi/antimalware-scan-interface-portal
- [S24] *about_Language_Modes*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_language_modes
- [S25] *Overview of Just Enough Administration (JEA)*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/jea/overview
- [S26] *Overview of the SecretManagement and SecretStore modules*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/utility-modules/secretmanagement/overview
