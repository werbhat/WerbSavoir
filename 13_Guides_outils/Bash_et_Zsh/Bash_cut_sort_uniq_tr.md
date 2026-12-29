---
id: SAV-13-082
titre: "Bash - découper, trier et compter avec cut, sort, uniq et tr"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "cut(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/cut.1.en.html
  - titre: "sort(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/sort.1.en.html
  - titre: "uniq(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/uniq.1.en.html
  - titre: "tr(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/tr.1.en.html
  - titre: "comm(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/comm.1.en.html
  - titre: "paste(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/paste.1.en.html
  - titre: "join(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/join.1.en.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : découper, trier et compter avec cut, sort, uniq et tr

## L'essentiel en 3 lignes
- Chaque commande fait **une** chose : `cut` prend des colonnes, `sort` trie, `uniq` compte ou enlève les doublons, `tr` change des caractères. Le tube `|` les assemble.
- `uniq` ne voit que les doublons **qui se suivent** : toujours `sort` avant.
- `sort` trie du **texte** : pour des nombres, `-n`. Sinon, 10 passe avant 9.

## Fonctionnement
### L'enchaînement à connaître par cœur
```bash
cut -d' ' -f1 acces.log | sort | uniq -c | sort -rn | head
#   1. la colonne         2. regrouper  3. compter  4. classer  5. les premiers
```
Il répond à « quelles valeurs reviennent le plus ? » pour une adresse, un compte ou une page.

### Quel outil choisir ?
| Besoin | Outil |
|---|---|
| Une colonne, **un seul** caractère séparateur | `cut` |
| Des colonnes séparées par des espaces en nombre variable | `awk` : voir [[Bash_awk]] |
| Remplacer un **caractère** | `tr` |
| Remplacer un **mot** | `sed` : voir [[Bash_sed]] |
| Comparer deux listes triées | `comm` |
| Joindre deux fichiers sur une clé | `join`, ou `awk` |

### La langue change le tri
`sort` suit la langue du système. Avec `LC_ALL=C`, il suit la valeur des octets : les majuscules passent avant les minuscules [S2].
```bash
export LC_ALL=C        # en tête d'un script : même ordre sur toutes les machines
```
`sort`, `uniq`, `comm` et `join` doivent travailler dans la **même** langue, sinon `comm` et `join` annoncent un fichier mal trié.

## Aide-mémoire
### `cut`
| Besoin | Commande | Sur `a:b:c:d` |
|---|---|---|
| 2e champ | `cut -d: -f2` | `b` |
| Du 2e à la fin | `cut -d: -f2-` | `b:c:d` |
| 1er et 3e | `cut -d: -f1,3` | `a:c` |
| Tout sauf le 2e | `cut -d: -f2 --complement` | `a:c:d` |
| Changer le séparateur de sortie | `cut -d: -f1,2 --output-delimiter=' - '` | `a - b` |
| Caractères 2 à 4 | `cut -c2-4` | `:b:` |
| Écarter les lignes sans séparateur | `cut -s -d: -f2` | |

- Sans `-d`, le séparateur est la **tabulation**.
- `cut` ne change **pas** l'ordre : `-f3,1` rend `a:c`, comme `-f1,3` [S1]. Pour inverser : `awk`.
- Une ligne **sans** séparateur sort en entier. `-s` l'écarte.
- Deux espaces de suite font un champ **vide**. Les réduire avant : `tr -s ' '`.
- `-c` a compté en **octets** : `cut -c1` sur `été` a coupé le `é` en deux.

### `sort`
| Besoin | Option |
|---|---|
| Nombres | `-n` |
| Décroissant | `-r` |
| Tailles (`2K`, `500M`, `1G`) | `-h` |
| Versions, adresses IP (`v1.9`, `v1.10`) | `-V` |
| Sans la casse | `-f` |
| Sans doublon | `-u` |
| Dans le désordre | `-R` ; garde les doublons **ensemble** : préférer `shuf` |
| Vérifier qu'un fichier est trié | `-c` |
| Écrire dans le **même** fichier | `sort -o f f` |

### Trier sur une colonne
| Écriture | Clé de tri |
|---|---|
| `sort -t';' -k3,3n f` | La 3e colonne **seule**, en nombre |
| `sort -t';' -k2,2 -k3,3nr f` | La 2e, puis la 3e en décroissant |
| `sort -t';' -k3 f` | De la 3e colonne **à la fin de la ligne** |

`-k3` ne s'arrête pas à la 3e colonne [S2] : écrire `-k3,3`. `-s` garde l'ordre d'arrivée entre lignes égales.

