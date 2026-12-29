---
id: SAV-13-007
titre: "Wazuh - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: SIEM_et_journaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "Wazuh 4.14 - Architecture"
    organisme: Wazuh
    version: "4.14"
    date: 2026-12-26
    url: https://documentation.wazuh.com/4.14/getting-started/architecture.html
  - titre: "Wazuh 4.14 - Custom rules"
    organisme: Wazuh
    version: "4.14"
    date: 2026-12-26
    url: https://documentation.wazuh.com/4.14/user-manual/ruleset/rules/custom.html
  - titre: "Wazuh 4.14 - Rules classification"
    organisme: Wazuh
    version: "4.14"
    date: 2026-12-26
    url: https://documentation.wazuh.com/4.14/user-manual/ruleset/rules/rules-classification.html
  - titre: "Wazuh 4.14 - Rules syntax"
    organisme: Wazuh
    version: "4.14"
    date: 2026-12-26
    url: https://documentation.wazuh.com/4.14/user-manual/ruleset/ruleset-xml-syntax/rules.html
  - titre: "Wazuh 4.14 - Testing decoders and rules"
    organisme: Wazuh
    version: "4.14"
    date: 2026-12-26
    url: https://documentation.wazuh.com/4.14/user-manual/ruleset/testing.html
  - titre: "Wazuh 4.14 - File integrity monitoring"
    organisme: Wazuh
    version: "4.14"
    date: 2026-12-26
    url: https://documentation.wazuh.com/4.14/user-manual/capabilities/file-integrity/advanced-settings.html
  - titre: "Wazuh 5.0.0 - Release notes"
    organisme: Wazuh
    version: "5.0.0"
    date: 2026-12-26
    url: https://documentation.wazuh.com/current/release-notes/release-5-0-0.html
  - titre: "Wazuh 5.0 - Migration guide"
    organisme: Wazuh
    version: "5.0"
    date: 2026-12-26
    url: https://documentation.wazuh.com/current/migration-guide/index.html
  - titre: "Wazuh 5.0 - Architecture"
    organisme: Wazuh
    version: "5.0"
    date: 2026-12-26
    url: https://documentation.wazuh.com/current/getting-started/architecture.html
  - titre: "Wazuh 5.0 - Queries (DQL, WQL)"
    organisme: Wazuh
    version: "5.0"
    date: 2026-12-26
    url: https://documentation.wazuh.com/current/user-manual/wazuh-dashboard/queries.html
  - titre: "Wazuh 5.0 - Password management"
    organisme: Wazuh
    version: "5.0"
    date: 2026-12-26
    url: https://documentation.wazuh.com/current/user-manual/user-administration/password-management.html
  - titre: "Wazuh 4.14 - Using CDB lists"
    organisme: Wazuh
    version: "page consultée"
    date: 2026-12-27
    url: https://documentation.wazuh.com/4.14/user-manual/ruleset/cdb-list.html
  - titre: "Wazuh 4.14 - localfile"
    organisme: Wazuh
    version: "page consultée"
    date: 2026-12-27
    url: https://documentation.wazuh.com/4.14/user-manual/reference/ossec-conf/localfile.html
  - titre: "Wazuh 4.14 - Syslog"
    organisme: Wazuh
    version: "page consultée"
    date: 2026-12-27
    url: https://documentation.wazuh.com/4.14/user-manual/capabilities/log-data-collection/syslog.html
  - titre: "Wazuh 4.14 - Centralized configuration"
    organisme: Wazuh
    version: "page consultée"
    date: 2026-12-27
    url: https://documentation.wazuh.com/4.14/user-manual/reference/centralized-configuration.html
  - titre: "Wazuh 4.14 - Creating custom SCA policies"
    organisme: Wazuh
    version: "page consultée"
    date: 2026-12-27
    url: https://documentation.wazuh.com/4.14/user-manual/capabilities/sec-config-assessment/creating-custom-policies.html
  - titre: "Wazuh 4.14 - Default active response scripts"
    organisme: Wazuh
    version: "page consultée"
    date: 2026-12-27
    url: https://documentation.wazuh.com/4.14/user-manual/capabilities/active-response/default-active-response-scripts.html
  - titre: "Wazuh 4.14 - Wazuh server API - Getting started"
    organisme: Wazuh
    version: "page consultée"
    date: 2026-12-27
    url: https://documentation.wazuh.com/4.14/user-manual/api/getting-started.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wazuh : guide et aide-mémoire

## L'essentiel en 3 lignes
- Wazuh collecte les journaux des postes et serveurs avec un **agent**, les analyse avec des **règles** et affiche des alertes : un SIEM et une surveillance de poste, libres.
- Trois briques : **manager** (analyse), **indexer** (stockage, recherche), **dashboard** (écran) [S1].
- Attention à la version : **la 5.0 ne charge plus les règles écrites pour la 4.x** [S7].

