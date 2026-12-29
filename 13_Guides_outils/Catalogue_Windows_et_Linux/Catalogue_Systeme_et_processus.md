---
id: SAV-13-058
titre: "Catalogue des outils - système, matériel et processus"
domaine: 13_Guides_outils
sous_domaine: Catalogue_Windows_et_Linux
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Windows commands"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
  - titre: "wmic"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wmic
  - titre: "Deprecated features for Windows client"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "Removed features for Windows client"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/whats-new/removed-features
  - titre: "about_Aliases"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_aliases
  - titre: "Get-CimClass"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/cimcmdlets/get-cimclass
  - titre: "Get-WmiObject"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-wmiobject?view=powershell-5.1
  - titre: "Stop-Process"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/stop-process
  - titre: "tasklist"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist
  - titre: "Sudo for Windows"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/advanced-settings/sudo/
  - titre: "ps(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/procps/ps.1.en.html
  - titre: "lsblk(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/util-linux/lsblk.8.en.html
  - titre: "Sysinternals Utilities Index"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/
  - titre: "System Informer - dépôt et licence"
    organisme: GitHub, projet System Informer
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/winsiderss/systeminformer
  - titre: "htop - dépôt et licence"
    organisme: GitHub, projet htop
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/htop-dev/htop
  - titre: "btop++ - dépôt et licence"
    organisme: GitHub, projet btop++
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/aristocratos/btop
  - titre: "Glances - dépôt et licence"
    organisme: GitHub, projet Glances
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/nicolargo/glances
  - titre: "smartmontools"
    organisme: smartmontools
    version: "page consultée"
    date: 2026-12-29
    url: https://www.smartmontools.org/
  - titre: "Process Discovery (T1057)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1057/
  - titre: "Command and Scripting Interpreter (T1059)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1059/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Catalogue des outils : système, matériel et processus

## L'essentiel en 3 lignes
- Pour chaque besoin, cette fiche donne la commande **CMD**, son équivalent **PowerShell** et son équivalent **Linux**, avec l'état de la commande CMD : utile, dépassée ou retirée.
- La grande absente est `wmic` : elle a **disparu de Windows 11 24H2 et des versions suivantes** en août 2026. On la remplace par `Get-CimInstance`.
- CMD rend du **texte** à lire, PowerShell rend des **objets** à trier et à filtrer, Linux rend du texte fait pour être enchaîné.

## Fonctionnement
### Lire les tableaux
| Repère | Sens |
|---|---|
| **CMD** | Commande tapée dans l'invite de commandes. Elle marche aussi dans PowerShell, sauf mention contraire |
| **PowerShell** | Windows PowerShell 5.1, livré avec Windows. Les écarts avec la version 7 sont signalés |
| **Linux** | Debian 13. Le paquet est indiqué dans le tableau des types quand il faut l'installer |
| **Utile** | La commande CMD reste présente et pratique (avis de WerbSavoir) |
| **Dépassée** | Microsoft la déclare obsolète, ou l'équivalent PowerShell fait nettement mieux |
| **Retirée** | Absente des Windows récents |
| **°** | Commande **non exécutée** pour cette fiche : elle modifie le poste ou demande des droits élevés |

Les autres commandes ont été exécutées sur Windows 11 (PowerShell 5.1) et dans un conteneur Debian 13.

Syntaxe complète, page par page : Windows [S1] [S2] [S6] [S8] [S9], Linux [S11] [S12].

### Quatre types d'outils
| Type | Exemple Windows | Exemple Linux |
|---|---|---|
| **Commande intégrée** | `tasklist`, `Get-Process` | `ps`, `uname` |
| **Commande à installer** | `handle` (Sysinternals) | `htop`, `lsof` |
| **Logiciel graphique** | Gestionnaire des tâches | Moniteur système |
| **Service** | Journal d'événements | `systemd-journald` |

