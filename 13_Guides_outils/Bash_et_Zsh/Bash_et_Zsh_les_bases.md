---
id: SAV-13-068
titre: "Bash et Zsh - les bases et les différences"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "bash(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/bash/bash.1.en.html
  - titre: "Zsh - Expansion"
    organisme: Zsh
    version: "manuel en ligne"
    date: 2026-12-29
    url: https://zsh.sourceforge.io/Doc/Release/Expansion.html
  - titre: "Zsh - Options"
    organisme: Zsh
    version: "manuel en ligne"
    date: 2026-12-29
    url: https://zsh.sourceforge.io/Doc/Release/Options.html
  - titre: "Zsh FAQ - How to get various things to work"
    organisme: Zsh
    version: "page consultée"
    date: 2026-12-29
    url: https://zsh.sourceforge.io/FAQ/zshfaq03.html
  - titre: "Command and Scripting Interpreter - Unix Shell (T1059.004)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1059/004/
  - titre: "Unsecured Credentials (T1552.003)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1552/003/
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash et Zsh : les bases et les différences

## L'essentiel en 3 lignes
- Avant de lancer un programme, le shell **transforme la ligne** : variables, jokers, accolades. Comprendre cette étape évite la plupart des surprises.
- Une règle vaut pour les deux shells : **mettre les variables entre guillemets doubles**, `"$f"`.
- **Zsh n'est pas un Bash plus joli** : tableaux qui commencent à 1, jokers sans résultat refusés, variables non découpées. Un script se lance avec le shell pour lequel il est écrit.

Cette fiche ouvre une série. Les commandes ont chacune la leur : [[Bash_cp_mv_rm]], [[Bash_grep]], [[Bash_sed]]. L'écriture de scripts est présentée dans [[Bases_de_Bash]].

## Fonctionnement
### Trois noms à distinguer
| | Rôle | Où |
|---|---|---|
| **Terminal** | La fenêtre | GNOME Terminal, Windows Terminal, PuTTY |
| **Shell** | Le programme qui lit la ligne et lance les commandes | `bash`, `zsh`, `dash` |
| **Commande** | Le programme lancé, ou une fonction interne du shell | `/usr/bin/ls` ; `cd` est interne |

| Shell | Où le trouve-t-on ? |
|---|---|
| **Bash** | Shell de connexion habituel sous Debian, Ubuntu, Red Hat |
| **Zsh** | À installer sous Debian ; courant sur macOS et Kali |
| **dash** | Derrière `/bin/sh` sous Debian : rapide, mais sans les ajouts de Bash |

`echo $0` donne le shell en cours. `type cd` dit si une commande est interne, un alias ou un fichier.

### Ce que le shell fait de votre ligne
Ordre simplifié, pour Bash [S1] :
```text
ligne tapée
  1. accolades      {a,b}.txt      → a.txt b.txt
  2. tilde          ~/doc          → /home/marie/doc
  3. variables, $(commande), $((calcul))
  4. découpage en mots             seulement si ce n'est PAS entre guillemets
  5. jokers         *.txt          → les fichiers qui existent
  6. guillemets retirés, puis lancement
```
Le programme ne voit que le **résultat**. `rm *.txt` ne reçoit jamais d'étoile, mais une liste de noms.

### Les guillemets

**Légende** : ✅ à employer · ⚠️ à éviter

| Écriture | Variables | Jokers | Découpage | Exemple | Résultat |
|---|---|---|---|---|---|
| `$v` | Oui | Oui | **Oui** (Bash) | `v="a b"` : deux mots | ⚠️ À éviter |
| `"$v"` | Oui | Non | Non | Un seul mot : `a b` | ✅ **À employer** |
| `'$v'` | Non | Non | Non | `$v`, tel quel | Motifs de `grep`, `sed`, `awk` |
| `\$` | — | — | — | Un seul caractère protégé | Au cas par cas |
| `$'a\tb'` | Non | Non | Non | Une vraie tabulation | Caractères spéciaux |

