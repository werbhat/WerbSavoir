---
id: SAV-13-073
titre: "PowerShell - le tube et les objets"
domaine: 13_Guides_outils
sous_domaine: PowerShell_en_detail
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "about_Objects"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_objects
  - titre: "about_Pipelines"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines
  - titre: "Get-Member"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-member
  - titre: "Get-Command"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-command
  - titre: "ForEach-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/foreach-object
  - titre: "Where-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object
  - titre: "Select-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-object
  - titre: "Format-Table"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/format-table
  - titre: "about_Comparison_Operators"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators
  - titre: "about_Quoting_Rules"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_quoting_rules
  - titre: "about_Operators"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_operators
  - titre: "about_Parsing"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_parsing
  - titre: "about_PSItem"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_psitem
  - titre: "about_Calculated_Properties"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_calculated_properties
  - titre: "about_Automatic_Variables"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_automatic_variables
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
  - titre: "Differences between Windows PowerShell 5.1 and PowerShell 7.x"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
  - titre: "Invoke-Expression"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/invoke-expression
  - titre: "Command and Scripting Interpreter - PowerShell (T1059.001)"
    organisme: MITRE ATT&CK
    version: "1.6"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1059/001/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PowerShell : le tube et les objets

## L'essentiel en 3 lignes
- Une commande PowerShell sort des **objets** : des choses qui ont des propriétés (`Name`, `Length`) et des actions. Le tableau à l'écran n'est qu'un **affichage**.
- Le tube `|` passe ces objets **un par un** à la commande suivante. Il n'y a donc rien à découper : on demande la propriété par son nom.
- `Get-Member` montre ce qu'un objet contient. C'est la commande à taper dès qu'on hésite.

## Fonctionnement
### Texte sous Bash, objets sous PowerShell
| Question : « les fichiers de plus de 1 Mo » | Bash | PowerShell |
|---|---|---|
| Ce qui circule | Des lignes de texte | Des objets fichier |
| Où est la taille ? | La 5e colonne de `ls -l` | La propriété `Length` |
| Commande | `ls -l \| awk '$5 > 1048576 {print $9}'` | `Get-ChildItem \| Where-Object Length -gt 1MB \| Select-Object Name` |
| Un nom avec une espace | Casse le découpage | Sans effet |

Un objet a deux sortes de membres [S1] :
- des **propriétés** : une valeur, lue avec un point (`$f.Length`) ;
- des **méthodes** : une action, appelée avec des parenthèses (`$f.Name.ToUpper()`).

### Ce que fait le tube
```powershell
Get-ChildItem *.log |                    # 1. sort des objets fichier
  Where-Object Length -gt 1MB |          # 2. garde les gros
  Sort-Object Length -Descending |       # 3. trie
  Select-Object Name, Length -First 5    # 4. garde deux propriétés, cinq fichiers
```
- Les objets passent **un à la fois** [S2]. `Where-Object` commence donc avant que `Get-ChildItem` ait fini.
- `Sort-Object` fait exception : il doit tout recevoir avant de sortir le premier.
- Une liste est **déroulée** : trois fichiers dans le tube font trois passages. Une table de hachage, elle, passe **d'un bloc** ; il faut `.GetEnumerator()` pour la parcourir [S2].
- Une ligne qui finit par `|` continue à la suivante.

### Comment la commande suivante reçoit l'objet
Un paramètre peut accepter le tube de deux façons [S2] :

| Façon | Ce que PowerShell regarde | Exemple |
|---|---|---|
| **Par valeur** | Le **type** de l'objet convient au paramètre | `'a.txt' \| Get-Item` |
| **Par nom de propriété** | L'objet a une propriété **du même nom** que le paramètre | Un CSV à colonne `Path`, envoyé à `Get-Item` |

La page de chaque commande l'indique, paramètre par paramètre. Exemple : `'a.txt' | Get-Content` **échoue**, car `Get-Content` ne reçoit le chemin que par nom de propriété (essayé).

### L'affichage vient en dernier
`Format-Table` et `Format-List` ne produisent plus des fichiers ou des services, mais des **consignes de mise en page**. Après eux, plus rien ne se filtre, ne se trie, ne s'exporte.

