---
id: SAV-13-014
titre: "Sysinternals - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "Sysinternals"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/sysinternals/
  - titre: "Sysmon"
    organisme: Microsoft Learn
    version: "15.31"
    date: 2026-12-15
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
  - titre: "Process Explorer"
    organisme: Microsoft Learn
    version: "17.22"
    date: 2026-12-09
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer
  - titre: "Process Monitor"
    organisme: Microsoft Learn
    version: "4.21"
    date: 2026-12-10
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/procmon
  - titre: "Autoruns"
    organisme: Microsoft Learn
    version: "14.31"
    date: 2026-12-09
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns
  - titre: "TCPView"
    organisme: Microsoft Learn
    version: "4.19"
    date: 2023-04-11
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/tcpview
  - titre: "PsExec"
    organisme: Microsoft Learn
    version: "2.44"
    date: 2026-11-05
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/psexec
  - titre: "Sigcheck"
    organisme: Microsoft Learn
    version: "2.93"
    date: 2026-10-15
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sigcheck
  - titre: "AccessChk"
    organisme: Microsoft Learn
    version: "6.15"
    date: 2022-05-11
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/accesschk
  - titre: "Sysmon functionality"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/overview
  - titre: "Enable and configure Sysmon in Windows"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/how-to-enable-sysmon
  - titre: "Sysmon events"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/sysmon-events
  - titre: "Process Security and Access Rights"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/win32/procthread/process-security-and-access-rights
  - titre: "Streams"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/streams
  - titre: "Strings"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/strings
  - titre: "Handle"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/handle
  - titre: "LogonSessions"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/logonsessions
  - titre: "VMMap"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/vmmap
  - titre: "RAMMap"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/rammap
  - titre: "ProcDump"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/procdump
  - titre: "SDelete"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/sysinternals/downloads/sdelete
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sysinternals : guide et aide-mémoire

## L'essentiel en 3 lignes
- Sysinternals est la boîte à outils gratuite de Microsoft pour **voir ce que fait vraiment** un poste Windows.
- Les quatre à connaître : **Process Explorer**, **Process Monitor**, **Autoruns** et **Sysmon**.
- Télécharger uniquement chez Microsoft, vérifier la signature : ces noms sont souvent imités.

## Fonctionnement
### Quel outil pour quelle question ?
| Question | Outil | Version au 26/12/2026 |
|---|---|---|
| Quel est ce processus, qui l'a lancé ? | Process Explorer [S3] | 17.22 |
| Quel fichier ou quelle clé pose problème ? | Process Monitor [S4] | 4.21 |
| Qu'est-ce qui démarre tout seul ? | Autoruns [S5] | 14.31 |
| Qui communique avec qui ? | TCPView [S6] | 4.19 |
| Ce fichier est-il signé, connu ? | Sigcheck [S8] | 2.93 |
| Qui a des droits sur cet objet ? | AccessChk [S9] | 6.15 |
| Garder une trace permanente | **Sysmon** [S2] | 15.31 |
| Lancer une commande à distance | PsExec [S7] | 2.44 |

