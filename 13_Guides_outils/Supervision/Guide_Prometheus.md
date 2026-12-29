---
id: SAV-13-044
titre: "Prometheus - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Supervision
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Prometheus - Overview"
    organisme: Projet Prometheus
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://prometheus.io/docs/introduction/overview/
  - titre: "Prometheus - Configuration"
    organisme: Projet Prometheus
    version: "3.17"
    date: 2026-12-27
    url: https://prometheus.io/docs/prometheus/latest/configuration/configuration/
  - titre: "Prometheus - Querying basics"
    organisme: Projet Prometheus
    version: "3.17"
    date: 2026-12-27
    url: https://prometheus.io/docs/prometheus/latest/querying/basics/
  - titre: "Prometheus - Query functions"
    organisme: Projet Prometheus
    version: "3.17"
    date: 2026-12-27
    url: https://prometheus.io/docs/prometheus/latest/querying/functions/
  - titre: "Prometheus - Alerting rules"
    organisme: Projet Prometheus
    version: "3.17"
    date: 2026-12-27
    url: https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
  - titre: "Prometheus - Security model"
    organisme: Projet Prometheus
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://prometheus.io/docs/operating/security/
  - titre: "Prometheus - Storage"
    organisme: Projet Prometheus
    version: "3.17"
    date: 2026-12-27
    url: https://prometheus.io/docs/prometheus/latest/storage/
  - titre: "Prometheus - HTTPS and authentication"
    organisme: Projet Prometheus
    version: "3.17"
    date: 2026-12-27
    url: https://prometheus.io/docs/prometheus/latest/configuration/https/
  - titre: "Prometheus - Release cycle"
    organisme: Projet Prometheus
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://prometheus.io/docs/introduction/release-cycle/
  - titre: "Prometheus - Alertmanager"
    organisme: Projet Prometheus
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://prometheus.io/docs/alerting/latest/alertmanager/
  - titre: "Prometheus - Metric and label naming"
    organisme: Projet Prometheus
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://prometheus.io/docs/practices/naming/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Prometheus : guide et aide-mémoire

## L'essentiel en 3 lignes
- Prometheus **va chercher** des mesures sur les machines et les applications, à intervalle régulier, et les garde avec leur date.
- Commandes à connaître : `up`, `rate(compteur[5m])` et `promtool check config prometheus.yml`.
- Par défaut, **aucun mot de passe** : qui atteint le port 9090 lit toutes les mesures [S6]. Ne jamais l'exposer.

## Fonctionnement
### Les éléments
```text
machines ── node_exporter :9100 ─┐
application ── /metrics ─────────┼──<── Prometheus :9090 ──alertes──> Alertmanager :9093 ──> courriel, messagerie, webhook
tâche courte ──> Pushgateway ────┘          │
                                            └──<── Grafana (tableaux de bord)
```
| Élément | Rôle | Port habituel |
|---|---|---|
| **Prometheus** | Collecte, stocke, calcule, déclenche les alertes | 9090 |
| **Exporter** | Traduit l'état d'un système en mesures lisibles | 9100 (machines Linux) |
| **Alertmanager** | Regroupe, fait taire et envoie les alertes | 9093 |
| **Pushgateway** | Boîte aux lettres pour les tâches trop courtes pour être interrogées | 9091 |

Prometheus convient aux **nombres dans le temps**. Il ne remplace ni les journaux ([[Journalisation_et_centralisation]]), ni une facturation exacte à l'unité près : la documentation l'exclut explicitement [S1].

### Une mesure
```text
appli_requetes_total{code="500", instance="appli:8000"}  1234
└── nom ───────────┘└── étiquettes ───────────────────┘  └ valeur
```
Chaque combinaison d'étiquettes est une **série** distincte. Une étiquette aux valeurs sans limite (adresse de client, identifiant de session) crée des séries sans fin et épuise la mémoire.

| Type | Comportement | Exemple | Question type |
|---|---|---|---|
| **Compteur** (*counter*) | Ne fait que monter, repart à 0 au redémarrage | `appli_requetes_total` | Combien **par seconde** ? `rate()` |
| **Jauge** (*gauge*) | Monte et descend | `node_memory_MemAvailable_bytes` | Combien **maintenant** ? |
| **Histogramme** | Répartition par tranches | durées de réponse | Quelle durée pour 95 % des requêtes ? |
| **Résumé** (*summary*) | Quantiles calculés par l'application | durées | Ne s'additionne pas entre machines |

