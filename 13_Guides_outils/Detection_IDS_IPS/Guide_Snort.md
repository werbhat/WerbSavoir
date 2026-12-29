---
id: SAV-13-011
titre: "Snort 3 - guide et aide-mémoire des règles"
domaine: 13_Guides_outils
sous_domaine: Detection_IDS_IPS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "Snort 3 Rule Writing Guide - Rules"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.snort.org/start/rules
  - titre: "Snort 3 - Rule Actions"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.snort.org/rules/headers/actions
  - titre: "Snort 3 - detection_filter"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.snort.org/rules/options/post/detection_filter
  - titre: "Snort 3 - Configuration"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.snort.org/start/configuration
  - titre: "Snort 3 - Rule Options"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.snort.org/rules/options/
  - titre: "Snort - Downloads"
    organisme: Cisco Talos
    version: "3.13.3.0"
    date: 2026-12-26
    url: https://www.snort.org/downloads
  - titre: "Snort 3 - fast_pattern"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.snort.org/rules/options/payload/fast_pattern
  - titre: "Snort 3 - byte_test"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.snort.org/rules/options/payload/byte_test
  - titre: "Snort 3 - Alert Logging"
    organisme: Cisco Talos
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.snort.org/start/alert_logging
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Snort 3 : guide et aide-mémoire des règles

## L'essentiel en 3 lignes
- Snort est, comme Suricata, un détecteur d'intrusion réseau à **règles** ; il peut aussi bloquer.
- **Snort 3** a changé de configuration (fichiers Lua) et de syntaxe de règles : une vieille règle Snort 2 est à convertir avec `snort2lua`.
- Mode d'emploi le plus instructif : rejouer une **capture** avec ses propres règles.

## Fonctionnement
### Snort 3 ou Suricata ?
| Critère | Snort 3 | Suricata |
|---|---|---|
| Éditeur | Cisco Talos | OISF |
| Configuration | Lua | YAML |
| Journal des requêtes DNS, HTTP, TLS sans alerte | Limité | **Complet** (`eve.json`) |
| Règles | Communautaires, ou abonnement Talos | ET Open, et une partie des règles Snort |
| Choix conseillé (avis) | Équipements et équipes déjà Cisco | Nouvelle sonde reliée à un SIEM |

Les deux syntaxes se ressemblent sans être identiques : **une règle de l'un ne se copie pas dans l'autre sans test**.

### Version et installation
Version proposée au téléchargement : **3.13.3.0** [S6]. L'exercice a été fait avec l'image `ciscotalos/snort3`, en 3.10.0.0. Debian ne propose pas Snort 3 dans la version utilisée ici : compiler les sources, ou prendre l'image.

### Snort 2 et Snort 3
| | Snort 2 | Snort 3 |
|---|---|---|
| Fichier | `snort.conf` | `snort.lua` [S4] |
| Traitement | Un seul fil | Plusieurs fils |
| Champ HTTP | `content:"/admin"; http_uri;` (après) | `http_uri; content:"/admin";` (**avant**) |
| Options du `content` | Séparées par `;` | Séparées par des virgules : `content:"SSH",nocase,offset 0` [S3] |
| En-tête de service | `alert tcp any any -> any 80` | `alert http` : le service est reconnu, quel que soit le port |
| Conversion | — | `snort2lua -c snort.conf` |

## Aide-mémoire
### Lancer
| Commande | Usage |
|---|---|
| `snort -V` | Version |
| `snort -T -c snort.lua` | Vérifier la configuration [S4] |
| `snort -c snort.lua -R locales.rules -r c.pcap -A alert_fast` | Rejouer une capture [S1] |
| `snort -c snort.lua -i eth0 -A alert_json -l /var/log/snort` | Écouter une carte, alertes en JSON |
| `--rule-path dossier/` | Charger tout un dossier de règles [S1] |
| `--lua 'HOME_NET = "10.20.0.0/24"'` | Modifier un réglage sans toucher au fichier [S4] |
| `-q` | Sans le bilan final |
| `-k none` | Ignorer les sommes de contrôle fausses d'une capture |
| `snort --help-module http_uri` | Aide d'une option |
| `snort --help-config stream_tcp` | Réglages d'un module |

