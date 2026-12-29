---
id: SAV-13-075
titre: "PowerShell - texte et expressions régulières"
domaine: 13_Guides_outils
sous_domaine: PowerShell_en_detail
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Select-String"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-string
  - titre: "about_Regular_Expressions"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_regular_expressions
  - titre: "about_Comparison_Operators"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators
  - titre: "about_Split"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_split
  - titre: "about_Join"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_join
  - titre: "about_Quoting_Rules"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_quoting_rules
  - titre: "Get-Content"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content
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
# PowerShell : texte et expressions régulières

## L'essentiel en 3 lignes
- `Select-String` est le `grep` de PowerShell ; `-replace` est son `sed` ; `-split` et `-join` découpent et recollent.
- `-match`, `-replace` et `-split` prennent une **expression régulière** : le point y vaut « n'importe quel caractère ». `-like` prend un **joker**.
- Tout **ignore la casse** par défaut, à l'inverse de Linux. Écrire le motif entre **apostrophes**.

## Fonctionnement
### Quel outil pour quel besoin ?
| Besoin | Outil | Équivalent Bash |
|---|---|---|
| Chercher des lignes dans des fichiers | `Select-String` | `grep` |
| Tester un texte | `-match`, `-like` | `[ … ]`, `grep -q` |
| **Extraire** un morceau | `-match` puis `$Matches` | `grep -oP` |
| Remplacer | `-replace` | `sed 's/…/…/g'` |
| Découper, recoller | `-split`, `-join` | `cut`, `tr`, `paste` |
| Traiter ligne par ligne, avec plusieurs motifs | `switch -Regex -File` | `awk` |

### Joker ou expression régulière ?
| Je veux | `-like` (joker) | `-match` (expression régulière) |
|---|---|---|
| Contient `log` | `*log*` | `log` |
| Commence par `srv` | `srv*` | `^srv` |
| Finit par `.log` | `*.log` | `\.log$` |
| Un caractère quelconque | `?` | `.` |

`-like` compare le texte **entier** : `'abc' -like 'b'` est faux. `-match` cherche **dedans** : `'abc' -match 'b'` est vrai [S3].

### L'opérateur ou la méthode ?
| | `-replace`, `-split` | `.Replace()`, `.Split()` |
|---|---|---|
| Motif | Expression régulière | **Texte fixe** |
| Casse | Ignorée | **Respectée** |
| `'AaA'`, remplacer `a` par `x` | `xxx` | `AxA` |
| `'a.b.c'`, découper sur `.` | Que des vides ; il faut `'\.'` | `a`, `b`, `c` |

Pour un texte à prendre tel quel (chemin, adresse, version), la **méthode** évite les surprises.

## Aide-mémoire
### `Select-String`
| Besoin | Commande | Équivalent `grep` |
|---|---|---|
| Chercher | `Select-String ERROR app.log` | `grep -in` |
| Respecter la casse | `-CaseSensitive` | `grep -n` |
| Texte tel quel | `-SimpleMatch` | `-F` |
| Lignes **sans** le motif | `-NotMatch` | `-v` |
| Oui ou non | `-Quiet` | `-q` |
| Une ligne avant, deux après | `-Context 1,2` | `-B1 -A2` |
| Une seule réponse par fichier | `-List` | `-m1` |
| Plusieurs motifs | `Select-String 'ERROR','WARN' app.log` | `-e … -e …` |
| Toutes les occurrences de la ligne | `-AllMatches` | `-o` |
| Compter les lignes | `(Select-String ERROR app.log).Count` | `-c` |
| Dans un dossier | `gci -Recurse -Include *.log,*.cfg \| Select-String motif` | `-r --include` |
| Dans la sortie d'un programme | `ipconfig \| Select-String IPv4` | `\| grep` |

`Select-String` ne sait pas descendre seul dans un dossier : c'est `Get-ChildItem -Recurse` qui lui donne les fichiers.

### Ce que `Select-String` rend
Ce n'est pas du texte, mais un objet `MatchInfo` [S1] :

