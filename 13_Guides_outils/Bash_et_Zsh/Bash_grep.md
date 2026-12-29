---
id: SAV-13-070
titre: "Bash - chercher du texte avec grep"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "grep(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/grep/grep.1.en.html
  - titre: "GNU Grep"
    organisme: GNU
    version: "manuel en ligne"
    date: 2026-12-29
    url: https://www.gnu.org/software/grep/manual/grep.html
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
# Bash : chercher du texte avec grep

## L'essentiel en 3 lignes
- `grep motif fichier` affiche les **lignes** qui contiennent le motif. `-r` cherche dans un dossier, `-i` ignore les majuscules, `-n` donne le numéro.
- Le motif est une **expression régulière**, pas un joker : `.` vaut « n'importe quel caractère », et `*` répète ce qui précède.
- Mettre le motif entre **apostrophes**, et prendre `-F` pour un texte à chercher tel quel.

## Fonctionnement
### Quatre façons d'écrire le motif
| Option | Nom | Particularité | Quand |
|---|---|---|---|
| (aucune) | Expression de base | `+`, `?`, `{}`, `()` sont des caractères **ordinaires** | Motifs simples |
| `-E` | Expression étendue | Les mêmes sont des **opérateurs** | **À prendre par défaut** |
| `-F` | Texte fixe | Rien n'est spécial | Adresse IP, chemin, texte avec des points |
| `-P` | Style Perl | `\d`, `\K`, regards avant et arrière | Extraire un morceau ; version GNU seulement |

`egrep` et `fgrep` sont des noms anciens, dépassés [S2]. Écrire `grep -E` et `grep -F`.

### Les codes de sortie
| Code | Sens |
|---|---|
| 0 | Au moins une ligne trouvée |
| 1 | Rien trouvé : **ce n'est pas une erreur** |
| 2 | Vraie erreur : fichier absent, motif mal écrit |

Dans un script avec `set -e`, un `grep` sans résultat **arrête tout**. Écrire `grep motif f || true`, ou mieux, mettre `grep` dans un `if`.

### Joker ou expression régulière ?
| Je veux | Joker du shell (`ls`, `cp`) | Expression régulière (`grep`, `sed`) |
|---|---|---|
| N'importe quelle suite | `*` | `.*` |
| Un caractère | `?` | `.` |
| Un vrai point | `.` | `\.` |
| Se termine par `.log` | `*.log` | `\.log$` |

## Aide-mémoire
### Les options utiles
| Besoin | Option | Exemple |
|---|---|---|
| Ignorer les majuscules | `-i` | `grep -i error app.log` |
| Numéros de ligne | `-n` | `grep -n arret app.log` |
| Lignes **sans** le motif | `-v` | `grep -v INFO app.log` |
| Compter les **lignes** | `-c` | `grep -c INFO app.log` |
| Mot entier | `-w` | `grep -w port conf.ini` |
| Ligne entière | `-x` | `grep -x oui f` |
| Seulement la partie trouvée | `-o` | `grep -oE '[0-9]+' f` |
| Contexte après, avant, autour | `-A2`, `-B2`, `-C2` | `grep -C2 WARN app.log` |
| S'arrêter au premier | `-m1` | `grep -m1 INFO app.log` |
| Ne rien afficher, tester | `-q` | `if grep -q ERROR app.log; then …` |
| Plusieurs motifs | `-e a -e b`, `-E 'a\|b'` | `grep -E 'ERROR\|WARN' app.log` |
| Motifs dans un fichier | `-f liste.txt` | `grep -Ff ip.txt app.log` |
| Cacher les fichiers illisibles | `-s` | `grep -rs motif /etc` |
| Motif qui commence par un tiret | `--` | `grep -- -v f` |
| Avec ou sans nom de fichier | `-H`, `-h` | `grep -h TODO *.txt` |
| Résultat en continu dans un tube | `--line-buffered` | `tail -f f \| grep --line-buffered ERR \| tee x` |

### Dans un dossier
| Besoin | Commande |
|---|---|
| Partout, sans les fichiers binaires | `grep -rI motif dossier` |
| Seulement les noms des fichiers | `grep -rl motif dossier` |
| Les fichiers qui **ne** l'ont **pas** | `grep -rL motif dossier` |
| Un type de fichier | `grep -rn --include='*.py' motif dossier` |
| Sauf un dossier | `grep -r --exclude-dir=.git motif dossier` |
| Suivre aussi les liens symboliques | `grep -R motif dossier` |

Sans `-I`, un fichier binaire donne seulement « binary file matches ».

