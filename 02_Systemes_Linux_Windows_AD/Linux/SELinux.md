---
id: SAV-02-013
titre: SELinux - comprendre, dépanner, corriger
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Linux
niveau: Élevé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "The SELinux Notebook - Mandatory Access Control"
    organisme: SELinux Project
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/mac.md
  - titre: "The SELinux Notebook - Type Enforcement"
    organisme: SELinux Project
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/type_enforcement.md
  - titre: "The SELinux Notebook - Security Context"
    organisme: SELinux Project
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/security_context.md
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-10-03
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
  - titre: "The SELinux Notebook - MLS and MCS"
    organisme: SELinux Project
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/mls_mcs.md
  - titre: "Changing SELinux States and Modes"
    organisme: Fedora Project
    version: "revue du 2023-08-09"
    date: 2023-08-09
    url: https://docs.fedoraproject.org/en-US/quick-docs/selinux-changing-states-and-modes/
  - titre: "The SELinux Notebook - Modes"
    organisme: SELinux Project
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/modes.md
  - titre: "semanage-fcontext(8)"
    organisme: man7.org (pages de manuel Linux)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/semanage-fcontext.8.html
  - titre: "restorecon(8)"
    organisme: man7.org (pages de manuel Linux)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/restorecon.8.html
  - titre: "Troubleshooting problems related to SELinux"
    organisme: Fedora Project
    version: "revue du 2023-06-18"
    date: 2023-06-18
    url: https://docs.fedoraproject.org/en-US/quick-docs/selinux-troubleshooting/
  - titre: "SELinux (wiki)"
    organisme: Debian
    version: "page du 2026-03-13"
    date: 2026-03-13
    url: https://wiki.debian.org/SELinux
  - titre: "audit2allow(1)"
    organisme: man7.org (pages de manuel Linux)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man1/audit2allow.1.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SELinux : comprendre, dépanner, corriger

## L'essentiel en 3 lignes
- SELinux ajoute aux droits Unix un **contrôle d'accès obligatoire** : le noyau consulte une politique, et ni l'application ni le propriétaire du fichier ne peuvent la contourner [S1].
- Tout repose sur des **étiquettes** : un processus a un domaine (`httpd_t`), un fichier a un type (`httpd_sys_content_t`), et seule une règle explicite autorise l'un à toucher l'autre [S2].
- Devant un refus, on corrige **l'étiquette, le port ou le booléen**. On ne désactive pas SELinux, et on n'accepte pas `audit2allow` sans réfléchir.

## Fonctionnement
### Droits classiques et contrôle obligatoire
| | Droits Unix (DAC) | SELinux (MAC) |
|---|---|---|
| Qui décide | Le propriétaire du fichier | La politique chargée dans le noyau |
| Critère | Utilisateur, groupe, autres | Contexte du processus et contexte de l'objet |
| `root` | Passe presque partout | Limité par le domaine dans lequel il s'exécute |
| Ce qui n'est pas prévu | Dépend des bits `rwx` | Refusé |

Les deux contrôles se cumulent. Le noyau vérifie **d'abord** les droits Unix ; SELinux n'est consulté que s'ils autorisent l'accès [S1]. Conséquence pratique : si les droits Unix refusent déjà, **aucun message SELinux n'apparaît**. Un refus sans trace SELinux se cherche donc du côté de `chmod`, `chown` ou d'une ACL.

### Lire un contexte
Un contexte s'écrit `utilisateur:rôle:type:niveau` [S3].

```text
system_u:system_r:httpd_t:s0                       processus Apache
system_u:object_r:httpd_sys_content_t:s0           page web
unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023   session d'administrateur
```

| Champ | Rôle | Importance au quotidien |
|---|---|---|
| Utilisateur (`system_u`) | Identité SELinux, distincte du compte Linux | Sert à confiner les comptes interactifs |
| Rôle (`system_r`) | Types qu'un utilisateur peut atteindre ; `object_r` pour les fichiers | Faible |
| **Type** (`httpd_t`) | Appelé *domaine* pour un processus | **C'est lui qui décide dans presque tous les cas** |
| Niveau (`s0:c1,c2`) | Sensibilité et catégories (MLS, MCS) | Sépare les machines virtuelles et les conteneurs |

L'option `-Z` affiche le contexte dans les outils habituels : `ls -Z`, `ps -eZ`, `id -Z`.

### Règles et transitions
La politique est une liste d'autorisations de la forme « le domaine A peut faire l'action B sur le type C, pour la classe d'objet D » [S2] :