| Propriété | Contenu |
|---|---|
| `.Line` | La ligne entière |
| `.LineNumber` | Son numéro |
| `.Filename`, `.Path` | Le nom, le chemin complet |
| `.Matches.Value` | **La partie trouvée** |
| `.Matches[0].Groups['nom'].Value` | Un groupe nommé |

```powershell
Select-String '\d+\.\d+\.\d+\.\d+' app.log |        # les adresses…
  ForEach-Object { $_.Matches.Value } |             # … et rien d'autre
  Group-Object -NoElement | Sort-Object Count -Descending
```

### Écrire une expression régulière
| Écriture | Sens | Exemple |
|---|---|---|
| `.` | Un caractère quelconque | `3.50` trouve aussi `3x50` |
| `\d`, `\w`, `\s` | Chiffre ; lettre, chiffre ou `_` ; espace | `\d+` |
| `\D`, `\W`, `\S` | Le contraire | `\S+` : jusqu'à l'espace |
| `[abc]`, `[^abc]` | Un de la liste, aucun de la liste | `[^;]+` : jusqu'au `;` |
| `*`, `+`, `?` | 0 ou plus, 1 ou plus, 0 ou 1 | `https?` |
| `{3}`, `{1,3}` | Nombre exact, intervalle | `\d{1,3}` |
| `*?`, `+?` | Le plus **court** possible | `".*?"` |
| `^`, `$` | Début, fin | `^srv`, `\.log$` |
| `\b` | Bord de mot | `\bport\b` |
| `(a\|b)` | L'un ou l'autre | `(ERROR\|WARN)` |
| `(…)`, `(?<nom>…)` | Groupe numéroté, groupe **nommé** | `(?<ip>[\d.]+)` |
| `(?=…)`, `(?!…)` | Suivi de, non suivi de | `\d+(?= Go)` |
| `(?i)`, `(?m)`, `(?s)` | Sans casse ; `^` et `$` à chaque ligne ; `.` prend aussi les fins de ligne | `(?m)^srv2.*$` |

