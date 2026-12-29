---
id: SAV-13-081
titre: "Bash - traiter des colonnes avec awk"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "mawk(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/mawk/mawk.1.en.html
  - titre: "gawk(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/gawk/gawk.1.en.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "GTFOBins - awk"
    organisme: projet GTFOBins
    version: "page consultée"
    date: 2026-12-29
    url: https://gtfobins.github.io/gtfobins/awk/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : traiter des colonnes avec awk

## L'essentiel en 3 lignes
- `awk 'condition { action }' fichier` : pour chaque ligne, si la condition est vraie, faire l'action. `$1` est la première colonne, `$0` la ligne entière.
- `awk` **calcule** : sommes, moyennes, comptages par valeur. C'est ce que `grep` et `cut` ne savent pas faire.
- Le programme se met entre **apostrophes**, et une variable du shell se passe avec `-v`.

## Fonctionnement
### Ce que `awk` fait de chaque ligne
```bash
awk -F';' 'BEGIN { avant } condition { pour chaque ligne } END { après }' fichier
```
1. `BEGIN` s'exécute **une fois**, avant de lire.
2. Chaque ligne est découpée en champs `$1`, `$2`…, puis passe devant **toutes** les règles.
3. `END` s'exécute **une fois**, après la dernière ligne.

| Partie absente | Effet |
|---|---|
| Pas de condition | L'action vaut pour toutes les lignes |
| Pas d'action | La ligne est **affichée** |

`awk '$4 >= 400' w.log` est donc un programme complet : « afficher les lignes dont la 4e colonne vaut au moins 400 ».

### Les variables toutes prêtes
| Variable | Contenu |
|---|---|
| `$0` | La ligne entière |
| `$1`, `$2`… | Les champs |
| `NF` | Nombre de champs ; `$NF` est donc le **dernier** |
| `NR` | Numéro de la ligne, tous fichiers confondus |
| `FNR` | Numéro de la ligne **dans ce fichier** |
| `FS`, `OFS` | Séparateur d'entrée (`-F`), de sortie |
| `RS`, `ORS` | Séparateur de lignes, en entrée et en sortie |
| `FILENAME` | Nom du fichier en cours |

Une variable jamais remplie vaut `0` ou un texte vide. Inutile donc de l'initialiser : `s += $3` suffit.

### Plusieurs programmes `awk`
| Version | Où | Particularité |
|---|---|---|
| **mawk** | Par défaut sur Debian | Rapide ; compte en **octets** |
| **gawk** | Paquet `gawk` | Le plus complet : tri des tableaux, modification sur place |
| Version BSD | macOS | Proche du standard |

Avec `é`, `length` a donné **2** sous mawk et **1** sous gawk. Pour savoir lequel répond : `ls -l /etc/alternatives/awk`.

## Aide-mémoire
### Choisir des colonnes
| Besoin | Commande |
|---|---|
| Colonnes 1 et 4 | `awk '{print $1, $4}' f` |
| La dernière, l'avant-dernière | `awk '{print $NF}'`, `awk '{print $(NF-1)}'` |
| Séparateur `;` | `awk -F';' '{print $2}' f.csv` |
| Plusieurs séparateurs | `awk -F'[=;]' '{print $2}'` |
| Changer le séparateur | `awk -F';' -v OFS=, '{$1=$1; print}' f` |
| Inverser deux colonnes | `awk '{print $2, $1}' f` |
| Tout sauf la première | `awk '{for(i=2;i<=NF;i++) printf "%s%s", $i, (i<NF?OFS:ORS)}' f` |

- La **virgule** de `print $1, $4` met une espace. Sans elle, les deux se collent : `10.0.0.5200`.
- Sans `-F`, plusieurs espaces valent **une** séparation. Avec `-F';'`, `a;;b` a bien **trois** champs.
- `$1=$1` semble ne rien faire, mais oblige `awk` à recomposer la ligne avec `OFS`.

### Choisir des lignes
| Besoin | Commande |
|---|---|
| Contient un motif | `awk '/ERROR/' f` |
| Une **colonne** correspond, ne correspond pas | `awk '$1 ~ /^10\./' f`, `awk '$1 !~ /^10\./' f` |
| Valeur exacte | `awk '$2 == "web"' f` |
| Nombre | `awk '$4 >= 400' f` |
| Deux conditions | `awk '$4 >= 400 && $1 == "10.0.0.5"' f` |
| La 2e ligne ; de la 2e à la 5e | `awk 'NR==2' f`, `awk 'NR>=2 && NR<=5' f` |
| Sauter le titre | `awk 'NR>1' f` |
| Entre deux motifs, compris | `awk '/DEBUT/,/FIN/' f` |
| Lignes non vides | `awk NF f` |
| Sans doublon, **sans trier** | `awk '!vu[$0]++' f` |

`!vu[$0]++` se lit : « si cette ligne n'a pas encore été vue, l'afficher ; et la compter ».