## Fonctionnement
### 4.14 ou 5.0 ?
| | 4.14 | 5.0 |
|---|---|---|
| Règles | XML, analysées par le manager | Syntaxe proche de **Sigma**, évaluée dans l'indexer [S7] |
| Décodeurs | XML | YAML [S7] |
| Dossier du manager | `/var/ossec` | `/var/wazuh-manager` [S7] |
| Ports des agents | 1514 (événements), 1515 (inscription) [S1] | **1517** ; 1514 et 1515 gardés pour les agents 4.x [S9] |
| Test d'une règle | `wazuh-logtest` [S5] | *Ruleset management › Log test* dans l'écran |
| Transfert vers l'indexer | Filebeat [S1] | Connecteur intégré [S7] |

**Passer à la 5.0 n'est pas une mise à jour ordinaire** : on installe une nouvelle plateforme, puis un outil y déplace les données, depuis la 4.14 uniquement [S8]. Compter la réécriture des règles maison. Le reste de cette fiche décrit la **4.14**, avec les équivalents 5.0 signalés.

### Le trajet d'un événement (4.14)
```text
Journal ──> Agent ──1514/TCP──> Manager ─ décodeur ─> règle ─> alerte ──> Indexer ──> Dashboard
                                   │                                        9200          443
                                   └─ /var/ossec/logs/alerts/alerts.json
```
Un **décodeur** extrait les champs (`srcip`, `dstuser`), une **règle** décide si l'événement mérite une alerte et de quel niveau.

### Installer
L'assistant installe les trois briques sur une seule machine ; il convient à un essai ou à un petit parc. En production, séparer l'indexer. Prévoir l'ouverture des ports du tableau ci-dessus, et rien d'autre.

**Premiers réglages**
1. Changer tous les mots de passe avec `wazuh-passwords-tool.sh` [S11].
2. Limiter l'écran (443) au réseau d'administration.
3. Créer des **groupes** d'agents : `serveurs-web`, `postes`… La configuration se pousse par groupe.
4. Vérifier que l'heure est la même partout : voir [[NTP_synchronisation_horaire]].

## Aide-mémoire (4.14)
### Fichiers et commandes du manager
| Élément | Rôle |
|---|---|
| `/var/ossec/etc/ossec.conf` | Configuration |
| `/var/ossec/etc/rules/local_rules.xml` | **Vos règles** [S2] |
| `/var/ossec/etc/decoders/local_decoder.xml` | Vos décodeurs |
| `/var/ossec/ruleset/` | Règles livrées : **ne pas modifier**, écrasées aux mises à jour |
| `/var/ossec/logs/ossec.log` | Journal de Wazuh lui-même |
| `/var/ossec/logs/alerts/alerts.json` | Alertes |
| `/var/ossec/bin/wazuh-control status` | État des services |
| `/var/ossec/bin/agent_control -l` | Liste des agents |
| `/var/ossec/bin/wazuh-analysisd -t` | Vérifier la configuration **avant** de redémarrer |
| `/var/ossec/bin/wazuh-logtest` | Rejouer une ligne de journal |

### Niveaux d'alerte
| Niveau | Sens [S3] | Traitement conseillé (avis) |
|---|---|---|
| 0 | Ignoré | — |
| 2 à 4 | Notifications, succès, erreurs système bénignes | Statistiques |
| 5 à 7 | Erreurs d'utilisateur, attaques sans portée | Revue groupée |
| 8 à 11 | Première fois, erreurs multiples, intégrité | Revue quotidienne |
| 12 à 14 | Événement important | Alerte immédiate |
| 15 | Attaque grave | Astreinte |

### Écrire une règle : les briques
| Élément | Effet [S4] |
|---|---|
| `id` | Entre **100000 et 120000** pour les vôtres [S2] |
| `<if_sid>5715</if_sid>` | S'applique seulement après la règle 5715 |
| `<match>`, `<regex>` | Texte ou motif dans l'événement |
| `<field name="…">` | Condition sur un champ décodé |
| `<user>`, `<srcip>` | Condition sur le compte, l'adresse |
| `<if_matched_sid>` + `frequency` + `timeframe` | Répétition : *n* fois en *t* secondes |
| `<same_source_ip />` | … depuis la même adresse |
| `<mitre><id>T1078</id></mitre>` | Rattachement à [[MITRE_ATT_CK]] |
| `level="0"` | Faire taire un faux positif |
| `overwrite="yes"` | Remplacer une règle livrée [S2] |

### Faire taire proprement un faux positif
```xml
<rule id="100200" level="0">
  <if_sid>5710</if_sid>
  <srcip>10.10.0.5</srcip>
  <description>Sonde de supervision : essais SSH attendus</description>
</rule>
```
Règle précise : une source, un motif, une explication. Ne jamais baisser la règle d'origine pour tout le monde.