**Nommage** [S11] : préfixe de l'application, unité **de base** au pluriel (`seconds`, `bytes`), `_total` pour un compteur. Exemple : `http_request_duration_seconds`.

### Versions
| Point | Valeur relevée le 27/12/2026 |
|---|---|
| Dernière version | **3.17.0** (11/12/2026) |
| Rythme | Une version mineure toutes les 6 semaines [S9] |
| Version à support long | **3.13**, jusqu'au 31/07/2027 [S9] |

Une version ordinaire n'est corrigée que jusqu'à la suivante. Sans mise à jour régulière, choisir la version à support long.

### Le stockage [S7]
| Point | À savoir |
|---|---|
| Durée de conservation | **15 jours** si rien n'est réglé (`--storage.tsdb.retention.time`) |
| Limite en taille | `--storage.tsdb.retention.size` ; 80 à 85 % du disque alloué au plus |
| Calcul | durée en secondes × mesures par seconde × octets par mesure |
| Copie | Le stockage local n'est **ni répliqué ni réparti** |
| NFS | Non pris en charge |
| Sauvegarde | Par *snapshot* ; copier le dossier en marche peut perdre les dernières mesures |

Pour garder des mois de mesures : écriture distante (`remote_write`) vers un stockage prévu pour cela.

## Aide-mémoire
### Configuration minimale
```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s
rule_files: [regles.yml]
alerting:
  alertmanagers:
    - static_configs: [{ targets: ["localhost:9093"] }]
scrape_configs:
  - job_name: machines
    static_configs:
      - targets: ["srv1.example.org:9100", "srv2.example.org:9100"]
        labels: { site: lyon }
```
| Mot | Sens |
|---|---|
| `job_name` | Le groupe de cibles ; devient l'étiquette `job` |
| `targets` | Ce qui est interrogé ; devient l'étiquette `instance` |
| `static_configs` | Liste écrite à la main |
| `file_sd_configs` | Liste lue dans des fichiers, relus quand ils changent |
| `relabel_configs` | Modifier ou écarter une cible **avant** la collecte |
| `metric_relabel_configs` | Écarter des mesures **après** la collecte |

### Commandes
| Commande | Effet |
|---|---|
| `promtool check config prometheus.yml` | **Vérifier** la configuration et les règles citées |
| `promtool check rules regles.yml` | Vérifier les règles seules |
| `promtool test rules essai.yml` | **Essayer** une alerte sur des valeurs inventées |
| `promtool query instant http://localhost:9090 'up'` | Une requête dans le terminal |
| `kill -HUP <pid>` | Relire la configuration |
| `curl -s http://srv1:9100/metrics \| head` | Voir ce qu'un exporter publie |

### PromQL : sélectionner [S3]
| Requête | Sens |
|---|---|
| `up` | 1 = cible jointe, 0 = injoignable |
| `up{job="machines"}` | Une étiquette égale |
| `up{instance!="web1:9100"}` | Différente |
| `appli_requetes_total{code=~"5.."}` | Expression régulière (toute la valeur doit correspondre) |
| `node_load1 offset 1d` | La valeur d'hier à la même heure |
| `appli_requetes_total[5m]` | Toutes les valeurs des 5 dernières minutes |

### PromQL : calculer [S4]
| Requête | Sens |
|---|---|
| `rate(x_total[5m])` | Moyenne **par seconde** sur 5 min ; pour un compteur |
| `irate(x_total[5m])` | Idem, sur les deux derniers points : très nerveux |
| `increase(x_total[1h])` | Augmentation sur une heure (valeur estimée, parfois non entière) |
| `sum by (code) (rate(x_total[5m]))` | Total par code |
| `sum without (cpu) (…)` | Total en oubliant une étiquette |
| `topk(5, …)` | Les 5 plus grandes |
| `histogram_quantile(0.95, sum by (le) (rate(x_seconds_bucket[5m])))` | Durée sous laquelle se trouvent 95 % des requêtes |
| `predict_linear(jauge[1h], 4*3600)` | Valeur prévue dans 4 h |
| `absent(up{job="sauvegarde"})` | Vaut 1 si la série **n'existe pas** |
| `changes(x[1h])` | Nombre de changements |