```text
allow httpd_t httpd_sys_content_t : file { read getattr open };
```

Un service n'entre pas dans son domaine par hasard. systemd lance un binaire étiqueté `httpd_exec_t`, et une **règle de transition** place le processus dans `httpd_t` [S2]. Lancé autrement, par exemple avec un binaire copié à un autre endroit, le programme peut se retrouver dans un domaine différent.

### La politique « targeted »
C'est la politique livrée en standard par Fedora, RHEL et leurs dérivés. Les services connus sont confinés dans leur propre domaine ; la majorité des autres processus, dont les sessions des utilisateurs, restent dans `unconfined_t`, très permissif [S2]. Sur la machine de test, `semanage login -l` le montre : le compte par défaut est associé à `unconfined_u`.

SELinux « activé » ne confine donc **pas** automatiquement les personnes qui se connectent. L'ANSSI demande de confiner aussi les utilisateurs interactifs sans privilège (R47) [S4].

### Catégories MCS
Deux machines virtuelles ou deux conteneurs partagent le même type, mais reçoivent des **catégories** différentes. Ce mécanisme sert d'isolation transparente aux moteurs de conteneurs et de virtualisation [S5] : le conteneur A, compromis, ne lit pas les fichiers du conteneur B, même si le type est identique. Voir [[Niveaux_d_isolation]].

### Trois modes
| Mode | Effet | Usage |
|---|---|---|
| `enforcing` | Applique et journalise | Production |
| `permissive` | N'interdit rien, journalise ce qui aurait été refusé | Mise au point, durée limitée |
| `disabled` | Aucun contrôle, aucune étiquette posée | À éviter |

```sh
getenforce                 # mode courant
sestatus                   # mode courant, mode au démarrage, politique
setenforce 0               # permissif jusqu'au redémarrage
setenforce 1               # retour en mode enforcing
```

Le mode au démarrage se règle dans `/etc/selinux/config` [S6]. Pour désactiver totalement SELinux, la documentation passe par le paramètre de noyau `selinux=0` ; il doit rester exceptionnel.

Mieux que le permissif global : le **permissif par domaine** [S7]. Un seul service est observé, le reste du système reste protégé.

```sh
semanage permissive -a httpd_t     # httpd_t seul devient permissif
semanage permissive -l
semanage permissive -d httpd_t     # retour à la normale
```

En mode permissif, chaque refus n'est journalisé qu'**une fois** : l'absence de répétition ne veut pas dire que le problème a disparu [S6].

### Où se règle quoi
**Légende** : ✅ conservé · ❌ perdu

| Besoin | Commande | Persistant ? |
|---|---|---|
| Changer l'étiquette d'un fichier, essai rapide | `chcon -t TYPE fichier` | ❌ Non : perdu au prochain `restorecon` |
| Déclarer l'étiquette normale d'un chemin | `semanage fcontext -a -t TYPE 'motif'` | ✅ Oui |
| Appliquer les étiquettes déclarées | `restorecon -Rv chemin` | ✅ Oui |
| Autoriser un service sur un port | `semanage port -a -t TYPE -p tcp N` | ✅ Oui |
| Activer une option prévue par la politique | `setsebool -P nom on` | ✅ Oui, grâce à `-P` |
| Ajouter une règle nouvelle | `audit2allow -M nom`, puis `semodule -i nom.pp` | ✅ Oui |

L'ordre du tableau est aussi l'ordre dans lequel chercher la solution. La dernière ligne est le dernier recours (avis).

`semanage fcontext` ne touche **aucun fichier** : il enregistre une règle [S8]. C'est `restorecon` qui pose les étiquettes [S9]. Oublier la seconde commande est l'erreur la plus courante.

### Copier ou déplacer
- `cp` crée un fichier neuf, qui prend l'étiquette du dossier d'arrivée.
- `mv` conserve l'étiquette d'origine.

Un site préparé dans `/root` puis **déplacé** vers le dossier web est donc refusé par Apache, alors que la même opération avec `cp` fonctionne. L'exercice le montre.

### Lire un refus
```text
avc:  denied  { getattr } for  pid=2475 comm="httpd" path="/srv/site/index.html"
      scontext=system_u:system_r:httpd_t:s0
      tcontext=unconfined_u:object_r:var_t:s0  tclass=file permissive=0
```