| Écrit | Résultat obtenu |
|---|---|
| `… \| Where-Object Ram -gt 10 \| Format-Table` | Le tableau attendu |
| `… \| Format-Table \| Where-Object Ram -gt 10` | **Rien**, sans message |

Règle : `Format-*` [S8] toujours **en dernier**. Pour choisir des colonnes au milieu du tube, c'est `Select-Object`.

### Deux versions de PowerShell
| | Windows PowerShell 5.1 | PowerShell 7 |
|---|---|---|
| Programme | `powershell.exe` | `pwsh.exe` |
| Présence | Livré avec Windows | À installer, à côté de la 5.1 |
| Systèmes | Windows | Windows, Linux, macOS |
| `ForEach-Object -Parallel`, `? :`, `??` | Non | Oui |

`$PSVersionTable.PSVersion` dit où l'on est. Les différences sont décrites par Microsoft [S18] ; celles qui comptent sont signalées dans chaque fiche de ce dossier.

## Aide-mémoire
### Découvrir
| Besoin | Commande |
|---|---|
| Que contient cet objet ? | `Get-Item f.txt \| Get-Member` |
| Seulement les propriétés | `… \| Get-Member -MemberType Property` |
| Toutes les propriétés **avec leurs valeurs** | `… \| Select-Object *`, ou `… \| Format-List *` |
| De quel type est-ce ? | `$x.GetType().Name` |
| Les membres d'une classe, pas d'un objet | `[math] \| Get-Member -Static` |
| Quelles commandes parlent de… | `Get-Command *service*` |
| Par verbe, par nom | `Get-Command -Verb Get -Noun Item*` |
| Des exemples | `Get-Help Copy-Item -Examples` |
| Vrai nom d'un raccourci | `Get-Alias gci` |

`Get-Member` ne montre pas les membres statiques sans `-Static` [S3]. Le tableau affiché **cache** la plupart des propriétés. `Get-Service` en montre trois : il y en a bien plus.

### Les commandes du tube
| Commande | Rôle | Exemple |
|---|---|---|
| `Where-Object` | **Garder** certains objets | `Where-Object Length -gt 1MB` |
| `Select-Object` | Garder certaines **propriétés**, ou les premiers | `Select-Object Name -First 5` |
| `ForEach-Object` | **Faire** quelque chose pour chacun | `ForEach-Object { $_.Name }` |
| `Sort-Object` | Trier | `Sort-Object Length -Descending` |
| `Group-Object` | Regrouper | `Group-Object Extension` |
| `Measure-Object` | Compter, additionner | `Measure-Object Length -Sum` |
| `Tee-Object` | Garder une copie en passant | `Tee-Object -Variable copie` |
| `Out-Null` | Jeter la sortie | `New-Item … \| Out-Null` |

### Forme courte, forme longue
| Forme courte | Forme longue | Quand prendre la longue |
|---|---|---|
| `Where-Object Length -gt 1MB` | `Where-Object { $_.Length -gt 1MB }` | Deux conditions, un calcul, un appel de méthode |
| `ForEach-Object Name` | `ForEach-Object { $_.Name }` | Plus d'une action |

La forme courte n'accepte qu'une condition [S6]. `$_` est **l'objet en cours** ; `$PSItem` est son autre nom [S13].

`ForEach-Object` accepte trois blocs : `-Begin` (une fois, avant), `-Process` (à chaque objet), `-End` (une fois, après) [S5].
```powershell
1..3 | ForEach-Object -Begin { $s = 0 } -Process { $s += $_ } -End { $s }     # 6
```

### `Select-Object` : trois usages à ne pas confondre
| Écrit | Ce qui sort |
|---|---|
| `Select-Object Name` | Un **objet** qui a une seule propriété, `Name` |
| `Select-Object -ExpandProperty Name` | Le **texte** lui-même |
| `Select-Object -First 5`, `-Last 5`, `-Skip 1` | Les objets entiers, moins nombreux |

Avec `-First`, PowerShell **arrête** la commande d'avant dès que le compte y est [S7] : c'est rapide, même sur un gros dossier.

### Ajouter une colonne calculée
```powershell
Get-ChildItem -File | Select-Object Name, @{ n = 'Mo'; e = { [math]::Round($_.Length / 1MB, 1) } }
```
`n` est le nom, `e` l'expression. `Format-Table` accepte en plus l'alignement et la largeur [S14].

