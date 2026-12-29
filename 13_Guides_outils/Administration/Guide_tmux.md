---
id: SAV-13-040
titre: "tmux - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "tmux(1), page de manuel"
    organisme: Projet tmux
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/tmux/tmux/master/tmux.1
  - titre: "tmux(1)"
    organisme: Debian
    version: "Debian 13 (3.5a)"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/tmux/tmux.1.en.html
  - titre: "tmux - Getting Started"
    organisme: Projet tmux
    version: "page du 14/08/2026"
    date: 2026-12-27
    url: https://github.com/tmux/tmux/wiki/Getting-Started
---
<!-- WerbSavoir – Développé par @WerbHat -->
# tmux : guide et aide-mémoire

## L'essentiel en 3 lignes
- tmux garde vos terminaux ouverts **sur le serveur** : la connexion SSH peut tomber, le travail continue.
- À connaître : `tmux new -s maint`, puis <kbd>Ctrl</kbd>+<kbd>b</kbd> <kbd>d</kbd> pour sortir, et `tmux attach -t maint` pour revenir.
- Une session oubliée est une **porte ouverte** : qui obtient votre compte retrouve vos accès, déjà authentifiés.

## Fonctionnement
```text
votre PC ──ssh──> client tmux ──fichier socket──> serveur tmux ──> session ─> fenêtres ─> volets
                  (disparaît avec ssh)            (reste vivant)
```

| Mot | Sens [S3] |
|---|---|
| **Serveur** | Le programme qui garde tout, un par utilisateur |
| **Session** | Un ensemble de travail, avec un nom |
| **Fenêtre** (*window*) | Un écran, comme un onglet |
| **Volet** (*pane*) | Une partie d'écran : un terminal |
| **Client** | L'affichage, attaché à une session |
| **Préfixe** | <kbd>Ctrl</kbd>+<kbd>b</kbd> : à taper **avant** chaque raccourci |

Le socket se trouve dans `/tmp/tmux-<uid>/default`. Le dossier n'est accessible qu'à son propriétaire.

**Quand s'en servir :** mise à jour longue, copie de plusieurs heures, sauvegarde, liaison instable, intervention à deux. **Quand ne pas s'en servir :** pour faire vivre un service ; c'est le rôle de systemd.

Version courante : 3.8a (09/12/2026). Debian 13 livre la 3.5a, celle des essais.

## Aide-mémoire
### Commandes
| Commande | Effet |
|---|---|
| `tmux new -s maint` | Créer une session nommée |
| `tmux new -A -s maint` | S'y attacher, ou la créer |
| `tmux ls` | Lister |
| `tmux attach -t maint` | Reprendre |
| `tmux attach -d -t maint` | Reprendre en détachant les autres écrans |
| `tmux attach -r -t maint` | Regarder, **sans pouvoir taper** |
| `tmux rename-session -t 0 maint` | Renommer |
| `tmux kill-session -t maint` | Fermer une session |
| `tmux kill-server` | Tout fermer |

### Raccourcis (après <kbd>Ctrl</kbd>+<kbd>b</kbd>)
| Touche | Effet | Touche | Effet |
|---|---|---|---|
| `d` | Se détacher | `?` | Liste des raccourcis |
| `c` | Nouvelle fenêtre | `n` / `p` | Fenêtre suivante / précédente |
| `0`…`9` | Aller à la fenêtre | `,` | Renommer la fenêtre |
| `%` | Couper en deux, côte à côte | `"` | Couper en deux, l'un sous l'autre |
| flèches | Changer de volet | `z` | Agrandir le volet, ou revenir |
| `x` | Fermer le volet | `!` | Volet → fenêtre |
| `[` | Remonter dans l'historique (`q` pour sortir) | `]` | Coller |
| `s` | Choisir une session | `:` | Taper une commande |

### Piloter depuis un script
```bash
tmux new-session -d -s maj 'apt-get -y upgrade 2>&1 | tee /root/maj.log'   # détachée
tmux send-keys -t maj 'uptime' Enter                                        # taper à distance
tmux capture-pane -p -t maj                                                 # lire l'écran
tmux capture-pane -p -S - -t maj > ecran.txt                                # avec tout l'historique
tmux pipe-pane -t maj -o 'cat >> ~/session.log'                             # enregistrer en continu
```
Une cible s'écrit `session:fenêtre.volet`, par exemple `maint:journaux.1`.

