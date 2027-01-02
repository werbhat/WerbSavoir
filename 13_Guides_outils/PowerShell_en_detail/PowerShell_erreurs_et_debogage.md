---
id: SAV-13-079
titre: "PowerShell - erreurs et débogage"
domaine: 13_Guides_outils
sous_domaine: PowerShell_en_detail
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "about_Error_Handling"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_error_handling
  - titre: "about_Try_Catch_Finally"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally
  - titre: "about_Throw"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_throw
  - titre: "Write-Error"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/write-error
  - titre: "Get-Error"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-error
  - titre: "about_Preference_Variables"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_preference_variables
  - titre: "Set-StrictMode"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/set-strictmode
  - titre: "Set-PSDebug"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/set-psdebug
  - titre: "about_Debuggers"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_debuggers
  - titre: "PSScriptAnalyzer module"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/utility-modules/psscriptanalyzer/overview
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
# PowerShell : erreurs et débogage

## L'essentiel en 3 lignes
- Par défaut, une erreur s'affiche et le script **continue**. `try`/`catch` n'attrape alors **rien**.
- Écrire `$ErrorActionPreference = 'Stop'` en tête de script : toute erreur devient attrapable.
- Un `catch` vide est pire que pas de `catch` : il **cache** la panne. Toujours noter, corriger ou relancer.

## Fonctionnement
### Trois sortes d'erreurs

**Légende** : ✅ oui · ❌ non

| Sorte | Exemple | Effet par défaut | Attrapée par `catch` ? |
|---|---|---|---|
| **Non bloquante** | `Get-Item absent` | Message, puis la suite | ❌ **Non**, sauf avec `Stop` |
| **Bloquante pour l'instruction** | `1/0`, méthode .NET en échec | L'instruction s'arrête, la suivante s'exécute | ✅ Oui |
| **Bloquante pour le script** | `throw` | Tout s'arrête | ✅ Oui |

Ces trois sortes sont celles de la documentation [S1]. Résultat obtenu :

| Écrit | Affiché |
|---|---|
| `try { Get-Item absent; 'pas attrapé' } catch { 'attrapé' }` | L'erreur, puis `pas attrapé` |
| `try { Get-Item absent -ErrorAction Stop } catch { 'attrapé' }` | `attrapé` |

### Choisir la réaction
| Valeur | Effet | Quand |
|---|---|---|
| `Continue` | Affiche et continue (défaut) [S6] | Au clavier |
| `Stop` | Rend l'erreur attrapable | **Dans tout script** |
| `SilentlyContinue` | Continue sans afficher, mais garde l'erreur dans `$Error` | Absence **attendue** |
| `Ignore` | Continue, sans rien garder | Rarement |

| Portée | Écriture |
|---|---|
| Une commande | `Get-Item f -ErrorAction Stop` |
| Tout le script | `$ErrorActionPreference = 'Stop'` |

Les deux ne sont **pas équivalents** : `-ErrorAction` n'agit que sur les erreurs non bloquantes, la variable agit aussi sur les autres [S1]. Mettre la variable à `SilentlyContinue` peut même faire taire un `throw` [S3] : ne jamais le faire pour un script entier.

### Les programmes externes
`ping.exe`, `robocopy`, `git` ne lèvent pas d'erreur PowerShell : ils rendent un **code**.
```powershell
git pull
if ($LASTEXITCODE -ne 0) { throw "git a échoué, code $LASTEXITCODE" }
```
- `$ErrorActionPreference = 'Stop'` n'y change rien par défaut.
- Depuis la version 7.4, `$PSNativeCommandUseErrorActionPreference = $true` transforme un code non nul en erreur [S1].
- `robocopy` rend 1 quand il a **réussi** à copier : un code non nul n'est pas toujours un échec.

## Aide-mémoire
### `try`, `catch`, `finally`
```powershell
try {
    $c = Get-Content -LiteralPath $f -ErrorAction Stop
}
catch [System.Management.Automation.ItemNotFoundException] {
    "Absent : $($_.TargetObject)"          # une erreur précise
}
catch {
    "Autre erreur : $($_.Exception.Message)"
    throw                                  # relancer, sans rien perdre
}
finally {
    'toujours exécuté'                     # fermer, effacer, déconnecter
}
```
Le premier `catch` qui convient est pris [S2] : mettre les plus précis d'abord.