| Élément | Question à se poser |
|---|---|
| `{ getattr }` | Quelle action est refusée ? |
| `comm`, `pid` | Par quel programme ? |
| `scontext` | Est-il dans le bon domaine ? |
| `path`, `tcontext` | **Cette étiquette est-elle normale pour ce chemin ?** Ici non : `var_t` n'est pas un contenu web |
| `tclass` | Fichier, dossier, socket, port ? |
| `permissive` | `0` : accès bloqué ; `1` : seulement signalé |

### Méthode de dépannage
1. Reproduire l'erreur, puis chercher les refus récents :

```sh
ausearch -m AVC,USER_AVC,SELINUX_ERR,USER_SELINUX_ERR -ts recent
```

2. **Étiquette** : comparer l'étiquette réelle à l'étiquette attendue avec `matchpathcon -V chemin`. Si elles diffèrent, `restorecon` suffit. Si le chemin n'est pas standard, `semanage fcontext` puis `restorecon`.
3. **Port** : si le refus porte sur `name_bind`, déclarer le port.
4. **Booléen** : chercher une option existante, `semanage boolean -l | grep httpd`.
5. **Rien dans le journal** alors que `setenforce 0` règle le problème : certains refus sont volontairement tus (`dontaudit`). `semodule -DB` les affiche, `semodule -B` rétablit le silence [S10].
6. **Accès légitime sans option prévue** : écrire un module minimal, relu ligne à ligne.
7. **Accès illégitime** : la politique a fait son travail. C'est peut-être une intrusion, voir [[Gestion_d_un_incident]].

La plupart des refus viennent d'une mauvaise configuration [S10], mais l'étape 7 existe.

### Réactiver SELinux sur un serveur où il était désactivé
Les fichiers créés pendant la désactivation n'ont **pas d'étiquette**. Passer directement en `enforcing` peut empêcher le démarrage. Procédure de Fedora [S6] :

1. Retirer `selinux=0` de la ligne de commande du noyau s'il s'y trouve, et mettre `SELINUX=permissive` dans `/etc/selinux/config`.
2. Demander un réétiquetage complet : `fixfiles -F onboot`, puis redémarrer.
3. Vérifier l'absence de refus dans le journal, et corriger ce qui doit l'être.
4. Mettre `SELINUX=enforcing`, puis redémarrer.

### Selon les distributions
- **Fedora, RHEL, AlmaLinux, Rocky Linux** : SELinux est le mécanisme par défaut.
- **Debian** : les noyaux le contiennent, mais il est désactivé par défaut [S11] ; c'est AppArmor qui est actif, voir [[AppArmor]].

SELinux et AppArmor sont deux mécanismes distincts. On utilise celui que la distribution intègre et maintient (avis).

## Risques et attaques
### Ce que SELinux arrête
**Légende** : ✅ protégé ou refusé · ⚠️ protection partielle · ❌ exposé ou possible

| Situation | Droits Unix seuls | Avec SELinux |
|---|---|---|
| Faille dans une application web, lecture d'un fichier personnel en `644` | ❌ Possible | ✅ Refusée : mauvais type |
| Service compromis qui ouvre un port inhabituel | ⚠️ Possible au-dessus de 1024 | ✅ Refusé si le type du port n'est pas autorisé |
| Service compromis qui contacte la base de données ou Internet | ❌ Possible | ✅ Refusé tant que le booléen réseau est à `off` |
| Conteneur évadé qui lit les fichiers d'un autre | ⚠️ Possible si les droits le permettent | ✅ Refusé par les catégories |

### Ce qu'il n'arrête pas
- **Ce que la politique autorise** : une injection SQL passe par la connexion normale à la base.
- **Une session non confinée** : `unconfined_t` n'est guère limité.
- **Une faille du noyau** : SELinux s'exécute dans le noyau ; un attaquant qui en prend le contrôle peut le neutraliser.
- **Les droits Unix trop larges**, tant que le type est autorisé.

### Comment la protection se perd
| Erreur | Conséquence |
|---|---|
| Suivre un tutoriel qui commence par `setenforce 0` | Tout le serveur perd sa protection pour un seul service mal réglé |
| Laisser un domaine en permissif « pour l'instant » | Le service exposé n'est plus confiné, et personne ne s'en souvient |
| Accepter la sortie d'`audit2allow` telle quelle | Une règle trop large est ajoutée : ici, tout `/var` devenait lisible par Apache |
| Donner un type très ouvert à un dossier (`public_content_rw_t`) | D'autres services y accèdent |
| Utiliser `chcon` sans déclarer la règle | La correction disparaît au prochain réétiquetage |
| Activer un booléen très large (`httpd_can_network_connect`) | Le service peut joindre n'importe quelle destination |

