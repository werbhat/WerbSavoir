---
id: SAV-13-045
titre: "Grafana - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Supervision
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Grafana - Configure security"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/
  - titre: "Grafana - Configure security hardening"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-security-hardening/
  - titre: "Grafana - Configure Grafana"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/
  - titre: "Grafana - Provision Grafana"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/administration/provisioning/
  - titre: "Grafana - Roles and permissions"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/
  - titre: "Grafana - Service accounts"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/administration/service-accounts/
  - titre: "Grafana - Variables"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/
  - titre: "Grafana - Grafana Alerting"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/alerting/
  - titre: "Grafana - Strategies for upgrading"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/upgrade-guide/when-to-upgrade/
  - titre: "Grafana - Grafana CLI"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/administration/cli/
  - titre: "Grafana - Configure a Grafana Docker image"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/setup-grafana/configure-docker/
  - titre: "Grafana - Prometheus template variables"
    organisme: Grafana Labs
    version: "13.4"
    date: 2026-12-27
    url: https://grafana.com/docs/grafana/latest/datasources/prometheus/template-variables/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Grafana : guide et aide-mémoire

## L'essentiel en 3 lignes
- Grafana **affiche** des données qui restent ailleurs : Prometheus, Zabbix, Elasticsearch, bases SQL… Il ne collecte rien lui-même.
- Un tableau se compose de panneaux ; chaque panneau pose une requête à une **source de données**.
- Un compte en lecture seule peut envoyer **n'importe quelle requête** à la source, pas seulement celles du tableau [S1].

## Fonctionnement
### Le trajet d'une requête
```text
navigateur ──(compte Grafana)──> Grafana :3000 ──(compte de la source)──> Prometheus, SQL, Elasticsearch…
```
La source ne voit **que le compte de Grafana**. C'est donc ce compte, et non celui de la personne, qui fixe ce qui est lisible.

| Mot | Sens |
|---|---|
| **Organisation** | Espace séparé : ses tableaux, ses sources, ses membres |
| **Source de données** | Une adresse, un type, un compte |
| **Tableau de bord** (*dashboard*) | Des panneaux, une période, des variables |
| **Dossier** | Regroupe des tableaux ; porte les droits |
| **Compte de service** | Compte pour un programme, avec des jetons |
| ***Provisioning*** | Configuration lue dans des fichiers au démarrage |