**Règle d'ordre** : `rate` d'abord, `sum` ensuite. L'inverse masque les redémarrages des compteurs.

### Requêtes utiles pour une machine Linux
| Besoin | Requête |
|---|---|
| Processeur occupé (%) | `100 * (1 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])))` |
| Mémoire occupée (%) | `100 * (1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)` |
| Disque libre (%) | `100 * node_filesystem_avail_bytes / node_filesystem_size_bytes` |
| Débit reçu (bits/s) | `8 * rate(node_network_receive_bytes_total{device!="lo"}[5m])` |
| Redémarrée depuis (s) | `time() - node_boot_time_seconds` |

### Écrire une alerte [S5]
```yaml
groups:
  - name: disponibilite
    rules:
      - alert: MachineInjoignable
        expr: up{job="machines"} == 0
        for: 5m                       # doit durer 5 min avant d'alerter
        keep_firing_for: 5m           # reste active 5 min après la fin : évite le clignotement
        labels: { gravite: critique }
        annotations: { resume: "{{ $labels.instance }} ne répond plus" }
```
États : **inactive** → **pending** (condition vraie, `for` non atteint) → **firing** (envoyée).

### Alertmanager [S10]
| Fonction | Effet |
|---|---|
| **Regroupement** (`group_by`) | Une panne de réseau = un message, pas 200 |
| **Inhibition** | Taire « site injoignable » quand « routeur en panne » est déjà actif |
| **Silence** | Taire pendant une maintenance, avec une fin |
| `group_wait` / `group_interval` / `repeat_interval` | Attente avant le premier envoi, entre deux envois, avant un rappel |

## Cas d'usage commentés
### Que mesurer en premier ?
1. **Est-ce que ça répond ?** `up`, puis une sonde externe (blackbox_exporter) qui agit comme un utilisateur.
2. **Est-ce que ça va casser ?** Disque prévu plein, certificat bientôt expiré.
3. **Est-ce que c'est bon ?** Pour un service : nombre de requêtes, taux d'erreurs, durée.

### Une alerte utile
Une alerte doit demander une **action**. Se poser trois questions : qui la reçoit ? que fait-il ? est-ce que cela peut attendre demain ? Si personne n'agit, en faire un tableau de bord. Alerter sur le symptôme (« 6 % des requêtes échouent ») plutôt que sur la cause supposée (« processeur à 90 % »).

### Une tâche planifiée surveillée
Une sauvegarde qui ne se lance plus ne produit **aucune** erreur. Lui faire publier l'heure de son dernier succès, et alerter sur l'âge :
```promql
time() - sauvegarde_dernier_succes_timestamp_seconds > 26 * 3600
```
Ajouter `absent(sauvegarde_dernier_succes_timestamp_seconds)` pour le cas où la mesure elle-même a disparu.