### Affichage des alertes `-A`
| Mode | Contenu |
|---|---|
| `alert_fast` | Une ligne par alerte |
| `alert_full` | Avec le paquet |
| `alert_csv`, `alert_json` | Pour un script ou un SIEM |
| `cmg` | Avec le contenu en hexadécimal : idéal pour mettre au point |

### Actions
| Action | Effet [S2] |
|---|---|
| `alert` | Alerter |
| `block` | Bloquer ce paquet **et la suite du flux** |
| `drop` | Bloquer ce paquet |
| `pass` | Laisser passer |
| `reject` | Fermer la connexion (RST ou ICMP) |
| `log` | Enregistrer |

### Options
| Famille [S5] | Options courantes |
|---|---|
| Générales | `msg`, `sid`, `rev`, `classtype`, `priority`, `reference` |
| Contenu | `content` (`nocase`, `offset`, `depth`, `distance`, `within`), `pcre`, `dsize`, `bufferlen` |
| Champs HTTP | `http_uri`, `http_header`, `http_cookie`, `http_method`, `http_client_body` |
| Hors contenu | `flow`, `flags`, `ttl`, `flowbits` |
| Après détection | `detection_filter`, `replace` |

**Position d'un `content`**

| Mot | Compte à partir de |
|---|---|
| `offset`, `depth` | Début du champ |
| `distance`, `within` | Fin du `content` précédent |

### Le seuil `detection_filter`
`detection_filter:track by_src, count 19, seconds 10;` : aucune alerte pour les 19 premières correspondances, puis **une alerte par paquet** au-delà [S3]. C'est différent du `both` de Suricata, qui n'alerte qu'une fois : l'exercice le montre. Pour limiter ensuite le bruit, régler un `event_filter` dans la configuration.

### Méthode pour une règle
1. Capturer le trafic visé : voir [[Guide_tcpdump]].
2. Écrire une règle large, l'essayer avec `-A cmg`.
3. Resserrer : sens (`flow`), champ (`http_uri`), position.
4. Rejouer sur du trafic normal : zéro alerte attendue.
5. Numéroter à partir de 1 000 000 et dater.

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Règle acceptée, jamais déclenchée | `flow:established` sur une capture sans poignée de main | Capture complète |
| Règle HTTP muette | Le port n'est pas reconnu comme HTTP | `alert http`, module `wizard` actif |
| `unknown rule option` | Syntaxe Snort 2 ou Suricata | `--help-module`, `snort2lua` |
| `HOME_NET` sans effet | Chaîne Lua mal écrite | `'HOME_NET = "10.20.0.0/24"'` |
| Des centaines d'alertes identiques | `detection_filter` seul | `event_filter` |

### De quoi Snort 3 est-il fait ?
```text
Capture (DAQ) ─> décodeurs ─> inspecteurs ─> moteur de détection ─> actions ─> journaux
                 (codec)      flux TCP,       recherche rapide,      alert,     alert_json,
                              HTTP, Modbus…   puis règles            block…     alert_fast…
```
Tout est **module** : `basic`, `codec`, `inspector`, `ips_action`, `ips_option`, `search_engine`, `so_rule`, `logger` [S4]. Un module s'active en écrivant sa table dans `snort.lua` ; une table vide prend les valeurs par défaut :
```lua
stream_tcp = { policy = 'linux' }
http_inspect = { }
```
Chercher un module : `snort --list-modules`, puis `snort --help-module nom`.

### Reconnaître le service : `binder` et `wizard`
| Module | Rôle |
|---|---|
| `binder` | Relie un port ou un service à un inspecteur, **par configuration** |
| `wizard` | Reconnaît le protocole d'après les **premiers octets**, quel que soit le port |

