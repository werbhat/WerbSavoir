---
id: SAV-13-039
titre: "Ansible - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-30
sources:
  - titre: "Ansible playbooks"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_intro.html
  - titre: "How to build your inventory"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/inventory_guide/intro_inventory.html
  - titre: "Encrypting content with Ansible Vault"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/vault_guide/vault_encrypting_content.html
  - titre: "Validating tasks - check mode and diff mode"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html
  - titre: "Understanding privilege escalation - become"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_privilege_escalation.html
  - titre: "General tips"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/tips_tricks/ansible_tips_tricks.html
  - titre: "Using variables"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_variables.html
  - titre: "Logging Ansible output"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/reference_appendices/logging.html
  - titre: "Releases and maintenance"
    organisme: Projet Ansible
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/reference_appendices/release_and_maintenance.html
  - titre: "Managing Windows hosts with Ansible"
    organisme: Projet Ansible
    version: "Ansible 15"
    date: 2026-12-27
    url: https://docs.ansible.com/projects/ansible/latest/os_guide/intro_windows.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Ansible : guide et aide-mémoire

## L'essentiel en 3 lignes
- Ansible décrit **l'état voulu** des serveurs dans des fichiers texte, puis s'y connecte en SSH et corrige ce qui diffère. Rien à installer sur les serveurs, sauf Python.
- Commande à connaître : `ansible-playbook durcir.yml --check --diff --limit srv1` — voir avant de faire, sur une seule machine.
- Le poste qui lance Ansible a les clés de **tout le parc** : c'est l'une des machines les plus sensibles.

## Fonctionnement
### Les mots
```text
poste de contrôle ──SSH──> srv1, srv2…     (WinRM, PSRP ou SSH pour Windows)
  inventaire  : quelles machines ?
  playbook    : quel état ?
  module      : l'outil qui obtient cet état (copy, service, user…)
```

| Mot | Sens |
|---|---|
| **Inventaire** | Liste des machines, rangées par groupes, avec leurs variables |
| **Playbook** | Fichier YAML : des tâches, pour un groupe |
| **Tâche** | Un module et ses réglages |
| **Handler** | Une tâche lancée à la fin, **seulement si** quelque chose a changé |
| **Rôle** | Un ensemble réutilisable : tâches, modèles, variables |
| **Collection** | Un paquet de modules : `ansible.posix`, `community.general` |
| **Coffre** (*Vault*) | Des secrets chiffrés dans les fichiers |

### L'idée centrale : l'idempotence
Relancer le même playbook ne change plus rien : `changed=0`. C'est ce qui permet :
- de relancer sans crainte ;
- de **détecter un écart** : si `changed` n'est pas nul, quelqu'un a modifié la machine.

Les modules `command` et `shell` ne savent pas s'ils ont changé quelque chose : préciser `changed_when`, ou `creates`.

### Versions
| Paquet | Situation au 27/12/2026 [S9] |
|---|---|
| Ansible 15 / ansible-core 2.22 | Version courante |
| Ansible 14 / ansible-core 2.21 | Fin de vie annoncée en décembre 2026 |
| Ansible 13 et avant | Plus maintenus : failles non corrigées possibles |

Debian 13 livre ansible-core **2.19**, version des essais. Debian assure ses propres correctifs ; pour suivre le projet, installer dans un environnement Python : `pipx install --include-deps ansible`.

### Où ranger
```text
parc/
├── ansible.cfg
├── production/inventaire.yml        # un inventaire PAR environnement
├── essai/inventaire.yml
├── group_vars/web/vars.yml          # variables lisibles
├── group_vars/web/vault.yml         # variables chiffrées, préfixe vault_
├── roles/ssh/{tasks,handlers,templates,defaults}/
└── site.yml
```
Le tout dans [[Guide_Git]] : l'historique dit qui a changé quoi, et pourquoi [S6].

