---
id: SAV-13-084
titre: "Bash - variables, tests et boucles"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "bash(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/bash/bash.1.en.html
  - titre: "ShellCheck"
    organisme: projet ShellCheck
    version: "page consultée"
    date: 2026-12-29
    url: https://www.shellcheck.net/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Unsecured Credentials (T1552.003)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1552/003/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : variables, tests et boucles

## L'essentiel en 3 lignes
- `nom=valeur`, **sans espace** autour du `=`. Et toujours `"$nom"`, entre guillemets, à l'emploi.
- Un test est une **commande** qui rend 0 (vrai) ou autre chose (faux) : `if grep -q x f` est un test comme un autre.
- En tête de script : `set -euo pipefail`. Avant de diffuser : `shellcheck script.sh`.

## Fonctionnement
### Pourquoi les guillemets
Sans guillemets, Bash **coupe** la valeur aux espaces, puis développe les jokers.

| Avec `b="un deux"` | La commande reçoit |
|---|---|
| `printf '[%s]' $b` | Deux arguments : `[un][deux]` |
| `printf '[%s]' "$b"` | Un seul : `[un deux]` |

Un fichier nommé `mes notes.txt` suffit donc à casser `rm $f`. Zsh ne coupe pas (vérifié) : un script qui marche au clavier dans Zsh peut échouer dans Bash.

### Vrai et faux
| | Bash | Autres langages |
|---|---|---|
| Vrai | Code **0** | 1 |
| Faux | Tout autre code | 0 |

`if commande; then` regarde seulement ce code. Pas besoin de crochets autour d'une commande :
```bash
if grep -q ERREUR app.log; then echo "à voir"; fi
```

### Trois façons de tester
| Écriture | Ce que c'est | Pour |
|---|---|---|
| `[ … ]` | Une commande ordinaire | Fichiers, textes, nombres ; marche partout, `sh` compris |
| Doubles crochets | Une construction de Bash et Zsh | Jokers, expressions régulières ; ne coupe pas les variables |
| `(( … ))` | Du calcul | Nombres : `((n > 5))` |

Dans `[ … ]`, les **espaces** à l'intérieur sont obligatoires : `[` est le nom de la commande.

## Aide-mémoire
### Variables
| Besoin | Écriture |
|---|---|
| Affecter, lire | `x=5`, `"$x"` |
| Coller à du texte | `"${x}_v2"` |
| Le résultat d'une commande | `d=$(date +%F)` |
| Constante | `readonly SEUIL=20` : la changer arrête le script |
| Transmise aux programmes lancés | `export NOM=valeur` |
| Pour **une** commande | `NOM=valeur commande` |
| Majuscules, minuscules | `${x^^}`, `${x,,}` (Bash) |
| Compléter par des zéros | `printf -v z '%03d' 7` donne `007` |

Longueur, découpage et valeurs par défaut (`${x:-defaut}`, `${p##*/}`) : voir [[Bash_et_Zsh_les_bases]].

### Calcul
| Besoin | Écriture | Résultat |
|---|---|---|
| Opération | `$((v + 3))` | |
| Division | `$((7/2))` | `3` : **entiers** seulement |
| Reste | `$((7%3))` | `1` |
| Puissance | `$((2**10))` | `1024` |
| Ajouter 1 | `n=$((n + 1))` | |
| Avec des décimales | `echo 'scale=2; 7/2' \| bc` | `3.50` |

**Piège** : un nombre qui commence par `0` est lu en base 8. `$((010))` vaut 8, et `$((08))` est une **erreur** : elle guette les scripts qui calculent avec `$(date +%m)`, en août et en septembre. Écrire `$((10#$mois))`.

### Listes
| Besoin | Écriture |
|---|---|
| Créer | `t=(un "deux trois" quatre)` |
| Nombre d'éléments | `${#t[@]}` |
| Premier, dernier | `"${t[0]}"`, `"${t[-1]}"` |
| Ajouter | `t+=(cinq)` |
| Parcourir | `for x in "${t[@]}"; do … done` |
| Un morceau | `"${t[@]:1:2}"` |
| Lire un fichier, une ligne par case | `mapfile -t t < f` |
| Découper un texte | `IFS=';' read -ra t <<< 'x;y;z'` |