Dans le fichier `snort.lua` de l'image 3.10.0.0, `binder` relie entre autres 502 à `modbus`, 2404 à `iec104` et 44818 à `cip`. Si un automate écoute sur un autre port, l'ajouter :
```lua
table.insert(binder, 1, { when = { proto = 'tcp', ports = '1502', role = 'server' }, use = { type = 'modbus' } })
```

### Du paquet à l'alerte : le motif rapide
Snort n'évalue pas toutes les règles sur chaque paquet. Il cherche d'abord **un motif par règle** ; seules les règles dont le motif est trouvé sont évaluées en entier. Par défaut, c'est le `content` **le plus long** ; `fast_pattern` en impose un autre [S7].

| Écriture | Effet |
|---|---|
| `content:"/api/v1/"; content:"xK9_cmd",fast_pattern;` | Le motif rare sert de tri, pas le plus long |
| Règle sans `content` | Évaluée sur **tout** le trafic du même service : coûteuse |
| `content:"GET"` seul | Trouvé partout : aussi coûteux que rien |

### Les champs réservés (« sticky buffers »)
Une option comme `http_uri` place la lecture dans ce champ, et **toutes** les options suivantes s'y appliquent, jusqu'au prochain champ. L'ordre a donc un sens :
```text
http_method; content:"POST"; http_uri; content:"/login"; http_client_body; content:"admin",nocase;
```
| Champ | Contenu |
|---|---|
| `http_uri` / `http_raw_uri` | Adresse normalisée / telle que reçue |
| `http_header:field user-agent` | Un seul en-tête |
| `http_client_body` | Corps de la demande |
| `http_stat_code` | Code de réponse |
| `pkt_data` | Retour au contenu du paquet |
| `file_data` | Fichier transporté, décompressé |

### Lire un nombre : `byte_test`
`byte_test:2,>,90,2` : lire **2 octets**, vérifier qu'ils sont **supérieurs à 90**, en partant de la **position 2** du champ courant [S8]. C'est l'outil des protocoles binaires, où l'on contrôle une valeur et non un texte.

### Protocoles industriels
| Protocole | Options de règle disponibles (3.10.0.0) |
|---|---|
| [[Modbus_securite]] | `modbus_func`, `modbus_unit`, `modbus_data` |
| [[DNP3]] | `dnp3_func`, `dnp3_ind`, `dnp3_obj`, `dnp3_data` |
| [[IEC_104_securite]] | `iec104_apci_type`, `iec104_asdu_func` |
| S7comm-plus | `s7commplus_func`, `s7commplus_opcode`, `s7commplus_content` |
| CIP, EtherNet/IP | `cip_service`, `cip_class`, `cip_attribute`, `enip_command` |
| MMS (IEC 61850) | `mms_func` |

Alertes intégrées utiles, une fois `ips.enable_builtin_rules = true` :

| Alerte | Sens |
|---|---|
| `144:1` | Longueur Modbus incohérente avec la fonction |
| `144:3` | Fonction Modbus réservée : exploration ou outil d'attaque |
| `145:6` | Fonction DNP3 réservée |
| `149:3` | Fonction S7comm-plus réservée |
| `151:1`, `151:3` | Longueur ou type IEC 104 anormal |

En OT, le trafic est répétitif : une règle « **toute écriture qui ne vient pas de la supervision** » est simple et efficace. Placer la sonde en **écoute** (port miroir), jamais en coupure sans étude : voir [[Analyser_le_trafic_OT_avec_Wireshark]].

### Réduire le bruit
| Réglage | Effet |
|---|---|
| `event_filter`, type `limit` | Les `count` premières alertes par période |
| `event_filter`, type `threshold` | Une alerte toutes les `count` |
| `event_filter`, type `both` | **Une** alerte par période, après `count` événements |
| `suppress` | Taire une règle, en tout ou pour une adresse |
| Modifier la règle | La solution la plus claire quand l'exception est durable |

**Piège constaté en 3.10.0.0 :** si la **même** règle a un `suppress` pour une adresse **et** un `event_filter`, l'adresse à taire produit encore une alerte. Résultat identique avec les deux tables dans une seule option `--lua` ou dans deux. Solution fiable : exclure l'adresse **dans la règle** (`alert tcp !10.30.0.10 any -> …`) et garder `event_filter` pour le volume.