### CMD, PowerShell : deux programmes, pas deux langues
`tasklist.exe`, `ipconfig.exe` ou `robocopy.exe` sont des **programmes**. On les lance depuis CMD comme depuis PowerShell. En revanche, `dir`, `set`, `copy`, `del`, `type` ou `ver` sont **internes à CMD**. Dans PowerShell, certains de ces noms existent aussi, mais ce sont des **alias** vers d'autres commandes [S5].

| Tapé dans PowerShell 5.1 | Ce qui s'exécute vraiment | Pour obtenir l'outil d'origine |
|---|---|---|
| `dir` | `Get-ChildItem` : les options `/a`, `/s` ne marchent pas | `cmd /c dir /a` |
| `set` | `Set-Variable`, pas les variables d'environnement | `Get-ChildItem Env:` |
| `sc` | `Set-Content` : **écrit dans un fichier** | `sc.exe` |
| `where` | `Where-Object` | `where.exe` |
| `sort` | `Sort-Object` | `sort.exe` |
| `fc` | `Format-Custom` | `fc.exe` |
| `curl` | `Invoke-WebRequest` | `curl.exe` |

## Aide-mémoire
### Identifier la machine
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Version du système | `ver` | `[Environment]::OSVersion.Version` | `cat /etc/os-release` | Utile |
| Fiche complète | `systeminfo` | `Get-ComputerInfo` | `hostnamectl` | Utile, mais 10 à 15 s |
| Nom de la machine | `hostname` | `$env:COMPUTERNAME` | `hostname` | Utile |
| Version du noyau | `ver` | `Get-CimInstance Win32_OperatingSystem \| Select-Object Version` | `uname -r` | Utile |
| Dernier démarrage | `systeminfo` (ligne à chercher) | `(Get-CimInstance Win32_OperatingSystem).LastBootUpTime` | `uptime -p`, `who -b` | Dépassée |
| Variables d'environnement | `set` | `Get-ChildItem Env:` | `env` | Utile |
| Chemin des programmes | `echo %PATH%` | `$env:Path -split ';'` | `echo $PATH` | Utile |
| Où est ce programme ? | `where cmd` | `(Get-Command cmd).Source` | `command -v ssh` | Utile |

`Get-Uptime` n'existe pas dans PowerShell 5.1 : la commande est absente du poste d'essai.

### Matériel et pilotes
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Processeur | `wmic cpu get name` | `Get-CimInstance Win32_Processor` | `lscpu` | **Retirée** |
| Mémoire installée | `wmic memorychip get capacity` | `Get-CimInstance Win32_PhysicalMemory \| Measure-Object Capacity -Sum` | `free -h` | **Retirée** |
| BIOS, numéro de série | `wmic bios get serialnumber` | `Get-CimInstance Win32_BIOS` | `dmidecode -s bios-version` | **Retirée** |
| Marque et modèle | `wmic computersystem get model` | `Get-CimInstance Win32_ComputerSystem` | `dmidecode -s system-product-name` ° | **Retirée** |
| Carte graphique | `wmic path win32_videocontroller get name` | `Get-CimInstance Win32_VideoController` | `lspci` | **Retirée** |
| Disques | `wmic diskdrive get model` | `Get-PhysicalDisk` | `lsblk` | **Retirée** |
| Pilotes | `driverquery` | `Get-CimInstance Win32_PnPSignedDriver` | `lsmod` | Utile |
| Pilotes ajoutés | `pnputil /enum-drivers` | `Get-WindowsDriver -Online` ° | `modinfo <module>` ° | Utile |
| Périphériques en erreur | `pnputil /enum-devices /problem` | `Get-PnpDevice -Status Error` | `dmesg` | Utile |
| Inventaire complet | — | `Get-ComputerInfo` | `lshw -short` | — |

Les lignes `wmic` sont là pour **reconnaître** une ancienne commande et trouver sa remplaçante, pas pour être tapées.

