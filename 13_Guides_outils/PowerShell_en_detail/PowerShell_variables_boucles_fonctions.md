---
id: SAV-13-078
titre: "PowerShell - variables, boucles et fonctions"
domaine: 13_Guides_outils
sous_domaine: PowerShell_en_detail
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "about_Variables"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_variables
  - titre: "about_Arrays"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_arrays
  - titre: "about_Hash_Tables"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_hash_tables
  - titre: "about_Switch"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_switch
  - titre: "about_Do"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_do
  - titre: "about_For"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_for
  - titre: "about_Functions"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions
  - titre: "about_Functions_Advanced_Parameters"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters
  - titre: "about_Functions_CmdletBindingAttribute"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_cmdletbindingattribute
  - titre: "about_Return"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_return
  - titre: "about_Scopes"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_scopes
  - titre: "about_Splatting"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_splatting
  - titre: "about_Profiles"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_profiles
  - titre: "about_Requires"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_requires
  - titre: "ForEach-Object"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/foreach-object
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
# PowerShell : variables, boucles et fonctions

## L'essentiel en 3 lignes
- Une variable commence par `$`, une liste s'écrit `@( )`, une table de correspondance `@{ }`.
- `foreach` parcourt une liste ; une **fonction** à paramètres typés et contrôlés évite de recopier du code.
- Une fonction rend **tout ce qu'elle affiche sans le garder**, et pas seulement ce qui suit `return`. C'est la source d'erreur la plus fréquente.

## Fonctionnement
### Les variables et leur type
| Écrit | Effet |
|---|---|
| `$n = 5` | Type choisi d'après la valeur |
| `[int]$n = 5` | Type **imposé** : `$n = '7'` est converti, `$n = 'abc'` est refusé |
| `$a, $b = 1, 2` | Deux affectations |
| `$a, $b = $b, $a` | Échange des deux valeurs |
| `$env:TEMP` | Variable d'**environnement** du système |
| `"${nom}_v2"` | Les accolades bornent le nom |

Une variable jamais remplie vaut `$null`, **sans erreur** [S1] : une faute de frappe passe inaperçue. `Set-StrictMode` corrige cela, voir [[PowerShell_erreurs_et_debogage]].

| Type | Pour | Type | Pour |
|---|---|---|---|
| `[string]` | Texte | `[datetime]` | Date |
| `[int]`, `[long]` | Entier | `[double]`, `[decimal]` | Nombre à virgule, montant exact |
| `[bool]` | Vrai ou faux | `[string[]]` | Liste de textes |

### La portée : où une variable existe
Une fonction **lit** les variables du script, mais ce qu'elle **change** reste chez elle [S11].

| Situation | Résultat obtenu |
|---|---|
| `$x = 1; function f { $x = 3 }; f; $x` | `1` : seule une copie a changé |
| `function f { $script:x = 3 }` | La variable du script change |
| `$global:x` | Vaut pour toute la session : à éviter |

La bonne façon : la fonction **rend** une valeur, et l'appelant la range. `$x = f`.

### Ce qu'une fonction rend
En PowerShell, toute valeur qui n'est ni rangée ni jetée **sort** de la fonction. `return` ne fait que sortir une valeur de plus, puis quitter [S10].
```powershell
function Test-Sortie {
    'debut'                                   # sort
    $l = [System.Collections.ArrayList]@()
    $l.Add('x')                               # Add rend la position : 0 sort aussi
    return 42                                 # sort
}
(Test-Sortie) -join '|'                       # debut|0|42
```
| Pour | Écrire |
|---|---|
| Jeter une sortie | `$null = $l.Add('x')`, ou `… \| Out-Null` |
| Informer à l'écran sans polluer le résultat | `Write-Host 'vu'`, ou mieux `Write-Verbose 'vu'` |

## Aide-mémoire
### Listes
| Besoin | Écriture | Résultat |
|---|---|---|
| Créer | `$t = 1, 2, 3` ou `@(1, 2, 3)` | |
| Liste vide | `$t = @()` | |
| Premier, dernier | `$t[0]`, `$t[-1]` | `1`, `3` |
| Un morceau | `$t[0..1]` | `1`, `2` |
| Une suite | `1..10` | |
| Contient ? | `$t -contains 2` | `True` |
| Au-delà de la fin | `$t[9]` | `$null`, sans erreur |
| Ajouter | `$t += 4` | **Recopie** toute la liste [S2] |

Pour beaucoup d'ajouts, laisser la boucle produire la liste (`$t = foreach …`), ou prendre une vraie liste extensible :
```powershell
$l = [System.Collections.Generic.List[string]]::new()
$l.Add('srv1')
```