Avant de taire une règle : noter la raison, le demandeur et une date de fin.

### Profils livrés et réglages
| Fichier | Usage |
|---|---|
| `connectivity.lua` | Débit d'abord, peu de règles |
| `balanced.lua` | Compromis : **point de départ** |
| `security.lua` | Détection d'abord |
| `max_detect.lua` | Laboratoire, analyse de captures |
| `inline.lua` | Réglages du mode coupure |

Ils se chargent **par-dessus** la configuration : `snort -c snort.lua --tweaks security`.

**Point ou accolades avec `--lua` :** `'ips.enable_builtin_rules = true'` **ajoute** au réglage existant ; `'ips = { enable_builtin_rules = true }'` **remplace** toute la table [S4]. Une alerte qui disparaît après un essai vient souvent de là.

### Mesurer
| Outil | Ce qu'il montre |
|---|---|
| Bilan final | Paquets reçus, analysés, **perdus** (`dropped`), non analysés (`outstanding`) |
| `profiler = { rules = { show = true, count = 10 } }` | Les 10 règles les plus coûteuses |
| `profiler = { modules = { show = true } }` | Le temps par module |
| `perf_monitor = { }` | Compteurs réguliers dans un fichier |
| `-z 4` | Nombre de fils de traitement |

### Alertes vers un SIEM
```lua
alert_json = { file = true, limit = 100,
  fields = 'timestamp action proto src_addr src_port dst_addr dst_port gid sid rev msg class priority' }
```
`file = true` écrit dans `alert_json.txt`, dossier donné par `-l` [S9]. Toujours transmettre `gid`, `sid` **et** `rev` : sans eux, impossible de retrouver la version exacte de la règle.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Règles anciennes | Faux sentiment de sécurité | Mise à jour automatisée |
| Blocage activé trop tôt | Service coupé | Période d'observation en `alert` |
| Règles copiées d'Internet | Bruit, ou motif trop vague | Relire, tester sur capture |
| Trafic chiffré | Contenu invisible | Journaux du serveur, EDR |
| Machine sous-dimensionnée | Paquets ignorés sans bruit | Surveiller les compteurs de pertes |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Configuration vérifiée par `snort -T` avant tout redémarrage | Essentiel | Recommandation | [S4] |
| Règles locales testées sur une capture positive **et** une négative | Renforcé | Avis | [S1] |
| Alertes en JSON envoyées vers le SIEM | Renforcé | Avis | [S1] |
| Blocage règle par règle après observation | Renforcé | Avis | [S2] |
| Migration de Snort 2 vers Snort 3 | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine de test équipée de Docker. La capture est fabriquée : rien n'est émis.

Reprendre `capture.py` de [[Guide_Suricata]] pour créer `lab.pcap`. Avec Internet : `docker pull ciscotalos/snort3`.