### `uniq`
| Besoin | Commande |
|---|---|
| Une fois chaque ligne | `sort f \| uniq`, ou `sort -u f` |
| Compter | `sort f \| uniq -c` |
| Seulement celles qui sont en double | `sort f \| uniq -d` |
| Seulement celles qui sont **uniques** | `sort f \| uniq -u` |
| Sans la casse | `uniq -i` |
| Sans regarder la 1re colonne | `uniq -f1` |

Sans tri préalable, `b a b` reste `b a b` [S3]. Pour enlever les doublons **en gardant l'ordre** : `awk '!vu[$0]++'`.

### `tr`
| Besoin | Commande | Résultat |
|---|---|---|
| En majuscules | `tr '[:lower:]' '[:upper:]'` | `BONJOUR` |
| Une virgule en fin de ligne | `tr ',' '\n'` | Un élément par ligne |
| Supprimer | `tr -d '0-9'` | `a1b2` donne `ab` |
| Ne **garder** que | `tr -cd '0-9'` | `a1b2` donne `12` |
| Réduire les répétitions | `tr -s ' '` | Une seule espace |
| Enlever les retours Windows | `tr -d '\r'` | |

- `tr` remplace **caractère par caractère**, pas un mot : `tr chat dogs` change chaque `c` en `d`, chaque `h` en `o`, et ainsi de suite.
- `tr` ne lit pas de fichier : `tr … < f`.
- La version GNU travaille en octets. `tr é e` sur `été` a donné `eetee` : à ne pas employer sur des accents. Prendre `sed 's/é/e/g'`.

### `comm` : comparer deux listes triées
| Besoin | Commande |
|---|---|
| Seulement dans `a` | `comm -23 a b` |
| Seulement dans `b` | `comm -13 a b` |
| Dans **les deux** | `comm -12 a b` |

Les chiffres sont les colonnes à **cacher**. Les deux fichiers doivent être triés [S5] ; sinon : `comm -23 <(sort a) <(sort b)`.

### `paste` et `join`
| Besoin | Commande | Résultat |
|---|---|---|
| Deux fichiers côte à côte | `paste -d, a b` | `a1,b1` |
| Une colonne en une ligne | `paste -sd,` | `a,b,c` |
| Une **somme** à faire | `paste -sd+ \| bc` ° | `1+2+3` |
| Deux par ligne | `paste - -` | |
| Joindre sur la 1re colonne | `join a b` | Les clés communes |
| Garder aussi les absents du 2e fichier | `join -a2 a b` | |
| Autre séparateur | `join -t';' a b` | |

`paste` colle ligne à ligne, sans regarder le contenu [S6]. `join` compare une clé, et demande des fichiers triés sur elle [S7].

*° : `bc` n'est pas installé partout ; partie non exécutée.*

### Petits outils voisins
| Outil | Effet |
|---|---|
| `wc -l` | Compte les **fins de ligne** : un texte sans fin de ligne donne 0 |
| `head -5`, `tail -5` | Les premières, les dernières |
| `tail -n +2` ° | À partir de la 2e ligne : saute un titre |
| `tac` | Lignes à l'envers, la dernière d'abord |
| `rev` | Chaque ligne à l'envers |
| `nl` | Numérote |
| `shuf` | Mélange |
| `column -t` | Aligne en colonnes |

## Cas d'usage commentés
### Trier un CSV en gardant son titre
```bash
{ head -1 parc.csv; tail -n +2 parc.csv | sort -t';' -k3,3nr; } > trie.csv
```

### Dernier champ avec `cut`
`cut` ne sait pas compter depuis la fin. On retourne la ligne, on coupe, on la retourne :
```bash
echo /var/log/app/erreurs.log | rev | cut -d/ -f1 | rev      # erreurs.log
```
Pour un chemin, `basename` fait le travail.

### Un mot de passe au hasard
```bash
tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 20; echo
```
`-dc` supprime tout ce qui n'est **pas** dans la liste. Un gestionnaire de mots de passe reste préférable : [[Guide_KeePassXC]].

### Contrôler les écarts entre deux serveurs
```bash
comm -3 <(ssh srv1 'dpkg-query -W | sort') <(ssh srv2 'dpkg-query -W | sort')
```
`-3` cache ce qui est commun : il ne reste que les différences de paquets ou de version. *Non exécuté : il faut deux serveurs.*

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| 10 avant 9 | Tri de texte | `sort -n` |
| Des doublons restent | `uniq` sans `sort` | `sort \| uniq` |
| Fichier vidé | `sort f > f` | `sort -o f f` |
| Champ vide avec `cut` | Deux espaces de suite | `tr -s ' '`, ou `awk` |
| Toute la ligne sort | Le séparateur n'y est pas | `cut -s`, vérifier `-d` |
| `comm: file 1 is not in sorted order` | Non trié, ou autre langue | `LC_ALL=C sort` |
| Le tri ne suit pas la bonne colonne | `-k3` va jusqu'au bout | `-k3,3` |
| `tr` ne remplace pas le mot | Il travaille par caractère | `sed` |
| Deux lignes « identiques » comptées à part | Espace ou `\r` en fin de ligne | `cat -A f` pour les voir |

