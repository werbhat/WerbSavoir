---
id: SAV-13-074
titre: "PowerShell - fichiers et dossiers"
domaine: 13_Guides_outils
sous_domaine: PowerShell_en_detail
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Get-ChildItem"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem
  - titre: "Get-Content"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content
  - titre: "Set-Content"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/set-content
  - titre: "Copy-Item"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/copy-item
  - titre: "Remove-Item"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/remove-item
  - titre: "about_Wildcards"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_wildcards
  - titre: "about_Character_Encoding"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding
  - titre: "about_Redirection"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection
  - titre: "Differences between Windows PowerShell 5.1 and PowerShell 7.x"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Unsecured Credentials - Credentials In Files (T1552.001)"
    organisme: MITRE ATT&CK
    version: "1.3"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1552/001/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PowerShell : fichiers et dossiers

## L'essentiel en 3 lignes
- `Get-ChildItem` liste, `Copy-Item` copie, `Move-Item` déplace, `Remove-Item` supprime **sans corbeille**. Ajouter `-WhatIf` montre ce qui serait fait, sans le faire.
- Un nom qui contient `[` ou `]` demande **`-LiteralPath`** : sinon PowerShell le lit comme un joker et ne trouve pas le fichier.
- L'**encodage** change entre 5.1 et 7 : toujours écrire `-Encoding utf8` pour un fichier qui sera relu ailleurs.

## Fonctionnement
### Correspondance avec CMD et Bash
| Besoin | PowerShell | Raccourci | CMD | Bash |
|---|---|---|---|---|
| Lister | `Get-ChildItem` | `gci`, `dir` | `dir` | `ls` |
| Copier | `Copy-Item` | `cpi`, `copy` | `copy`, `xcopy` | `cp` |
| Déplacer | `Move-Item` | `mi`, `move` | `move` | `mv` |
| Renommer | `Rename-Item` | `rni`, `ren` | `ren` | `mv` |
| Supprimer | `Remove-Item` | `ri`, `del` | `del`, `rmdir` | `rm` |
| Créer un dossier | `New-Item -ItemType Directory` | `mkdir` | `mkdir` | `mkdir -p` |
| Lire | `Get-Content` | `gc`, `type` | `type` | `cat` |
| Écrire, ajouter | `Set-Content`, `Add-Content` | `sc`, `ac` | `>`, `>>` | `>`, `>>` |
| Tester l'existence | `Test-Path` | — | `if exist` | `[ -e f ]` |

`ls`, `cp`, `mv`, `rm` et `cat` marchent aussi sous Windows, mais avec les **options de PowerShell** : `rm -rf` y échoue.

### `-Path` ou `-LiteralPath`
`-Path` comprend les **jokers** [S6] :

| Joker | Sens | Exemple |
|---|---|---|
| `*` | N'importe quelle suite | `*.log` |
| `?` | Un caractère | `srv?.txt` |
| `[ab]` | Un caractère de la liste | `srv[12].txt` |
| `[a-c]` | Un caractère de l'intervalle | `[a-c]*.txt` |

Pour PowerShell, `copie[1].txt` veut donc dire « `copie1.txt` ». Un navigateur crée souvent de tels noms. Résultat obtenu avec un fichier `n[1].txt` **bien présent** :

| Commande | Réponse |
|---|---|
| `Test-Path 'n[1].txt'` | `False` |
| `Test-Path -LiteralPath 'n[1].txt'` | `True` |

Dans un script, `-LiteralPath` devrait être l'habitude pour tout nom **reçu** (liste, saisie, CSV).

### L'encodage, source de beaucoup d'ennuis
Octets écrits pour la lettre `é`, observés lors de l'essai :

| Commande | Windows PowerShell 5.1 | PowerShell 7 |
|---|---|---|
| `Set-Content` | `233` : page de code ANSI | `195 169` : UTF-8 |
| `Out-File`, `>` | UTF-16, marque `255 254` | UTF-8 |
| `-Encoding utf8` | UTF-8 **avec** marque `239 187 191` | UTF-8 **sans** marque |