**`labo.rules`**
```text
alert http ( msg:"LAB page d'administration demandee"; flow:to_server,established; http_uri; content:"/admin"; sid:1000001; rev:1; )
alert http ( msg:"LAB outil curl"; flow:to_server,established; http_header:field user-agent; content:"curl/"; sid:1000002; rev:1; )
alert udp any any -> any 53 ( msg:"LAB nom DNS anormalement long"; content:"|3C|xxxxxxxxxx", offset 12; dsize:>80; sid:1000003; rev:1; )
alert tcp any any -> $HOME_NET any ( msg:"LAB balayage de ports"; flags:S; detection_filter:track by_src, count 19, seconds 10; sid:1000004; rev:1; )
alert tcp any any -> $HOME_NET 23 ( msg:"LAB telnet en clair"; flags:S; sid:1000005; rev:1; )
```
**`essai.sh`**
```bash
export PATH=$HOME/snort3/bin:$PATH; C=$HOME/snort3/etc/snort/snort.lua
snort -T -c $C -R /w/labo.rules 2>&1 | grep validated
snort -q -c $C -R /w/labo.rules -r /w/lab.pcap -k none -A alert_fast --lua 'HOME_NET = "10.20.0.0/24"' | cut -d' ' -f3- | sed 's/\[\*\*\] \[Priority: 0\] //'
```
```bash
docker run --rm --network none --entrypoint bash -v "$PWD:/w:ro" ciscotalos/snort3 -l /w/essai.sh
```
**Résultat obtenu lors de l'essai**
```text
Snort successfully validated the configuration (with 0 warnings).
[1:1000001:1] "LAB page d'administration demandee" {TCP} 10.20.0.5:40002 -> 10.20.0.80:80
[1:1000002:1] "LAB outil curl" {TCP} 10.20.0.5:40003 -> 10.20.0.80:80
[1:1000002:1] "LAB outil curl" {TCP} 10.20.0.5:40004 -> 10.20.0.80:80
[1:1000003:1] "LAB nom DNS anormalement long" {UDP} 10.20.0.5:5000 -> 10.20.0.53:53
[1:1000005:1] "LAB telnet en clair" {TCP} 10.20.0.66:50000 -> 10.20.0.80:23
[1:1000004:1] "LAB balayage de ports" {TCP} 10.20.0.66:50000 -> 10.20.0.80:39
[1:1000004:1] "LAB balayage de ports" {TCP} 10.20.0.66:50000 -> 10.20.0.80:40
[1:1000004:1] "LAB balayage de ports" {TCP} 10.20.0.66:50000 -> 10.20.0.80:41
[1:1000004:1] "LAB balayage de ports" {TCP} 10.20.0.66:50000 -> 10.20.0.80:42
[1:1000004:1] "LAB balayage de ports" {TCP} 10.20.0.66:50000 -> 10.20.0.80:43
[1:1000004:1] "LAB balayage de ports" {TCP} 10.20.0.66:50000 -> 10.20.0.80:44
```
**Questions**
1. Comparer avec [[Guide_Suricata]] : pourquoi deux alertes `curl` ici ?
2. Le balayage touche 25 ports. Pourquoi six alertes ?
3. Quelle règle reconnaît le HTTP sans nommer de port ?

*Réponses :* 1. La règle Suricata limitait à une alerte par minute, pas celle-ci. 2. `detection_filter` ignore les 19 premières correspondances, puis alerte à chaque paquet : 25 − 19 = 6. 3. Les deux règles `alert http`.

### Exercice 2 : surveiller un automate et maîtriser le bruit
Capture fabriquée : la supervision (`10.30.0.10`) lit, puis écrit deux consignes, dont une trop haute ; un poste inconnu (`10.30.0.66`) écrit douze fois la valeur 0. Rien n'est émis, aucun automate n'est nécessaire.