`"${t[@]}"` garde chaque élément entier. `${t[*]}` les colle en un seul texte. Enlever une case avec `unset 't[0]'` laisse un **trou** : les numéros ne sont pas recalculés. Dans Zsh, la première case est la **1**.

### Tables de correspondance
```bash
declare -A port=([web]=80 [ssh]=22)
echo "${port[web]}"                                   # 80
for k in "${!port[@]}"; do echo "$k = ${port[$k]}"; done     # ordre quelconque
```

### Tests avec `[ … ]`
| Fichiers | Vrai si | Textes | Vrai si |
|---|---|---|---|
| `-e f` | Existe | `-z "$x"` | Vide |
| `-f f` | Fichier ordinaire | `-n "$x"` | Non vide |
| `-d f` | Dossier | `"$a" = "$b"` | Égaux |
| `-s f` | Existe et **non vide** | `"$a" != "$b"` | Différents |
| `-r`, `-w`, `-x` | Lisible, modifiable, exécutable | | |
| `-L f` | Lien symbolique | **Nombres** | |
| `a -nt b` | `a` plus récent que `b` | `-eq`, `-ne` | Égal, différent |
| | | `-lt`, `-le`, `-gt`, `-ge` | `<`, `≤`, `>`, `≥` |

| Combiner | Écriture |
|---|---|
| Et | `[ -f f ] && [ -r f ]` |
| Ou | `[ … ] \|\| [ … ]` |
| Non | `! [ -e f ]`, ou `if ! commande` |

### Avec les doubles crochets
```bash
if [[ $nom == srv* &&
      $nom =~ ^srv([0-9]+)$ ]]; then
    echo "numéro ${BASH_REMATCH[1]}"          # srv12 donne 12
fi
```
| Opérateur | Sens | Guillemets à droite ? |
|---|---|---|
| `==` | Joker | **Non** : `"srv*"` serait pris au mot |
| `=~` | Expression régulière | **Non** non plus |

### `case`
```bash
case $reponse in
    o|oui)      echo "accepté" ;;
    ''|*[!0-9]*) echo "pas un nombre" ;;
    *)          echo "nombre $reponse" ;;
esac
```
Ce sont des **jokers**, pas des expressions régulières. Le premier motif qui convient est pris. Le motif `''|*[!0-9]*` est la façon la plus simple de refuser ce qui n'est pas un nombre.

### Boucles
| Besoin | Écriture |
|---|---|
| Une liste | `for s in srv1 srv2; do … done` |
| Des fichiers | `for f in *.log; do … done` |
| Une suite fixe | `for i in {01..12}` |
| Une suite avec variable | `for ((i=0; i<n; i++))`, ou `$(seq 1 "$n")` |
| Tant que | `while [ "$i" -lt 5 ]; do … done` |
| Jusqu'à ce que | `until ping -c1 -W1 srv1; do sleep 5; done` ° |
| Passer au suivant, sortir | `continue`, `break` ; `continue 2` agit sur la boucle du dessus |

*° : non exécuté.*

- `{1..$n}` ne marche **pas** : Bash écrit `{1..2}` tel quel.
- S'il n'y a aucun `.log`, `for f in *.log` fait **un** tour avec le texte `*.log`. Ajouter `[ -e "$f" ] || continue`, ou `shopt -s nullglob`.
- Ne pas parcourir `$(ls)` : les noms avec espace sont coupés.

### Fonctions
```bash
saluer() {
    local nom=$1                     # local : n'existe que dans la fonction
    [ -n "$nom" ] || return 1        # return : un code, de 0 à 255
    echo "Bonjour $nom"              # le résultat passe par la sortie
}
texte=$(saluer Marie)
```
| Variable | Contenu |
|---|---|
| `$1`, `$2`… | Les arguments |
| `$#` | Leur nombre |
| `"$@"` | Tous, chacun **entier** |
| `$*` sans guillemets | Tous, recoupés aux espaces : à éviter |
| `$0` | Le nom du script |