## Aide-mémoire
### Commandes
| Commande | Effet |
|---|---|
| `ansible all -m ansible.builtin.ping` | Joindre toutes les machines |
| `ansible web -b -m ansible.builtin.command -a 'uptime'` | Une commande, en root (`-b`) |
| `ansible srv1 -m ansible.builtin.setup` | Tout ce qu'Ansible sait d'une machine |
| `ansible-inventory --graph` | Groupes et machines |
| `ansible-inventory --host srv2` | Variables d'une machine |
| `ansible-playbook site.yml` | Appliquer |
| `--check` | **Simuler** |
| `--diff` | Montrer les lignes modifiées |
| `--limit srv1` | Une machine ou un groupe |
| `--tags ssh`, `--skip-tags` | Une partie des tâches |
| `--list-hosts`, `--list-tasks` | Qui, quoi, sans rien faire |
| `--start-at-task "…"` | Reprendre |
| `-e version=2` | Variable prioritaire sur toutes les autres |
| `-K` | Demander le mot de passe de sudo |
| `-v`, `-vvv` | Détails |
| `ansible-lint` | Erreurs et mauvaises habitudes |
| `ansible-doc ansible.builtin.copy` | Aide d'un module, hors ligne |
| `ansible-galaxy collection install ansible.posix:==2.1.0` | Installer une collection, version fixée |

### Lire le bilan
```text
srv2 : ok=4 changed=1 unreachable=0 failed=1 skipped=1 rescued=0 ignored=0
```
| Mot | Sens |
|---|---|
| `ok` | Tâches réussies, changées ou non |
| `changed` | Modifications faites (ou à faire, avec `--check`) |
| `unreachable` | Connexion impossible |
| `failed` | Arrêt pour cette machine ; les autres continuent |

### Modules courants (`ansible.builtin.`)
| Module | Pour |
|---|---|
| `copy`, `template` | Déposer un fichier ; avec des variables |
| `lineinfile`, `blockinfile` | Une ligne, un bloc dans un fichier existant |
| `file` | Droits, dossiers, liens, suppression |
| `apt`, `dnf`, `package` | Paquets |
| `service`, `systemd_service` | Services |
| `user`, `group`, `authorized_key` (`ansible.posix`) | Comptes et clés |
| `command`, `shell` | En dernier recours |
| `assert`, `stat`, `uri` | **Vérifier** le résultat |

Toujours le nom complet (`ansible.builtin.copy`) et `state:` écrit [S6].

### Variables : qui gagne ?
Du plus faible au plus fort [S7], en abrégé :
```text
valeurs par défaut d'un rôle  <  groupe  <  machine  <  vars du playbook  <  vars_files  <  vars de rôle  <  -e
```
**Piège rencontré pendant l'essai :** `port_appli: 8081` était défini pour `srv2` dans l'inventaire, et `port_appli: 8080` dans le `vars:` du playbook, en croyant y mettre une valeur par défaut. Le playbook gagne : `srv2` a reçu 8080, **sans erreur**. Une valeur par défaut se place dans le groupe ou dans `defaults/` d'un rôle.

### Les secrets
| Commande | Effet |
|---|---|
| `ansible-vault create secrets.yml` | Créer un fichier chiffré |
| `ansible-vault edit`, `view` | Modifier, lire |
| `ansible-vault rekey` | Changer le mot de passe du coffre |
| `ansible-vault encrypt_string --stdin-name cle_api` | Chiffrer **une** valeur, lue au clavier |
| `--ask-vault-pass`, `--vault-password-file` | Donner le mot de passe |

- Ne pas taper le secret dans la commande : il resterait dans l'historique [S3].
- `no_log: true` sur toute tâche qui manipule un secret, sinon `--diff` et `-v` l'affichent. Depuis ansible-core 2.22, les valeurs issues du coffre sont aussi masquées dans la sortie [S8] : garder `no_log`, car les versions livrées par les distributions sont souvent plus anciennes.
- Le coffre protège le fichier dans Git ; sur le serveur, le secret est en clair, protégé par les droits du fichier.

