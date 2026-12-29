---
id: SAV-13-069
titre: "Bash - copier, déplacer, supprimer avec cp, mv et rm"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "cp(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/cp.1.en.html
  - titre: "mv - GNU Coreutils"
    organisme: GNU
    version: "manuel en ligne"
    date: 2026-12-29
    url: https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html
  - titre: "rm - GNU Coreutils"
    organisme: GNU
    version: "manuel en ligne"
    date: 2026-12-29
    url: https://www.gnu.org/software/coreutils/manual/html_node/rm-invocation.html
  - titre: "bash(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/bash/bash.1.en.html
  - titre: "rsync(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/rsync/rsync.1.en.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : copier, déplacer, supprimer avec cp, mv et rm

## L'essentiel en 3 lignes
- `cp -a` copie **tout à l'identique** (droits, dates, liens). `cp -r` seul remet les dates à aujourd'hui.
- Par défaut, `cp` et `mv` **écrasent sans demander**, et `rm` ne passe par aucune corbeille.
- Trois réflexes : guillemets autour des variables, `--` avant les noms, essai avec `echo` avant une suppression.

## Fonctionnement
### Ce qui se passe vraiment
| Commande | Sur le même disque | Vers un autre disque |
|---|---|---|
| `cp` | Écrit un nouveau fichier | Idem |
| `mv` | Change seulement le **nom** : instantané, quelle que soit la taille | Copie, puis supprime l'original |
| `rm` | Retire le nom. L'espace est rendu quand plus rien n'utilise le fichier | — |
| `ln` | Ajoute un second nom au **même** contenu | Impossible sans `-s` |

Deux conséquences :
- **`rm` sur un journal ouvert ne libère pas la place** : le programme garde le fichier. Il faut le relancer. `lsof +L1` donne la liste.
- **Pour supprimer un fichier, c'est le droit d'écriture sur le dossier qui compte**, pas celui du fichier.

### Le dossier de destination change tout
| Commande | `dst` n'existe pas | `dst` existe déjà |
|---|---|---|
| `cp -r src dst` | Crée `dst`, avec le contenu de `src` | Crée **`dst/src`** |
| `cp -r src/. dst` | Crée `dst` | Verse le contenu dans `dst`, **fichiers cachés compris** |
| `cp -r src/* dst` | Erreur s'il y a plusieurs fichiers | Verse le contenu, **sans les fichiers cachés** |
| `cp -rT src dst` | Crée `dst` | Verse le contenu dans `dst` |

