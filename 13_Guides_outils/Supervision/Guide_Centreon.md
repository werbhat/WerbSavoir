---
id: SAV-13-046
titre: "Centreon - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Supervision
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Centreon - Elements of a Centreon platform"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/getting-started/platform/
  - titre: "Centreon - Architectures"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/installation/architectures/
  - titre: "Centreon - Secure your platform"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/administration/secure-platform/
  - titre: "Centreon - Product lifecycle policy"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/releases/lifecycle/
  - titre: "Centreon - Command Line API (CLAPI)"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/api/clapi/
  - titre: "Centreon - Technical information (network flows)"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/installation/technical/
  - titre: "Centreon - Concepts"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/getting-started/concepts/
  - titre: "Centreon - Using packages"
    organisme: Centreon
    version: "26.10"
    date: 2026-12-27
    url: https://docs.centreon.com/docs/installation/installation-of-a-central-server/using-packages/
  - titre: "Nagios Plugin API"
    organisme: Nagios
    version: "Nagios Core 4"
    date: 2026-12-27
    url: https://assets.nagios.com/downloads/nagioscore/docs/nagioscore/4/en/pluginapi.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Centreon : guide et aide-mémoire

## L'essentiel en 3 lignes
- Centreon surveille des **hôtes** (une adresse) et leurs **services** (un point de contrôle : disque, charge, port).
- Après chaque changement, il faut **exporter la configuration** vers le collecteur : `centreon … -a APPLYCFG -v "Central"`.
- Les mots de passe de l'installation sont connus de tous, et SELinux est coupé pendant l'installation : **changer les premiers, rétablir le second** [S3].

## Fonctionnement
### Les éléments [S1]
```text
                    ┌────────────── serveur central ──────────────┐
utilisateurs ─────> │ interface web, configuration, base de données │
                    └───▲───────────────▲──────────────────────────┘
        résultats 5669  │               │  configuration 5556
                    ┌───┴───────────────▼───┐
                    │ collecteur (poller)    │ ──SNMP, agent, HTTP…──> équipements
                    └────────────────────────┘
```

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Élément | Moteur de contrôle | Interface web | Rôle |
|---|---|---|---|
| **Serveur central** | ✅ Oui | Complète | Configurer, tout voir |
| **Serveur distant** (*remote server*) | ✅ Oui | ⚠️ Consultation, sans menus de configuration | Voir depuis un autre site |
| **Collecteur** (*poller*) | ✅ Oui | ❌ Non | Contrôler un réseau séparé |
| **CMA** (*Centreon Monitoring Agent*) | — | — | Agent facultatif installé sur la machine surveillée |

### Les programmes
| Programme | Rôle |
|---|---|
| **Centreon Engine** | Lance les contrôles et calcule les états |
| **Centreon Broker** | Transporte et enregistre les résultats |
| **Gorgone** | Transporte la configuration et les ordres |
| **Connecteurs de supervision** | Modèles d'hôtes et de services prêts à l'emploi |

### Un contrôle, un code
Centreon Engine lance un programme (*plugin*) à intervalle régulier. Seuls comptent son **code de sortie** et sa première ligne [S9] :

| Code | Service | Hôte |
|---|---|---|
| 0 | OK | Joignable |
| 1 | WARNING | Joignable (ou injoignable, selon réglage) |
| 2 | CRITICAL | Injoignable |
| 3 | UNKNOWN | Injoignable |

Après le caractère `|` viennent les **mesures**, qui deviennent des graphiques :
```text
WARNING - disque / à 85 % | 'used'=85%;80;90;0;100
                             nom   valeur;alerte;critique;min;max
```

### État provisoire, état confirmé
Un premier échec donne un état **SOFT** : le contrôle est refait plus vite. Après le nombre d'essais prévu, l'état devient **HARD**, et la notification part. C'est ce qui évite un message pour chaque paquet perdu.

### Quelle architecture ? [S2]
| Situation | Choix |
|---|---|
| Moins de 500 hôtes, un seul réseau | Un serveur central |
| 500 hôtes ou plus, **ou** réseaux séparés, sites distants | Central + collecteurs |
| Besoin de voir les résultats sur un autre site | Serveur distant |
| Plus de 5 000 hôtes | Base de données sur un serveur à part |

Le central doit être surveillé **par un collecteur** : il ne peut pas signaler sa propre panne.