### Processus : regarder
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Liste | `tasklist` | `Get-Process` | `ps aux` | Utile |
| Un seul programme | `tasklist /fi "imagename eq explorer.exe"` | `Get-Process explorer` | `pgrep -a ssh` | Utile |
| Plus gourmands en calcul | — | `Get-Process \| Sort-Object CPU -Descending \| Select-Object -First 10` | `ps aux --sort=-%cpu \| head` | Aucun équivalent |
| Plus gourmands en mémoire | `tasklist /fi "memusage gt 300000"` | `Get-Process \| Sort-Object WorkingSet64 -Descending \| Select-Object -First 10` | `ps aux --sort=-%mem \| head` | Dépassée |
| Ligne de commande complète | `wmic process get commandline` | `Get-CimInstance Win32_Process \| Select-Object ProcessId, CommandLine` | `ps -ef` | **Retirée** |
| Parent du processus | `wmic process get parentprocessid` | `Get-CimInstance Win32_Process \| Select-Object ProcessId, ParentProcessId` | `ps -ef --forest`, `pstree -p` | **Retirée** |
| Services derrière un processus | `tasklist /svc` | `Get-CimInstance Win32_Service \| Select-Object Name, ProcessId` | `systemctl status <PID>` ° | Utile |
| Bibliothèques chargées | `tasklist /m ntdll.dll` | `(Get-Process explorer).Modules` | `lsof -p <PID>` | Utile |
| Propriétaire | `tasklist /v` (plus de 20 s) | `Get-Process -IncludeUserName` (administrateur) | `ps aux` | Dépassée |
| Programmes au démarrage | `wmic startup get command` | `Get-CimInstance Win32_StartupCommand` | `systemctl list-unit-files --state=enabled` | **Retirée** |
| Compteurs de performance | `typeperf` ° | `Get-Counter` | `vmstat 1 5` | Utile |

### Processus : agir
| Besoin | CMD | PowerShell | Linux |
|---|---|---|---|
| Arrêter proprement | `taskkill /pid 1234` | — | `kill 1234` |
| Arrêter de force | `taskkill /f /pid 1234` | `Stop-Process -Id 1234` | `kill -9 1234` |
| Par nom | `taskkill /im notepad.exe` ° | `Stop-Process -Name notepad` ° | `pkill notepad` |
| Lancer sans attendre | `start "" programme.exe` | `Start-Process programme.exe` | `nohup programme &` |
| Lancer en basse priorité | `start "" /low programme.exe` | `(Get-Process x).PriorityClass = 'Idle'` ° | `nice -n 10 programme` |
| Lancer en administrateur | `sudo commande` ° | `Start-Process x -Verb RunAs` ° | `sudo commande` |
| Redémarrer | `shutdown /r /t 0` ° | `Restart-Computer` ° | `systemctl reboot` ° |

La commande `sudo` de Windows existe à partir de Windows 11 24H2. Elle est désactivée au départ, et s'active dans *Paramètres › Système › Avancé* [S10].

**À VÉRIFIER** : les commandes marquées ° sont données d'après la documentation et n'ont pas été exécutées pour cette fiche.

### Ce qui remplace `wmic`
| Avant | Maintenant |
|---|---|
| `wmic os get caption` | `(Get-CimInstance Win32_OperatingSystem).Caption` |
| `wmic process list brief` | `Get-CimInstance Win32_Process \| Select-Object ProcessId, Name` |
| `wmic service get name,startmode` | `Get-CimInstance Win32_Service \| Select-Object Name, StartMode` |
| `wmic logicaldisk get size,freespace` | `Get-CimInstance Win32_LogicalDisk \| Select-Object DeviceID, Size, FreeSpace` |
| `wmic qfe list` | `Get-HotFix` |
| `wmic process call create "x"` | `Start-Process x` |