### Bash et Zsh, côte à côte
Les résultats de ce tableau ont été relevés avec Bash 5.2 et Zsh 5.9.

| Ligne | Bash | Zsh |
|---|---|---|
| `v="a b"; set -- $v; echo $#` | `2` : la valeur est découpée | `1` : elle ne l'est pas [S4] |
| `v='*.txt'; echo $v` | La liste des fichiers | `*.txt` |
| `a=(un deux trois); echo ${a[1]}` | `deux` : on compte depuis **0** | `un` : on compte depuis **1** |
| `echo $a` (tableau) | `un` | `un deux trois` |
| `echo *.zip`, sans fichier zip | `*.zip`, tel quel | **Erreur** : `no matches found` |
| `echo **/*.txt` | Un seul niveau, sauf `shopt -s globstar` | Tous les niveaux |
| `echo 'a\tb'` | `a\tb` | Une tabulation |
| `echo $((0.5+1))` | Erreur : entiers seulement | `1.5` |
| `${x^^}`, `${x,,}` : majuscules, minuscules | Oui | Erreur : `${(U)x}`, `${(L)x}` |
| `n=0; echo a \| while read l; do n=1; done; echo $n` | `0` : la boucle est dans un autre processus | `1` |
| `[[ abc =~ ^(a)[b] ]]` | Résultat dans `BASH_REMATCH` | Résultat dans `match` |
| `read -p "nom ? " n` | Pose la question | Erreur : `read "n?nom ? "` |
| `echo =ls` | `=ls` | `/usr/bin/ls` |

La dernière ligne explique un piège : dans Zsh, `[ a == b ]` échoue, car `==` y est vu comme `=` suivi d'une commande `=`. Employer `[ a = b ]`, ou les doubles crochets : `[[ $x == [ab] ]]`.

### Ce que `sh` ne connaît pas
Essais avec `dash`, le `/bin/sh` de Debian :

| Ligne | Résultat |
|---|---|
| `[[ $x == [ab] ]]` | `[[: not found` |
| `a=(1 2)` | `Syntax error: "(" unexpected` |
| `echo {1..3}` | `{1..3}`, tel quel |

Un script qui commence par `#!/bin/sh` n'a donc pas droit à ces écritures. Sinon : `#!/usr/bin/env bash`.

## Aide-mémoire
### Se déplacer dans la ligne
Mêmes touches dans Bash et dans Zsh en mode `emacs` (`bindkey -e`), sauf mention.

| Touche | Effet |
|---|---|
| `Ctrl-A`, `Ctrl-E` | Début, fin de ligne |
| `Ctrl-W` | Effacer le mot précédent |
| `Ctrl-U` | Bash : effacer jusqu'au **début**. Zsh : effacer **toute la ligne** |
| `Ctrl-K` | Effacer jusqu'à la fin |
| `Ctrl-Y` | Recoller ce qui a été effacé |
| `Alt-.` | Dernier argument de la commande précédente |
| `Ctrl-R` | Chercher dans l'historique |
| `Ctrl-L` | Nettoyer l'écran |
| `Ctrl-C`, `Ctrl-D`, `Ctrl-Z` | Interrompre, fin d'entrée, suspendre (`fg` pour reprendre) |
| `Tab` | Compléter |

### L'historique
| Écriture | Effet |
|---|---|
| `!!` | Toute la commande précédente : `sudo !!` |
| `!$` | Son dernier argument |
| `!ssh` | La dernière commande qui commence par `ssh` |
| `^ancien^nouveau` | Refaire en remplaçant une fois |
| `history 20` (Bash), `history -20` (Zsh) | Les 20 dernières |
| Espace devant la commande | Ne pas l'enregistrer, **si** `HISTCONTROL=ignorespace` (Bash) ou `setopt HIST_IGNORE_SPACE` (Zsh) |

