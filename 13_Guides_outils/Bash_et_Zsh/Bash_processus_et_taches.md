---
id: SAV-13-085
titre: "Bash - processus et tâches"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "ps(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/procps/ps.1.en.html
  - titre: "kill(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/procps/kill.1.en.html
  - titre: "pgrep(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/procps/pgrep.1.en.html
  - titre: "signal(7)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/manpages/signal.7.en.html
  - titre: "timeout(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/timeout.1.en.html
  - titre: "nohup(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/coreutils/nohup.1.en.html
  - titre: "flock(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/util-linux/flock.1.en.html
  - titre: "crontab(5)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/cron/crontab.5.en.html
  - titre: "systemd-run(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/systemd/systemd-run.1.en.html
  - titre: "systemd.timer(5)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/systemd/systemd.timer.5.en.html
  - titre: "bash(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/bash/bash.1.en.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Process Discovery (T1057)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1057/
  - titre: "Scheduled Task/Job - Cron (T1053.003)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1053/003/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : processus et tâches

## L'essentiel en 3 lignes
- `ps aux` ou `ps -ef` montre ce qui tourne ; `kill PID` demande l'arrêt **poliment** ; `kill -9` l'impose, sans ménage. Toujours commencer par le premier.
- `commande &` lance en arrière-plan, `wait` attend la fin et rend le code.
- Une tâche planifiée a besoin de quatre choses : un **chemin complet**, un **verrou**, une **durée limite**, un **journal**.

## Fonctionnement
### Ce qu'est un processus
| Élément | Sens |
|---|---|
| **PID** | Son numéro |
| **PPID** | Le numéro de son **parent**, celui qui l'a lancé |
| Utilisateur | Le compte dont il a les droits |
| Code de sortie | De 0 à 255 ; 0 veut dire « réussi » |

Si le parent disparaît, l'enfant est adopté par le processus 1 (vérifié : `PPID` devient 1). Il **continue** de tourner.

### Les états (`STAT` dans `ps`)
| Lettre | État | À savoir |
|---|---|---|
| `R` | En cours | |
| `S` | En attente d'un événement | Le cas normal |
| `D` | Attente du disque ou du réseau | `kill -9` n'agit **pas** tant qu'elle dure |
| `T` | Suspendu (`Ctrl-Z`) | `fg` ou `bg` pour reprendre |
| `Z` | **Zombie** : terminé, mais le parent n'a pas lu son code | Il n'occupe plus de mémoire ; c'est le **parent** qu'il faut corriger |

### Les signaux

**Légende** : ✅ oui · ❌ non

| Numéro | Nom | Effet voulu | Peut être ignoré ? |
|---|---|---|---|
| 1 | `HUP` | Terminal fermé ; pour un service, souvent « relire la configuration » | ✅ Oui |
| 2 | `INT` | `Ctrl-C` | ✅ Oui |
| 15 | `TERM` | **Demande d'arrêt** : défaut de `kill` [S2] | ✅ Oui |
| 9 | `KILL` | Arrêt immédiat | ❌ **Non** [S4] |
| 19 | `STOP` | Suspendre | ❌ **Non** |
| 18 | `CONT` | Reprendre | |

Avec `KILL`, le programme n'enregistre rien, n'efface pas ses fichiers temporaires, ne libère pas ses verrous écrits à la main.

Un processus arrêté par un signal rend **128 + numéro** : `143` pour `TERM`, `137` pour `KILL`. Dans un conteneur, `137` signale souvent un manque de mémoire.

## Aide-mémoire
### Regarder
| Besoin | Commande |
|---|---|
| Tout, avec la charge | `ps aux` |
| Tout, avec les parents | `ps -ef --forest`, `pstree -p` |
| Choisir les colonnes | `ps -eo pid,ppid,user,%cpu,%mem,etime,args` |
| Les plus gourmands | `ps -eo pid,%mem,args --sort=-%mem \| head` |
| Trouver par nom | `pgrep -a ssh` |
| Trouver par ligne de commande entière | `pgrep -af 'mon_script'` |
| En direct | `top` ; `htop` s'il est installé |
| En une fois, pour un script | `top -bn1 \| head -15` |
| Mémoire, charge | `free -h`, `uptime` |
| Les fichiers ouverts | `lsof -p PID` |
| Qui utilise ce fichier ? | `fuser -v f`, `lsof f` |

