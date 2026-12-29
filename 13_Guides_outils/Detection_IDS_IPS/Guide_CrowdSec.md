---
id: SAV-13-036
titre: "CrowdSec - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Detection_IDS_IPS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "CrowdSec - Concepts"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/concepts
  - titre: "CrowdSec - Central API"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/central_api/intro
  - titre: "CrowdSec - Profiles"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/local_api/profiles/intro
  - titre: "CrowdSec - Scenarios, file format"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/log_processor/scenarios/format
  - titre: "CrowdSec - Parser whitelists"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/log_processor/whitelist/intro
  - titre: "CrowdSec - AllowLists"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/local_api/centralized_allowlists
  - titre: "CrowdSec - cscli simulation"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/cscli/cscli_simulation
  - titre: "CrowdSec - cscli explain"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/cscli/cscli_explain
  - titre: "CrowdSec - Network Management"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/configuration/network_management
  - titre: "CrowdSec - Firewall Remediation Component"
    organisme: CrowdSec
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.crowdsec.net/u/bouncers/firewall
  - titre: "CrowdSec - Linux installation"
    organisme: CrowdSec
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.crowdsec.net/u/getting_started/installation/linux
  - titre: "CrowdSec - cscli hub upgrade"
    organisme: CrowdSec
    version: "1.8"
    date: 2026-12-27
    url: https://docs.crowdsec.net/docs/cscli/cscli_hub_upgrade
---
<!-- WerbSavoir – Développé par @WerbHat -->
# CrowdSec : guide et aide-mémoire

## L'essentiel en 3 lignes
- CrowdSec lit les journaux, reconnaît des comportements d'attaque et tient une **liste de décisions** ; un composant séparé, le *bouncer*, les applique.
- **Le moteur seul ne bloque rien** [S11] : sans bouncer, on détecte, c'est tout.
- Par défaut, il **envoie à l'éditeur** les adresses attaquantes et reçoit en échange une liste commune [S2] : à décider, pas à subir.

## Fonctionnement
### Les pièces
```text
journaux ─> moteur d'analyse ──alerte──> API locale ──décisions──> composants de blocage
             (parsers, scénarios)         (LAPI, base)              (pare-feu, Nginx, proxy…)
                                             │  ▲
                                   signaux   ▼  │  liste commune
                                          API centrale (éditeur, Internet)
```

| Pièce | Rôle [S1] |
|---|---|
| **Log Processor** | Lit, découpe et compare aux scénarios |
| **LAPI** (*Local API*) | Reçoit les alertes, décide selon des profils, sert les décisions |
| **Remediation Component** (*bouncer*) | Interroge la LAPI et bloque |
| **CAPI** (*Central API*) | Échange avec la communauté |
| `cscli` | La commande d'administration |
| **Hub** | Catalogue de parsers, scénarios et collections |

### CrowdSec ou Fail2ban ?
| | [[Guide_Fail2ban]] | CrowdSec |
|---|---|---|
| Installation | Un paquet, un fichier | Moteur + bouncer + hub |
| Détection et blocage | Ensemble, sur la même machine | Séparés : un serveur détecte, tous bloquent |
| Attaque répartie | Aveugle | Liste commune d'adresses |
| Dépendance à l'extérieur | Aucune | Facultative, mais active d'origine |
| Pour | Un serveur isolé, un service | Plusieurs serveurs, des sites web exposés |

Ne pas faire bloquer les deux par la même machine sans raison : on ne sait plus qui a bloqué.

### Du journal à la décision
| Étape | Travail |
|---|---|
| `s00-raw` | Reconnaître l'enveloppe : syslog, conteneur… |
| `s01-parse` | Extraire les champs : adresse, compte, code |
| `s02-enrich` | Ajouter pays et opérateur, **écarter les adresses de confiance** |
| Scénario | Compter dans des « seaux » |
| Profil | Alerte → décision : quoi, combien de temps |