La page de manuel d'`audit2allow` prévient elle-même qu'il faut vérifier que l'opération autorisée ne pose pas de risque, et qu'il est souvent préférable de définir un type adapté [S12].

### Signes à surveiller
- Passage en permissif ou désactivation : `getenforce` différent d'`Enforcing`.
- `semanage permissive -l` : la rubrique *Customized Permissive Types* doit être vide. La rubrique *Builtin* contient des domaines laissés permissifs par la politique elle-même (`dhcpc_hook_t`, par exemple, sur AlmaLinux 9.9).
- Nouveau module local : `semodule -lfull` montre la priorité ; les modules ajoutés à la main sont en priorité 400.
- Rafale de refus d'un service qui n'a pas été modifié : tentative d'exploitation possible.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser un contrôle d'accès obligatoire (R37) | Renforcé | Recommandation | [S4] |
| Activer SELinux en mode `enforcing` avec la politique `targeted` (R46) | Élevé | Recommandation | [S4] |
| Confiner les utilisateurs interactifs sans privilège avec `user_u` (R47) | Élevé | Recommandation | [S4] |
| Régler les booléens : interdire tas et pile exécutables, mémoire à la fois modifiable et exécutable, chargement dynamique de modules, connexion SSH directe en `sysadm_r` (R48) | Élevé | Recommandation | [S4] |
| Désinstaller les outils de débogage `setroubleshoot` en production (R49) | Élevé | Recommandation | [S4] |
| Relire toute règle proposée par `audit2allow` avant de la charger | Essentiel | Recommandation | [S12] |
| Réactiver SELinux en passant par le mode permissif et un réétiquetage complet | Essentiel | Recommandation | [S6] |
| Préférer le permissif par domaine au permissif global | Renforcé | Avis | WerbSavoir |
| Exporter les réglages locaux avec la configuration du serveur (`semanage export`) | Renforcé | Avis | WerbSavoir |
| Alerter si le mode n'est plus `enforcing` | Renforcé | Avis | WerbSavoir |

Avant d'appliquer R48, vérifiez l'état réel. Sur l'AlmaLinux 9.9 de test, installée sans réglage particulier, `selinuxuser_execstack` est à `on` et `secure_mode_insmod` à `off`. Interdire la mémoire modifiable et exécutable peut gêner les programmes qui produisent du code à l'exécution (Java, JavaScript) : testez.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Machine virtuelle AlmaLinux, Rocky Linux ou Fedora, sans donnée réelle, en `root`. Un conteneur ne suffit pas : SELinux appartient au noyau de l'hôte.

### 1. Un site refusé malgré de bons droits
```sh
dnf install -y -q httpd policycoreutils-python-utils
mkdir -p /srv/site
echo 'Bonjour du labo' > /srv/site/index.html
cat > /etc/httpd/conf.d/labo.conf <<'X'
DocumentRoot "/srv/site"
<Directory "/srv/site">
    Require all granted
</Directory>
X
systemctl restart httpd
curl -s -o /dev/null -w '%{http_code}\n' http://localhost/index.html
ls -lZ /srv/site/index.html
ausearch -m AVC -ts recent | grep index.html | tail -1
matchpathcon /srv/site/index.html /var/www/html/index.html
```

```text
403
-rw-r--r--. 1 root root unconfined_u:object_r:var_t:s0 16 … /srv/site/index.html
type=AVC … avc:  denied  { getattr } for … comm="httpd" path="/srv/site/index.html" … tcontext=unconfined_u:object_r:var_t:s0 tclass=file permissive=0
/srv/site/index.html	system_u:object_r:var_t:s0
/var/www/html/index.html	system_u:object_r:httpd_sys_content_t:s0
```

Le fichier est lisible par tous (`644`), et pourtant refusé.

### 2. Corriger l'étiquette
```sh
semanage fcontext -a -t httpd_sys_content_t '/srv/site(/.*)?'
restorecon -Rv /srv/site
curl -s http://localhost/index.html
```

```text
Relabeled /srv/site from unconfined_u:object_r:var_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
Relabeled /srv/site/index.html from unconfined_u:object_r:var_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0
Bonjour du labo
```

### 3. Copier et déplacer
```sh
echo a > /root/a; echo b > /root/b
cp /root/a /srv/site/
mv /root/b /srv/site/
ls -Z /srv/site
curl -s -o /dev/null -w 'a %{http_code}\n' http://localhost/a
curl -s -o /dev/null -w 'b %{http_code}\n' http://localhost/b
restorecon -Rv /srv/site
```