## Cas d'usage commentés
### Appliquer sans casser
1. `--syntax-check`, puis `ansible-lint`.
2. `--check --diff --limit <une machine>`.
3. Application sur cette machine ; vérification réelle du service.
4. Puis par vagues : `serial: "20%"` et `max_fail_percentage: 10` dans le playbook.
5. Relancer : `changed=0` attendu.

`--check` a une limite : une tâche qui dépend du résultat d'une tâche précédente ne peut pas être simulée correctement [S4].

### Se protéger de soi-même
| Danger | Parade |
|---|---|
| Couper SSH sur tout le parc | `validate:` ou `sshd -t` **avant** le rechargement ; garder une session ouverte ; `serial: 1` |
| Se tromper d'environnement | Un inventaire par environnement [S6], jamais `hosts: all` sans `--limit` |
| Effacer trop | `--check --diff` relu à deux |

### Détecter les écarts
Chaque nuit, `--check --diff` et une alerte si `changed` ou `failed` n'est pas nul. On découvre ainsi les modifications manuelles… et parfois une intrusion. Le compte utilisé peut alors être limité.

### Windows
Machines sous Windows 10, Server 2016 ou plus récent, par WinRM, PSRP ou SSH [S10] ; modules `ansible.windows`. Préférer Kerberos ou un certificat à un mot de passe simple. Le poste de contrôle, lui, est sous Linux (ou WSL).

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `UNREACHABLE` | Clé, nom, pare-feu, empreinte du serveur | Essayer `ssh` avec le même compte |
| `Missing sudo password` | sudo demande un mot de passe | `-K` |
| Le playbook reste figé | Une question attend une réponse (sudo) | Ctrl+C, puis `-K` [S5] |
| Variable ignorée | Une autre, plus forte | `ansible-inventory --host`, tableau plus haut |
| Handler jamais lancé | Rien n'a changé, ou une tâche a échoué avant | `--force-handlers`, ou corriger puis relancer |
| `changed` à chaque passage | `command`, `shell` | `changed_when`, module adapté |
| `yes`, `0644` mal compris | Règles de YAML | `true`, `"0644"` entre guillemets |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Poste de contrôle pris | Root sur tout le parc en quelques secondes | Machine dédiée, durcie, sans navigation ; accès par bastion |
| Clé SSH sans phrase de passe | Copie = accès au parc | Agent, clé matérielle, ou certificats SSH de courte durée |
| Clé **privée** partagée entre administrateurs, ou mise dans le dépôt des rôles | Accès au parc pour tout lecteur, sans trace nominative | Une clé par personne ; seuls les `.pub` vont dans les rôles ([[Guide_OpenSSH]]) |
| `host_key_checking = False` | Interception possible | Le laisser actif ; distribuer les empreintes |
| Secrets en clair dans Git | Fuite définitive, même après effacement | Coffre ; contrôle avant envoi |
| Mot de passe du coffre dans le dépôt | Coffre inutile | Fichier à part, hors de Git |
| Rôle téléchargé, non relu | Il s'exécute **en root partout** | Version fixée, relecture, copie interne |
| Dépôt modifiable par trop de monde | Écrire dans le dépôt = être root | Relecture obligatoire, branches protégées |
| Compte `NOPASSWD: ALL` sur chaque serveur | Rebond | Compte réservé, source limitée au poste de contrôle |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Playbooks suivis dans un gestionnaire de versions | Essentiel | Recommandation | [S6] |
| Secrets chiffrés avec le coffre, jamais tapés dans la commande | Essentiel | Recommandation | [S3] [S6] |
| `no_log` sur les tâches qui voient un secret | Essentiel | Recommandation | [S8] |
| Production et essai séparés dans des inventaires distincts | Essentiel | Recommandation | [S6] |
| Version maintenue d'Ansible | Essentiel | Recommandation | [S9] |
| Vérification des empreintes SSH active | Essentiel | Avis | — |
| Essai sur une plateforme avant la production | Essentiel | Recommandation | [S6] |
| Poste de contrôle dédié, accès tracé | Renforcé | Avis | — |
| Recherche quotidienne des écarts | Renforcé | Avis | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : trois conteneurs sur un réseau Docker **interne**. Le compte `automate` avec sudo sans mot de passe est un raccourci de laboratoire.

