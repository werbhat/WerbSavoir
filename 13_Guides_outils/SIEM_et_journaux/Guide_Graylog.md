---
id: SAV-13-037
titre: "Graylog - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: SIEM_et_journaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Graylog - Plan Your Deployment"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/planning_your_deployment/planning_your_deployment.html
  - titre: "Graylog - Inputs"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/getting_in_log_data/inputs.htm
  - titre: "Graylog - GELF"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/getting_in_log_data/gelf.html
  - titre: "Graylog - Streams"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/making_sense_of_your_log_data/streams.html
  - titre: "Graylog - Pipelines"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/making_sense_of_your_log_data/pipelines.html
  - titre: "Graylog - Pipeline Rule Logic"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/making_sense_of_your_log_data/rules.html
  - titre: "Graylog - Search Syntax Reference"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/making_sense_of_your_log_data/search_syntax_reference.htm
  - titre: "Graylog - Event Definitions"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/interacting_with_your_log_data/event_definitions.html
  - titre: "Graylog - Index Model"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/setting_up_graylog/index_model.html
  - titre: "Graylog - Secure Your Graylog Environment"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/planning_your_deployment/secure_your_graylog_environment.htm
  - titre: "Graylog - Network Connectivity and Firewall Requirements"
    organisme: Graylog
    version: "7.2"
    date: 2026-12-27
    url: https://go2docs.graylog.org/current/setting_up_graylog/network_connectivity_and_firewall_requirements.htm
  - titre: "Graylog - docker-compose.yml (open-core)"
    organisme: Graylog
    version: "branche main"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/Graylog2/docker-compose/main/open-core/docker-compose.yml
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Graylog : guide et aide-mémoire

## L'essentiel en 3 lignes
- Graylog **rassemble les journaux** de tout le parc, les découpe en champs, permet d'y chercher et d'alerter.
- Recherche à connaître : `source:srv1 AND action:echec_ssh AND NOT adresse:192.0.2.10`.
- Un message mal découpé ne se retrouve pas : la qualité vient des **règles de traitement** (*pipelines*), pas de l'écran.

## Fonctionnement
### Les trois composants [S1]
```text
serveurs, pare-feu ──syslog, GELF, Beats──> Graylog ──messages──> Data Node (OpenSearch)
applications                                  │ 9000 : écran et API
                                              └──réglages, comptes──> MongoDB
```

| Composant | Contient | Perdu, on perd |
|---|---|---|
| **Graylog** | Collecte, traitement, écran, alertes | Rien de durable |
| **Data Node** | Les messages, dans OpenSearch | **Les journaux** |
| **MongoDB** | Comptes, entrées, règles, flux, tableaux de bord | **Tout le réglage** |

Il faut donc sauvegarder **trois** choses : MongoDB, les données et les fichiers de configuration.

| Modèle [S1] | Machines | Pour |
|---|---|---|
| *Core* | Un nœud Graylog | Essai, petite structure |
| *Conventional* | Trois Data Nodes, trois nœuds Graylog et MongoDB | Production moyenne à grande |

Version des essais : **7.2.3**. Au repos, avec dix messages, l'ensemble occupait environ **3,3 Go** de mémoire, dont 2,3 Go pour le Data Node limité à 1 Go de tas.

### Le trajet d'un message
| Étape | Rôle |
|---|---|
| **Input** | Une porte : protocole et port |
| **Stream** | Un tri : le message entre dans un ou plusieurs flux. Sans règle, il va dans le flux par défaut [S4] |
| **Pipeline** | Des règles par étapes : extraire, renommer, enrichir, router, jeter [S5] |
| **Index set** | Où et combien de temps il est gardé |
| **Event definition** | Une recherche répétée qui crée un événement, et une notification si on l'ajoute [S8] |

La documentation annonce que les **règles de flux** deviendront un reste du passé et conseille les *pipelines* pour router [S4].

### Les entrées
| Entrée | Quand | Remarque |
|---|---|---|
| **Syslog** TCP ou UDP | Équipements réseau, Linux | UDP : perte possible, sans signal |
| **GELF** | Applications, conteneurs | Champs déjà séparés, en JSON |
| **Beats** | Filebeat, Winlogbeat | Fichiers, Windows |
| **Raw** | Formats exotiques | Tout est à découper |