Le **seau percé** (*leaky bucket*) : chaque événement le remplit d'une unité, il se vide à vitesse fixe, et il **déborde** au-delà de sa capacité. Pour `ssh-bf`, livré avec le moteur :
```yaml
type: leaky
name: crowdsecurity/ssh-bf
filter: "evt.Meta.log_type == 'ssh_failed-auth'"
groupby: evt.Meta.source_ip     # un seau par adresse
capacity: 5                     # déborde au 6e échec…
leakspeed: "10s"                # …sauf si l'on attend 10 s entre deux essais
blackhole: 1m                   # silence pendant une minute après l'alerte
```

| Autre type [S4] | Déborde quand |
|---|---|
| `trigger` | Au premier événement |
| `counter` | À la fin d'une durée, avec le compte |
| `conditional` | Une condition devient vraie : cinq échecs **puis** une réussite |
| `bayesian` | La probabilité cumulée dépasse un seuil |

### Le profil d'origine
```yaml
# /etc/crowdsec/profiles.yaml
name: default_ip_remediation
filters:
 - Alert.Remediation == true && Alert.GetScope() == "Ip"
decisions:
 - type: ban
   duration: 4h
on_success: break
```
Pour personnaliser, écrire dans `profiles.yaml.local` plutôt que dans le fichier livré [S3].

### Ce qui sort vers l'éditeur
Pour chaque alerte, sauf refus [S2] : nom, empreinte et version du scénario ; date ; identifiant de la machine ; **adresse attaquante**. S'y ajoutent la liste des scénarios actifs, les versions du moteur et des composants.

Une adresse IP peut être une donnée personnelle : consigner ce choix avec le délégué à la protection des données. Pour **ne rien échanger**, retirer la section `online_client` de `config.yaml` : c'est le réglage de l'exercice. On perd alors la liste commune.

## Aide-mémoire
### Installer
```bash
curl -s https://install.crowdsec.net -o depot.sh && less depot.sh && sudo sh depot.sh   # lire avant d'exécuter
sudo apt install crowdsec
sudo apt install crowdsec-firewall-bouncer-nftables       # le composant qui bloque
sudo cscli bouncers list                                  # doit y figurer
```
La documentation propose `curl … | sudo sh` [S11] ; télécharger puis lire le script évite d'exécuter l'inconnu.

### Commandes
| Commande | Effet |
|---|---|
| `cscli metrics` | Lignes lues, comprises, versées dans les seaux |
| `cscli alerts list` | Alertes ; `alerts inspect <id>` : détail |
| `cscli decisions list -a` | Décisions en cours, doublons compris avec `-a` |
| `cscli decisions add --ip 192.0.2.7 --duration 24h --reason "…"` | Bloquer |
| `cscli decisions delete --ip 192.0.2.7` | Débloquer |
| `cscli allowlists create bureau -d "…"` puis `add bureau 192.0.2.0/28` | Ne jamais bloquer [S6] |
| `cscli explain --type syslog --log "…"` | **Suivre une ligne** étape par étape [S8] |
| `cscli explain --type nginx --file access.log --failures` | Seulement les lignes incomprises |
| `cscli simulation enable <scénario>` | Détecter sans bloquer [S7] |
| `cscli collections install crowdsecurity/nginx` | Ajouter une collection |
| `cscli hub update && cscli hub upgrade` | Mettre à jour parsers et scénarios [S12] |
| `cscli bouncers add <nom>` | Créer une clé pour un composant |
| `cscli console disable custom` | Ne pas envoyer les alertes de ses propres scénarios [S2] |

Après un changement : `systemctl reload crowdsec`.

### Déclarer un journal
```yaml
# /etc/crowdsec/acquis.d/nginx.yaml
filenames:
  - /var/log/nginx/access.log
  - /var/log/nginx/error.log
labels:
  type: nginx          # choisit le parser : une erreur ici, et rien n'est compris
---
source: journalctl
journalctl_filter: [ "_SYSTEMD_UNIT=ssh.service" ]
labels:
  type: syslog
```

