---
id: SAV-13-017
titre: "Zabbix - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Supervision
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Trigger expression"
    organisme: Zabbix
    version: "8.0"
    date: 2026-12-26
    url: https://www.zabbix.com/documentation/current/en/manual/config/triggers/expression
  - titre: "Zabbix agent items"
    organisme: Zabbix
    version: "8.0"
    date: 2026-12-26
    url: https://www.zabbix.com/documentation/current/en/manual/config/items/itemtypes/zabbix_agent
  - titre: "Best practices for secure setup"
    organisme: Zabbix
    version: "8.0"
    date: 2026-12-26
    url: https://www.zabbix.com/documentation/current/en/manual/best_practices/security
  - titre: "Zabbix get"
    organisme: Zabbix
    version: "8.0"
    date: 2026-12-26
    url: https://www.zabbix.com/documentation/current/en/manual/concepts/get
  - titre: "Requirements"
    organisme: Zabbix
    version: "8.0"
    date: 2026-12-26
    url: https://www.zabbix.com/documentation/current/en/manual/installation/requirements
  - titre: "Zabbix Release Notes"
    organisme: Zabbix
    version: "8.0.1"
    date: 2026-12-26
    url: https://www.zabbix.com/release_notes
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Zabbix : guide et aide-mémoire

## L'essentiel en 3 lignes
- Zabbix relève des **mesures** (éléments), les compare à des **conditions** (déclencheurs) et prévient (actions).
- Une bonne alerte dit **quoi faire** ; une alerte que personne ne traite doit disparaître.
- Le serveur de supervision atteint toutes les machines : il se protège comme un serveur d'administration.

## Fonctionnement
### Le vocabulaire
| Terme | Sens | Exemple |
|---|---|---|
| Hôte | Machine surveillée | `srv-web1` |
| Élément (*item*) | Une mesure, par une **clé** | `vfs.fs.size[/,pused]` |
| Déclencheur (*trigger*) | Condition sur des mesures | Disque au-dessus de 90 % |
| Problème | Déclencheur actif | « Disque presque plein » |
| Action | Que faire | Courriel, ticket, script |
| Modèle (*template*) | Ensemble réutilisable | « Linux par l'agent » |
| Découverte (LLD) | Création automatique d'éléments | Un par disque |

### Architecture et ports
```text
Agent (10050) <── interroge ── Serveur (10051) ──> Base de données
Agent actif ───── envoie ────────^        Interface Web ──> Base et serveur
Sites distants ──> Proxy ────────^
```
| Mode | Qui ouvre la connexion | Quand le choisir |
|---|---|---|
| Passif | Le serveur, vers l'agent (10050) | Réseau interne |
| **Actif** | L'agent, vers le serveur (10051) | Postes nomades, DMZ : **aucun port ouvert sur la machine** |
| Proxy | Le proxy, vers le serveur | Site distant, lien instable |

Version actuelle : **8.0.1** [S6], celle de l'exercice.

### Mise en route
1. Installer le serveur, la base et l'interface selon les prérequis [S5].
2. **Changer le mot de passe `Admin`** avant toute autre chose.
3. Installer l'agent ; régler `Server`, `ServerActive`, `Hostname`.
4. Créer l'hôte, lui lier un modèle.
5. Tester la chaîne complète : provoquer une panne et vérifier que l'alerte **arrive à quelqu'un**.

## Aide-mémoire
### Clés d'éléments
| Clé [S2] | Mesure |
|---|---|
| `agent.ping` | L'agent répond |
| `system.uptime` | Secondes depuis le démarrage |
| `system.cpu.load[all,avg1]` | Charge sur une minute |
| `vm.memory.size[pavailable]` | Mémoire disponible, en % |
| `vfs.fs.size[/,pused]` | Disque utilisé, en % |
| `vfs.fs.inode[/,pfree]` | Inodes libres, en % |
| `net.if.in[eth0]` | Octets reçus |
| `net.tcp.port[srv,443]` | 1 si le port répond, vu de l'agent |
| `net.tcp.service[ssh]` | 1 si le service répond |
| `proc.num[nginx]` | Nombre de processus |
| `web.page.perf[http://intranet.test]` | Temps de chargement |
| `vfs.file.contents[/etc/version]` | Contenu d'un fichier court |
| `log[/var/log/app.log,"ERREUR"]` | Lignes d'un journal (agent actif) |

