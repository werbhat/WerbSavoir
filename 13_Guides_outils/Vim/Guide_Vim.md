---
id: SAV-13-072
titre: "Vim - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Vim
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Vim - Quick reference"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/quickref.txt.html
  - titre: "Vim - Cursor motions"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/motion.txt.html
  - titre: "Vim - Deleting, inserting, repeating"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/change.txt.html
  - titre: "Vim - Patterns and search"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/pattern.txt.html
  - titre: "Vim - Options"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/options.txt.html
  - titre: "Vim - Recovery and swap files"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/recover.txt.html
  - titre: "Vim - Starting Vim"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/starting.txt.html
  - titre: "Vim - Licence"
    organisme: Vim, vimhelp.org
    version: "aide de Vim"
    date: 2026-12-29
    url: https://vimhelp.org/uganda.txt.html
  - titre: "Vim - Download"
    organisme: Vim
    version: "9.2 (stable)"
    date: 2026-12-29
    url: https://www.vim.org/download.php
  - titre: "Suivi de sécurité - paquet vim"
    organisme: Debian
    version: "page consultée"
    date: 2026-12-29
    url: https://security-tracker.debian.org/tracker/source-package/vim
  - titre: "GTFOBins - vim"
    organisme: projet GTFOBins
    version: "page consultée"
    date: 2026-12-29
    url: https://gtfobins.github.io/gtfobins/vim/
  - titre: "sudo(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/sudo/sudo.8.en.html
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Vim : guide et aide-mémoire

## L'essentiel en 3 lignes
- Vim a plusieurs **modes** : on y entre en mode normal, où les lettres sont des **commandes**. `i` pour écrire, `Échap` pour revenir.
- Pour sortir : `Échap`, puis `:wq` (enregistrer et quitter) ou `:q!` (quitter **sans** enregistrer).
- Sa force tient en une phrase : **un verbe + un mouvement**. `d` supprime, `w` va au mot suivant : `dw` supprime un mot.

## Fonctionnement
### Pourquoi l'apprendre ?
`vi` ou Vim se trouve sur presque tous les serveurs Linux, les pare-feu et les boîtiers réseau, sans écran graphique. Savoir ouvrir, changer une ligne et sortir suffit au début.

| Programme | Où |
|---|---|
| `vi` | Sur presque tout système Unix ; souvent une version réduite de Vim |
| `vim.tiny` | Paquet `vim-tiny` de Debian : sans coloration, ni script |
| `vim` | Paquet complet |
| `view` | Vim en **lecture seule** |
| `vimdiff` | Comparer deux fichiers |
| `rvim` | Vim qui ne peut pas lancer de commandes du système |
| `vimtutor` | Leçon interactive, environ 30 minutes |

Vim est libre, et ses auteurs invitent à aider des enfants en Ouganda [S8]. La version stable est la **9.2** [S9] ; Debian 13 fournit la **9.1**.

### Les modes
```text
                 i a o I A O c
   ┌──────────┐ ───────────────► ┌───────────┐
   │  NORMAL  │                  │ INSERTION │   on écrit
   │ commandes│ ◄─────────────── └───────────┘
   └──────────┘      Échap
     │  │  ▲
   : │  │  └── Échap ◄── VISUEL (v, V, Ctrl-V)   on sélectionne
     ▼  └──────────────►
   LIGNE DE COMMANDE   :w  :q  :%s/a/b/g   /mot
```
**Perdu ? `Échap` deux fois** ramène toujours au mode normal.

### Verbe, nombre, mouvement
| Verbe | Sens |
|---|---|
| `d` | Supprimer (et garder en mémoire) |
| `c` | Changer : supprimer, puis écrire |
| `y` | Copier |
| `>`, `<` | Décaler à droite, à gauche |
| `gU`, `gu`, `g~` | Majuscules, minuscules, inverser |
| `=` | Refaire le retrait |