### Écrire une expression (`grep -E`)
| Écriture | Sens | Exemple |
|---|---|---|
| `^`, `$` | Début, fin de ligne | `^port`, `fin$` |
| `.` | Un caractère quelconque | `3.50` trouve aussi `3x50` |
| `[abc]`, `[^abc]` | Un de la liste, aucun de la liste | `[^0-9]` |
| `*`, `+`, `?` | 0 ou plus, 1 ou plus, 0 ou 1 | `https?` |
| `{3}`, `{1,3}` | Nombre exact, intervalle | `[0-9]{1,3}` |
| `(a\|b)` | L'un ou l'autre | `^(port\|hote) *=` |
| `(…)…\1` | Le même texte, une seconde fois | `([0-9])\1` : chiffre doublé |
| `\b` | Bord de mot | `\bport\b` |
| `\w` | Lettre, chiffre ou `_` | `\w+` |
| `\s` | Espace ou tabulation | `^\s*#` (GNU) |
| `[:space:]`, `[:digit:]`, `[:alpha:]` | Espace, chiffre, lettre, **à placer dans une seconde paire de crochets** | Marchent partout, macOS compris |
| `\.`, `\[`, `\*` | Le caractère lui-même | `10\.10\.0\.5` |

`\d` **ne marche pas** avec `-E` : employer `[0-9]`, ou `-P`.

### Extraire avec `-P`
| Besoin | Commande | Résultat obtenu |
|---|---|---|
| Ce qui suit un mot | `grep -oP 'port ?= ?\K\d+' conf.ini` | `80` et `443` |
| L'heure devant une erreur | `grep -oP '\d{2}:\d{2}:\d{2}(?= ERROR)' app.log` | `08:00:05` |
| Au plus court | `grep -oP '".*?"' f` | Chaque texte entre guillemets |

`\K` veut dire « oublier ce qui précède ». `(?=…)` veut dire « suivi de », sans le prendre.

### Des motifs prêts à servir
| Pour | Commande |
|---|---|
| Une configuration sans commentaires ni lignes vides | `grep -vE '^\s*(#\|$)' f` |
| Des adresses IPv4 (forme approchée) | `grep -oE '\b[0-9]{1,3}(\.[0-9]{1,3}){3}\b' f` |
| Les adresses les plus présentes | `… \| sort \| uniq -c \| sort -rn \| head` |
| Des fins de ligne Windows | `grep -c $'\r' f` |
| Un processus, sans trouver `grep` lui-même | `pgrep -af nom`, ou `ps aux \| grep '[n]om'` |
| Une ligne qui a **deux** mots, dans n'importe quel ordre | `grep a f \| grep b` |

Le motif IPv4 accepte `999.1.1.1` : il sert à **chercher**, pas à valider.

## Cas d'usage commentés
### Passer d'un journal à une réponse
```bash
grep 'Failed password' /var/log/auth.log |      # 1. les lignes utiles
  grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' |       # 2. seulement l'adresse
  sort | uniq -c | sort -rn | head               # 3. compter, trier
```
Construire le tube **une étape à la fois**, en regardant la sortie à chaque fois. Avec systemd : `journalctl -u ssh | grep …`.

### Croiser deux listes
| Question | Commande |
|---|---|
| Quelles lignes de `b` contiennent un élément de `a` ? | `grep -Ff a b` |
| Quelles lignes de `b` ne sont pas dans `a` ? | `grep -vxFf a b` |

Penser à `-w` pour des adresses : sans lui, `10.10.0.6` trouve aussi `10.10.0.66`. Et une **ligne vide** dans `a` correspond à tout.

### Chercher un mot de passe oublié dans ses propres fichiers
```bash
grep -rnIiE '(password|passwd|secret|token)\s*[:=]' /etc /srv 2>/dev/null
```
À faire sur ses serveurs **avant** qu'un intrus ne le fasse. La sortie contient des secrets : ne pas l'enregistrer dans un ticket.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `grep 3.50` trouve `3x50` | Le point est un joker | `grep -F 3.50` |
| `grep [` : `Invalid regular expression` | Crochet non fermé | `grep -F '['` |
| Rien, alors que la ligne est là | Fin de ligne Windows avant `$` | `grep -c $'\r' f`, puis `sed 's/\r$//'` |
| Rien, avec `+` ou `\|` dans le motif | Expression de base | `-E` |
| `grep` ne rend jamais la main | Pas de fichier : il attend le clavier | Ajouter le fichier, ou `-r .` |
| Motif bizarrement changé | `$` ou `*` développés par le shell | Apostrophes |
| `grep -c` donne 1 pour deux occurrences | Il compte des lignes | `grep -o motif f \| wc -l` |
| Le script s'arrête sans message | Code 1 avec `set -e` | `if grep -q …` |
| `grep -P` refusé sur macOS | Version BSD | `-E`, ou `perl -ne` |