Pour trouver le nom du type à écrire entre crochets :
```powershell
$Error[0].Exception.GetType().FullName
```

### Que contient l'erreur ? (`$_` dans le `catch`)
| Propriété | Contenu | Exemple obtenu |
|---|---|---|
| `.Exception.Message` | Le texte | `pas de réponse` |
| `.Exception.GetType().Name` | Le type | `ItemNotFoundException` |
| `.Exception.InnerException` | La cause d'origine | `DivideByZeroException` |
| `.TargetObject` | Ce qui posait problème | Le chemin |
| `.InvocationInfo.ScriptLineNumber` | La ligne du script | |
| `.ScriptStackTrace` | Le chemin des appels | |
| `.CategoryInfo.Category` | La famille | `ObjectNotFound` |

Le **message** est traduit selon la langue du poste. Ne jamais tester son texte : tester le **type**.

### Les variables de l'erreur
| Variable | Contenu |
|---|---|
| `$?` | La **dernière** commande a-t-elle réussi ? |
| `$Error` | Les erreurs de la session, la plus récente en `[0]` ; 256 gardées par défaut [S1] |
| `$LASTEXITCODE` | Le code du dernier **programme** externe |
| `-ErrorVariable e` | Range les erreurs de cette commande dans `$e`, sans `$` à l'appel |

`Get-Error`, sous PowerShell 7, affiche tous les détails de la dernière erreur [S5].

### Signaler une erreur soi-même
| Écriture | Effet | Quand |
|---|---|---|
| `throw 'raison'` | Arrête tout | Impossible de continuer |
| `throw [TimeoutException]'trop long'` | Idem, avec un **type** à attraper | L'appelant doit distinguer |
| `Write-Error 'raison'` | Signale et **continue** [S4] | Un élément raté parmi d'autres |
| `Write-Warning 'attention'` | Message, pas une erreur | Situation anormale mais acceptée |
| `exit 1` | Fin du script, avec un code | Tâche planifiée, supervision |

### Suivre ce que fait un script
| Besoin | Moyen |
|---|---|
| Détails à la demande | `Write-Verbose '…'` dans le script, `-Verbose` à l'appel |
| Tout garder dans un fichier | `Start-Transcript t.log` … `Stop-Transcript` |
| Voir chaque ligne exécutée | `Set-PSDebug -Trace 1`, puis `Set-PSDebug -Off` [S8] |
| Durée | `Measure-Command { … }` |
| Refuser les variables inconnues | `Set-StrictMode -Version 3.0` |
| Relire le code avant de l'exécuter | `Invoke-ScriptAnalyzer f.ps1` ° (module PSScriptAnalyzer) |

*° : commande donnée d'après la documentation, non exécutée.*

**PSScriptAnalyzer** contrôle un script sans le lancer et signale les défauts connus [S10].

### `Set-StrictMode`
| Erreur de frappe | Sans | Avec la version 3.0 |
|---|---|---|
| Variable inconnue | `$null` | Erreur |
| Propriété inconnue | `$null` | Erreur |
| Indice hors de la liste | `$null` | Erreur |

Donner un **numéro** plutôt que `Latest` : le sens de `Latest` peut changer avec une nouvelle version de PowerShell [S7].

### Le débogueur
| Besoin | Commande ° |
|---|---|
| S'arrêter à la ligne 12 | `Set-PSBreakpoint -Script f.ps1 -Line 12` |
| S'arrêter quand `$total` change | `Set-PSBreakpoint -Script f.ps1 -Variable total` |
| S'arrêter à l'appel d'une fonction | `Set-PSBreakpoint -Command Get-Total` |
| Tout retirer | `Get-PSBreakpoint \| Remove-PSBreakpoint` |

| Une fois arrêté [S9] | Touche |
|---|---|
| Instruction suivante, en **entrant** dans les fonctions | `s` |
| Instruction suivante, sans y entrer | `v` |
| Continuer | `c` |
| Où suis-je, qui m'a appelé ? | `l`, `k` |
| Arrêter | `q` |
| Lire une variable | Taper son nom |

L'ancien éditeur PowerShell ISE ne prend en charge que Windows PowerShell. Pour la version 7, Microsoft renvoie vers Visual Studio Code [S9].

