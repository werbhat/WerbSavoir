---
id: SAV-13-061
titre: "Catalogue des outils - services, tâches planifiées et journaux"
domaine: 13_Guides_outils
sous_domaine: Catalogue_Windows_et_Linux
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Windows commands"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
  - titre: "sc query"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query
  - titre: "schtasks"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks
  - titre: "at"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/at
  - titre: "wevtutil"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil
  - titre: "about_Aliases"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_aliases
  - titre: "Get-EventLog"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-eventlog?view=powershell-5.1
  - titre: "Get-WinEvent"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent
  - titre: "Differences between Windows PowerShell 5.1 and PowerShell 7.x"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
  - titre: "New-Service"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/new-service
  - titre: "ScheduledTasks"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/
  - titre: "systemctl(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/systemd/systemctl.1.en.html
  - titre: "systemd.timer(5)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/systemd/systemd.timer.5.en.html
  - titre: "journalctl(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/systemd/journalctl.1.en.html
  - titre: "lnav - dépôt et licence"
    organisme: GitHub, projet lnav
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/tstack/lnav
  - titre: "Scheduled Task/Job (T1053)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1053/
  - titre: "Create or Modify System Process (T1543)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1543/
  - titre: "Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)"
    organisme: ANSSI
    version: "1.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Catalogue des outils : services, tâches planifiées et journaux

## L'essentiel en 3 lignes
- Services : `sc.exe` et `net start` restent utiles, `Get-Service` est plus lisible, `systemctl` fait tout sous Linux.
- Tâches : `at` est **dépassée depuis Windows 8** et disparaît des prochaines versions. On utilise `schtasks` ou `Register-ScheduledTask`.
- Journaux : `Get-EventLog` est à oublier, `Get-WinEvent` le remplace. Sous Linux, `journalctl` lit le journal de systemd.

## Fonctionnement
### Lire les tableaux
**Utile**, **Dépassée** et **Retirée** décrivent l'état de la commande CMD. Le signe **°** marque une commande **non exécutée** pour cette fiche. Les autres ont été exécutées sur Windows 11 (PowerShell 5.1) ou Debian 13. Le détail des repères est dans [[Catalogue_Systeme_et_processus]].

Syntaxe complète, page par page : Windows [S1] [S2] [S3] [S8], Linux [S12] [S14].

### Les mêmes idées, d'autres noms
| Idée | Windows | Linux (systemd) |
|---|---|---|
| Programme de fond | Service | Unité `.service` |
| Chef d'orchestre | `services.exe` | `systemd` (PID 1) |
| Démarre avec la machine | `Automatic` | `enabled` |
| Démarre à la demande | `Manual` | `disabled`, mais démarrable |
| Interdit de démarrer | `Disabled` | `masked` |
| Compte par défaut | `LocalSystem`, très puissant | `root`, très puissant |
| Tâche planifiée | Planificateur de tâches | Unité `.timer`, ou `cron` |
| Journal | Fichiers `.evtx`, par canal | Journal binaire de systemd, et fichiers de `/var/log` |

Attention au faux ami : `disabled` sous Linux n'empêche **pas** de démarrer le service à la main ou par une dépendance. Pour l'interdire, il faut `mask`.

### Le piège de `sc`
Dans PowerShell 5.1, `sc` désigne `Set-Content` [S6]. `sc query` n'interroge aucun service : il **écrit un fichier nommé `query`**. Toujours taper **`sc.exe`**.

## Aide-mémoire
### Services : regarder
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Services démarrés | `net start`, `sc query` | `Get-Service \| Where-Object Status -eq Running` | `systemctl list-units --type=service --state=running` | Dépassée |
| Tous | `sc query state= all` | `Get-Service` | `systemctl list-unit-files --type=service` | Dépassée |
| État d'un service | `sc query Spooler` | `Get-Service Spooler` | `systemctl status cron` | Utile |
| Compte, chemin, démarrage | `sc qc Spooler` | `Get-CimInstance Win32_Service -Filter "Name='Spooler'"` | `systemctl cat cron`, `systemctl show cron` | Utile |
| Numéro de processus | `sc queryex Spooler` | `(Get-CimInstance Win32_Service -Filter "Name='Spooler'").ProcessId` | `systemctl show cron -p MainPID` | Utile |
| Dépendances | `sc enumdepend Spooler` | `Get-Service Spooler -RequiredServices` | `systemctl list-dependencies cron` | Utile |
| En panne | — | services automatiques arrêtés, voir plus bas | `systemctl --failed` | Aucun équivalent |
| Actif au démarrage ? | `sc qc Spooler` | `(Get-Service Spooler).StartType` | `systemctl is-enabled cron` | Utile |

