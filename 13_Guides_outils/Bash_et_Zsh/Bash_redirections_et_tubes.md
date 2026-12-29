---
id: SAV-13-083
titre: "Bash - redirections et tubes"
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
  - titre: "tee(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/tee.1.en.html
  - titre: "mktemp(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/mktemp.1.en.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Command and Scripting Interpreter - Unix Shell (T1059.004)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1059/004/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : redirections et tubes

## L'essentiel en 3 lignes
- Un programme a une entrée (0), une sortie (1) et une sortie **d'erreurs** (2). `>` ne prend que la 1 : les erreurs restent à l'écran.
- Pour tout garder : `commande > f 2>&1`, dans **cet ordre**.
- Un tube rend le code de la **dernière** commande : l'échec des autres est caché. `set -o pipefail` corrige cela.

## Fonctionnement
### Les trois canaux
| Numéro | Nom | Par défaut | Pour |
|---|---|---|---|
| 0 | Entrée (`stdin`) | Clavier | Les données lues |
| 1 | Sortie (`stdout`) | Écran | Le **résultat** |
| 2 | Erreurs (`stderr`) | Écran | Les messages, l'avancement |

Séparer 1 et 2 permet d'enregistrer un résultat **propre** tout en voyant les erreurs. Dans ses propres scripts, écrire les messages avec `echo "…" >&2`.

### Redirection ou tube ?
| | Redirection `>` | Tube `\|` |
|---|---|---|
| Relie | Une commande et un **fichier** | Deux **commandes** |
| Exemple | `ls > liste.txt` | `ls \| wc -l` |
| Piège | `ls > wc` crée un fichier nommé `wc` | `\|` ne transporte pas les erreurs |

Les commandes d'un tube tournent **en même temps**. La première s'arrête quand la suivante n'écoute plus : `yes | head -1` finit aussitôt.

### L'ordre des redirections
Elles se lisent de gauche à droite. `2>&1` veut dire « les erreurs vont là où la sortie va **en ce moment** ».

| Écrit | Étape 1 | Étape 2 | Résultat |
|---|---|---|---|
| `> f 2>&1` | 1 va dans `f` | 2 va où va 1 : `f` | Tout dans `f` |
| `2>&1 > f` | 2 va où va 1 : l'écran | 1 va dans `f` | Les erreurs restent à l'**écran** |

### Le fichier est ouvert d'abord
Le shell vide le fichier de sortie **avant** de lancer la commande. D'où :

| Écrit | Résultat |
|---|---|
| `sort f > f` | Fichier **vide** |
| `commande_qui_echoue > f` | L'ancien contenu est déjà perdu |
| `sudo echo x > /etc/f` | « Permission refusée » : c'est votre shell qui ouvre, pas `sudo` |

## Aide-mémoire
### Sortie
| Besoin | Écriture |
|---|---|
| Écrire, ajouter | `> f`, `>> f` |
| Les erreurs seules | `2> f` |
| Chacun son fichier | `> bon.log 2> erreurs.log` |
| Tout dans un fichier | `> f 2>&1`, ou `&> f` (Bash et Zsh) |
| Tout, en ajoutant | `>> f 2>&1` |
| Jeter les erreurs | `2> /dev/null` |
| Tout jeter | `> /dev/null 2>&1` |
| Refuser d'écraser | `set -o noclobber`, puis `>\| f` pour forcer |
| Un fichier vide | `: > f` |

### Entrée
| Besoin | Écriture |
|---|---|
| Lire un fichier | `commande < f` |
| Un texte court | `commande <<< "texte"` : Bash et Zsh |
| Plusieurs lignes | `commande <<FIN` … `FIN` |
| La sortie d'une commande, comme un **fichier** | `diff <(ls a) <(ls b)` |

`<<<` ajoute une fin de ligne : `wc -c <<< "abc"` donne 4.

### Le texte sur plusieurs lignes
| Écriture | Effet |
|---|---|
| `<<FIN` | Les `$variables` et `$(commandes)` sont **remplacées** |
| `<<'FIN'` | Tout est gardé **tel quel** |
| `<<-FIN` | Les tabulations de début de ligne sont enlevées |

Le mot de fin doit être **seul** sur sa ligne, sans espace.
```bash
cat > /tmp/conf.ini <<FIN
serveur = $nom
date    = $(date +%F)
FIN
```