La même commande `cp -r src dst`, lancée deux fois, ne fait donc pas deux fois la même chose. `-T` (« la destination n'est pas un dossier de rangement ») supprime cette ambiguïté.

## Aide-mémoire
### `cp`
| Besoin | Commande | À savoir |
|---|---|---|
| Un fichier | `cp a.txt b.txt` | Écrase `b.txt` sans prévenir |
| Un dossier | `cp -r src dst` | Voir le tableau ci-dessus |
| **À l'identique** | `cp -a src dst` | Droits, dates, liens ; le propriétaire demande root |
| Garder droits et dates d'un fichier | `cp -p a b` | |
| Demander avant d'écraser | `cp -i a b` | |
| Ne jamais écraser | `cp --update=none a b` | Remplace `-n`, déclarée obsolète dans le manuel [S1] |
| Ne jamais écraser, **et le signaler** | `cp --update=none-fail a b` | Code d'erreur si un fichier est sauté |
| Seulement si plus récent | `cp -u a b` | |
| Garder l'ancien | `cp --backup=numbered a b` | L'ancien devient `b.~1~` |
| Copie de travail rapide | `cp conf{,.bak}` | Devient `cp conf conf.bak` |
| Plusieurs fichiers | `cp a.txt b.txt dossier/` | La barre finale évite de créer un fichier nommé `dossier` |
| Destination d'abord | `cp -t dossier a.txt b.txt` | Pratique avec `xargs` |
| Garder l'arborescence | `cp --parents src/x/a.txt dst` | Crée `dst/src/x/a.txt` |
| Voir ce qui est fait | `cp -v` | |
| Copie instantanée si le disque le permet | `cp --reflink=auto a b` | Btrfs, XFS |
| Les droits sans le contenu | `cp --attributes-only -p modele f` | |

**Liens symboliques** : `cp lien x` copie le **contenu** du fichier visé. `cp -r` et `cp -a` recopient le lien lui-même. Pour un dossier autonome, sans aucun lien : `cp -rL`.

### `mv`
| Besoin | Commande | À savoir |
|---|---|---|
| Renommer | `mv ancien nouveau` | **Écrase** `nouveau` s'il existe |
| Déplacer | `mv a.txt b.txt dossier/` | |
| Demander | `mv -i a b` | |
| Ne pas écraser | `mv -n a b` | Code 0 même si rien n'est déplacé : relire avec `-v` |
| Garder l'ancien | `mv --backup=numbered a b` | |
| Changer une extension | `for f in *.txt; do mv -- "$f" "${f%.txt}.md"; done` | |
| Remplacer un dossier **vide** par un autre | `mv -T d1 d2` | Sans `-T`, `d1` irait **dans** `d2` |

**Renommer en masse** sans boucle :

| Outil | Exemple | Où |
|---|---|---|
| `zmv` | `autoload zmv; zmv '(*).txt' '$1.md'` ; `-n` pour un essai | Zsh |
| `rename` | `rename 's/\.txt$/.md/' *.txt` ° ; `-n` pour un essai | Debian, paquet `rename` |

La commande `rename` d'autres distributions vient d'un autre projet et **s'écrit autrement** : lire son manuel avant.

### `rm`
| Besoin | Commande | À savoir |
|---|---|---|
| Un fichier | `rm f` | Définitif |
| Un dossier vide | `rmdir d` | Refuse s'il reste quelque chose : c'est une **sécurité** |
| Un dossier et son contenu | `rm -r d` | |
| Demander pour chacun | `rm -i *.log` | |
| Demander **une seule fois** | `rm -I *.log` | À partir de 4 fichiers, ou avec `-r` : bon compromis |
| Sans question ni erreur | `rm -f f` | Code 0 même si `f` n'existe pas |
| Nom qui commence par un tiret | `rm -- -f` ou `rm ./-f` | |
| Ne pas sortir du disque | `rm -r --one-file-system d` | Évite de vider un partage monté dedans |

`rm -rf /` est refusé par la version GNU : « it is dangerous to operate recursively on '/' ». **`rm -rf /*` ne l'est pas** : le shell a déjà transformé l'étoile en liste de dossiers.

### Les commandes voisines
| Besoin | Commande |
|---|---|
| Créer une arborescence | `mkdir -p projet/{src,doc,test/{unit,int}}` |
| Copier en fixant droits et dossiers | `install -D -m 640 conf /etc/app/conf` |
| Lien symbolique, remplacé s'il existe | `ln -sfn version-2 courant` |
| Lien physique | `ln a b` |
| Liens cassés | `find . -xtype l` |
| Où mène ce lien ? | `readlink -f lien` |
| Dossier temporaire sûr | `d=$(mktemp -d)` |
| Droits, taille en une ligne | `stat -c '%a %U %s %n' f` |
| Copier la date d'un autre | `touch -r modele f` |
| Fichier de taille donnée | `truncate -s 10M f` : 10 Mo annoncés, 0 occupé |

## Cas d'usage commentés
### Modifier un fichier de configuration sans risque
```bash
sudo cp -p /etc/app/conf{,.$(date +%F)}    # copie datée, mêmes droits
sudoedit /etc/app/conf
diff /etc/app/conf{.$(date +%F),}
```
Attention aux dossiers en `.d` (`sudoers.d`, `cron.d`) : une copie laissée là peut être **lue comme une vraie configuration**. La ranger ailleurs.

### Remplacer un fichier sans moment vide
```bash
generer > page.tmp && mv page.tmp page.html
```
Sur un même disque, `mv` remplace d'un coup : un lecteur voit l'ancienne page ou la nouvelle, jamais une moitié. Avec `generer > page.html`, la page est vide pendant la génération.

### Vider un dossier dont le nom est dans une variable
```bash
rm -rf -- "${DOSSIER:?DOSSIER est vide}"/*
```
Sans `:?`, une variable vide donnerait `rm -rf /*`. Essai : Bash s'arrête avec `DOSSIER: DOSSIER est vide`, et `rm` n'est pas lancé.

### `cp` ou `rsync` ?
| Situation | Outil |
|---|---|
| Petite copie locale | `cp -a` |
| Reprendre une copie coupée, voir ce qui changerait | `rsync -avn` puis `rsync -av` [S5] |
| Vers une autre machine | `rsync` ou `scp` |
| Garder deux dossiers identiques | `rsync -a --delete`, après essai avec `-n` |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `cp: -r not specified; omitting directory` | Dossier copié sans `-r` | `cp -a` |
| La copie se retrouve dans `dst/src` | `dst` existait | `cp -a src/. dst` |
| Il manque `.env` ou `.git` dans la copie | `src/*` ignore les fichiers cachés | `src/.` |
| `cannot remove 'avec': No such file` | Nom avec une espace, sans guillemets | `rm "$f"` |
| `rm: invalid option -- 't'` | Le nom commence par un tiret | `rm -- "$f"` |
| Fichier remplacé sans avertissement | `mv a b` avec `b` existant | `alias mv='mv -i'`, ou `--backup` |
| `Argument list too long` | Trop de fichiers pour une ligne | `find . -name '*.log' -delete`, après un essai avec `-print` |
| L'alias `cp -i` ne protège pas un script | Les alias n'y sont pas lus | Mettre l'option dans le script |
| Disque toujours plein après `rm` | Fichier encore ouvert | `lsof +L1`, relancer le service |

## Risques et attaques
- **Nom piégé** : un fichier nommé `-rf` ou `--reference=x` devient une **option** quand un script root écrit `rm *` ou `chown marie *`. Parade : `./*` ou `--`.
- **Lien symbolique piégé** : dans un dossier ouvert à tous comme `/tmp`, un script root qui écrit dans un nom prévisible peut être détourné vers un autre fichier. Parade : `mktemp`.
- **Effacement incomplet** : `rm` ne détruit pas le contenu, un outil de récupération peut le relire.
- **Effacement de traces** : la suppression de journaux par un intrus se contre en les envoyant ailleurs, au fil de l'eau.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Revoir les droits d'accès aux ressources sensibles (mesure 9) | Essentiel | Recommandation | [S6] |
| Sauvegarde testée avant toute suppression en masse | Essentiel | Avis | — |
| `--` ou `./` devant les noms, dans tout script | Essentiel | Avis | — |
| `${variable:?}` dans tout `rm -r` d'un script | Essentiel | Avis | — |
| `mktemp` pour les fichiers temporaires | Essentiel | Avis | — |
| Pas de `rm -rf` lancé en root à la main : `rm -rI` | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les commandes ont été exécutées avec GNU Coreutils 9.7 (Debian 13), sauf celles marquées ° — **À VÉRIFIER**. macOS et les BSD ont leurs propres versions : les options longues de GNU, comme `--backup`, n'y sont pas garanties. Les règles générales viennent des manuels de GNU [S2] [S3] et de Bash [S4].

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans un dossier temporaire.

But : ranger un dossier en désordre, avec des noms difficiles et un fichier qui existe déjà.
```bash
# ranger.sh : classer un dossier en désordre sans rien perdre
cd "$(mktemp -d)"; mkdir vrac; cd vrac
touch -- "rapport final.pdf" photo.JPG photo.jpg notes.txt archive.tar.gz -option.txt; echo A > notes.txt
mkdir -p ../range/{docs,images}; echo B > ../range/docs/notes.txt
echo "== à blanc"; for f in ./*.{pdf,txt}; do echo mv -n -- "$f" ../range/docs/; done
echo "== pour de vrai, avec copie de secours si le nom existe"
mv --backup=numbered -- ./*.{pdf,txt} ../range/docs/
shopt -s nocaseglob; mv -v -- ./*.jpg ../range/images/; shopt -u nocaseglob
echo "== résultat"; cd ..; find range vrac -type f | sort
echo "== contenu des deux notes"; head range/docs/notes.txt*
```
**Résultat obtenu lors de l'essai** (Debian 13, Bash 5.2)
```text
== à blanc
mv -n -- ./rapport final.pdf ../range/docs/
mv -n -- ./-option.txt ../range/docs/
mv -n -- ./notes.txt ../range/docs/
== pour de vrai, avec copie de secours si le nom existe
renamed './photo.JPG' -> '../range/images/photo.JPG'
renamed './photo.jpg' -> '../range/images/photo.jpg'
== résultat
range/docs/-option.txt
range/docs/notes.txt
range/docs/notes.txt.~1~
range/docs/rapport final.pdf
range/images/photo.JPG
range/images/photo.jpg
vrac/archive.tar.gz
== contenu des deux notes
==> range/docs/notes.txt <==
A

==> range/docs/notes.txt.~1~ <==
B
```

**Questions**
1. Qu'aurait donné `mv *.txt ../range/docs/`, sans `./` ni `--` ?
2. Où est passé l'ancien `notes.txt` ?
3. Pourquoi `archive.tar.gz` est-il resté ?

*Réponses :*
1. `-option.txt` aurait été lu comme une option, et `mv` aurait refusé. L'ancien `notes.txt` aurait été écrasé.
2. Il est devenu `notes.txt.~1~`, grâce à `--backup=numbered`.
3. Aucun motif ne le visait. Mieux vaut un reste visible qu'un fichier mal rangé.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_grep]]
- [[Bash_sed]]
- [[Catalogue_Fichiers_disques_droits]]
- [[Bases_de_Bash]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[PowerShell_fichiers_et_dossiers]]
- [[Bash_find_et_xargs]]

## Sources
- [S1] *cp(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/cp.1.en.html
- [S2] *mv - GNU Coreutils*, GNU, version manuel en ligne, 2026-12-29 — https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html
- [S3] *rm - GNU Coreutils*, GNU, version manuel en ligne, 2026-12-29 — https://www.gnu.org/software/coreutils/manual/html_node/rm-invocation.html
- [S4] *bash(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/bash/bash.1.en.html
- [S5] *rsync(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/rsync/rsync.1.en.html
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