### Obtenir les outils
Page officielle [S1], un par un ou en un seul paquet. Ils sont aussi lisibles directement en `\\live.sysinternals.com\tools\` [S1] : pratique en dépannage, à **bloquer** sur les postes ordinaires (avis).
```powershell
Get-AuthenticodeSignature .\procexp64.exe | Format-List Status, SignerCertificate
```
Attendu : `Valid`, signataire Microsoft.

## Process Explorer : reconnaître un processus suspect
| Colonne à ajouter | Intérêt |
|---|---|
| *Verified Signer* | Éditeur vérifié (menu *Options*) |
| *Command Line* | Comment il a été lancé |
| *Image Path* | D'où il vient |
| *User Name* | Avec quels droits |
| *VirusTotal* | Réputation de l'empreinte |

| Indice | Pourquoi |
|---|---|
| Programme lancé depuis `AppData`, `Temp` ou `Public` | Emplacement ouvert à tous |
| `svchost.exe` sans parent `services.exe` | Imitation d'un nom connu |
| Word ou Excel ayant lancé `powershell.exe` | Macro |
| Nom presque juste : `scvhost`, `lsasss` | Imitation |
| Aucun éditeur, nom aléatoire | À examiner |

Un seul indice ne prouve rien. **VirusTotal :** ne transmettre que l'**empreinte**. Envoyer un fichier inconnu le rend accessible à des tiers ; les outils peuvent le faire selon l'option choisie [S5] [S8].

## Process Monitor : la méthode
1. Ouvrir, **arrêter** aussitôt la capture (`Ctrl+E`), effacer (`Ctrl+X`).
2. Régler le filtre (`Ctrl+L`) : *Process Name is appli.exe*.
3. Relancer la capture, reproduire le problème, arrêter.
4. Exclure le bruit : clic droit sur un résultat, *Exclude*.
5. Chercher les résultats parlants.

| Résultat | Sens |
|---|---|
| `ACCESS DENIED` | Droit manquant : souvent **la** cause |
| `NAME NOT FOUND` | Fichier ou clé absent ; fréquent et souvent normal |
| `PATH NOT FOUND` | Dossier absent |
| `SHARING VIOLATION` | Fichier ouvert ailleurs |

Filtres utiles : `Result is ACCESS DENIED` ; `Path contains appli` ; `Operation is WriteFile`. Ne pas laisser tourner des heures : la capture remplit la mémoire.

## Autoruns : ce qui démarre tout seul
1. Lancer en administrateur.
2. *Options* : cacher les entrées Microsoft, vérifier les signatures.
3. Lire ce qui reste, une ligne à la fois.
4. **Décocher** plutôt que supprimer : c'est réversible.
5. Enregistrer un état de référence, puis comparer plus tard (*File › Compare*).

En ligne de commande, pour un parc :
```dos
autorunsc64.exe -accepteula -a * -m -s -h -c > %COMPUTERNAME%.csv
```
Toutes les catégories, sans les entrées Microsoft, signatures vérifiées, empreintes, format CSV [S5].

## Sysmon : la mémoire du poste
Sysmon s'installe comme un service et écrit dans *Applications et services › Microsoft › Windows › Sysmon › Operational*.

| Événement | Contenu [S2] | Intérêt |
|---|---|---|
| 1 | Processus créé, ligne de commande, empreinte, parent | **Le plus utile** |
| 3 | Connexion réseau | Qui parle dehors |
| 5 | Processus terminé | Durée |
| 6, 7 | Pilote chargé, bibliothèque chargée | Volumineux : à filtrer |
| 8, 10 | Fil créé dans un autre processus, accès à un autre processus | Vol d'identifiants |
| 11 | Fichier créé | Dépôt d'un programme |
| 12, 13, 14 | Registre | Démarrage automatique |
| 16 | Configuration de Sysmon changée | **Alerte** |
| 19, 20, 21 | WMI | Persistance discrète |
| 22 | Requête DNS, **avec le processus** | Introuvable dans le journal du serveur DNS |
| 23, 26 | Fichier effacé | |
| 25 | Image d'un processus modifiée | Dissimulation |
| 27, 28, 29 | Exécutable bloqué, effacement bloqué, exécutable détecté | Prévention |

| Commande (administrateur) | Effet |
|---|---|
| `sysmon64 -accepteula -i config.xml` | Installer |
| `sysmon64 -c config.xml` | Changer la configuration |
| `sysmon64 -c` | Afficher la configuration |
| `sysmon64 -s` | Afficher le schéma des filtres |
| `sysmon64 -u` | Désinstaller |

### Une configuration de départ
```xml
<Sysmon schemaversion="4.82">
  <HashAlgorithms>SHA256</HashAlgorithms>
  <EventFiltering>
    <ProcessCreate onmatch="exclude"/>
    <NetworkConnect onmatch="include">
      <Image condition="end with">powershell.exe</Image>
      <Image condition="contains">\AppData\</Image>
    </NetworkConnect>
    <FileCreate onmatch="include">
      <TargetFilename condition="contains">\Start Menu\Programs\Startup\</TargetFilename>
    </FileCreate>
    <DnsQuery onmatch="exclude">
      <QueryName condition="end with">.exemple.test</QueryName>
    </DnsQuery>
  </EventFiltering>
</Sysmon>
```
**Lecture :** `exclude` vide = tout garder ; `include` = ne garder que ces cas. Adapter `schemaversion` à celui qu'affiche `sysmon64 -s`. Déployer d'abord sur dix postes et mesurer le volume.

### Exploiter Sysmon
```powershell
Get-WinEvent -FilterHashtable @{ LogName='Microsoft-Windows-Sysmon/Operational'; Id=1; StartTime=(Get-Date).AddHours(-1) } |
  ForEach-Object { $x=[xml]$_.ToXml(); $d=@{}; $x.Event.EventData.Data | ForEach-Object { $d[$_.Name]=$_.'#text' }
    [pscustomobject]@{ Heure=$_.TimeCreated; Parent=$d.ParentImage; Image=$d.Image; Commande=$d.CommandLine } }