### Tables de correspondance
| Besoin | Écriture |
|---|---|
| Créer | `$h = @{ web = 80; ssh = 22 }` |
| Garder l'ordre | `$h = [ordered]@{ web = 80; ssh = 22 }` |
| Lire, écrire | `$h.web`, `$h['web']`, `$h.dns = 53` |
| Clé avec une espace | `$h['mon nom']` |
| Existe ? | `$h.ContainsKey('web')` |
| Enlever | `$h.Remove('web')` |
| Parcourir | `foreach ($e in $h.GetEnumerator()) { "$($e.Key) = $($e.Value)" }` |
| **Compter** des valeurs | `foreach ($x in $liste) { $h[$x]++ }` |

Une clé absente rend `$null`, sans erreur. Sans `[ordered]`, l'ordre n'est pas garanti [S3]. Changer la table **pendant** qu'on parcourt `$h.Keys` provoque une erreur : parcourir une copie, `foreach ($k in @($h.Keys))`.

### Conditions
```powershell
if     ($age -lt 18) { 'mineur' }
elseif ($age -lt 65) { 'adulte' }
else                 { 'senior' }

$etat = if ($libre -lt 20) { 'ALERTE' } else { 'ok' }      # un if peut donner une valeur
```

### `switch`
```powershell
switch -Wildcard ($nom) {
    'srv-web*' { 'serveur web'; break }
    'srv-*'    { 'autre serveur'; break }
    default    { 'inconnu' }
}
```
| Point | Détail |
|---|---|
| **Tous** les cas vrais sont exécutés | Ajouter `break` pour s'arrêter au premier [S4] |
| `-Wildcard`, `-Regex` | Jokers, expressions régulières |
| `{ $_ -gt 10 }` comme cas | Une condition libre |
| Une **liste** en entrée | Chaque élément est traité ; `continue` passe au suivant, `break` arrête **tout** |
| `-File f.log` | Lit un fichier ligne par ligne |

### Boucles
| Boucle | Quand | Exemple |
|---|---|---|
| `foreach` | Une liste en mémoire : **le cas courant** | `foreach ($s in $serveurs) { … }` |
| `ForEach-Object` | Dans le tube [S15] | `Get-Content f \| ForEach-Object { $_ }` |
| `for` | Un compteur, un pas [S6] | `for ($i = 0; $i -lt 6; $i += 2) { $i }` |
| `while` | Tant que ; peut ne jamais tourner | `while ($i -lt 3) { $i++ }` |
| `do … while`, `do … until` | Tourne **au moins une fois** [S5] | `do { … } until ($pret)` |

| Mot | Dans `foreach`, `for`, `while` | Dans `ForEach-Object` |
|---|---|---|
| Passer au suivant | `continue` | `return` |
| Tout arrêter | `break` | Ne pas employer `break` : il peut arrêter le **script** |

### Fonctions : de la plus simple à la plus sûre
```powershell
function Get-Double($n) { $n * 2 }        # simple
Get-Double 4                              # 8 : ni parenthèses, ni virgule
```
**Piège d'appel** : `Add2(1, 2)` ne passe pas deux valeurs, mais **une liste** au premier paramètre. Écrire `Add2 1 2`, ou `Add2 -a 1 -b 2`.

Nommer avec un verbe reconnu, `Verbe-Nom` [S7] : `Get-Verb` les liste. Un raccourci **passe avant** une fonction : une fonction nommée `R` n'est jamais appelée, car `r` est déjà le raccourci de `Invoke-History` (constaté).

### Les paramètres
| Écriture | Effet |
|---|---|
| `[Parameter(Mandatory)]` | Obligatoire |
| `[string]$Nom = 'srv1'` | Valeur par défaut |
| `[switch]$Tout` | Option vraie ou fausse : `-Tout` |
| `[ValidateSet('Ko', 'Mo')]` | Choix fermé, complété par la touche Tab |
| `[ValidateRange(1, 100)]` | Intervalle |
| `[ValidatePattern('^srv\d+$')]` | Expression régulière |
| `[ValidateScript({ Test-Path $_ })]` | Condition libre |
| `[Parameter(ValueFromPipeline)]` | Reçoit l'objet du tube |
| `[Parameter(ValueFromPipelineByPropertyName)]` | Reçoit la propriété **du même nom** |

Une valeur refusée arrête l'appel **avant** la première ligne de la fonction [S8].

### Recevoir le tube : `begin`, `process`, `end`
| Bloc | Exécuté |
|---|---|
| `begin` | Une fois, avant |
| `process` | **À chaque objet** |
| `end` | Une fois, après |