L'espace **après** le signe égal est obligatoire avec `sc` : `state= all`, `start= auto`.

### Services : agir
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Démarrer | `net start Spooler` ° | `Start-Service Spooler` ° | `systemctl start cron` ° | Utile |
| Arrêter | `net stop Spooler` ° | `Stop-Service Spooler` ° | `systemctl stop cron` | Utile |
| Redémarrer | — | `Restart-Service Spooler` ° | `systemctl restart cron` | Aucun équivalent |
| Recharger la configuration | — | — | `systemctl reload-or-restart cron` | Aucun équivalent |
| Démarrage automatique | `sc config Spooler start= auto` ° | `Set-Service Spooler -StartupType Automatic` ° | `systemctl enable --now cron` | Utile |
| Démarrage interdit | `sc config Spooler start= disabled` ° | `Set-Service Spooler -StartupType Disabled` ° | `systemctl mask cron` | Utile |
| Créer | `sc create nom binPath= "…"` ° | `New-Service` ° [S10] | un fichier dans `/etc/systemd/system/`, puis `daemon-reload` | Utile |
| Supprimer | `sc delete nom` ° | `Remove-Service` ° (PowerShell 6 et suivants) | supprimer le fichier, puis `daemon-reload` ° | **Utile, la seule en 5.1** |
| Relancer après une panne | `sc failure nom …` ° | — | `Restart=on-failure` dans l'unité ° | Utile |

### Tâches planifiées
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Voir tout | `schtasks /query /fo list` | `Get-ScheduledTask` | `systemctl list-timers --all`, `crontab -l`, `ls /etc/cron.d` | Utile |
| Détail | `schtasks /query /tn "\Dossier\Nom" /v /fo list` | `Get-ScheduledTaskInfo` | `systemctl cat nom.timer` ° | Utile |
| Créer | `schtasks /create /tn Rapport /tr "…" /sc weekly /d MON /st 07:30` ° | `Register-ScheduledTask` ° | un fichier `.timer`, ou `crontab -e` ° | Utile |
| Lancer maintenant | `schtasks /run /tn Rapport` ° | `Start-ScheduledTask Rapport` ° | `systemctl start rapport.service` | Utile |
| Désactiver | `schtasks /change /tn Rapport /disable` ° | `Disable-ScheduledTask Rapport` ° | `systemctl disable --now rapport.timer` ° | Utile |
| Supprimer | `schtasks /delete /tn Rapport` ° | `Unregister-ScheduledTask Rapport` ° | supprimer les fichiers ° | Utile |
| Une seule fois, plus tard | `at 14:00 …` | `New-ScheduledTaskTrigger -Once` ° | `echo commande \| at 14:00`, `systemd-run --on-active=60` | **Dépassée** |

`at` est obsolète depuis Windows 8 et Windows Server 2012, et retirée des versions préliminaires de Windows à partir de la 29671 [S4]. Sous Linux, `at` reste une commande normale, à installer.

### Écrire une date
| Quand | `cron` | `.timer` (`OnCalendar=`) |
|---|---|---|
| Tous les jours à 3 h | `0 3 * * *` | `*-*-* 03:00:00` |
| En semaine à 7 h 30 | `30 7 * * 1-5` | `Mon..Fri 07:30` |
| Toutes les 15 minutes | `*/15 * * * *` | `*:0/15` |
| Le 1er du mois | `0 0 1 * *` | `*-*-01 00:00:00` |

`systemd-analyze calendar 'Mon..Fri 07:30'` traduit l'expression et donne la prochaine date. `Persistent=true` rattrape une exécution manquée, machine éteinte [S13].

