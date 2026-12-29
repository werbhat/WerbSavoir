---
id: SAV-13-010
titre: "Suricata - guide et aide-mémoire des règles"
domaine: 13_Guides_outils
sous_domaine: Detection_IDS_IPS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "Suricata - Rules Format"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/rules/intro.html
  - titre: "Suricata - Meta Keywords"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/rules/meta.html
  - titre: "Suricata - Flow Keywords"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/rules/flow-keywords.html
  - titre: "Suricata - HTTP Keywords"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/rules/http-keywords.html
  - titre: "Suricata - Thresholding Keywords"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/rules/thresholding.html
  - titre: "Suricata - Eve JSON Output"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/output/eve/eve-json-output.html
  - titre: "Rule Management with Suricata-Update"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/rule-management/suricata-update.html
  - titre: "Setting up IPS/inline for Linux"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/ips/setting-up-ipsinline-for-linux.html
  - titre: "Suricata - Quickstart guide"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.suricata.io/en/latest/quickstart.html
  - titre: "Suricata - Download"
    organisme: OISF
    version: "8.0.9"
    date: 2026-12-15
    url: https://suricata.io/download/
  - titre: "Suricata - Runmodes"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/performance/runmodes.html
  - titre: "Suricata - IPS Concept"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/ips/ips-concept.html
  - titre: "Suricata - Prefiltering Keywords"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/rules/prefilter-keywords.html
  - titre: "Suricata - Transformations"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/rules/transforms.html
  - titre: "Suricata - Xbits Keyword"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/rules/xbits.html
  - titre: "Suricata - Datasets"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/rules/datasets.html
  - titre: "Suricata - File Extraction"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/file-extraction/file-extraction.html
  - titre: "Suricata - Modbus Keyword"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/rules/modbus-keyword.html
  - titre: "Suricata - Exception Policies"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/configuration/exception-policies.html
  - titre: "Suricata - Interacting via Unix Socket"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/unix-socket.html
  - titre: "Suricata - Statistics"
    organisme: OISF
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.suricata.io/en/latest/performance/statistics.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Suricata : guide et aide-mémoire des règles

## L'essentiel en 3 lignes
- Suricata observe le trafic et **alerte** (IDS) ou **bloque** (IPS) selon des règles.
- Même sans alerte, il journalise en JSON les requêtes DNS, HTTP, TLS et les flux : une mine pour une enquête [S6].
- Il vaut ce que valent son **emplacement**, ses **règles** et la variable `HOME_NET`.

## Fonctionnement
### IDS ou IPS ?
| | IDS (détection) | IPS (blocage) |
|---|---|---|
| Branchement | Copie du trafic : port miroir ou TAP | En coupure : `NFQUEUE` ou `AF_PACKET` [S8] |
| En cas de panne | Le réseau continue | Le réseau peut s'arrêter |
| Faux positif | Une alerte de trop | **Un service coupé** |
| Conseil | Commencer ici | Après plusieurs semaines de réglage, règle par règle |

### Installer
La version stable est la **8.0.9**, du 15/12/2026 [S10] ; les essais ont été faits en 7.0.10 (paquet Debian).
```bash
apt install suricata suricata-update jq
suricata-update                                   # télécharge les règles
suricata -T -c /etc/suricata/suricata.yaml        # vérifie la configuration
systemctl enable --now suricata
```

### Les réglages qui comptent
| Réglage de `suricata.yaml` | Pourquoi |
|---|---|
| `HOME_NET` | **Vos** réseaux : une erreur ici rend muettes la plupart des règles |
| `af-packet: - interface:` | La carte écoutée |
| `outputs: - eve-log` | Le journal JSON et ses types d'événements |
| `rule-files` | Les règles chargées |

Le trafic chiffré reste **illisible** : Suricata voit l'adresse, le nom de site annoncé, la durée et le volume, pas le contenu.

## Aide-mémoire des règles
### Anatomie
```suricata
alert http any any -> $HOME_NET any (msg:"LAB page d'administration demandee"; flow:established,to_server; http.uri; content:"/admin"; startswith; sid:1000001; rev:1;)
│     │    │   │   │   │        │    └ options, chacune terminée par « ; »
action proto source port sens destination port
```
| Action | Effet [S1] |
|---|---|
| `alert` | Alerter |
| `pass` | Ne plus inspecter : sert aux exceptions |
| `drop` | Bloquer et alerter (IPS) |
| `reject` | Bloquer en prévenant l'émetteur (RST ou ICMP) |