- PowerShell 7 écrit par défaut de l'UTF-8 sans marque partout [S7].
- La 5.1 **lit** un fichier UTF-8 sans marque comme de l'ANSI : `é` devient `Ã©`. Remède : `Get-Content f -Encoding utf8`.
- Un **script** `.ps1` qui contient des accents doit être enregistré en UTF-8 **avec** marque pour la 5.1 [S7].
- À l'inverse, beaucoup d'outils Linux supportent mal la marque [S7].

Pour changer le défaut de `>` en 5.1 [S7] :
```powershell
$PSDefaultParameterValues['Out-File:Encoding'] = 'utf8'
```

## Aide-mémoire
### Lister et chercher : `Get-ChildItem`
| Besoin | Commande |
|---|---|
| Fichiers seuls, dossiers seuls | `gci -File`, `gci -Directory` |
| Tout l'arbre | `gci -Recurse` |
| Sur deux niveaux | `gci -Recurse -Depth 1` |
| Aussi les fichiers cachés | `gci -Force` |
| **Seulement** les cachés | `gci -Hidden` |
| Par motif | `gci -Filter *.log -Recurse` |
| Plusieurs motifs | `gci -Recurse -Include *.log, *.txt` |
| Tout sauf | `gci -Exclude *.tmp` |
| Plus de 100 Mo | `gci -Recurse -File \| Where-Object Length -gt 100MB` |
| Modifiés depuis 24 h | `… \| Where-Object LastWriteTime -gt (Get-Date).AddDays(-1)` |
| Taille d'un dossier | `(gci -Recurse -File \| Measure-Object Length -Sum).Sum / 1GB` |
| Par extension | `gci -Recurse -File \| Group-Object Extension -NoElement` |
| Chemin complet seul | `(gci -Recurse).FullName` |

*° : commande donnée d'après la documentation, non exécutée.*

`-Include` **sans** `-Recurse` ne rend **rien**, sauf si le chemin finit par `*` : `gci C:\Test\* -Include *.txt` [S1]. `-Filter` n'a pas ce défaut.

`-Recurse` n'entre pas dans les liens symboliques vers un dossier, sauf avec `-FollowSymlink`, à partir de la version 6 [S1].

### Copier : `Copy-Item`
| Besoin | Commande |
|---|---|
| Un fichier | `Copy-Item a.txt b.txt` |
| Un dossier et son contenu | `Copy-Item src dst -Recurse` |
| Le **contenu** du dossier | `Copy-Item src\* dst -Recurse` |
| Certains fichiers, en gardant l'arbre | `Copy-Item src dst -Recurse -Filter *.txt` |
| Vers un autre serveur | `Copy-Item f -Destination C:\Temp -ToSession $s` ° |

Trois comportements à connaître, tous observés :

| Situation | Ce qui se passe |
|---|---|
| Un dossier **sans** `-Recurse` | Un dossier **vide** est créé, sans erreur |
| `Copy-Item src dst -Recurse` lancé **deux fois** | La seconde copie va dans `dst\src` |
| Le fichier existe déjà | Il est **remplacé sans question** |

Pour un gros volume, une reprise après coupure ou une copie exacte des droits, prendre `robocopy` : voir [[Catalogue_Fichiers_disques_droits]].