Caractères à protéger par `\` [S2] : `. \ + * ? [ ] ^ $ { } ( ) |`. `[regex]::Escape('3.50')` le fait tout seul.

### `-match` et `$Matches`
```powershell
if ('port=443' -match '(?<cle>\w+)=(?<val>\d+)') {
    $Matches.cle      # port
    $Matches.val      # 443
    $Matches[0]       # port=443 : tout ce qui correspond
}
```
- `$Matches` n'est rempli que par un test **réussi** : après un échec, il garde **l'ancienne** valeur. Toujours le lire dans le `if`.
- Sur une **liste**, `-match` ne répond pas oui ou non : il rend les éléments qui conviennent. `'a1','b','c3' -match '\d'` donne `a1` et `c3`.
- `-match` ne trouve que la **première** occurrence. Pour toutes : `[regex]::Matches('a1b22', '\d+').Value` donne `1` et `22`.

### `-replace`
| Besoin | Commande | Résultat |
|---|---|---|
| Remplacer partout | `'aaa' -replace 'a','b'` | `bbb` |
| **Supprimer** | `'dialog.log' -replace '\.log$'` | `dialog` |
| Reprendre des groupes | `'Ada Lovelace' -replace '(\w+) (\w+)', '$2 $1'` | `Lovelace Ada` |
| Un groupe suivi d'un chiffre | `'80' -replace '(\d+)', '${1}0'` | `800` |
| Respecter la casse | `'AaA' -creplace 'a','x'` | `AxA` |
| Calculer, **PowerShell 7** | `'port 80' -replace '\d+', { [int]$_.Value + 1 }` | `port 81` |
| Calculer, toutes versions | `[regex]::Replace('port 80', '\d+', { param($m) [int]$m.Value + 363 })` | `port 443` |

`$1` est un groupe **de l'expression**, pas une variable. Entre guillemets, PowerShell le remplace avant : `"$2 $1"` devient une simple espace, et le nom disparaît.

### `-split` et `-join`
| Besoin | Commande | Résultat |
|---|---|---|
| Sur un caractère | `'a,b,c' -split ','` | 3 éléments |
| Sur un point | `'a.b.c' -split '\.'` | 3 éléments |
| Sur plusieurs séparateurs | `'a,b;c' -split '[,;]'` | 3 éléments |
| Sur des espaces en nombre variable | `-split 'a  b   c'` (rien devant) | 3 éléments |
| En **deux** morceaux au plus | `'cle=val=x' -split '=', 2` | `cle` et `val=x` |
| Un texte en lignes | `$texte -split '\r?\n'` | Une ligne par élément |
| Recoller | `1,2,3 -join ','` | `1,2,3` |

Avec `' '` comme séparateur, `'a  b   c' -split ' '` donne **6** éléments, dont des vides. La forme sans séparateur traite les espaces répétés comme un seul [S4]. `-join` est décrit dans [S5].

### Les méthodes utiles
| Besoin | Écriture | Résultat |
|---|---|---|
| Enlever les espaces autour | `'  x '.Trim()` | `x` |
| Majuscules, minuscules | `'abc'.ToUpper()`, `.ToLower()` | `ABC` |
| Un morceau : départ, longueur | `'abcdef'.Substring(1,3)` | `bcd` |
| Contient (casse respectée) | `'abc'.Contains('B')` | `False` |
| Commence, finit par | `.StartsWith('a')`, `.EndsWith('c')` | `True` |
| Position | `'abc'.IndexOf('c')` | `2` (on compte depuis 0) |
| Compléter à gauche | `'7'.PadLeft(3,'0')` | `007` |
| Vide ou seulement des espaces ? | `[string]::IsNullOrWhiteSpace($t)` | `True` ou `False` |

**Piège** : `.TrimEnd('.log')` n'enlève pas l'extension. Il enlève **tous les caractères** `.`, `l`, `o`, `g` de la fin : `'dialog.log'.TrimEnd('.log')` donne `dia`.

### Dates et nombres
| Besoin | Écriture |
|---|---|
| Date vers texte triable | `Get-Date -Format 'yyyy-MM-dd HH:mm:ss'` |
| Texte français vers date | `[datetime]::ParseExact('29/12/2026', 'dd/MM/yyyy', $null)` |
| Il y a 30 jours | `(Get-Date).AddDays(-30)` |
| Écart en jours | `([datetime]'2026-12-29' - [datetime]'2026-01-01').Days` donne 362 |
| Texte vers nombre | `[int]'42'`, `[double]'1.5'` |

`[datetime]'03/04/2026'` donne le **4 mars**, même sur un Windows français (essayé) : la conversion lit le mois d'abord. Écrire les dates en `aaaa-mm-jj`.

### Textes de plusieurs lignes
```powershell
$modele = @"
Serveur : $nom
Date    : $(Get-Date -Format yyyy-MM-dd)
"@
```
`@" … "@` remplace les variables ; `@' … '@` ne touche à rien [S6]. La fermeture doit être **seule, en début de ligne**.

## Cas d'usage commentés
### D'un journal à des objets
C'est **la** méthode à retenir : une expression à groupes nommés, un objet par ligne. Ensuite, on ne traite plus du texte.
```powershell
$motif = '^(?<date>\S+ \S+) (?<niveau>\w+) (?<message>.*)$'
$lignes = foreach ($l in Get-Content app.log) {
    if ($l -match $motif) {
        [pscustomobject]@{
            Date    = [datetime]$Matches.date
            Niveau  = $Matches.niveau
            Message = $Matches.message
        }
    }
}
$lignes | Where-Object Niveau -eq 'ERROR' | Sort-Object Date
```
Compter les lignes lues et les lignes comprises : un écart signale un format oublié.

### Plusieurs motifs en une seule lecture
```powershell
$n = @{ erreur = 0; alerte = 0 }
switch -Regex -File app.log {
    'ERROR' { $n.erreur++ }
    'WARN'  { $n.alerte++ }
}
$n
```
Une ligne qui contient les **deux** mots compte deux fois. Ajouter `; continue` dans le premier bloc pour l'éviter.

### Modifier un fichier entier, sur plusieurs lignes
```powershell
$t = Get-Content conf.ini -Raw                       # un seul texte
$t = $t -replace '(?m)^port=.*$', 'port=8080'        # (?m) : ^ et $ à chaque ligne
Set-Content conf.ini $t -NoNewline -Encoding utf8
```
Sans `-Raw`, le motif ne voit qu'une ligne à la fois [S7]. Avec des fins de ligne Windows, `.*$` prend aussi le retour chariot : écrire `[^\r\n]*` pour le garder.

### Chercher des secrets oubliés dans ses propres fichiers
```powershell
Get-ChildItem C:\Scripts -Recurse -File -Include *.ps1, *.config, *.ini, *.xml |
  Select-String '(password|passwd|secret|token)\s*[:=]' |
  Select-Object Path, LineNumber