**`Dockerfile`** (avec Internet, une fois) : `docker build -t werbsavoir-ansible .`
```dockerfile
FROM debian:13-slim
RUN apt-get update && apt-get install -y --no-install-recommends ansible ansible-lint openssh-server openssh-client sudo python3 procps
```
Dans un dossier vide, placer les fichiers suivants, dont `templates/appli.conf.j2`.

**`parc.sh`** : le parc.
```bash
# parc.sh : un poste de contrôle et deux serveurs, sur un réseau interne
docker network create --internal werbsavoir-parc >/dev/null
for n in controle srv1 srv2; do docker run -d --name werbsavoir-$n --hostname $n --network werbsavoir-parc --network-alias $n werbsavoir-ansible sleep infinity >/dev/null; done
docker exec werbsavoir-controle ssh-keygen -q -t ed25519 -N '' -f /root/.ssh/id_ed25519
for n in srv1 srv2; do
  docker exec werbsavoir-$n sh -c 'useradd -m automate; echo "automate ALL=(ALL) NOPASSWD: ALL" > /etc/sudoers.d/automate; mkdir -p /run/sshd; service ssh start' >/dev/null
  docker exec werbsavoir-controle cat /root/.ssh/id_ed25519.pub | docker exec -i werbsavoir-$n sh -c 'install -d -m 700 -o automate -g automate /home/automate/.ssh; cat > /home/automate/.ssh/authorized_keys'
  # l'empreinte du serveur est lue SUR le serveur, puis donnée au poste de contrôle
  docker exec werbsavoir-$n cat /etc/ssh/ssh_host_ed25519_key.pub | sed "s/^/$n /" | docker exec -i werbsavoir-controle sh -c 'cat >> /root/.ssh/known_hosts'
done
docker cp . werbsavoir-controle:/labo >/dev/null
```
**`ansible.cfg`**
```ini
[defaults]
inventory = inventaire.yml
vault_password_file = .mdp_coffre
host_key_checking = True
interpreter_python = auto_silent
```
**`inventaire.yml`**
```yaml
all:
  vars:
    ansible_user: automate
  children:
    web:
      vars:
        port_appli: 8080        # valeur du groupe
      hosts:
        srv1:
        srv2:
          port_appli: 8081    # valeur propre à srv2 : elle gagne
```
**`durcir.yml`**
```yaml
---
- name: Durcir SSH et configurer l'application
  hosts: web
  become: true
  vars_files:
    - secrets.yml
  tasks:
    - name: Régler le serveur SSH
      ansible.builtin.copy:
        dest: /etc/ssh/sshd_config.d/10-durcissement.conf
        content: |
          PasswordAuthentication no
          PermitRootLogin no
          MaxAuthTries 3
        owner: root
        group: root
        mode: "0644"
      notify: Recharger SSH

    - name: Contrôler la configuration complète de SSH
      ansible.builtin.command: sshd -t
      changed_when: false

    - name: Déposer la configuration de l'application
      ansible.builtin.template:
        src: appli.conf.j2
        dest: /etc/appli.conf
        owner: root
        group: root
        mode: "0600"
      no_log: true

    - name: Lire le réglage réellement appliqué
      ansible.builtin.command: sshd -T
      register: reglage
      changed_when: false
      check_mode: false

    - name: Vérifier que les mots de passe sont refusés
      ansible.builtin.assert:
        that: "'passwordauthentication no' in reglage.stdout"
        success_msg: "SSH : clés seulement"
        fail_msg: "SSH accepte encore les mots de passe"

  handlers:
    - name: Recharger SSH
      ansible.builtin.service:
        name: ssh
        state: reloaded
```
**`appli.conf.j2`** (à placer dans `templates/`)
```jinja
# {{ ansible_managed }}
serveur = {{ inventory_hostname }}
port = {{ port_appli }}
cle_api = {{ coffre_cle_api }}
```
**`essai.sh`**
```bash
# essai.sh : à lancer sur le poste de contrôle, dans /labo
export ANSIBLE_NOCOLOR=1; bilan() { sed -n '/PLAY RECAP/,$p' | tail -n +2 | tr -s ' ' | grep -v '^$'; }
head -c 32 /dev/urandom | base64 > .mdp_coffre; chmod 600 .mdp_coffre
echo "coffre_cle_api: valeur-secrete-du-labo" > secrets.yml; ansible-vault encrypt secrets.yml
echo "== 1. le secret est chiffré"; head -c 60 secrets.yml; echo
echo "== 2. joindre les serveurs"; ansible web -m ansible.builtin.ping | grep -E 'SUCCESS|UNREACHABLE'
echo "== 3. contrôle de la syntaxe et du style"; ansible-playbook durcir.yml --syntax-check; ansible-lint --offline -q durcir.yml && echo "style : rien à signaler"
echo "== 4. simulation sur un seul serveur"; ansible-playbook durcir.yml --check --diff --limit srv1 2>&1 | sed -n '/Régler/,/Contrôler/p' | grep -vE '^$|Contrôler'
echo "== 5. application"; ansible-playbook durcir.yml | tee passe1.log | grep -E 'msg|HANDLER'; bilan < passe1.log
echo "== 6. deuxième passage"; ansible-playbook durcir.yml | bilan
echo "== 7. le fichier obtenu"; ansible srv2 -b -m ansible.builtin.command -a 'cat /etc/appli.conf' | tail -4; ansible web -b -m ansible.builtin.command -a 'stat -c "%a %U" /etc/appli.conf' | paste - -
echo "== 8. quelqu'un modifie srv2 à la main"
ansible srv2 -b -m ansible.builtin.shell -a 'echo "PasswordAuthentication yes" > /etc/ssh/sshd_config.d/10-durcissement.conf' >/dev/null
ansible-playbook durcir.yml --check --diff > derive.log 2>&1; grep -E '^[-+][A-Z]' derive.log; bilan < derive.log
ansible-playbook durcir.yml | bilan
echo "== 9. le secret a-t-il fuité à l'écran ?"; cat passe1.log derive.log | grep -c valeur-secrete
echo "== 10. le même essai sans no_log"; sed 's/no_log: true/no_log: false/' durcir.yml > bavard.yml
ansible srv1 -b -m ansible.builtin.file -a 'path=/etc/appli.conf state=absent' >/dev/null
ansible-playbook bavard.yml --check --diff --limit srv1 | grep -E '^\+[a-z]'
echo "== 11. variable écrite dans le playbook"; sed 's/^  vars_files:/  vars:\n    port_appli: 9999\n&/' durcir.yml > force.yml
ansible-playbook force.yml >/dev/null; ansible srv2 -b -m ansible.builtin.command -a 'grep port /etc/appli.conf' | tail -1
```
```bash
bash parc.sh
docker exec -w /labo werbsavoir-controle bash essai.sh
docker rm -f werbsavoir-controle werbsavoir-srv1 werbsavoir-srv2; docker network rm werbsavoir-parc
```
**Résultat obtenu lors de l'essai** (ansible-core 2.19.11)
```text
== 1. le secret est chiffré
$ANSIBLE_VAULT;1.1;AES256
6434396532393664636530646338633662
== 2. joindre les serveurs
srv2 | SUCCESS => {
srv1 | SUCCESS => {
== 3. contrôle de la syntaxe et du style

playbook: durcir.yml
style : rien à signaler
== 4. simulation sur un seul serveur
TASK [Régler le serveur SSH] ***************************************************
--- before
+++ after: /etc/ssh/sshd_config.d/10-durcissement.conf
@@ -0,0 +1,3 @@
+PasswordAuthentication no
+PermitRootLogin no
+MaxAuthTries 3
changed: [srv1]
== 5. application
    "msg": "SSH : clés seulement"
    "msg": "SSH : clés seulement"
RUNNING HANDLER [Recharger SSH] ************************************************
srv1 : ok=7 changed=3 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0 
srv2 : ok=7 changed=3 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0 
== 6. deuxième passage
srv1 : ok=6 changed=0 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0 
srv2 : ok=6 changed=0 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0 
== 7. le fichier obtenu
# Ansible managed
serveur = srv2
port = 8081
cle_api = valeur-secrete-du-labo
srv1 | CHANGED | rc=0 >>	600 root
srv2 | CHANGED | rc=0 >>	600 root
== 8. quelqu'un modifie srv2 à la main
-PasswordAuthentication yes
+PasswordAuthentication no
+PermitRootLogin no
+MaxAuthTries 3
srv1 : ok=5 changed=0 unreachable=0 failed=0 skipped=1 rescued=0 ignored=0 
srv2 : ok=4 changed=1 unreachable=0 failed=1 skipped=1 rescued=0 ignored=0 
srv1 : ok=6 changed=0 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0 
srv2 : ok=7 changed=2 unreachable=0 failed=0 skipped=0 rescued=0 ignored=0 
== 9. le secret a-t-il fuité à l'écran ?
0
== 10. le même essai sans no_log
+serveur = srv1
+port = 8080
+cle_api = valeur-secrete-du-labo
== 11. variable écrite dans le playbook
port = 9999
```
**Questions**
1. Au deuxième passage, `changed=0`. Que prouve cette ligne ?
2. À l'étape 8, pourquoi `failed=1` sur `srv2` pendant la **simulation** ?
3. Le fichier de l'application est lisible par qui sur `srv2` ? Le coffre le protège-t-il encore ?
4. Comparer les étapes 9 et 10 : qu'apporte `no_log` ?
5. Étape 11 : pourquoi `srv2` n'utilise-t-il plus 8081 ?