```

## Autres commandes
| Commande | Usage |
|---|---|
| `sigcheck64 -e -u C:\Users` | Exécutables non signés |
| `accesschk64 -uws "Users" "C:\Program Files"` | Dossiers modifiables par tous |
| `handle64 fichier.docx` | Qui tient ce fichier ouvert |
| `procdump64 -ma <pid>` | Copie mémoire d'un programme, pour l'éditeur |
| `psexec64 \\srv1 cmd` | Console à distance ; préférer PowerShell |

## Pour aller plus loin
### Sysmon existe maintenant dans Windows
Sous Windows 11 et Windows Server 2025, Sysmon est aussi une **fonction optionnelle de Windows**, désactivée au départ [S10].

| | Sysmon à télécharger | Sysmon intégré |
|---|---|---|
| Installation | `sysmon64 -accepteula -i config.xml` | `Enable-WindowsOptionalFeature -Online -FeatureName Sysmon`, puis `sysmon -i config.xml` [S11] |
| Mises à jour | À la main | Par Windows Update [S10] |
| Texte des événements | Non traduit | **Traduit** dans la langue du poste ; le XML ne change pas [S10] |
| Les deux ensemble | **Impossible** : désinstaller l'un d'abord [S10] | **Impossible** |

**Conséquences pratiques**
- Vérifier d'abord : `Get-Service sysmon*` ne doit rien rendre [S11].
- Un collecteur qui lit le **texte** du message risque de ne plus comprendre un poste français : lire le **XML** [S10].
- *Non essayé ici : la fonction n'est pas active sur le poste d'essai.*

**Sysmon empêche-t-il quelque chose ?** Deux pages de Microsoft divergent. La page de Sysinternals décrit des événements où Sysmon **bloque** (27 et 28) [S2] ; le guide de la version intégrée dit que Sysmon **ne bloque pas** l'activité [S11]. **À VÉRIFIER** sur un poste de test avant de compter sur cette fonction.

### Les filtres de Sysmon en détail
| Règle [S2] | Effet |
|---|---|
| `onmatch="include"` | Ne garde que ce qui correspond |
| `onmatch="exclude"` | Garde tout, sauf ce qui correspond |
| Les deux pour un même événement | **L'exclusion gagne** |
| Même champ répété | OU |
| Champs différents | ET |
| `groupRelation="and"` ou `"or"` sur `RuleGroup` | Impose la combinaison |
| Attribut `name` sur une règle | Nom repris dans l'événement : **quelle règle a parlé** |

| Condition [S2] | Vraie si le champ |
|---|---|
| `is` | Est égal (par défaut) |
| `is any`, `contains any` | Correspond à l'une des valeurs séparées par `;` |
| `contains all` | Contient toutes les valeurs |
| `begin with`, `end with` | Commence, finit par |
| `image` | Est ce programme, avec ou sans son chemin |

```xml
<RuleGroup name="lsass" groupRelation="and">
  <ProcessAccess onmatch="include">
    <TargetImage name="memoire_lsass" condition="image">lsass.exe</TargetImage>
    <GrantedAccess condition="is any">0x1010;0x1410;0x1438;0x143a;0x1fffff</GrantedAccess>
  </ProcessAccess>