Ces raccourcis `!` ne marchent qu'au clavier, pas dans un script. `!!` se relit avant d'être lancé : `shopt -s histverify` (Bash) ou `setopt HIST_VERIFY` (Zsh) l'affiche sans l'exécuter.

### Jokers
| Motif | Correspond à |
|---|---|
| `*` | N'importe quoi, sauf un point en tête |
| `?` | Un caractère |
| `[abc]`, `[0-9]`, `[!0-9]` | Un caractère de la liste, ou hors de la liste |
| `{a,b}`, `{1..5}`, `{01..12}` | Développé **même si rien n'existe** |
| `**/*.log` | Tous les niveaux : Zsh, ou Bash avec `globstar` |
| `*(.)`, `*(/)`, `*(om[1])` | Zsh seulement : fichiers, dossiers, le plus récent [S2] |
| `!(*.txt)` | Bash avec `shopt -s extglob` : tout sauf |

Les fichiers cachés sont ignorés par `*`. Pour les prendre : `shopt -s dotglob` (Bash) ou `*(D)` (Zsh).

### Variables
| Écriture | Résultat, avec `x=Bonjour` |
|---|---|
| `${#x}` | `7` : la longueur |
| `${x:0:3}` | `Bon` : trois caractères depuis le début |
| `${x/jour/soir}` | `Bonsoir` : un remplacement ; `//` pour tous |
| `${y:-defaut}` | `defaut` si `y` est vide, sans la modifier |
| `${y:=defaut}` | Idem, et `y` prend cette valeur |
| `${y:?message}` | **Arrête le script** si `y` est vide |

| Découper un chemin | Résultat, avec `p=/srv/data/archive.tar.gz` |
|---|---|
| `${p##*/}` | `archive.tar.gz` : le nom |
| `${p%/*}` | `/srv/data` : le dossier |
| `${p%.*}` | `/srv/data/archive.tar` : sans la dernière extension |
| `${p%%.*}` | `/srv/data/archive` : sans toutes les extensions |

Pour s'en souvenir : `#` coupe à gauche et `%` à droite, comme sur le clavier américain où `#` est à gauche de `$` et `%` à droite. Doublé, le signe coupe le plus possible.

### Enchaîner
| Écriture | Effet |
|---|---|
| `a ; b` | L'une puis l'autre, quoi qu'il arrive |
| `a && b` | `b` si `a` réussit |
| `a \|\| b` | `b` si `a` échoue |
| `a \| b` | La sortie de `a` devient l'entrée de `b` |
| `(cd /tmp; ls)` | Dans un sous-shell : on reste dans son dossier |
| `{ a; b; } > f` | Une seule redirection pour les deux |
| `a &` | En arrière-plan |

`a && b || c` n'est **pas** un « si, sinon » : `c` est aussi lancée si `b` échoue.

### Rediriger
| Écriture | Effet |
|---|---|
| `> f`, `>> f` | Écrire, ajouter |
| `2> f` | Les erreurs seulement |
| `> f 2>&1` | Tout dans `f` |
| `2>&1 > f` | **Piège** : les erreurs restent à l'écran |
| `&> f` | Tout, en Bash et Zsh, pas en `sh` |
| `< f` | Lire depuis un fichier |
| `<<< "texte"` | Lire une chaîne |
| `diff <(a) <(b)` | Comparer deux sorties, sans fichier temporaire |
| `a \| tee f` | À l'écran **et** dans `f` |
| `>\| f` | Écraser malgré `set -o noclobber` |

Les redirections se lisent de gauche à droite : `2>&1` veut dire « les erreurs vont là où la sortie va **en ce moment** ».

### Fichiers de réglage
| | Bash | Zsh |
|---|---|---|
| Session de connexion | `~/.bash_profile`, sinon `~/.profile` | `~/.zprofile` |
| Chaque fenêtre | `~/.bashrc` | `~/.zshrc` |
| Toujours, scripts compris | — | `~/.zshenv` |
| Historique | `~/.bash_history` | Selon `HISTFILE` |