Préférer `pgrep` à `ps aux | grep nom`, qui se trouve lui-même.

### Interroger `/proc`
| Fichier | Contenu |
|---|---|
| `/proc/PID/exe` | Le **vrai** programme ; suivi de `(deleted)` si son fichier a été effacé |
| `/proc/PID/cmdline` | La ligne de commande : `tr '\0' ' ' < /proc/PID/cmdline` |
| `/proc/PID/cwd` | Son dossier courant |
| `/proc/PID/environ` | Ses variables d'environnement, **secrets compris** |

### Arrêter
| Besoin | Commande |
|---|---|
| Poliment | `kill PID` |
| De force, en dernier recours | `kill -9 PID` |
| Par nom exact | `killall nom`, `pkill -x nom` |
| Par ligne de commande | `pkill -f 'motif'` |
| Existe-t-il encore ? | `kill -0 PID` : ne lui envoie rien |
| Nom d'un code | `kill -l 143` donne `TERM` |

`pkill -f` prend **tout** ce qui correspond. Lancer `pgrep -af 'motif'` **avant**, avec le même motif [S3].

### Arrière-plan
| Besoin | Écriture |
|---|---|
| Lancer | `commande &` ; son numéro est dans `$!` |
| Lister | `jobs` |
| Suspendre, continuer derrière, ramener | `Ctrl-Z`, `bg`, `fg` ° |
| Attendre tout, attendre un seul | `wait`, `wait "$pid"` |
| Arrêter la tâche 1 | `kill %1` |
| Survivre à la fermeture du terminal | `nohup commande > f 2>&1 &` [S6] |
| Détacher une tâche déjà lancée | `disown` |

Pour un travail long à distance, `tmux` est plus pratique : on y revient. Voir [[Guide_tmux]].

### Priorité et limites
| Besoin | Commande |
|---|---|
| Laisser passer les autres | `nice -n 10 commande` |
| Changer en cours de route | `renice -n 12 -p PID` |
| Limiter la **durée** | `timeout 10m commande` : code **124** si trop long [S5] |
| Insister si `TERM` ne suffit pas | `timeout -k 10 10m commande` : code 137 s'il a fallu insister |
| Limiter la mémoire | `systemd-run --scope -p MemoryMax=500M commande` ° [S9] |

`nice` va de -20 (prioritaire) à 19. Seul root peut descendre sous 0.

*° : non exécuté.*

### Tâches planifiées avec cron
```text
# min  heure  jour  mois  jour_semaine  commande
  30   2      *     *     *             /usr/local/bin/sauvegarde.sh
  */15 *      *     *     *             /usr/local/bin/releve.sh
  0    8      *     *     1-5           /usr/local/bin/rapport.sh
```
| Point | Détail |
|---|---|
| Modifier, lister | `crontab -e`, `crontab -l` |
| `crontab -r` | Efface **tout**, sans demander ; `r` est voisin de `e` au clavier |
| `%` | Devient une fin de ligne : écrire `\%`, par exemple `date +\%F` [S8] |
| Jour **et** jour de semaine remplis | La tâche part si **l'un ou l'autre** convient [S8] |
| Environnement | Presque vide : donner les chemins complets |
| Sortie | Envoyée par courriel, à l'adresse de `MAILTO` [S8] |

### Cron ou minuterie systemd ?

**Légende** : ✅ prévu · ⚠️ à surveiller · ❌ absent

| | cron | Minuterie systemd |
|---|---|---|
| Mise en place | Une ligne | Deux fichiers |
| Rattraper une exécution manquée | ❌ Non | ✅ `Persistent=true` [S10] |
| Journal | À faire soi-même | `journalctl -u nom` |
| Deux exécutions à la fois | ⚠️ Possible | ✅ Non : c'est le même service |
| Limites et protections | ❌ Non | ✅ Toutes celles de systemd |

Voir [[Systemd_durcissement_des_services]].