</RuleGroup>
```
*(modèle non essayé ; la liste des droits est un point de départ, **À VÉRIFIER** avec vos propres outils)*

**Lire un droit d'accès :** `0x1010` est une somme. Le bit `0x0010` est `PROCESS_VM_READ`, la lecture de la mémoire du programme visé [S13]. Un antivirus qui demande `0x1000` ne lit pas la mémoire.

### Suivre un programme sans se tromper
Windows **réutilise** les numéros de processus. Sysmon donne à chacun un identifiant unique, le `ProcessGuid` [S2]. Toujours relier les événements par lui :

| Question | Relier |
|---|---|
| Qui a lancé ce programme ? | `ParentProcessGuid` → `ProcessGuid` de l'événement 1 |
| Qu'a-t-il contacté ? | Événements 22 (nom) puis 3 (adresse) |
| Qu'a-t-il laissé ? | Événements 11 (fichier), 13 (registre) |
| Quand a-t-il fini ? | Événement 5 |

Un événement seul ne prouve rien : c'est **la suite** qui parle [S12].

### Autoruns en ligne de commande
| Option d'`autorunsc` | Effet [S5] |
|---|---|
| `-a *` | Toutes les catégories |
| `-a l`, `-a s`, `-a t`, `-a m` | Ouverture de session (par défaut), services et pilotes, tâches planifiées, WMI |
| `-m` | Cache les entrées de Microsoft |
| `-s` | Vérifie les signatures |
| `-h` | Empreintes |
| `-c`, `-ct` | CSV, tabulations |
| `-t` | Dates en UTC |
| `-z` | Windows **hors ligne** : disque d'une machine éteinte |
| `*` à la fin | Tous les profils du poste |

**Analyse hors ligne (avis) :** un programme malveillant actif peut se cacher d'Autoruns. Monter le disque sur une autre machine et utiliser `-z` évite ce biais.

### Autres outils utiles
| Outil | Commande | Usage |
|---|---|---|
| Streams | `streams64 -s C:\Partage` | Contenus cachés derrière un fichier NTFS ; `-d` les efface [S14] |
| Strings | `strings64 -n 8 suspect.exe` | Textes d'un programme, sans le lancer [S15] |
| Handle | `handle64 -a -p 1234` | Tout ce qu'un programme tient ouvert. **Éviter `-c`** : fermer de force peut rendre Windows instable [S16] |
| LogonSessions | `logonsessions64 -p` | Sessions ouvertes et leurs programmes : qui est resté connecté ? [S17] |
| VMMap, RAMMap | Fenêtre graphique | Mémoire d'un programme [S18], mémoire de la machine [S19] |
| ProcDump | `procdump64 -ma -c 80 -s 10 appli` | Copie quand le processeur dépasse 80 % pendant 10 s [S20] |
| SDelete | `sdelete64 -c D:` | Efface l'espace libre d'un disque [S21] |

*Commandes écrites d'après la documentation, non essayées (licence).*

**SDelete et les SSD (avis) :** réécrire un fichier sur un SSD ne garantit pas que l'ancien contenu disparaisse. Chiffrer le disque dès le départ, puis détruire la clé.

### Sans télécharger d'outil
| Outil | Équivalent de Windows |
|---|---|
| Sigcheck | `Get-AuthenticodeSignature`, `Get-FileHash` |
| Autoruns (partiel) | `Get-CimInstance Win32_StartupCommand`, `Get-ScheduledTask`, `Get-CimInstance Win32_Service` |
| TCPView | `Get-NetTCPConnection` |
| Streams | `Get-Item * -Stream *`, `Remove-Item -Stream` |
| PsExec | `Invoke-Command` |

Ces commandes voient **moins** qu'Autoruns, mais elles sont déjà présentes.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Faux Sysinternals | Programme malveillant | Site officiel, signature |
| PsExec détourné | Outil fréquent des rançongiciels | Le bloquer sauf sur les postes d'administration |
| ProcDump détourné | Copie de la mémoire d'authentification | Alerte sur l'accès à `lsass.exe` (événement 10) |
| Configuration Sysmon lisible | L'intrus voit les exclusions | Exclusions précises, jamais un dossier entier |
| Envoi de fichiers à VirusTotal | Fuite | Empreinte seulement |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Outils téléchargés chez Microsoft, signature vérifiée | Essentiel | Avis | [S1] |
| Sysmon déployé avec une configuration testée, journaux centralisés | Renforcé | Avis | [S2] |
| Alerte si Sysmon s'arrête ou change de configuration (événements 4 et 16) | Renforcé | Avis | [S2] |
| PsExec interdit hors administration | Renforcé | Avis | [S7] |
| État de référence Autoruns gardé pour chaque modèle de poste | Renforcé | Avis | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine virtuelle Windows de test dont vous avez un instantané.

**À VÉRIFIER : exercice non exécuté** (il faut accepter la licence des outils et installer un service). Il est écrit d'après la documentation citée.

1. Vérifier la signature de `Sysmon64.exe`, puis l'installer avec la configuration ci-dessus.
2. Dans une console, lancer :
```powershell
Start-Process notepad
Resolve-DnsName essai.labo.test -ErrorAction SilentlyContinue
```
3. Lire l'événement 1 de `notepad.exe` avec le script « Exploiter Sysmon ».
4. Ouvrir Autoruns, cacher les entrées Microsoft, enregistrer l'état. Créer un raccourci dans le dossier *Démarrage* de l'utilisateur, puis comparer.
5. Revenir à l'instantané.

**Questions**
1. Quel est le parent de `notepad.exe` ?
2. Quel événement signale le raccourci créé ?
3. Pourquoi la requête `essai.labo.test` donne-t-elle un événement 22 ?

*Réponses attendues :* 1. `powershell.exe`. 2. Le 11, grâce au filtre sur le dossier *Startup*. 3. Seul `.exemple.test` est exclu.

### Exercice 2 : enquêter sur un journal Sysmon, sans rien installer
**Exercice exécuté.** Il ne demande ni licence ni outil : un script fabrique un journal au format XML de Sysmon et deux relevés de démarrage, un autre les analyse. Tout est du texte, aucun programme suspect n'existe. Enregistrer les fichiers en UTF-8 avec BOM.

**`fabrique.ps1`**
```powershell
# Fabrique un journal au format XML de Sysmon. Rien n'est exécuté : ce ne sont que des textes.
$t0 = [datetime]::SpecifyKind([datetime]'2026-12-27T08:00:00', 'Utc'); $U = 'C:\Users\alice\AppData\Local\Temp'
$S = 'C:\Windows\System32'; $PS = "$S\WindowsPowerShell\v1.0\powershell.exe"
$evt = @(
  ,@(1,  0, @{ ProcessGuid='{A1}'; ProcessId=4100; Image='C:\Windows\explorer.exe'; CommandLine='explorer.exe'; ParentProcessGuid='{A0}'; ParentImage="$S\userinit.exe"; User='LABO\alice' })
  ,@(1, 60, @{ ProcessGuid='{B1}'; ProcessId=5200; Image='C:\Program Files\Microsoft Office\root\Office16\WINWORD.EXE'; CommandLine='WINWORD.EXE facture.docm'; ParentProcessGuid='{A1}'; ParentImage='C:\Windows\explorer.exe'; User='LABO\alice' })
  ,@(1, 75, @{ ProcessGuid='{C1}'; ProcessId=5344; Image=$PS; CommandLine='powershell -File maj.ps1'; ParentProcessGuid='{B1}'; ParentImage='C:\Program Files\Microsoft Office\root\Office16\WINWORD.EXE'; User='LABO\alice' })
  ,@(22,76, @{ ProcessGuid='{C1}'; ProcessId=5344; Image=$PS; QueryName='depot.labo.test'; QueryStatus='0' })
  ,@(3, 77, @{ ProcessGuid='{C1}'; ProcessId=5344; Image=$PS; DestinationIp='10.66.0.9'; DestinationPort='443' })
  ,@(11,78, @{ ProcessGuid='{C1}'; ProcessId=5344; Image=$PS; TargetFilename="$U\outil.exe" })
  ,@(1, 80, @{ ProcessGuid='{D1}'; ProcessId=5410; Image="$U\outil.exe"; CommandLine='outil.exe'; ParentProcessGuid='{C1}'; ParentImage=$PS; User='LABO\alice' })
  ,@(13,82, @{ ProcessGuid='{D1}'; ProcessId=5410; Image="$U\outil.exe"; TargetObject='HKU\S-1-5-21-1\Software\Microsoft\Windows\CurrentVersion\Run\MiseAJour'; Details="$U\outil.exe" })
  ,@(10,85, @{ SourceProcessGUID='{D1}'; SourceProcessId=5410; SourceImage="$U\outil.exe"; TargetImage="$S\lsass.exe"; GrantedAccess='0x1010' })
  ,@(10,86, @{ SourceProcessGUID='{E1}'; SourceProcessId=2100; SourceImage='C:\Program Files\Windows Defender\MsMpEng.exe'; TargetImage="$S\lsass.exe"; GrantedAccess='0x1000' })
  ,@(16,90, @{ Configuration='C:\ProgramData\vide.xml' })
  # sans rapport : un autre programme, plus tard, reçoit le même numéro 5344
  ,@(1,900, @{ ProcessGuid='{F1}'; ProcessId=5344; Image="$S\notepad.exe"; CommandLine='notepad.exe'; ParentProcessGuid='{A1}'; ParentImage='C:\Windows\explorer.exe'; User='LABO\alice' })
)
$n = 0; $x = foreach ($e in $evt) { $n++
  $d = ($e[2].GetEnumerator() | ForEach-Object { "<Data Name='$($_.Key)'>$([Security.SecurityElement]::Escape([string]$_.Value))</Data>" }) -join ''
  "<Event><System><Provider Name='Microsoft-Windows-Sysmon'/><EventID>$($e[0])</EventID><TimeCreated SystemTime='$($t0.AddSeconds($e[1]).ToString('o'))'/><EventRecordID>$n</EventRecordID><Computer>pc1.labo.test</Computer></System><EventData>$d</EventData></Event>" }