### Ports [S9]
| Port | Usage | Exposer ? |
|---|---|---|
| 8080/tcp | LAPI | Seulement aux moteurs et bouncers |
| 6060/tcp | Mesures Prometheus | Réseau de supervision |
| 6092/tcp | Mise au point (`pprof`), depuis la 1.8.3 | Jamais |
| 443/tcp sortant | `api.`, `blocklists.api.`, `papi.api.`, `cdn-hub.`, `version.`, `hub-data.crowdsec.net` | Selon le besoin |

### Trois façons d'épargner une adresse
| Moyen | Agit | Pour |
|---|---|---|
| *Whitelist* dans `s02-enrich` [S5] | Avant le scénario : l'événement est oublié | Un critère du journal : adresse, page, client |
| *AllowList* de la LAPI [S6] | Sur les décisions **et** les listes reçues | Partenaires, bureaux ; expiration possible (`-e 7d`) |
| Profil | À la décision | Une autre durée, ou une simple notification |

**D'origine, les adresses privées sont écartées** (10/8, 172.16/12, 192.168/16, 127/8) : une attaque **venue du réseau interne** ne donne aucune alerte. Sur un serveur interne, retirer le parser `crowdsecurity/whitelists` et n'épargner que les adresses utiles.

## Cas d'usage commentés
### Mise en service sans risque
1. Installer le moteur **sans** bouncer.
2. `cscli metrics` : la colonne *Lines unparsed* doit rester faible.
3. Créer l'*AllowList* : administration, supervision, partenaires, sortie du site.
4. Lire les alertes une à deux semaines ; mettre en simulation ce qui se trompe.
5. Installer le bouncer.

### Un serveur décide, tous bloquent
La LAPI tourne sur une machine ; les autres n'ont qu'un moteur (`cscli lapi register`) et un bouncer. Une adresse vue sur le site A est bloquée partout. Contrepartie : la LAPI devient un point sensible — TLS, sauvegarde de la base, filtrage du port 8080.

### Derrière un proxy
Le pare-feu du serveur ne voit que le proxy. Placer un bouncer **sur** le proxy, et faire écrire la vraie adresse dans les journaux. Un bouncer de pare-feu convient à SSH, à la messagerie, aux bases ; pour un site, un bouncer web peut aussi proposer une vérification au lieu d'un refus [S10].

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Alertes nombreuses, personne n'est bloqué | Aucun bouncer | `cscli bouncers list` |
| `Lines unparsed` élevé | Mauvais `type`, format modifié | `cscli explain` |
| Essai depuis son poste : rien | Adresse privée écartée | Voir plus haut |
| Un scénario en simulation, et pourtant un blocage | Un **autre** scénario a réagi | `cscli decisions list -a` |
| Débloqué, puis rebloqué | L'attaque continue, ou l'adresse est dans la liste commune | *AllowList* |
| Scénario modifié, plus mis à jour | Élément *tainted* (altéré) | Copier sous un autre nom ; `--force` écrase la modification |
| Rien après un changement | Pas de rechargement | `systemctl reload crowdsec` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Moteur sans bouncer | Fausse protection | Vérifier avec une décision d'essai |
| Injection dans un journal | Blocage d'un innocent, comme pour Fail2ban | Parsers éprouvés ; application qui échappe ses champs |
| Clé de bouncer volée | Lecture des décisions | Une clé par composant, retirée en cas de doute |
| LAPI exposée | Point d'attaque, déni de service | `127.0.0.1` ou réseau d'administration |
| Liste commune erronée | Client légitime refusé | *AllowList*, durée courte, contact affiché |
| Compte de la console volé | Décisions poussées sur tous les serveurs | Second facteur |
| Éléments du hub modifiés à la source | Détection ou blocage détournés | Mise à jour d'abord sur un serveur témoin ; `--dry-run` |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Bouncer installé et vérifié par une décision d'essai | Essentiel | Avis | [S11] |
| *AllowList* créée avant le premier blocage | Essentiel | Avis | [S6] |
| Port 8080 filtré ; 6092 jamais exposé | Essentiel | Avis | [S9] |
| Échange avec l'éditeur décidé et consigné | Essentiel | Avis | [S2] |
| Nouveau scénario d'abord en simulation | Renforcé | Avis | [S7] |
| Whitelist des adresses privées revue sur les serveurs internes | Renforcé | Avis | [S5] |
| Alertes envoyées au SIEM | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** moteur, API locale et décisions exécutés en 1.8.3 ; les composants de blocage et l'installation à plusieurs serveurs sont décrits d'après la documentation, sans essai.