### Protéger l'accès
```yaml
# web.yml, donné par --web.config.file=web.yml
tls_server_config: { cert_file: prom.crt, key_file: prom.key }
basic_auth_users:
  grafana: <empreinte bcrypt>
```
Le fichier est relu à chaque requête, TLS 1.2 est le minimum par défaut [S8]. À compléter par un filtrage réseau : seuls Grafana et l'administration atteignent le port 9090.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `rate()` ne renvoie rien | Fenêtre trop courte : moins de deux points | Fenêtre d'au moins 4 fois l'intervalle de collecte |
| Division sans résultat | Étiquettes différentes des deux côtés | `sum by (…)` identique de chaque côté, ou `ignoring(…)` |
| Aucune alerte alors que tout est arrêté | Série disparue : la condition n'est ni vraie ni fausse | `absent()` |
| Alertes qui clignotent | Pas de `for` | `for`, `keep_firing_for` |
| Mémoire qui explose | Étiquette aux valeurs sans limite | La retirer dans l'application, ou `metric_relabel_configs` |
| Cible `DOWN`, `context deadline exceeded` | Pare-feu, ou exporter trop lent | Tester avec `curl` **depuis** le serveur Prometheus |
| Trous dans les courbes | Horloges décalées | Synchroniser l'heure : [[NTP_synchronisation_horaire]] |
| Configuration ignorée | Pas de relecture, ou fichier refusé | `promtool check config`, puis `kill -HUP` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Port 9090 joignable | Lecture de toutes les mesures, des cibles et des noms de machines : une **carte du réseau** [S6] | Filtrage, `web.yml` |
| Requêtes lourdes | Mémoire épuisée, supervision arrêtée | Accès limité |
| API d'administration activée | Effacement de séries, copie de la base | Laisser `--web.enable-admin-api` et `--web.enable-lifecycle` absents : c'est le réglage d'origine |
| Alertmanager joignable | N'importe qui crée ou fait **taire** des alertes [S6] | Filtrage : un attaquant commence par se rendre silencieux |
| Pushgateway joignable | Fausses mesures, mesures effacées | Filtrage ; à réserver aux tâches courtes |
| Exporters joignables | Versions, disques, interfaces, charge | N'ouvrir 9100 qu'au serveur Prometheus |
| Secrets dans les étiquettes ou les adresses | Affichés à tous les lecteurs | Champs prévus (`password_file`, `credentials_file`) |
| Panne de la supervision | Silence pris pour une bonne nouvelle | Alerte permanente (« homme mort ») vérifiée ailleurs |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Prometheus et ses composants jamais exposés à Internet | Essentiel | Recommandation | [S6] |
| Ports 9090, 9093, 9091 et 9100 filtrés par adresse | Essentiel | Avis | [S6] |
| API d'administration et de cycle de vie désactivées | Essentiel | Recommandation | [S6] |
| Mots de passe dans des fichiers séparés, pas dans la configuration | Essentiel | Avis | [S2] |
| Sauvegarde par *snapshot* si l'historique compte | Essentiel | Recommandation | [S7] |
| TLS et authentification (`web.yml`) | Renforcé | Avis | [S8] |
| Règles d'alerte essayées (`promtool test rules`) avant mise en service | Renforcé | Avis | [S5] |
| Deuxième Prometheus identique, ou surveillance croisée | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** la documentation présente encore le fichier `web.yml` comme **expérimental** ; un proxy inverse avec authentification reste une solution courante.

## Exercice pratique en lab isolé
> Lab isolé uniquement : cinq conteneurs sur un réseau interne, sans sortie. L'application et ses erreurs sont inventées.

Placer tous les fichiers dans un même dossier.