### Les opérateurs de comparaison
| Opérateur | Sens | Opérateur | Sens |
|---|---|---|---|
| `-eq`, `-ne` | Égal, différent | `-like`, `-notlike` | Joker : `*`, `?` |
| `-gt`, `-ge` | Plus grand, ou égal | `-match`, `-notmatch` | Expression régulière |
| `-lt`, `-le` | Plus petit, ou égal | `-in`, `-contains` | Dans la liste, la liste contient |
| `-and`, `-or`, `-not` | Et, ou, non | `-is` | Est de ce type |

- `<`, `>` et `==` ne comparent **pas** : `>` écrit dans un fichier [S17].
- La casse est **ignorée**. Pour la respecter : `-ceq`, `-clike`, `-cmatch` [S9].
- `-in` et `-contains` disent la même chose, dans l'autre sens : `2 -in 1,2,3` et `1,2,3 -contains 2`.

### Guillemets et apostrophes
| Écrit | Résultat | Pourquoi |
|---|---|---|
| `'Bonjour $nom'` | `Bonjour $nom` | Apostrophes : rien n'est remplacé |
| `"Bonjour $nom"` | `Bonjour Marie` | Guillemets : la variable est remplacée |
| `"Taille : $f.Length"` | `Taille : …a.txt.Length` | Seul `$f` est compris |
| `"Taille : $($f.Length)"` | `Taille : 15` | `$( )` fait le calcul d'abord [S10] |
| `"$nom_2"` | *(vide)* | Il cherche la variable `nom_2` |
| `"${nom}_2"` | `Marie_2` | Les accolades bornent le nom |

Le caractère d'échappement est l'**accent grave** `` ` ``, pas la barre inverse : `` `n `` (ligne), `` `t `` (tabulation).

### Mettre en forme avec `-f`
| Écrit | Résultat |
|---|---|
| `'{0} sur {1}' -f 3, 10` | `3 sur 10` |
| `'{0:D3}' -f 7` | `007` |
| `'{0:N2}' -f 1234.5` | `1 234,50` en français, `1,234.50` en anglais |
| `'{0:X}' -f 255` | `FF` |
| `'{0,-10}\|{1,5}' -f 'nom', 12` | `nom       \|   12` : colonnes alignées |

### Un, plusieurs, rien
| Cas | Ce que rend la commande | `.Count` |
|---|---|---|
| Plusieurs résultats | Une liste | Leur nombre |
| Un seul | **L'objet seul**, pas une liste d'un élément | 1, sauf exception ci-dessous |
| Aucun | `$null` | 0 |

En 5.1, `.Count` sur **un seul** objet fabriqué avec `[pscustomobject]` ne rend **rien** ; en 7.4, il rend 1 (essayé). D'où l'habitude à prendre :
```powershell
$r = @(Get-ChildItem *.log)      # @( ) force une liste, même vide
$r.Count                         # toujours un nombre
```

### Vrai ou faux
| Valeur | Dans un `if` |
|---|---|
| `0`, `''`, `$null`, `@()` | Faux |
| `'0'`, `'False'` | **Vrai** : ce sont des textes non vides |
| Un objet | Vrai |

Pour tester l'absence, écrire `$null -eq $x`, **`$null` à gauche**. À droite d'une liste, `-eq` ne répond pas par oui ou non : il **filtre** la liste.

## Cas d'usage commentés
### Construire une commande, étape par étape
« Quels sont les cinq processus les plus gourmands en mémoire ? »
```powershell
Get-Process | Get-Member -Name *64                   # 1. comment s'appelle la mémoire ? WorkingSet64
Get-Process | Sort-Object WorkingSet64 -Descending   # 2. trier
Get-Process | Sort-Object WorkingSet64 -Descending |
  Select-Object -First 5 Name, Id,
    @{ n = 'Mo'; e = { [int]($_.WorkingSet64 / 1MB) } }   # 3. choisir, convertir