Un message GELF minimal :
```json
{ "version": "1.1", "host": "appli1", "short_message": "paiement refuse", "level": 4, "_client": "C-1042", "_montant": 57.3 }
```
Les champs personnels commencent par `_` ; dans Graylog, ils deviennent `client` et `montant`. Un nombre envoyé comme nombre permet `montant:>50`.

## Aide-mémoire
### Chercher [S7]
| Recherche | Sens |
|---|---|
| `ssh login` | `ssh` **OU** `login` : l'opérateur par défaut est OR |
| `"ssh login"` | La phrase exacte |
| `ssh AND login`, `+ssh +login` | Les deux |
| `source:srv1` | Un champ |
| `action:echec_ssh AND NOT adresse:192.0.2.10` | Exclusion |
| `compte:(alice OR bob)` | Plusieurs valeurs |
| `compte:test*` | Commence par ; `*test` est refusé d'origine |
| `montant:>50`, `port:[1 TO 1023]` | Nombres, intervalle |
| `_exists_:compte`, `NOT _exists_:compte` | Champ présent, absent |
| `message:/fail(ed\|ure)/` | Expression régulière |
| `chemin:\/etc\/passwd` | Caractères réservés échappés par `\` |

Les opérateurs s'écrivent **en majuscules**.

**Majuscules des valeurs — la documentation et l'essai diffèrent.** La documentation dit la recherche sensible aux majuscules [S7]. Lors de l'essai, `message:accepted` trouve bien « Accepted », alors que `compte:ALICE` ne trouve pas `alice` : le champ `message` est découpé et mis en minuscules, les autres champs sont comparés tels quels. Conséquence pratique : **mettre en minuscules** les noms de compte et de machine dès le traitement (`lowercase()`).

### Écrire une règle de traitement [S6]
```text
rule "ssh echec"
when
  has_field("message") AND contains(to_string($message.message), "Failed password")
then
  let m = grok("Failed password for (?:invalid user )?%{USERNAME:compte} from %{IPV4:adresse} port %{INT:port_source}", to_string($message.message), true);
  set_fields(m);
  set_field("action", "echec_ssh");
  route_to_stream(name: "ssh-echecs");
end
```
| Morceau | Rôle |
|---|---|
| `when … then … end` | Condition, puis actions |
| `has_field("x")` | À tester avant de lire un champ qui peut manquer |
| `to_string()`, `to_long()`, `to_ip()` | Conversions obligatoires : le langage est typé |
| `grok(motif, texte, true)` | Extraire ; `true` = seulement les morceaux nommés |
| `set_field`, `set_fields`, `rename_field`, `remove_field` | Modifier |
| `cidr_match("10.0.0.0/8", to_ip($message.adresse))` | Appartenance à un réseau |
| `route_to_stream(name: "…")` | Router |
| `drop_message()` | Jeter : le message n'est **jamais** enregistré |

Une chaîne (*pipeline*) range les règles par étapes, exécutées dans l'ordre des numéros :
```text
pipeline "ssh"
stage 0 match either
  rule "ssh echec"
stage 1 match either
  rule "marquer adresse interne"
end
```
Elle ne fait rien tant qu'elle n'est pas **reliée à un flux**.

### Motifs Grok courants
| Motif | Reconnaît |
|---|---|
| `%{IPV4:adresse}` | Une adresse, rangée dans `adresse` |
| `%{USERNAME:compte}` | Un nom de compte |
| `%{INT:port}` | Un entier |
| `%{DATA:x}` | Le moins possible |
| `%{GREEDYDATA:reste}` | Tout le reste |

### L'API
```bash
curl -s -u admin -H 'X-Requested-By: cli' -H 'Accept: application/json' http://127.0.0.1:9000/api/system
curl -s -u admin -G http://127.0.0.1:9000/api/search/messages --data-urlencode 'query=action:echec_ssh' \
     -d fields=timestamp,compte,adresse -d timerange=1h -H 'Accept: application/json'