### Les rôles [S5]
| Rôle | Peut | Ne peut pas |
|---|---|---|
| **Viewer** | Voir les tableaux, interroger les sources | Modifier |
| **Editor** | Créer et modifier des tableaux et des alertes | Gérer les sources et les membres |
| **Admin** (d'une organisation) | Tout dans l'organisation | Gérer le serveur |
| **Administrateur du serveur** | Comptes, organisations, réglages | — |

Les droits **par source de données** n'existent que dans les éditions Enterprise et Cloud [S1].

### Version
La **13.4.1** (22/12/2026) est la dernière relevée et celle des essais. Grafana Labs publie des versions mineures fréquentes [S9] : suivre les annonces de sécurité et tester la mise à jour sur une copie.

## Aide-mémoire
### Fichiers et réglages [S3]
| Élément | Emplacement (paquet Linux) |
|---|---|
| Configuration | `/etc/grafana/grafana.ini` |
| Fichiers de *provisioning* | `/etc/grafana/provisioning/` |
| Base interne (SQLite d'origine) | `/var/lib/grafana/grafana.db` |
| Journaux | `/var/log/grafana/` |

Tout réglage s'écrit aussi en variable d'environnement : `GF_<SECTION>_<CLÉ>`. Avec l'image Docker, le suffixe `__FILE` fait lire la valeur **dans un fichier** [S11] ; dans `grafana.ini`, écrire `$__file{/chemin}` [S3].
```text
[security]
admin_password = …        →   GF_SECURITY_ADMIN_PASSWORD   ou   GF_SECURITY_ADMIN_PASSWORD__FILE=/run/secrets/mdp
```

### Réglages de sécurité
```ini
# grafana.ini
[server]
domain   = grafana.example.org
root_url = https://grafana.example.org/

[security]
admin_password      = <long et unique>     ; lu au tout premier démarrage seulement
secret_key          = <long et unique>     ; chiffre les secrets des sources
cookie_secure       = true                 ; si HTTPS
cookie_samesite     = strict               ; lax avec OAuth ou SAML

[auth]
login_cookie_name   = __Host-grafana_session

[auth.anonymous]
enabled = false

[users]
allow_sign_up = false
```
Les trois réglages de cookies exigent **HTTPS** [S2].

### Commandes [S10]
| Commande | Effet |
|---|---|
| `grafana cli admin reset-admin-password <nouveau>` | Mot de passe d'administration perdu |
| `grafana cli plugins ls` | Extensions installées |
| `curl -s http://localhost:3000/api/health` | État et version |
| `journalctl -u grafana-server` | Journaux |

### Variables utiles dans une requête Prometheus
| Variable | Sens |
|---|---|
| `$__rate_interval` | Fenêtre adaptée au zoom et à l'intervalle de collecte ; à mettre dans `rate()` [S12] |
| `$__interval` | Pas de temps du graphique |
| `$__range` | Toute la période affichée |
| `$machine` | Variable créée par soi ; choix multiple : employer `=~` |

### Quel panneau ?
| Besoin | Panneau |
|---|---|
| Évolution dans le temps | *Time series* |
| Un seul chiffre | *Stat*, *Gauge* |
| Comparer des éléments | *Bar gauge*, *Table* |
| Répartition d'une durée | *Heatmap* |
| État dans le temps (marche/arrêt) | *State timeline* |
| Journaux | *Logs* |

### Par l'API
| Requête | Effet |
|---|---|
| `GET /api/search?type=dash-db` | Lister les tableaux |
| `GET /api/dashboards/uid/<uid>` | Exporter un tableau (JSON) |
| `GET /api/datasources` | Lister les sources |
| `POST /api/serviceaccounts` | Créer un compte de service |

## Cas d'usage commentés
### Un bon tableau de bord
1. **Une question par tableau** : « Le site répond-il bien ? »
2. Le plus important en haut à gauche ; l'état avant le détail.
3. Des unités et des bornes sur chaque axe.
4. Des couleurs seulement pour ce qui demande une action.
5. Un lien vers la procédure, dans la description du panneau.

### Des tableaux dans Git
Les fichiers JSON sont rangés dans un dépôt et lus au démarrage [S4]. Avec `allowUiUpdates: false`, l'écran ne peut plus les modifier : le fichier fait foi, chaque changement est relu et daté.

### Limiter ce que voit un groupe
Sans l'édition Enterprise, deux moyens [S1] :
1. une **organisation séparée**, avec sa propre source ;
2. dans cette source, un **compte limité** (vue SQL, utilisateur restreint).

Cacher un panneau ou un tableau ne protège **pas** les données.

### Grafana ou Prometheus pour les alertes ?
| Choix | Quand |
|---|---|
| **Règles Prometheus + Alertmanager** | Tout vient de Prometheus ; les alertes marchent même si Grafana est arrêté |
| **Alertes de Grafana** | Plusieurs types de sources à croiser [S8] |

Choisir **un seul** endroit : deux systèmes d'alerte finissent par se contredire.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| *No data* | Mauvaise période, étiquette ou unité | Bouton *Explore*, puis simplifier la requête |
| `Cannot save provisioned dashboard` | Tableau lu dans un fichier | Modifier le fichier |
| Courbe vide en zoomant | Fenêtre fixe trop courte dans `rate()` | `$__rate_interval` |
| Mot de passe d'administration sans effet | `admin_password` n'est lu qu'au premier démarrage | `grafana cli admin reset-admin-password` |
| Sources en erreur après restauration | `secret_key` différente | Sauvegarder la clé **avec** la base |
| `origin not allowed` | `root_url` ou en-têtes du proxy inverse faux | Corriger `root_url`, transmettre l'en-tête `Host` |
| Erreurs `Failed to install plugin` au démarrage | Serveur sans accès à Internet : Grafana cherche des extensions | Sans gravité (vu lors de l'essai) ; installer les extensions utiles à l'avance |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Requête libre d'un lecteur** | Lecture de toute la source [S1] | Compte de source limité, organisation séparée |
| **Accès anonyme** | Tout visiteur devient lecteur : tableaux, liste des sources, requêtes libres [S1] | Le laisser désactivé |
| **Relais vers le réseau interne** | Grafana interroge des services que l'attaquant ne peut pas joindre | `data_source_proxy_whitelist`, pare-feu en sortie [S1] |
| Compte d'administration livré | Prise de contrôle immédiate | Mot de passe fixé **avant** le premier démarrage |
| Version ancienne | Failles publiées et recherchées automatiquement | Mises à jour, pas d'exposition directe |
| Extension douteuse | Code exécuté sur le serveur | Extensions signées, en petit nombre |
| Jeton sans fin | Accès durable après un départ | Durée limitée, un jeton par usage |
| Tableau public oublié | Fuite de noms de machines, de volumes, d'horaires | Revue périodique |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mot de passe d'administration et `secret_key` changés avant la mise en service | Essentiel | Avis | [S3] |
| HTTPS et `cookie_secure = true` | Essentiel | Recommandation | [S2] |
| Accès anonyme et inscription libre désactivés | Essentiel | Avis | [S1] |
| Compte de source en lecture seule, limité au nécessaire | Essentiel | Recommandation | [S1] |
| Adresses de sources limitées (`data_source_proxy_whitelist`) | Renforcé | Recommandation | [S1] |
| Pare-feu en sortie du serveur Grafana | Renforcé | Recommandation | [S1] |
| `cookie_samesite`, préfixe `__Host-` | Renforcé | Recommandation | [S2] |
| Authentification centralisée avec second facteur | Renforcé | Avis | — |
| Tableaux et sources dans des fichiers suivis par Git | Renforcé | Avis | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur le réseau interne du labo de [[Guide_Prometheus]], qui doit être démarré. Les mots de passe sont inventés pour l'essai.

**`sources.yml`** : la source, écrite dans un fichier. Le mot de passe vient d'une variable.
```yaml
apiVersion: 1
datasources:
  - name: Mesures
    uid: mesures
    type: prometheus
    access: proxy                      # c'est le serveur Grafana qui interroge Prometheus
    url: http://prometheus:9090
    isDefault: true
    editable: false
    basicAuth: true
    basicAuthUser: grafana
    secureJsonData: { basicAuthPassword: $MDP_MESURES }
```
**`tableaux.yml`**
```yaml
apiVersion: 1
providers:
  - name: labo
    folder: Exploitation
    allowUiUpdates: false              # le fichier fait foi, pas l'écran
    options: { path: /labo/tableaux }
```
**`tableaux/services.json`** : un tableau de trois panneaux, avec une variable.
```json
{
  "uid": "services", "title": "Services du labo", "schemaVersion": 39, "refresh": "10s",
  "time": { "from": "now-15m", "to": "now" },
  "templating": { "list": [
    { "name": "machine", "type": "query", "datasource": { "uid": "mesures" }, "includeAll": true, "multi": true,
      "query": "label_values(up{job=\"machines\"}, instance)" } ] },
  "panels": [
    { "id": 1, "type": "stat", "title": "Machines joignables", "datasource": { "uid": "mesures" },
      "gridPos": { "x": 0, "y": 0, "w": 6, "h": 6 },
      "targets": [ { "refId": "A", "expr": "sum(up{job=\"machines\"})" } ] },
    { "id": 2, "type": "timeseries", "title": "Taux d'erreurs", "datasource": { "uid": "mesures" },
      "gridPos": { "x": 6, "y": 0, "w": 18, "h": 6 },
      "fieldConfig": { "defaults": { "unit": "percentunit", "max": 0.2, "min": 0 } },
      "targets": [ { "refId": "A", "expr": "sum(rate(appli_requetes_total{code=\"500\"}[$__rate_interval])) / sum(rate(appli_requetes_total[$__rate_interval]))" } ] },
    { "id": 3, "type": "timeseries", "title": "Charge de $machine", "datasource": { "uid": "mesures" },
      "gridPos": { "x": 0, "y": 6, "w": 24, "h": 8 },
      "targets": [ { "refId": "A", "expr": "node_load1{instance=~\"$machine\"}", "legendFormat": "{{instance}}" } ] }
  ]
}
```
**`demarrer.sh`**
```bash
# demarrer.sh : Grafana, sur le réseau du labo Prometheus déjà démarré
docker run -d --name werbsavoir-grafana --network werbsavoir-mesures --network-alias grafana -v "$PWD:/labo:ro" \
  -v "$PWD/sources.yml:/etc/grafana/provisioning/datasources/labo.yml:ro" -v "$PWD/tableaux.yml:/etc/grafana/provisioning/dashboards/labo.yml:ro" \
  -e GF_SECURITY_ADMIN_PASSWORD=Labo-Essai-2026 -e MDP_MESURES=secret-du-labo \
  -e GF_ANALYTICS_REPORTING_ENABLED=false -e GF_ANALYTICS_CHECK_FOR_UPDATES=false grafana/grafana:13.4.1
```
**`essai.py`** : ce que chacun peut faire.
```python
# essai.py : à lancer dans un conteneur Python du même réseau
import base64, json, time, urllib.request as u
B = "http://grafana:3000"
def api(chemin, corps=None, qui=None, jeton=None, methode=None):
    r = u.Request(B + chemin, method=methode or ("POST" if corps is not None else "GET"), data=json.dumps(corps).encode() if corps is not None else None)
    r.add_header("Content-Type", "application/json")
    if qui: r.add_header("Authorization", "Basic " + base64.b64encode(qui.encode()).decode())
    if jeton: r.add_header("Authorization", "Bearer " + jeton)
    try: x = u.urlopen(r); return x.status, json.loads(x.read() or b"{}")
    except u.HTTPError as e:
        t = e.read().decode()
        try: return e.code, json.loads(t).get("message", t)
        except ValueError: return e.code, t[:80]
for _ in range(40):                      # le premier démarrage prend une vingtaine de secondes
    try: api("/api/health"); break
    except OSError: time.sleep(1)
ADMIN, LECTEUR = "admin:Labo-Essai-2026", "lecteur:Lecture-Labo-1"
print("== 1. ce que les fichiers ont créé"); print("version", api("/api/health")[1]["version"])
s = api("/api/datasources/uid/mesures", qui=ADMIN)[1]
print("source", s["name"], s["url"], "| secrets :", s["secureJsonFields"])
for d in api("/api/search?type=dash-db", qui=ADMIN)[1]: print("tableau", d["folderTitle"], "/", d["title"])
print("== 2. sans compte, puis avec admin/admin"); print(api("/api/search")); print(api("/api/search", qui="admin:admin"))
print("== 3. un compte en lecture seule")
print(api("/api/admin/users", {"name": "Lecteur", "login": "lecteur", "password": "Lecture-Labo-1"}, ADMIN)[0], api("/api/user/orgs", qui=LECTEUR)[1])
t = api("/api/dashboards/uid/services", qui=ADMIN)[1]["dashboard"]
print("modifier le tableau, lecteur :", api("/api/dashboards/db", {"dashboard": t, "overwrite": True}, LECTEUR))
print("modifier le tableau, admin   :", api("/api/dashboards/db", {"dashboard": t, "overwrite": True}, ADMIN))
print("== 4. le lecteur sort du tableau")
c, r = api("/api/ds/query", {"from": "now-5m", "to": "now", "queries": [{"refId": "A", "datasource": {"uid": "mesures"}, "expr": "node_uname_info", "instant": True}]}, LECTEUR)
print("requête libre :", c, [f["schema"]["fields"][1]["labels"]["release"] for f in r["results"]["A"]["frames"]][:1])
c, r = api("/api/datasources/proxy/uid/mesures/api/v1/status/config", qui=LECTEUR); print("configuration de Prometheus :", c, str(r)[:90])
print("== 5. un jeton pour un script")
c, sa = api("/api/serviceaccounts", {"name": "sauvegarde", "role": "Viewer"}, ADMIN)
c, k = api(f"/api/serviceaccounts/{sa['id']}/tokens", {"name": "nuit", "secondsToLive": 3600}, ADMIN); print("jeton", k["key"][:9] + "…")
c, e = api("/api/dashboards/uid/services", jeton=k["key"]); print("export du tableau :", c, len(e["dashboard"]["panels"]), "panneaux")
print("créer un compte avec ce jeton :", api("/api/admin/users", {"login": "x", "password": "xxxxxxxx"}, jeton=k["key"])[0])
api(f"/api/serviceaccounts/{sa['id']}/tokens/{k['id']}", qui=ADMIN, methode="DELETE"); print("après suppression :", api("/api/dashboards/uid/services", jeton=k["key"])[0])
```
```bash
bash demarrer.sh
docker run --rm --network werbsavoir-mesures -v "$PWD:/labo:ro" python:3-slim python3 /labo/essai.py
```
**Résultat obtenu lors de l'essai** (Grafana 13.4.1)
```text
== 1. ce que les fichiers ont créé
version 13.4.1
source Mesures http://prometheus:9090 | secrets : {'basicAuthPassword': True}
tableau Exploitation / Services du labo
== 2. sans compte, puis avec admin/admin
(401, 'Unauthorized')
(401, 'Invalid username or password')
== 3. un compte en lecture seule
200 [{'orgId': 1, 'name': 'Main Org.', 'role': 'Viewer'}]
modifier le tableau, lecteur : (403, "You'll need additional permissions to perform this action. Permissions needed: any of dashboards:create, dashboards:write")
modifier le tableau, admin   : (400, 'Cannot save provisioned dashboard')
== 4. le lecteur sort du tableau
requête libre : 200 ['6.18.58.1-microsoft-standard-WSL2']
configuration de Prometheus : 200 {'status': 'success', 'data': {'yaml': 'global:\n  scrape_interval: 5s\n  scrape_timeout: 
== 5. un jeton pour un script
jeton glsa_Qviq…
export du tableau : 200 3 panneaux
créer un compte avec ce jeton : 403
après suppression : 401
```
Pour **voir** le tableau, publier le port sur la seule machine locale (`-p 127.0.0.1:3000:3000`) et retirer `--internal` à la création du réseau.

Nettoyage : `docker rm -fv werbsavoir-grafana`

**Questions**
1. L'administrateur lui-même ne peut pas enregistrer le tableau. Pourquoi, et est-ce un défaut ?
2. Le tableau ne montre que des taux et des charges. Comment le lecteur obtient-il la version du noyau ?
3. Que permet de lire le relais `/api/datasources/proxy/…` ? Pourquoi est-ce grave ?
4. L'API montre-t-elle le mot de passe de la source ?
5. Pourquoi créer un compte de service plutôt que de donner un compte à un script ?

*Réponses :* 1. `allowUiUpdates: false` : le fichier fait foi. C'est voulu, tout changement passe par Git. 2. Il envoie sa propre requête (`node_uname_info`) avec son compte de lecteur : le tableau ne limite rien. 3. La configuration entière de Prometheus : le lecteur atteint, à travers Grafana, un service qu'il ne peut pas joindre lui-même. 4. Non : seulement `True`, « un secret est enregistré ». 5. Droits limités, durée limitée, suppression sans toucher aux personnes : après suppression, le jeton répond 401.

## Fiches liées
- [[Guide_Prometheus]]
- [[Guide_Zabbix]]
- [[Guide_Elastic_et_Kibana]]
- [[Guide_Git]]
- [[Guide_Docker]]

## Sources
- [S1] *Grafana - Configure security*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/
- [S2] *Grafana - Configure security hardening*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-security-hardening/
- [S3] *Grafana - Configure Grafana*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/
- [S4] *Grafana - Provision Grafana*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/administration/provisioning/
- [S5] *Grafana - Roles and permissions*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/
- [S6] *Grafana - Service accounts*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/administration/service-accounts/
- [S7] *Grafana - Variables*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/
- [S8] *Grafana - Grafana Alerting*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/alerting/
- [S9] *Grafana - Strategies for upgrading*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/upgrade-guide/when-to-upgrade/
- [S10] *Grafana - Grafana CLI*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/administration/cli/
- [S11] *Grafana - Configure a Grafana Docker image*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/setup-grafana/configure-docker/
- [S12] *Grafana - Prometheus template variables*, Grafana Labs, version 13.4, 2026-12-27 — https://grafana.com/docs/grafana/latest/datasources/prometheus/template-variables/
