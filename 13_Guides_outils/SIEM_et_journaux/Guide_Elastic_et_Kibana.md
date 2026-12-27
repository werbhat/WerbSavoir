---
id: SAV-13-008
titre: "Elastic et Kibana : guide et aide-mémoire des requêtes"
domaine: 13_Guides_outils
sous_domaine: SIEM_et_journaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Kibana Query Language"
    organisme: Elastic
    version: "page consultée"
    date: 2026-12-26
    url: https://www.elastic.co/docs/reference/query-languages/kql
  - titre: "Basic ES|QL syntax"
    organisme: Elastic
    version: "page consultée"
    date: 2026-12-26
    url: https://www.elastic.co/docs/reference/query-languages/esql/esql-syntax
  - titre: "ECS field reference"
    organisme: Elastic
    version: "page consultée"
    date: 2026-12-26
    url: https://www.elastic.co/docs/reference/ecs/ecs-field-reference
  - titre: "Set up security automatically"
    organisme: Elastic
    version: "page consultée"
    date: 2026-12-26
    url: https://www.elastic.co/docs/deploy-manage/security/self-auto-setup
  - titre: "Index lifecycle management"
    organisme: Elastic
    version: "page consultée"
    date: 2026-12-26
    url: https://www.elastic.co/docs/manage-data/lifecycle/index-lifecycle-management
  - titre: "Watermark errors"
    organisme: Elastic
    version: "page consultée"
    date: 2026-12-26
    url: https://www.elastic.co/docs/troubleshoot/elasticsearch/fix-watermark-errors
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Elastic et Kibana : guide et aide-mémoire des requêtes

## L'essentiel en 3 lignes
- **Elasticsearch** stocke et cherche, **Kibana** affiche ; des agents ou Logstash y apportent les journaux.
- Deux langages à connaître : **KQL** pour filtrer dans la barre de recherche, **ES|QL** pour compter, regrouper et transformer.
- Les champs portent les mêmes noms partout grâce à **ECS** : `source.ip`, `user.name`, `event.outcome` [S3].

## Fonctionnement
### Les briques
| Brique | Rôle | Port par défaut |
|---|---|---|
| Elastic Agent, Beats | Collecte sur les machines | — |
| Logstash | Transformation (facultatif) | 5044 |
| **Elasticsearch** | Stockage, recherche | 9200 (API), 9300 (entre nœuds) |
| **Kibana** | Écrans, alertes, administration | 5601 |

Vocabulaire : un **document** est un événement en JSON ; un **flux de données** (*data stream*) regroupe les documents d'un même type ; le **mapping** fixe le type de chaque champ.

### Le type du champ change tout
| Type | Recherche | Exemple |
|---|---|---|
| `keyword` | Valeur **exacte**, majuscules comprises [S1] | `user.name` |
| `text` | Mots séparés, sans tenir compte de l'ordre | `message` |
| `ip` | Adresse ou réseau | `source.ip : "192.0.2.0/24"` |
| `date`, nombres | Intervalles | `@timestamp`, `http.response.status_code` |

Un champ mal typé explique la plupart des « ma recherche ne trouve rien » (avis).

### Sécurité à l'installation
Depuis la version 8, l'installation active seule l'authentification et TLS, crée le mot de passe du compte `elastic` et un jeton pour relier Kibana, valable 30 minutes [S4]. **Ne pas désactiver ces protections** pour « simplifier ». Ne jamais exposer le port 9200 à Internet.

## Aide-mémoire KQL
| Besoin | Requête KQL |
|---|---|
| Valeur exacte | `event.outcome : "failure"` |
| Et, ou, sauf | `event.outcome : "failure" and not user.name : "sonde"` |
| Plusieurs valeurs | `user.name : (admin or root)` |
| Commence par | `user.name : a*` |
| Réseau | `source.ip : "192.0.2.0/24"` |
| Intervalle | `http.response.bytes >= 10000 and http.response.bytes < 50000` |
| Depuis une heure précise | `@timestamp >= "2026-12-26T10:20:30Z"` |
| Le champ existe | `process.name : *` |
| Le champ manque | `not process.name : *` |
| Expression exacte dans un texte | `message : "session failure"` |