**Sans `local`**, une variable de fonction change celle du script.

## Cas d'usage commentés
### `set -euo pipefail`, et ses limites
| Option | Effet |
|---|---|
| `-e` | Arrêt à la première commande en échec |
| `-u` | Arrêt sur une variable jamais définie |
| `-o pipefail` | Un tube échoue si l'**une** de ses commandes échoue |

`-e` ne protège pas de tout. Cas observés :

| Situation | Ce qui se passe |
|---|---|
| `false` dans une fonction appelée par `if f; then` | `-e` y est **désactivé** : la fonction continue |
| `local r=$(false)` | Rend 0 : l'échec est caché par `local` |
| `((n=0))`, ou `((n++))` quand `n` vaut 0 | Résultat 0, donc « faux » : le script **s'arrête** |
| `grep` sans résultat | Code 1 : le script s'arrête |

Remèdes : `local r` puis `r=$(…)` sur deux lignes ; `n=$((n+1))` ; `grep … || true` quand l'absence est normale.

### Lire les options d'un script
```bash
while getopts 'vs:' option; do       # s: attend une valeur
    case $option in
        v) bavard=oui ;;
        s) seuil=$OPTARG ;;
        *) echo "usage : $0 [-v] [-s seuil] fichier" >&2; exit 64 ;;
    esac
done
shift $((OPTIND - 1))                # il ne reste que les fichiers dans "$@"
```

### Savoir où un script a échoué
```bash
set -Eeuo pipefail
trap 'echo "échec ligne $LINENO : $BASH_COMMAND" >&2' ERR
```
Autres moyens : `bash -n script.sh` contrôle la syntaxe sans exécuter, `bash -x script.sh` affiche chaque commande.

### ShellCheck
Cet outil lit un script et signale les défauts connus [S2]. Sur trois lignes mal écrites, il a rendu :
```text
mauvais.sh:2:4: note: Double quote to prevent globbing and word splitting. [SC2086]
mauvais.sh:3:10: error: Iterating over ls output is fragile. Use globs. [SC2045]
```
L'installer (`apt install shellcheck`) plutôt que de coller un script interne sur le site.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `a: command not found` | `a = 2` | `a=2` |
| `[: =: unary operator expected` | Variable vide sans guillemets | `[ "$v" = a ]` |
| `[ -n $x ]` vrai alors que `x` est vide | Idem : il reste `[ -n ]` | `[ -n "$x" ]` |
| `value too great for base` | `08`, `09` | `10#$x` |
| Un tour de boucle avec `*.log` | Aucun fichier | `nullglob` |
| `10` plus petit que `9` | Comparaison de textes | `-gt`, `-lt` |
| Un fichier `9` apparaît | `[ 10 > 9 ]` | `-gt` |
| `unbound variable` | `set -u` | `${x:-}` si l'absence est normale |
| `[[: not found` | Script lancé par `sh` | `bash script.sh`, et la bonne première ligne |

## Risques et attaques
- **Variable vide dans une suppression** : `rm -rf "$dossier/"*` devient `rm -rf /*`. Écrire `"${dossier:?}/"*`, qui arrête le script.
- **`eval`** : exécute un texte comme du code. Avec une valeur reçue, c'est une porte ouverte. Une liste (`cmd=(ls -l); "${cmd[@]}"`) le remplace presque toujours.
- **Calcul sur une saisie** : `$(( ))` et `[ … -eq … ]` entre doubles crochets peuvent **exécuter** du code caché dans un indice de liste (vérifié). Contrôler avant avec le `case` ci-dessus.
- **Mot de passe en argument** : visible par tous dans `ps`, et gardé dans l'historique du shell, que les intrus lisent [S4]. Le lire avec `read -rs`, ou depuis un fichier protégé.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun mot de passe écrit dans un script (mesure 11) | Essentiel | Recommandation | [S3] |
| `set -euo pipefail` et variables entre guillemets | Essentiel | Avis | — |
| Contrôle par ShellCheck avant diffusion | Essentiel | Avis | [S2] |
| Aucun `eval` sur une donnée reçue | Essentiel | Avis | — |
| Contrôle automatique des scripts à chaque modification dans Git | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** commandes exécutées avec Bash 5.2 sur Debian 13 [S1]. Le Bash livré avec macOS est plus ancien. **À VÉRIFIER** : `declare -A`, `mapfile`, `${x^^}` et `${t[-1]}` y sont absents d'après l'usage courant, sans essai.

