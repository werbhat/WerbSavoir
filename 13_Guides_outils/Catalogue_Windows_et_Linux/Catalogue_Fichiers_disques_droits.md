---
id: SAV-13-059
titre: "Catalogue des outils - fichiers, disques et droits"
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
  - titre: "icacls"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls
  - titre: "cacls"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cacls
  - titre: "robocopy"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy
  - titre: "cipher"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cipher
  - titre: "takeown"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/takeown
  - titre: "fsutil"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/fsutil
  - titre: "diskpart"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/diskpart
  - titre: "about_Aliases"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_aliases
  - titre: "about_Redirection"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection
  - titre: "find(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/findutils/find.1.en.html
  - titre: "setfacl(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/acl/setfacl.1.en.html
  - titre: "rsync(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/rsync/rsync.1.en.html
  - titre: "lsblk(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/util-linux/lsblk.8.en.html
  - titre: "7-Zip - licence"
    organisme: 7-Zip
    version: "page consultée"
    date: 2026-12-29
    url: https://www.7-zip.org/license.txt
  - titre: "WinDirStat - dépôt et licence"
    organisme: GitHub, projet WinDirStat
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/windirstat/windirstat
  - titre: "Everything - licence"
    organisme: voidtools
    version: "page consultée"
    date: 2026-12-29
    url: https://www.voidtools.com/License.txt
  - titre: "Meld"
    organisme: Meld
    version: "page consultée"
    date: 2026-12-29
    url: https://meldmerge.org/
  - titre: "GParted"
    organisme: GParted
    version: "page consultée"
    date: 2026-12-29
    url: https://gparted.org/
  - titre: "ncdu"
    organisme: Yorhel
    version: "page consultée"
    date: 2026-12-29
    url: https://dev.yorhel.nl/ncdu
  - titre: "Midnight Commander - dépôt et licence"
    organisme: GitHub, projet Midnight Commander
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/MidnightCommander/mc
  - titre: "smartmontools"
    organisme: smartmontools
    version: "page consultée"
    date: 2026-12-29
    url: https://www.smartmontools.org/
  - titre: "Rufus - dépôt et licence"
    organisme: GitHub, projet Rufus
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/pbatard/rufus
  - titre: "File and Directory Permissions Modification (T1222)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1222/
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Catalogue des outils : fichiers, disques et droits

## L'essentiel en 3 lignes
- Copier, chercher, comparer et régler les droits : chaque besoin est donné en **CMD**, en **PowerShell** et sous **Linux**.
- CMD garde deux outils sans vrai rival : **`robocopy`** pour copier un dossier entier et **`icacls`** pour les droits. `cacls` est **dépassée**.
- Avant de supprimer, synchroniser ou changer des droits sur un dossier entier, toujours faire un **essai à blanc**.

## Fonctionnement
### Lire les tableaux
**Utile**, **Dépassée** et **Retirée** décrivent l'état de la commande CMD. Le signe **°** marque une commande **non exécutée** pour cette fiche. Les autres ont été exécutées sur Windows 11 (PowerShell 5.1) et Debian 13. Le détail des repères est dans [[Catalogue_Systeme_et_processus]].

Syntaxe complète, page par page : Windows [S1] [S2] [S5] [S6] [S9], Linux [S11] [S14].