### Calculer
| Besoin | Commande |
|---|---|
| Somme | `awk '{s += $3} END {print s}' f` |
| Moyenne | `awk '{s += $3} END {if (NR) print s/NR}' f` |
| Maximum, et sa ligne | `awk 'NR==1 \|\| $2>m {m=$2; l=$0} END {print l}' f` |
| Compter par valeur | `awk '{n[$1]++} END {for (i in n) print n[i], i}' f` |
| Somme **par groupe** | `awk '{s[$1] += $3} END {for (i in s) print i, s[i]}' f` |

`n[$1]` est un **tableau à clés** : ici, une case par adresse. L'ordre de `for (i in n)` est **quelconque** : ajouter `| sort`.

### Mettre en forme
```bash
awk '{printf "%-12s %8.1f\n", $1, $2/1024}' f
```
| Code | Sens |
|---|---|
| `%s`, `%d`, `%.1f` | Texte, entier, une décimale |
| `%-12s` | Sur 12 caractères, aligné à **gauche** |
| `%8d` | Sur 8 caractères, aligné à droite |
| `%%` | Le signe `%` |

`printf` n'ajoute **pas** la fin de ligne : écrire `\n`.

### Fonctions utiles
| Fonction | Exemple | Résultat |
|---|---|---|
| `length(t)` | `length("abc")` | `3` |
| `substr(t, départ, longueur)` | `substr("abcdef", 2, 3)` | `bcd` : on compte depuis **1** |
| `index(t, x)` | `index("abc", "c")` | `3`, ou 0 si absent |
| `split(t, tab, sep)` | `split("a-b-c", t, "-")` | `3` ; `t[1]` vaut `a` |
| `sub(/x/, "y")` | Remplace la **première** fois | |
| `gsub(/x/, "y")` | Remplace **partout** ; rend le nombre | |
| `toupper(t)`, `tolower(t)` | `toupper("abc")` | `ABC` |

### Passer une variable du shell
| Écriture | Avis |
|---|---|
| `awk -v seuil="$S" '$4 >= seuil' f` | **La bonne** |
| `ROLE="$r" awk '$2 == ENVIRON["ROLE"]' f` | Bonne aussi : aucune barre inverse n'est transformée |
| `awk "\$4 >= $S" f` | À éviter : le contenu de `$S` devient du **code** |

## Cas d'usage commentés
### Croiser deux fichiers
```bash
awk 'NR==FNR { ville[$1] = $2; next }
     { print $1, $2, ($1 in ville ? ville[$1] : "?") }' villes.txt serveurs.txt
```
- `NR==FNR` n'est vrai que pour le **premier** fichier : on y remplit le tableau.
- `next` passe à la ligne suivante, sans regarder la seconde règle.
- Le second fichier est ensuite complété. Il n'y a pas besoin de trier, à la différence de `join`.
- Si le premier fichier est **vide**, `NR==FNR` reste vrai pour le second : résultat faux, sans erreur.

### Lire `/etc/passwd`
```bash
awk -F: '$3 == 0 {print $1}' /etc/passwd                     # comptes de numéro 0 : root seul
awk -F: '$3 >= 1000 && $7 !~ /nologin|false/ {print $1, $7}' /etc/passwd   # comptes de personnes
```

### Un rapport avec titre et total
```bash
awk -F';' 'BEGIN { printf "%-8s %5s\n", "NOM", "RAM" }
           NR>1  { printf "%-8s %5d\n", $1, $3; s += $3 }
           END   { printf "%-8s %5d\n", "TOTAL", s }' parc.csv
```

### Un programme dans un fichier
Au-delà de trois lignes, écrire le programme dans `rapport.awk`, puis `awk -f rapport.awk donnees`. Il devient lisible, et l'on peut y mettre des commentaires avec `#`.

### Un fichier par valeur
```bash
awk '{ print > ($1 ".txt") }' acces.log       # une adresse = un fichier
```
Ici, `>` est celui d'`awk` : il vide le fichier **une seule fois**, au début. Les parenthèses sont nécessaires.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Les colonnes sont collées | Virgule oubliée | `print $1, $2` |
| Toute la ligne sort au lieu de `$2` | Guillemets : le **shell** a remplacé `$2` par rien | Apostrophes |
| Fichier vidé | `awk … f > f` | Écrire ailleurs, puis `mv` |
| Le séparateur ne change pas | Ligne non recomposée | `$1=$1` |
| `1,5 + 1` donne 2 | Virgule décimale non lue | `gsub(",", ".")` d'abord |
| Comparaison étonnante | Deux **textes** entre guillemets | Ajouter `+0` : `$1+0 > 9` |
| Résultat faux sur un CSV | Séparateur **dans** une case : `a,"b,c",d` | Un vrai lecteur : Python, [[PowerShell_CSV_JSON_XML]] |
| Un `\r` au bout du dernier champ | Fin de ligne Windows | `sub(/\r$/, "")` en première règle |
| Ordre qui change d'une machine à l'autre | `for (i in n)` | `\| sort` |

`gawk` a une option `--csv` dans ses versions récentes, mais celle de Debian 13 (5.2.1) ne la connaît **pas** (essayé).