### Journaux : lire
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Liste des journaux | `wevtutil el` | `Get-WinEvent -ListLog *` | `ls /var/log` | Utile |
| Les 20 derniers | `wevtutil qe System /c:20 /rd:true /f:text` | `Get-WinEvent -LogName System -MaxEvents 20` | `journalctl -n 20` | Dépassée |
| Les erreurs | `wevtutil qe System "/q:*[System[(Level=2)]]" /c:3 /rd:true /f:text` | `Get-WinEvent -FilterHashtable @{LogName='System'; Level=2}` | `journalctl -p err -b` | Dépassée |
| Par numéro | même forme, avec `EventID=7045` ° | `… @{LogName='System'; Id=7045}` | — | Dépassée |
| Un service | — | `… @{LogName='System'; ProviderName='…'}` | `journalctl -u cron` | Aucun équivalent |
| Depuis une date | requête XPath ° | `… StartTime=(Get-Date).AddDays(-7)` | `journalctl --since '1 hour ago'` | Dépassée |
| Un mot | `… \| findstr mot` | `… \| Where-Object Message -match 'mot'` | `journalctl -g mot` | Dépassée |
| En direct | — | — | `journalctl -f` ° | Aucun équivalent |
| Format pour un outil | `/f:xml` | `\| ConvertTo-Json` ° | `journalctl -o json` | Utile |
| Taille et réglages | `wevtutil gl System` | `Get-WinEvent -ListLog System` | `journalctl --disk-usage` | Utile |

Le journal *Sécurité* de Windows demande des droits d'administrateur.

### Journaux : gérer
| Besoin | CMD | PowerShell | Linux |
|---|---|---|---|
| Exporter | `wevtutil epl System copie.evtx` ° | — | `journalctl -o export > copie` ° |
| Lire une copie | `wevtutil qe copie.evtx /lf:true` ° | `Get-WinEvent -Path copie.evtx` ° | `journalctl --file copie.journal` ° |
| Changer la taille | `wevtutil sl System /ms:…` ° | — | `SystemMaxUse=` dans `journald.conf` ° |
| Purger les anciens | — | — | `journalctl --vacuum-time=30d` |
| Écrire un essai | `eventcreate` ° | `Write-EventLog` ° (5.1 seulement) | `logger -t labo "essai"` |

**À VÉRIFIER** : les commandes marquées ° n'ont pas été exécutées pour cette fiche. `Restart-Service` l'a été seulement avec `-WhatIf`.

### Ce qui change entre PowerShell 5.1 et 7
| Commande 5.1 | Dans PowerShell 7 |
|---|---|
| `Get-EventLog`, `Clear-EventLog`, `Write-EventLog`… | Absentes [S9] : `Get-WinEvent` pour lire |
| `Get-WmiObject Win32_Service` | Absente : `Get-CimInstance Win32_Service` |
| — | `Remove-Service` en plus |

`Get-EventLog` s'appuie sur une interface déclarée obsolète et ne lit que les journaux classiques [S7].

### Le type de chaque outil
| Outil | Système | Type | Droits | Sert à |
|---|---|---|---|---|
| `sc.exe`, `net`, `schtasks`, `wevtutil` | Windows | Commande intégrée | Lire : utilisateur, sauf *Sécurité*. Modifier : administrateur | Services, tâches, journaux |
| `Get-Service`, `Get-WinEvent`, `*-ScheduledTask` | Windows | Commande intégrée [S11] | Idem | La même chose, en objets |
| Services (`services.msc`) | Windows | Logiciel graphique intégré | Administrateur pour modifier | Services |
| Planificateur (`taskschd.msc`) | Windows | Logiciel graphique intégré | Idem | Tâches |
| Observateur d'événements (`eventvwr`) | Windows | Logiciel graphique intégré | Administrateur pour *Sécurité* | Journaux |
| Autoruns | Windows | Logiciel graphique à télécharger | Administrateur pour tout voir | Tout ce qui démarre seul : [[Guide_Sysinternals]] |
| `systemctl`, `journalctl`, `systemd-analyze` | Linux | Commande intégrée | Lire : utilisateur, en partie. Modifier : root | Services, minuteurs, journal |
| `crontab`, `at` | Linux | Commande à installer sur un Debian minimal, et service | Utilisateur | Tâches |
| `logrotate` | Linux | Commande lancée chaque jour | root | Rotation des fichiers de `/var/log` |
| `lnav` | Linux | Commande à installer | Utilisateur | Lire plusieurs journaux ensemble, licence BSD-2-Clause [S15] |

## Cas d'usage commentés
### Un service ne démarre pas
| Étape | Windows | Linux |
|---|---|---|
| 1. L'état | `Get-Service nom` | `systemctl status nom` |
| 2. La raison | `Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Service Control Manager'} -MaxEvents 10` | `journalctl -u nom -n 50` |
| 3. Le programme, le compte | `sc.exe qc nom` | `systemctl cat nom` |
| 4. Le journal propre à l'application | Journal *Application* | `/var/log/…` |

### Les services automatiques arrêtés
```powershell
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }
```
Quelques lignes sont **normales** : certains services s'arrêtent seuls quand ils n'ont rien à faire.