Set-Content evenements.xml ("<Events>" + ($x -join "`n") + "</Events>") -Encoding UTF8

# Deux relevés de démarrage automatique (colonnes simplifiées)
$av = @(@{Emplacement='HKLM\...\Run'; Entree='Sauvegarde'; Chemin='C:\Program Files\Sauv\sauv.exe'; Editeur='(Verified) Sauv SAS'; SHA256='AA11'}, @{Emplacement='Services'; Entree='Agent'; Chemin='C:\Program Files\Agent\agent.exe'; Editeur='(Verified) Agent SA'; SHA256='BB22'})
$ap = @(@{Emplacement='HKLM\...\Run'; Entree='Sauvegarde'; Chemin='C:\Program Files\Sauv\sauv.exe'; Editeur='(Verified) Sauv SAS'; SHA256='AA12'}, @{Emplacement='Services'; Entree='Agent'; Chemin='C:\Program Files\Agent\agent.exe'; Editeur=''; SHA256='CC33'}, @{Emplacement='HKCU\...\Run'; Entree='MiseAJour'; Chemin="$U\outil.exe"; Editeur=''; SHA256='DD44'})
$av | ForEach-Object { [pscustomobject]$_ } | Export-Csv avant.csv -NoTypeInformation -Encoding UTF8; $ap | ForEach-Object { [pscustomobject]$_ } | Export-Csv apres.csv -NoTypeInformation -Encoding UTF8
```
**`analyse.ps1`**
```powershell
param([string]$Fichier = 'evenements.xml')
# 1. Chaque événement devient un objet
$tous = foreach ($e in ([xml](Get-Content $Fichier -Raw -Encoding UTF8)).Events.Event) {
    $o = [ordered]@{ Id = [int]$e.System.EventID; Heure = ([datetime]$e.System.TimeCreated.SystemTime).ToUniversalTime() }
    foreach ($d in $e.EventData.Data) { $o[$d.Name] = $d.'#text' }
    $o.Guid = if ($o.Contains('ProcessGuid')) { $o.ProcessGuid } else { $o['SourceProcessGUID'] }
    [pscustomobject]$o
}
"$(@($tous).Count) événements"; ($tous | Group-Object Id | Sort-Object { [int]$_.Name } | ForEach-Object { "$($_.Name):$($_.Count)" }) -join '  '