### Options courantes
| Option | Rôle |
|---|---|
| `msg` | Texte de l'alerte |
| `sid`, `rev` | Numéro **unique**, puis version de la règle [S2] |
| `flow:established,to_server` | Connexion ouverte, sens client vers serveur [S3] |
| `http.uri`, `http.host`, `http.user_agent`, `http.method` | Champ HTTP examiné par la suite [S4] |
| `dns.query`, `tls.sni` | Nom demandé en DNS, en TLS |
| `content:"…"` | Texte cherché ; `nocase` ignore la casse |
| `startswith`, `endswith`, `bsize:>50` | Position, longueur |
| `content:"\|0d 0a\|"` | Octets en hexadécimal |
| `pcre:"/motif/i"` | Expression rationnelle : coûteuse, après un `content` |
| `threshold` | Compter ou limiter [S5] |
| `classtype`, `priority` | Catégorie, gravité |

**Un champ, puis son contenu :** `http.uri; content:"/admin";`. L'ordre compte : le `content` s'applique au champ nommé juste avant.

### Seuils
| Type | Comportement [S5] | Usage |
|---|---|---|
| `limit` | Au plus *n* alertes par période | Réduire le bruit |
| `threshold` | Une alerte tous les *n* événements | Compter |
| `both` | Une seule alerte par période, après *n* événements | Balayage, essais répétés |

### Écrire une bonne règle
1. Partir d'une **capture** du trafic à repérer.
2. Choisir ce qui le distingue, pas ce qui change à chaque fois.
3. La tester sur cette capture : elle doit se déclencher.
4. La tester sur une capture de trafic **normal** : elle doit se taire.
5. Numéro à partir de 1 000 000 pour les règles locales (usage courant), un commentaire, une date.

### Faire taire une règle
Dans `/etc/suricata/threshold.config` :
```suricata
suppress gen_id 1, sig_id 1000002, track by_src, ip 10.20.0.9
```
Dans `/etc/suricata/disable.conf`, lu par `suricata-update`, une ligne par numéro ou par motif : `re:telnet`.

## Exploiter `eve.json`
| Question | Commande |
|---|---|
| Alertes les plus fréquentes | `jq -r 'select(.event_type=="alert").alert.signature' eve.json \| sort \| uniq -c \| sort -rn \| head` |
| Requêtes DNS d'un poste | `jq -r 'select(.event_type=="dns" and .src_ip=="10.20.0.5")' eve.json` |
| Sites HTTPS visités | `jq -r 'select(.event_type=="tls").tls.sni' eve.json \| sort \| uniq -c` |
| Pages Web en clair | `jq -r 'select(.event_type=="http") \| [.src_ip,.http.hostname,.http.url] \| @tsv' eve.json` |
| Plus gros flux sortants | `jq -r 'select(.event_type=="flow") \| [.flow.bytes_toserver,.src_ip,.dest_ip] \| @tsv' eve.json \| sort -rn \| head` |
| Tout sur une connexion | `jq 'select(.flow_id==123456789)' eve.json` |

**`flow_id` relie tout :** partir de l'alerte, prendre son `flow_id`, et retrouver la requête HTTP, le fichier et le flux.

### Traiter une alerte
1. Lire la règle : que cherche-t-elle vraiment ?
2. Quel sens ? Une attaque **vers** un serveur est courante ; une alerte **partant** d'un poste interne est plus grave.
3. Regrouper par `flow_id` ; le serveur a-t-il répondu 200 ou 404 ?
4. La machine visée utilise-t-elle ce logiciel ?
5. Conclure et noter : vrai, faux, à régler.

### Dépannage
| Symptôme | Cause probable | Vérification |
|---|---|---|
| Aucune alerte | `HOME_NET` faux, mauvaise interface | `suricata -T`, événements `flow` présents ? |
| Aucune requête HTTP vue | Trafic à sens unique sur le port miroir | Capture : les deux sens sont-ils là ? |
| Règle muette sur une capture | Sommes de contrôle fausses | `-k none` |
| Paquets perdus | Machine trop faible | Événements `stats`, compteur `capture.kernel_drops` |
| Règle refusée | `;` manquant, `sid` en double | `suricata -T -S regle.rules` |