**Trois pièges** [S1]
- Entre guillemets, `*` est un caractère ordinaire : `user.name : "a*"` cherche le compte nommé « a* ».
- `user.name : admin root` et `user.name : (admin or root)` ne signifient pas la même chose : toujours mettre les parenthèses.
- KQL **filtre** seulement : pour compter ou regrouper, passer à ES|QL.

## Aide-mémoire ES|QL
Une source, puis des étapes séparées par `|` [S2].

| Commande | Effet |
|---|---|
| `FROM journaux-*` | Choisir les données |
| `WHERE` | Filtrer |
| `EVAL ko = bytes / 1024` | Calculer un champ |
| `STATS n = COUNT(*) BY user.name` | Compter par groupe |
| `COUNT_DISTINCT`, `MAX`, `MIN`, `AVG` | Autres calculs |
| `SORT n DESC` | Trier |
| `KEEP`, `DROP` | Garder, retirer des colonnes |
| `LIMIT 20` | Nombre de lignes |
| `GROK`, `DISSECT` | Extraire des champs d'un texte |
| `BUCKET(@timestamp, 10 minutes)` | Découper le temps |
| `CIDR_MATCH(source.ip, "192.0.2.0/24")` | Tester un réseau |

### Requêtes de détection commentées
**Adresses qui échouent beaucoup, sur plusieurs comptes**
```esql
FROM journaux-lab
| WHERE event.outcome == "failure"
| STATS echecs = COUNT(*), comptes = COUNT_DISTINCT(user.name) BY source.ip
| WHERE echecs > 10
| SORT echecs DESC
```
Beaucoup d'échecs sur **un** compte : mot de passe oublié ou deviné. Sur **plusieurs** comptes : pulvérisation de mots de passe.

**Échecs suivis d'une réussite : la requête la plus utile**
```esql
FROM journaux-lab
| STATS echecs = COUNT(*) WHERE event.outcome == "failure",
        succes = COUNT(*) WHERE event.outcome == "success" BY source.ip
| WHERE echecs >= 10 AND succes >= 1
```
**Repérer un pic dans le temps**
```esql
FROM journaux-lab
| WHERE event.outcome == "failure"
| STATS n = COUNT(*) BY tranche = BUCKET(@timestamp, 10 minutes)
| SORT tranche
```
**Extraire un champ d'un texte brut**
```esql
FROM journaux-lab
| GROK message "session %{WORD:etat} %{WORD:compte}"
| STATS n = COUNT(*) BY etat
```
**Dérouler les actions d'une adresse suspecte**
```esql
FROM journaux-lab
| WHERE CIDR_MATCH(source.ip, "192.0.2.0/24")
| KEEP @timestamp, host.name, user.name, event.outcome
| SORT @timestamp ASC
```

### Dans Kibana
| Écran | Usage |
|---|---|
| *Discover* | Chercher : **régler la période en premier** |
| *Dashboards* | Vues partagées |
| *Security › Rules* | Transformer une recherche en alerte |
| *Stack Management › Index Lifecycle Policies* | Durée de conservation |
| *Dev Tools* | Interroger l'API |

### Administrer
| Commande (*Dev Tools*) | Usage |
|---|---|
| `GET _cluster/health` | `green`, `yellow` (copie manquante), `red` (données indisponibles) |
| `GET _cat/indices?v&s=store.size:desc` | Index les plus gros |
| `GET _cat/allocation?v` | Espace disque par nœud |
| `GET journaux-lab/_mapping` | Type des champs |
| `GET _cluster/allocation/explain` | Pourquoi une partie n'est pas placée |

**Conservation :** une politique ILM fait passer les index par des phases (*hot, warm, cold, frozen, delete*) [S5]. Sans phase *delete*, le disque se remplit toujours.