Le verbe **doublé** agit sur la ligne : `dd`, `yy`, `cc`, `>>`, `gUU`. Avec un nombre : `3dd`, `2>>`. Avec un mouvement : `dG` (jusqu'à la fin), `d$` (jusqu'au bout de la ligne), `dt=` (jusqu'au prochain `=`).

## Aide-mémoire
### Ouvrir, enregistrer, quitter
| Besoin | Commande |
|---|---|
| Ouvrir à la ligne 42 | `vim +42 f` |
| Ouvrir sur un motif | `vim +/motif f` |
| Lecture seule | `view f` ou `vim -R f` |
| Sans aucun réglage personnel | `vim -u NONE f` |
| Enregistrer | `:w` |
| Enregistrer ailleurs | `:w copie.txt` |
| Enregistrer et quitter | `:wq`, `:x` ou `ZZ` |
| Quitter sans enregistrer | `:q!` ou `ZQ` |
| Relire le fichier, perdre ses changements | `:e!` |
| Tout fermer sans enregistrer | `:qa!` |

`:x` et `ZZ` n'écrivent que si le texte a changé ; `:wq` écrit toujours, et change donc la date du fichier.

### Se déplacer [S2]
| Touche | Va |
|---|---|
| `h` `j` `k` `l` | Gauche, bas, haut, droite (les flèches aussi) |
| `w`, `b`, `e` | Mot suivant, précédent, fin du mot |
| `0`, `^`, `$` | Début de ligne, premier caractère, fin |
| `gg`, `G`, `42G` ou `:42` | Début, fin, ligne 42 |
| `f=`, `t=` | Sur le prochain `=` de la ligne, juste avant |
| `;`, `,` | Répéter `f` ou `t`, dans l'autre sens |
| `%` | Parenthèse, crochet ou accolade correspondante |
| `{`, `}` | Paragraphe précédent, suivant |
| `Ctrl-D`, `Ctrl-U` | Une demi-page plus bas, plus haut |
| `Ctrl-O`, `Ctrl-I` | Endroit précédent, suivant |
| Deux accents graves | Revenir d'où l'on vient |

### Écrire
| Touche | Écrit |
|---|---|
| `i`, `a` | Avant, après le curseur |
| `I`, `A` | Au début, à la **fin** de la ligne |
| `o`, `O` | Sur une nouvelle ligne, dessous, dessus |
| `R` | Par-dessus le texte |
| `rX` | Remplace un seul caractère par `X` |

### Modifier [S3]
| Besoin | Touches |
|---|---|
| Supprimer un caractère, un mot, la fin de ligne | `x`, `dw`, `D` |
| Supprimer, couper la ligne | `dd` |
| Copier la ligne, coller dessous, dessus | `yy`, `p`, `P` |
| **Dupliquer** la ligne | `yyp` |
| Descendre la ligne d'un cran | `ddp` |
| Inverser deux lettres | `xp` |
| Joindre la ligne suivante | `J` |
| Changer la casse d'une lettre | `~` |
| Ajouter 1, retirer 5 au nombre suivant | `Ctrl-A`, `5` puis `Ctrl-X` |
| **Annuler, refaire** | `u`, `Ctrl-R` |
| **Répéter** la dernière modification | `.` |

### Agir sur un objet entier
Le curseur peut être **n'importe où** dans l'objet. `i` prend l'intérieur, `a` prend aussi le contour.

| Touches | Avant | Après |
|---|---|---|
| `ciw`, puis `six` | `ligne cinq` | `ligne six` |
| `daw` | `ligne cinq` | `cinq` |
| `ci"`, puis `nouveau` | `"entre guillemets" fin` | `"nouveau" fin` |
| `di"` | `"entre guillemets" fin` | `"" fin` |
| `ci(`, puis `gamma` | `fonction(alpha, beta)` | `fonction(gamma)` |
| `da(` | `fonction(alpha, beta)` | `fonction` |

`dip` supprime un paragraphe, `dit` le contenu d'une balise.

### Chercher et remplacer [S4]
| Besoin | Commande |
|---|---|
| Chercher en avant, en arrière | `/mot`, `?mot` |
| Suivant, précédent | `n`, `N` |
| Le mot sous le curseur | `*` |
| Sans tenir compte des majuscules | `/mot\c` |
| Enlever la surbrillance | `:noh` |
| Remplacer dans la ligne | `:s/a/b/g` |
| **Dans tout le fichier** | `:%s/a/b/g` |
| Avec confirmation | `:%s/a/b/gc` |
| Lignes 2 à 4 | `:2,4s/a/b/g` |
| Un chemin | `:%s#/var/www#/srv/web#g` |
| Un mot entier | `:%s/\<port\>/PORT/g` |
| Avec des groupes | `:%s/\v(\w+)\=(\w+)/\2=\1/` |

`\v` rend les expressions proches de `grep -E`. Sans lui, `+`, `( )` et `|` demandent une barre oblique inverse.

### Agir sur beaucoup de lignes
| Besoin | Commande |
|---|---|
| Supprimer les lignes 2 à 4 | `:2,4d` |
| Supprimer celles qui contiennent un mot | `:g/mot/d` |
| Ne garder qu'elles | `:v/mot/d` |
| Ajouter un `;` à toutes les lignes | `:%norm A;` |
| Copier la ligne 1 à la fin | `:1t$` |
| Déplacer les lignes 2 et 3 à la fin | `:2,3m$` |
| Trier, sans doublons | `:sort u` |
| Passer le texte dans une commande | `:%!sort -r` |
| Insérer le résultat d'une commande | `:r !date` |
| Commenter 3 lignes | `Ctrl-V`, `2j`, `I`, `# `, `Échap` |
| Commenter les lignes 2 à 3 | `:2,3s/^/# /` |
| Convertir en fins de ligne Windows, Unix | `:set ff=dos`, `:set ff=unix`, puis `:w` |

### Sélection, mémoires, enregistrement de touches
| Besoin | Touches |
|---|---|
| Sélectionner des caractères, des lignes, un rectangle | `v`, `V`, `Ctrl-V` |
| Copier dans la mémoire `a`, coller | `"ayy`, `"ap` |
| Coller le dernier texte **copié**, pas supprimé | `"0p` |
| Voir les mémoires | `:reg` |
| Enregistrer une suite de touches dans `a` | `qa`, les touches, `q` |
| La rejouer, la rejouer 10 fois | `@a`, `10@a` |

### Fenêtres et fichiers
| Besoin | Commande |
|---|---|
| Couper l'écran | `:sp f`, `:vsp f` |
| Passer de l'un à l'autre | `Ctrl-W`, puis une flèche |
| Fichiers ouverts, suivant | `:ls`, `:bn` |
| Onglets | `:tabe f`, `gt` |
| Comparer | `vimdiff a b` ; `]c` différence suivante, `do` et `dp` pour prendre ou donner |
| Aide | `:help mot`, `Ctrl-]` pour suivre un lien |

### Les réglages utiles [S5]
```vim
" ~/.vimrc
set nocompatible
syntax on
filetype plugin indent on
set number                  " numéros de ligne
set ignorecase smartcase    " majuscules ignorées, sauf si on en tape une
set incsearch hlsearch      " chercher en tapant, surligner
set expandtab shiftwidth=4 softtabstop=4   " espaces à la place des tabulations
set scrolloff=3             " garder 3 lignes visibles autour du curseur
set wildmenu                " choix affichés avec Tab
set nomodeline              " ne pas obéir aux réglages écrits dans les fichiers
autocmd FileType yaml setlocal shiftwidth=2 softtabstop=2
autocmd FileType make setlocal noexpandtab
```
Un réglage pour la séance seulement : `:set number`. Son état : `:set number?`. Le contraire : `:set nonumber`.

## Cas d'usage commentés
### Modifier un fichier du système
```bash
sudoedit /etc/hosts          # ou : sudo -e /etc/hosts
```
`sudoedit` ouvre une **copie**, avec vos droits et vos réglages, puis la remet en place [S12]. Avec `sudo vim`, tout l'éditeur tourne en root, extensions comprises.

Fichier déjà ouvert, puis « lecture seule » à l'enregistrement :
```vim
:w !sudo tee % > /dev/null
```
`%` désigne le fichier. Vim propose ensuite de le recharger.

### Le message « Found a swap file »
Vim garde un fichier `.nom.swp` pendant l'édition [S6]. Le message veut dire : quelqu'un l'édite **en ce moment**, ou une séance a été coupée.

| Situation | Choix |
|---|---|
| Le processus indiqué tourne encore | `Q` : quitter, ou ouvrir en lecture seule |
| Séance coupée | `R` : récupérer, enregistrer sous un autre nom, comparer |
| Rien à récupérer | `D` : supprimer le fichier d'échange |

### Coller sans escalier
Un texte collé dans un terminal peut se décaler à chaque ligne : Vim refait le retrait. `:set paste` avant, `:set nopaste` après. Les terminaux récents l'évitent souvent d'eux-mêmes.

### Répéter au lieu de refaire
Changer `ancien` en `nouveau`, mais pas partout : `/ancien`, puis `cgn`, `nouveau`, `Échap`. Ensuite `.` change le suivant, et `n` le saute.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Impossible de quitter | Mode insertion | `Échap`, puis `:q!` |
| Des lettres font n'importe quoi | Mode normal | `u` pour annuler, puis `i` |
| L'écran ne répond plus | `Ctrl-S` a gelé le terminal | `Ctrl-Q` |
| Vim a disparu | `Ctrl-Z` l'a suspendu | `fg` |
| `enregistrement @a` en bas | `q` tapé par erreur | `q` |
| `E37: No write since last change` | Changements non enregistrés | `:w`, ou `:q!` |
| `E45: 'readonly' option is set` | Droits insuffisants | `sudoedit` |
| Les flèches écrivent `A`, `B` | Mode compatible avec `vi`, ou `vim.tiny` | `:set nocompatible`, ou le paquet `vim` |
| `^M` à chaque fin de ligne | Fichier Windows mal reconnu | `:%s/\r$//` |
| Le mauvais éditeur s'ouvre avec `crontab -e` | Variable `EDITOR` | `export EDITOR=vim`, ou `update-alternatives --config editor` |

## Risques et attaques
- **Vim lancé avec `sudo`** : `:!sh` ouvre un shell. Autoriser `vim` en root dans `sudoers` donne donc **tous les droits** [S11]. Parade : `sudoedit`.
- **Fichier piégé** : une ligne de réglage dans un fichier (*modeline*) est lue à l'ouverture. Des failles sont passées par là. Debian la désactive dans sa configuration ; à l'essai, `set modeline` suffit à la réactiver.
- **Failles de l'éditeur** : au 29/12/2026, Debian suit **49 failles ouvertes** pour le paquet `vim`, toutes versions de Debian confondues [S10]. Beaucoup supposent d'ouvrir un fichier préparé.
- **Copies oubliées** : `.config.php.swp` ou `config.php~` dans un site web peuvent livrer le code et les mots de passe.
- **Extensions** : un module Vim exécute du code avec vos droits. En installer peu, depuis leur source.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Encadrer `sudo` : commandes et arguments précis (R38, R43) | Renforcé | Recommandation | [S13] |
| `sudoedit`, jamais `vim` dans `sudoers` | Essentiel | Avis | [S11] |
| `set nomodeline` | Essentiel | Avis | — |
| Vim tenu à jour avec le système | Essentiel | Avis | [S10] |
| Refus de servir `*.swp`, `*~` et `*.bak` sur le serveur web | Essentiel | Avis | — |
| Aucun fichier d'origine inconnue ouvert en root | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les commandes de modification, d'objets, de remplacement et sur plusieurs lignes ont été exécutées avec Vim 9.1, sans réglage personnel ; le `.vimrc` se charge sans erreur. **À VÉRIFIER** : les touches qui demandent un écran (fenêtres, onglets, récupération) viennent de l'aide de Vim [S1] [S7].

## Exercice pratique en lab isolé
> Lab isolé uniquement : le fichier est un exemple, dans un dossier temporaire.

But : corriger un fichier avec le moins de touches possible. Le script **rejoue des touches** pour contrôler la réponse ; faites-le d'abord à la main.

Il faut : supprimer la première ligne, passer le port de 80 à 443, changer le nom d'hôte, ne garder que `alpha`, renommer `utilisateur` en `compte`, ajouter un compte `claire`.
```bash
# vim_exercice.sh : rejouer des touches et vérifier le résultat
cd "$(mktemp -d)"; cat > serveur.conf <<'C'
# A SUPPRIMER
port=80
hote="ancien.lab"
liste(alpha, beta)
utilisateur=marie
utilisateur=paul
C
cp serveur.conf avant.conf
{ printf 'dd'                      # supprime la 1re ligne
  printf '/port\r'; printf '363\001'     # cherche port, ajoute 363 au nombre : Ctrl-A
  printf 'jci"nouveau.lab\033'     # ligne suivante, change entre guillemets
  printf 'jci(alpha\033'           # change entre parenthèses
  printf ':%%s/^utilisateur/compte/\r' # remplace partout
  printf 'Gyyp'; printf 'f=lCclaire\033'  # duplique la dernière ligne, change après =
  printf ':wq\r'; } > touches
TERM=xterm vim -Nu NONE -i NONE -n -s touches serveur.conf >/dev/null 2>&1
cat serveur.conf
```
**Résultat obtenu lors de l'essai** (Debian 13, Vim 9.1)
```text
port=443
hote="nouveau.lab"
liste(alpha)
compte=marie
compte=paul
compte=claire
```

**Questions**
1. `363` suivi de `Ctrl-A` : pourquoi 363 ?
2. `ci"` marche alors que le curseur n'est pas entre les guillemets. Pourquoi ?
3. Que fait `f=lC` ?

*Réponses :*
1. `Ctrl-A` **ajoute** : 80 + 363 = 443. C'est un exercice ; dans la vraie vie, `cw443` est plus naturel.
2. Vim cherche les prochains guillemets **de la même ligne**.
3. Aller sur le `=`, avancer d'un caractère, changer jusqu'à la fin de la ligne.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_sed]]
- [[Bash_grep]]
- [[Guide_tmux]]
- [[Guide_Git]]
- [[Durcissement_d_un_serveur_Linux]]

## Sources
- [S1] *Vim - Quick reference*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/quickref.txt.html
- [S2] *Vim - Cursor motions*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/motion.txt.html
- [S3] *Vim - Deleting, inserting, repeating*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/change.txt.html
- [S4] *Vim - Patterns and search*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/pattern.txt.html
- [S5] *Vim - Options*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/options.txt.html
- [S6] *Vim - Recovery and swap files*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/recover.txt.html
- [S7] *Vim - Starting Vim*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/starting.txt.html
- [S8] *Vim - Licence*, Vim, vimhelp.org, version aide de Vim, 2026-12-29 — https://vimhelp.org/uganda.txt.html
- [S9] *Vim - Download*, Vim, version 9.2 (stable), 2026-12-29 — https://www.vim.org/download.php
- [S10] *Suivi de sécurité - paquet vim*, Debian, version page consultée, 2026-12-29 — https://security-tracker.debian.org/tracker/source-package/vim
- [S11] *GTFOBins - vim*, projet GTFOBins, version page consultée, 2026-12-29 — https://gtfobins.github.io/gtfobins/vim/
- [S12] *sudo(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/sudo/sudo.8.en.html
- [S13] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