**Tester une clé** depuis le serveur [S4] :
```bash
zabbix_get -s 10.10.0.2 -k 'vfs.fs.size[/,pused]'
```

### Déclencheurs
Forme : `fonction(/hôte/clé,période) comparaison valeur` [S1].

| Besoin | Expression |
|---|---|
| Disque plein depuis 5 minutes | `min(/srv-lab/vfs.fs.size[/,pused],5m)>90` |
| Service arrêté, trois mesures de suite | `max(/srv-lab/net.tcp.port[wzb-web,8080],#3)=0` |
| Machine muette | `nodata(/srv-lab/system.cpu.load[all,avg1],3m)=1` |
| Deux fois plus qu'hier à la même heure | `avg(/srv-lab/system.cpu.load[all,avg1],1h)>2*avg(/srv-lab/system.cpu.load[all,avg1],1h:now-1d)` |

**Pourquoi `min(…,5m)>90` et non `last()>90` ?** `last()` réagit à la moindre pointe. `min` sur cinq minutes exige que **toutes** les mesures dépassent : fini les alertes qui clignotent. De même, `max(…,#3)=0` veut dire « aucune des trois dernières n'a réussi ».

**Hystérésis :** alerter à 90 %, ne refermer qu'à 80 %. Régler l'expression de rétablissement : `max(/srv-lab/vfs.fs.size[/,pused],5m)<80`.

### Suffixes et variables
| Écriture | Sens |
|---|---|
| `5m`, `1h`, `1d`, `1w` | Durées |
| `K`, `M`, `G` | Multiples |
| `#3` | Les trois dernières valeurs |
| `{$SEUIL.DISQUE}` | Macro : un seuil réglable par hôte, **sans copier le déclencheur** |
| `{HOST.NAME}`, `{ITEM.LASTVALUE}` | À mettre dans le texte de l'alerte |

### Gravité
| Niveau | Usage conseillé (avis) |
|---|---|
| Information, Avertissement | Tableau de bord seulement |
| Moyen | Ticket, traité dans la journée |
| Haut | Message immédiat aux heures ouvrées |
| Désastre | Astreinte, jour et nuit |

### Écrire une alerte utile
> **srv-web1 : disque / à 93 % depuis 5 min.** Purger `/var/log/appli`, procédure n° 12. Sans action, arrêt du site dans environ 4 h.

Machine, fait, durée, action, conséquence. Et une **dépendance** entre déclencheurs : si le routeur tombe, ne pas alerter pour les 40 machines derrière.

### L'API
```bash
curl -s -H 'Content-Type: application/json-rpc' -H "Authorization: Bearer $JETON" \
  -d '{"jsonrpc":"2.0","method":"problem.get","params":{"recent":false},"id":1}' https://zabbix.test/api_jsonrpc.php | jq '.result[].name'
```
Utiliser un **jeton** d'API d'un compte en lecture seule, à durée limitée.