## Exercice pratique en lab isolé
> Lab isolé uniquement : les mesures de disque sont inventées, aucun fichier n'est écrit.

But : lire un script complet, avec options, listes, contrôles et code de sortie. ShellCheck n'y signale rien.
```bash
#!/usr/bin/env bash
# controle.sh : options, listes, tests et boucles dans un vrai script
set -euo pipefail

usage() { echo "usage : controle.sh [-v] [-s seuil] nom:libre ..." >&2; }

controle() {
    local seuil=20 bavard=non option OPTIND=1
    while getopts 'vs:' option; do
        case $option in
            v) bavard=oui ;;
            s) seuil=$OPTARG ;;
            *) usage; return 64 ;;
        esac
    done
    shift $((OPTIND - 1))
    if [ $# -eq 0 ]; then usage; return 64; fi
    case $seuil in
        ''|*[!0-9]*) echo "seuil refusé : $seuil" >&2; return 64 ;;
    esac

    local -a alertes=()
    local mesure nom libre
    for mesure in "$@"; do
        nom=${mesure%%:*}
        libre=${mesure##*:}
        if [ "$bavard" = oui ]; then echo "  $nom : $libre %"; fi
        if [ "$libre" -lt "$seuil" ]; then alertes+=("$nom"); fi
    done

    echo "$# examiné(s), ${#alertes[@]} en alerte${alertes[0]:+ : ${alertes[*]}}"
    [ ${#alertes[@]} -eq 0 ]          # le code de sortie : 0 si aucune alerte
}

essai() {
    echo "\$ controle $*"
    if controle "$@"; then echo "  -> 0"; else echo "  -> $?"; fi
}
essai "/:60" "/var:9" "/srv data:15"
essai -v -s 5 "/:60" "/var:9"
essai -s abc "/:60" 2>&1
essai 2>&1
```
**Résultat obtenu lors de l'essai** (Debian 13, Bash 5.2)
```text
$ controle /:60 /var:9 /srv data:15
3 examiné(s), 2 en alerte : /var /srv data
  -> 1
$ controle -v -s 5 /:60 /var:9
  / : 60 %
  /var : 9 %
2 examiné(s), 0 en alerte
  -> 0
$ controle -s abc /:60
seuil refusé : abc
  -> 64
$ controle 
usage : controle.sh [-v] [-s seuil] nom:libre ...
  -> 64
```

**Questions**
1. Comment `/srv data`, qui contient une espace, reste-t-il entier ?
2. Pourquoi `if controle …` et non `controle …` seul dans `essai` ?
3. À quoi sert le code 64, distinct de 1 ?

*Réponses :*
1. Grâce aux guillemets de `"$@"`, de `"$mesure"` et de `alertes+=("$nom")`.
2. Avec `set -e`, un code 1 arrêterait tout le script. Dans un `if`, il est seulement **testé**.
3. À distinguer « il y a une alerte » de « la commande est mal écrite ». La supervision ne doit pas confondre les deux.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_redirections_et_tubes]]
- [[Bash_processus_et_taches]]
- [[Bash_find_et_xargs]]
- [[Bases_de_Bash]]
- [[Gestion_des_secrets_dans_le_code]]
- [[PowerShell_variables_boucles_fonctions]]

## Sources
- [S1] *bash(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/bash/bash.1.en.html
- [S2] *ShellCheck*, projet ShellCheck, version page consultée, 2026-12-29 — https://www.shellcheck.net/
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S4] *Unsecured Credentials (T1552.003)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1552/003/