## Cas d'usage commentés
### Traiter une liste sans s'arrêter au premier échec
```powershell
$bilan = foreach ($nom in $serveurs) {
    try {
        $d = Get-CimInstance Win32_OperatingSystem -ComputerName $nom -ErrorAction Stop
        [pscustomobject]@{ Nom = $nom; Etat = 'ok';     Detail = $d.Caption }
    }
    catch {
        [pscustomobject]@{ Nom = $nom; Etat = 'ERREUR'; Detail = $_.Exception.Message }
    }
}
$bilan | Export-Csv bilan.csv -Delimiter ';' -NoTypeInformation -Encoding utf8
```
Le `try` est **dans** la boucle : un serveur en panne n'empêche pas les autres. Le bilan garde les échecs, avec leur raison.

### Réessayer une action fragile
```powershell
for ($i = 1; $true; $i++) {
    try   { $r = Invoke-RestMethod $url -TimeoutSec 10; break }
    catch {
        if ($i -ge 4) { throw }
        Start-Sleep -Seconds ([math]::Pow(2, $i))      # 2, 4, puis 8 secondes
    }
}
```
Ne réessayer que ce qui peut s'arranger : une coupure, oui ; un « accès refusé », **non**. Répéter un mauvais mot de passe verrouille le compte.

### Un script lancé par une tâche planifiée
```powershell
$ErrorActionPreference = 'Stop'
$journal = "D:\Journaux\sauvegarde-$(Get-Date -Format yyyy-MM-dd).log"
Start-Transcript -Path $journal -Append | Out-Null
$code = 0
try     { & "$PSScriptRoot\sauvegarde.ps1" }
catch   { Write-Warning $_.Exception.Message; $_.ScriptStackTrace; $code = 1 }
finally { Stop-Transcript | Out-Null }
exit $code
```
Personne ne regarde l'écran d'une tâche planifiée. Sans code de sortie, elle est affichée comme **réussie**, même en échec. `$PSScriptRoot` est le dossier du script : la tâche ne démarre pas forcément dedans.

### Démarche devant une panne
1. **Lire** le message en entier : il donne la ligne et le caractère.
2. **Reproduire** avec le plus petit exemple possible.
3. **Regarder** les objets : `$x | Get-Member`, `$x.GetType()`, `@($x).Count`.
4. **Couper** le tube : exécuter la première commande, puis les deux premières.
5. **Comparer** les versions : `$PSVersionTable`.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Le `catch` n'est jamais exécuté | Erreur non bloquante | `-ErrorAction Stop` |
| Un programme échoue, le script continue | Pas d'erreur PowerShell | Tester `$LASTEXITCODE` |
| `$LASTEXITCODE` étonnant | Il date d'un **autre** programme | Le lire juste après l'appel |
| `$?` vaut toujours `True` | Une autre commande est passée entre-temps | Le lire tout de suite |
| Test du message qui échoue sur un autre poste | Message traduit | Tester le type |
| Une longue erreur rouge, cause invisible | L'exception en enveloppe une autre | `.Exception.InnerException` |
| La panne disparaît sans explication | `catch { }` vide | Noter ou relancer |
| Tâche planifiée « réussie » mais rien n'est fait | Pas de `exit 1` | Voir plus haut |

## Risques et attaques
- **Erreur cachée** : une sauvegarde qui échoue en silence n'est découverte que le jour de la restauration. Un script doit dire ce qu'il **n'a pas** fait.
- **Secret dans un journal** : `Start-Transcript` enregistre ce qui s'affiche, mots de passe compris. Un message d'erreur peut contenir une adresse avec son jeton. Protéger le dossier des journaux : les intrus y cherchent des secrets [S12].
- **Échec ouvert** : si un contrôle de sécurité échoue et que le script continue, le contrôle n'a pas eu lieu. En cas de doute, **s'arrêter**.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et conserver les journaux des composants importants (mesure 36) | Essentiel | Recommandation | [S11] |
| `$ErrorActionPreference = 'Stop'` et `Set-StrictMode` en tête de script | Essentiel | Avis | — |
| Aucun `catch` vide | Essentiel | Avis | — |
| Code de sortie et journal pour tout script planifié | Essentiel | Avis | — |
| Contrôle par PSScriptAnalyzer avant diffusion | Renforcé | Avis | [S10] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** essais faits avec Windows PowerShell 5.1 et PowerShell 7.4.2 sous Linux. **À VÉRIFIER** : le débogueur et PSScriptAnalyzer, non essayés.