Sans bloc `process`, une fonction ne voit que le **dernier** objet : `1..3 | Get-Mauvais` a rendu `9`, au lieu de `1`, `4`, `9`.

### `[CmdletBinding()]`
Cette ligne, avant `param`, donne gratuitement `-Verbose`, `-ErrorAction` et les autres options communes. Avec `SupportsShouldProcess`, elle ajoute aussi `-WhatIf` et `-Confirm` [S9] :
```powershell
function Remove-Archive {
    [CmdletBinding(SupportsShouldProcess)]
    param([Parameter(Mandatory)][string]$Chemin)

    if ($PSCmdlet.ShouldProcess($Chemin, 'Supprimer')) {
        Remove-Item -LiteralPath $Chemin
    }
}
Remove-Archive C:\Temp\vieux.zip -WhatIf        # dit ce qui serait fait
```

### Ranger des paramètres dans une table
```powershell
$options = @{
    Path    = 'D:\Journaux'
    Filter  = '*.log'
    Recurse = $true
}
Get-ChildItem @options          # @ et non $
```
Plus lisible qu'une ligne de 200 caractères, et facile à compléter selon le cas [S12].

## Cas d'usage commentés
### Le squelette d'un script propre
```powershell
#Requires -Version 5.1

<#
.SYNOPSIS
    Liste les gros fichiers d'un dossier.
.EXAMPLE
    .\gros.ps1 -Dossier D:\Partage -MinMo 500
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateScript({ Test-Path -LiteralPath $_ -PathType Container })]
    [string]$Dossier,

    [ValidateRange(1, 100000)]
    [int]$MinMo = 100
)
Set-StrictMode -Version 3.0
$ErrorActionPreference = 'Stop'

Get-ChildItem -LiteralPath $Dossier -Recurse -File |
    Where-Object Length -ge ($MinMo * 1MB) |
    Sort-Object Length -Descending |
    Select-Object FullName, @{ n = 'Mo'; e = { [int]($_.Length / 1MB) } }
```
- `#Requires` arrête le script s'il manque la bonne version ; `-RunAsAdministrator` exige les droits [S14].
- Le bloc `<# … #>` alimente `Get-Help .\gros.ps1`. La **ligne vide** avant lui est nécessaire : collé à `#Requires`, il n'a pas été reconnu lors de l'essai.
- Le script sort des **objets** : à l'appelant de les afficher ou de les exporter.

### Partager des fonctions
| Moyen | Écriture | Quand |
|---|---|---|
| Charger un fichier | `. .\fonctions.ps1` (point, espace, chemin) | Quelques fonctions |
| Module | Fichier `.psm1`, `Import-Module` | À plusieurs, avec une version |
| Profil | Fichier `$PROFILE` | Confort personnel seulement |

Le profil s'exécute à **chaque** ouverture de PowerShell [S13]. Un script qui en dépend ne marchera pas chez un collègue.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| La fonction rend trop de valeurs | Une sortie non rangée | `$null = …` |
| Le second paramètre est vide | `Add2(1, 2)` | `Add2 1 2` |
| La fonction ne traite que le dernier objet | Pas de bloc `process` | L'ajouter |
| La variable ne change pas | Modifiée dans la fonction | Rendre la valeur |
| Une seule lettre fausse, aucun message | Variable non définie | `Set-StrictMode -Version 3.0` |
| « La collection a été modifiée » | Table changée pendant son parcours | `@($h.Keys)` |
| Une liste d'un élément devient une valeur seule | Déroulée à la sortie | `@( … )` chez l'appelant |
| `switch` fait deux actions | Deux cas vrais | `break` |
| La fonction n'est pas trouvée | Définie **après** son appel, ou fichier lancé sans le point | La placer avant ; `. .\f.ps1` |

## Risques et attaques
- **Secret dans une variable d'un script** : le fichier est lisible par qui lit le dossier, et les intrus cherchent ces fichiers [S17]. Demander avec `Get-Credential`, ou lire dans un coffre : [[Gestion_des_secrets_dans_le_code]].
- **Paramètre non contrôlé** : un nom comme `..\..\Windows` ou `*` passé à une suppression. `ValidatePattern` et `ValidateSet` arrêtent l'appel avant.
- **Profil modifié** : ce fichier s'exécute tout seul. Un intrus peut y ajouter une ligne pour revenir. Le surveiller.
- **Fonction qui remplace une commande** : une fonction peut porter le nom d'une commande connue. `Get-Command nom -All` le montre.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun mot de passe écrit dans un script (mesure 11) | Essentiel | Recommandation | [S16] |
| Paramètres typés et contrôlés dans tout script partagé | Essentiel | Avis | — |
| `SupportsShouldProcess` pour toute fonction qui supprime ou modifie | Renforcé | Avis | — |
| `#Requires` en tête des scripts d'administration | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : les données sont inventées et restent en mémoire.