**`ot.py`**
```python
# fabrique ot.pcap : une supervision (10.30.0.10) et un poste inconnu (10.30.0.66) vers un automate, en Modbus
from scapy.all import *
import struct; p = []; t = [1000.0]; A = "10.30.1.1"
def go(x): x.time = t[0]; t[0] += .05; p.append(x)
def modbus(src, port, demandes):
    e = lambda **k: Ether(src="02:00:00:00:00:05", dst="02:00:00:00:00:80")/IP(src=src, dst=A)/TCP(sport=port, dport=502, **k)
    r = lambda **k: Ether(src="02:00:00:00:00:80", dst="02:00:00:00:00:05")/IP(src=A, dst=src)/TCP(sport=502, dport=port, **k)
    go(e(flags="S", seq=100)); go(r(flags="SA", seq=500, ack=101)); go(e(flags="A", seq=101, ack=501)); s, a = 101, 501
    for i, (f, reg, v) in enumerate(demandes):
        q = struct.pack(">HHHBBHH", i, 0, 6, 1, f, reg, v)
        d = struct.pack(">BBB", 1, f, 2) + b"\0\1" if f == 3 else q[6:]; d = struct.pack(">HHH", i, 0, len(d)) + d
        go(e(flags="PA", seq=s, ack=a)/q); s += len(q); go(r(flags="PA", seq=a, ack=s)/d); a += len(d)
    go(e(flags="FA", seq=s, ack=a)); go(r(flags="FA", seq=a, ack=s+1)); go(e(flags="A", seq=s+1, ack=a+1))
modbus("10.30.0.10", 40001, [(3, 16, 1)] * 5 + [(6, 16, 60), (6, 16, 500)])
modbus("10.30.0.66", 40002, [(3, 16, 1)] + [(6, 16, 0)] * 12)
wrpcap("ot.pcap", p); print(len(p), "trames")
```
**`ot.rules`**
```text
alert modbus ( msg:"OT ecriture Modbus"; flow:to_server,established; modbus_func:write_single_register; classtype:policy-violation; sid:1000010; rev:1; )
alert modbus ( msg:"OT consigne hors limites"; flow:to_server,established; modbus_func:write_single_register; modbus_data; byte_test:2,>,90,2; classtype:policy-violation; sid:1000011; rev:1; )
alert modbus ( msg:"OT consigne nulle"; flow:to_server,established; modbus_func:write_single_register; modbus_data; content:"|00 10 00 00|",offset 0,depth 4; classtype:policy-violation; sid:1000012; rev:1; )
alert tcp !10.30.0.10 any -> any 502 ( msg:"OT ecriture Modbus hors supervision"; flow:to_server,established; modbus_func:write_single_register; classtype:policy-violation; sid:1000013; rev:1; )
```
**`reglage.lua`**
```lua
suppress = { { gid = 1, sid = 1000010 } }
event_filter = { { gid = 1, sid = 1000013, type = 'limit', track = 'by_src', count = 1, seconds = 60 },
                 { gid = 1, sid = 1000012, type = 'both',  track = 'by_src', count = 10, seconds = 60 } }
alert_json = { fields = 'seconds src_addr dst_addr dst_port sid msg' }
```
**`ot.sh`**
```bash
export PATH=$HOME/snort3/bin:$PATH; C=$HOME/snort3/etc/snort/snort.lua
j() { snort -q -c $C -R /w/ot.rules -r /w/ot.pcap -k none -A alert_json "$@"; }
c() { j --lua "alert_json = { fields = 'src_addr sid' } $1" | tr -d '{}"' | sort | uniq -c; }
S="suppress = { { gid = 1, sid = 1000010, track = 'by_src', ip = '10.30.0.10' } }"
L="event_filter = { { gid = 1, sid = 1000010, type = 'limit', track = 'by_src', count = 1, seconds = 60 } }"
echo "== sans réglage"; c ""
echo "== règle 1000010 : suppress seul"; c "$S" | grep 1000010
echo "== règle 1000010 : suppress et event_filter"; c "$S $L" | grep 1000010
echo "== réglage retenu"; j --lua "$(cat /w/reglage.lua)"
echo "== conversion d'une règle Snort 2"; cd /tmp; echo 'alert tcp any any -> any 80 (msg:"vieille regle"; flow:to_server,established; content:"/admin"; http_uri; nocase; sid:1000020; rev:1;)' > v2.rules
snort2lua -c v2.rules -r v3.rules >/dev/null; grep -v '^$' v3.rules
echo "== temps par règle"; snort -c $C -R /w/ot.rules -r /w/ot.pcap -k none --lua 'profiler = { rules = { show = true, count = 4 } }' 2>&1 | grep -A6 'rule profile' | cut -c1-78
```
```bash
python3 ot.py 2>/dev/null        # paquet python3-scapy
docker run --rm --network none --entrypoint bash -v "$PWD:/w:ro" ciscotalos/snort3 -l /w/ot.sh
```
**Résultat obtenu lors de l'essai** (les temps varient)
```text
52 trames
== sans réglage
      2  src_addr : 10.30.0.10, sid : 1000010
      1  src_addr : 10.30.0.10, sid : 1000011
     12  src_addr : 10.30.0.66, sid : 1000010
     12  src_addr : 10.30.0.66, sid : 1000012
     12  src_addr : 10.30.0.66, sid : 1000013
== règle 1000010 : suppress seul
     12  src_addr : 10.30.0.66, sid : 1000010
== règle 1000010 : suppress et event_filter
      1  src_addr : 10.30.0.10, sid : 1000010
      1  src_addr : 10.30.0.66, sid : 1000010
== réglage retenu
{ "seconds" : 1000, "src_addr" : "10.30.0.10", "dst_addr" : "10.30.1.1", "dst_port" : 502, "sid" : 1000011, "msg" : "OT consigne hors limites" }
{ "seconds" : 1001, "src_addr" : "10.30.0.66", "dst_addr" : "10.30.1.1", "dst_port" : 502, "sid" : 1000013, "msg" : "OT ecriture Modbus hors supervision" }
{ "seconds" : 1002, "src_addr" : "10.30.0.66", "dst_addr" : "10.30.1.1", "dst_port" : 502, "sid" : 1000012, "msg" : "OT consigne nulle" }
== conversion d'une règle Snort 2
alert tcp any any -> any 80 ( msg:"vieille regle"; flow:to_server,established; http_uri; content:"/admin",nocase; sid:1000020; rev:1; )
== temps par règle
rule profile (worst 4, sorted by total_time)
#       gid   sid rev    checks matches alerts time (us) avg/check avg/match a
=       ===   === ===    ====== ======= ====== ========= ========= ========= =
1         11000011   1        26       1      1        32         1        14
2         11000013   1        26      12     12        27         1         1
3         11000010   1        26      14     14        27         1         0
4         11000012   1        12      12     12        20         1         1
```
**Questions**
1. Combien d'alertes sans réglage ? Avec ? Un événement important a-t-il été perdu ?
2. Que lit `byte_test:2,>,90,2` dans le champ `modbus_data` ?
3. La règle « consigne hors limites » vise la supervision elle-même. Pourquoi la garder ?
4. Pourquoi la conversion de `snort2lua` déplace-t-elle `http_uri` ?