### Versions [S4]
| Version | Sortie | Fin de support (édition commerciale) |
|---|---|---|
| **26.10** (support long) | 10/2026 | 10/2029 |
| 25.10 | 10/2025 | 04/2027 |
| 24.10 (support long) | 10/2024 | 10/2027 |

Une version majeure par an ; les années **paires** ont un support de 3 ans. L'édition **libre** est suivie **18 mois**, quelle que soit l'année : prévoir une mise à niveau par an. Systèmes pris en charge par la 26.10 : Alma, RHEL et Oracle Linux 9 et 10, Debian 13 [S8].

## Aide-mémoire
### Flux réseau [S3] [S6]
| De | Vers | Port | Usage |
|---|---|---|---|
| Utilisateurs | Central | TCP 443 | Interface |
| Central | Collecteur | TCP 5556 | Configuration (Gorgone, ZMQ) |
| Collecteur | Central | TCP 5669 | Résultats (Broker, BBDO) |
| Collecteur | Équipements | UDP 161 | SNMP |
| Équipements | Collecteur | UDP 162 | *Traps* SNMP |
| Machine avec CMA | Collecteur ou central | TCP 4317 | Agent Centreon |
| Collecteur | Serveurs | TCP 5666 | NRPE |

Le sens de la connexion 5556 dépend du type de communication choisi. Avec CMA, vérifier également qui ouvre la connexion.

### CLAPI : la ligne de commande [S5]
Forme générale : `centreon -u <compte> -p <mot de passe> -o <OBJET> -a <action> -v "a;b;c"`. Réservée aux administrateurs.

| Commande (sans `-u` ni `-p`) | Effet |
|---|---|
| `-o HOST -a show` | Lister les hôtes |
| `-o HOST -a add -v "srv1;Serveur web;192.0.2.10;<modele>;Central;Linux"` | Ajouter : nom, alias, adresse, modèle, collecteur, groupe |
| `-o HOST -a applytpl -v "srv1"` | Créer les services prévus par le modèle |
| `-o HOST -a addparent -v "srv1;routeur1"` | Dépendance réseau |
| `-o RTDOWNTIME -a add -v "HOST;srv1;2027/01/09 22:00;2027/01/10 02:00;1;3600;mise a jour;1"` | Programmer une maintenance |
| `-a POLLERLIST` | Lister les collecteurs |
| `-a POLLERTEST -v "Central"` | **Vérifier** la configuration |
| `-a APPLYCFG -v "Central"` | Générer, tester, envoyer et recharger |

Le mot de passe donné à `-p` se lit dans la liste des processus et dans l'historique du shell : compte réservé à cet usage, machine dédiée.

### Services et journaux
| Élément | Emplacement ou commande |
|---|---|
| Services | `centengine`, `cbd`, `gorgoned`, `centreontrapd` |
| Journal du moteur | `/var/log/centreon-engine/centengine.log` |
| Journal du Broker | `/var/log/centreon-broker/` |
| Connexions à l'interface | `/var/log/centreon/login.log` |
| Essayer un contrôle | `su - centreon-engine`, puis lancer la commande affichée par l'interface |

Toujours essayer avec le compte **centreon-engine** : en `root`, un contrôle peut réussir puis échouer une fois planifié.

## Cas d'usage commentés
### Ajouter un serveur
1. Vérifier l'accès **depuis le collecteur** : `snmpwalk`, `curl` ou agent.
2. Installer le **connecteur** adapté : il apporte modèles et contrôles.
3. Créer l'hôte, appliquer le modèle.
4. Exporter la configuration vers le collecteur concerné.
5. Provoquer une vraie panne et vérifier que la bonne personne est prévenue.

### Réduire le bruit
| Moyen | Effet |
|---|---|
| **Dépendances** (parents) | Routeur en panne : les machines derrière sont « inaccessibles », pas « en panne » |
| Nombre d'essais avant HARD | Oublier les coupures d'une minute |
| **Prise en compte** (*acknowledge*) | « Je m'en occupe » : les rappels cessent |
| **Maintenance** (*downtime*) | Pas de notification pendant une intervention |
| Périodes de notification | La nuit, seulement ce qui ne peut pas attendre |