**Disque :** à 85 % d'occupation, Elasticsearch cesse de placer des copies sur le nœud ; à 90 %, il déplace des données [S6]. Alerter **avant** 80 %.

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Aucun résultat | Période trop courte | Élargir la période |
| Une valeur visible, introuvable | Majuscules sur un `keyword` | Copier la valeur depuis un document |
| Événements décalés d'une ou deux heures | Fuseau mal déclaré à la source | Envoyer l'heure en UTC |
| État `yellow` sur un seul nœud | Une copie ne peut pas être sur la même machine | Normal en laboratoire : zéro copie |
| Regroupement impossible | Champ de type `text` | Utiliser le champ `.keyword` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Port 9200 ouvert sans mot de passe | Lecture et effacement de tous les journaux | Sécurité automatique gardée, filtrage [S4] |
| Compte `elastic` utilisé au quotidien | Aucune traçabilité, droits totaux | Comptes nominatifs, rôles par usage |
| Journaux contenant des secrets | Fuite interne | Masquage à la collecte |
| Un intrus efface ses traces | Enquête impossible | Compte d'écriture sans droit d'effacer, copie hors ligne |
| Recherche trop large | Service ralenti pour tous | Période, index précis |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentification et TLS laissés actifs | Essentiel | Recommandation | [S4] |
| Ports 9200 et 5601 filtrés, jamais exposés à Internet | Essentiel | Avis | — |
| Comptes nominatifs, rôle de lecture seule par défaut | Essentiel | Avis | — |
| Politique de conservation avec suppression | Essentiel | Recommandation | [S5] |
| Alerte d'occupation disque avant 80 % | Renforcé | Avis | [S6] |
| Champs nommés selon ECS | Renforcé | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** requêtes KQL et ES|QL exécutées sur Elasticsearch 9.6.0 par l'API ; les écrans de Kibana et les ports par défaut n'ont pas été rejoués.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine de test équipée de Docker (3 Go de mémoire libres). La sécurité est coupée **parce que** le conteneur n'a aucun réseau : ne jamais reprendre ce réglage ailleurs.

Avec Internet : `docker pull docker.elastic.co/elasticsearch/elasticsearch:9.6.0` et une image Python. L'énoncé : 300 connexions, dont une attaque à retrouver.