```

### Fabriquer ses propres objets
Un script qui écrit du texte ne sert qu'à l'œil. Un script qui sort des objets se trie, se filtre et s'exporte :
```powershell
foreach ($nom in 'srv1', 'srv2') {
    [pscustomobject]@{
        Serveur = $nom
        Joint   = Test-Connection $nom -Count 1 -Quiet
    }
}
```
`[pscustomobject]` garde l'**ordre** des propriétés. Une table `@{ }` seule ne le garantit pas : ajouter `[ordered]`.

### Appeler un programme classique
```powershell
$lignes = ipconfig /all                    # un programme rend du texte, une ligne par élément
$lignes | Select-String 'IPv4'
& 'C:\Program Files\Outil\outil.exe' -v    # & : lancer un chemin écrit entre guillemets
$LASTEXITCODE                              # le code de sortie du programme
```
Sans le `&`, PowerShell affiche le chemin au lieu de le lancer [S11]. La façon dont PowerShell lit les arguments est décrite dans [S12], et `$LASTEXITCODE` dans [S15].

**Attention aux données binaires** : avant PowerShell 7.4, un tube entre deux programmes **abîme** les données qui ne sont pas du texte [S2]. Écrire dans un fichier avec l'option du programme (`-o`), pas avec `>`.

### Aller plus vite, avec PowerShell 7
```powershell
1..20 | ForEach-Object -Parallel { Test-Connection "10.10.0.$_" -Count 1 -Quiet } -ThrottleLimit 10
```
Par défaut, 5 tâches à la fois. Une variable du script se lit avec `$using:variable` [S5]. Pour un petit travail, c'est plus **lent** qu'une boucle ordinaire (avis) : réserver aux attentes, réseau surtout.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Plus rien après `Format-Table` | Ce ne sont plus les mêmes objets | `Format-*` en dernier |
| `@{Name=a.txt}` à la place de `a.txt` | `Select-Object Name` rend un objet | `-ExpandProperty Name` |
| `'10' -gt '9'` est faux | Comparaison de **textes** | Le nombre à gauche : `10 -gt '9'`, ou `[int]` |
| `[int]2.5` donne 2 | Arrondi au nombre **pair** le plus proche | `[math]::Floor()`, ou `[math]::Round(2.5, [MidpointRounding]::AwayFromZero)` |
| `"$a.Count"` affiche la liste puis `.Count` | Une variable seule est remplacée | `"$($a.Count)"` |
| Une propriété mal écrite ne donne pas d'erreur | PowerShell rend `$null` | `Get-Member` pour le vrai nom |
| La condition est vraie avec `'False'` | Texte non vide | Comparer : `-eq 'True'` |
| `if ($x = 5)` toujours vrai | `=` affecte | `-eq` |
| Un raccourci (`ls`, `cp`) absent sous Linux | Retirés pour laisser les vraies commandes | Nom complet dans tout script |
| `? :` ou `??` refusés | Windows PowerShell 5.1 | `if`, ou PowerShell 7 |

## Risques et attaques
- **Outil présent partout** : les intrus se servent de PowerShell pour explorer un système, exécuter du code, télécharger un programme et le lancer sans l'écrire sur le disque [S20]. Voir [[Securite_de_PowerShell]].
- **`Invoke-Expression`** : cette commande exécute un **texte**. Si une partie vient d'un utilisateur, d'un fichier ou du réseau, elle devient une commande. Microsoft demande de vérifier avant d'exécuter, et de préférer des choix fixés d'avance [S19]. Pour lancer un programme dont le nom est dans une variable, `&` suffit.
- **`irm https://… | iex`** : exécuter un script venu d'Internet sans l'avoir lu. Le télécharger, le lire, puis le lancer.
- **Raccourcis trompeurs** : un alias peut pointer vers autre chose que prévu [S16]. `Get-Command nom -All` montre tout ce qui répond à ce nom [S4].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier toute commande venue d'une saisie avant `Invoke-Expression`, et préférer des choix fixés d'avance | Essentiel | Recommandation | [S19] |
| Aucun `Invoke-Expression` dans les scripts d'administration | Essentiel | Avis | — |
| Noms complets, sans raccourci, dans les scripts | Essentiel | Avis | — |
| Scripts qui rendent des objets, mise en forme laissée à l'appelant | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : l'exercice ne lit et n'écrit aucun fichier.