### Déplacer et renommer
| Besoin | Commande |
|---|---|
| Déplacer | `Move-Item a.txt D:\Archives\` |
| Remplacer s'il existe | `Move-Item a.txt b.txt -Force` : sans `-Force`, refus |
| Renommer | `Rename-Item a.txt b.txt` |
| Changer une extension **en lot** | `gci *.txt \| Rename-Item -NewName { $_.Name -replace '\.txt$', '.md' }` |
| Ajouter la date | `Rename-Item app.log "app-$(Get-Date -f yyyy-MM-dd).log"` |

`Copy-Item` écrase, `Move-Item` refuse : les deux n'ont **pas** la même prudence.

### Créer et tester
| Besoin | Commande |
|---|---|
| Un dossier, sans erreur s'il existe | `New-Item -ItemType Directory -Path d -Force` |
| Un fichier vide | `New-Item f.txt` |
| Existe ? | `Test-Path f` |
| Est un dossier, un fichier ? | `Test-Path d -PathType Container`, `-PathType Leaf` |
| Assembler un chemin | `Join-Path $dossier 'app.log'` |
| Nom, dossier parent | `Split-Path $c -Leaf`, `Split-Path $c -Parent` |
| Sans l'extension | `[IO.Path]::GetFileNameWithoutExtension($c)` |
| Dossier temporaire | `[IO.Path]::GetTempPath()` |
| Empreinte SHA-256 | `(Get-FileHash f).Hash` |

`New-Item f.txt -Force` sur un **fichier** existant le **vide**. `-Force` n'est sans danger que pour un dossier.

### Lire et écrire
| Besoin | Commande |
|---|---|
| Toutes les lignes (une liste) | `Get-Content f` |
| En **un seul** texte | `Get-Content f -Raw` |
| Les 10 premières, les 10 dernières | `Get-Content f -TotalCount 10`, `-Tail 10` |
| Suivre un journal qui grandit | `Get-Content f -Tail 10 -Wait` ° |
| Remplacer le contenu | `Set-Content f 'texte' -Encoding utf8` |
| Ajouter une ligne | `Add-Content f 'texte'` |
| Vider sans supprimer | `Clear-Content f` |
| Garder l'aspect **de l'écran** | `… \| Out-File f` |

`Set-Content` écrit les **valeurs**. `Out-File` et `>` écrivent ce que l'écran montrerait, colonnes comprises [S8]. Pour des données, préférer un vrai format : [[PowerShell_CSV_JSON_XML]].

### Supprimer : `Remove-Item`
| Besoin | Commande |
|---|---|
| **Voir d'abord** | `Remove-Item d -Recurse -WhatIf` |
| Un dossier plein | `Remove-Item d -Recurse` |
| Fichier en lecture seule ou caché | `-Force` |
| Demander à chaque fois | `-Confirm` |
| Sans erreur s'il est absent | `-ErrorAction SilentlyContinue` |

`Remove-Item *.csv -Recurse` a un défaut connu : Microsoft conseille de chercher d'abord avec `Get-ChildItem`, puis de passer le résultat à `Remove-Item` [S5].

### Compresser
| Besoin | Commande |
|---|---|
| Créer | `Compress-Archive -Path d -DestinationPath d.zip` |
| Extraire | `Expand-Archive d.zip -DestinationPath sortie` |
| Ajouter ou mettre à jour | `Compress-Archive -Path f -DestinationPath d.zip -Update` |

## Cas d'usage commentés
### Modifier un fichier sur place
```powershell
(Get-Content conf.ini) -replace '^port=.*', 'port=8080' | Set-Content conf.ini
```
Les **parenthèses** sont indispensables : elles font lire tout le fichier avant d'écrire. Sans elles :

| Version | `Get-Content f \| Set-Content f`, sans parenthèses |
|---|---|
| Windows PowerShell 5.1 | Erreur : le fichier est utilisé par un autre processus |
| PowerShell 7.4.2 sous Linux | **Aucune erreur**, et un fichier de 200 000 lignes réduit à 4 Ko |

Le second cas est une **perte de données silencieuse**. PowerShell 7 sous Windows n'a pas été essayé.

Garder une copie avant toute modification : `Copy-Item conf.ini "conf.ini.$(Get-Date -f yyyyMMdd-HHmmss)"`.

### Purger des journaux anciens
```powershell
$limite = (Get-Date).AddDays(-30)
$vieux  = Get-ChildItem D:\Journaux -Filter *.log -File | Where-Object LastWriteTime -lt $limite