### De la carte à l'alerte
```text
Capture ─> Décodage ─> Flux ─> Réassemblage TCP ─> Protocole ─> Détection ─> Sortie
(af-packet)            (flow_id)                   (http, dns…)  (règles)    (eve.json)
```
| Mode d'exécution | Principe [S11] | Usage |
|---|---|---|
| `workers` | Chaque fil fait tout le trajet, la carte répartit les flux | **Production**, le plus rapide en général |
| `autofp` | Des fils capturent, d'autres analysent | Fichiers de capture, certaines coupures `NFQUEUE` |
| `single` | Un seul fil | Mise au point, résultat **reproductible** |

**En IDS et en IPS, TCP n'est pas inspecté au même moment** : en IDS, les données sont examinées une fois accusées ; en IPS, tout de suite, dans une fenêtre glissante [S12].

### Le motif rapide
Comme Snort, Suricata trie d'abord les règles sur **un seul motif** chacune, choisi automatiquement. `fast_pattern;` impose un autre `content` ; ici, c'est une option séparée, alors que Snort 3 l'écrit dans le `content` [S13].
```bash
suricata --engine-analysis -S mes.rules -l analyse/      # rules_fast_pattern.txt, rules_analysis.txt
```
Une règle **sans motif rapide** est évaluée sur tout le trafic du protocole : acceptable pour une liste de domaines DNS, pas pour du TCP brut.

### Transformer avant de comparer
Une transformation se place entre le champ et la comparaison [S14] :

| Transformation | Exemple | Usage |
|---|---|---|
| `to_lowercase` | `dns.query; to_lowercase; dataset:…` | Comparer à une liste |
| `dotprefix` | `dns.query; dotprefix; content:".exemple.test"; endswith;` | Domaine **et** sous-domaines, sans attraper `faux-exemple.test` |
| `url_decode` | `http.uri; url_decode; content:"../";` | Contournement par encodage |
| `compress_whitespace`, `strip_whitespace` | | Espaces ajoutés |
| `to_md5`, `to_sha1`, `to_sha256` | | Comparer une empreinte |
| `xor` | | Trafic masqué par une clé fixe |

### Mémoriser entre paquets, flux et machines
| Mot-clé | Portée | Exemple |
|---|---|---|
| `flowbits` | Une connexion | « Cette connexion a demandé une image » |
| `flowint` | Un compteur par connexion | Troisième échec dans la même session |
| `xbits` | Une **machine**, avec durée | « Ce poste a téléchargé un programme il y a moins d'une heure » [S15] |

`flowbits:noalert` (ou `noalert`) marque sans alerter. **Un `xbits` lu avant d'avoir été écrit ne vaut rien :** avec plusieurs fils, l'ordre entre deux connexions n'est pas garanti lors d'une relecture rapide. Constaté à la préparation de l'exercice : l'alerte de corrélation a manqué dans l'un des essais ; elle est stable avec `--runmode single`.

### Listes de milliers d'indicateurs : `dataset`
Une règle par domaine ne tient pas à l'échelle. Un `dataset` compare un champ à une liste entière [S16] :

| Commande | Effet |
|---|---|
| `dataset:isset,nom,type string,load liste.lst` | Alerter si la valeur **est** dans la liste |
| `dataset:isnotset,…` | Alerter si elle n'y est **pas** : liste blanche |
| `dataset:set,nom,type string,state vus.lst` | Apprendre : alerter à la **première** apparition |
| `datarep:nom,>,50,…` | Valeur accompagnée d'une note |

Types : `string`, `md5`, `sha256`, `ipv4`, `ip`. **Piège :** dans le fichier, les valeurs de type `string` sont en **Base64**, une par ligne :
```bash
printf 'commande.exemple.test' | base64 >> domaines.lst     # printf, et non echo : pas de retour à la ligne
```
La version de développement ajoute `match subdomain` [S16] ; avec la 7.0, la comparaison est exacte.

### Fichiers transportés
Suricata reconstitue les fichiers de HTTP, SMTP, FTP, NFS, SMB et HTTP/2 [S17].