'=== Arbre des processus, avec ce que chacun a fait'
$proc = $tous | Where-Object Id -eq 1
function Show-Arbre($Guid, $Niveau) {
    foreach ($p in $proc | Where-Object ProcessGuid -eq $Guid) {
        '{0}{1} {2} [{3}]' -f ('   ' * $Niveau), $p.Heure.ToString('HH:mm:ss'), (Split-Path $p.Image -Leaf), $p.ProcessId
        foreach ($a in $tous | Where-Object { $_.Guid -eq $p.ProcessGuid -and $_.Id -ne 1 }) {
            $quoi = switch ($a.Id) { 3 { "connexion $($a.DestinationIp):$($a.DestinationPort)" } 10 { "ouvre $(Split-Path $a.TargetImage -Leaf) ($($a.GrantedAccess))" } 11 { "écrit $(Split-Path $a.TargetFilename -Leaf)" } 13 { "registre …\$(($a.TargetObject -split '\\')[-2..-1] -join '\')" } 22 { "demande $($a.QueryName)" } }
            '{0}   · {1} {2}' -f ('   ' * $Niveau), $a.Heure.ToString('HH:mm:ss'), $quoi
        }
        foreach ($f in $proc | Where-Object ParentProcessGuid -eq $p.ProcessGuid) { Show-Arbre $f.ProcessGuid ($Niveau + 1) }
    }
}
$connus = $proc.ProcessGuid; $proc | Where-Object { $_.ParentProcessGuid -notin $connus } | ForEach-Object { Show-Arbre $_.ProcessGuid 0 }

