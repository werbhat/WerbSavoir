---
id: SAV-13-076
titre: "PowerShell - CSV, JSON et XML"
domaine: 13_Guides_outils
sous_domaine: PowerShell_en_detail
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Import-Csv"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/import-csv
  - titre: "Export-Csv"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-csv
  - titre: "ConvertFrom-Json"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertfrom-json
  - titre: "ConvertTo-Json"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertto-json
  - titre: "Import-Clixml"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/import-clixml
  - titre: "Select-Xml"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-xml
  - titre: "about_Calculated_Properties"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_calculated_properties
  - titre: "about_Character_Encoding"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding
  - titre: "CSV Injection"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-29
    url: https://community.owasp.org/attacks/CSV_Injection
  - titre: "Unsecured Credentials - Credentials In Files (T1552.001)"
    organisme: MITRE ATT&CK
    version: "1.3"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1552/001/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PowerShell : CSV, JSON et XML

## L'essentiel en 3 lignes
- `Import-Csv` et `ConvertFrom-Json` rendent des **objets** : on ne découpe jamais ces fichiers à la main.
- Dans un CSV, **tout est du texte**, nombres compris : convertir avec `[int]` avant de comparer ou de trier.
- `ConvertTo-Json` s'arrête à **2 niveaux** et remplace le reste par un nom de type : ajouter `-Depth`.

## Fonctionnement
### Quel format choisir ?

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Format | Pour | Garde les types ? | Niveaux imbriqués ? | Commandes |
|---|---|---|---|---|
| **CSV** | Un tableau, un tableur | ❌ Non : tout devient texte | ❌ Non | `Import-Csv`, `Export-Csv` |
| **JSON** | Une API, une configuration | ⚠️ Nombres, textes, booléens | ✅ Oui | `ConvertFrom-Json`, `ConvertTo-Json` |
| **XML** | Un fichier d'application ou de Windows | ❌ Non | ✅ Oui | `[xml]`, `Select-Xml` |
| **CLIXML** | De PowerShell à PowerShell | ✅ **Oui**, dates comprises | ✅ Oui | `Import-Clixml`, `Export-Clixml` |
| **HTML** | Un rapport à lire | — | — | `ConvertTo-Html` |

### `Import`, `ConvertFrom` : la différence
| Commande | Lit ou écrit |
|---|---|
| `Import-Csv`, `Export-Csv` | Un **fichier** |
| `ConvertFrom-Csv`, `ConvertTo-Csv` | Du **texte** dans le tube |
| `ConvertFrom-Json`, `ConvertTo-Json` | Du texte seulement : ajouter `Get-Content -Raw` ou `Set-Content` |

### Le point-virgule français
Un Excel réglé en français enregistre avec `;`. `Import-Csv` attend `,`. Sans rien préciser, il ne crée qu'**une seule colonne**, nommée `nom;role;ram`, **sans erreur**.

| Écriture | Effet |
|---|---|
| `Import-Csv f.csv -Delimiter ';'` | **À préférer** : le même résultat partout |
| `Import-Csv f.csv -UseCulture` | Le séparateur du poste : change d'un ordinateur à l'autre |

## Aide-mémoire
### CSV
| Besoin | Commande |
|---|---|
| Lire | `$p = Import-Csv parc.csv -Delimiter ';'` |
| Une colonne | `$p.nom` |
| Filtrer | `$p \| Where-Object role -eq 'web'` |
| Filtrer sur un **nombre** | `$p \| Where-Object { [int]$_.ram -gt 10 }` |
| Fichier sans ligne de titre | `Import-Csv f.csv -Header nom, role, ram` |
| Écrire | `… \| Export-Csv s.csv -Delimiter ';' -NoTypeInformation -Encoding utf8` |
| Ajouter à la fin | `… \| Export-Csv s.csv -Append -Delimiter ';' -NoTypeInformation` |
| Voir le texte sans fichier | `… \| ConvertTo-Csv -NoTypeInformation` |
| Ne pas écraser | `Export-Csv s.csv -NoClobber` |

- **`-NoTypeInformation`** : en 5.1, sans lui, la première ligne est `#TYPE System…`, et un tableur la prend pour les titres. Inutile à partir de la version 6 [S2], mais sans danger.
- **`-Encoding utf8`** : en 5.1, sans lui, `é` devient **`?`**, définitivement. Avec lui, la 5.1 ajoute une marque que les tableurs comprennent.
- `-Append` refuse un objet qui n'a pas les mêmes colonnes.