## Cas d'usage commentés
### Le squelette d'une tâche planifiée
```bash
#!/usr/bin/env bash
set -euo pipefail
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
umask 077

exec >> /var/log/sauvegarde.log 2>&1
exec 9> /run/lock/sauvegarde.lock
flock -n 9 || { echo "$(date '+%F %T') déjà en cours"; exit 75; }

travail=$(mktemp -d)
trap 'rm -rf "$travail"' EXIT

echo "$(date '+%F %T') début"
timeout 2h rsync -a /srv/ /sauvegardes/srv/
echo "$(date '+%F %T') fin"
```
| Ligne | Évite |
|---|---|
| `PATH` | « Commande introuvable » sous cron seulement |
| `flock` | Deux sauvegardes en même temps [S7] |
| `trap … EXIT` | Des restes dans `/tmp`, même après une erreur |
| `timeout` | Une tâche bloquée pendant des jours |

Le verrou de `flock` disparaît **tout seul** avec le processus, même après `kill -9`. Un fichier « témoin » créé à la main, lui, resterait.

### Trois travaux à la fois, sans perdre les échecs
```bash
pids=()
for s in srv1 srv2 srv3; do releve "$s" & pids+=($!); done
echecs=0
for p in "${pids[@]}"; do wait "$p" || echecs=$((echecs + 1)); done
echo "$echecs échec(s)"
```
`wait` **seul** rend toujours 0 : il faut attendre chaque numéro pour connaître son code. Pour limiter le nombre de travaux simultanés, `xargs -P` est plus simple : [[Bash_find_et_xargs]].

### Un arrêt propre
```bash
trap 'rm -rf "$travail"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
```
`EXIT` fait le ménage dans tous les cas, sauf `kill -9`. Bash n'exécute un `trap` qu'**entre** deux commandes : pendant un long `sleep`, l'arrêt attend. Écrire `sleep 60 & wait`.

### « Le port est déjà pris »
```bash
ss -ltnp 'sport = :8080'          # quel processus écoute ? (root pour tout voir)
ps -o pid,ppid,user,etime,args -p PID
```
Regarder le **parent** avant d'arrêter : si c'est systemd, le service repartira. Utiliser alors `systemctl stop`. Voir [[Catalogue_Services_taches_journaux]].

### Le disque reste plein après une suppression
Un fichier effacé mais encore **ouvert** garde sa place. `lsof +L1` liste ces fichiers. Relancer le service, ou vider le fichier **avant** de l'effacer : `: > gros.log`.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Marche au clavier, pas sous cron | `PATH` réduit, autre dossier | Chemins complets |
| La commande cron est coupée | `%` | `\%` |
| Le processus revient | Un service le relance | `systemctl stop` |
| `kill -9` sans effet | État `D` ou `Z` | Regarder le disque ; corriger le parent |
| La tâche meurt à la déconnexion | Reçoit `HUP` | `nohup`, `tmux`, `systemd-run` |
| Code 126, 127 | Pas exécutable, introuvable | `chmod +x`, chemin complet |
| Code 137 | `KILL`, souvent la mémoire | `journalctl -k \| grep -i oom` ° |
| Verrou toujours pris | Témoin fait à la main | `flock` |

## Risques et attaques
- **Secrets visibles** : la ligne de commande d'un processus est lisible par **tous** les comptes. `mysql -pMonSecret` s'affiche dans `ps`. Passer par un fichier protégé ou par l'entrée standard.
- **Reconnaissance** : un intrus liste les processus pour savoir quels logiciels et quelles protections tournent [S13].
- **Persistance par cron** : une ligne de crontab relance un programme malveillant à chaque heure [S14]. Regarder `/etc/crontab`, `/etc/cron.*`, `/var/spool/cron/`, et les minuteries (`systemctl list-timers --all`).
- **Programme effacé mais actif** : `/proc/PID/exe` suivi de `(deleted)` peut venir d'une mise à jour. Avec un chemin dans `/tmp` ou `/dev/shm`, c'est un **signal d'alerte**.
- **Script de root modifiable par un autre** : si une tâche de root lance un fichier que Paul peut écrire, Paul est root. Contrôler le fichier **et** ses dossiers.

En cas d'incident, ne pas commencer par `kill -9` : relever d'abord `/proc/PID/`, les connexions et les fichiers ouverts. Ils disparaissent avec le processus.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et conserver les journaux des composants importants (mesure 36) | Essentiel | Recommandation | [S12] |
| Aucun secret en argument d'une commande | Essentiel | Avis | — |
| Scripts lancés par root, et leurs dossiers, modifiables par root seul | Essentiel | Avis | — |
| Verrou, durée limite et journal pour toute tâche planifiée | Essentiel | Avis | — |
| Liste des tâches planifiées relevée et comparée chaque mois | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** commandes exécutées sur Debian 13, dans un conteneur sans systemd, où le service cron ne tourne pas ; les colonnes de `ps` sont décrites dans [S1], `wait` et `trap` dans [S11]. **À VÉRIFIER** : exécution réelle par cron, minuteries, limites de mémoire et autres écritures marquées °, données d'après la documentation.