**`charge.py`**
```python
# fabrique 300 événements au format ECS et les envoie à Elasticsearch
import json, random, urllib.request
random.seed(1); L = []
def evt(sec, ip, compte, resultat, code, hote="srv1"):
    L.append({"create": {}}); L.append({"@timestamp": f"2026-12-26T10:{sec//60:02d}:{sec%60:02d}Z", "host": {"name": hote}, "source": {"ip": ip},
        "user": {"name": compte}, "event": {"category": "authentication", "outcome": resultat, "code": code}, "message": f"session {resultat} {compte}"})
for i in range(260): evt(i*10, f"10.0.0.{random.randint(10, 30)}", random.choice(["alice", "bob", "chloe"]), "success" if random.random() < .95 else "failure", "4624", random.choice(["srv1", "srv2"]))
for i in range(39): evt(1200+i, "192.0.2.50", random.choice(["admin", "root", "alice"]), "failure", "4625")
evt(1245, "192.0.2.50", "alice", "success", "4624")
def appel(methode, chemin, corps, type_="application/json"):
    q = urllib.request.Request("http://localhost:9200" + chemin, corps.encode(), {"Content-Type": type_}, method=methode); return json.load(urllib.request.urlopen(q))
appel("PUT", "/_index_template/journaux", json.dumps({"index_patterns": ["journaux-*"], "data_stream": {}, "template": {"mappings": {"properties": {"source": {"properties": {"ip": {"type": "ip"}}},
    "user": {"properties": {"name": {"type": "keyword"}}}, "host": {"properties": {"name": {"type": "keyword"}}}, "event": {"properties": {"outcome": {"type": "keyword"}, "code": {"type": "keyword"}, "category": {"type": "keyword"}}}}}}}))
r = appel("POST", "/journaux-lab/_bulk?refresh=true", "\n".join(map(json.dumps, L)) + "\n", "application/x-ndjson"); print("erreurs :", r["errors"], "; événements :", len(r["items"]))
```
**`cherche.py`**
```python
import json, urllib.request
def appel(chemin, corps):
    q = urllib.request.Request("http://localhost:9200" + chemin, json.dumps(corps).encode(), {"Content-Type": "application/json"}); return json.load(urllib.request.urlopen(q))
print("KQL")
for k in ['event.outcome : "failure"', 'event.outcome : "failure" and source.ip : "192.0.2.0/24"', 'user.name : (admin or root)', 'user.name : a* and not event.outcome : success',
          'event.code : 4625 and @timestamp >= "2026-12-26T10:20:30Z"', 'process.name : *']:
    print(f"{appel('/journaux-lab/_count', {'query': {'kql': {'query': k}}})['count']:5}  {k}")
print("ES|QL")
for q in ['''FROM journaux-lab | WHERE event.outcome == "failure" | STATS echecs = COUNT(*), comptes = COUNT_DISTINCT(user.name) BY source.ip | WHERE echecs > 10 | SORT echecs DESC''',
          '''FROM journaux-lab | STATS echecs = COUNT(*) WHERE event.outcome == "failure", succes = COUNT(*) WHERE event.outcome == "success" BY source.ip | WHERE echecs >= 10 AND succes >= 1''',
          '''FROM journaux-lab | WHERE event.outcome == "failure" | STATS n = COUNT(*) BY tranche = BUCKET(@timestamp, 10 minutes) | SORT tranche''',
          '''FROM journaux-lab | GROK message "session %{WORD:etat} %{WORD:compte}" | STATS n = COUNT(*) BY etat | SORT n DESC''',
          '''FROM journaux-lab | WHERE CIDR_MATCH(source.ip, "192.0.2.0/24") | KEEP @timestamp, user.name, event.outcome | SORT @timestamp DESC | LIMIT 2''']:
    r = appel("/_query", {"query": q}); print(" ", q); print("   ", [c["name"] for c in r["columns"]]); [print("   ", v) for v in r["values"]]
```
```bash
docker run -d --name es --network none -e discovery.type=single-node -e xpack.security.enabled=false -e ES_JAVA_OPTS="-Xms1g -Xmx1g" docker.elastic.co/elasticsearch/elasticsearch:9.6.0
sleep 40
docker run --rm --network container:es -v "$PWD:/w:ro" python:3-slim sh -c "python /w/charge.py && python /w/cherche.py"
docker rm -f es
```
**Résultat obtenu lors de l'essai** (extraits)
```text
KQL
   55  event.outcome : "failure"
   39  event.outcome : "failure" and source.ip : "192.0.2.0/24"
   30  user.name : (admin or root)
   29  user.name : a* and not event.outcome : success
    9  event.code : 4625 and @timestamp >= "2026-12-26T10:20:30Z"
    0  process.name : *
ES|QL
  … | STATS echecs, comptes BY source.ip | WHERE echecs > 10      [39, 3, '192.0.2.50']
  … | STATS echecs, succes  BY source.ip | WHERE …                [39, 1, '192.0.2.50']
  … | WHERE CIDR_MATCH(…) | SORT @timestamp DESC | LIMIT 2
    ['2026-12-26T10:20:45.000Z', 'alice', 'success']
    ['2026-12-26T10:20:38.000Z', 'admin', 'failure']
```
**Questions**
1. Quelle adresse attaque ? Combien de comptes vise-t-elle ?
2. A-t-elle réussi ? À quelle heure, avec quel compte ?
3. Pourquoi la première requête ES|QL ne suffit-elle pas à répondre à la question 2 ?

*Réponses :* 1. `192.0.2.50`, trois comptes, 39 échecs. 2. Oui : `alice`, à 10:20:45 UTC. 3. Elle ne garde que les échecs ; il faut compter aussi les réussites.

## Fiches liées
- [[SIEM_et_cas_d_usage]]
- [[Journalisation_et_centralisation]]
- [[Guide_Wazuh]]
- [[Guide_Splunk]]
- [[Gestion_d_un_incident]]

## Sources
- [S1] *Kibana Query Language*, Elastic, version page consultée, 2026-12-26 — https://www.elastic.co/docs/reference/query-languages/kql
- [S2] *Basic ES|QL syntax*, Elastic, version page consultée, 2026-12-26 — https://www.elastic.co/docs/reference/query-languages/esql/esql-syntax
- [S3] *ECS field reference*, Elastic, version page consultée, 2026-12-26 — https://www.elastic.co/docs/reference/ecs/ecs-field-reference
- [S4] *Set up security automatically*, Elastic, version page consultée, 2026-12-26 — https://www.elastic.co/docs/deploy-manage/security/self-auto-setup
- [S5] *Index lifecycle management*, Elastic, version page consultée, 2026-12-26 — https://www.elastic.co/docs/manage-data/lifecycle/index-lifecycle-management
- [S6] *Watermark errors*, Elastic, version page consultée, 2026-12-26 — https://www.elastic.co/docs/troubleshoot/elasticsearch/fix-watermark-errors