### Surveiller des fichiers (FIM)
Dans la configuration du groupe d'agents [S6] :
```xml
<syscheck>
  <directories realtime="yes" report_changes="yes">/etc</directories>
  <directories check_all="yes" whodata="yes">/srv/paie</directories>
  <ignore>/etc/mtab</ignore>
</syscheck>
```
`realtime` prévient en quelques secondes, `whodata` ajoute **qui** a modifié. `report_changes` recopie le contenu modifié : à éviter sur un fichier qui contient des secrets.

### Lire un journal supplémentaire
```xml
<localfile>
  <log_format>json</log_format>
  <location>/var/log/appli/evenements.json</location>
</localfile>
```

## Exemples de requêtes dans l'écran
Langage **DQL** : champ, deux-points, valeur [S10]. Noms de champs de la 4.14 :

| Besoin | Requête |
|---|---|
| Alertes importantes | `rule.level >= 12` |
| Une machine | `agent.name: "srv1"` |
| Échecs de connexion | `rule.groups: "authentication_failed"` |
| Une adresse source | `data.srcip: "192.0.2.50"` |
| Tout sauf un réseau de sondes | `rule.level >= 7 and not data.srcip: 10.10.0.*` |
| Une technique ATT&CK | `rule.mitre.id: "T1110"` |
| Fichiers modifiés sous `/etc` | `rule.groups: "syscheck" and syscheck.path: /etc/*` |
| Vos règles | `rule.id >= 100000` |

En 5.0, les champs changent : `agent.name` devient `wazuh.agent.name` [S10]. **Les tableaux de bord et recherches enregistrés sont donc à revoir.**

**Par l'API**, ou directement sur le manager :
```bash
jq -r 'select(.rule.level >= 10) | [.timestamp, .agent.name, .rule.id, .rule.description] | @tsv' /var/ossec/logs/alerts/alerts.json | tail
```

### Dépannage
| Symptôme | À vérifier |
|---|---|
| Agent « Never connected » | Port 1515 à l'inscription, puis 1514 ; clé de l'agent |
| Agent « Disconnected » | Service arrêté, réseau, horloge |
| L'événement n'apparaît pas | `wazuh-logtest` avec la ligne exacte : décodée ? règle de niveau 3 au moins ? |
| Alerte dans `alerts.json`, pas à l'écran | Filebeat ou indexer ; espace disque |
| Le manager ne redémarre pas | `wazuh-analysisd -t` : erreur XML, numéro de règle en double |
| Trop d'alertes | Traiter les dix règles les plus bruyantes, une par une |

### Dans quel ordre les règles s'appliquent-elles ?
1. Le **pré-décodage** extrait date, machine et programme d'une ligne syslog.
2. Un **décodeur** reconnaît l'événement et nomme ses champs. Un seul décodeur parent est retenu.
3. Les règles forment un **arbre** : une règle fille (`if_sid`, `if_group`) n'est examinée que si sa mère correspond.
4. La règle la plus précise l'emporte : **une seule alerte par événement**, celle de la feuille atteinte.
5. Les règles de fréquence comptent les alertes passées de la règle citée.

Conséquence : une règle maison sans `if_sid` ni `decoded_as` est comparée à tous les événements ; elle est lente et entre en concurrence avec les règles livrées.

### Champs fixes et champs libres
Certains noms sont **réservés** (« statiques ») : `srcip`, `dstip`, `user`, `srcport`, `dstport`, `protocol`, `action`, `id`, `url`, `status`, `extra_data`… Ils ont leur propre balise. Tous les autres se testent avec `<field name="…">`.

| Champ | Écriture |
|---|---|
| Fixe | `<action>export</action>`, `<user>^svc_</user>` |
| Libre | `<field name="operation">^export$</field>` |

Se tromper **empêche le manager de démarrer**. Message rencontré lors de l'essai : `Failure to read rule 100301. Field 'action' is static.` D'où l'intérêt de `wazuh-analysisd -t`.

### Conditions avancées
| Élément | Effet [S4] |
|---|---|
| `<time>8 pm - 6 am</time>`, `<weekday>weekends</weekday>` | Horaire, à l'heure **du manager** |
| `<list field="…" lookup="…">` | Comparer à une liste |
| `<same_field>compte</same_field>` | … même valeur entre les événements comptés |
| `<different_field>ip</different_field>` | … valeur différente : un compte, plusieurs adresses |
| `<if_matched_group>` | Répétition d'un **groupe** de règles, pas d'une seule |
| `noalert="1"` | Correspond sans alerter : utile comme étape |
| `ignore="600"` | Se taire 10 minutes après une alerte |
| `type="pcre2"` | Expressions complètes ; la syntaxe par défaut est plus limitée |
| `negate="yes"` | Condition inversée |
| `<options>no_full_log</options>` | Ne pas recopier la ligne d'origine : données sensibles |

### Listes CDB
Fichier texte `clé:` ou `clé:valeur`, une par ligne [S12].