Règle simple : `wmic path <classe>` devient `Get-CimInstance <classe>`. Seul l'outil `wmic` est retiré, **WMI lui-même reste** [S3] [S4]. `Get-WmiObject`, qu'on trouve dans beaucoup de vieux scripts, est lui aussi remplacé par `Get-CimInstance` depuis PowerShell 3.0 [S7], et n'existe plus dans PowerShell 7.

### Le type de chaque outil
| Outil | Système | Type | Droits | Source ou licence | Sert à |
|---|---|---|---|---|---|
| `tasklist`, `taskkill`, `systeminfo`, `driverquery`, `pnputil` | Windows | Commande intégrée | Utilisateur pour lire | Windows | Lire et agir depuis CMD |
| `Get-Process`, `Get-CimInstance`, `Get-Counter` | Windows | Commande intégrée | Utilisateur pour lire | Windows | La même chose, en objets |
| Gestionnaire des tâches (`taskmgr`) | Windows | Logiciel graphique intégré | Utilisateur | Windows | Vue rapide |
| Moniteur de ressources (`resmon`) | Windows | Logiciel graphique intégré | Administrateur | Windows | Qui utilise le disque, le réseau |
| Process Explorer, Process Monitor | Windows | Logiciel graphique à télécharger | Administrateur pour tout voir | Microsoft [S13] | Arbre des processus, activité en direct : [[Guide_Sysinternals]] |
| System Informer | Windows | Logiciel graphique à installer | Administrateur pour tout voir | MIT [S14] | Processus, services, réseau |
| `ps`, `top`, `free`, `vmstat`, `pgrep`, `pkill` | Linux | Commande intégrée (`procps`) | Utilisateur | Debian | La base |
| `lscpu`, `lsblk`, `dmesg` | Linux | Commande intégrée (`util-linux`) | Utilisateur, root pour `dmesg` | Debian | Matériel, noyau |
| `pstree`, `killall`, `fuser` | Linux | Commande à installer (`psmisc`) | Utilisateur | Debian | Arbre, arrêt par nom |
| `lsof`, `strace` | Linux | Commande à installer | root pour les autres comptes | Debian | Fichiers ouverts, appels système |
| `htop` | Linux | Commande à installer | Utilisateur | GPL-2.0 [S15] | `top` en plus lisible |
| `btop` | Linux | Commande à installer | Utilisateur | Apache-2.0 [S16] | Processus, disque et réseau sur un écran |
| `glances` | Linux, Windows | Commande à installer | Utilisateur | LGPL-3.0 [S17] | Vue d'ensemble, même à distance |
| `lspci`, `lsusb`, `lshw`, `dmidecode` | Linux | Commande à installer | root pour tout voir | Debian | Matériel |
| `smartctl` | Linux, Windows | Commande à installer (`smartmontools`) | root | GPL-2.0 ou suivante [S18] | État de santé des disques |

## Cas d'usage commentés
### « Le poste rame »
1. Qui consomme ? `Get-Process | Sort-Object CPU -Descending | Select-Object -First 10` ou `ps aux --sort=-%cpu | head`.
2. La colonne `CPU` de PowerShell est un **temps cumulé en secondes**, pas un pourcentage. Un programme ouvert depuis trois jours y paraît gourmand sans l'être maintenant.
3. Qui l'a lancé ? Chercher le parent et la ligne de commande complète.
4. Essayer un arrêt **propre** avant l'arrêt forcé : un programme tué de force n'enregistre rien.

### « Ce `svchost.exe` est-il normal ? »
```powershell
Get-CimInstance Win32_Process -Filter "Name='svchost.exe'" |
  Select-Object ProcessId, ParentProcessId, CommandLine
```
Un vrai `svchost.exe` est rangé dans `C:\Windows\System32` et a pour parent `services.exe`. Un autre dossier ou un autre parent doit alerter. `CommandLine` peut rester vide sans droits d'administrateur.