**`appli.py`** : une application qui publie ses mesures et reçoit les alertes.
```python
# appli.py : une application mesurée (6 % d'erreurs) qui reçoit aussi les alertes
import http.server, json, threading, time
ok = ko = 0
def trafic():
    global ok, ko
    n = 0
    while True:
        n += 1
        if n % 16 == 0: ko += 1
        else: ok += 1
        time.sleep(0.02)
class A(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        t = ("# HELP appli_requetes_total Requêtes traitées\n# TYPE appli_requetes_total counter\n"
             f'appli_requetes_total{{code="200"}} {ok}\nappli_requetes_total{{code="500"}} {ko}\n').encode()
        self.send_response(200); self.send_header("Content-Type", "text/plain; version=0.0.4"); self.end_headers(); self.wfile.write(t)
    def do_POST(self):
        for a in json.loads(self.rfile.read(int(self.headers["Content-Length"])))["alerts"]:
            print(a["status"], a["labels"]["alertname"], "|", a["annotations"].get("resume"), flush=True)
        self.send_response(200); self.end_headers()
threading.Thread(target=trafic, daemon=True).start()
http.server.ThreadingHTTPServer(("0.0.0.0", 8000), A).serve_forever()
```
**`prometheus.yml`**
```yaml
global:
  scrape_interval: 5s
  evaluation_interval: 5s
rule_files: [regles.yml]
alerting:
  alertmanagers:
    - static_configs: [{ targets: ["alertes:9093"] }]
scrape_configs:
  - job_name: machines
    static_configs:
      - targets: ["web1:9100", "web2:9100"]
        labels: { site: labo }
  - job_name: appli
    static_configs: [{ targets: ["appli:8000"] }]
```
**`regles.yml`** : trois alertes.
```yaml
groups:
  - name: disponibilite
    rules:
      - alert: MachineInjoignable
        expr: up{job="machines"} == 0
        for: 10s
        labels: { gravite: critique }
        annotations: { resume: "{{ $labels.instance }} ne répond plus" }
      - alert: TropDErreurs
        expr: |
          sum by (instance) (rate(appli_requetes_total{code="500"}[30s]))
            / sum by (instance) (rate(appli_requetes_total[30s])) > 0.05
        for: 10s
        labels: { gravite: majeure }
        annotations: { resume: "{{ $value | humanizePercentage }} d'erreurs sur {{ $labels.instance }}" }
      - alert: DisquePleinDans4h
        expr: predict_linear(node_filesystem_avail_bytes{mountpoint="/etc/hosts"}[5m], 4 * 3600) < 0
        for: 5m
        labels: { gravite: majeure }
```
**`essai_regles.yml`** : l'essai d'une alerte, sans attendre une vraie panne.
```yaml
rule_files: [regles.yml]
evaluation_interval: 5s
tests:
  - interval: 5s
    input_series:
      - series: 'up{job="machines", instance="web1:9100"}'
        values: '1 1 0 0 0 0 0'
    alert_rule_test:
      - eval_time: 15s
        alertname: MachineInjoignable
        exp_alerts: []                       # en attente : la panne est trop récente
      - eval_time: 25s
        alertname: MachineInjoignable
        exp_alerts:
          - exp_labels: { gravite: critique, instance: "web1:9100", job: machines }
            exp_annotations: { resume: "web1:9100 ne répond plus" }
```
**`alertes.yml`** : Alertmanager renvoie tout vers l'application.
```yaml
route:
  receiver: labo
  group_by: [alertname]
  group_wait: 2s
  group_interval: 5s
receivers:
  - name: labo
    webhook_configs: [{ url: "http://appli:8000/alerte" }]
```
**`demarrer.sh`**
```bash
# demarrer.sh : le labo de mesures, sur un réseau interne
R=werbsavoir-mesures; docker network create --internal $R >/dev/null
l() { n=$1; shift; docker run -d --name werbsavoir-$n --hostname $n --network $R --network-alias $n "$@" >/dev/null; }
l web1 prom/node-exporter:latest; l web2 prom/node-exporter:latest
l appli -v "$PWD:/labo:ro" python:3-slim python3 /labo/appli.py
l alertes -v "$PWD:/labo:ro" prom/alertmanager:latest --config.file=/labo/alertes.yml
l prometheus -v "$PWD:/labo:ro" prom/prometheus:v3.17.0 --config.file=/labo/prometheus.yml
```
**`essai.sh`**
```bash
# essai.sh
p() { docker exec werbsavoir-prometheus "$@"; }
q() { echo "> $1"; p promtool query instant http://localhost:9090 "$1" | sed 's/ @.*//'; }
echo "== 1. contrôle des fichiers"; p promtool check config /labo/prometheus.yml; p promtool test rules /labo/essai_regles.yml
sleep 35; echo "== 2. requêtes"
q 'up'
q 'sum by (code) (rate(appli_requetes_total[30s]))'
q 'sum(rate(appli_requetes_total{code="500"}[30s])) / sum(rate(appli_requetes_total[30s]))'
q 'count(node_cpu_seconds_total{mode="idle"}) by (instance)'
q 'topk(3, count by (__name__) ({job="machines"}))'
echo "== 3. panne de web2"; docker stop -t 1 werbsavoir-web2 >/dev/null; sleep 28; q 'ALERTS{alertname="MachineInjoignable"}'
docker start werbsavoir-web2 >/dev/null; sleep 14; echo "messages reçus :"; docker logs werbsavoir-appli
echo "== 4. ce que voit un inconnu"; docker exec werbsavoir-appli python3 -c "
import urllib.request as u
for c in ('/api/v1/targets', '/api/v1/status/config', '/api/v1/admin/tsdb/snapshot'):
    r = u.Request('http://prometheus:9090' + c, method='POST' if 'admin' in c else 'GET')
    try: print(c, u.urlopen(r).status)
    except Exception as e: print(c, e.code)"
```
```bash
bash demarrer.sh; sleep 3; bash essai.sh
```
**Résultat obtenu lors de l'essai** (Prometheus 3.17.0)
```text
== 1. contrôle des fichiers
Checking /labo/prometheus.yml
  SUCCESS: 1 rule files found
 SUCCESS: /labo/prometheus.yml is valid prometheus config file syntax

Checking /labo/regles.yml
  SUCCESS: 3 rules found

Processing test file: /labo/essai_regles.yml
  SUCCESS

== 2. requêtes
> up
up{instance="web1:9100", job="machines", site="labo"} => 1
up{instance="appli:8000", job="appli"} => 1
up{instance="web2:9100", job="machines", site="labo"} => 1
> sum by (code) (rate(appli_requetes_total[30s]))
{code="200"} => 46.483718697495796
{code="500"} => 3.080246419713577
> sum(rate(appli_requetes_total{code="500"}[30s])) / sum(rate(appli_requetes_total[30s]))
{} => 0.06214689265536724
> count(node_cpu_seconds_total{mode="idle"}) by (instance)
{instance="web1:9100"} => 20
{instance="web2:9100"} => 20
> topk(3, count by (__name__) ({job="machines"}))
node_cpu_seconds_total => 320
node_scrape_collector_success => 98
node_scrape_collector_duration_seconds => 98
== 3. panne de web2
> ALERTS{alertname="MachineInjoignable"}
ALERTS{alertname="MachineInjoignable", alertstate="firing", gravite="critique", instance="web2:9100", job="machines", site="labo"} => 1
messages reçus :
firing TropDErreurs | 6.183% d'erreurs sur appli:8000
firing MachineInjoignable | web2:9100 ne répond plus
resolved MachineInjoignable | web2:9100 ne répond plus
== 4. ce que voit un inconnu
/api/v1/targets 200
/api/v1/status/config 200
/api/v1/admin/tsdb/snapshot 500
```
Nettoyage : `docker rm -fv werbsavoir-{web1,web2,appli,alertes,prometheus}; docker network rm werbsavoir-mesures`