## Exercice pratique en lab isolé
> Lab isolé uniquement : un conteneur **sans réseau**, donc sans échange avec l'éditeur. Les attaques sont des lignes de journal fabriquées, avec des adresses réservées à la documentation.

```bash
docker pull crowdsecurity/crowdsec:latest        # avec Internet, une fois
```
**`cs.sh`** : trois adresses — une attaquante, une interne, un utilisateur distrait.
```bash
# cs.sh : à lancer dans l'image crowdsec, sans réseau
mkdir -p /etc/crowdsec /var/lib/crowdsec/data
cp -a /staging/etc/crowdsec/. /etc/crowdsec/; cp -a /staging/var/lib/crowdsec/. /var/lib/crowdsec/
j() { echo "$(date '+%b %e %H'):00:$(printf %02d $1) srv sshd[$2]: $3 ssh2"; }      # une ligne de journal SSH
( for i in 1 2 3 4 5 6 7 8; do j $i 90$i "Failed password for invalid user test$i from 203.0.113.50 port 4$i"; done
  for i in 1 2 3 4 5 6 7 8; do j 1$i 80$i "Failed password for root from 192.168.1.20 port 5$i"; done
  for i in 1 2 3; do j 2$i 70$i "Failed password for alice from 198.51.100.7 port 6$i"; done
  j 29 709 "Accepted password for alice from 198.51.100.7 port 69" ) > exemple.log
touch ssh.log
printf 'filenames: [%s/ssh.log]\nlabels: { type: syslog }\n' "$PWD" > /etc/crowdsec/acquis.yaml
yq -i 'del(.api.server.online_client)' /etc/crowdsec/config.yaml                     # aucun échange avec l'éditeur
cscli machines add labo --auto --force >/dev/null 2>&1
crowdsec -c /etc/crowdsec/config.yaml > moteur.log 2>&1 & sleep 6
echo "== 1. une ligne expliquée"; cscli explain --type syslog --log "$(sed -n 1p exemple.log)"
echo "== 2. la même, depuis une adresse privée"; cscli explain --type syslog --log "$(sed -n 9p exemple.log)" | tail -3
echo "== 3. le journal se remplit"; cat exemple.log >> ssh.log; sleep 8
grep -oE "Ip .* performed '[^']*' \([0-9]+ events" moteur.log | sort
echo "== 4. décisions"; cscli decisions list -a
echo "== 5. ce que lit un composant de blocage"; CLE=$(cscli bouncers add labo -o raw)
lire() { echo "$1 : $(wget -qO- --header "X-Api-Key: $CLE" "http://127.0.0.1:8080/v1/decisions?ip=$1" | grep -oE '"scenario":"[^"]*"|null' | xargs)"; }
lire 203.0.113.50; lire 192.168.1.20; lire 198.51.100.7
echo "== 6. blocage à la main, puis adresse protégée"
cscli decisions add --ip 198.51.100.9 --duration 1h --reason essai >/dev/null 2>&1; lire 198.51.100.9
cscli allowlists create partenaires -d "jamais bloqués"; cscli allowlists add partenaires 198.51.100.9 2>&1; lire 198.51.100.9
cscli decisions add --ip 198.51.100.9 --duration 1h --reason essai 2>&1 | cut -c1-110
echo "== 7. simulation d'un scénario"; cscli simulation enable crowdsecurity/ssh-bf 2>&1; kill -HUP $(pidof crowdsec); sleep 5
sed -n '1,8s/203.0.113.50/203.0.113.77/p' exemple.log >> ssh.log; sleep 6; cscli decisions list -a --ip 203.0.113.77
echo "== 8. mesures"; cscli metrics show acquisition scenarios 2>&1
```
```bash
docker run --rm --network none --entrypoint sh -v "$PWD:/src:ro" crowdsecurity/crowdsec:latest \
  -c 'cd /root && cp /src/cs.sh . && sh cs.sh'
```
**Résultat obtenu lors de l'essai** (CrowdSec 1.8.3)
```text
== 1. une ligne expliquée
line: Dec 27 15:00:01 srv sshd[901]: Failed password for invalid user test1 from 203.0.113.50 port 41 ssh2
	├ s00-raw
	|	└ 🟢 crowdsecurity/syslog-logs (+12 ~9)
	├ s01-parse
	|	└ 🟢 crowdsecurity/sshd-logs (+8 ~1)
	├ s02-enrich
	|	├ 🟢 crowdsecurity/dateparse-enrich (+2 ~2)
	|	├ 🟢 crowdsecurity/geoip-enrich (+9)
	|	├ 🟢 crowdsecurity/public-dns-allowlist (unchanged)
	|	└ 🟢 crowdsecurity/whitelists (unchanged)
	├-------- parser success 🟢
	├ Scenarios
		├ 🟢 crowdsecurity/ssh-bf
		├ 🟢 crowdsecurity/ssh-bf_user-enum
		├ 🟢 crowdsecurity/ssh-slow-bf
		├ 🟢 crowdsecurity/ssh-slow-bf_user-enum
		├ 🟢 crowdsecurity/ssh-time-based-bf
		└ 🟢 crowdsecurity/ssh-time-based-bf_user-enum

== 2. la même, depuis une adresse privée
	|	└ 🟢 crowdsecurity/whitelists (~2 [whitelisted])
	└-------- parser success, ignored by whitelist (private ipv4/ipv6 ip/ranges) 🟢

== 3. le journal se remplit
Ip 203.0.113.50 performed 'crowdsecurity/ssh-bf' (6 events
Ip 203.0.113.50 performed 'crowdsecurity/ssh-bf_user-enum' (6 events
== 4. décisions
+----+----------+-----------------+----------------------+--------+---------+----+--------+------------+----------+
| ID |  Source  |   Scope:Value   |        Reason        | Action | Country | AS | Events | expiration | Alert ID |
+----+----------+-----------------+----------------------+--------+---------+----+--------+------------+----------+
| 2  | crowdsec | Ip:203.0.113.50 | crowdsecurity/ssh-bf | ban    |         |    | 6      | 3h59m52s   | 2        |
+----+----------+-----------------+----------------------+--------+---------+----+--------+------------+----------+
1 duplicated entries skipped
== 5. ce que lit un composant de blocage
203.0.113.50 : scenario:crowdsecurity/ssh-bf scenario:crowdsecurity/ssh-bf_user-enum
192.168.1.20 : null
198.51.100.7 : null
== 6. blocage à la main, puis adresse protégée
198.51.100.9 : scenario:essai
allowlist 'partenaires' created successfully
added 1 values to allowlist partenaires
1 decisions deleted by allowlists
198.51.100.9 : null
Error: cscli decisions add: 198.51.100.9 is allowlisted by item 198.51.100.9 from partenaires, use --bypass-al
== 7. simulation d'un scénario
simulation mode for "crowdsecurity/ssh-bf" enabled
+----+----------+-----------------+--------------------------------+------------+---------+----+--------+------------+----------+
| ID |  Source  |   Scope:Value   |             Reason             |   Action   | Country | AS | Events | expiration | Alert ID |
+----+----------+-----------------+--------------------------------+------------+---------+----+--------+------------+----------+
| 5  | crowdsec | Ip:203.0.113.77 | crowdsecurity/ssh-bf           | (simul)ban |         |    | 6      | 3h59m54s   | 5        |
| 4  | crowdsec | Ip:203.0.113.77 | crowdsecurity/ssh-bf_user-enum | ban        |         |    | 6      | 3h59m54s   | 4        |
+----+----------+-----------------+--------------------------------+------------+---------+----+--------+------------+----------+
== 8. mesures
+--------------------------------------------------------------------------------------------------------------+
| Acquisition Metrics                                                                                          |
+--------------------+------------+--------------+----------------+------------------------+-------------------+
| Source             | Lines read | Lines parsed | Lines unparsed | Lines poured to bucket | Lines whitelisted |
+--------------------+------------+--------------+----------------+------------------------+-------------------+
| file:/root/ssh.log | 28         | 28           | -              | 108                    | 8                 |
+--------------------+------------+--------------+----------------+------------------------+-------------------+
+---------------------------------------------------------------------------------------------------------+
| Scenario Metrics                                                                                        |
+-------------------------------------------+---------------+-----------+--------------+--------+---------+
| Scenario                                  | Current Count | Overflows | Instantiated | Poured | Expired |
+-------------------------------------------+---------------+-----------+--------------+--------+---------+
| crowdsecurity/ssh-bf                      | 3             | 2         | 5            | 19     | -       |
| crowdsecurity/ssh-bf_user-enum            | 3             | 2         | 5            | 17     | -       |
| crowdsecurity/ssh-slow-bf                 | 3             | -         | 3            | 19     | -       |
| crowdsecurity/ssh-slow-bf_user-enum       | 3             | -         | 3            | 17     | -       |
| crowdsecurity/ssh-time-based-bf           | 1             | -         | 3            | 19     | -       |
| crowdsecurity/ssh-time-based-bf_user-enum | 2             | -         | 3            | 17     | -       |
+-------------------------------------------+---------------+-----------+--------------+--------+---------+
```
**Questions**
1. 192.168.1.20 a échoué huit fois, comme 203.0.113.50. Pourquoi aucune alerte ?
2. `alice` se trompe trois fois puis réussit. Pourquoi n'est-elle pas bloquée ?
3. `ssh-bf` est en simulation. Pourquoi 203.0.113.77 est-elle tout de même bloquée ?
4. À l'étape 5, l'API répond `null` pour deux adresses. Qui empêche réellement une connexion ?
5. Quel essai simple prouve que le blocage fonctionne ?