### Ce qui ne va pas dans un CSV
| Donnée | Ce qui est écrit | Remède |
|---|---|---|
| Une liste : `1,2,3` | `System.Object[]` | `@{ n='t'; e={ $_.t -join '\|' } }` |
| Une table `@{ }`, en 5.1 | `IsReadOnly`, `Keys`, `Count`… | `[pscustomobject]@{ }` |
| Le résultat de `Format-Table` | Des codes de mise en page | `Select-Object` [S2] |
| Une date | Le format du poste | `.ToString('yyyy-MM-dd')` |

### JSON
| Besoin | Commande |
|---|---|
| Lire un fichier | `$j = Get-Content s.json -Raw \| ConvertFrom-Json` |
| Une valeur imbriquée | `$j.os.version` |
| Un élément d'une liste | `$j.ports[1]` |
| Changer une valeur | `$j.nom = 'srv2'` |
| **Ajouter** une valeur | `$j \| Add-Member note 'ok'` |
| Les noms des clés | `$j.PSObject.Properties.Name` |
| Écrire | `$j \| ConvertTo-Json -Depth 10 \| Set-Content s.json -Encoding utf8` |
| Sur une seule ligne | `ConvertTo-Json -Compress` |
| Garder une **liste d'un élément** | `ConvertTo-Json @($x)`, sans tube |
| Obtenir une table | `ConvertFrom-Json -AsHashtable` (PowerShell 7) |

`$j.nouvelle = 1` échoue si la clé n'existe pas encore : passer par `Add-Member`.

### Les trois pièges de `ConvertTo-Json`
**1. La profondeur.** La valeur par défaut est **2**, 100 au plus [S4].

| Commande | Résultat obtenu |
|---|---|
| `@{a=@{b=@{c=@{d=1}}}} \| ConvertTo-Json -Compress` | `{"a":{"b":{"c":"System.Collections.Hashtable"}}}` |
| La même, avec `-Depth 5` | `{"a":{"b":{"c":{"d":1}}}}` |

Les données perdues le sont **sans message** en 5.1. Un avertissement existe depuis la version 7.1 [S4].

**2. La liste d'un seul élément.** Dans le tube, `@(1)` devient `1`, et non `[1]`. Une API qui attend une liste refuse alors la demande. Donner la liste en paramètre : `ConvertTo-Json @($x)`.

**3. Les dates.**

| Version | `[datetime]'2026-12-29'` devient |
|---|---|
| 5.1 | `"\/Date(1798498800000)\/"` |
| 7.4 | `"2026-12-29T00:00:00"` |

Pour un échange entre versions, écrire soi-même le texte : `.ToString('yyyy-MM-ddTHH:mm:ss')`.

### Différences de lecture
| Texte JSON | 5.1 | 7.4 |
|---|---|---|
| Un commentaire `// note` | Erreur | Accepté [S3] |
| Une virgule en trop : `{"a":1,}` | Erreur | Acceptée |
| `'[1,2,3]' \| ConvertFrom-Json \| Measure-Object` | **1** : la liste passe d'un bloc | 3 |
| Type d'un nombre entier | `Int32` | `Int64` |

Pour le troisième cas, ranger d'abord dans une variable : `$l = … | ConvertFrom-Json`, puis `$l | …`. Le résultat est alors le même partout.

### XML
| Besoin | Commande |
|---|---|
| Lire | `[xml]$x = Get-Content p.xml -Raw` |
| Suivre l'arbre | `$x.parc.srv.nom` |
| Chercher par **XPath** | `$x.SelectSingleNode("//srv[@nom='srv1']/ram").InnerText` |
| Chercher dans des fichiers | `Select-Xml -Path *.xml -XPath '//srv[ram>10]'` |
| L'élément trouvé | `… \| ForEach-Object { $_.Node }` |
| Changer un attribut ou un élément | `$x.parc.srv[0].ram = '64'` |
| Enregistrer | `$x.Save("$PWD\p.xml")` : chemin **complet** |

| XPath | Sens |
|---|---|
| `/parc/srv` | Depuis la racine |
| `//srv` | N'importe où |
| `//srv[@nom='srv1']` | Attribut égal à |
| `//srv[ram>10]` | Élément enfant plus grand que : comparaison de **nombres** |
| `//srv/@nom` | L'attribut lui-même |

Si le fichier déclare un espace de noms (`xmlns="…"`), `//srv` ne trouve **rien**. Il faut le nommer :
```powershell
Select-Xml -Path f.xml -XPath '//n:srv' -Namespace @{ n = 'urn:exemple' }
```

### CLIXML
```powershell
Get-Process | Export-Clixml avant.xml          # photographie, types gardés
$avant = Import-Clixml avant.xml               # plus tard, ou sur un autre poste
```
Les objets relus ont leurs propriétés, mais **plus leurs méthodes** [S5]. Utile pour comparer un « avant » et un « après » : voir [[PowerShell_filtrer_trier_regrouper]].