*Réponses :* 1. Les serveurs sont déjà dans l'état décrit : le playbook est idempotent. 2. La simulation ne corrige rien : `sshd -T` lit le réglage **réel**, qui accepte encore les mots de passe ; le contrôle final échoue donc, à raison. 3. Par root seulement (600) ; non, une fois déposé il est en clair. 4. Sans lui, `--diff` écrit la clé à l'écran, donc dans les journaux. 5. Les variables d'un playbook passent devant celles de l'inventaire.

## Fiches liées
- [[Guide_OpenSSH]]
- [[Guide_Git]]
- [[Guide_Docker]]
- [[Guide_PowerShell]]
- [[Bastion_d_administration]]
- [[Guide_Vault]]

## Sources
- [S1] *Ansible playbooks*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_intro.html
- [S2] *How to build your inventory*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/inventory_guide/intro_inventory.html
- [S3] *Encrypting content with Ansible Vault*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/vault_guide/vault_encrypting_content.html
- [S4] *Validating tasks: check mode and diff mode*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html
- [S5] *Understanding privilege escalation: become*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_privilege_escalation.html
- [S6] *General tips*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/tips_tricks/ansible_tips_tricks.html
- [S7] *Using variables*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_variables.html
- [S8] *Logging Ansible output*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/reference_appendices/logging.html
- [S9] *Releases and maintenance*, Projet Ansible, version page consultée, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/reference_appendices/release_and_maintenance.html
- [S10] *Managing Windows hosts with Ansible*, Projet Ansible, version Ansible 15, 2026-12-27 — https://docs.ansible.com/projects/ansible/latest/os_guide/intro_windows.html
