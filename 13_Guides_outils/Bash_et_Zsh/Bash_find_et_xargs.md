---
id: SAV-13-080
titre: "Bash - trouver des fichiers avec find et xargs"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "find(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/findutils/find.1.en.html
  - titre: "xargs(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/findutils/xargs.1.en.html
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
  - titre: "File and Directory Discovery (T1083)"
    organisme: MITRE ATT&CK
    version: "1.7"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1083/
  - titre: "Abuse Elevation Control Mechanism - Setuid and Setgid (T1548.001)"
    organisme: MITRE ATT&CK
    version: "2.0"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1548/001/
  - titre: "GTFOBins - find"
    organisme: projet GTFOBins
    version: "page consultée"
    date: 2026-12-29
    url: https://gtfobins.github.io/gtfobins/find/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : trouver des fichiers avec find et xargs

## L'essentiel en 3 lignes
- `find dossier tests action` : `find` descend dans tout le dossier, garde ce qui passe les **tests**, puis fait l'**action**.
- Pour agir sur le résultat : `-exec commande {} +`, ou `-print0 | xargs -0`. Jamais `| xargs` seul : une **espace** dans un nom le casse.
- L'**ordre compte** : `-delete` placé avant `-name` efface **tout**. Toujours lancer d'abord la commande sans `-delete`.

## Fonctionnement
### Lire une commande `find`
```bash
find /var/log  -type f -name '*.log' -mtime +30  -print
#    départ    ───────── tests ────────────────  action
```
`find` lit les tests **de gauche à droite**, pour chaque fichier. Entre deux tests, il y a un « et ». Dès qu'un test échoue, il passe au fichier suivant.

| Lien | Écriture |
|---|---|
| Et | Rien, ou `-a` |
| Ou | `-o` |
| Non | `!`, ou `-not` |
| Regrouper | `\( … \)` : parenthèses protégées du shell |

### Les deux pièges de l'ordre
| Écrit | Effet obtenu |
|---|---|
| `find t -name '*.tmp' -delete` | Efface les `.tmp` |
| `find t -delete -name '*.tmp'` | Efface **tout le dossier**, `t` compris |
| `find src -name '*.txt' -o -name '*.LOG' -print` | N'affiche **que** les `.LOG` |
| `find src \( -name '*.txt' -o -name '*.LOG' \) -print` | Affiche les deux |

« Et » passe avant « ou » : sans parenthèses, `-print` ne s'applique qu'au second test. Sans aucune action, `find` affiche tout le résultat [S1].

### Mettre le motif entre apostrophes
`find . -name *.txt` laisse le **shell** remplacer `*.txt` d'abord. S'il y a un seul fichier `.txt` ici, `find` ne cherche que ce nom. S'il y en a deux, il s'arrête : `paths must precede expression`. Toujours écrire `'*.txt'`.

## Aide-mémoire
### Par nom et par type
| Besoin | Test |
|---|---|
| Nom exact ou joker | `-name '*.log'` |
| Sans la casse | `-iname '*.log'` |
| Sur le chemin entier | `-path '*/cache/*'` |
| Expression régulière, sur le chemin **entier** | `-regextype posix-extended -regex '.*/[ab].*\.txt'` |
| Fichier, dossier, lien | `-type f`, `-type d`, `-type l` |
| Lien **cassé** | `-xtype l` |
| Vide (fichier ou dossier) | `-empty` |

### Par date
| Besoin | Test |
|---|---|
| Modifié il y a **plus de** 30 jours | `-mtime +30` |
| Modifié depuis moins de 24 h | `-mtime -1` |
| Entre 24 et 48 h | `-mtime 1` |
| Depuis moins de 5 minutes | `-mmin -5` |
| Depuis une date | `-newermt '2026-12-01'` |
| Plus récent qu'un autre fichier | `-newer reference` |

`-mtime` compte en tranches de 24 heures, et **oublie les fractions** [S1]. `-mtime +1` veut donc dire « au moins **deux** jours ». Un fichier de 26 heures n'y répond pas ; il répond à `-mtime +0`.