### Tout ce qui se lance sans qu'on le demande
| Windows | Linux |
|---|---|
| `Get-Service` en `Automatic` | `systemctl list-unit-files --state=enabled` |
| `Get-ScheduledTask \| Where-Object State -ne Disabled` | `systemctl list-timers --all` |
| `Get-CimInstance Win32_StartupCommand` | `ls /etc/cron.d /etc/cron.daily`, `crontab -l -u nom` pour chaque compte |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Un fichier `query` apparaît | `sc` dans PowerShell | `sc.exe` |
| `sc config` affiche son aide | Espace manquant après `=` | `start= auto` |
| L'unité modifiée garde son ancien comportement | Fichier non relu | `systemctl daemon-reload` |
| Le script marche à la main, pas dans `cron` | `PATH` réduit, autre dossier de départ | Chemins complets |
| La tâche Windows ne tourne que session ouverte | Option par défaut | « Exécuter même si l'utilisateur n'est pas connecté » |
| `Get-WinEvent` : « Aucun événement trouvé » en rouge | Filtre sans résultat | `-ErrorAction SilentlyContinue` |
| `Where-Object` met une minute | Tout le journal est lu avant le tri | Filtrer avec `-FilterHashtable` |
| Les journaux Linux disparaissent au redémarrage | Journal gardé en mémoire | Créer `/var/log/journal` ou `Storage=persistent` |

## Risques et attaques
- **Tâche planifiée** : elle relance un programme malveillant, parfois sous un compte puissant [S16]. Événement Windows **4698** pour une création, si l'audit est actif.
- **Service ajouté ou modifié** : même but, dès le démarrage [S17]. Événement **7045** du journal *Système*.
- **Fichier modifiable par tous** : un service root ou `LocalSystem` qui lance un script modifiable par un utilisateur lui donne ses droits.
- **Chemin sans guillemets** : `C:\Program Files\Mon Outil\a.exe` écrit sans guillemets peut faire lancer `C:\Program.exe`.
- **Journal effacé** : événement **1102** (*Sécurité*) ou **104** (*Système*). Un journal vide est une alerte.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Désactiver les services non nécessaires (R62) | Essentiel | Recommandation | [S19] |
| Analyser et limiter les privilèges de chaque service (R64) | Renforcé | Recommandation | [S19] |
| Mettre en place un système de journalisation (R71) | Essentiel | Recommandation | [S19] |
| Dimensionner le stockage local et la rétention des journaux (R5) | Essentiel | Recommandation | [S18] |
| Centraliser les événements (R9) | Renforcé | Recommandation | [S18] |
| Liste de référence des services et des tâches, comparée régulièrement | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : la partie Linux ajoute un service, dans une machine ou un conteneur jetable avec systemd. La partie Windows ne modifie rien.

But : créer un service qui échoue, lire son journal, le réparer, puis le planifier.

**Linux**
```bash
# services.sh : un service en panne, puis une tâche planifiée
cat > /etc/systemd/system/rapport.service <<'U'
[Unit]
Description=Rapport du labo
[Service]
Type=oneshot
ExecStart=/usr/local/bin/rapport.sh
U
printf '#!/bin/sh\necho "début"; cat /etc/rapport.conf && echo "rapport terminé"\n' > /usr/local/bin/rapport.sh; chmod +x /usr/local/bin/rapport.sh; systemctl daemon-reload
echo "== démarrer";           systemctl start rapport 2>/dev/null; echo "code $?"
echo "== que dit l'état ?";   systemctl is-failed rapport; systemctl show rapport -p Result,ExecMainStatus
echo "== que dit le journal ?"; journalctl -u rapport -o cat --no-pager | grep -v '^rapport.service'
echo "== corriger, relancer"; echo "client=labo" > /etc/rapport.conf; systemctl start rapport; echo "code $?"; journalctl -u rapport -o cat --no-pager -n 3 | grep terminé
echo "== planifier";          printf '[Timer]\nOnCalendar=Mon..Fri 07:30\nPersistent=true\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/rapport.timer; systemctl daemon-reload; systemctl enable --now rapport.timer 2>/dev/null; systemctl list-timers rapport.timer --no-pager | sed -n 2p | grep -oE 'rapport.timer +rapport.service'; systemd-analyze calendar 'Mon..Fri 07:30' | grep -E 'Normalized'
echo "== vérifier une unité avant de la lancer"; printf '[Service]\nExecStart=/nexiste/pas\n' > /etc/systemd/system/faux.service; systemd-analyze verify faux.service 2>&1 | grep -o 'Command /nexiste/pas is not executable.*'
```
**Résultat obtenu lors de l'essai** (Debian 13)
```text
== démarrer
code 1
== que dit l'état ?
failed
Result=exit-code
ExecMainStatus=1
== que dit le journal ?
Starting rapport.service - Rapport du labo...
début
cat: /etc/rapport.conf: No such file or directory
Failed to start rapport.service - Rapport du labo.
== corriger, relancer
code 0
rapport terminé
== planifier
rapport.timer rapport.service
Normalized form: Mon..Fri *-*-* 07:30:00
== vérifier une unité avant de la lancer
Command /nexiste/pas is not executable: No such file or directory
```