| `lookup` | Usage |
|---|---|
| `match_key` / `not_match_key` | Présent / **absent** de la liste |
| `address_match_key` / `not_address_match_key` | Pour une adresse ; `10.10.` couvre `10.10.0.0/16` |
| `match_key_value` + `check_value` | Clé présente **et** valeur conforme |

Trois étapes : créer le fichier dans `/var/ossec/etc/lists/`, le déclarer dans `ossec.conf`, **redémarrer** le manager.

**Piège constaté en 4.14.0 :** déclarer la liste dans un **second** bloc `<ruleset>` fait perdre toutes les listes d'origine : une cinquantaine d'avertissements, et autant de règles livrées ignorées **sans erreur**. Ajouter la ligne `<list>` dans le bloc `<ruleset>` existant, puis vérifier :
```bash
/var/ossec/bin/wazuh-analysisd -t 2>&1 | grep -c WARNING      # 0 attendu
```

### Collecter : tous les formats
| `log_format` | Source |
|---|---|
| `syslog` | Fichier texte, une ligne par événement |
| `json` | Une ligne JSON : **aucun décodeur à écrire** |
| `eventchannel` | Journaux Windows, filtrables par `<query>` |
| `journald` | Journal systemd |
| `multi-line-regex` | Trace d'erreur sur plusieurs lignes [S13] |
| `command`, `full_command` | Sortie d'une commande, à intervalle régulier |

Quand l'application est à vous, **écrire en JSON** : c'est le format le plus simple et le plus sûr à analyser.

**Équipement sans agent** (pare-feu, commutateur) : réception syslog sur le manager [S14] :
```xml
<remote>
  <connection>syslog</connection> <port>514</port> <protocol>tcp</protocol>
  <allowed-ips>10.10.0.0/24</allowed-ips> <local_ip>10.10.0.20</local_ip>
</remote>
```
Syslog n'est ni chiffré ni authentifié : réseau d'administration seulement.

**Retrouver un événement sans alerte :** par défaut, seuls les événements qui déclenchent une règle sont gardés. `<logall_json>yes</logall_json>` conserve **tout** dans `archives.json` : à activer le temps d'une mise au point, le volume est considérable.

### Configurer un parc par groupes
| Commande | Effet |
|---|---|
| `agent_groups -a -g serveurs-web` | Créer un groupe |
| `agent_groups -a -i 003 -g serveurs-web` | Y ajouter l'agent 003 |
| `agent_groups -l` | Lister |
| `verify-agent-conf` | **Vérifier** les fichiers partagés avant distribution |
| `agent_control -R -u 003` | Redémarrer un agent à distance |

La configuration du groupe est dans `/var/ossec/etc/shared/<groupe>/agent.conf` [S15] :
```xml
<agent_config os="Linux">
  <localfile><log_format>syslog</log_format><location>/var/log/nginx/error.log</location></localfile>
</agent_config>
```
En cas de conflit, `agent.conf` l'emporte sur le fichier local pour une option simple ; les options répétables, comme `<directories>`, **s'additionnent** [S15].

### Contrôler la configuration des machines (SCA)
Une politique YAML vérifie des réglages, sans rien modifier [S16].

| Règle | Vérifie |
|---|---|
| `f:/chemin` | Le fichier existe |
| `f:/chemin -> r:^motif$` | Une ligne correspond |
| `f:/chemin -> !r:^# && r:Port` | Une ligne non commentée contient `Port` |
| `d:/dossier -> r:\.bak$` | Un nom de fichier dans le dossier |
| `c:commande -> r:motif` | Sortie d'une commande |
| `c:commande -> n:(\d+) compare >= 90` | Valeur numérique |
| `p:sshd` | Processus en cours |
| `not …` | Inverse |

| `condition` | Réussi si |
|---|---|
| `all` | Toutes les règles sont vraies |
| `any` | Au moins une |
| `none` | **Aucune** |

Les politiques livrées suivent les guides CIS ; celles des autres systèmes portent l'extension `.disabled`. Commencer par quelques contrôles maison sur **vos** exigences, puis élargir.

### Réponse automatique
```text
Alerte ─> <active-response> : règle, groupe ou niveau ? ─> <command> ─> script sur l'agent ou le manager
                                                                 └ après la durée : même script, « delete »
```
| Script livré | Effet [S17] |
|---|---|
| `firewall-drop` | Bloquer l'adresse avec `iptables` |
| `host-deny` | Ajouter à `/etc/hosts.deny` |
| `disable-account` | Verrouiller un compte |
| `route-null` | Route vers nulle part |

| `<location>` | Où s'exécute le script |
|---|---|
| `local` | La machine qui a produit l'alerte |
| `server` | Le manager |
| `defined-agent` | Un agent précis |
| `all` | Tous : **dangereux** |