## Exercice pratique en lab isolé
> Lab isolé uniquement : le script n'arrête que les processus qu'il a lui-même lancés.

But : réunir verrou, durée limite, travaux parallèles et ménage dans un script. ShellCheck n'y signale rien.
```bash
#!/usr/bin/env bash
# taches.sh : verrou, durée limitée, parallèle et ménage
set -uo pipefail
travail=$(mktemp -d)
trap 'rm -rf "$travail"; echo "ménage fait"' EXIT
trap 'exit 143' TERM
cd "$travail" || exit 1

echo "== 1. une seule copie à la fois"
exec 9> verrou
flock -n 9 && echo "premier : verrou pris"
flock -n verrou -c true || echo "second : déjà en cours, abandon"

echo "== 2. durée limitée"
timeout 0.3 sleep 5
echo "code $? (124 = trop long)"

echo "== 3. trois relevés en même temps, avec le code de chacun"
releve() { sleep 0.2; [ "$1" != srv2 ]; }
declare -A pid
for s in srv1 srv2 srv3; do releve "$s" & pid[$s]=$!; done
for s in srv1 srv2 srv3; do
    if wait "${pid[$s]}"; then echo "$s ok"; else echo "$s ÉCHEC"; fi
done

echo "== 4. arrêter poliment, puis de force"
bash -c 'trap "" TERM; sleep 3' & tetu=$!      # ignore la demande d'arrêt
sleep 0.2; kill "$tetu"; sleep 0.2
if kill -0 "$tetu" 2>/dev/null; then echo "toujours là : kill -9"; kill -9 "$tetu"; fi
wait "$tetu" 2>/dev/null; echo "code $? (128 + 9)"
```
**Résultat obtenu lors de l'essai** (Debian 13, Bash 5.2)
```text
== 1. une seule copie à la fois
premier : verrou pris
second : déjà en cours, abandon
== 2. durée limitée
code 124 (124 = trop long)
== 3. trois relevés en même temps, avec le code de chacun
srv1 ok
srv2 ÉCHEC
srv3 ok
== 4. arrêter poliment, puis de force
toujours là : kill -9
code 137 (128 + 9)
ménage fait
```

**Questions**
1. Pourquoi le script teste-t-il `kill -0` avant `kill -9` ?
2. Comment sait-on que c'est `srv2` qui a échoué ?
3. Le « ménage fait » apparaîtrait-il si l'on arrêtait le script par `kill -9` ?

*Réponses :*
1. Pour ne forcer que si le processus est encore là : la plupart s'arrêtent à la première demande.
2. Le numéro de chaque relevé est rangé sous le nom du serveur, et `wait` est appelé pour chacun.
3. Non : `KILL` ne peut pas être intercepté. Le dossier temporaire resterait.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_redirections_et_tubes]]
- [[Bash_variables_tests_boucles]]
- [[Bash_find_et_xargs]]
- [[Guide_tmux]]
- [[Systemd_durcissement_des_services]]
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Services_taches_journaux]]

## Sources
- [S1] *ps(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/procps/ps.1.en.html
- [S2] *kill(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/procps/kill.1.en.html
- [S3] *pgrep(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/procps/pgrep.1.en.html
- [S4] *signal(7)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/manpages/signal.7.en.html
- [S5] *timeout(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/timeout.1.en.html
- [S6] *nohup(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/coreutils/nohup.1.en.html
- [S7] *flock(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/util-linux/flock.1.en.html
- [S8] *crontab(5)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/cron/crontab.5.en.html
- [S9] *systemd-run(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/systemd/systemd-run.1.en.html
- [S10] *systemd.timer(5)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/systemd/systemd.timer.5.en.html
- [S11] *bash(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/bash/bash.1.en.html
- [S12] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S13] *Process Discovery (T1057)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1057/
- [S14] *Scheduled Task/Job - Cron (T1053.003)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1053/003/