### Dépannage
| Symptôme | Cause fréquente | Vérifier |
|---|---|---|
| `Unsupported item key` | Clé fausse, ou interdite comme `system.run` | `zabbix_get`, réglage `AllowKey` |
| `Received empty response` | Adresse du serveur absente de `Server=` | `zabbix_agent2.conf` |
| Agent actif sans données | `Hostname` différent du nom de l'hôte | Majuscules comprises |
| File d'attente qui grossit | Serveur trop petit, base lente | *Administration › File d'attente* |
| Base énorme | Historique trop long | Historique court, tendances longues |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Compte `Admin` par défaut | Vue sur tout le parc, scripts lancés à distance | Mot de passe changé, second facteur |
| `system.run` autorisé | Exécution de commandes sur chaque machine | Le laisser interdit, comme par défaut dans l'exercice |
| Échanges en clair | Interception, faux agent | TLS par clé partagée ou certificat [S3] |
| Interface exposée à Internet | Attaque directe | Réseau d'administration |
| Trop d'alertes | Une vraie panne noyée | Revue mensuelle des dix plus fréquentes |
| Supervision en panne | Silence pris pour du calme | Surveiller Zabbix depuis l'extérieur |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mot de passe `Admin` changé, comptes nominatifs, droits minimaux | Essentiel | Recommandation | [S3] |
| Chiffrement entre serveur, proxys et agents | Renforcé | Recommandation | [S3] |
| Agent sans root, `system.run` interdit | Essentiel | Recommandation | [S3] |
| Alerte de bout en bout testée chaque trimestre | Renforcé | Avis | — |
| Supervision du superviseur | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** clés principales, déclencheurs et API essayés en 8.0.1 ; notifications, proxy, chiffrement et découverte automatique décrits sans essai.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine de test équipée de Docker (2 Go). Le réseau `--internal` n'a pas de sortie. Le mot de passe par défaut n'est gardé que parce que rien n'est joignable.

Avec Internet, télécharger les quatre images citées ci-dessous et `python:3-alpine`.