**Règles de prudence**
1. Déclencher sur un `rules_id` précis, jamais sur un niveau général.
2. Toujours un `<timeout>`, et `<timeout_allowed>yes</timeout_allowed>`.
3. Remplir `<white_list>` : supervision, administration, sortie Internet de l'entreprise.
4. Commencer par un script qui **note** au lieu d'agir (exercice 2), une à deux semaines.
5. Ne jamais désactiver automatiquement un compte d'administration : un attaquant pourrait vous enfermer dehors.

### L'API du manager
```bash
J=$(curl -s -u "$COMPTE:$MOT_DE_PASSE" --cacert ca.pem -X POST "https://manager:55000/security/user/authenticate?raw=true")
curl -s --cacert ca.pem -H "Authorization: Bearer $J" "https://manager:55000/agents?status=disconnected&select=id,name,lastKeepAlive"
```
L'accès se fait par un jeton temporaire [S18]. Créer un compte **en lecture seule** pour les scripts ; ne pas reprendre l'option `-k` des exemples, qui coupe la vérification du certificat.

### Dimensionner et entretenir
| Point | Repère (avis) |
|---|---|
| Volume | Mesurer une semaine sur 10 machines, puis multiplier |
| Conservation | Politique d'index : 90 jours en ligne, le reste en archive |
| Fréquence de revue | Dix règles les plus bruyantes chaque semaine |
| Sauvegarde | `/var/ossec/etc` (règles, listes, clés des agents) chaque nuit |
| Preuve de vie | Un événement de test par jour et par site |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Manager compromis | Il commande les agents de **tout** le parc | Serveur d'administration durci, accès très limité |
| Mots de passe d'installation gardés | Prise de contrôle | Changement immédiat [S11] |
| Réponse automatique mal réglée | Un attaquant fait **bloquer une adresse légitime** | Liste blanche, durée courte, essai en maquette |
| Agent arrêté par l'intrus | Angle mort | Alerte sur chaque agent déconnecté |
| Règles jamais relues | Alertes ignorées | Revue mensuelle du bruit |
| Disque plein | Plus d'indexation | Conservation fixée, alerte à 80 % |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mots de passe changés dès l'installation | Essentiel | Recommandation | [S11] |
| Écran et API réservés au réseau d'administration | Essentiel | Avis | — |
| Règles maison dans `local_rules.xml`, testées avec `wazuh-logtest` | Essentiel | Recommandation | [S2] [S5] |
| Alerte quand un agent important se déconnecte | Renforcé | Avis | — |
| Migration vers la 5.0 préparée : inventaire des règles à réécrire | Renforcé | Avis | [S8] |
| Réponse automatique limitée, avec liste d'adresses jamais bloquées | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** règles et décodeur exécutés sur le manager 4.14.0 ; la version 5.0, l'écran et les agents sont décrits d'après la documentation, sans essai.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine de test équipée de Docker (3 Go libres), sans réseau pour le conteneur.

Objectif : écrire un décodeur et trois règles, puis les tester avec `wazuh-logtest`. Avec Internet : `docker pull wazuh/wazuh-manager:4.14.0`.

**`local_decoder.xml`**
```xml
<decoder name="appli-paie">
  <program_name>^appli-paie</program_name>
</decoder>
<decoder name="appli-paie-champs">
  <parent>appli-paie</parent>
  <regex>acces (\S+) compte=(\S+) ip=(\S+)</regex>
  <order>action, dstuser, srcip</order>
</decoder>
```
**`local_rules.xml`**
```xml
<group name="local,">
  <!-- 1. compte de service qui ne doit jamais ouvrir de session SSH -->
  <rule id="100100" level="12">
    <if_sid>5715</if_sid>
    <user>^svc_</user>
    <description>Session SSH d'un compte de service : $(dstuser)</description>
    <mitre><id>T1078</id></mitre>
  </rule>
  <!-- 2. application maison : trois refus en 60 s depuis la meme adresse -->
  <rule id="100110" level="5">
    <decoded_as>appli-paie</decoded_as>
    <match>refus</match>
    <description>Appli paie : acces refuse a $(dstuser)</description>
  </rule>
  <rule id="100111" level="10" frequency="3" timeframe="60">
    <if_matched_sid>100110</if_matched_sid>
    <same_source_ip />
    <description>Appli paie : refus repetes depuis $(srcip)</description>
  </rule>
</group>
```
**`essais.log`**
```text
Dec 26 10:00:01 srv1 sshd[811]: Failed password for invalid user test from 192.0.2.50 port 40022 ssh2
Dec 26 10:00:02 srv1 sshd[812]: Accepted password for alice from 192.0.2.10 port 40023 ssh2
Dec 26 10:00:03 srv1 sshd[813]: Accepted password for svc_sauvegarde from 192.0.2.50 port 40024 ssh2
Dec 26 10:00:04 srv1 appli-paie: acces refuse compte=bob ip=192.0.2.50
Dec 26 10:00:05 srv1 appli-paie: acces refuse compte=bob ip=192.0.2.50
Dec 26 10:00:06 srv1 appli-paie: acces refuse compte=bob ip=192.0.2.50
```
```bash
docker run -d --name wz --network none -v "$PWD:/w:ro" wazuh/wazuh-manager:4.14.0; sleep 40
docker exec wz bash -c 'cp /w/local_rules.xml /var/ossec/etc/rules/; cp /w/local_decoder.xml /var/ossec/etc/decoders/
  chown wazuh:wazuh /var/ossec/etc/rules/local_rules.xml /var/ossec/etc/decoders/local_decoder.xml
  /var/ossec/bin/wazuh-analysisd -t && /var/ossec/bin/wazuh-logtest < /w/essais.log 2>&1 | grep -E "	(id|level|description):"'
docker rm -f wz
```
**Résultat obtenu lors de l'essai** (une ligne par événement)
```text
5710    niveau 5   sshd: Attempt to login using a non-existent user
5715    niveau 3   sshd: authentication success.
100100  niveau 12  Session SSH d'un compte de service : svc_sauvegarde
100110  niveau 5   Appli paie : acces refuse a bob
100110  niveau 5   Appli paie : acces refuse a bob
100111  niveau 10  Appli paie : refus repetes depuis 192.0.2.50
```
**Questions**
1. Pourquoi la connexion d'`alice` et celle de `svc_sauvegarde` n'ont-elles pas le même niveau ?
2. Que se passe-t-il si les trois refus viennent de trois adresses ?
3. Sans le décodeur, quelle règle ne peut plus fonctionner ?