### Réglages : `~/.tmux.conf`
```text
set -g mouse on                      # souris
set -g history-limit 50000           # lignes gardées par volet
set -g base-index 1                  # numéroter à partir de 1
set -g set-titles on
set -g status-left '[#S] '
setw -g mode-keys vi
# écran rouge sur les serveurs de production : évite de se tromper de machine
set -g status-style bg=red,fg=white
# verrouillage après 10 minutes (demande le paquet vlock)
set -g lock-after-time 600
set -g lock-command vlock
```
Recharger : `tmux source-file ~/.tmux.conf`.

## Cas d'usage commentés
### Une mise à jour à distance
```bash
ssh serveur
tmux new -A -s maj
sudo apt full-upgrade
# coupure du réseau… puis, plus tard :
ssh serveur -t tmux attach -t maj
```
Sans tmux, la coupure envoie un signal d'arrêt à `apt` au milieu d'une installation.

### La même commande sur plusieurs volets
<kbd>Ctrl</kbd>+<kbd>b</kbd> puis `:setw synchronize-panes on`. Tout ce que l'on tape part dans **tous** les volets de la fenêtre, y compris une erreur. À couper aussitôt ; au-delà de quelques machines, utiliser [[Guide_Ansible]].

### Travailler à deux
Deux personnes connectées au **même compte** et attachées à la même session voient et tapent la même chose. Pour une démonstration, faire entrer l'autre avec `attach -r`. Un compte partagé efface la trace de qui a fait quoi : pour une intervention à enregistrer, préférer un [[Bastion_d_administration]].

### tmux ou `nohup`, `screen`, systemd ?
| Outil | Pour |
|---|---|
| **tmux** | Revenir dans un travail interactif |
| `screen` | Le même usage, plus ancien |
| `nohup commande &` | Une commande sans retour à l'écran |
| `systemd-run --unit=copie …` | Une tâche longue, avec journal et état |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `sessions should be nested with care` | tmux lancé dans tmux | Une seule des deux ; sinon <kbd>Ctrl</kbd>+<kbd>b</kbd> deux fois vise l'intérieur |
| `no server running` | Aucune session, ou autre utilisateur | Même compte ? même machine ? |
| Session disparue après déconnexion | systemd arrête les programmes de l'utilisateur (`KillUserProcesses=yes`) | `loginctl enable-linger <compte>` |
| Session disparue après redémarrage | tmux vit en mémoire | Normal |
| Écran entouré de points | Un autre client, plus petit | `attach -d` |
| Accents remplacés par `_` | Langue non réglée en UTF-8 | `LC_ALL=C.UTF-8`, ou `tmux -u` |
| L'agent SSH ne répond plus | La session garde l'ancien `SSH_AUTH_SOCK` | Nouvelle fenêtre, ou lien fixe vers le socket |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Session root oubliée, détachée | Quiconque prend le compte devient root, **sans mot de passe** | Fermer en partant ; `tmux ls` de contrôle |
| `sudo -i` ou connexion à un autre serveur laissés ouverts | Rebond silencieux | Durée limitée ; `TMOUT=900` dans le shell |
| Secrets dans l'historique | root, ou qui prend le compte, relit l'écran | `clear` **et** `tmux clear-history` ; ne pas taper de secret |
| Droits élargis sur le socket pour « partager » | Prise de contrôle complète du compte | Ne jamais faire `chmod 777` ; `attach -r`, bastion |
| tmux pour cacher un programme | Un intrus y garde son accès | Chercher les processus `tmux` inattendus |
| `pipe-pane` | Journal de session en clair | Droits 600, durée limitée |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucune session privilégiée laissée détachée sans besoin | Essentiel | Avis | — |
| Socket accessible à son seul propriétaire | Essentiel | Avis | [S1] |
| Couleur distincte pour la production | Essentiel | Avis | — |
| Verrouillage après inactivité | Renforcé | Avis | [S1] |
| Inventaire régulier des sessions sur les serveurs | Renforcé | Avis | — |
| Interventions sensibles enregistrées par un bastion | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (root), sans réseau. Deux comptes sont créés, `alice` et `bob`.