```
Sans l'en-tête `X-Requested-By`, les écritures sont refusées.

## Cas d'usage commentés
### Une alerte « force brute »
| Réglage | Valeur |
|---|---|
| Condition | *Filter & Aggregation* |
| Recherche, flux | `action:echec_ssh`, flux `ssh-echecs` |
| Regroupement | par `adresse` |
| Seuil | `count() >= 5` |
| Période, fréquence | 5 min, toutes les minutes |
| Champ de l'événement | `adresse`, repris de la source |
| Priorité | 3 |

**Sans notification attachée, il n'y a pas d'alerte**, seulement un événement enregistré [S8].

### Règles Sigma
Graylog importe des [[Regles_Sigma]], mais seulement avec une licence **Graylog Security** [S8]. Avec l'édition ouverte, traduire la règle en recherche.

### Combien garder ?
Un jeu d'index (*index set*) par durée : par exemple journaux d'accès un an, journaux techniques trente jours. Le *Data Tiering* est le réglage conseillé ; les anciennes stratégies de rotation sont classées *Legacy (Deprecated)* ; l'archivage avant effacement demande la version Enterprise [S9]. Durées à fixer avec [[Journalisation_et_centralisation]].

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Écran d'installation au premier démarrage | Fonctionnement normal : mot de passe provisoire dans le journal du serveur | Terminer l'installation (certificats du Data Node) |
| Le Data Node s'arrête | `vm.max_map_count` trop bas | `262144` [S12] |
| La recherche ne donne rien | Période trop courte, ou heure du message fausse | Élargir ; vérifier fuseau et NTP |
| Trop de résultats | Deux mots sans opérateur = OU | Guillemets ou `AND` |
| La règle ne s'applique pas | Chaîne non reliée à un flux, ou erreur de traitement | Colonne *Processing Errors* |
| `montant:>50` ne marche pas | Champ enregistré comme texte | `to_double()` avant enregistrement |
| Champs impossibles à enregistrer | Un même champ reçu parfois texte, parfois nombre | Un nom, un type |
| Tout s'arrête | Disque plein | Alerte à 80 %, durée réduite |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| MongoDB ou OpenSearch joignables | Lecture et effacement de tout | Réseau à part, authentification [S10] |
| Journaux envoyés en clair | Lecture, falsification en route | TLS sur les entrées |
| Entrée ouverte à tous | Faux messages, disque saturé | Filtrer les sources ; TLS avec certificat client |
| Mots de passe dans les journaux | Fuite vers tous les lecteurs | Règle qui masque ou supprime |
| Compte `admin` partagé | Actions sans auteur | Comptes nominatifs, annuaire |
| Administrateur attaquant | Efface ses traces | Copie des journaux hors de sa portée |
| Données lisibles sur le disque | Graylog **ne chiffre pas** ce qu'il enregistre [S10] | Chiffrement du disque |
| Télémétrie et liens extérieurs | Le navigateur contacte des services de l'éditeur et d'autres [S11] | `telemetry_enabled = false` ; filtrage sortant |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| MongoDB et stockage isolés, seulement joignables par Graylog | Essentiel | Recommandation | [S10] |
| Écran et API en HTTPS | Essentiel | Recommandation | [S10] |
| Seuls les ports nécessaires ouverts | Essentiel | Recommandation | [S10] [S11] |
| Sauvegarde de MongoDB, des données et de la configuration | Essentiel | Recommandation | [S1] |
| Entrées en TLS | Renforcé | Recommandation | [S10] |
| Chiffrement du disque qui porte les journaux | Renforcé | Recommandation | [S10] |
| Alerte quand une source ne parle plus | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** installation, entrées, règle, flux, recherches et alerte exécutés en 7.2.3 par l'API ; l'écran, TLS et le fonctionnement à plusieurs nœuds sont décrits d'après la documentation, sans essai.

## Exercice pratique en lab isolé
> Lab isolé uniquement : quatre conteneurs sur un réseau Docker **interne**, sans accès à Internet. Compter 5 Go de mémoire libre et 7 Go de disque. Mots de passe d'essai seulement.

```bash
sudo sysctl -w vm.max_map_count=262144
docker pull mongo:7.0; docker pull graylog/graylog-datanode:7.2; docker pull graylog/graylog:7.2; docker pull python:3-slim
```
Placer les quatre fichiers dans un dossier vide.

**`labo.sh`** : démarre l'ensemble et passe l'installation initiale (une à deux minutes).
```bash
# labo.sh : trois conteneurs sur un réseau interne, sans accès à l'extérieur
R=werbsavoir-graylog; docker network create --internal $R >/dev/null
SECRET=$(head -c 72 /dev/urandom | base64 | tr -dc 'A-Za-z0-9'); EMPREINTE=$(printf %s 'essai-labo' | sha256sum | cut -d' ' -f1)
docker run -d --name $R-mongo --network $R --network-alias mongodb -m 1g mongo:7.0 >/dev/null
docker run -d --name $R-donnees --network $R --network-alias datanode --hostname datanode -m 4g \
  --ulimit memlock=-1:-1 --ulimit nofile=65536:65536 -e GRAYLOG_DATANODE_OPENSEARCH_HEAP=1g \
  -e GRAYLOG_DATANODE_NODE_ID_FILE=/var/lib/graylog-datanode/node-id -e GRAYLOG_DATANODE_PASSWORD_SECRET=$SECRET \
  -e GRAYLOG_DATANODE_MONGODB_URI=mongodb://mongodb:27017/graylog graylog/graylog-datanode:7.2 >/dev/null