```
La liste montre **où** chercher, sans recopier le secret à l'écran.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `'a.b.c' -split '.'` ne rend que des vides | Le point est un joker | `'\.'`, ou `.Split('.')` |
| `3.50` trouve `3x50` | Idem | `-SimpleMatch`, ou `[regex]::Escape()` |
| Le remplacement efface tout | `"$2 $1"` entre guillemets | Apostrophes |
| `$10` écrit tel quel | Lu comme « groupe 10 » | `${1}0` |
| `$Matches` donne une valeur ancienne | Le dernier test a échoué | Le lire dans le `if` |
| `if ($liste -match 'x')` étonnant | Sur une liste, `-match` filtre | Traiter un élément à la fois |
| `.Replace()` ne remplace rien | Casse respectée | `-replace` |
| `-replace` avec un bloc `{ }` recopie le code | PowerShell 5.1 | `[regex]::Replace()` |
| Un motif sur deux lignes ne trouve rien | Fichier lu ligne par ligne | `-Raw` |
| Accents abîmés | Encodage | `-Encoding utf8` ; voir [[PowerShell_fichiers_et_dossiers]] |

## Risques et attaques
- **Expression lente, volontairement** : un motif mal construit, ou un texte préparé, peut bloquer un script (attaque « ReDoS »). Microsoft conseille de créer l'objet `[regex]` avec un **délai maximal** [S3]. Essai : `^(a+)+$` sur quarante `a` suivis de `!` est bien arrêté par un délai de 200 ms.
- **Motif venu d'une saisie** : le passer par `[regex]::Escape()`, ou employer `-SimpleMatch`.
- **Recherche de mots de passe** : un intrus fait la même recherche que ci-dessus, dans les fichiers locaux et les partages [S9].
- **Journal envoyé tel quel** : il contient des adresses et des noms. Les masquer avant, comme dans l'exercice.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et conserver les journaux des composants importants (mesure 36) | Essentiel | Recommandation | [S8] |
| Délai maximal sur une expression régulière qui traite une donnée non sûre | Renforcé | Recommandation | [S3] |
| `[regex]::Escape()` ou `-SimpleMatch` pour un motif venu d'une saisie | Essentiel | Avis | — |
| Aucun secret en clair dans un script ou un fichier de configuration | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

Exemple de délai :
```powershell
$r = [regex]::new('^(a+)+$', 'None', [timespan]::FromSeconds(2))
try { $r.IsMatch($saisie) } catch { 'motif trop long à évaluer' }
```

## Exercice pratique en lab isolé
> Lab isolé uniquement : le journal est inventé et reste en mémoire.

But : répondre aux mêmes questions que dans [[Bash_grep]], cette fois avec des objets.
```powershell
# journal_ssh.ps1 : répondre à des questions sur un journal
$journal = @'
Dec 29 08:00:01 srv sshd[101]: Accepted publickey for marie from 10.10.0.5 port 50001 ssh2
Dec 29 08:01:10 srv sshd[102]: Failed password for root from 10.10.0.66 port 40001 ssh2
Dec 29 08:01:12 srv sshd[102]: Failed password for root from 10.10.0.66 port 40001 ssh2
Dec 29 08:01:15 srv sshd[103]: Failed password for invalid user admin from 10.10.0.66 port 40002 ssh2
Dec 29 08:02:00 srv sudo:    marie : TTY=pts/0 ; COMMAND=/usr/bin/apt update
Dec 29 08:03:00 srv sshd[104]: Accepted password for paul from 10.10.0.7 port 50002 ssh2
'@ -split '\r?\n'