But : écrire une fonction qui reçoit le tube, et rencontrer les deux grands pièges.
```powershell
# fonctions.ps1 : une fonction propre, étape par étape
function Get-EtatDisque {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, ValueFromPipelineByPropertyName)]
        [string]$Nom,

        [Parameter(Mandatory, ValueFromPipelineByPropertyName)]
        [ValidateRange(1, 100000)]
        [int]$TailleGo,

        [Parameter(Mandatory, ValueFromPipelineByPropertyName)]
        [int]$LibreGo,

        [ValidateRange(1, 99)]
        [int]$Seuil = 20
    )
    begin   { $n = 0 }
    process {
        $n++
        $pct = [int](100 * $LibreGo / $TailleGo)
        [pscustomobject]@{
            Nom   = $Nom
            Libre = $pct
            Etat  = if ($pct -lt $Seuil) { 'ALERTE' } else { 'ok' }
        }
    }
    end { Write-Verbose "$n disque(s) examiné(s)" }
}

$disques = @'
Nom,TailleGo,LibreGo
srv1,500,300
srv2,1000,90
srv3,200,50
'@ | ConvertFrom-Csv

"== seuil par défaut"
$disques | Get-EtatDisque | ForEach-Object { '{0} {1,3} % {2}' -f $_.Nom, $_.Libre, $_.Etat }
"== autre seuil, paramètres rangés dans une table"
$options = @{ Seuil = 30 }
($disques | Get-EtatDisque @options | Where-Object Etat -eq 'ALERTE').Nom -join ', '
"== une valeur refusée"
try { Get-EtatDisque -Nom x -TailleGo 0 -LibreGo 0 } catch { 'refusé : ' + $_.Exception.GetType().Name }

"== le piège de la sortie en trop"
function Get-Total {
    $liste = [System.Collections.ArrayList]@()
    $liste.Add('a')               # Add affiche la position : 0
    return $liste.Count
}
"on attend 1, on reçoit : " + ((Get-Total) -join ' et ')

"== la portée"
$compteur = 1
function Add-Un { $compteur++; "dedans : $compteur" }
Add-Un
"dehors : $compteur"
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 et PowerShell 7.4.2 : même résultat)
```text
== seuil par défaut
srv1  60 % ok
srv2   9 % ALERTE
srv3  25 % ok
== autre seuil, paramètres rangés dans une table
srv2, srv3
== une valeur refusée
refusé : ParameterBindingValidationException
== le piège de la sortie en trop
on attend 1, on reçoit : 0 et 1
== la portée
dedans : 2
dehors : 1
```

**Questions**
1. Comment les valeurs du CSV, qui sont du texte, deviennent-elles des nombres ?
2. D'où vient le `0` de « 0 et 1 » ? Comment l'enlever ?
3. Pourquoi « dehors : 1 » ?

*Réponses :*
1. Les paramètres sont typés `[int]` : PowerShell convertit à l'entrée de la fonction.
2. De `$liste.Add('a')`, qui rend la position. Écrire `$null = $liste.Add('a')`.
3. `Add-Un` a changé sa propre copie de `$compteur`. Celle du script n'a pas bougé.

## Fiches liées
- [[PowerShell_erreurs_et_debogage]]
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[Guide_PowerShell]]
- [[Securite_de_PowerShell]]
- [[Gestion_des_secrets_dans_le_code]]
- [[Bash_variables_tests_boucles]]

## Sources
- [S1] *about_Variables*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_variables
- [S2] *about_Arrays*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_arrays
- [S3] *about_Hash_Tables*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_hash_tables
- [S4] *about_Switch*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_switch
- [S5] *about_Do*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_do
- [S6] *about_For*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_for
- [S7] *about_Functions*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions
- [S8] *about_Functions_Advanced_Parameters*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters
- [S9] *about_Functions_CmdletBindingAttribute*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_cmdletbindingattribute
- [S10] *about_Return*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_return
- [S11] *about_Scopes*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_scopes
- [S12] *about_Splatting*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_splatting
- [S13] *about_Profiles*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_profiles
- [S14] *about_Requires*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_requires
- [S15] *ForEach-Object*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/foreach-object
- [S16] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S17] *Unsecured Credentials - Credentials In Files (T1552.001)*, MITRE ATT&CK, version 1.3, 2026-12-29 — https://attack.mitre.org/techniques/T1552/001/
