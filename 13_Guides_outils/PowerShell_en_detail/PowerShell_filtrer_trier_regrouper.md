---
id: SAV-13-077
titre: "PowerShell - filtrer, trier, regrouper, comparer"
domaine: 13_Guides_outils
sous_domaine: PowerShell_en_detail
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Where-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object
  - titre: "Sort-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/sort-object
  - titre: "Group-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/group-object
  - titre: "Measure-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/measure-object
  - titre: "Select-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-object
  - titre: "Compare-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/compare-object
  - titre: "Format-Table"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/format-table
  - titre: "about_Calculated_Properties"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_calculated_properties
  - titre: "about_Comparison_Operators"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PowerShell : filtrer, trier, regrouper, comparer

## L'essentiel en 3 lignes
- L'ordre utile : **filtrer** (`Where-Object`), **regrouper** ou compter (`Group-Object`, `Measure-Object`), **trier** (`Sort-Object`), **choisir** (`Select-Object`), afficher.
- Filtrer **le plus tôt possible** : `Get-ChildItem -Filter *.log` vaut mieux que tout lire puis trier.
- `Compare-Object` donne les **écarts** entre deux listes : c'est l'outil du contrôle, « ce qui devrait être » contre « ce qui est ».

## Fonctionnement
### Correspondance avec SQL et Bash
| Besoin | PowerShell | SQL | Bash |
|---|---|---|---|
| Garder des lignes | `Where-Object` | `WHERE` | `grep`, `awk` |
| Garder des colonnes | `Select-Object` | `SELECT` | `cut` |
| Trier | `Sort-Object` | `ORDER BY` | `sort` |
| Regrouper | `Group-Object` | `GROUP BY` | `uniq -c` |
| Compter, additionner | `Measure-Object` | `COUNT`, `SUM` | `wc -l`, `awk` |
| Les 5 premiers | `Select-Object -First 5` | `LIMIT 5` | `head -5` |
| Sans doublon | `Sort-Object -Unique` | `DISTINCT` | `sort -u` |
| Écarts entre deux listes | `Compare-Object` | `EXCEPT` | `diff`, `comm` |

### Filtrer tôt
| Écriture | Ce qui se passe |
|---|---|
| `Get-ChildItem -Filter *.log -Recurse` | Le système ne rend que les fichiers voulus |
| `Get-ChildItem -Recurse \| Where-Object Name -like '*.log'` | PowerShell fabrique un objet pour **chaque** fichier, puis en jette |

La même règle vaut pour les journaux (`Get-WinEvent -FilterHashtable`) et pour Active Directory (`Get-ADUser -Filter`) : dans ce dernier cas, le tri se fait sur le serveur. Voir [[Journaux_d_evenements_Windows]].

### Texte ou nombre : ce qui décide du tri
`Sort-Object` trie d'après le **type** de la valeur :

| Entrée | Résultat obtenu |
|---|---|
| `3,10,2 \| Sort-Object` | 2, 3, 10 |
| `'3','10','2' \| Sort-Object` | 10, 2, 3 |
| `'3','10','2' \| Sort-Object { [int]$_ }` | 2, 3, 10 |

Tout ce qui vient d'un CSV est du texte : voir [[PowerShell_CSV_JSON_XML]].

## Aide-mémoire
### `Where-Object`
| Besoin | Écriture |
|---|---|
| Une condition | `Where-Object Length -gt 1MB` |
| Deux conditions | `Where-Object { $_.Length -gt 1MB -and $_.Extension -eq '.log' }` |
| Propriété vraie | `Where-Object Actif` |
| Propriété fausse ou vide | `Where-Object { -not $_.Actif }` |
| Dans une liste | `Where-Object Name -in 'a.txt', 'b.txt'` |
| Pas dans une liste | `Where-Object Name -notin $connus` |
| Par motif | `Where-Object Name -like 'srv*'` |
| Par expression régulière | `Where-Object Name -match '^srv\d+$'` |

La forme courte ne prend **qu'une** condition [S1]. Les opérateurs sont décrits dans [S9].

Une propriété **mal écrite** ne donne aucune erreur : `Where-Object rolle -eq 'web'` rend simplement **rien**. Devant un résultat vide, vérifier le nom avec `Get-Member`.

### La méthode `.Where()`
Pour une liste **déjà en mémoire** :