**Un départ raisonnable**
```bash
# ~/.bashrc
HISTCONTROL=ignoreboth:erasedups     # ni doublons, ni lignes commençant par une espace
HISTSIZE=10000; HISTFILESIZE=20000
shopt -s histappend globstar         # garder l'historique de toutes les fenêtres ; ** récursif
alias ll='ls -lah' grep='grep --color=auto'
alias cp='cp -i' mv='mv -i'          # demander avant d'écraser
```
```bash
# ~/.zshrc
HISTFILE=~/.zsh_history; HISTSIZE=10000; SAVEHIST=20000
setopt HIST_IGNORE_SPACE HIST_IGNORE_ALL_DUPS SHARE_HISTORY HIST_VERIFY
bindkey -e                           # touches Ctrl-A, Ctrl-E…
autoload -Uz compinit && compinit    # complétion avancée
alias ll='ls -lah'
```
Sans `HISTFILE` ni `SAVEHIST`, Zsh ne garde rien d'une session à l'autre : `SAVEHIST` valait 0 lors de l'essai.

Les deux fichiers se chargent sans erreur à l'essai. **À VÉRIFIER** : les raccourcis de l'historique (`!!`, `!$`, `^a^b`) sont donnés d'après les manuels [S1] [S3], sans essai au clavier.

## Cas d'usage commentés
### Trouver de l'aide sans quitter le terminal
| Commande | Pour |
|---|---|
| `man ls` | Le manuel ; `/mot` pour chercher, `q` pour sortir |
| `ls --help` | Le résumé des options |
| `help cd` (Bash) | Les commandes internes |
| `type -a python3` | Tous les programmes de ce nom, dans l'ordre |
| `apropos mot` | Chercher dans les titres des manuels |

### Rejouer une ligne ratée sans danger
Mettre `echo` devant : le shell affiche la commande **après** transformation.
```bash
echo rm -- *.bak
```
Pour un script entier : `bash -n script.sh` contrôle l'écriture sans rien lancer, `bash -x script.sh` montre chaque ligne exécutée.

### Faire marcher un script Bash quand on utilise Zsh
Rien à changer : `bash script.sh`, ou la première ligne `#!/usr/bin/env bash`. L'erreur courante est `source script.sh`, qui le fait lire par **Zsh**.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `zsh: no matches found: https://…?id=1` | `?` pris pour un joker | Guillemets autour de l'adresse |
| `[: =: unary operator expected` | Variable vide sans guillemets | `[ "$v" = "" ]` |
| `command not found` après une affectation | Espaces autour du signe égal : `v = 1` | `v=1` |
| La variable changée dans une boucle est revenue à zéro | Tube vers `while`, en Bash | `while …; done < <(commande)` |
| Un tube « réussit » alors que la première commande a échoué | Seul le dernier code compte | `set -o pipefail` |
| `$'\r': command not found` | Script enregistré avec des fins de ligne Windows | `sed -i 's/\r$//' script.sh` |
| Un alias n'est pas vu par `sudo` | `sudo` cherche un programme | `alias sudo='sudo '` |

## Risques et attaques
- **Shell comme outil d'attaque** : présent partout, il sert à lancer la suite d'une intrusion [S5].
- **Secrets dans l'historique** : `~/.bash_history` est l'un des premiers fichiers lus par un intrus [S6].
- **Commande copiée d'une page web** : le texte collé peut différer de celui affiché, et se terminer par un retour à la ligne qui l'exécute.
- **`eval` et variables sans guillemets** : un nom de fichier bien choisi devient une commande.
- **Fichiers de réglage modifiés** : une ligne ajoutée à `.bashrc` s'exécute à chaque ouverture.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Encadrer `sudo` : groupe dédié, commandes et arguments précis (R38, R43) | Renforcé | Recommandation | [S7] |
| Variables toujours entre guillemets doubles | Essentiel | Avis | — |
| Aucun mot de passe sur la ligne de commande | Essentiel | Avis | — |
| Lignes copiées relues dans un éditeur avant d'être lancées | Essentiel | Avis | — |
| Première ligne du script qui nomme le bon shell | Essentiel | Avis | — |
| Surveiller les changements de `.bashrc`, `.profile`, `.zshrc` sur les serveurs | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans un dossier temporaire. Paquets : `bash`, `zsh`.