docker run -d --name $R-serveur --network $R --hostname server -m 3g \
  -e GRAYLOG_NODE_ID_FILE=/usr/share/graylog/data/data/node-id -e GRAYLOG_PASSWORD_SECRET=$SECRET \
  -e GRAYLOG_ROOT_PASSWORD_SHA2=$EMPREINTE -e GRAYLOG_HTTP_BIND_ADDRESS=0.0.0.0:9000 \
  -e GRAYLOG_HTTP_EXTERNAL_URI=http://localhost:9000/ -e GRAYLOG_MONGODB_URI=mongodb://mongodb:27017/graylog graylog/graylog:7.2 >/dev/null
until MDP=$(docker logs $R-serveur 2>&1 | grep -oE "password '[^']+'" | cut -d"'" -f2) && [ -n "$MDP" ]; do sleep 2; done
echo "installation initiale prête (mot de passe provisoire lu dans le journal)"; sleep 8
i() { docker exec $R-serveur curl -s -o /dev/null -w "$1 %{http_code}\n" -u "admin:$MDP" -H 'X-Requested-By: labo' \
      -H 'Content-Type: application/json' -X POST "http://127.0.0.1:9000/api/$1" -d "$2"; }
i ca/create '{"organization":"Labo"}'                                             # autorité de certification
i renewal_policy '{"mode":"AUTOMATIC","certificate_lifetime":"P30D"}'
i generate ''; sleep 15                                                           # certificat du nœud de données
i status/finish-config ''
until docker exec $R-serveur curl -sf -m 3 -o /dev/null -u admin:essai-labo http://127.0.0.1:9000/api/system; do sleep 3; done
echo "Graylog répond"; docker run -d --name $R-python --network container:$R-serveur -w /labo python:3-slim sleep infinity >/dev/null
docker cp . $R-python:/labo >/dev/null
```
**`regle.txt`** : la règle présentée plus haut.
```text
rule "ssh echec"
when
  has_field("message") AND contains(to_string($message.message), "Failed password")
then
  let m = grok("Failed password for (?:invalid user )?%{USERNAME:compte} from %{IPV4:adresse} port %{INT:port_source}", to_string($message.message), true);
  set_fields(m);
  set_field("action", "echec_ssh");
  route_to_stream(name: "ssh-echecs");
end
```
**`prepare.py`** : ce que l'on ferait à l'écran — entrées, chaîne, flux, alerte.
```python
# prepare.py : crée les entrées, la règle, la chaîne, le flux et l'alerte
import base64, json, urllib.error, urllib.request

API = "http://127.0.0.1:9000/api"
CLE = base64.b64encode(b"admin:essai-labo").decode()

def api(methode, chemin, donnees=None):
    r = urllib.request.Request(API + chemin, method=methode,
        data=None if donnees is None else json.dumps(donnees).encode(),
        headers={"Authorization": "Basic " + CLE, "X-Requested-By": "labo",
                 "Content-Type": "application/json", "Accept": "application/json"})
    try:
        t = urllib.request.urlopen(r, timeout=30).read().decode()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{methode} {chemin} : {e.code} {e.read().decode()[:300]}")
    return json.loads(t) if t[:1] in ("{", "[") else t