## Risques et attaques
- **Recherche de secrets** : `grep -r password` est l'un des premiers gestes d'un intrus sur un serveur, y compris dans l'historique du shell [S4].
- **Motif venu d'un utilisateur** : dans un script, `grep "$saisie" f` accepte une option (`-f /etc/…`) ou une expression très lente. Écrire `grep -F -- "$saisie" f`.
- **Conclusion hâtive** : « `grep` ne trouve rien » peut vouloir dire que le journal a tourné. Penser aux fichiers `.1` et `.gz` (`zgrep`).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et conserver les journaux des composants importants (mesure 36) | Essentiel | Recommandation | [S3] |
| Aucun secret en clair dans les fichiers de configuration lisibles par tous | Essentiel | Avis | — |
| `-F --` pour tout motif venu d'une saisie | Essentiel | Avis | — |
| Recherche de secrets oubliés, chaque trimestre | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les commandes ont été exécutées avec GNU grep 3.11 (Debian 13) [S1], **À VÉRIFIER** : ce qui est dit de macOS.

## Exercice pratique en lab isolé
> Lab isolé uniquement : le journal est inventé, dans un dossier temporaire.

But : répondre à six questions sur un journal SSH.
```bash
# journal_ssh.sh : répondre à des questions avec grep
cd "$(mktemp -d)"; cat > auth.log <<'J'
Dec 29 08:00:01 srv sshd[101]: Accepted publickey for marie from 10.10.0.5 port 50001 ssh2
Dec 29 08:01:10 srv sshd[102]: Failed password for root from 10.10.0.66 port 40001 ssh2
Dec 29 08:01:12 srv sshd[102]: Failed password for root from 10.10.0.66 port 40001 ssh2
Dec 29 08:01:15 srv sshd[103]: Failed password for invalid user admin from 10.10.0.66 port 40002 ssh2
Dec 29 08:02:00 srv sudo:    marie : TTY=pts/0 ; COMMAND=/usr/bin/apt update
Dec 29 08:03:00 srv sshd[104]: Accepted password for paul from 10.10.0.7 port 50002 ssh2
J
echo "== nombre d'échecs";              grep -c 'Failed password' auth.log
echo "== adresses en échec";            grep 'Failed' auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort | uniq -c
echo "== comptes visés";                grep -oP 'Failed password for (invalid user )?\K\w+' auth.log | sort | uniq -c
echo "== entrées par mot de passe";     grep -oP 'Accepted password for \K\w+ from [\d.]+' auth.log
echo "== tout sauf sshd";               grep -v 'sshd\[' auth.log
echo "== une adresse en échec est-elle entrée ?"
grep Failed auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort -u > ip.txt
grep Accepted auth.log | grep -qwFf ip.txt && echo "OUI, à traiter" || echo "non"
```
**Résultat obtenu lors de l'essai** (Debian 13, GNU grep 3.11)
```text
== nombre d'échecs
3
== adresses en échec
      3 10.10.0.66
== comptes visés
      1 admin
      2 root
== entrées par mot de passe
paul from 10.10.0.7
== tout sauf sshd
Dec 29 08:02:00 srv sudo:    marie : TTY=pts/0 ; COMMAND=/usr/bin/apt update
== une adresse en échec est-elle entrée ?
non
```

**Questions**
1. Que fait `\K` dans la troisième recherche ?
2. Pourquoi `-w` et `-F` à la fin ?
3. Paul est entré par mot de passe. Est-ce une alerte ?

*Réponses :*
1. Il efface du résultat tout ce qui précède : on ne garde que le nom du compte.
2. `-F` : les points des adresses sont pris tels quels. `-w` : `10.10.0.6` ne doit pas correspondre à `10.10.0.66`.
3. Pas à lui seul. C'en est une si la règle est « connexion par clé seulement ».

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_cp_mv_rm]]
- [[Bash_sed]]
- [[Guide_Vim]]
- [[Journalisation_Linux]]
- [[Guide_Fail2ban]]
- [[Catalogue_Fichiers_disques_droits]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[Bash_find_et_xargs]]
- [[Bash_awk]]
- [[Bash_cut_sort_uniq_tr]]
- [[Bash_redirections_et_tubes]]

## Sources
- [S1] *grep(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/grep/grep.1.en.html
- [S2] *GNU Grep*, GNU, version manuel en ligne, 2026-12-29 — https://www.gnu.org/software/grep/manual/grep.html
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S4] *Unsecured Credentials (T1552.003)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1552/003/