`a` répond 200. `b` répond 403 : il a gardé le type `admin_home_t`, jusqu'au `restorecon`.

### 4. Un port non prévu
```sh
echo 'Listen 8765' > /etc/httpd/conf.d/port.conf
systemctl restart httpd; echo "code $?"
ausearch -m AVC -ts recent | grep name_bind | tail -1
semanage port -a -t http_port_t -p tcp 8765
systemctl restart httpd; echo "code $?"
```

Le premier redémarrage échoue (code 1), le second réussit (code 0). Dans la politique utilisée, le port 8765 appartenait déjà à un autre service (`lirc_port_t`) : `semanage` l'indique et modifie l'affectation. Sur une version plus ancienne, il peut falloir `-m` au lieu de `-a`.

### 5. Ce qui se passe après une faille
Un script appelé par le serveur web simule une application compromise. Il tente de lire un fichier personnel **lisible par tous**.

```sh
useradd -m labo; chmod 755 /home/labo
echo secret > /home/labo/secret.txt; chmod 644 /home/labo/secret.txt
cat > /var/www/cgi-bin/lire <<'X'
#!/bin/bash
echo "Content-Type: text/plain"; echo
id -Z
cat /home/labo/secret.txt 2>&1
X
chmod 755 /var/www/cgi-bin/lire
curl -s http://localhost/cgi-bin/lire
setenforce 0; curl -s http://localhost/cgi-bin/lire; setenforce 1
```

```text
system_u:system_r:httpd_sys_script_t:s0
cat: /home/labo/secret.txt: Permission denied
system_u:system_r:httpd_sys_script_t:s0
secret
```

La seule différence entre les deux réponses est SELinux.

### 6. Relever les réglages locaux, puis nettoyer
```sh
semanage fcontext -l -C; semanage port -l -C; semanage boolean -l -C; semanage permissive -l
semanage port -d -t http_port_t -p tcp 8765
semanage fcontext -d '/srv/site(/.*)?'
rm -rf /srv/site /etc/httpd/conf.d/labo.conf /etc/httpd/conf.d/port.conf /var/www/cgi-bin/lire
userdel -r labo; systemctl restart httpd; getenforce
```

**Questions**
1. À l'étape 1, qu'aurait autorisé la règle suggérée par `audit2allow` sur le type `var_t` ?
2. Pourquoi une tentative de lecture de `/etc/shadow` par le script n'aurait-elle produit aucun message SELinux ?
3. Quelle commande donnerait la liste de tout ce qui a été changé par rapport à la politique d'origine ?

Exercice exécuté le 2026-12-27 dans une machine virtuelle AlmaLinux 9.9 (politique `targeted` 38.1.86, Apache 2.4.62).

## Fiches liées
- [[AppArmor]]
- [[Systemd_durcissement_des_services]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Journalisation_Linux]]
- [[Niveaux_d_isolation]]
- [[Gestion_d_un_incident]]

## Sources
- [S1] *The SELinux Notebook - Mandatory Access Control*, SELinux Project, version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/mac.md
- [S2] *The SELinux Notebook - Type Enforcement*, SELinux Project, version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/type_enforcement.md
- [S3] *The SELinux Notebook - Security Context*, SELinux Project, version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/security_context.md
- [S4] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2022-10-03 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
- [S5] *The SELinux Notebook - MLS and MCS*, SELinux Project, version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/mls_mcs.md
- [S6] *Changing SELinux States and Modes*, Fedora Project, version revue du 2023-08-09, 2023-08-09 — https://docs.fedoraproject.org/en-US/quick-docs/selinux-changing-states-and-modes/
- [S7] *The SELinux Notebook - Modes*, SELinux Project, version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SELinuxProject/selinux-notebook/main/src/modes.md
- [S8] *semanage-fcontext(8)*, man7.org (pages de manuel Linux), version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man8/semanage-fcontext.8.html
- [S9] *restorecon(8)*, man7.org (pages de manuel Linux), version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man8/restorecon.8.html
- [S10] *Troubleshooting problems related to SELinux*, Fedora Project, version revue du 2023-06-18, 2023-06-18 — https://docs.fedoraproject.org/en-US/quick-docs/selinux-troubleshooting/
- [S11] *SELinux (wiki)*, Debian, version page du 2026-03-13, 2026-03-13 — https://wiki.debian.org/SELinux
- [S12] *audit2allow(1)*, man7.org (pages de manuel Linux), version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man1/audit2allow.1.html