$vieux | Select-Object Name, LastWriteTime, Length      # 1. relire la liste
$vieux | Remove-Item -WhatIf                            # 2. essai à blanc
$vieux | Remove-Item                                    # 3. agir
```
La même variable sert aux trois étapes : ce qui est supprimé est **exactement** ce qui a été relu.

### Trouver les fichiers en double
```powershell
Get-ChildItem -Recurse -File |
  Group-Object Length | Where-Object Count -gt 1 |      # même taille : candidats
  ForEach-Object Group |
  Get-FileHash | Group-Object Hash | Where-Object Count -gt 1 |
  ForEach-Object { $_.Group.Path; '---' }
```
Comparer d'abord les tailles évite de calculer l'empreinte de tous les fichiers.

### Travailler avec .NET : attention au dossier courant
```powershell
[IO.File]::ReadAllText("$PWD\f.txt")      # et non ReadAllText('f.txt')
```
`Set-Location` ne change pas le dossier courant de .NET. Un chemin relatif y est cherché **ailleurs** (vérifié). Toujours donner un chemin complet.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| « Chemin introuvable », le fichier est là | `[` ou `]` dans le nom | `-LiteralPath` |
| `é` affiché `Ã©` | Fichier UTF-8 lu en ANSI (5.1) | `-Encoding utf8` |
| Des carrés ou des espaces entre les lettres | Fichier UTF-16 fait par `>` en 5.1 | `Out-File -Encoding utf8` |
| Dossier copié mais vide | `-Recurse` oublié | L'ajouter |
| Copie dans `dst\src` | Le dossier de destination existait | `src\*`, ou `robocopy` |
| `-Include` ne rend rien | Ni `-Recurse` ni `*` à la fin | `-Filter` |
| `rm -rf` refusé | `rm` est ici `Remove-Item` | `Remove-Item -Recurse -Force` |
| Fichier vidé après un remplacement | Lecture et écriture en même temps | Parenthèses autour de `Get-Content` |
| Accès refusé à la suppression | Lecture seule, ou fichier ouvert | `-Force`, ou fermer le programme |
| Une ligne au lieu d'une liste | Fichier d'une seule ligne | `@(Get-Content f)` |

## Risques et attaques
- **Suppression large** : `Remove-Item "$dossier\*" -Recurse` avec une variable **vide** vise la racine du disque. Tester la variable avant, et arrêter le script si elle est vide.
- **Secrets oubliés** : les intrus fouillent les disques et les partages à la recherche de mots de passe écrits dans des fichiers [S11]. Un `conf.ini.bak` laissé à côté de l'original en fait partie.
- **Copie qui remplace** : `Copy-Item` n'avertit jamais. Vérifier avec `Test-Path` avant de copier sur un fichier important.
- **Archive reçue** : extraire dans un dossier neuf, jamais au milieu de ses fichiers.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Politique de sauvegarde des composants critiques (mesure 37) | Essentiel | Recommandation | [S10] |
| `-WhatIf` avant toute suppression en lot | Essentiel | Avis | — |
| `-LiteralPath` pour tout nom reçu de l'extérieur | Essentiel | Avis | — |
| Encodage écrit dans chaque commande d'un script partagé | Essentiel | Avis | — |
| Contrôle par empreinte avant de supprimer un original archivé | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les essais ont eu lieu avec Windows PowerShell 5.1 sous Windows 11 et PowerShell 7.4.2 sous Linux [S9]. **À VÉRIFIER** : PowerShell 7 sous Windows, et les commandes marquées °. Les commandes sont décrites par Microsoft dans [S2], [S3] et [S4].

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans un dossier temporaire neuf, effacé à la fin.

But : archiver sans perdre, et rencontrer deux pièges.
```powershell
# rangement.ps1 : ranger et sauvegarder sans rien perdre
$labo = Join-Path ([IO.Path]::GetTempPath()) "labo-$(Get-Random)"
New-Item -ItemType Directory -Path $labo | Out-Null
Push-Location $labo
try {
    New-Item -ItemType Directory -Path travail | Out-Null
    'rapport' | Set-Content travail/note.txt
    'journal' | Set-Content travail/app.log
    'piège'   | Set-Content -LiteralPath 'travail/copie[1].txt'
    (Get-Item travail/app.log).LastWriteTime = (Get-Date).AddDays(-40)

    "== 1. voir avant d'agir : fichiers de plus de 30 jours"
    $vieux = Get-ChildItem travail -File | Where-Object LastWriteTime -lt (Get-Date).AddDays(-30)
    $vieux.Name

    "== 2. archiver, contrôler, puis seulement supprimer"
    Compress-Archive -Path $vieux.FullName -DestinationPath vieux.zip
    Expand-Archive vieux.zip -DestinationPath controle
    $a = (Get-FileHash $vieux[0].FullName).Hash
    $b = (Get-FileHash (Join-Path controle $vieux[0].Name)).Hash
    if ($a -eq $b) { $vieux | Remove-Item; "archive bonne, original supprimé" }

    "== 3. le nom à crochets"
    "Test-Path              : " + (Test-Path 'travail/copie[1].txt')
    "Test-Path -LiteralPath : " + (Test-Path -LiteralPath 'travail/copie[1].txt')

    "== 4. la copie lancée deux fois"
    Copy-Item travail sauvegarde -Recurse
    Copy-Item travail sauvegarde -Recurse
    (Get-ChildItem sauvegarde -Recurse -File).Count
    "sous-dossier en trop : " + (Test-Path sauvegarde/travail)
}
finally { Pop-Location; Remove-Item -LiteralPath $labo -Recurse -Force }
"dossier effacé : " + -not (Test-Path $labo)
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 et PowerShell 7.4.2 : même résultat)
```text
== 1. voir avant d'agir : fichiers de plus de 30 jours
app.log
== 2. archiver, contrôler, puis seulement supprimer
archive bonne, original supprimé
== 3. le nom à crochets
Test-Path              : False
Test-Path -LiteralPath : True
== 4. la copie lancée deux fois
4
sous-dossier en trop : True
dossier effacé : True
```