*Réponses :* 1. 39, puis 3 : chaque situation reste visible une fois. 2. Les 2 octets de la **valeur**, après les 2 octets du numéro de registre. 3. Un poste légitime peut être piraté, ou l'opérateur se tromper : la valeur compte autant que l'auteur. 4. En Snort 3, le champ se place **avant** le `content`.

## Fiches liées
- [[Guide_Suricata]]
- [[Guide_Wireshark]]
- [[Guide_tcpdump]]
- [[SIEM_et_cas_d_usage]]

## Sources
- [S1] *Snort 3 Rule Writing Guide - Rules*, Cisco Talos, version page consultée, 2026-12-26 — https://docs.snort.org/start/rules
- [S2] *Snort 3 - Rule Actions*, Cisco Talos, version page consultée, 2026-12-26 — https://docs.snort.org/rules/headers/actions
- [S3] *Snort 3 - detection_filter*, Cisco Talos, version page consultée, 2026-12-26 — https://docs.snort.org/rules/options/post/detection_filter
- [S4] *Snort 3 - Configuration*, Cisco Talos, version page consultée, 2026-12-26 — https://docs.snort.org/start/configuration
- [S5] *Snort 3 - Rule Options*, Cisco Talos, version page consultée, 2026-12-26 — https://docs.snort.org/rules/options/
- [S6] *Snort - Downloads*, Cisco Talos, version 3.13.3.0, 2026-12-26 — https://www.snort.org/downloads
- [S7] *Snort 3 - fast_pattern*, Cisco Talos, version page consultée, 2026-12-27 — https://docs.snort.org/rules/options/payload/fast_pattern
- [S8] *Snort 3 - byte_test*, Cisco Talos, version page consultée, 2026-12-27 — https://docs.snort.org/rules/options/payload/byte_test
- [S9] *Snort 3 - Alert Logging*, Cisco Talos, version page consultée, 2026-12-27 — https://docs.snort.org/start/alert_logging