### Une DMZ ou un réseau industriel
Placer un collecteur **dans** la zone : un seul flux traverse le pare-feu, au lieu d'un flux par équipement surveillé. Pour un réseau industriel, contrôles légers et espacés, avec l'accord de l'exploitant : un automate supporte mal les interrogations répétées. Voir [[SNMP_securite]].

### Protéger l'interface contre les essais de mots de passe [S3]
```ini
# /etc/fail2ban/jail.d/custom.conf
[centreon]
enabled  = true
port     = http,https
logpath  = /var/log/centreon/login.log
backend  = pyinotify
findtime = 10m
maxretry = 3
bantime  = 10m
```

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Changement sans effet | Configuration non exportée | Exporter vers le collecteur, ou `APPLYCFG` |
| `UNKNOWN: SNMP … timeout` | Pare-feu, communauté, ou source non autorisée | `snmpwalk` depuis le **collecteur** |
| Contrôle bon à la main, mauvais dans Centreon | Essai fait en `root` | Refaire avec `centreon-engine` |
| Tout reste en attente (*Pending*) | Moteur arrêté, configuration jamais exportée | `systemctl status centengine` |
| Résultats figés | Broker coupé entre collecteur et central | Port 5669, `systemctl status cbd` |
| Collecteur en version différente | Mise à niveau partielle | **Même version majeure** sur tous les serveurs |
| Heures incohérentes | Horloges | [[NTP_synchronisation_horaire]] |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Le serveur connaît tout** | Adresses, versions et surtout **secrets** : communautés SNMP, comptes de contrôle | Réseau d'administration, sauvegarde chiffrée |
| Mots de passe d'origine | Accès au système et à l'interface | Les changer tous [S3] |
| Commandes de contrôle modifiées | Exécution de commandes sur tous les collecteurs | Très peu d'administrateurs, journal des changements |
| SNMP v1 et v2c | Communauté lisible sur le réseau | SNMPv3 : [[SNMP_securite]] |
| Interface exposée | Failles web, essais de mots de passe | Jamais sur Internet ; VPN, Fail2ban |
| NRPE ancien ou sans filtrage | Commandes à distance sur les serveurs | Remplacer par CMA, ou filtrer par adresse |
| Supervision coupée en silence | L'attaquant n'est pas vu | Contrôle croisé du central par un collecteur |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mots de passe changés pour `root`, `centreon`, `centreon-engine`, `centreon-broker`, `centreon-gorgone` | Essentiel | Recommandation | [S3] |
| Compte du serveur web sans connexion au terminal | Essentiel | Recommandation | [S3] |
| Mot de passe `root` de la base de données | Essentiel | Recommandation | [S3] |
| SELinux rétabli en mode `enforcing` après l'installation (famille RHEL) | Essentiel | Recommandation | [S3] |
| Pare-feu remis en service avec les seuls flux nécessaires | Essentiel | Recommandation | [S3] |
| Fichiers `conf.pm` et `centreon.conf.php` en `660` | Essentiel | Recommandation | [S3] |
| Fail2ban sur l'interface | Renforcé | Recommandation | [S3] |
| HTTPS et connexion chiffrée à la base | Renforcé | Recommandation | [S8] |
| Un collecteur par réseau séparé | Renforcé | Recommandation | [S2] |
| Central surveillé par un collecteur | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** **À VÉRIFIER** — la plateforme n'a pas été installée pour cette fiche : les commandes CLAPI, les noms de services et les chemins des journaux n'ont pas été exécutés. Seul le contrôle ci-dessous l'a été.

## Exercice pratique en lab isolé
> Lab isolé uniquement. La première partie se fait sans Centreon ; la seconde demande une machine virtuelle de test.