**Questions**
1. Pourquoi comparer les empreintes **avant** de supprimer ?
2. D'où viennent les 4 fichiers de la sauvegarde, alors que `travail` n'en contient plus que 2 ?
3. À quoi sert le bloc `finally` ?

*Réponses :*
1. Une archive peut être incomplète ou abîmée. On ne supprime l'original qu'après avoir relu la copie.
2. La seconde copie s'est mise dans `sauvegarde/travail`, car `sauvegarde` existait déjà.
3. Il s'exécute même si une commande échoue : le dossier temporaire est toujours effacé.

## Fiches liées
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[PowerShell_CSV_JSON_XML]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[Guide_PowerShell]]
- [[Bash_cp_mv_rm]]
- [[Catalogue_Fichiers_disques_droits]]
- [[Bash_find_et_xargs]]

## Sources
- [S1] *Get-ChildItem*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem
- [S2] *Get-Content*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content
- [S3] *Set-Content*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/set-content
- [S4] *Copy-Item*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/copy-item
- [S5] *Remove-Item*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/remove-item
- [S6] *about_Wildcards*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_wildcards
- [S7] *about_Character_Encoding*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding
- [S8] *about_Redirection*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection
- [S9] *Differences between Windows PowerShell 5.1 and PowerShell 7.x*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
- [S10] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S11] *Unsecured Credentials - Credentials In Files (T1552.001)*, MITRE ATT&CK, version 1.3, 2026-12-29 — https://attack.mitre.org/techniques/T1552/001/