### Deux façons de ranger, deux façons de protéger
| | Windows (NTFS) | Linux (ext4) |
|---|---|---|
| Racine | Une lettre par volume : `C:\` | Un seul arbre : `/` |
| Séparateur | `\` | `/` |
| Majuscules | `Note.txt` et `note.txt` : même fichier, par défaut | Deux fichiers différents |
| Droits de base | Une liste de règles (ACL) sur chaque fichier | Trois jeux : propriétaire, groupe, autres |
| Droits fins | La même liste | ACL en plus, avec `setfacl` [S12] |
| Héritage | Oui, depuis le dossier parent | Non, sauf ACL « par défaut » |
| Exécutable | Selon l'extension : `.exe`, `.ps1` | Selon le droit `x` |
| Fichier caché | Un attribut | Un nom qui commence par un point |

### Traduire les droits
| Besoin | Windows (`icacls`) | Linux (`chmod`) |
|---|---|---|
| Lire | `(R)` | `r` = 4 |
| Lire et exécuter | `(RX)` | `r-x` = 5 |
| Modifier | `(M)` | `rw-` = 6, ou `rwx` = 7 sur un dossier |
| Tout, y compris changer les droits | `(F)` | Être propriétaire, ou root |
| S'applique au contenu du dossier | `(OI)(CI)` | `setfacl -d` |

## Aide-mémoire
### Lister et chercher
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Tout voir, même caché | `dir /a` | `Get-ChildItem -Force` | `ls -la` | Utile |
| Trier par taille | `dir /o-s` | `Get-ChildItem \| Sort-Object Length -Descending` | `ls -laS` | Utile |
| Arborescence | `tree /f` | `tree` | `tree -L 2` | Utile |
| Chercher par nom | `dir /s /b *.ps1`, `where /r . *.ps1` | `Get-ChildItem -Recurse -Filter *.ps1` | `find . -name '*.sh'` | Utile |
| Chercher par taille | `forfiles` ° | `Get-ChildItem -Recurse -File \| Where-Object Length -gt 10MB` | `find . -type f -size +10M` | Dépassée |
| Chercher par date | `forfiles /d -7` ° | `Get-ChildItem -Recurse \| Where-Object LastWriteTime -gt (Get-Date).AddDays(-7)` | `find . -mtime -7` | Dépassée |
| Chercher un texte | `findstr /s /i /n "mot" *.txt` | `Select-String -Path *.txt -Pattern 'mot'` | `grep -rin mot .` | Utile |
| Taille d'un dossier | `dir /s` | `Get-ChildItem -Recurse -File \| Measure-Object Length -Sum` | `du -sh dossier` | Dépassée |

### Lire et comparer
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Afficher | `type f.txt` | `Get-Content f.txt` | `cat f.txt` | Utile |
| Page par page | `more f.txt` | `Get-Content f.txt \| Out-Host -Paging` ° | `less f.txt` ° | Utile |
| Les dernières lignes | — | `Get-Content f.log -Tail 20` | `tail -n 20 f.log` | Aucun équivalent |
| Suivre en direct | — | `Get-Content f.log -Wait` ° | `tail -f f.log` ° | Aucun équivalent |
| Compter les lignes | `find /c /v "" f.txt` | `(Get-Content f.txt).Count` | `wc -l f.txt` | Utile |
| Comparer deux textes | `fc a.txt b.txt` | `Compare-Object (Get-Content a.txt) (Get-Content b.txt)` | `diff a.txt b.txt` | Utile |
| Comparer octet par octet | `comp a b /m` | comparer deux `Get-FileHash` | `cmp a b` | Utile |
| Empreinte | `certutil -hashfile f SHA256` | `Get-FileHash f` | `sha256sum f` | Utile |
| Flux cachés (NTFS) | `dir /r` | `Get-Item f -Stream *` | — | Utile |

`Compare-Object` compare des **ensembles de lignes** : l'ordre compte peu. Pour un vrai différentiel ligne à ligne, préférer `fc.exe`, Meld ou `git diff --no-index`.

### Copier, déplacer, supprimer
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Copier un fichier | `copy a b` | `Copy-Item a b` | `cp -a a b` | Utile |
| Déplacer, renommer | `move a b`, `ren a b` | `Move-Item a b`, `Rename-Item a b` | `mv a b` | Utile |
| Copier un dossier | `robocopy src dst /e` | `Copy-Item src dst -Recurse` | `rsync -a src/ dst/` | **Utile, à préférer** |
| Essai à blanc | `robocopy src dst /e /l` | `-WhatIf` | `rsync -avn src/ dst/` | Utile |
| Créer un dossier | `md a\b` | `New-Item -ItemType Directory a\b` | `mkdir -p a/b` | Utile |
| Supprimer | `del f`, `rd /s /q d` | `Remove-Item -Recurse d` | `rm -r d` | Utile |
| Lien physique | `mklink /h lien cible` | `New-Item -ItemType HardLink` | `ln cible lien` | Utile |
| Lien symbolique | `mklink lien cible` (administrateur) | `New-Item -ItemType SymbolicLink` (administrateur) | `ln -s cible lien` | Utile |
| Jonction de dossiers | `mklink /j lien dossier` | `New-Item -ItemType Junction` | `ln -s` | Utile |
| Compresser | `tar -czf a.tgz dossier` | `Compress-Archive dossier a.zip` | `tar czf a.tgz dossier` | Utile |
| Extraire | `tar -xf a.tgz` ° | `Expand-Archive a.zip` | `tar xf a.tgz` ° | Utile |

`xcopy` marche toujours, mais `robocopy` fait la même chose avec reprise, journal et essai à blanc.

### Codes de sortie de `robocopy`
Ils ne suivent pas la règle « 0 = succès, le reste = erreur » [S4].

| Code | Sens |
|---|---|
| 0 | Rien à copier, tout est déjà en place |
| 1 | Fichiers copiés |
| 2 | Des fichiers en trop dans la destination |
| 3 | 1 et 2 à la fois |
| 5 | Fichiers copiés, et des fichiers qui ne concordent pas |
| **8 et plus** | **Au moins un échec** |

Un script teste donc `if %ERRORLEVEL% GEQ 8`.

### Droits
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Voir | `icacls f` | `(Get-Acl f).Access` | `ls -l f`, `getfacl f` | Utile |
| Donner la lecture | `icacls f /grant "nom:(R)"` | `Set-Acl` ° | `chmod g+r f`, `setfacl -m u:nom:r f` | **Utile, à préférer** |
| Retirer une règle | `icacls f /remove "nom"` ° | `Set-Acl` ° | `setfacl -x u:nom f` | Utile |
| Couper l'héritage, garder les règles | `icacls f /inheritance:d` | `SetAccessRuleProtection($true,$true)` ° | — | Utile |
| Couper l'héritage, tout enlever | `icacls f /inheritance:r` | `SetAccessRuleProtection($true,$false)` ° | — | Utile |
| Revenir à l'héritage | `icacls f /reset` | — | `setfacl -b f` | Utile |
| Sauvegarder les droits | `icacls d /save droits.txt /t` | `Get-Acl` dans un fichier | `getfacl -R d > droits.txt` | Utile |
| Les remettre | `icacls . /restore droits.txt` ° | `Set-Acl` ° | `setfacl --restore=droits.txt` ° | Utile |
| Devenir propriétaire | `takeown /f f` | `Set-Acl` ° | `chown nom f` | Utile |
| Lecture seule | `attrib +r f` | `Set-ItemProperty f IsReadOnly $true` | `chmod a-w f` | Utile |
| Interdire toute modification | — | — | `chattr +i f` (root) | Aucun équivalent |
| État du chiffrement EFS | `cipher /c f` | — | — | Utile |

`cacls` est toujours présente sur le poste d'essai, mais Microsoft la déclare dépassée au profit d'`icacls` [S3].

### Disques et volumes
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Espace libre | `fsutil volume diskfree C:` (administrateur) | `Get-Volume`, `Get-PSDrive` | `df -hT` | Dépassée |
| Disques | `diskpart` puis `list disk` ° | `Get-Disk`, `Get-PhysicalDisk` | `lsblk -f` | Dépassée pour lire |
| Partitions | `diskpart` puis `list partition` ° | `Get-Partition` | `fdisk -l` | Dépassée pour lire |
| Où est monté quoi ? | `mountvol` ° | `Get-Partition` | `findmnt` | Utile |
| Nom du volume | `vol` | `Get-Volume` | `blkid` | Utile |
| Vérifier | `chkdsk C:` ° | `Repair-Volume -DriveLetter C -Scan` ° | `fsck -n` sur un volume démonté ° | Utile |
| Formater | `format` ° | `Format-Volume` ° | `mkfs.ext4` ° | Utile |
| Chiffrer | `manage-bde` ° | `Enable-BitLocker` ° | `cryptsetup` ° | Utile |
| Santé | — | `Get-PhysicalDisk \| Get-StorageReliabilityCounter` (administrateur) ° | `smartctl -a /dev/sda` ° | — |

**À VÉRIFIER** : les commandes marquées ° n'ont pas été exécutées pour cette fiche. Celles qui touchent aux partitions **effacent des données** en cas d'erreur de disque : à essayer dans une machine virtuelle.

### Le type de chaque outil
| Outil | Système | Type | Droits | Source ou licence | Sert à |
|---|---|---|---|---|---|
| `dir`, `copy`, `del`, `type`, `mklink` | Windows | Commande intégrée, interne à CMD | Selon le fichier | Windows | Gestes de base |
| `robocopy`, `icacls`, `findstr`, `takeown`, `attrib`, `cipher` | Windows | Commande intégrée | Selon le fichier | Windows | Copies, droits |
| `diskpart`, `fsutil`, `chkdsk` | Windows | Commande intégrée | **Administrateur** | Windows [S7] [S8] | Disques |
| Gestion des disques (`diskmgmt.msc`) | Windows | Logiciel graphique intégré | Administrateur | Windows | Partitions |
| WinDirStat | Windows | Logiciel graphique à installer | Utilisateur | GPL-3.0 [S16] | Voir ce qui prend la place |
| Everything | Windows | Logiciel graphique et service | Administrateur pour l'index | Licence permissive [S17] | Trouver un fichier par son nom, tout de suite |
| 7-Zip | Windows, Linux | Logiciel graphique et commande | Utilisateur | LGPL en majorité, avec une restriction unRAR [S15] | Archives |
| Rufus | Windows | Logiciel graphique | Administrateur | GPL-3.0 [S23] | Clé USB de démarrage |
| `find`, `grep`, `tar`, `du`, `df`, `chmod` | Linux | Commande intégrée | Selon le fichier | Debian | Gestes de base |
| `rsync` | Linux | Commande à installer | Selon le fichier | Debian [S13] | Copie et synchronisation |
| `getfacl`, `setfacl` | Linux | Commande à installer (`acl`) | Propriétaire | Debian | Droits fins |
| `ncdu` | Linux | Commande à installer | Utilisateur | MIT [S20] | Voir ce qui prend la place, en console |
| `mc` (Midnight Commander) | Linux | Commande à installer | Utilisateur | GPL-3.0 ou suivante [S21] | Gestionnaire de fichiers en console |
| Meld | Linux, Windows | Logiciel graphique à installer | Utilisateur | GPL-2.0 ou suivante [S18] | Comparer fichiers et dossiers |
| GParted | Linux | Logiciel graphique à installer | root | GPL-2.0 ou suivante [S19] | Partitions |
| `smartctl` | Linux, Windows | Commande à installer | root | GPL-2.0 ou suivante [S22] | Santé des disques |

## Cas d'usage commentés
### Copier un partage entier sans mauvaise surprise
```bat
robocopy D:\Partage E:\Copie /e /copy:DATS /r:2 /w:5 /l /log:C:\Temp\essai.txt
```
| Option | Rôle |
|---|---|
| `/e` | Tous les sous-dossiers, même vides |
| `/copy:DATS` | Données, attributs, dates et droits |
| `/r:2 /w:5` | 2 essais, 5 secondes d'attente |
| `/l` | **Essai à blanc** : à retirer une fois le journal relu |
| `/log:` | Journal à garder |

`/mir` rend la destination **identique** à la source : elle **supprime** ce qui n'existe plus à la source. Une inversion des deux chemins vide le mauvais dossier. Même piège avec `rsync --delete`.

### Trouver ce qui remplit le disque
| Windows | Linux |
|---|---|
| `Get-ChildItem C:\Users -Recurse -File -ErrorAction SilentlyContinue \| Sort-Object Length -Descending \| Select-Object -First 20 FullName, Length` | `du -ah /var \| sort -rh \| head -20` |

### Fichier bloqué : qui le tient ?
Sous Linux : `fuser -v fichier` ou `lsof fichier`. Sous Windows : `handle` ou Process Explorer, voir [[Guide_Sysinternals]].

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Un script s'arrête en erreur alors que `robocopy` a tout copié | Code 1 pris pour un échec | Seuil à 8 |
| `robocopy` semble bloqué sur un fichier ouvert | Par défaut : 1 million d'essais, 30 secondes entre chaque [S4] | `/r:2 /w:5` |
| `rsync -a src dst` crée `dst/src` | Barre finale oubliée | `src/` copie le **contenu**, `src` copie le **dossier** |
| `icacls` : « Aucun mappage entre les noms de compte et les ID de sécurité » | Nom de groupe anglais sur un Windows français | Utiliser l'identifiant : `*S-1-5-32-545` pour Utilisateurs |
| Fichier illisible pour un outil Linux après `>` dans PowerShell 5.1 | `>` écrit en UTF-16 | `Set-Content -Encoding utf8`, ou PowerShell 7 [S10] |
| `chmod 600` ne suffit pas, un autre lit encore | Une ACL reste : le `+` à la fin de `ls -l` | `getfacl`, puis `setfacl -b` |
| `rm` refusé, même en root | Attribut `i` | `lsattr`, puis `chattr -i` |
| « Accès refusé » en administrateur | Le compte n'est pas propriétaire | `takeown`, puis `icacls /grant`, en gardant une trace |

## Risques et attaques
- **Droits trop larges** : `chmod 777` ou « Tout le monde : contrôle total » règle la panne et ouvre la porte. Un programme lancé par root et modifiable par tous donne root.
- **Changer les droits pour contourner** : `icacls`, `takeown` et `chmod` servent aussi à atteindre un fichier protégé [S24].
- **Flux cachés** : un contenu peut être rangé dans un flux NTFS que `dir` simple ne montre pas.
- **Fichiers SUID** : un programme SUID s'exécute avec les droits de son propriétaire. Liste : `find / -xdev -perm -4000 -type f`.
- **Effacement incomplet** : supprimer ne détruit pas le contenu. Sur un SSD, `shred` ne garantit rien ; le chiffrement du disque dès le départ est plus sûr.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Revoir les droits d'accès aux ressources sensibles (mesure 9) | Essentiel | Recommandation | [S26] |
| Limiter les exécutables SUID et SGID (R57) | Renforcé | Recommandation | [S25] |
| `icacls` à la place de `cacls` | Essentiel | Recommandation | [S3] |
| Donner les droits à des **groupes**, pas à des personnes | Essentiel | Avis | — |
| Essai à blanc avant `/mir`, `--delete` ou `-Recurse` | Essentiel | Avis | — |
| Sauvegarder les droits avant de les changer en masse | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans un dossier temporaire, à supprimer ensuite.

But : chercher, protéger, comparer et synchroniser, sur les deux systèmes.

**Linux**
```bash
# fichiers.sh
cd "$(mktemp -d)"; mkdir -p projet/logs; echo "mot de passe=labo" > projet/conf.ini; head -c 5M /dev/zero > projet/logs/gros.log; echo court > projet/note.txt
echo "== le plus gros";      find projet -type f -printf '%s %p\n' | sort -rn | head -1
echo "== chercher un texte"; grep -rin "mot de passe" projet
echo "== qui peut lire ?";   chmod 644 projet/conf.ini; stat -c '%A %n' projet/conf.ini
echo "== restreindre";       chmod 600 projet/conf.ini; setfacl -m u:nobody:r projet/conf.ini; stat -c '%A %n' projet/conf.ini; getfacl -p projet/conf.ini | grep nobody; ls -l projet/conf.ini | cut -c1-11
echo "== copie identique ?"; cp projet/note.txt copie.txt; cmp projet/note.txt copie.txt && echo identiques; echo x >> copie.txt; cmp -s projet/note.txt copie.txt || echo différents
echo "== synchroniser, à blanc puis pour de vrai"; rsync -an --stats projet/ sauvegarde/ | grep 'files transferred'; rsync -a projet/ sauvegarde/; ls sauvegarde
```
**Résultat obtenu lors de l'essai** (Debian 13)
```text
== le plus gros
5242880 projet/logs/gros.log
== chercher un texte
projet/conf.ini:1:mot de passe=labo
== qui peut lire ?
-rw-r--r-- projet/conf.ini
== restreindre
-rw-r----- projet/conf.ini
user:nobody:r--
-rw-r-----+
== copie identique ?
identiques
différents
== synchroniser, à blanc puis pour de vrai
Number of regular files transferred: 3
conf.ini
logs
note.txt
```

**Windows**
```powershell
# fichiers.ps1
$d = Join-Path $env:TEMP "labo-$(Get-Random)"; New-Item -ItemType Directory "$d\projet\logs" | Out-Null; Push-Location $d
'mot de passe=labo' | Set-Content projet\conf.ini; 'court' | Set-Content projet\note.txt; fsutil file createnew projet\logs\gros.log 5242880 | Out-Null
'== le plus gros';      Get-ChildItem projet -Recurse -File | Sort-Object Length -Descending | Select-Object -First 1 | ForEach-Object { "$($_.Length) $($_.Name)" }
'== chercher un texte'; Select-String -Path projet\*.* -Pattern 'mot de passe' | ForEach-Object { "$($_.Filename):$($_.LineNumber):$($_.Line)" }
'== restreindre';       icacls projet\conf.ini /inheritance:r /grant:r "${env:USERNAME}:(M)" | Out-Null; "règles restantes : $(@((Get-Acl projet\conf.ini).Access).Count), héritage coupé : $((Get-Acl projet\conf.ini).AreAccessRulesProtected)"
'== copie identique ?'; Copy-Item projet\note.txt copie.txt; (Get-FileHash projet\note.txt).Hash -eq (Get-FileHash copie.txt).Hash; Add-Content copie.txt x; (Get-FileHash projet\note.txt).Hash -eq (Get-FileHash copie.txt).Hash
'== synchroniser';      robocopy projet sauvegarde /e /l /njh /njs | Out-Null; "à blanc : code $LASTEXITCODE, dossier créé : $(Test-Path sauvegarde)"; robocopy projet sauvegarde /e /njh /njs | Out-Null; "réel : code $LASTEXITCODE"; robocopy projet sauvegarde /e /njh /njs | Out-Null; "une seconde fois : code $LASTEXITCODE"
'== encodage de >';     'e' > texte.txt; "premiers octets : $((Get-Content texte.txt -Encoding Byte)[0..1] -join ' ')"
Pop-Location; Remove-Item -Recurse -Force $d
```
**Résultat obtenu lors de l'essai** (Windows 11, PowerShell 5.1)
```text
== le plus gros
5242880 gros.log
== chercher un texte
conf.ini:1:mot de passe=labo
== restreindre
règles restantes : 1, héritage coupé : True
== copie identique ?
True
False
== synchroniser
à blanc : code 1, dossier créé : False
réel : code 1
une seconde fois : code 0
== encodage de >
premiers octets : 255 254
```

**Questions**
1. Après `chmod 600`, pourquoi `ls -l` montre-t-il `-rw-r-----+` ?
2. `robocopy` rend 1 à blanc comme en réel. Comment savoir si la copie a eu lieu ?
3. Que veulent dire les octets `255 254` ?

*Réponses :*
1. L'ACL ajoutée pour `nobody` modifie le masque, affiché à la place des droits du groupe. Le `+` signale qu'il faut lire `getfacl`.
2. Le code dit ce qui est, ou serait, copié. Il faut regarder la destination, ou l'option `/l` dans le journal.
3. C'est la marque de l'UTF-16 : PowerShell 5.1 n'écrit pas de l'UTF-8 avec `>`.

## Fiches liées
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Comptes_et_sessions]]
- [[Catalogue_Services_taches_journaux]]
- [[Catalogue_Paquets_et_administration_distante]]
- [[Guide_PowerShell]]
- [[Guide_Sysinternals]]
- [[BitLocker]]
- [[LUKS_chiffrement_de_disque]]
- [[Moindre_privilege_et_separation_des_taches]]
- [[Catalogue_Outils_de_A_a_Z]]
- [[Bash_cp_mv_rm]]
- [[Bash_grep]]
- [[PowerShell_fichiers_et_dossiers]]
- [[Bash_find_et_xargs]]

## Sources
- [S1] *Windows commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
- [S2] *icacls*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls
- [S3] *cacls*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cacls
- [S4] *robocopy*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy
- [S5] *cipher*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cipher
- [S6] *takeown*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/takeown
- [S7] *fsutil*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/fsutil
- [S8] *diskpart*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/diskpart
- [S9] *about_Aliases*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_aliases
- [S10] *about_Redirection*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection
- [S11] *find(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/findutils/find.1.en.html
- [S12] *setfacl(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/acl/setfacl.1.en.html
- [S13] *rsync(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/rsync/rsync.1.en.html
- [S14] *lsblk(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/util-linux/lsblk.8.en.html
- [S15] *7-Zip - licence*, 7-Zip, version page consultée, 2026-12-29 — https://www.7-zip.org/license.txt
- [S16] *WinDirStat - dépôt et licence*, GitHub, projet WinDirStat, version page consultée, 2026-12-29 — https://github.com/windirstat/windirstat
- [S17] *Everything - licence*, voidtools, version page consultée, 2026-12-29 — https://www.voidtools.com/License.txt
- [S18] *Meld*, Meld, version page consultée, 2026-12-29 — https://meldmerge.org/
- [S19] *GParted*, GParted, version page consultée, 2026-12-29 — https://gparted.org/
- [S20] *ncdu*, Yorhel, version page consultée, 2026-12-29 — https://dev.yorhel.nl/ncdu
- [S21] *Midnight Commander - dépôt et licence*, GitHub, projet Midnight Commander, version page consultée, 2026-12-29 — https://github.com/MidnightCommander/mc
- [S22] *smartmontools*, smartmontools, version page consultée, 2026-12-29 — https://www.smartmontools.org/
- [S23] *Rufus - dépôt et licence*, GitHub, projet Rufus, version page consultée, 2026-12-29 — https://github.com/pbatard/rufus
- [S24] *File and Directory Permissions Modification (T1222)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1222/
- [S25] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
- [S26] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