## Cas d'usage commentés
### Convertir les types une fois, à l'entrée
```powershell
$parc = Import-Csv parc.csv -Delimiter ';' |
  Select-Object nom, role,
    @{ n = 'ram';  e = { [int]$_.ram } },
    @{ n = 'date'; e = { [datetime]::ParseExact($_.date, 'dd/MM/yyyy', $null) } }
```
Une propriété calculée [S7] fait le travail. Ensuite, `$parc | Where-Object ram -gt 10` est juste partout dans le script.

Sans cela, `'8' -gt 10` est **vrai** : PowerShell compare des textes, et « 8 » vient après « 1 ».

### Interroger une API
```powershell
$r = Invoke-RestMethod 'https://api.lab.example/serveurs' -Headers @{ Authorization = "Bearer $jeton" }
$r | Where-Object etat -eq 'arrete' | Select-Object nom, site
```
`Invoke-RestMethod` fait le `ConvertFrom-Json` lui-même. Pour envoyer :
```powershell
$corps = @{ nom = 'srv9'; ports = @(80, 443) } | ConvertTo-Json -Depth 5
Invoke-RestMethod 'https://api.lab.example/serveurs' -Method Post -Body $corps -ContentType 'application/json; charset=utf-8'
```
*Exemples d'écriture, non exécutés : l'adresse est fictive.*

### Un rapport lisible
```powershell
$parc | Sort-Object role, nom |
  ConvertTo-Html -Property nom, role, ram -Title 'Parc' -PreContent '<h1>Parc</h1>' |
  Set-Content parc.html -Encoding utf8
```

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Une seule colonne `nom;role;ram` | Mauvais séparateur | `-Delimiter ';'` |
| Tri : 16, 32, 8 | Tri de textes | `Sort-Object { [int]$_.ram }` |
| `System.Collections.Hashtable` dans le JSON | Profondeur dépassée | `-Depth 10` |
| `System.Object[]` dans le CSV | Une liste dans une case | `-join` |
| `ClassId2e4f51ef…` dans le CSV | `Format-Table` avant `Export-Csv` | `Select-Object` |
| `é` devenu `?` | `Export-Csv` de la 5.1 | `-Encoding utf8` |
| `Primitive JSON non valide` | Commentaire, virgule en trop | Les enlever, ou PowerShell 7 |
| L'API refuse la demande | Une liste devenue valeur seule | `ConvertTo-Json @($x)` |
| XPath ne trouve rien | Espace de noms | `-Namespace` |
| `.Save('p.xml')` écrit ailleurs | Dossier courant de .NET | Chemin complet |

## Risques et attaques
- **Formule dans un CSV** : une cellule qui commence par `=`, `+`, `-` ou `@` est lue comme une **formule** par un tableur. Une valeur saisie par un inconnu peut ainsi agir sur le poste de celui qui ouvre l'export [S9]. Les guillemets ne protègent pas : `Export-Csv` écrit `"=1+1"`. L'OWASP signale aussi qu'Excel peut retirer la protection en réenregistrant.
- **Mot de passe dans CLIXML** : `Export-Clixml` ne chiffre un identifiant que **sous Windows**. Sous Linux et macOS, il est écrit **en clair** [S5]. Vérifié : le fichier fait sous Linux contient le mot de passe, simplement écrit en hexadécimal.
- **Secrets dans les configurations** : les fichiers JSON et XML d'applications contiennent souvent des clés, et les intrus les cherchent [S10].
- **Fichier reçu** : une valeur lue n'est jamais sûre. Ne pas la passer à `Invoke-Expression`, ni l'utiliser comme chemin sans contrôle.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucune cellule commençant par `=`, `+`, `-`, `@` ou une tabulation dans un CSV fait de saisies | Essentiel | Recommandation | [S9] |
| Ne pas employer `Export-Clixml` pour un identifiant hors de Windows | Essentiel | Avis | [S5] |
| Séparateur, encodage et profondeur écrits dans chaque script | Essentiel | Avis | — |
| Contrôle des colonnes attendues avant tout traitement d'un CSV reçu | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

Contrôle des colonnes, en une ligne :
```powershell
$manque = 'nom', 'role', 'ram' | Where-Object { $_ -notin $p[0].PSObject.Properties.Name }
if ($manque) { throw "Colonnes absentes : $($manque -join ', ')" }
```

**Limite :** essais faits avec Windows PowerShell 5.1 et PowerShell 7.4.2 sous Linux. **À VÉRIFIER** : le comportement d'Excel (séparateur, marque d'encodage), non essayé ici. Les encodages par défaut sont décrits dans [S8], `Import-Csv` dans [S1], `Select-Xml` dans [S6].

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans un dossier temporaire neuf, effacé à la fin.