### Par taille
| Besoin | Test |
|---|---|
| Plus de 100 Mio | `-size +100M` |
| Moins de 5 octets | `-size -5c` |

La taille est **arrondie à l'unité supérieure**. `-size -1k` ne trouve donc que les fichiers **vides** : tout fichier d'un octet compte pour 1 k. Pour une petite taille, employer `c` (octets).

### Par droits et propriétaire
| Besoin | Test |
|---|---|
| Modifiable par **tous** | `-perm -o+w` |
| Programme **SUID** | `-perm -4000` |
| Exécutable par son propriétaire | `-perm /u+x` |
| Exactement 644 | `-perm 644` |
| D'un compte | `-user marie` |
| Dont le propriétaire **n'existe plus** | `-nouser` |

`-perm -mode` : **tous** ces droits. `-perm /mode` : **au moins un**.

### Limiter la recherche
| Besoin | Écriture |
|---|---|
| Sans descendre | `-maxdepth 1`, à placer **en premier** |
| Rester sur le même disque | `-xdev` |
| **Ignorer** un dossier, sans y entrer | `-name .git -prune -o -type f -print` |
| Écarter du résultat, mais y entrer quand même | `-not -path '*/.git/*'` |
| S'arrêter au premier | `-print -quit` |
| Cacher « Permission denied » | `2>/dev/null` à la fin |

`-prune` se lit : « si c'est `.git`, ne pas entrer ; **sinon**, si c'est un fichier, l'afficher ». Il est plus rapide que `-not -path` sur un gros dossier.

### Agir
| Action | Effet |
|---|---|
| `-print` | Affiche (par défaut) |
| `-print0` | Affiche, séparé par un octet nul : pour `xargs -0` |
| `-printf '%s %p\n'` | Affiche au format voulu |
| `-ls` | Comme `ls -l` |
| `-exec cmd {} \;` | Lance `cmd` **une fois par fichier** |
| `-exec cmd {} +` | Lance `cmd` avec **beaucoup** de fichiers à la fois |
| `-execdir cmd {} \;` | Idem, depuis le dossier du fichier : plus sûr [S1] |
| `-ok cmd {} \;` | Demande avant chaque fichier |
| `-delete` | Efface |

Mesure sur 2 000 petits fichiers : **1,37 s** avec `\;`, **0,03 s** avec `+`.

| Code `-printf` | Sens | Code | Sens |
|---|---|---|---|
| `%p` | Chemin | `%s` | Taille en octets |
| `%f` | Nom seul | `%m` | Droits en chiffres |
| `%TY-%Tm-%Td` | Date | `%u` | Propriétaire |
| `%T@` | Date en secondes, pour trier | `%l` | Cible d'un lien ° |

*° : non exécuté.*

### `xargs` : passer une liste à une commande
| Option | Effet | Exemple |
|---|---|---|
| `-0` | Séparateur : octet nul | `find … -print0 \| xargs -0 ls` |
| `-r` | Ne rien lancer si la liste est **vide** | `… \| xargs -0 -r rm --` |
| `-n 2` | Deux éléments par appel | `seq 5 \| xargs -n2 echo` |
| `-I{}` | Un élément par appel, à placer où l'on veut | `… \| xargs -I{} cp {} /sauve/` |
| `-P 4` | Quatre appels **en même temps** | `… \| xargs -0 -P4 -n1 gzip` |
| `-t` | Affiche chaque commande | |
| `-d '\n'` | Une ligne = un élément | Liste faite à la main |

Sans `-r`, `xargs` lance la commande **une fois à vide** (vérifié avec GNU).

`xargs` rend le code **123** si une commande a échoué.

### `-exec` ou `xargs` ?
| Besoin | Choix |
|---|---|
| Cas courant | `find … -exec cmd {} +` |
| En parallèle | `find … -print0 \| xargs -0 -P4` |
| La liste ne vient pas de `find` | `xargs` |
| Plusieurs commandes par fichier | `-exec sh -c '…' _ {} +`, voir ci-dessous |