| Besoin | Écriture |
|---|---|
| Filtrer | `$p.Where({ $_.role -eq 'web' })` |
| S'arrêter au premier | `$p.Where({ $_.role -eq 'web' }, 'First')` |
| **Séparer** en deux listes | `$web, $reste = $p.Where({ $_.role -eq 'web' }, 'Split')` |

### `Sort-Object`
| Besoin | Écriture |
|---|---|
| Croissant | `Sort-Object Length` |
| Décroissant | `Sort-Object Length -Descending` |
| Sur deux propriétés | `Sort-Object role, nom` |
| Sens **différents** | `Sort-Object role, @{ e = { [int]$_.ram }; Descending = $true }` |
| Sur un calcul | `Sort-Object { $_.Name.Length }` |
| Sans doublon | `Sort-Object -Unique` |
| Les 2 plus petits, d'un coup | `Sort-Object -Top 2` (PowerShell 7) |
| Garder l'ordre d'arrivée entre égaux | `-Stable` (PowerShell 7) [S2] |

En 5.1, deux éléments égaux peuvent sortir dans n'importe quel ordre : ajouter une **seconde clé** de tri (`role, nom`).

### Enlever les doublons

**Légende** : ✅ oui · ❌ non

| Écriture | Doublons éloignés ? | Casse | Garde l'ordre ? |
|---|---|---|---|
| `Sort-Object -Unique` | ✅ Oui | Ignorée : `A` et `a` ne font qu'un | ❌ Non, trie |
| `Select-Object -Unique` | ✅ Oui | **Respectée** : `aa` et `Aa` restent deux [S5] | ✅ Oui |
| `Get-Unique` | ❌ Non : seulement s'ils se **suivent** | Respectée | ✅ Oui |

`Select-Object -Unique -CaseInsensitive` existe depuis la version 7.4 [S5].

### `Group-Object`
| Besoin | Écriture |
|---|---|
| Compter par valeur | `Group-Object Extension -NoElement` |
| Les plus fréquents d'abord | `… \| Sort-Object Count -Descending` |
| Les éléments d'un groupe | `$_.Group` |
| Ce qui est en double | `Group-Object nom \| Where-Object Count -gt 1` |
| Sur un calcul | `Group-Object { $_.LastWriteTime.ToString('yyyy-MM') }` |
| Sur deux propriétés | `Group-Object role, site` |
| Un **index** par nom | `Group-Object nom -AsHashTable -AsString` |

- Chaque groupe a trois propriétés : `Count`, `Name`, `Group`.
- La documentation annonce une sortie triée par nom [S3]. C'est ce qu'a donné la 7.4 ; la 5.1 a gardé l'**ordre d'arrivée**. Trier soi-même.

### `Measure-Object`
| Besoin | Écriture |
|---|---|
| Compter | `… \| Measure-Object`, puis `.Count` |
| Somme, moyenne, extrêmes | `Measure-Object Length -Sum -Average -Minimum -Maximum` |
| Le nombre seul | `(… \| Measure-Object Length -Sum).Sum` |
| Lignes, mots, caractères | `Get-Content f \| Measure-Object -Line -Word -Character` |
| Écart type | `-StandardDeviation` (PowerShell 6 et suivants) [S4] |

`-Line` **ignore les lignes vides**. Pour les compter aussi : `@(Get-Content f).Count`.

### `Select-Object` pour découper une liste
| Besoin | Écriture | Avec `1..10` |
|---|---|---|
| Les premiers, les derniers | `-First 2`, `-Last 2` | 1, 2 ; 9, 10 |
| Sauter des éléments | `-Skip 3 -First 2` | 4, 5 |
| Par position | `-Index 0, 9` | 1, 10 |

### `Compare-Object`
```powershell
Compare-Object $reference $reel
```

| Signe | Sens |
|---|---|
| `<=` | Seulement dans la **première** liste : il **manque** |
| `=>` | Seulement dans la **seconde** : il est **en trop** |
| `==` | Dans les deux (avec `-IncludeEqual`) |

| Besoin | Écriture |
|---|---|
| Deux fichiers texte | `Compare-Object (Get-Content a) (Get-Content b)` |
| Des objets, sur une propriété | `Compare-Object $a $b -Property nom` |
| Seulement les communs | `-IncludeEqual -ExcludeDifferent` |
| Garder les objets d'origine | `-PassThru` [S6] |

- L'**ordre** des éléments ne compte pas : `1,2` et `2,1` ne donnent aucun écart.
- Aucun écart : **rien** n'est affiché.
- Une valeur **nulle** provoque une erreur : c'est le cas de `Get-Content` sur un fichier vide. Entourer de `@( )`.