But : passer d'un CSV à des objets sûrs, puis à JSON et à XML.
```powershell
# inventaire.ps1 : CSV vers objets typés, JSON, XML, puis contrôle
$labo = Join-Path ([IO.Path]::GetTempPath()) "labo-$(Get-Random)"
New-Item -ItemType Directory -Path $labo | Out-Null
Push-Location $labo
try {
    'nom;role;ram', 'srv1;web;8', 'srv2;bdd;32', 'srv3;web;16' | Set-Content parc.csv

    "== 1. le piège : tout est du texte"
    $brut = Import-Csv parc.csv -Delimiter ';'
    "plus de 10 Go : " + (($brut | Where-Object { $_.ram -gt 10 }).nom -join ', ')

    "== 2. convertir une fois, à l'entrée"
    $parc = $brut | Select-Object nom, role, @{ n = 'ram'; e = { [int]$_.ram } }
    "plus de 10 Go : " + (($parc | Where-Object { $_.ram -gt 10 }).nom -join ', ')

    "== 3. JSON : la profondeur"
    $conf = [ordered]@{ site = [ordered]@{ salle = [ordered]@{ baie = [ordered]@{ serveurs = @('srv1', 'srv2') } } } }
    $conf | ConvertTo-Json -Compress -WarningAction SilentlyContinue
    $conf | ConvertTo-Json -Compress -Depth 10

    "== 4. aller et retour"
    ConvertTo-Json @($parc) | Set-Content parc.json
    $relu = Get-Content parc.json -Raw | ConvertFrom-Json
    "$(@($relu).Count) serveurs, ram de type $($relu[0].ram.GetType().Name)"

    "== 5. XML : lire, changer, enregistrer"
    [xml]$x = '<parc><srv nom="srv1"><ram>8</ram></srv><srv nom="srv2"><ram>32</ram></srv></parc>'
    $x.SelectSingleNode("//srv[@nom='srv1']/ram").InnerText = '64'
    $x.Save((Join-Path $PWD.ProviderPath parc.xml))
    (Select-Xml -Path parc.xml -XPath '//srv[ram>=32]').Node.nom -join ', '
}
finally { Pop-Location; Remove-Item -LiteralPath $labo -Recurse -Force }
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 ; PowerShell 7.4.2 donne le même, sauf `Int64` au lieu de `Int32`)
```text
== 1. le piège : tout est du texte
plus de 10 Go : srv1, srv2, srv3
== 2. convertir une fois, à l'entrée
plus de 10 Go : srv2, srv3
== 3. JSON : la profondeur
{"site":{"salle":{"baie":"System.Collections.Specialized.OrderedDictionary"}}}
{"site":{"salle":{"baie":{"serveurs":["srv1","srv2"]}}}}
== 4. aller et retour
3 serveurs, ram de type Int32
== 5. XML : lire, changer, enregistrer
srv1, srv2
```

**Questions**
1. Pourquoi `srv1`, qui a 8 Go, passe-t-il le premier filtre ?
2. Qu'est-ce qui est perdu à l'étape 3, et comment s'en apercevoir en 5.1 ?
3. Pourquoi `Join-Path $PWD.ProviderPath` avant `Save` ?

*Réponses :*
1. `'8'` est un texte. PowerShell convertit donc 10 en texte, et « 8 » vient après « 1 ».
2. La liste des serveurs de la baie. En 5.1, rien ne le signale : il faut relire le fichier, ou y chercher `System.`.
3. `Save` est une méthode de .NET, qui ne suit pas le dossier courant de PowerShell.

## Fiches liées
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_fichiers_et_dossiers]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[Guide_PowerShell]]
- [[Gestion_des_secrets_dans_le_code]]

## Sources
- [S1] *Import-Csv*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/import-csv
- [S2] *Export-Csv*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/export-csv
- [S3] *ConvertFrom-Json*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertfrom-json
- [S4] *ConvertTo-Json*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertto-json
- [S5] *Import-Clixml*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/import-clixml
- [S6] *Select-Xml*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-xml
- [S7] *about_Calculated_Properties*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_calculated_properties
- [S8] *about_Character_Encoding*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_character_encoding
- [S9] *CSV Injection*, OWASP, version page consultée, 2026-12-29 — https://community.owasp.org/attacks/CSV_Injection
- [S10] *Unsecured Credentials - Credentials In Files (T1552.001)*, MITRE ATT&CK, version 1.3, 2026-12-29 — https://attack.mitre.org/techniques/T1552/001/