## Cas d'usage commentés
### Les plus gros fichiers, les plus récents
```bash
find /var -xdev -type f -printf '%s %p\n' 2>/dev/null | sort -rn | head          # les plus gros
find /etc -type f -printf '%T@ %TY-%Tm-%Td %p\n' | sort -rn | head | cut -d' ' -f2-   # les derniers modifiés
```

### Plusieurs commandes par fichier
```bash
find photos -name '*.jpeg' -exec sh -c '
  for f; do
    mv -- "$f" "${f%.jpeg}.jpg"
  done' _ {} +
```
- `for f` sans `in` parcourt les arguments reçus.
- `_` occupe la place de `$0`.
- Ne **jamais** écrire `sh -c 'mv {} …'` : voir *Risques et attaques*.

### Remplacer un texte dans tout un projet
```bash
grep -rlZ 'ancien.exemple' site/ | xargs -0 -r sed -i.bak 's/ancien\.exemple/nouveau.exemple/g'
```
`-l` ne donne que les noms, `-Z` les sépare par un octet nul. Voir [[Bash_grep]] et [[Bash_sed]].

### Contrôler les droits d'un serveur
```bash
find / -xdev -type f -perm -4000 -printf '%u %m %p\n' 2>/dev/null | sort > suid-$(date +%F)
find / -xdev -type f -perm -o+w -not -path '/proc/*' 2>/dev/null
find / -xdev \( -nouser -o -nogroup \) 2>/dev/null
```
Garder la première liste, et la comparer le mois suivant avec `diff` : un programme SUID **nouveau** doit s'expliquer.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `paths must precede expression` | Motif sans apostrophes | `'*.txt'` |
| `cannot access 'src/b'` | Espace dans le nom | `-print0 \| xargs -0` |
| `unmatched single quote` | Apostrophe dans un nom | Idem |
| `missing argument to -exec` | `\;` ou `+` oublié | L'ajouter, avec une espace avant |
| Les `-o` n'affichent que la moitié | Priorité du « et » | `\( … \)` |
| Un fichier de 26 h absent de `-mtime +1` | Fractions oubliées | `-mmin +1440` |
| `-size -1M` ne trouve que des vides | Arrondi supérieur | `-size -1048576c` |
| Commande lancée sans fichier | Liste vide | `xargs -r` |
| `-printf` refusé sur macOS | Option de GNU | `-exec stat` |

## Risques et attaques
- **Nom de fichier piégé** : un fichier peut s'appeler `x;id`. Avec `xargs -I{} sh -c 'echo {}'`, le nom devient du **code** : lors de l'essai, `id` a bien été exécuté. Avec `sh -c 'echo "$1"' _ {}`, le nom reste un texte.
- **Nom qui commence par un tiret** : `-rf` peut être pris pour une option. `find` met le dossier devant (`./-rf`) ; ailleurs, ajouter `--`.
- **`-exec` lancé par root** dans un dossier où d'autres écrivent : entre le test et l'action, le fichier peut être remplacé. Le manuel conseille `-execdir` [S1] ; celui de `xargs` renvoie au même conseil [S2].
- **Exploration par un intrus** : chercher des fichiers intéressants est une étape courante d'une attaque [S4]. La recherche des programmes **SUID** aussi, car ils s'exécutent avec les droits de leur propriétaire [S5].
- **`sudo find`** : autoriser `find` par `sudo` revient à donner **tous** les droits, puisqu'il sait lancer d'autres programmes [S6].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Limiter les exécutables SUID et SGID (R57) | Essentiel | Recommandation | [S3] |
| `-execdir` plutôt que `-exec` dans un dossier partagé | Renforcé | Recommandation | [S1] |
| `-print0` et `xargs -0 -r` dans tout script | Essentiel | Avis | — |
| Essai sans `-delete` avant toute suppression | Essentiel | Avis | — |
| Liste des SUID comparée chaque mois | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** commandes exécutées sur Debian 13 (GNU findutils 4.10). **À VÉRIFIER** : macOS et BSD, non essayés.

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans un dossier temporaire neuf.