### Afficher
| Besoin | Écriture |
|---|---|
| Tableau serré | `Format-Table nom, ram -AutoSize` |
| Une fiche par objet | `Format-List *` |
| Sans couper les longues valeurs | `Format-Table -Wrap` |
| Colonne calculée, alignée | `Format-Table nom, @{ n = 'RAM Go'; e = { $_.ram }; a = 'right' }` |
| Fenêtre avec filtre | `Out-GridView` ° (Windows) |

*° : commande non exécutée.*

La liste des clés possibles est dans [S8] ; `Format-Table` est décrit dans [S7]. Toujours **en dernier** : voir [[PowerShell_pipeline_et_objets]].

## Cas d'usage commentés
### Un tableau de synthèse
```powershell
$parc | Group-Object role | ForEach-Object {
    [pscustomobject]@{
        Role   = $_.Name
        Nombre = $_.Count
        RamGo  = [int]($_.Group | Measure-Object ram -Sum).Sum
    }
} | Sort-Object RamGo -Descending
```
`$_.Group` contient les serveurs du groupe : on peut les mesurer à leur tour. Le `[int]` évite un affichage `24,000` vu en 7.4 quand `ram` vient d'un CSV.

### Repérer ce qui a changé sur un serveur
```powershell
# un jour où tout va bien
Get-Service | Select-Object Name, StartType | Export-Clixml services-reference.xml

# plus tard
$avant = Import-Clixml services-reference.xml
$apres = Get-Service | Select-Object Name, StartType
Compare-Object $avant $apres -Property Name, StartType | Sort-Object Name
```
Un service **modifié** donne deux lignes : l'ancienne avec `<=`, la nouvelle avec `=>`. La même méthode sert pour les comptes locaux, les tâches planifiées, les logiciels.

Garder la référence **hors** du serveur : un intrus la modifierait aussi.

### Croiser deux fichiers sans boucle lente
```powershell
$index = $inventaire | Group-Object nom -AsHashTable -AsString
foreach ($s in $releve) {
    $fiche = $index[$s.nom]              # réponse immédiate
    if (-not $fiche) { "$($s.nom) : inconnu" }
}
```
Un `Where-Object` dans la boucle relirait tout l'inventaire à chaque tour : 1 000 × 1 000 lectures.

### Rendre un script rapide
| Lent | Rapide | Pourquoi |
|---|---|---|
| `$l = @(); foreach (…) { $l += $x }` | `$l = foreach (…) { $x }` | `+=` **recopie** toute la liste à chaque ajout |
| `… \| Where-Object { … }` sur une grosse liste en mémoire | `$liste.Where({ … })`, ou `foreach` et `if` | Le tube coûte à chaque passage |
| Filtrer après | Filtrer à la source | Moins d'objets fabriqués |

Mesuré avec 8 000 éléments : la première écriture a été **plus de dix fois** plus lente, en 5.1 comme en 7.4. Pour mesurer soi-même : `Measure-Command { … }`. Sur quelques centaines d'objets, la différence ne se voit pas : préférer l'écriture la plus lisible.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Rien, sans erreur | Nom de propriété mal écrit | `Get-Member` |
| 10 avant 2 | Tri de textes | `{ [int]$_ }` |
| Filtre `-gt 10` qui garde 8 | Comparaison de textes | `[int]$_.ram -gt 10` |
| `.Count` vide en 5.1 | Un seul objet | `@( … ).Count` |
| Doublons restants | `Get-Unique` sans tri, ou casse différente | `Sort-Object -Unique` |
| `Compare-Object` : tout est égal, à tort | Objets sans `-Property` : il compare leur forme texte | `-Property nom` |
| `Compare-Object` : argument nul | Un des deux côtés n'a rien rendu | `@( … )` des deux côtés |
| Deux tris de suite, le premier perdu | Le second refait tout | Un seul `Sort-Object role, nom` |
| Total de lignes trop petit | `-Line` ignore les vides | `@(Get-Content f).Count` |