'=== Règles'
$regles = [ordered]@{
    'Office lance un interpréteur'       = { $_.Id -eq 1 -and $_.ParentImage -match '\\(WINWORD|EXCEL|POWERPNT)\.EXE$' -and $_.Image -match '\\(powershell|pwsh|cmd|wscript|mshta)\.exe$' }
    'Programme lancé depuis AppData'     = { $_.Id -eq 1 -and $_.Image -like '*\AppData\*' }
    'Démarrage automatique ajouté'       = { $_.Id -eq 13 -and $_.TargetObject -match '\\CurrentVersion\\Run(Once)?\\' }
    'Lecture mémoire de lsass'           = { $_.Id -eq 10 -and $_.TargetImage -like '*\lsass.exe' -and ([Convert]::ToInt32($_.GrantedAccess, 16) -band 0x10) }
    'Configuration de Sysmon changée'    = { $_.Id -eq 16 }
}
foreach ($r in $regles.GetEnumerator()) { foreach ($t in $tous | Where-Object $r.Value) { "$($t.Heure.ToString('HH:mm:ss'))  $($r.Key)" } }

'=== Numéro 5344 : deux programmes différents'
$proc | Where-Object ProcessId -eq 5344 | ForEach-Object { "$($_.ProcessGuid) $(Split-Path $_.Image -Leaf)" }

'=== Démarrages automatiques : avant / après'
$cle = { "$($_.Emplacement)|$($_.Entree)" }; $a = @{}; Import-Csv avant.csv -Encoding UTF8 | ForEach-Object { $a[(& $cle)] = $_ }
Import-Csv apres.csv -Encoding UTF8 | ForEach-Object {
    $v = $a[(& $cle)]
    if (-not $v) { "NOUVEAU   $($_.Entree) : $($_.Chemin)" }
    elseif ($v.SHA256 -ne $_.SHA256) { "$(if ($_.Editeur -like '(Verified)*') { 'CHANGÉ   ' } else { 'ALERTE   ' }) $($_.Entree) : empreinte différente, éditeur « $($_.Editeur) »" }
}
```
**`natif.ps1`** : flux cachés et signatures, avec les seules commandes de Windows
```powershell
# Sans aucun outil : ce que Windows sait déjà faire (disque NTFS)
New-Item -ItemType Directory flux -Force | Out-Null; Set-Location flux
Set-Content rapport.txt 'contenu visible'; Set-Content rapport.txt -Stream cache 'contenu caché' -Encoding UTF8
Set-Content rapport.txt -Stream Zone.Identifier "[ZoneTransfer]`r`nZoneId=3"
"taille affichée : $((Get-Item rapport.txt).Length) octets"
Get-ChildItem -File | Get-Item -Stream * | Where-Object Stream -ne ':$DATA' | ForEach-Object { "flux : $($_.FileName | Split-Path -Leaf):$($_.Stream), $($_.Length) octets" }
"contenu : $(Get-Content rapport.txt -Stream cache -Encoding UTF8)"
Unblock-File rapport.txt; "après Unblock-File : $((Get-Item rapport.txt -Stream * | Where-Object Stream -ne ':$DATA').Stream -join ', ')"
Remove-Item rapport.txt -Stream cache; "après Remove-Item : $(@(Get-Item rapport.txt -Stream *).Count) flux"
"signature : $((Get-AuthenticodeSignature "$env:SystemRoot\System32\notepad.exe").Status), $((Get-AuthenticodeSignature rapport.txt).Status)"
Set-Location ..; Remove-Item flux -Recurse
```
```powershell
.\fabrique.ps1; .\analyse.ps1; '=== Sans outil'; .\natif.ps1
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 ; les deux premiers scripts donnent le même résultat avec PowerShell 7.4)
```text
12 événements
1:5  3:1  10:2  11:1  13:1  16:1  22:1
=== Arbre des processus, avec ce que chacun a fait
08:00:00 explorer.exe [4100]
   08:01:00 WINWORD.EXE [5200]
      08:01:15 powershell.exe [5344]
         · 08:01:16 demande depot.labo.test
         · 08:01:17 connexion 10.66.0.9:443
         · 08:01:18 écrit outil.exe
         08:01:20 outil.exe [5410]
            · 08:01:22 registre …\Run\MiseAJour
            · 08:01:25 ouvre lsass.exe (0x1010)
   08:15:00 notepad.exe [5344]
=== Règles
08:01:15  Office lance un interpréteur
08:01:20  Programme lancé depuis AppData
08:01:22  Démarrage automatique ajouté
08:01:25  Lecture mémoire de lsass
08:01:30  Configuration de Sysmon changée
=== Numéro 5344 : deux programmes différents
{C1} powershell.exe
{F1} notepad.exe
=== Démarrages automatiques : avant / après
CHANGÉ    Sauvegarde : empreinte différente, éditeur « (Verified) Sauv SAS »
ALERTE    Agent : empreinte différente, éditeur «  »
NOUVEAU   MiseAJour : C:\Users\alice\AppData\Local\Temp\outil.exe
=== Sans outil
taille affichée : 17 octets
flux : rapport.txt:cache, 19 octets
flux : rapport.txt:Zone.Identifier, 26 octets
contenu : contenu caché
après Unblock-File : cache
après Remove-Item : 1 flux
signature : Valid, UnknownError
```
**Sur un vrai poste**, remplacer la lecture du fichier par `Get-WinEvent` et `ToXml()`, comme dans « Exploiter Sysmon ». Les colonnes de ce relevé de démarrage sont simplifiées ; celles d'un vrai fichier `autorunsc -c` sont **À VÉRIFIER** avec votre version.