But : purger de vieux journaux en protégeant un dossier, malgré un nom avec une espace.
```bash
# purge_sure.sh : chercher, relire, archiver, puis supprimer
cd "$(mktemp -d)"
mkdir -p journaux/web journaux/.garde
echo un > "journaux/web/acces ancien.log"; echo deux > journaux/web/acces.log
echo trois > journaux/.garde/preuve.log;   echo quatre > journaux/notes.txt
touch -d '40 days ago' "journaux/web/acces ancien.log" journaux/.garde/preuve.log

echo "== 1. la liste : .log de plus de 30 jours, sauf .garde"
find journaux -name .garde -prune -o -type f -name '*.log' -mtime +30 -print0 > liste.nul
tr '\0' '\n' < liste.nul

echo "== 2. le piège des espaces"
tr '\0' '\n' < liste.nul | xargs ls 2>&1 | wc -l

echo "== 3. archiver cette liste, puis relire l'archive"
tar --null -T liste.nul -czf anciens.tgz && tar -tzf anciens.tgz

echo "== 4. supprimer exactement cette liste"
xargs -0 -r rm -v -- < liste.nul

echo "== 5. ce qui reste"
find journaux -type f | sort

echo "== 6. fichiers modifiables par tous"
chmod 666 journaux/notes.txt
find journaux -type f -perm -o+w -printf '%m %p\n'
```
**Résultat obtenu lors de l'essai** (Debian 13, GNU findutils 4.10)
```text
== 1. la liste : .log de plus de 30 jours, sauf .garde
journaux/web/acces ancien.log
== 2. le piège des espaces
2
== 3. archiver cette liste, puis relire l'archive
journaux/web/acces ancien.log
== 4. supprimer exactement cette liste
removed 'journaux/web/acces ancien.log'
== 5. ce qui reste
journaux/.garde/preuve.log
journaux/notes.txt
journaux/web/acces.log
== 6. fichiers modifiables par tous
666 journaux/notes.txt
```

**Questions**
1. Pourquoi l'étape 2 donne-t-elle 2 lignes pour un seul fichier ?
2. Pourquoi ranger la liste dans un fichier, au lieu de relancer `find` avec `-delete` ?
3. Le fichier `preuve.log` a 40 jours. Pourquoi est-il toujours là ?

*Réponses :*
1. `xargs` a coupé à l'espace : `ls` a cherché deux noms, et affiché deux erreurs.
2. Pour supprimer **exactement** ce qui a été archivé. Entre deux `find`, un fichier de plus aurait pu passer les 30 jours.
3. `-name .garde -prune` empêche `find` d'entrer dans ce dossier.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_cp_mv_rm]]
- [[Bash_grep]]
- [[Bash_awk]]
- [[Bash_cut_sort_uniq_tr]]
- [[PowerShell_fichiers_et_dossiers]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Catalogue_Fichiers_disques_droits]]
- [[Bash_redirections_et_tubes]]
- [[Bash_variables_tests_boucles]]
- [[Bash_processus_et_taches]]

## Sources
- [S1] *find(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/findutils/find.1.en.html
- [S2] *xargs(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/findutils/xargs.1.en.html
- [S3] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
- [S4] *File and Directory Discovery (T1083)*, MITRE ATT&CK, version 1.7, 2026-12-29 — https://attack.mitre.org/techniques/T1083/
- [S5] *Abuse Elevation Control Mechanism - Setuid and Setgid (T1548.001)*, MITRE ATT&CK, version 2.0, 2026-12-29 — https://attack.mitre.org/techniques/T1548/001/
- [S6] *GTFOBins - find*, projet GTFOBins, version page consultée, 2026-12-29 — https://gtfobins.github.io/gtfobins/find/