**Questions**
1. Pourquoi `essai_regles.yml` n'attend-il aucune alerte à 15 s ?
2. L'application fait une erreur sur 16. Retrouver ce chiffre dans la requête 3.
3. Le compteur vaut plusieurs milliers. Pourquoi `rate` affiche-t-il environ 46 ?
4. Que découvre un inconnu à l'étape 4 ? Que ne peut-il pas faire ?
5. Prometheus s'arrête. Quelle alerte reçoit-on ?

*Réponses :* 1. La panne commence à 10 s et la règle exige 10 s de durée : à 15 s, l'alerte est « en attente ». 2. 1/16 = 6,25 % ; la requête donne 6,2 %. 3. `rate` donne une vitesse, en requêtes par seconde, pas un total. 4. La liste des cibles et toute la configuration (réponses `200`) ; l'API d'administration répond par une erreur, car elle est désactivée d'origine. 5. Aucune : c'est pourquoi un autre système doit surveiller la supervision.

## Fiches liées
- [[Guide_Grafana]]
- [[Guide_Zabbix]]
- [[Guide_Centreon]]
- [[Guide_Docker]]
- [[Journalisation_et_centralisation]]

## Sources
- [S1] *Prometheus - Overview*, Projet Prometheus, version documentation en ligne, 2026-12-27 — https://prometheus.io/docs/introduction/overview/
- [S2] *Prometheus - Configuration*, Projet Prometheus, version 3.17, 2026-12-27 — https://prometheus.io/docs/prometheus/latest/configuration/configuration/
- [S3] *Prometheus - Querying basics*, Projet Prometheus, version 3.17, 2026-12-27 — https://prometheus.io/docs/prometheus/latest/querying/basics/
- [S4] *Prometheus - Query functions*, Projet Prometheus, version 3.17, 2026-12-27 — https://prometheus.io/docs/prometheus/latest/querying/functions/
- [S5] *Prometheus - Alerting rules*, Projet Prometheus, version 3.17, 2026-12-27 — https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
- [S6] *Prometheus - Security model*, Projet Prometheus, version documentation en ligne, 2026-12-27 — https://prometheus.io/docs/operating/security/
- [S7] *Prometheus - Storage*, Projet Prometheus, version 3.17, 2026-12-27 — https://prometheus.io/docs/prometheus/latest/storage/
- [S8] *Prometheus - HTTPS and authentication*, Projet Prometheus, version 3.17, 2026-12-27 — https://prometheus.io/docs/prometheus/latest/configuration/https/
- [S9] *Prometheus - Release cycle*, Projet Prometheus, version documentation en ligne, 2026-12-27 — https://prometheus.io/docs/introduction/release-cycle/
- [S10] *Prometheus - Alertmanager*, Projet Prometheus, version documentation en ligne, 2026-12-27 — https://prometheus.io/docs/alerting/latest/alertmanager/
- [S11] *Prometheus - Metric and label naming*, Projet Prometheus, version documentation en ligne, 2026-12-27 — https://prometheus.io/docs/practices/naming/