### 1. Écrire un contrôle (exécuté)
**`check_age.sh`** : la dernière sauvegarde est-elle récente, et non vide ?
```bash
#!/bin/sh
# check_age.sh : âge d'un fichier de sauvegarde. usage : check_age.sh fichier alerte critique   (en secondes)
f=$1; w=$2; c=$3
[ $# -eq 3 ] || { echo "UNKNOWN - usage : $0 fichier alerte critique"; exit 3; }
[ -f "$f" ] || { echo "CRITICAL - fichier $f introuvable"; exit 2; }
age=$(( $(date +%s) - $(stat -c %Y "$f") )); taille=$(stat -c %s "$f")
perf="age=${age}s;$w;$c;0 taille=${taille}B"
if   [ "$taille" -eq 0 ]; then echo "CRITICAL - fichier $f vide | $perf"; exit 2
elif [ "$age" -ge "$c" ]; then echo "CRITICAL - dernière sauvegarde il y a $((age / 3600)) h | $perf"; exit 2
elif [ "$age" -ge "$w" ]; then echo "WARNING - dernière sauvegarde il y a $((age / 3600)) h | $perf"; exit 1
else echo "OK - dernière sauvegarde il y a $((age / 60)) min | $perf"; exit 0; fi
```
**`essai.sh`**
```bash
# essai.sh : les cinq cas, dans un dossier temporaire
cd "$(mktemp -d)"; S=/labo/check_age.sh; v() { sh $S "$@"; echo "   -> code $?"; }
echo contenu > recente; echo contenu > hier; echo contenu > vieille; : > vide
touch -d '10 minutes ago' recente; touch -d '27 hours ago' hier; touch -d '3 days ago' vieille
for f in recente hier vieille vide absente; do v $f 93600 172800; done; v recente
```
```bash
docker run --rm --network none -v "$PWD:/labo:ro" debian:stable-slim bash /labo/essai.sh
```
**Résultat obtenu lors de l'essai**
```text
OK - dernière sauvegarde il y a 10 min | age=600s;93600;172800;0 taille=8B
   -> code 0
WARNING - dernière sauvegarde il y a 27 h | age=97200s;93600;172800;0 taille=8B
   -> code 1
CRITICAL - dernière sauvegarde il y a 72 h | age=259200s;93600;172800;0 taille=8B
   -> code 2
CRITICAL - fichier vide vide | age=0s;93600;172800;0 taille=0B
   -> code 2
CRITICAL - fichier absente introuvable
   -> code 2
UNKNOWN - usage : /labo/check_age.sh fichier alerte critique
   -> code 3
```

### 2. Dans Centreon (non exécuté, À VÉRIFIER)
1. Installer la 26.10 sur Debian 13 ou Alma 9 en suivant la procédure officielle [S8].
2. Changer les mots de passe, remettre le pare-feu.
3. Copier `check_age.sh` dans le dossier des contrôles du collecteur, le rendre exécutable par `centreon-engine`.
4. Créer une commande, un service qui l'emploie, exporter la configuration.
5. Vieillir le fichier avec `touch -d`, observer SOFT, puis HARD, puis la notification.

**Questions**
1. Pourquoi contrôler la **taille** en plus de l'âge ?
2. Que se passe-t-il si le script oublie `exit 2` ?
3. Pourquoi un mauvais appel donne-t-il UNKNOWN, et non CRITICAL ?
4. Ce contrôle prouve-t-il que la sauvegarde est restaurable ?

*Réponses :* 1. Une sauvegarde ratée laisse souvent un fichier récent mais vide. 2. Le code vaut 0 : Centreon affiche **OK**, avec un texte « CRITICAL ». Seul le code compte. 3. Le contrôle lui-même est en défaut ; on ne sait rien de la sauvegarde. 4. Non : seul un essai de restauration le prouve.

## Fiches liées
- [[Guide_Zabbix]]
- [[Guide_Prometheus]]
- [[Guide_Grafana]]
- [[Guide_GLPI]]
- [[SNMP_fonctionnement]]
- [[SNMP_securite]]

## Sources
- [S1] *Centreon - Elements of a Centreon platform*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/getting-started/platform/
- [S2] *Centreon - Architectures*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/installation/architectures/
- [S3] *Centreon - Secure your platform*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/administration/secure-platform/
- [S4] *Centreon - Product lifecycle policy*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/releases/lifecycle/
- [S5] *Centreon - Command Line API (CLAPI)*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/api/clapi/
- [S6] *Centreon - Technical information (network flows)*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/installation/technical/
- [S7] *Centreon - Concepts*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/getting-started/concepts/
- [S8] *Centreon - Using packages*, Centreon, version 26.10, 2026-12-27 — https://docs.centreon.com/docs/installation/installation-of-a-central-server/using-packages/
- [S9] *Nagios Plugin API*, Nagios, version Nagios Core 4, 2026-12-27 — https://assets.nagios.com/downloads/nagioscore/docs/nagioscore/4/en/pluginapi.html