### Un vieux script contient `wmic`
```powershell
Get-ChildItem C:\Scripts -Recurse -Include *.bat,*.cmd,*.ps1 | Select-String -Pattern '\bwmic\b|Get-WmiObject'
```
Chaque ligne trouvée est à réécrire avant la mise à jour du poste. Sur Windows 11 24H2 et suivants, `wmic` ne peut plus être remise comme fonctionnalité à la demande [S3].

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| « wmic n'est pas reconnu » | Outil retiré | `Get-CimInstance` |
| `help` cite `wmic`, mais elle ne se lance pas | Le texte d'aide n'a pas suivi (vu sur le poste d'essai) | Se fier au système, pas à l'aide |
| `dir /a` échoue dans PowerShell | `dir` est un alias | `Get-ChildItem -Force` |
| `sc query` n'affiche rien dans PowerShell 5.1 et crée un fichier `query` | `sc` est `Set-Content` | `sc.exe query` |
| `taskkill` répond « signal de fin envoyé », le programme reste | Il n'a pas de fenêtre pour recevoir la demande | `/f`, après avoir vérifié la cible |
| Un résultat vide sans erreur | Droits insuffisants | Rouvrir la console en administrateur |
| `hostnamectl` échoue dans un conteneur | D-Bus absent | `cat /etc/os-release` |

## Risques et attaques
- **Reconnaissance locale** : `tasklist`, `Get-Process` et `ps` servent aussi à un intrus pour repérer l'antivirus et les logiciels en place [S19].
- **Interpréteurs détournés** : CMD, PowerShell et Bash sont les premiers outils d'une attaque, car ils sont déjà là [S20].
- **Secrets en clair** : un mot de passe passé en argument se lit dans la liste des processus, par les autres comptes sous Linux.
- **Arrêt de protection** : tuer l'agent de sécurité ou de sauvegarde est un geste courant avant un rançongiciel.
- **`sudo` sous Windows** : Microsoft prévient qu'il peut ouvrir une voie d'élévation de privilèges selon son réglage [S10].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Niveau de sécurité minimal sur tout le parc (mesure 14) | Essentiel | Recommandation | [S21] |
| Remplacer `wmic` dans les scripts | Essentiel | Recommandation | [S3] |
| Travailler sans droits d'administrateur, élever une seule commande | Essentiel | Avis | — |
| Aucun secret en argument d'une commande | Essentiel | Avis | — |
| Journaliser la création de processus avec sa ligne de commande | Renforcé | Avis | — |
| Alerter sur l'arrêt de l'antivirus, de l'EDR ou de la sauvegarde | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : une machine jetable. Le programme lancé occupe un cœur pendant quelques secondes.

But : retrouver un programme qui s'emballe, remonter à son origine, puis l'arrêter.

**Linux**
```bash
# processus.sh : retrouver un programme qui s'emballe
sh -c 'while :; do :; done' & sleep 3
echo "== le plus gourmand";     ps -eo pid,ppid,pcpu,comm,args --sort=-pcpu | sed -n 2p | tr -s ' ' | cut -d' ' -f4-
P=$(pgrep -f 'while :; do :; done' | head -1)
echo "== son parent";           ps -o comm= -p "$(ps -o ppid= -p $P | tr -d ' ')"
echo "== depuis combien de temps"; ps -o etime= -p $P | tr -d ' '
echo "== fichier exécuté";      readlink /proc/$P/exe
echo "== arrêt propre";         kill $P; sleep 1; ps -p $P >/dev/null && echo "encore là" || echo "arrêté"
```
**Résultat obtenu lors de l'essai** (Debian 13)
```text
== le plus gourmand
99.6 sh sh -c while :; do :; done
== son parent
bash
== depuis combien de temps
00:03
== fichier exécuté
/usr/bin/dash
== arrêt propre
arrêté
```

**Windows**
```powershell
# processus.ps1 : la même recherche sous Windows
$p = Start-Process powershell -ArgumentList '-NoProfile','-Command','while($true){}' -WindowStyle Hidden -PassThru
Start-Sleep 5
'== temps de calcul';  '{0:n0} s environ' -f (Get-Process -Id $p.Id).CPU
$c = Get-CimInstance Win32_Process -Filter "ProcessId=$($p.Id)"
'== sa commande';      $c.CommandLine -replace '^.*powershell.exe"?\s*'
'== son parent';       (Get-Process -Id $c.ParentProcessId).ProcessName
'== essai à blanc';    Stop-Process -Id $p.Id -WhatIf
'== arrêt';            Stop-Process -Id $p.Id; Start-Sleep 1
if (Get-Process -Id $p.Id -ErrorAction SilentlyContinue) { 'encore là' } else { 'arrêté' }
```
**Résultat obtenu lors de l'essai** (Windows 11, PowerShell 5.1 ; le numéro de processus change à chaque fois)
```text
== temps de calcul
5 s environ
== sa commande
-NoProfile -Command while($true){} 
== son parent
powershell
== essai à blanc
WhatIf : Opération « Stop-Process » en cours sur la cible « powershell (24688) ».
== arrêt
arrêté
```

**Questions**
1. Pourquoi la version Windows affiche-t-elle « 5 s » et la version Linux « 99.6 » ?
2. À quoi sert `-WhatIf` ?
3. Pourquoi `kill` avant `kill -9` ?

*Réponses :*
1. PowerShell donne un temps de calcul cumulé, `ps` une part de processeur en pourcentage.
2. À afficher ce que la commande ferait, sans le faire.
3. `kill` demande au programme de se fermer, ce qui lui laisse le temps d'enregistrer. `kill -9` l'arrête sans le prévenir.

## Fiches liées
- [[Catalogue_Fichiers_disques_droits]]
- [[Catalogue_Comptes_et_sessions]]
- [[Catalogue_Services_taches_journaux]]
- [[Catalogue_Paquets_et_administration_distante]]
- [[Guide_PowerShell]]
- [[Guide_Sysinternals]]
- [[Bases_de_Bash]]
- [[Catalogue_Outils_de_A_a_Z]]
- [[PowerShell_pipeline_et_objets]]
- [[Bash_processus_et_taches]]

## Sources
- [S1] *Windows commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
- [S2] *wmic*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wmic
- [S3] *Deprecated features for Windows client*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S4] *Removed features for Windows client*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/whats-new/removed-features
- [S5] *about_Aliases*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_aliases
- [S6] *Get-CimClass*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/cimcmdlets/get-cimclass
- [S7] *Get-WmiObject*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-wmiobject?view=powershell-5.1
- [S8] *Stop-Process*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/stop-process
- [S9] *tasklist*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist
- [S10] *Sudo for Windows*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/advanced-settings/sudo/
- [S11] *ps(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/procps/ps.1.en.html
- [S12] *lsblk(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/util-linux/lsblk.8.en.html
- [S13] *Sysinternals Utilities Index*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/sysinternals/downloads/
- [S14] *System Informer - dépôt et licence*, GitHub, projet System Informer, version page consultée, 2026-12-29 — https://github.com/winsiderss/systeminformer
- [S15] *htop - dépôt et licence*, GitHub, projet htop, version page consultée, 2026-12-29 — https://github.com/htop-dev/htop
- [S16] *btop++ - dépôt et licence*, GitHub, projet btop++, version page consultée, 2026-12-29 — https://github.com/aristocratos/btop
- [S17] *Glances - dépôt et licence*, GitHub, projet Glances, version page consultée, 2026-12-29 — https://github.com/nicolargo/glances
- [S18] *smartmontools*, smartmontools, version page consultée, 2026-12-29 — https://www.smartmontools.org/
- [S19] *Process Discovery (T1057)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1057/
- [S20] *Command and Scripting Interpreter (T1059)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1059/
- [S21] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