*Réponses :* 1. La règle 100100 affine la 5715 pour les comptes `svc_`. 2. La 100111 ne se déclenche pas : `same_source_ip`. 3. Les 100110 et 100111, qui dépendent de `appli-paie` et du champ `srcip`.

### Exercice 2 : la chaîne complète, sans agent
L'exercice 1 testait des règles hors ligne. Ici, tout fonctionne réellement sur un manager isolé : lecture d'un journal JSON, liste de comptes, fichier surveillé, contrôle de configuration et réponse automatique **sans blocage**.

**`local_rules.xml`**
```xml
<group name="local,">
  <!-- application maison au format JSON : le décodeur json livré suffit -->
  <rule id="100300" level="3">
    <decoded_as>json</decoded_as>
    <field name="appli">^paie$</field>
    <description>Paie : $(operation) par $(compte)</description>
  </rule>
  <!-- export hors des heures ouvrées -->
  <rule id="100301" level="8">
    <if_sid>100300</if_sid>
    <field name="operation">^export$</field>
    <time>8 pm - 6 am</time>
    <description>Paie : export la nuit par $(compte)</description>
  </rule>
  <!-- compte absent de la liste des personnes autorisées -->
  <rule id="100302" level="10">
    <if_sid>100300</if_sid>
    <list field="compte" lookup="not_match_key">etc/lists/paie-autorises</list>
    <description>Paie : compte non autorise $(compte)</description>
  </rule>
  <!-- même compte, au moins 3 adresses différentes en 5 minutes -->
  <rule id="100303" level="12" frequency="3" timeframe="300">
    <if_matched_sid>100300</if_matched_sid>
    <same_field>compte</same_field>
    <different_field>ip</different_field>
    <description>Paie : $(compte) depuis plusieurs adresses</description>
    <mitre><id>T1078</id></mitre>
  </rule>
  <!-- fichier de paie modifié : règle livrée 550, précisée -->
  <rule id="100310" level="12">
    <if_sid>550</if_sid>
    <field name="file">^/srv/paie/</field>
    <description>Paie : fichier modifie $(file)</description>
  </rule>
</group>
```
**`ajout.xml`**, ajouté à la fin de `ossec.conf`
```xml
<ossec_config>
  <localfile><log_format>json</log_format><location>/var/log/paie.json</location></localfile>
  <syscheck><directories realtime="yes">/srv/paie</directories></syscheck>
  <sca><policies><policy>/var/ossec/etc/shared/paie.yml</policy></policies></sca>
  <command><name>noter</name><executable>noter.sh</executable><timeout_allowed>yes</timeout_allowed></command>
  <active-response><command>noter</command><location>server</location><rules_id>100302</rules_id><timeout>10</timeout></active-response>
</ossec_config>
```
**`paie.yml`**
```yaml
policy:
  id: "paie"
  file: "paie.yml"
  name: "Serveur de paie"
  description: "Controles propres au serveur de paie"
requirements:
  title: "Le dossier existe"
  description: "Sinon, la politique ne concerne pas cette machine"
  condition: all
  rules:
    - 'd:/srv/paie'
checks:
  - id: 900001
    title: "Le dossier de paie est ferme aux autres comptes"
    condition: all
    rules:
      - 'c:stat -c %a /srv/paie -> r:0$'
  - id: 900002
    title: "Aucun fichier de sauvegarde oublie"
    condition: none
    rules:
      - 'd:/srv/paie -> r:\.bak$'
  - id: 900003
    title: "Le journal est actif"
    condition: all
    rules:
      - 'f:/srv/paie/paie.conf -> r:^journal=oui$'
```
**`noter.sh`**
```bash
#!/bin/bash
# reçoit l'alerte en JSON sur une ligne ; ne bloque rien : note ce qu'il ferait
read -r j; c() { grep -oE "\"$1\":\"[^\"]*\"" <<< "$j" | head -1 | cut -d'"' -f4; }
echo "$(date +%T) $(c command) règle 100302, compte $(c compte), adresse $(c ip)" >> /var/log/reponse.log
[ "$(c command)" = add ] || exit 0
# en mode avec durée, l'agent attend de savoir si l'action est déjà en cours
echo "{\"version\":1,\"origin\":{\"name\":\"noter\",\"module\":\"active-response\"},\"command\":\"check_keys\",\"parameters\":{\"keys\":[\"$(c ip)\"]}}"; read -r suite
```
**`labo.sh`**
```bash
O=/var/ossec; mkdir -p /srv/paie; chmod 755 /srv/paie; echo "journal=non" > /srv/paie/paie.conf; touch /srv/paie/ancien.bak /var/log/paie.json
printf 'alice:\nbob:\n' > $O/etc/lists/paie-autorises; cp /w/local_rules.xml $O/etc/rules/; cp /w/paie.yml $O/etc/shared/
cat /w/ajout.xml >> $O/etc/ossec.conf; cp /w/noter.sh $O/active-response/bin/; chmod 750 $O/active-response/bin/noter.sh
chown wazuh:wazuh $O/etc/lists/paie-autorises $O/etc/rules/local_rules.xml $O/etc/shared/paie.yml; chown root:wazuh $O/active-response/bin/noter.sh
sed -i 's#^  <ruleset>#  <ruleset><list>etc/lists/paie-autorises</list>#' $O/etc/ossec.conf   # dans le bloc EXISTANT
$O/bin/wazuh-analysisd -t && echo "configuration valide"; $O/bin/wazuh-control restart >/dev/null 2>&1; sleep 20
e() { echo "{\"appli\":\"paie\",\"operation\":\"$1\",\"compte\":\"$2\",\"ip\":\"$3\"}" >> /var/log/paie.json; sleep 1; }
e lecture alice 10.10.0.5; e lecture mallory 192.0.2.50; e lecture bob 10.10.0.6; e lecture bob 10.10.0.7; e lecture bob 192.0.2.9; e lecture bob 192.0.2.10
echo "journal=oui" > /srv/paie/paie.conf; sleep 14
```
**`voir.py`**
```python
import json
L = [json.loads(l) for l in open("/var/ossec/logs/alerts/alerts.json")]
print("== alertes")
for a in L:
    if a["rule"]["id"].startswith("1003"): print(a["rule"]["id"], a["rule"]["level"], a["rule"]["description"], sep="\t")
print("== fichier modifié")
for a in L:
    s = a.get("syscheck")
    if s and a["rule"]["id"] == "100310": print(s["path"], s["mode"], s["changed_attributes"])
print("== contrôle de conformité")
for x in sorted({(c["id"], c["result"], c["title"]) for a in L if (c := a.get("data", {}).get("sca", {}).get("check")) and a["data"]["sca"]["policy"] == "Serveur de paie"}): print(*x, sep="\t")
print("== réponse automatique"); print(open("/var/log/reponse.log").read().strip())
```
```bash
docker run -d --name wz2 --network none -v "$PWD:/w:ro" wazuh/wazuh-manager:4.14.0; sleep 30
docker exec wz2 bash /w/labo.sh
docker exec wz2 /var/ossec/framework/python/bin/python3 -X utf8 /w/voir.py
docker rm -f wz2
```
**Résultat obtenu lors de l'essai** (heures variables ; deux alertes proches peuvent s'échanger)
```text
configuration valide
== alertes
100300	3	Paie : lecture par alice
100302	10	Paie : compte non autorise mallory
100300	3	Paie : lecture par bob
100300	3	Paie : lecture par bob
100303	12	Paie : bob depuis plusieurs adresses
100300	3	Paie : lecture par bob
100310	12	Paie : fichier modifie /srv/paie/paie.conf
== fichier modifié
/srv/paie/paie.conf realtime ['mtime', 'md5', 'sha1', 'sha256']
== contrôle de conformité
900001	failed	Le dossier de paie est ferme aux autres comptes
900002	failed	Aucun fichier de sauvegarde oublie
900003	failed	Le journal est actif
== réponse automatique
06:35:48 add règle 100302, compte mallory, adresse 192.0.2.50
06:35:59 delete règle 100302, compte mallory, adresse 192.0.2.50
```
La règle 100301 dépend de l'heure. Vérifiée à part avec `wazuh-logtest` : un export donne 100300 en journée, et 100301 quand la plage horaire couvre l'heure courante.