| Mot-clé | Usage |
|---|---|
| `file.data; content:"MZ"; startswith;` | Contenu réel, quel que soit le nom |
| `filemagic:"executable for MS Windows"` | Type reconnu par `libmagic` |
| `fileext:"iso"`, `file.name` | Nom annoncé |
| `filesize:>1MB` | Taille |
| `filesha256:liste.txt` | Empreintes connues |
| `filestore` | **Garder une copie** : à réserver à quelques règles, dossier isolé |

Comparer **type annoncé et contenu réel** est plus solide qu'une liste d'extensions : l'exercice 2 le montre.

### Voir dans TLS sans déchiffrer
| Mot-clé | Ce qu'il lit |
|---|---|
| `tls.sni` | Nom demandé |
| `tls.cert_subject`, `tls.cert_issuer`, `tls.cert_serial` | Certificat, en TLS 1.2 et avant |
| `tls_cert_expired` | Certificat périmé |
| `tls.version:1.0` | Version ancienne |
| `ja3.hash`, `ja4.hash` | Empreinte du client ; à activer dans la configuration |

**En TLS 1.3, le certificat est chiffré** : les règles sur `tls.cert_…` ne voient plus rien. Restent le nom demandé, l'empreinte du client, l'adresse et le volume.

### Protocoles industriels
| Protocole | Mots-clés | Exemple |
|---|---|---|
| Modbus | `modbus:` | `modbus: access write holding;` toute écriture de registre [S18] |
| Modbus | | `modbus: access write holding, address 16, value >90;` valeur hors limite |
| DNP3 | `dnp3_func`, `dnp3_ind`, `dnp3_obj`, `dnp3.data` | |
| EtherNet/IP | `enip_command`, `cip_service` | Analyse à activer aussi |

Dans la configuration du paquet Debian, l'analyse Modbus est **désactivée** : une règle `alert modbus` est refusée avec le message « protocol "modbus" cannot be used ». Activer `app-layer.protocols.modbus.enabled: yes`, et `stream.reassembly.depth: 0`, car une connexion Modbus reste ouverte très longtemps [S18]. Voir [[Modbus_securite]].

### Passer en blocage sans casser
1. **Simuler** sur une capture : `suricata -r c.pcap -S blocage.rules --simulate-ips` ; dans `eve.json`, `alert.action` vaut `blocked`.
2. Choisir les règles : `drop-conf` de `suricata-update` transforme des `alert` en `drop` par numéro ou groupe.
3. Placer Suricata en coupure entre deux interfaces (`af-packet`, `copy-mode: ips`).
4. Décider du comportement **en cas de surcharge** : les politiques d'exception.

| Politique d'exception [S19] | Effet quand Suricata ne peut plus suivre |
|---|---|
| `drop-flow` | Couper la connexion ; **valeur par défaut en IPS** |
| `pass-flow` | Laisser passer sans inspecter |
| `bypass` | Ne plus analyser ce flux |
| `ignore` | Continuer comme si de rien n'était |

Bloquer ou laisser passer en cas de surcharge est un **choix de l'entreprise** : disponibilité ou protection. Il doit être écrit avant l'incident, pas découvert pendant.

### Gérer les règles
| Commande | Effet |
|---|---|
| `suricata-update list-sources` | Sources disponibles |
| `suricata-update enable-source et/open` | Activer une source |
| `suricata-update --disable-conf …`, `--drop-conf …` | Retirer, bloquer |
| `suricatasc -c ruleset-reload-nonblocking` | Recharger **sans coupure** [S20] |
| `suricatasc -c ruleset-stats` / `ruleset-failed-rules` | Règles chargées / en échec : à vérifier après chaque mise à jour |
| `suricatasc -c "iface-stat eth0"` | Paquets reçus et perdus |
| `suricata --dump-config` | Configuration réellement lue |

### Surveiller la sonde elle-même
| Compteur | Lecture |
|---|---|
| `capture.kernel_drops` | Paquets perdus avant l'analyse [S21] : viser moins de 1 % (avis) |
| `tcp.reassembly_gap` | Trous dans les connexions : pertes, ou port miroir saturé [S21] |
| `decoder.invalid` | Trames illisibles : tunnel non géré, capture tronquée |
| `flow.memuse`, `*.memcap` | Mémoire : limite atteinte, donc analyse incomplète |