*Réponses :* 1. Le parser `whitelists` écarte les adresses privées : à revoir sur un serveur interne. 2. Le seau contient 5 événements : trois ne le font pas déborder. 3. Le scénario voisin `ssh-bf_user-enum` (beaucoup de comptes différents) a réagi aussi ; il n'est pas en simulation. 4. Le bouncer, absent ici : `null` signifie seulement « aucune décision ». 5. `cscli decisions add --ip <machine de test> --duration 2m`, puis se connecter depuis cette machine.

## Fiches liées
- [[Guide_Fail2ban]]
- [[Guide_nftables_et_iptables]]
- [[Guide_OpenSSH]]
- [[Journalisation_et_centralisation]]
- [[Guide_Suricata]]

## Sources
- [S1] *CrowdSec - Concepts*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/concepts
- [S2] *CrowdSec - Central API*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/central_api/intro
- [S3] *CrowdSec - Profiles*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/local_api/profiles/intro
- [S4] *CrowdSec - Scenarios, file format*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/log_processor/scenarios/format
- [S5] *CrowdSec - Parser whitelists*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/log_processor/whitelist/intro
- [S6] *CrowdSec - AllowLists*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/local_api/centralized_allowlists
- [S7] *CrowdSec - cscli simulation*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/cscli/cscli_simulation
- [S8] *CrowdSec - cscli explain*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/cscli/cscli_explain
- [S9] *CrowdSec - Network Management*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/configuration/network_management
- [S10] *CrowdSec - Firewall Remediation Component*, CrowdSec, version page consultée, 2026-12-27 — https://docs.crowdsec.net/u/bouncers/firewall
- [S11] *CrowdSec - Linux installation*, CrowdSec, version page consultée, 2026-12-27 — https://docs.crowdsec.net/u/getting_started/installation/linux
- [S12] *CrowdSec - cscli hub upgrade*, CrowdSec, version 1.8, 2026-12-27 — https://docs.crowdsec.net/docs/cscli/cscli_hub_upgrade