But : voir ce qui passe dans le tube, et les trois pièges de cette fiche.
```powershell
# objets.ps1 : suivre des objets dans le tube
$parc = @(
    [pscustomobject]@{ Nom = 'srv1'; Role = 'web'; Ram = 8;  Actif = $true  }
    [pscustomobject]@{ Nom = 'srv2'; Role = 'bdd'; Ram = 32; Actif = $true  }
    [pscustomobject]@{ Nom = 'srv3'; Role = 'web'; Ram = 16; Actif = $false }
)
"== les propriétés d'un objet"
($parc | Get-Member -MemberType NoteProperty).Name -join ', '
"== filtrer, puis choisir"
$parc | Where-Object Actif | Select-Object -ExpandProperty Nom
"== une propriété calculée"
$parc | ForEach-Object { '{0} : {1} Mo' -f $_.Nom, ($_.Ram * 1024) }
"== le piège de Format-Table"
"avant : " + @($parc | Where-Object Ram -gt 10).Count
"après : " + @($parc | Format-Table | Where-Object Ram -gt 10).Count
"== le piège du texte"
"'10' -gt '9' donne " + ('10' -gt '9')
"10 -gt '9' donne "   + (10 -gt '9')
"== un, zéro ou plusieurs"
foreach ($role in 'web', 'bdd', 'mail') {
    $r = @($parc | Where-Object Role -eq $role)
    "$role : $($r.Count)"
}
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 et PowerShell 7.4.2 : même résultat)
```text
== les propriétés d'un objet
Actif, Nom, Ram, Role
== filtrer, puis choisir
srv1
srv2
== une propriété calculée
srv1 : 8192 Mo
srv2 : 32768 Mo
srv3 : 16384 Mo
== le piège de Format-Table
avant : 2
après : 0
== le piège du texte
'10' -gt '9' donne False
10 -gt '9' donne True
== un, zéro ou plusieurs
web : 2
bdd : 1
mail : 0
```

**Questions**
1. Pourquoi « après : 0 » ?
2. Pourquoi `@( … )` autour de la commande, dans la boucle finale ?
3. Que se passe-t-il si l'on enlève `-ExpandProperty` ?

*Réponses :*
1. `Format-Table` a remplacé les serveurs par des consignes d'affichage. Elles n'ont pas de propriété `Ram` : aucune ne passe le filtre.
2. Pour que `.Count` rende toujours un nombre, même avec un seul résultat sous PowerShell 5.1.
3. On obtient des objets à une propriété `Nom`, affichés avec un titre de colonne, au lieu de simples textes.

## Fiches liées
- [[PowerShell_fichiers_et_dossiers]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[PowerShell_CSV_JSON_XML]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[Bases_de_PowerShell]]
- [[Guide_PowerShell]]
- [[Securite_de_PowerShell]]
- [[Bash_et_Zsh_les_bases]]
- [[Catalogue_Systeme_et_processus]]
- [[PowerShell_variables_boucles_fonctions]]
- [[PowerShell_erreurs_et_debogage]]

## Sources
- [S1] *about_Objects*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_objects
- [S2] *about_Pipelines*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines
- [S3] *Get-Member*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-member
- [S4] *Get-Command*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/get-command
- [S5] *ForEach-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/foreach-object
- [S6] *Where-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object
- [S7] *Select-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-object
- [S8] *Format-Table*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/format-table
- [S9] *about_Comparison_Operators*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators
- [S10] *about_Quoting_Rules*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_quoting_rules
- [S11] *about_Operators*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_operators
- [S12] *about_Parsing*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_parsing
- [S13] *about_PSItem*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_psitem
- [S14] *about_Calculated_Properties*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_calculated_properties
- [S15] *about_Automatic_Variables*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_automatic_variables
- [S16] *about_Aliases*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_aliases
- [S17] *about_Redirection*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_redirection
- [S18] *Differences between Windows PowerShell 5.1 and PowerShell 7.x*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell
- [S19] *Invoke-Expression*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/invoke-expression
- [S20] *Command and Scripting Interpreter - PowerShell (T1059.001)*, MITRE ATT&CK, version 1.6, 2026-12-29 — https://attack.mitre.org/techniques/T1059/001/