### Tubes
| Besoin | Écriture |
|---|---|
| Enchaîner | `a \| b` |
| Envoyer **aussi** les erreurs | `a 2>&1 \| b`, ou `a \|& b` |
| Envoyer **seulement** les erreurs | `a 2>&1 >/dev/null \| b` |
| À l'écran et dans un fichier | `a \| tee f`, `a \| tee -a f` pour ajouter [S2] |
| Écrire en tant que root | `echo x \| sudo tee /etc/f > /dev/null` ° |
| Regrouper deux commandes | `{ a; b; } > f` : l'espace et le `;` final sont **nécessaires** |

*° : non exécuté.*

### Les codes de sortie dans un tube
| Écriture | Résultat obtenu |
|---|---|
| `false \| true; echo $?` | `0` : l'échec est caché |
| `set -o pipefail`, puis la même | `1` |
| `echo "${PIPESTATUS[@]}"` | Le code de **chaque** commande : `1 0` |

`PIPESTATUS` se lit **tout de suite** : la commande suivante l'efface. Avec `pipefail`, le code est celui de la dernière commande en échec [S1].

Attention : `yes | head -1` donne `141 0`. Le `141` n'est pas une panne, mais `yes` arrêté parce que `head` avait fini. Avec `pipefail`, ce tube est pourtant compté comme un échec.

### Ouvrir d'autres canaux
| Besoin | Écriture |
|---|---|
| Ouvrir un fichier en écriture sur 3 | `exec 3> f` |
| Y écrire, le fermer | `echo x >&3`, `exec 3>&-` |
| Tout le **reste du script** dans un journal | `exec >> /var/log/mon.log 2>&1` |

### Le fichier temporaire
```bash
tmp=$(mktemp) || exit 1
trap 'rm -f "$tmp"' EXIT
```
`mktemp` crée un nom imprévisible, lisible par son seul propriétaire [S3]. Ne jamais écrire `/tmp/mon_script.txt` : un autre compte peut avoir préparé ce nom.

## Cas d'usage commentés
### Remplacer un fichier sans risque
```bash
sort liste.txt > liste.neuf && mv liste.neuf liste.txt
```
Si `sort` échoue, `mv` n'est pas lancé : l'original est intact.

### Lire un fichier ligne par ligne
```bash
while IFS= read -r ligne; do
    printf '[%s]\n' "$ligne"
done < liste.txt
```
| Détail | Sans lui |
|---|---|
| `IFS=` | Les espaces de début et de fin sont perdues |
| `-r` | Les barres inverses sont mangées |
| `\|\| [ -n "$ligne" ]` après `read` | Une dernière ligne **sans fin de ligne** est oubliée |

Si une commande de la boucle lit aussi son entrée (`ssh`, `ffmpeg`), elle **avale** le reste de la liste : un seul tour. Lui donner `< /dev/null`.

### La variable perdue
```bash
n=0; grep x f | while read -r _; do n=$((n+1)); done; echo $n      # 0 !
n=0; while read -r _; do n=$((n+1)); done < <(grep x f); echo $n   # juste
```
Chaque partie d'un tube tourne dans un **sous-shell** : ses variables disparaissent avec lui. Dans Zsh, la dernière partie reste dans le shell courant : le premier exemple y marche (vérifié).

### Un journal daté
```bash
{
    echo "=== $(date '+%F %T') début"
    ./sauvegarde.sh
    echo "=== $(date '+%F %T') fin, code $?"
} >> sauvegarde.log 2>&1
```
Une seule redirection pour tout le bloc. **Erreur à voir** : `$?` donne ici le code de `$(date)`, évalué juste avant, et non celui de la sauvegarde. Écrire `code=$?` sur la ligne qui suit la sauvegarde.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Des erreurs à l'écran malgré `> f` | Canal 2 | `2>&1` après |
| Fichier vidé | Lu et écrit en même temps | Fichier temporaire, puis `mv` |
| `Permission denied` avec `sudo … >` | Le shell ouvre le fichier | `\| sudo tee f` |
| Le script dit « réussi » à tort | Code du dernier seulement | `set -o pipefail` |
| Variable à 0 après une boucle | Tube | `< <( … )` |
| `cannot overwrite existing file` | `noclobber` | `>\|` |
| `here-document … delimited by end-of-file` | Mot de fin avec une espace | Le mettre seul |
| `Syntax error: "(" unexpected` | `<( )` avec `sh` | `#!/usr/bin/env bash` |
| `[ 10 > 9 ]` crée un fichier `9` | `>` est une redirection | `-gt` |