## Risques et attaques
- **Perte d'un fichier** : `sort f > f` le vide **avant** de le lire. Résultat constaté : 0 octet.
- **Comparaison faussée** : deux relevés triés dans deux langues donnent de faux écarts. Fixer `LC_ALL=C`.
- **Contrôle trop simple** : comparer les noms de comptes ne montre pas qu'un compte existant a **changé**. L'exercice le montre avec `www-data`, qui a reçu un vrai interpréteur de commandes.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Inventaire des comptes privilégiés, tenu à jour (mesure 5) | Essentiel | Recommandation | [S8] |
| `LC_ALL=C` en tête des scripts qui trient ou comparent | Essentiel | Avis | — |
| Comparaison mensuelle des comptes à une référence gardée hors du serveur | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** commandes exécutées sur Debian 13 (GNU coreutils 9.7) ; `tr` est décrit dans [S4]. **À VÉRIFIER** : les versions BSD de macOS, et les commandes marquées °.

## Exercice pratique en lab isolé
> Lab isolé uniquement : les deux relevés de comptes sont inventés.

But : trouver ce qui a changé entre deux relevés de comptes.
```bash
# comptes.sh : comparer deux relevés de comptes
cd "$(mktemp -d)"; export LC_ALL=C
cat > avant <<'P'
root:x:0:0:root:/root:/bin/bash
marie:x:1001:1001::/home/marie:/bin/bash
paul:x:1002:1002::/home/paul:/bin/zsh
www-data:x:33:33::/var/www:/usr/sbin/nologin
P
cat > apres <<'P'
root:x:0:0:root:/root:/bin/bash
marie:x:1001:1001::/home/marie:/bin/bash
www-data:x:33:33::/var/www:/bin/bash
support:x:0:0::/home/support:/bin/bash
P
echo "== par numéro de compte"
sort -t: -k3,3n apres | cut -d: -f1,3 --output-delimiter=' '
echo "== combien de comptes par interpréteur"
cut -d: -f7 apres | sort | uniq -c | sort -rn
echo "== disparus, puis nouveaux"
cut -d: -f1 avant | sort > a; cut -d: -f1 apres | sort > b
comm -23 a b; echo "--"; comm -13 a b
echo "== numéros en double"
cut -d: -f3 apres | sort | uniq -d
echo "== l'interpréteur a changé"
join -t: -o 0,1.7,2.7 <(sort -t: -k1,1 avant) <(sort -t: -k1,1 apres) | awk -F: '$2 != $3'
echo "== noms sur une ligne, en majuscules"
cut -d: -f1 apres | paste -sd, | tr '[:lower:]' '[:upper:]'
```
**Résultat obtenu lors de l'essai** (Debian 13, GNU coreutils 9.7)
```text
== par numéro de compte
root 0
support 0
www-data 33
marie 1001
== combien de comptes par interpréteur
      4 /bin/bash
== disparus, puis nouveaux
paul
--
support
== numéros en double
0
== l'interpréteur a changé
www-data:/usr/sbin/nologin:/bin/bash
== noms sur une ligne, en majuscules
ROOT,MARIE,WWW-DATA,SUPPORT
```

**Questions**
1. Quelles sont les deux alertes de ce relevé ?
2. Pourquoi `comm` ne suffisait-il pas ?
3. Pourquoi `-k3,3n` et non `-k3` ?

*Réponses :*
1. Le compte `support`, nouveau, a le numéro **0** : il a tous les droits de root. Et `www-data`, compte du serveur web, peut maintenant ouvrir une session.
2. Il ne comparait que les noms. `www-data` est dans les deux listes.
3. Pour trier sur la 3e colonne **seule**, en nombre. Sinon 1001 passerait avant 33.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_grep]]
- [[Bash_sed]]
- [[Bash_awk]]
- [[Bash_find_et_xargs]]
- [[PowerShell_filtrer_trier_regrouper]]
- [[Catalogue_Comptes_et_sessions]]

## Sources
- [S1] *cut(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/cut.1.en.html
- [S2] *sort(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/sort.1.en.html
- [S3] *uniq(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/uniq.1.en.html
- [S4] *tr(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/tr.1.en.html
- [S5] *comm(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/comm.1.en.html
- [S6] *paste(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/paste.1.en.html
- [S7] *join(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/join.1.en.html
- [S8] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