**Questions**
1. Quelle règle classe `mallory`, et que faut-il faire pour l'autoriser ?
2. `bob` a produit quatre lectures, mais une seule alerte 100303. Pourquoi ?
3. Le journal a été activé pendant l'exercice. Pourquoi le contrôle 900003 est-il en échec ?
4. La réponse automatique a écrit deux lignes. À quoi sert la seconde ?

*Réponses :* 1. La 100302, car le compte manque dans `paie-autorises` ; ajouter `mallory:` puis redémarrer le manager. 2. La règle se déclenche à la troisième lecture depuis une adresse différente, puis le compte repart de zéro : la quatrième, seule, ne suffit pas. 3. Le contrôle s'exécute au démarrage : il décrit l'état **à ce moment-là**, pas en direct. L'intégrité (100310), elle, a vu la modification aussitôt. 4. C'est l'annulation, après les 10 s de `<timeout>`.

## Fiches liées
- [[SIEM_et_cas_d_usage]]
- [[Journalisation_et_centralisation]]
- [[MITRE_ATT_CK]]
- [[EDR_et_antivirus]]
- [[Guide_Elastic_et_Kibana]]
- [[Guide_Suricata]]

## Sources
- [S1] *Wazuh 4.14 - Architecture*, Wazuh, version 4.14, 2026-12-26 — https://documentation.wazuh.com/4.14/getting-started/architecture.html
- [S2] *Wazuh 4.14 - Custom rules*, Wazuh, version 4.14, 2026-12-26 — https://documentation.wazuh.com/4.14/user-manual/ruleset/rules/custom.html
- [S3] *Wazuh 4.14 - Rules classification*, Wazuh, version 4.14, 2026-12-26 — https://documentation.wazuh.com/4.14/user-manual/ruleset/rules/rules-classification.html
- [S4] *Wazuh 4.14 - Rules syntax*, Wazuh, version 4.14, 2026-12-26 — https://documentation.wazuh.com/4.14/user-manual/ruleset/ruleset-xml-syntax/rules.html
- [S5] *Wazuh 4.14 - Testing decoders and rules*, Wazuh, version 4.14, 2026-12-26 — https://documentation.wazuh.com/4.14/user-manual/ruleset/testing.html
- [S6] *Wazuh 4.14 - File integrity monitoring*, Wazuh, version 4.14, 2026-12-26 — https://documentation.wazuh.com/4.14/user-manual/capabilities/file-integrity/advanced-settings.html
- [S7] *Wazuh 5.0.0 - Release notes*, Wazuh, version 5.0.0, 2026-12-26 — https://documentation.wazuh.com/current/release-notes/release-5-0-0.html
- [S8] *Wazuh 5.0 - Migration guide*, Wazuh, version 5.0, 2026-12-26 — https://documentation.wazuh.com/current/migration-guide/index.html
- [S9] *Wazuh 5.0 - Architecture*, Wazuh, version 5.0, 2026-12-26 — https://documentation.wazuh.com/current/getting-started/architecture.html
- [S10] *Wazuh 5.0 - Queries (DQL, WQL)*, Wazuh, version 5.0, 2026-12-26 — https://documentation.wazuh.com/current/user-manual/wazuh-dashboard/queries.html
- [S11] *Wazuh 5.0 - Password management*, Wazuh, version 5.0, 2026-12-26 — https://documentation.wazuh.com/current/user-manual/user-administration/password-management.html
- [S12] *Wazuh 4.14 - Using CDB lists*, Wazuh, version page consultée, 2026-12-27 — https://documentation.wazuh.com/4.14/user-manual/ruleset/cdb-list.html
- [S13] *Wazuh 4.14 - localfile*, Wazuh, version page consultée, 2026-12-27 — https://documentation.wazuh.com/4.14/user-manual/reference/ossec-conf/localfile.html
- [S14] *Wazuh 4.14 - Syslog*, Wazuh, version page consultée, 2026-12-27 — https://documentation.wazuh.com/4.14/user-manual/capabilities/log-data-collection/syslog.html
- [S15] *Wazuh 4.14 - Centralized configuration*, Wazuh, version page consultée, 2026-12-27 — https://documentation.wazuh.com/4.14/user-manual/reference/centralized-configuration.html
- [S16] *Wazuh 4.14 - Creating custom SCA policies*, Wazuh, version page consultée, 2026-12-27 — https://documentation.wazuh.com/4.14/user-manual/capabilities/sec-config-assessment/creating-custom-policies.html
- [S17] *Wazuh 4.14 - Default active response scripts*, Wazuh, version page consultée, 2026-12-27 — https://documentation.wazuh.com/4.14/user-manual/capabilities/active-response/default-active-response-scripts.html
- [S18] *Wazuh 4.14 - Wazuh server API - Getting started*, Wazuh, version page consultée, 2026-12-27 — https://documentation.wazuh.com/4.14/user-manual/api/getting-started.html