**`api.py`**
```python
# crée un hôte, des éléments et des déclencheurs par l'API de Zabbix, puis lit les valeurs et les problèmes
import json, time, urllib.request
URL = "http://wzb-web:8080/api_jsonrpc.php"; jeton = None
def api(methode, **p):
    h = {"Content-Type": "application/json-rpc"}
    if jeton: h["Authorization"] = "Bearer " + jeton
    r = json.load(urllib.request.urlopen(urllib.request.Request(URL, json.dumps({"jsonrpc": "2.0", "method": methode, "params": p, "id": 1}).encode(), h)))
    if "error" in r: raise SystemExit(f"{methode} : {r['error']['data']}")
    return r["result"]
print("version", api("apiinfo.version")); jeton = api("user.login", username="Admin", password="zabbix")
g = api("hostgroup.create", name="Laboratoire")["groupids"][0]
h = api("host.create", host="srv-lab", groups=[{"groupid": g}], interfaces=[{"type": 1, "main": 1, "useip": 0, "ip": "", "dns": "wzb-agt", "port": "10050"}])["hostids"][0]
i = api("hostinterface.get", hostids=h)[0]["interfaceid"]
for nom, cle, typ, u in [("Disque utilisé", "vfs.fs.size[/,pused]", 0, "%"), ("Charge", "system.cpu.load[all,avg1]", 0, ""), ("Port web", "net.tcp.port[wzb-web,8080]", 3, ""), ("Port fermé", "net.tcp.port[wzb-web,9999]", 3, "")]:
    api("item.create", hostid=h, interfaceid=i, name=nom, key_=cle, type=0, value_type=typ, units=u, delay="5s")
for nom, exp, prio in [("Disque presque plein", "min(/srv-lab/vfs.fs.size[/,pused],5m)>90", 4), ("Service arrêté", "max(/srv-lab/net.tcp.port[wzb-web,9999],#3)=0", 4), ("Service web arrêté", "max(/srv-lab/net.tcp.port[wzb-web,8080],#3)=0", 4),
        ("Plus de données", "nodata(/srv-lab/system.cpu.load[all,avg1],3m)=1", 3), ("Charge double d'hier", "avg(/srv-lab/system.cpu.load[all,avg1],1h)>2*avg(/srv-lab/system.cpu.load[all,avg1],1h:now-1d)", 2)]:
    api("trigger.create", description=nom, expression=exp, priority=prio)
print("5 déclencheurs acceptés"); fin = time.time() + 85
while time.time() < fin and not api("problem.get", hostids=h): time.sleep(3)
for e in api("item.get", hostids=h, output=["name", "lastvalue", "units"]): print(f"{e['name']:16} {e['lastvalue'][:6]} {e['units']}")
print("problèmes :", [p["name"] for p in api("problem.get", hostids=h)])
```
```bash
docker network create --internal zbx; R="--network zbx"; B="-e POSTGRES_USER=zabbix -e POSTGRES_PASSWORD=lab-seulement -e POSTGRES_DB=zabbix"
docker run -d --name wzb-db  $R $B postgres:17-alpine
docker run -d --name wzb-srv $R $B -e DB_SERVER_HOST=wzb-db zabbix/zabbix-server-pgsql:alpine-8.0-latest
docker run -d --name wzb-web $R $B -e DB_SERVER_HOST=wzb-db -e ZBX_SERVER_HOST=wzb-srv zabbix/zabbix-web-nginx-pgsql:alpine-8.0-latest
docker run -d --name wzb-agt $R -e ZBX_HOSTNAME=srv-lab -e ZBX_SERVER_HOST=wzb-srv zabbix/zabbix-agent2:alpine-8.0-latest
sleep 60; docker exec wzb-srv zabbix_get -s wzb-agt -k 'vfs.fs.size[/,pused]'; docker exec wzb-srv zabbix_get -s wzb-agt -k 'system.run[id]'
docker run --rm $R -v "$PWD:/w:ro" python:3-alpine python /w/api.py
docker rm -f wzb-db wzb-srv wzb-web wzb-agt; docker network rm zbx
```
**Résultat obtenu lors de l'essai**
```text
12.658145
ZBX_NOTSUPPORTED: Unsupported item key.
version 8.0.1
5 déclencheurs acceptés
Disque utilisé   12.678 %
Charge           0.7270
Port web         1
Port fermé       0
problèmes : ['Service arrêté']
```
**Questions**
1. Pourquoi l'alerte « Service arrêté » n'arrive-t-elle pas à la première mesure ?
2. Que prouve la réponse à `system.run[id]` ?
3. Pourquoi « Charge double d'hier » ne s'active-t-elle pas aujourd'hui ?

*Réponses :* 1. `#3` demande trois mesures à 0, soit environ 15 secondes. 2. L'agent refuse d'exécuter des commandes. 3. Il n'existe pas encore de mesure d'hier.

## Fiches liées
- [[SIEM_et_cas_d_usage]]
- [[Journalisation_et_centralisation]]
- [[Guide_commandes_reseau]]
- [[Guide_Docker]]
- [[Guide_Prometheus]]
- [[Guide_Centreon]]
- [[Guide_Grafana]]

## Sources
- [S1] *Trigger expression*, Zabbix, version 8.0, 2026-12-26 — https://www.zabbix.com/documentation/current/en/manual/config/triggers/expression
- [S2] *Zabbix agent items*, Zabbix, version 8.0, 2026-12-26 — https://www.zabbix.com/documentation/current/en/manual/config/items/itemtypes/zabbix_agent
- [S3] *Best practices for secure setup*, Zabbix, version 8.0, 2026-12-26 — https://www.zabbix.com/documentation/current/en/manual/best_practices/security
- [S4] *Zabbix get*, Zabbix, version 8.0, 2026-12-26 — https://www.zabbix.com/documentation/current/en/manual/concepts/get
- [S5] *Requirements*, Zabbix, version 8.0, 2026-12-26 — https://www.zabbix.com/documentation/current/en/manual/installation/requirements
- [S6] *Zabbix Release Notes*, Zabbix, version 8.0.1, 2026-12-26 — https://www.zabbix.com/release_notes