```bash
jq -r 'select(.event_type=="stats").stats | [.capture.kernel_packets, .capture.kernel_drops, .tcp.reassembly_gap] | @tsv' eve.json | tail -1
```
**Preuve de vie :** déclencher chaque jour une alerte de test connue. Une sonde muette ressemble à un réseau tranquille.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Sonde mal placée | Trafic interne jamais vu | Sonde aux passages entre zones : [[Segmentation_et_zones]] |
| Trafic chiffré | Contenu invisible | Croiser avec [[EDR_et_antivirus]] et les journaux des serveurs |
| Règles jamais mises à jour | Attaques récentes ignorées | `suricata-update` quotidien [S7] |
| Trop d'alertes | Plus personne ne regarde | Traiter les dix plus fréquentes chaque semaine |
| Règle `drop` trop large | Coupure de service | Essai en `alert` d'abord |
| Sonde attaquée | Elle lit tout le trafic | Interface d'écoute sans adresse, administration à part |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| `HOME_NET` réglé, puis règle de test déclenchée volontairement | Essentiel | Recommandation | [S9] |
| Mise à jour automatique des règles | Essentiel | Recommandation | [S7] |
| `eve.json` envoyé vers le SIEM | Renforcé | Avis | [S6] |
| Pertes de paquets surveillées | Renforcé | Avis | — |
| Blocage activé règle par règle, après observation | Renforcé | Avis | [S8] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y suricata jq python3-venv
python3 -m venv /opt/ot && /opt/ot/bin/pip install scapy
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

Objectif : cinq règles, appliquées à une capture fabriquée.

**`labo.rules`**
```text
alert http any any -> $HOME_NET any (msg:"LAB page d'administration demandee"; flow:established,to_server; http.uri; content:"/admin"; startswith; classtype:web-application-activity; sid:1000001; rev:1;)
alert http any any -> $HOME_NET any (msg:"LAB outil curl"; flow:established,to_server; http.user_agent; content:"curl/"; startswith; threshold:type limit, track by_src, count 1, seconds 60; sid:1000002; rev:1;)
alert dns any any -> any any (msg:"LAB nom DNS anormalement long"; dns.query; bsize:>50; sid:1000003; rev:1;)
alert tcp any any -> $HOME_NET any (msg:"LAB balayage de ports"; flow:to_server,not_established; flags:S,CE; threshold:type both, track by_src, count 20, seconds 10; classtype:attempted-recon; sid:1000004; rev:1;)
alert tcp any any -> $HOME_NET 23 (msg:"LAB telnet en clair"; flow:to_server; flags:S,CE; sid:1000005; rev:1;)
```
**`capture.py`**
```python
# fabrique lab.pcap sans rien émettre
from scapy.all import *
C, S = "10.20.0.5", "10.20.0.80"; p = []; t = [1000.0]
def ajoute(*trames):
    for x in trames: x.time = t[0]; t[0] += 0.01; p.append(x)
def http(port, chemin, agent):
    e = lambda **k: Ether(src="02:00:00:00:00:05", dst="02:00:00:00:00:80")/IP(src=C, dst=S)/TCP(sport=port, dport=80, **k)
    r = lambda **k: Ether(src="02:00:00:00:00:80", dst="02:00:00:00:00:05")/IP(src=S, dst=C)/TCP(sport=80, dport=port, **k)
    q = f"GET {chemin} HTTP/1.1\r\nHost: intranet.test\r\nUser-Agent: {agent}\r\n\r\n".encode(); a = b"HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nok"
    ajoute(e(flags="S", seq=100), r(flags="SA", seq=500, ack=101), e(flags="A", seq=101, ack=501), e(flags="PA", seq=101, ack=501)/q,
           r(flags="PA", seq=501, ack=101+len(q))/a, e(flags="FA", seq=101+len(q), ack=501+len(a)), r(flags="FA", seq=501+len(a), ack=102+len(q)), e(flags="A", seq=102+len(q), ack=502+len(a)))
http(40001, "/", "Mozilla/5.0"); http(40002, "/admin/config", "Mozilla/5.0"); http(40003, "/", "curl/8.14.1"); http(40004, "/a", "curl/8.14.1")
ajoute(Ether()/IP(src=C, dst="10.20.0.53")/UDP(sport=5000, dport=53)/DNS(id=1, rd=1, qd=DNSQR(qname="x"*60 + ".exemple.test")))
for port in range(20, 45): ajoute(Ether()/IP(src="10.20.0.66", dst=S)/TCP(sport=50000, dport=port, flags="S"))
wrpcap("lab.pcap", p); print(len(p), "trames")
```
```bash
python3 capture.py 2>/dev/null
suricata -T -S labo.rules -l . 2>&1 | tail -1
suricata -r lab.pcap -S labo.rules -l . -k none --set vars.address-groups.HOME_NET="[10.20.0.0/24]" >/dev/null 2>&1
jq -r 'select(.event_type=="alert") | [.alert.signature_id, .alert.signature, .src_ip, (.dest_port|tostring)] | @tsv' eve.json | sort
echo "-- HTTP"; jq -r 'select(.event_type=="http") | [.src_ip, .http.url, .http.http_user_agent, (.http.status|tostring)] | @tsv' eve.json | sort
```
**Résultat obtenu lors de l'essai**
```text
58 trames
i: suricata: Configuration provided was successfully loaded. Exiting.
1000001	LAB page d'administration demandee	10.20.0.5	80
1000002	LAB outil curl	10.20.0.5	80
1000003	LAB nom DNS anormalement long	10.20.0.5	53
1000004	LAB balayage de ports	10.20.0.66	43
1000005	LAB telnet en clair	10.20.0.66	23
-- HTTP
10.20.0.5	/	Mozilla/5.0	200
10.20.0.5	/	curl/8.14.1	200
10.20.0.5	/a	curl/8.14.1	200
10.20.0.5	/admin/config	Mozilla/5.0	200
```
**Questions**
1. Il y a deux requêtes `curl`, mais une seule alerte. Pourquoi ?
2. La règle 1000004 se déclenche-t-elle au premier port balayé ?
3. Mettre `HOME_NET` à `[192.168.0.0/16]` et relancer : quelle alerte reste-t-il ?