But : voir la même ligne donner deux résultats.
```bash
# deux_shells.sh : la même ligne, dans Bash puis dans Zsh
cd "$(mktemp -d)"; touch a.txt "b c.txt"
essai() { printf '%s\n' "\$ $1"; printf '   bash : %s\n' "$(bash -c "$1" 2>&1 | paste -sd'/')"; printf '   zsh  : %s\n' "$(zsh -fc "$1" 2>&1 | paste -sd'/')"; }
essai 'f="b c.txt"; ls $f'
essai 'f="b c.txt"; ls "$f"'
essai 't=(un deux trois); echo ${t[1]}'
essai 'echo *.zip'
essai 'n=0; printf "1\n2\n" | while read x; do n=$((n+1)); done; echo $n'
essai "echo 'a\\tb'"
```
**Résultat obtenu lors de l'essai** (Debian 13, Bash 5.2, Zsh 5.9 ; `/` remplace les retours à la ligne)
```text
$ f="b c.txt"; ls $f
   bash : ls: cannot access 'b': No such file or directory/ls: cannot access 'c.txt': No such file or directory
   zsh  : b c.txt
$ f="b c.txt"; ls "$f"
   bash : b c.txt
   zsh  : b c.txt
$ t=(un deux trois); echo ${t[1]}
   bash : deux
   zsh  : un
$ echo *.zip
   bash : *.zip
   zsh  : zsh:1: no matches found: *.zip
$ n=0; printf "1\n2\n" | while read x; do n=$((n+1)); done; echo $n
   bash : 0
   zsh  : 2
$ echo 'a\tb'
   bash : a\tb
   zsh  : a	b
```

**Questions**
1. Dans quel cas les guillemets donnent-ils le même résultat partout ?
2. `rm *.zip` sans aucun fichier zip : que se passe-t-il dans chaque shell ?
3. Comment écrire `n=$((n+1))` pour qu'il marche aussi en Bash après un tube ?

*Réponses :*
1. Toujours, et c'est la raison de les mettre d'office.
2. Bash lance `rm` avec le nom `*.zip`, et `rm` dit qu'il n'existe pas. Zsh s'arrête avant de lancer `rm`.
3. Éviter le tube : `while read x; do n=$((n+1)); done < <(printf "1\n2\n")`.

## Fiches liées
- [[Bash_cp_mv_rm]]
- [[Bash_grep]]
- [[Bash_sed]]
- [[Guide_Vim]]
- [[Bases_de_Bash]]
- [[Guide_tmux]]
- [[Catalogue_Systeme_et_processus]]
- [[PowerShell_pipeline_et_objets]]
- [[Bash_find_et_xargs]]
- [[Bash_awk]]
- [[Bash_cut_sort_uniq_tr]]
- [[Bash_redirections_et_tubes]]
- [[Bash_variables_tests_boucles]]
- [[Bash_processus_et_taches]]

## Sources
- [S1] *bash(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/bash/bash.1.en.html
- [S2] *Zsh - Expansion*, Zsh, version manuel en ligne, 2026-12-29 — https://zsh.sourceforge.io/Doc/Release/Expansion.html
- [S3] *Zsh - Options*, Zsh, version manuel en ligne, 2026-12-29 — https://zsh.sourceforge.io/Doc/Release/Options.html
- [S4] *Zsh FAQ - How to get various things to work*, Zsh, version page consultée, 2026-12-29 — https://zsh.sourceforge.io/FAQ/zshfaq03.html
- [S5] *Command and Scripting Interpreter - Unix Shell (T1059.004)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1059/004/
- [S6] *Unsecured Credentials (T1552.003)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1552/003/
- [S7] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