if __name__ == "__main__":
    print("Graylog", api("GET", "/system")["version"])
    commun = {"bind_address": "0.0.0.0", "recv_buffer_size": 1048576, "number_worker_threads": 2, "tls_enable": False}
    for titre, genre, conf in [
        ("syslog-labo", "syslog.tcp.SyslogTCPInput", {"port": 5140, "max_message_size": 2097152, "allow_override_date": True}),
        ("gelf-labo", "gelf.http.GELFHttpInput", {"port": 12201, "max_chunk_size": 65536, "idle_writer_timeout": 60, "decompress_size_limit": 8388608})]:
        api("POST", "/system/inputs", {"title": titre, "global": True, "type": "org.graylog2.inputs." + genre,
                                       "configuration": commun | conf})
    index = [i["id"] for i in api("GET", "/system/indices/index_sets?skip=0&limit=0")["index_sets"] if i["default"]][0]
    flux = api("POST", "/streams", {"entity": {"title": "ssh-echecs", "description": "Connexions SSH refusées",
               "index_set_id": index, "matching_type": "AND", "rules": []}})["stream_id"]
    api("POST", f"/streams/{flux}/resume", {})
    regle = api("POST", "/system/pipelines/rule", {"source": open("regle.txt", encoding="utf-8").read()})
    chaine = api("POST", "/system/pipelines/pipeline",
                 {"source": f'pipeline "ssh"\nstage 0 match either\nrule "{regle["title"]}"\nend'})
    api("POST", "/system/pipelines/connections/to_stream",        # « 000…1 » : le flux par défaut
        {"stream_id": "000000000000000000000001", "pipeline_ids": [chaine["id"]]})
    api("POST", "/events/definitions?schedule=true", {"entity": {
        "title": "Force brute SSH", "description": "5 échecs ou plus en 5 minutes pour une adresse",
        "priority": 3, "alert": False, "key_spec": ["adresse"], "notifications": [],
        "notification_settings": {"grace_period_ms": 0, "backlog_size": 5},
        "field_spec": {"adresse": {"data_type": "string", "providers": [
            {"type": "template-v1", "template": "${source.adresse}", "require_values": True}]}},
        "config": {"type": "aggregation-v1", "query": "action:echec_ssh", "query_parameters": [], "filters": [],
                   "streams": [flux], "group_by": ["adresse"], "series": [{"id": "n", "type": "count"}],
                   "conditions": {"expression": {"expr": ">=", "left": {"expr": "number-ref", "ref": "n"},
                                                 "right": {"expr": "number", "value": 5}}},
                   "search_within_ms": 300000, "execute_every_ms": 10000, "event_limit": 100}}})
    print("entrées, règle, chaîne, flux et alerte en place")
```
**`essai.py`** : dix messages, puis des recherches.
```python
# essai.py : envoie dix messages, puis interroge
import datetime, json, socket, time, urllib.parse, urllib.request
from prepare import api

h = datetime.datetime.now(datetime.timezone.utc).strftime("%b %e %H:%M:%S")
lignes = [f"Failed password for invalid user test{i} from 203.0.113.50 port 4{i} ssh2" for i in range(6)]
lignes += [f"Failed password for alice from 198.51.100.7 port 6{i} ssh2" for i in range(2)]
lignes += ["Accepted password for alice from 198.51.100.7 port 69 ssh2"]
with socket.create_connection(("127.0.0.1", 5140)) as s:
    for l in lignes:
        s.sendall(f"<38>{h} srv1 sshd[900]: {l}\n".encode())
gelf = {"version": "1.1", "host": "appli1", "short_message": "paiement refuse", "level": 4, "_client": "C-1042", "_montant": 57.3}
r = urllib.request.Request("http://127.0.0.1:12201/gelf", data=json.dumps(gelf).encode())
print("GELF : code", urllib.request.urlopen(r).status)
time.sleep(25)

def cherche(q, champs="source,message,action,compte,adresse"):
    return api("GET", "/search/messages?" + urllib.parse.urlencode({"query": q, "fields": champs, "timerange": "10m", "size": 50}))["datarows"]

for q in ("*", "action:echec_ssh", "action:echec_ssh AND NOT adresse:198.51.100.7", "compte:test*", "compte:alice", "compte:ALICE", "_exists_:compte",
          "client:\"C-1042\"", "montant:>50", "message:accepted", "message:Accepted", "Failed password", "\"Failed password\"",
          "source:srv1 AND NOT _exists_:compte"):
    print(f"{q:48}{len(cherche(q)):3}")
print(cherche("compte:alice")[0])
r = api("POST", "/search/aggregate", {"query": "action:echec_ssh", "timerange": {"type": "relative", "range": 600},
        "group_by": [{"field": "adresse"}], "metrics": [{"function": "count"}]})
for adresse, nombre in r["datarows"]:
    print("par adresse :", adresse, nombre)