**Questions**
1. Quelle est l'origine de l'attaque, et combien de secondes jusqu'à la lecture de `lsass` ?
2. L'antivirus a aussi ouvert `lsass`. Pourquoi la règle ne le signale-t-elle pas ?
3. Une recherche par numéro 5344 mêlerait deux programmes. Lesquels ?
4. Pourquoi l'événement 16 est-il inquiétant ?
5. `Sauvegarde` et `Agent` ont tous deux changé. Lequel traiter d'abord ?

*Réponses :* 1. Un document Word ouvert à 08:01:00 ; 25 secondes. 2. Son droit, `0x1000`, ne contient pas la lecture mémoire. 3. `powershell.exe`, puis `notepad.exe` un quart d'heure plus tard. 4. La configuration a été remplacée, ici par `vide.xml` : la suite n'est peut-être plus enregistrée. 5. `Agent` : son éditeur vérifié a disparu ; l'autre ressemble à une mise à jour signée.

## Fiches liées
- [[Journaux_d_evenements_Windows]]
- [[Durcissement_d_un_poste_Windows]]
- [[EDR_et_antivirus]]
- [[Guide_PowerShell]]
- [[Guide_Wazuh]]
- [[MITRE_ATT_CK]]
- [[Catalogue_Systeme_et_processus]]

## Sources
- [S1] *Sysinternals*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/sysinternals/
- [S2] *Sysmon*, Microsoft Learn, version 15.31, 2026-12-15 — https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
- [S3] *Process Explorer*, Microsoft Learn, version 17.22, 2026-12-09 — https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer
- [S4] *Process Monitor*, Microsoft Learn, version 4.21, 2026-12-10 — https://learn.microsoft.com/en-us/sysinternals/downloads/procmon
- [S5] *Autoruns*, Microsoft Learn, version 14.31, 2026-12-09 — https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns
- [S6] *TCPView*, Microsoft Learn, version 4.19, 2023-04-11 — https://learn.microsoft.com/en-us/sysinternals/downloads/tcpview
- [S7] *PsExec*, Microsoft Learn, version 2.44, 2026-11-05 — https://learn.microsoft.com/en-us/sysinternals/downloads/psexec
- [S8] *Sigcheck*, Microsoft Learn, version 2.93, 2026-10-15 — https://learn.microsoft.com/en-us/sysinternals/downloads/sigcheck
- [S9] *AccessChk*, Microsoft Learn, version 6.15, 2022-05-11 — https://learn.microsoft.com/en-us/sysinternals/downloads/accesschk
- [S10] *Sysmon functionality*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/overview
- [S11] *Enable and configure Sysmon in Windows*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/how-to-enable-sysmon
- [S12] *Sysmon events*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/sysmon-events
- [S13] *Process Security and Access Rights*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows/win32/procthread/process-security-and-access-rights
- [S14] *Streams*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/streams
- [S15] *Strings*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/strings
- [S16] *Handle*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/handle
- [S17] *LogonSessions*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/logonsessions
- [S18] *VMMap*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/vmmap
- [S19] *RAMMap*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/rammap
- [S20] *ProcDump*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/procdump
- [S21] *SDelete*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/sysinternals/downloads/sdelete