## Risques et attaques
- **`awk` lance des programmes** : `system("…")` et `"commande" | getline` exécutent une commande. Autoriser `awk` par `sudo` revient à donner **tous** les droits [S4].
- **Injection** : avec des guillemets, une valeur reçue peut fermer le texte et ajouter du code `awk`. Passer toujours par `-v` ou `ENVIRON`.
- **Seuil mal choisi** : « 3 erreurs 404 » attrape un visiteur maladroit autant qu'un robot. Un filtre `awk` **signale** ; il ne prouve rien.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et conserver les journaux des composants importants (mesure 36) | Essentiel | Recommandation | [S3] |
| Aucune règle `sudo` sur `awk`, `gawk` ou `mawk` | Essentiel | Avis | [S4] |
| Variables passées par `-v` ou `ENVIRON`, jamais collées dans le programme | Essentiel | Avis | — |
| Nombre de lignes lues affiché dans chaque rapport | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** commandes exécutées sur Debian 13, avec mawk 1.3.4 [S1] ou gawk 5.2.1 [S2]. **À VÉRIFIER** : la version BSD de macOS, non essayée.

## Exercice pratique en lab isolé
> Lab isolé uniquement : le journal est inventé, dans un dossier temporaire.

But : tirer six réponses d'un journal web, dont une adresse suspecte.
```bash
# journal_web.sh : interroger un journal web avec awk
cd "$(mktemp -d)"; cat > acces.log <<'J'
10.10.0.5 - - [29/Dec/2026:08:00:01 +0100] "GET /index.html HTTP/1.1" 200 5120
10.10.0.66 - - [29/Dec/2026:08:00:02 +0100] "GET /admin HTTP/1.1" 404 90
10.10.0.66 - - [29/Dec/2026:08:00:03 +0100] "GET /login HTTP/1.1" 404 90
10.10.0.66 - - [29/Dec/2026:08:00:04 +0100] "GET /backup.zip HTTP/1.1" 404 90
10.10.0.7 - - [29/Dec/2026:09:10:00 +0100] "POST /form HTTP/1.1" 500 210
10.10.0.5 - - [29/Dec/2026:09:12:00 +0100] "GET /video.mp4 HTTP/1.1" 200 1048576
J
echo "== demandes par code"
awk '{n[$9]++} END {for (c in n) print c, n[c]}' acces.log | sort
echo "== volume par adresse, en Kio"
awk '{o[$1] += $10} END {for (a in o) printf "%-12s %8.1f\n", a, o[a]/1024}' acces.log | sort -k2,2nr
echo "== adresses avec 3 erreurs 404 ou plus"
awk -v max=3 '$9 == 404 {n[$1]++} END {for (a in n) if (n[a] >= max) print a, n[a]}' acces.log
echo "== demandes par heure"
awk '{split($4, t, ":"); h[t[2]]++} END {for (x in h) print x "h", h[x]}' acces.log | sort
echo "== part des erreurs"
awk '$9 >= 400 {e++} END {printf "%d sur %d, soit %.0f %%\n", e, NR, 100*e/NR}' acces.log
echo "== ajouter le nom du poste depuis une seconde liste"
printf '10.10.0.5;compta\n10.10.0.7;accueil\n' > postes.csv
awk 'NR==FNR {split($0, p, ";"); nom[p[1]] = p[2]; next}
     !vu[$1]++ {print $1, ($1 in nom ? nom[$1] : "INCONNU")}' postes.csv acces.log
```
**Résultat obtenu lors de l'essai** (Debian 13, mawk 1.3.4 et gawk 5.2.1 : même résultat)
```text
== demandes par code
200 2
404 3
500 1
== volume par adresse, en Kio
10.10.0.5      1029.0
10.10.0.66        0.3
10.10.0.7         0.2
== adresses avec 3 erreurs 404 ou plus
10.10.0.66 3
== demandes par heure
08h 4
09h 2
== part des erreurs
4 sur 6, soit 67 %
== ajouter le nom du poste depuis une seconde liste
10.10.0.5 compta
10.10.0.66 INCONNU
10.10.0.7 accueil
```

**Questions**
1. Pourquoi le code de réponse est-il `$9` ?
2. Que fait `split($4, t, ":")` ?
3. L'adresse `10.10.0.66` est-elle une attaque ?

*Réponses :*
1. `awk` coupe aux espaces : la date en contient une, et la demande entre guillemets en contient deux. Les compter une fois avec `awk '{for(i=1;i<=NF;i++) print i, $i; exit}'`.
2. Il coupe `[29/Dec/2026:08:00:01` aux deux-points. `t[2]` est l'heure.
3. Trois pages absentes en trois secondes, dont `/admin` et `/backup.zip`, sur un poste inconnu : c'est l'allure d'une recherche automatique. À confirmer avec la suite du journal.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_grep]]
- [[Bash_sed]]
- [[Bash_find_et_xargs]]
- [[Bash_cut_sort_uniq_tr]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[Journalisation_Linux]]
- [[Bash_variables_tests_boucles]]

## Sources
- [S1] *mawk(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/mawk/mawk.1.en.html
- [S2] *gawk(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/gawk/gawk.1.en.html
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S4] *GTFOBins - awk*, projet GTFOBins, version page consultée, 2026-12-29 — https://gtfobins.github.io/gtfobins/awk/