$motif = '(?<etat>Accepted|Failed) (?<mode>\w+) for (invalid user )?(?<compte>\w+) from (?<ip>[\d.]+)'
$entrees = foreach ($ligne in $journal) {
    if ($ligne -match $motif) {
        [pscustomobject]@{
            Heure  = $ligne.Substring(7, 8)
            Etat   = $Matches.etat
            Mode   = $Matches.mode
            Compte = $Matches.compte
            IP     = $Matches.ip
        }
    }
}
"== lignes lues / lignes comprises"
"$($journal.Count) / $($entrees.Count)"
"== échecs par adresse"
$echecs = @($entrees | Where-Object Etat -eq 'Failed')
$echecs | Group-Object IP | ForEach-Object { "$($_.Count)  $($_.Name)" }
"== comptes visés"
$echecs | Group-Object Compte | Sort-Object Count | ForEach-Object { "$($_.Count)  $($_.Name)" }
"== entrées par mot de passe"
$entrees | Where-Object { $_.Etat -eq 'Accepted' -and $_.Mode -eq 'password' } |
    ForEach-Object { "$($_.Heure)  $($_.Compte)  $($_.IP)" }
"== une adresse en échec est-elle entrée ?"
$suspects = @($entrees | Where-Object { $_.Etat -eq 'Accepted' -and $_.IP -in $echecs.IP })
if ($suspects.Count) { 'OUI, à traiter' } else { 'non' }
"== masquer les adresses avant d'envoyer le journal"
$journal[1] -replace '(\d+\.\d+)\.\d+\.\d+', '$1.x.x'
```
**Résultat obtenu lors de l'essai** (Windows PowerShell 5.1 et PowerShell 7.4.2 : même résultat)
```text
== lignes lues / lignes comprises
6 / 5
== échecs par adresse
3  10.10.0.66
== comptes visés
1  admin
2  root
== entrées par mot de passe
08:03:00  paul  10.10.0.7
== une adresse en échec est-elle entrée ?
non
== masquer les adresses avant d'envoyer le journal
Dec 29 08:01:10 srv sshd[102]: Failed password for root from 10.10.x.x port 40001 ssh2
```

**Questions**
1. « 6 / 5 » : quelle ligne n'a pas été comprise ? Est-ce grave ?
2. Pourquoi `$1.x.x` est-il entre apostrophes ?
3. Quel avantage sur la version `grep` ?

*Réponses :*
1. Celle de `sudo`, qui n'est pas une connexion SSH. C'est normal, mais il fallait le vérifier.
2. Pour que `$1` arrive jusqu'à `-replace`. Entre guillemets, PowerShell chercherait une variable `$1`.
3. Le découpage n'est fait qu'**une fois**. Chaque question porte ensuite sur des noms (`Etat`, `IP`), et non sur un nouveau motif.

## Fiches liées
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_fichiers_et_dossiers]]
- [[PowerShell_CSV_JSON_XML]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[Bash_grep]]
- [[Bash_sed]]
- [[Journaux_d_evenements_Windows]]

## Sources
- [S1] *Select-String*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-string
- [S2] *about_Regular_Expressions*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_regular_expressions
- [S3] *about_Comparison_Operators*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators
- [S4] *about_Split*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_split
- [S5] *about_Join*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_join
- [S6] *about_Quoting_Rules*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_quoting_rules
- [S7] *Get-Content*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-content
- [S8] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S9] *Unsecured Credentials - Credentials In Files (T1552.001)*, MITRE ATT&CK, version 1.3, 2026-12-29 — https://attack.mitre.org/techniques/T1552/001/