## Risques et attaques
- **Contrôle qui se tait** : un filtre faux et un résultat vide se ressemblent. Un script de surveillance doit aussi dire **combien** d'éléments il a examinés.
- **Référence faussée** : si la liste de référence a été faite après l'intrusion, la comparaison ne montrera rien.
- **Comparer le nom seul** : un service au bon nom mais au programme changé passe inaperçu. Comparer aussi le chemin, ou l'empreinte.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Inventaire à jour des comptes privilégiés (mesure 5) | Essentiel | Recommandation | [S10] |
| Comparaison régulière à une référence gardée hors du serveur | Renforcé | Avis | — |
| Nombre d'éléments examinés écrit dans chaque rapport | Essentiel | Avis | — |
| Empreinte comparée, et pas seulement le nom, pour les programmes sensibles | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** essais faits avec Windows PowerShell 5.1 et PowerShell 7.4.2 sous Linux. **À VÉRIFIER** : `Out-GridView`, et le tri fait par le serveur avec `Get-ADUser -Filter`, non essayés.

## Exercice pratique en lab isolé
> Lab isolé uniquement : les deux listes sont inventées et restent en mémoire.

But : comparer un parc réel à sa liste de référence, et dire ce qui manque, ce qui est en trop, ce qui diffère.
```powershell
# ecarts.ps1 : comparer un parc réel à la liste de référence
$reference = @'
nom;role;ram
srv1;web;8
srv2;bdd;32
srv3;web;16
srv4;mail;16
'@ | ConvertFrom-Csv -Delimiter ';'
$reel = @'
nom;role;ram
srv1;web;8
srv2;bdd;64
srv3;web;16
srv9;web;4
'@ | ConvertFrom-Csv -Delimiter ';'

"== par rôle, du plus gros au plus petit"
$reference | Group-Object role | ForEach-Object {
    [pscustomobject]@{
        Role   = $_.Name
        Nombre = $_.Count
        RamGo  = [int]($_.Group | Measure-Object ram -Sum).Sum
    }
} | Sort-Object @{ e = 'RamGo'; Descending = $true }, Role |
    ForEach-Object { '{0,-5} {1} {2,3} Go' -f $_.Role, $_.Nombre, $_.RamGo }

"== absents et inconnus"
Compare-Object $reference $reel -Property nom | Sort-Object nom | ForEach-Object {
    if ($_.SideIndicator -eq '<=') { "$($_.nom) : manque" } else { "$($_.nom) : inconnu" }
}
"== mêmes noms, valeurs différentes"
$index = $reference | Group-Object nom -AsHashTable -AsString
foreach ($s in $reel | Where-Object { $index.ContainsKey($_.nom) }) {
    $r = $index[$s.nom][0]
    if ($s.ram -ne $r.ram) { "$($s.nom) : $($r.ram) Go prévus, $($s.ram) Go trouvés" }
}
"== le plus gros"
$reel | Sort-Object { [int]$_.ram } -Descending | Select-Object -First 1 -ExpandProperty nom
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 et PowerShell 7.4.2 : même résultat)
```text
== par rôle, du plus gros au plus petit
bdd   1  32 Go
web   2  24 Go
mail  1  16 Go
== absents et inconnus
srv4 : manque
srv9 : inconnu
== mêmes noms, valeurs différentes
srv2 : 32 Go prévus, 64 Go trouvés
== le plus gros
srv2
```

**Questions**
1. Pourquoi `srv2` n'apparaît-il pas dans « absents et inconnus » ?
2. Que fait `$index` ?
3. Que donnerait le dernier tri sans `[int]` ?

*Réponses :*
1. La comparaison ne porte que sur `nom`, et `srv2` est dans les deux listes. Sa différence de mémoire demande un second contrôle.
2. C'est une table rangée par nom : elle donne la fiche d'un serveur sans relire toute la liste.
3. Un tri de textes, décroissant : `8`, `64`, `4`, `16`. La réponse serait `srv1`, à tort.

## Fiches liées
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_fichiers_et_dossiers]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[PowerShell_CSV_JSON_XML]]
- [[Guide_PowerShell]]
- [[Journaux_d_evenements_Windows]]
- [[Revue_des_droits]]
- [[PowerShell_variables_boucles_fonctions]]
- [[PowerShell_erreurs_et_debogage]]

## Sources
- [S1] *Where-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/where-object
- [S2] *Sort-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/sort-object
- [S3] *Group-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/group-object
- [S4] *Measure-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/measure-object
- [S5] *Select-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-object
- [S6] *Compare-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/compare-object
- [S7] *Format-Table*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/format-table
- [S8] *about_Calculated_Properties*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_calculated_properties
- [S9] *about_Comparison_Operators*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators
- [S10] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