*Réponses :* 1. `threshold:type limit` : une par source et par minute. 2. Non, au vingtième. 3. Seule la 1000003, qui n'utilise pas `HOME_NET`.

### Exercice 2 : relier trois signaux faibles
Un poste télécharge un **programme déguisé en image**, contacte un domaine connu, puis envoie un gros fichier. Un second poste demande le même domaine, sans rien télécharger. Rien n'est émis.

**`scenario.py`**
```python
# fabrique scenario.pcap : un poste télécharge un programme déguisé en image, puis contacte un domaine connu ; rien n'est émis
from scapy.all import *
P, Q, W, D = "10.20.0.5", "10.20.0.7", "192.0.2.80", "10.20.0.53"; p = []; t = [1000.0]; n = [40000]
def go(x, dt=.01): t[0] += dt; x.time = t[0]; p.append(x)
def http(src, methode, chemin, reponse=b"ok", corps=b""):
    n[0] += 1; E = Ether(src="02:00:00:00:00:05", dst="02:00:00:00:00:80"); F = Ether(src="02:00:00:00:00:80", dst="02:00:00:00:00:05")
    e = lambda f, s, a, d=b"": go(E/IP(src=src, dst=W)/TCP(sport=n[0], dport=80, flags=f, seq=s, ack=a)/d)
    r = lambda f, s, a, d=b"": go(F/IP(src=W, dst=src)/TCP(sport=80, dport=n[0], flags=f, seq=s, ack=a)/d)
    q = f"{methode} {chemin} HTTP/1.1\r\nHost: images.exemple.test\r\nUser-Agent: Mozilla/5.0\r\nContent-Length: {len(corps)}\r\n\r\n".encode() + corps
    a = f"HTTP/1.1 200 OK\r\nContent-Type: image/jpeg\r\nContent-Length: {len(reponse)}\r\n\r\n".encode() + reponse
    e("S", 0, 0); r("SA", 0, 1); e("A", 1, 1); s, k = 1, 1
    for i in range(0, len(q), 1400): e("PA", s, k, q[i:i+1400]); s += len(q[i:i+1400]); r("A", k, s)
    for i in range(0, len(a), 1400): r("PA", k, s, a[i:i+1400]); k += len(a[i:i+1400]); e("A", s, k)
    e("FA", s, k); r("FA", k, s+1); e("A", s+1, k+1)
def dns(src, nom): go(Ether()/IP(src=src, dst=D)/UDP(sport=random.randrange(20000, 60000), dport=53)/DNS(id=1, rd=1, qd=DNSQR(qname=nom)))
random.seed(1); jpg = b"\xff\xd8\xff\xe0" + b"\0" * 2000; exe = b"MZ" + b"\x90" * 3000
http(Q, "GET", "/vacances.jpg", jpg); dns(Q, "intranet.test")                       # poste sain
dns(Q, "commande.exemple.test")                                                      # domaine de la liste, seul
http(P, "GET", "/facture.jpg", exe); dns(P, "commande.exemple.test")                 # déguisement, puis domaine : à rapprocher
http(P, "POST", "/depot", corps=b"A" * 60000)                                        # gros envoi vers l'extérieur
wrpcap("scenario.pcap", p); print(len(p), "trames")
```
**`scenario.rules`**
```text
# 1. mémoriser la demande d'une image, sans alerter
alert http $HOME_NET any -> any any (msg:"LAB image demandee"; flow:established,to_server; http.uri; content:".jpg"; endswith; flowbits:set,lab.image; flowbits:noalert; sid:1000101; rev:1;)
# 2. la réponse commence par « MZ » : programme Windows ; marquer le poste une heure
alert http any any -> $HOME_NET any (msg:"LAB programme deguise en image"; flow:established,to_client; flowbits:isset,lab.image; file.data; content:"MZ"; startswith; xbits:set,lab.poste,track ip_dst,expire 3600; classtype:trojan-activity; sid:1000102; rev:1;)
# 3. domaine présent dans la liste
alert dns $HOME_NET any -> any any (msg:"LAB domaine de la liste"; dns.query; to_lowercase; dataset:isset,lab-domaines,type string,load domaines.lst; sid:1000103; rev:1;)
# 4. même domaine, depuis un poste déjà marqué par la règle 2
alert dns $HOME_NET any -> any any (msg:"LAB poste probablement compromis"; dns.query; to_lowercase; dataset:isset,lab-domaines,type string,load domaines.lst; xbits:isset,lab.poste,track ip_src; priority:1; sid:1000104; rev:1;)
```
**`scenario.sh`**
```bash
python3 scenario.py 2>/dev/null
printf 'commande.exemple.test' | base64 > domaines.lst; cat domaines.lst
H='--set vars.address-groups.HOME_NET=[10.20.0.0/24]'
s() { rm -rf $1; mkdir $1; suricata -r scenario.pcap -S $2 -l $1 -k none --runmode single $H $3 > $1/sortie.txt 2>&1; }
s ids scenario.rules
echo "== alertes"; jq -r 'select(.event_type=="alert") | [.alert.signature_id, .alert.signature, .src_ip, .dest_ip, .alert.action] | @tsv' ids/eve.json | sort
echo "== fichiers vus"; jq -r 'select(.event_type=="fileinfo") | [.http.http_method, .fileinfo.filename, .http.http_content_type, (.fileinfo.size|tostring)] | @tsv' ids/eve.json | sort -u
echo "== tout sur une alerte (flow_id)"; f=$(jq -r 'select(.alert.signature_id==1000102).flow_id' ids/eve.json | head -1); jq -r "select(.flow_id==$f).event_type" ids/eve.json | sort | uniq -c
echo "== envois de plus de 50 000 octets"; jq -r 'select(.event_type=="flow" and .flow.bytes_toserver>50000) | [.src_ip,.dest_ip,(.flow.bytes_toserver|tostring)] | @tsv' ids/eve.json
echo "== essai en blocage simulé"; sed 's/^alert http any/drop http any/' scenario.rules > blocage.rules; s ips blocage.rules --simulate-ips
jq -r 'select(.event_type=="alert") | [.alert.signature_id, .alert.action] | @tsv' ips/eve.json | sort | uniq -c
echo "== motif rapide de chaque règle"; mkdir -p an; suricata --engine-analysis -S scenario.rules -l an $H >/dev/null 2>&1; jq -r '[.id, (.mpm.buffer // "aucun"), (.mpm.pattern // "-")] | @tsv' an/rules.json | sort -u
```
```bash
bash scenario.sh      # à lancer en root, avec suricata, jq et python3-scapy
```
**Résultat obtenu lors de l'essai**
```text
123 trames
Y29tbWFuZGUuZXhlbXBsZS50ZXN0
== alertes
1000102	LAB programme deguise en image	192.0.2.80	10.20.0.5	allowed
1000103	LAB domaine de la liste	10.20.0.5	10.20.0.53	allowed
1000103	LAB domaine de la liste	10.20.0.7	10.20.0.53	allowed
1000104	LAB poste probablement compromis	10.20.0.5	10.20.0.53	allowed
== fichiers vus
GET	/facture.jpg	image/jpeg	3002
GET	/vacances.jpg	image/jpeg	2004
POST	/depot	image/jpeg	2
POST	/depot	image/jpeg	60000
== tout sur une alerte (flow_id)
      1 alert
      1 fileinfo
      1 flow
      1 http
== envois de plus de 50 000 octets
10.20.0.5	192.0.2.80	62691
== essai en blocage simulé
      1 1000102	blocked
      2 1000103	allowed
      1 1000104	allowed
== motif rapide de chaque règle
1000101	http_uri	.jpg
1000102	file_data	MZ
1000103	aucun	-
1000104	aucun	-
```
**Questions**
1. Le serveur annonce `image/jpeg`. Qu'est-ce qui trahit le fichier ?
2. Les deux postes ont demandé le même domaine. Lequel traiter d'abord, et pourquoi ?
3. L'envoi de 60 000 octets n'a déclenché aucune règle. Comment le voit-on quand même ?
4. En blocage simulé, seule la 1000102 bloque. Pourquoi ne pas tout mettre en `drop` ?