**Windows**
```powershell
# services.ps1 : lecture, objets en mémoire et essais à blanc
'== le piège de sc';   "sc désigne : $((Get-Alias sc).Definition)"
'== un service, vu en entier'; Get-CimInstance Win32_Service -Filter "Name='EventLog'" | ForEach-Object { "$($_.State), $($_.StartMode), $($_.StartName)" }
'== à blanc';          Restart-Service Spooler -WhatIf
'== une tâche, sans l''enregistrer'
$t = New-ScheduledTask -Action (New-ScheduledTaskAction -Execute 'powershell.exe' -Argument '-File C:\Labo\rapport.ps1') -Trigger (New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 07:30)
"$($t.Actions[0].Execute) $($t.Actions[0].Arguments) ; jour : $($t.Triggers[0].DaysOfWeek)"
'== les trois derniers événements'; @(Get-WinEvent -LogName System -MaxEvents 3).Count
```
**Résultat obtenu lors de l'essai** (Windows 11, PowerShell 5.1)
```text
== le piège de sc
sc désigne : Set-Content
== un service, vu en entier
Running, Auto, NT AUTHORITY\LocalService
== à blanc
WhatIf : Opération « Restart-Service » en cours sur la cible « Spouleur d’impression (Spooler) ».
== une tâche, sans l'enregistrer
powershell.exe -File C:\Labo\rapport.ps1 ; jour : 2
== les trois derniers événements
3
```

**Questions**
1. Où trouve-t-on la cause de la panne : dans l'état ou dans le journal ?
2. À quoi sert `Persistent=true` ?
3. Le jour affiché est `2`, pas `Monday`. Pourquoi ?

*Réponses :*
1. L'état donne le résultat (`exit-code`), le journal donne la cause : le fichier `/etc/rapport.conf` manque.
2. À lancer la tâche au démarrage suivant, si la machine était éteinte à l'heure prévue.
3. Les jours sont stockés en puissances de deux : dimanche 1, lundi 2, mardi 4. On peut ainsi en additionner plusieurs.

## Fiches liées
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Fichiers_disques_droits]]
- [[Catalogue_Comptes_et_sessions]]
- [[Catalogue_Paquets_et_administration_distante]]
- [[Systemd_durcissement_des_services]]
- [[Journaux_d_evenements_Windows]]
- [[Journalisation_Linux]]
- [[Guide_PowerShell]]
- [[Catalogue_Outils_de_A_a_Z]]
- [[PowerShell_erreurs_et_debogage]]
- [[Bash_processus_et_taches]]

## Sources
- [S1] *Windows commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
- [S2] *sc query*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query
- [S3] *schtasks*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks
- [S4] *at*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/at
- [S5] *wevtutil*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil
- [S6] *about_Aliases*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_aliases
- [S7] *Get-EventLog*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-eventlog?view=powershell-5.1
- [S8] *Get-WinEvent*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent
- [S9] *Differences between Windows PowerShell 5.1 and PowerShell 7.x*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
- [S10] *New-Service*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/new-service
- [S11] *ScheduledTasks*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/
- [S12] *systemctl(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/systemd/systemctl.1.en.html
- [S13] *systemd.timer(5)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/systemd/systemd.timer.5.en.html
- [S14] *journalctl(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/systemd/journalctl.1.en.html
- [S15] *lnav - dépôt et licence*, GitHub, projet lnav, version page consultée, 2026-12-29 — https://github.com/tstack/lnav
- [S16] *Scheduled Task/Job (T1053)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1053/
- [S17] *Create or Modify System Process (T1543)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1543/
- [S18] *Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)*, ANSSI, version 1.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
- [S19] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