## Risques et attaques
- **`2>/dev/null` partout** : la panne devient invisible. À réserver aux erreurs **attendues**, comme « Permission denied » de `find`.
- **`curl … | bash`** : le script s'exécute sans avoir été lu, et même s'il arrive **coupé** au milieu. Télécharger, lire, puis lancer.
- **Secret dans un journal** : `exec > journal` enregistre tout, y compris un mot de passe affiché. Régler `umask 077` avant.
- **Shell détourné** : les intrus se servent du shell comme de n'importe quel administrateur [S5]. Un processus `bash` dont l'entrée et la sortie sont une **connexion réseau** n'est pas normal.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et conserver les journaux des composants importants (mesure 36) | Essentiel | Recommandation | [S4] |
| `set -o pipefail` dans tout script qui emploie un tube | Essentiel | Avis | — |
| `mktemp` pour tout fichier temporaire | Essentiel | Avis | [S3] |
| Aucun script d'Internet envoyé directement à un shell | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** commandes exécutées avec Bash 5.2 et Zsh sur Debian 13. **À VÉRIFIER** : `sudo tee`, marqué °, non essayé.

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans un dossier temporaire neuf.

But : voir où passe chaque ligne, et retrouver un code d'erreur perdu.
```bash
# flux.sh : séparer, garder et contrôler les sorties
cd "$(mktemp -d)" || exit 1

sauvegarde() {                       # simule un programme bavard
    echo "copie de a.txt"
    echo "ERREUR : b.txt illisible" >&2
    echo "copie de c.txt"
    return 2
}

echo "== 1. deux fichiers séparés"
sauvegarde > bon.log 2> erreurs.log
echo "code $? ; $(wc -l < bon.log) lignes bonnes, $(wc -l < erreurs.log) erreur"

echo "== 2. l'ordre des redirections"
sauvegarde > tout.log 2>&1;   echo "> f 2>&1 : $(wc -l < tout.log) lignes dans le fichier"
sauvegarde 2>&1 > part.log | sed 's/^/   échappée : /'
echo "2>&1 > f : $(wc -l < part.log) lignes dans le fichier"

echo "== 3. le code perdu dans un tube"
sauvegarde 2>/dev/null | tee copie.log > /dev/null
echo "code du tube : $?"
sauvegarde 2>/dev/null | tee copie.log > /dev/null
echo "codes de chacun : ${PIPESTATUS[*]}"
set -o pipefail
sauvegarde 2>/dev/null | tee copie.log > /dev/null
echo "avec pipefail : $?"
set +o pipefail

echo "== 4. la variable perdue dans un tube"
n=0; grep copie bon.log | while read -r _; do n=$((n+1)); done; echo "avec un tube : $n"
n=0; while read -r _; do n=$((n+1)); done < <(grep copie bon.log); echo "avec < <( ) : $n"

echo "== 5. écrire un fichier entier"
nom=srv1
cat > conf.ini <<FIN
serveur = $nom
date    = $(date +%Y)
FIN
cat > modele.ini <<'FIN'
serveur = $nom
FIN
head -1 conf.ini modele.ini | grep serveur
```
**Résultat obtenu lors de l'essai** (Debian 13, Bash 5.2)
```text
== 1. deux fichiers séparés
code 2 ; 2 lignes bonnes, 1 erreur
== 2. l'ordre des redirections
> f 2>&1 : 3 lignes dans le fichier
   échappée : ERREUR : b.txt illisible
2>&1 > f : 2 lignes dans le fichier
== 3. le code perdu dans un tube
code du tube : 0
codes de chacun : 2 0
avec pipefail : 2
== 4. la variable perdue dans un tube
avec un tube : 0
avec < <( ) : 2
== 5. écrire un fichier entier
serveur = srv1
serveur = $nom
```

**Questions**
1. Pourquoi « échappée » n'affiche-t-elle que l'erreur ?
2. Une sauvegarde nocturne se termine par `| tee journal`. Quel est le risque ?
3. Pourquoi `$nom` reste-t-il écrit tel quel dans `modele.ini` ?

*Réponses :*
1. `2>&1` a envoyé les erreurs dans le tube **avant** que la sortie ne parte dans le fichier.
2. Le code rendu est celui de `tee`, toujours 0 : la sauvegarde peut échouer chaque nuit sans alerte.
3. Les apostrophes de `<<'FIN'` interdisent tout remplacement.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_variables_tests_boucles]]
- [[Bash_processus_et_taches]]
- [[Bash_grep]]
- [[Bash_cut_sort_uniq_tr]]
- [[Bases_de_Bash]]

## Sources
- [S1] *bash(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/bash/bash.1.en.html
- [S2] *tee(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/tee.1.en.html
- [S3] *mktemp(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/mktemp.1.en.html
- [S4] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S5] *Command and Scripting Interpreter - Unix Shell (T1059.004)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1059/004/