*Réponses :* 1. Ses deux premiers octets, `MZ`, propres aux programmes Windows. 2. `10.20.0.5` : la règle 1000104 combine programme reçu **et** domaine. 3. L'événement `flow` garde les volumes de chaque connexion, avec ou sans alerte. 4. Une liste de domaines contient des erreurs : l'observer d'abord ; un programme déguisé, lui, n'a pas d'usage légitime.

## Fiches liées
- [[Guide_Snort]]
- [[Guide_Wireshark]]
- [[SIEM_et_cas_d_usage]]
- [[Segmentation_et_zones]]
- [[Guide_Wazuh]]
- [[Guide_Zeek]]
- [[Guide_CrowdSec]]

## Sources
- [S1] *Suricata - Rules Format*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/rules/intro.html
- [S2] *Suricata - Meta Keywords*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/rules/meta.html
- [S3] *Suricata - Flow Keywords*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/rules/flow-keywords.html
- [S4] *Suricata - HTTP Keywords*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/rules/http-keywords.html
- [S5] *Suricata - Thresholding Keywords*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/rules/thresholding.html
- [S6] *Suricata - Eve JSON Output*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/output/eve/eve-json-output.html
- [S7] *Rule Management with Suricata-Update*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/rule-management/suricata-update.html
- [S8] *Setting up IPS/inline for Linux*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/ips/setting-up-ipsinline-for-linux.html
- [S9] *Suricata - Quickstart guide*, OISF, version page consultée, 2026-12-26 — https://docs.suricata.io/en/latest/quickstart.html
- [S10] *Suricata - Download*, OISF, version 8.0.9, 2026-12-15 — https://suricata.io/download/
- [S11] *Suricata - Runmodes*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/performance/runmodes.html
- [S12] *Suricata - IPS Concept*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/ips/ips-concept.html
- [S13] *Suricata - Prefiltering Keywords*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/rules/prefilter-keywords.html
- [S14] *Suricata - Transformations*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/rules/transforms.html
- [S15] *Suricata - Xbits Keyword*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/rules/xbits.html
- [S16] *Suricata - Datasets*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/rules/datasets.html
- [S17] *Suricata - File Extraction*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/file-extraction/file-extraction.html
- [S18] *Suricata - Modbus Keyword*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/rules/modbus-keyword.html
- [S19] *Suricata - Exception Policies*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/configuration/exception-policies.html
- [S20] *Suricata - Interacting via Unix Socket*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/unix-socket.html
- [S21] *Suricata - Statistics*, OISF, version page consultée, 2026-12-27 — https://docs.suricata.io/en/latest/performance/statistics.html