## Exercice pratique en lab isolé
> Lab isolé uniquement : les serveurs et leurs pannes sont simulés.

But : relever trois serveurs dont un lent et un interdit, sans rien cacher.
```powershell
# releve.ps1 : traiter une liste sans s'arrêter, sans rien cacher
Set-StrictMode -Version 3.0
$ErrorActionPreference = 'Stop'

$essais = @{}
function Read-Serveur([string]$Nom) {          # simule un relevé réseau
    $essais[$Nom] = 1 + $essais[$Nom]
    switch ($Nom) {
        'srv2' { if ($essais[$Nom] -lt 3) { throw [TimeoutException]'pas de réponse' } }
        'srv3' { throw [UnauthorizedAccessException]'accès refusé' }
    }
    "relevé de $Nom"
}

function Invoke-AvecReprise([scriptblock]$Action, [int]$Maximum = 3) {
    for ($i = 1; $true; $i++) {
        try { return & $Action }
        catch [TimeoutException] {
            if ($i -ge $Maximum) { throw }
            Write-Warning "essai $i : $($_.Exception.Message)"
        }
    }
}

$bilan = foreach ($nom in 'srv1', 'srv2', 'srv3') {
    try {
        $r = Invoke-AvecReprise { Read-Serveur $nom }
        [pscustomobject]@{ Nom = $nom; Etat = 'ok'; Detail = $r }
    }
    catch {
        [pscustomobject]@{ Nom = $nom; Etat = 'ERREUR'; Detail = $_.Exception.Message }
    }
}
$bilan | ForEach-Object { '{0} {1,-6} {2}' -f $_.Nom, $_.Etat, $_.Detail }

$rates = @($bilan | Where-Object Etat -eq 'ERREUR')
"$($bilan.Count) examinés, $($rates.Count) en erreur"
$code = if ($rates.Count) { 1 } else { 0 }
"code de sortie prévu : $code"                 # dans un vrai script : exit $code
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 et PowerShell 7.4.2 : même résultat, les deux premières lignes étant des avertissements)
```text
essai 1 : pas de réponse
essai 2 : pas de réponse
srv1 ok     relevé de srv1
srv2 ok     relevé de srv2
srv3 ERREUR accès refusé
3 examinés, 1 en erreur
code de sortie prévu : 1
```

**Questions**
1. Pourquoi `srv2` réussit-il, et pas `srv3` ?
2. Pourquoi les avertissements s'affichent-ils avant la première ligne du bilan ?
3. Que se passerait-il avec un seul `try` placé **autour** de la boucle ?

*Réponses :*
1. `srv2` donne une absence de réponse, que la fonction réessaie jusqu'à trois fois. `srv3` donne un « accès refusé » : ce type n'est pas attrapé par la reprise, et il arrive directement dans le bilan.
2. Le bilan est rangé dans une variable, affichée après la boucle. Les avertissements, eux, s'affichent tout de suite.
3. L'erreur de `srv3` quitterait la boucle. Ici c'est le dernier, mais tout serveur placé après lui serait oublié.

## Fiches liées
- [[PowerShell_variables_boucles_fonctions]]
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[Guide_PowerShell]]
- [[Securite_de_PowerShell]]
- [[Catalogue_Services_taches_journaux]]

## Sources
- [S1] *about_Error_Handling*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_error_handling
- [S2] *about_Try_Catch_Finally*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally
- [S3] *about_Throw*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_throw
- [S4] *Write-Error*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/write-error
- [S5] *Get-Error*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-error
- [S6] *about_Preference_Variables*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_preference_variables
- [S7] *Set-StrictMode*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/set-strictmode
- [S8] *Set-PSDebug*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/set-psdebug
- [S9] *about_Debuggers*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_debuggers
- [S10] *PSScriptAnalyzer module*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/utility-modules/psscriptanalyzer/overview
- [S11] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S12] *Unsecured Credentials - Credentials In Files (T1552.001)*, MITRE ATT&CK, version 1.3, 2026-12-29 — https://attack.mitre.org/techniques/T1552/001/