r = api("POST", "/events/search", {"query": "", "page": 1, "per_page": 10, "filter": {"alerts": "include"},
        "timerange": {"type": "relative", "range": 600}})
for e in {json.dumps([e["event"]["message"], e["event"]["priority"], e["event"]["fields"]], ensure_ascii=False) for e in r["events"]}:
    print("événement :", e)
```
```bash
bash labo.sh
docker exec werbsavoir-graylog-python python3 prepare.py
docker exec werbsavoir-graylog-python python3 essai.py
```
**Résultat obtenu lors de l'essai**
```text
Graylog 7.2.3+2fea9d0
entrées, règle, chaîne, flux et alerte en place
GELF : code 202
*                                                10
action:echec_ssh                                  8
action:echec_ssh AND NOT adresse:198.51.100.7     6
compte:test*                                      6
compte:alice                                      2
compte:ALICE                                      0
_exists_:compte                                   8
client:"C-1042"                                   1
montant:>50                                       1
message:accepted                                  1
message:Accepted                                  1
Failed password                                   9
"Failed password"                                 8
source:srv1 AND NOT _exists_:compte               1
['srv1', 'srv1 sshd[900]: Failed password for alice from 198.51.100.7 port 61 ssh2', 'echec_ssh', 'alice', '198.51.100.7']
par adresse : 203.0.113.50 6
par adresse : 198.51.100.7 2
événement : ["Force brute SSH: 203.0.113.50 - count()=6.0", 3, {"adresse": "203.0.113.50"}]
```
Ranger ensuite :
```bash
docker rm -fv werbsavoir-graylog-python werbsavoir-graylog-serveur werbsavoir-graylog-donnees werbsavoir-graylog-mongo
docker network rm werbsavoir-graylog
```
**Questions**
1. `Failed password` donne 9 messages, `"Failed password"` en donne 8. Lequel est en trop ?
2. Pourquoi 198.51.100.7 ne déclenche-t-elle pas l'alerte ?
3. `source:srv1 AND NOT _exists_:compte` trouve un message. Lequel, et que faut-il ajouter ?
4. `compte:ALICE` ne trouve rien. Quelle règle évite ce piège ?
5. Quelle sauvegarde manque si l'on ne copie que le Data Node ?

*Réponses :* 1. « Accepted password » : sans guillemets ni opérateur, un seul des deux mots suffit. 2. Deux échecs, pour un seuil de cinq. 3. La connexion **réussie** : aucune règle ne la découpe ; en écrire une, car « échecs puis réussite » est le vrai signal d'alarme. 4. `set_field("compte", lowercase(to_string($message.compte)));` 5. MongoDB : comptes, règles, flux et alertes.

## Fiches liées
- [[Guide_Elastic_et_Kibana]]
- [[Guide_Wazuh]]
- [[Guide_Splunk]]
- [[Journalisation_et_centralisation]]
- [[SIEM_et_cas_d_usage]]
- [[Regles_Sigma]]

## Sources
- [S1] *Graylog - Plan Your Deployment*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/planning_your_deployment/planning_your_deployment.html
- [S2] *Graylog - Inputs*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/getting_in_log_data/inputs.htm
- [S3] *Graylog - GELF*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/getting_in_log_data/gelf.html
- [S4] *Graylog - Streams*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/making_sense_of_your_log_data/streams.html
- [S5] *Graylog - Pipelines*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/making_sense_of_your_log_data/pipelines.html
- [S6] *Graylog - Pipeline Rule Logic*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/making_sense_of_your_log_data/rules.html
- [S7] *Graylog - Search Syntax Reference*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/making_sense_of_your_log_data/search_syntax_reference.htm
- [S8] *Graylog - Event Definitions*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/interacting_with_your_log_data/event_definitions.html
- [S9] *Graylog - Index Model*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/setting_up_graylog/index_model.html
- [S10] *Graylog - Secure Your Graylog Environment*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/planning_your_deployment/secure_your_graylog_environment.htm
- [S11] *Graylog - Network Connectivity and Firewall Requirements*, Graylog, version 7.2, 2026-12-27 — https://go2docs.graylog.org/current/setting_up_graylog/network_connectivity_and_firewall_requirements.htm
- [S12] *Graylog - docker-compose.yml (open-core)*, Graylog, version branche main, 2026-12-27 — https://raw.githubusercontent.com/Graylog2/docker-compose/main/open-core/docker-compose.yml