**`tmux.sh`**
```bash
# tmux.sh : deux comptes, alice et bob, sur une machine de test
for u in alice bob; do id $u >/dev/null 2>&1 || useradd -m -s /bin/bash $u; done
a() { su - alice -c "$1"; }
echo "== 1. une session détachée"; a "tmux new-session -d -s maint -n travail"
a "tmux send-keys -t maint:travail 'for i in \$(seq 1 300); do echo etape \$i; sleep 1; done' Enter"; sleep 3
a "tmux list-sessions -F '#{session_name} : #{session_windows} fenetre, clients : #{session_attached}'"
echo "== 2. la connexion d'origine est finie, le travail continue"; a "tmux capture-pane -p -t maint:travail" | grep ^etape | tail -1; sleep 3
a "tmux capture-pane -p -t maint:travail" | grep ^etape | tail -1
echo "== 3. fenêtres et volets"; a "tmux new-window -d -t maint -n journaux 'tail -f /dev/null'; tmux split-window -d -h -t maint:journaux; tmux list-panes -s -t maint -F '#{window_index}.#{pane_index} #{window_name} #{pane_current_command}'"
echo "== 4. taper dans tous les volets d'une fenêtre"; a "tmux new-window -d -t maint -n parc; tmux split-window -d -t maint:parc; tmux set-option -w -t maint:parc synchronize-panes on; tmux send-keys -t maint:parc 'echo recu' Enter"; sleep 1
for v in 0 1; do a "tmux capture-pane -p -t maint:parc.$v" | grep -c '^recu'; done
echo "== 5. qui peut entrer ?"; S=/tmp/tmux-$(id -u alice)/default; stat -c '%A %U %n' /tmp/tmux-$(id -u alice) $S
su - bob -c "tmux -S $S list-sessions"; echo "bob : code $?"
a "tmux send-keys -t maint:journaux.1 'export MDP=secret-du-labo' Enter"; sleep 1
echo "root lit le volet d'alice : $(tmux -S $S capture-pane -p -J -t maint:journaux.1 | grep -o 'MDP=.*')"
echo "== 6. effacer l'historique d'un volet"; a "tmux send-keys -t maint:journaux.1 clear Enter; sleep 1; tmux clear-history -t maint:journaux.1"; tmux -S $S capture-pane -p -S - -t maint:journaux.1 | grep -c MDP
echo "== 7. fin"; a "tmux kill-session -t maint; tmux list-sessions"
```
```bash
apt-get install -y tmux
bash tmux.sh
```
**Résultat obtenu lors de l'essai** (tmux 3.5a)
```text
== 1. une session détachée
maint : 1 fenetre, clients : 0
== 2. la connexion d'origine est finie, le travail continue
etape 4
etape 7
== 3. fenêtres et volets
0.0 travail sleep
1.0 journaux tail
1.1 journaux bash
== 4. taper dans tous les volets d'une fenêtre
1
1
== 5. qui peut entrer ?
drwx------ alice /tmp/tmux-1000
srw-rw---- alice /tmp/tmux-1000/default
error connecting to /tmp/tmux-1000/default (Permission denied)
bob : code 1
root lit le volet d'alice : MDP=secret-du-labo
== 6. effacer l'historique d'un volet
0
== 7. fin
no server running on /tmp/tmux-1000/default
```
**Questions**
1. Aucun client n'est attaché : comment sait-on que le travail avance ?
2. Pourquoi `bob` est-il refusé ? Et root ?
3. Le secret a été tapé dans un volet. Où subsiste-t-il après `clear` seul ?
4. Quelle commande lancer en quittant un serveur ?

*Réponses :* 1. `etape` progresse entre deux lectures de l'écran. 2. Le dossier du socket est réservé à `alice` (`drwx------`) ; root passe outre : tmux ne protège pas contre l'administrateur. 3. Dans l'historique du volet, relu par `capture-pane -S -`, et souvent dans celui du shell. 4. `tmux ls`, puis `tmux kill-session` pour ce qui n'a plus lieu d'être.

## Fiches liées
- [[Guide_OpenSSH]]
- [[Guide_Ansible]]
- [[Bastion_d_administration]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Guide_Vim]]
- [[Bash_et_Zsh_les_bases]]
- [[Bash_processus_et_taches]]

## Sources
- [S1] *tmux(1), page de manuel*, Projet tmux, version branche master, 2026-12-27 — https://raw.githubusercontent.com/tmux/tmux/master/tmux.1
- [S2] *tmux(1)*, Debian, version Debian 13 (3.5a), 2026-12-27 — https://manpages.debian.org/trixie/tmux/tmux.1.en.html
- [S3] *tmux - Getting Started*, Projet tmux, version page du 14/08/2026, 2026-12-27 — https://github.com/tmux/tmux/wiki/Getting-Started
