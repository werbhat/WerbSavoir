---
id: SAV-12-010
titre: Analyser le trafic OT avec Wireshark
domaine: 12_Protocoles_OT
sous_domaine: Vue_d_ensemble
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)"
    organisme: NIST
    version: "Rev. 3"
    date: 2023-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "dumpcap - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/dumpcap.html
  - titre: "tshark - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "Display Filter Reference - Modbus"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/m/modbus.html
  - titre: "Display Filter Reference - S7 Communication"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/s/s7comm.html
  - titre: "Display Filter Reference - PROFINET DCP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/p/pn_dcp.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Analyser le trafic OT avec Wireshark

## L'essentiel en 3 lignes
- En OT, on **écoute sans émettre** : TAP ou port miroir, jamais de scan improvisé sur une installation en service.
- Le trafic industriel est **régulier** : on apprend la normale, puis on cherche l'écart.
- Trois questions suffisent souvent : **qui parle à qui, qui écrit, et à quelle cadence ?**

## Fonctionnement
### Avant de capturer
- [ ] Autorisation **écrite** de l'exploitant, périmètre et durée
- [ ] Interlocuteur d'exploitation prévenu et joignable
- [ ] Point de capture choisi sur le schéma réseau
- [ ] Portable dédié, à jour, **sans adresse IP** sur la carte de capture
- [ ] Heure synchronisée, voir [[NTP_synchronisation_horaire]]
- [ ] Disque chiffré : une capture contient plans, commandes, parfois des mots de passe

### TAP ou port miroir
| | TAP | Port miroir (SPAN) |
|---|---|---|
| Installation | **Coupe le lien** quelques secondes : à planifier | Sans coupure, par configuration |
| Fidélité | Tout, y compris les erreurs | Peut **perdre** des trames si le port sature |
| Risque | Matériel sur le lien | Erreur de configuration du commutateur |
| Usage | Lien critique, surveillance durable | Diagnostic ponctuel |

Le NIST cite ces deux moyens pour la surveillance **passive** [S1].

### Où se placer
| Question | Point de capture |
|---|---|
| Que passe-t-il entre IT et OT ? | Pare-feu ou DMZ |
| Qui commande les automates ? | Commutateur de supervision |
| Pourquoi cette machine s'arrête-t-elle ? | **Dans la cellule** : PROFINET, GOOSE et EtherCAT n'en sortent pas |

### Capturer sans saturer le disque
```bash
# carte sans adresse, muette
ip addr flush dev eth1 && ip link set eth1 up && sysctl -w net.ipv6.conf.eth1.disable_ipv6=1
# anneau de 20 fichiers de 100 Mo : les plus anciens sont écrasés
dumpcap -i eth1 -b filesize:100000 -b files:20 -w /captures/ligne3.pcapng
```
`filesize` est exprimé en **kilo-octets** [S3]. Avec l'interface graphique, désactiver la **résolution des noms** : elle envoie des requêtes DNS ; en ligne de commande, `-n`.

### Filtres : ne pas confondre
| | Filtre de **capture** | Filtre d'**affichage** |
|---|---|---|
| Quand | Avant : ce qui est écarté est **perdu** | Après, réversible |
| Syntaxe | `tcp port 502` | `tcp.port == 502` |

| Protocole | Capture | Affichage |
|---|---|---|
| Modbus TCP | `tcp port 502` | `modbus` |
| S7comm, MMS | `tcp port 102` | `s7comm`, `mms` |
| OPC UA | `tcp port 4840` | `opcua` |
| IEC 104 | `tcp port 2404` | `iec60870_104` |
| DNP3 | `port 20000` | `dnp3` |
| EtherNet/IP | `port 44818 or udp port 2222` | `enip`, `cip` |
| BACnet/IP | `udp port 47808` | `bvlc`, `bacapp` |
| PROFINET | `ether proto 0x8892` | `pn_rt`, `pn_dcp` |
| GOOSE, SV | `ether proto 0x88b8 or ether proto 0x88ba` | `goose`, `sv` |
| EtherCAT | `ether proto 0x88a4` | `ecat` |

**Piège des VLAN :** si les trames portent une étiquette 802.1Q, `tcp port 502` ne trouve **rien**. Utiliser `vlan and tcp port 502`.

**Port inhabituel :** Wireshark ne reconnaît pas Modbus sur 5020. Forcer le décodage : `-d tcp.port==5020,mbtcp`.

### La méthode en six étapes
1. **Quels protocoles ?** `tshark -n -r f.pcap -q -z io,phs`
2. **Qui parle à qui ?** `tshark -n -r f.pcap -q -z conv,ip`
3. **Qui donne des ordres ?** Celui qui envoie vers le port du service est le client.
4. **Qui écrit ?** Filtres du tableau suivant.
5. **À quelle cadence ?** Écart entre deux demandes identiques.
6. **Quoi de neuf ?** Comparer à une capture de référence.

### Les ordres, protocole par protocole
| Protocole | Écritures et commandes |
|---|---|
| Modbus | `modbus.func_code in {5,6,15,16,21,22,23}` |
| S7comm | `s7comm.param.func in {0x05,0x1a,0x1b,0x1c,0x28,0x29}` |
| PROFINET | `pn_dcp.service_id == 4` |
| DNP3 | `dnp3.al.func in {2,3,4,5,6,13,14,18}` |
| IEC 104 | `iec60870_asdu.typeid >= 45 && iec60870_asdu.typeid <= 64` |
| OPC UA en clair | `opcua.servicenodeid.numeric == 673` |

### La ligne de base
Capturer pendant un cycle **complet** : production, changement d'équipe, arrêt, sauvegarde nocturne. Une heure en pleine production ne montre ni la sauvegarde du dimanche ni la maintenance.

| À noter | Exemple |
|---|---|
| Couples source, destination, fonction | Supervision → automate 1, lecture |
| Période et variation | 1,000 s, ±2 ms |
| Temps de réponse habituel | 4 ms |
| Événements rares mais normaux | Synchronisation horaire à 3 h |

### Interpréter les défauts réseau
| Observation | Filtre | Piste |
|---|---|---|
| Retransmissions | `tcp.analysis.retransmission` | Lien, saturation |
| Fenêtre à zéro | `tcp.analysis.zero_window` | Équipement débordé |
| Réinitialisations | `tcp.flags.reset == 1` | Service arrêté, trop de connexions |
| Même IP, deux MAC | `arp.duplicate-address-detected` | Doublon ou usurpation |
| « Previous segment not captured » | – | Souvent la **capture** qui perd, pas le réseau |

### Après l'analyse
Conserver l'original intact avec son empreinte, travailler sur une copie, noter lieu, heure et outil : voir [[Preservation_des_preuves]]. Supprimer les captures dès qu'elles ne servent plus.

## Risques et attaques
**Risques de l'analyse elle-même**
- **Scan actif** : des équipements anciens peuvent se bloquer. Le NIST demande de distinguer méthode active et passive, et d'évaluer l'effet d'un scan sur l'OT [S1].
- **Portable infecté** branché dans la cellule : le remède devient la porte d'entrée.
- **Boucle ou doublon d'adresse** créés en branchant le poste.
- **Capture perdue ou volée** : elle décrit l'installation à un attaquant.

**Ce que l'écoute ne voit pas**
- Les flux chiffrés, sauf adresses, volumes et cadence.
- Les liaisons série et ce qui reste derrière un autre commutateur.
- Une commande malveillante **identique** à une commande normale, venant du bon poste.

Wireshark décode des données non fiables : le garder à jour et ne pas l'exécuter en administrateur ; seul `dumpcap` a besoin des droits de capture.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Autorisation écrite et accord de l'exploitation avant toute capture | Essentiel | Avis | — |
| Surveillance passive par TAP ou port miroir | Essentiel | Recommandation | [S1] |
| Aucun scan actif en production sans essai et accord | Essentiel | Recommandation | [S1] |
| Poste de capture dédié au système industriel (R189) | Renforcé | Recommandation | [S2] |
| Captures chiffrées et supprimées après usage | Renforcé | Avis | — |
| Sondes de détection sur les interconnexions (R139, R211) | Renforcé | Recommandation | [S2] |
| Corréler avec les journaux des équipements (R210) | Élevé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark
python3 -m venv /opt/ot && /opt/ot/bin/pip install scapy
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

Objectif : appliquer la méthode à une minute de trafic **fabriqué**, qui cache une anomalie et une lenteur.

**`trafic.py`**
```python
import struct, random
from scapy.all import Ether, IP, TCP, UDP, ARP, Raw, wrpcap
random.seed(1); P, t, seq = [], 0.0, {}
def tcp(src, dst, sport, dport, data, quand):
    k = (src, sport, dst); seq.setdefault(k, 1000)
    p = Ether(src="02:00:00:00:00:%02x" % int(src.split(".")[3]), dst="02:00:00:00:00:%02x" % int(dst.split(".")[3])) / IP(src=src, dst=dst) / TCP(sport=sport, dport=dport, flags="PA", seq=seq[k], ack=1) / Raw(data)
    seq[k] += len(data); p.time = quand; P.append(p)
def modbus(client, serveur, sport, trans, pdu, rep, quand, delai=0.004):
    h = lambda b: struct.pack(">HHHB", trans, 0, len(b) + 1, 1) + b
    tcp(client, serveur, sport, 502, h(pdu), quand); tcp(serveur, client, 502, sport, h(rep), quand + delai)
for i in range(60):                                   # la supervision lit deux automates chaque seconde
    for n, a in enumerate(("192.168.20.10", "192.168.20.11")):
        modbus("192.168.10.21", a, 50000 + n, i, struct.pack(">BHH", 3, 0, 2), struct.pack(">BB2H", 3, 4, 215 + i % 5, 600),
               1000 + i + n * 0.1 + random.uniform(0, 0.003), 0.25 if (n, i) == (1, 40) else 0.004)
w = struct.pack(">BHH", 6, 1, 900)
modbus("192.168.10.66", "192.168.20.10", 51000, 1, struct.pack(">BHH", 3, 0, 10), bytes([0x83, 2]), 1030.4)
modbus("192.168.10.66", "192.168.20.10", 51000, 2, w, w, 1031.4)
wrpcap("ot.pcap", sorted(P, key=lambda p: p.time))
```

**`ligne_base.py`**
```python
import subprocess, statistics, collections
def champs(filtre, *c):
    a = ["tshark", "-n", "-r", "ot.pcap", "-Y", filtre, "-T", "fields"] + [x for f in c for x in ("-e", f)]
    return [l.split("\t") for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines()]
dem = champs("modbus && tcp.dstport==502", "frame.time_relative", "ip.src", "ip.dst", "modbus.func_code")
base = {tuple(d[1:]) for d in dem if float(d[0]) < 20}          # apprentissage : 20 premières secondes
print("ligne de base :", *sorted(base), sep="\n  ")
for t, *k in dem:
    if float(t) >= 20 and tuple(k) not in base: print(f"ÉCART à t={float(t):.1f} s :", *k)
h = collections.defaultdict(list)
for t, *k in dem: h[tuple(k)].append(float(t))
for k, v in h.items():
    e = [b - a for a, b in zip(v, v[1:])]
    if len(e) > 5: print("période", *k, f": {statistics.mean(e):.3f} s, écart-type {statistics.pstdev(e) * 1000:.1f} ms")
```

```bash
python3 trafic.py
tshark -n -r ot.pcap -q -z io,phs 2>/dev/null
tshark -n -r ot.pcap -q -z conv,ip 2>/dev/null
tshark -n -r ot.pcap -Y "modbus.func_code in {5,6,15,16} && tcp.dstport==502" 2>/dev/null
tshark -n -r ot.pcap -Y "modbus.response_time > 0.1" -T fields -e frame.time_relative -e ip.src -e modbus.response_time 2>/dev/null
python3 ligne_base.py
```
**Résultat obtenu lors de l'essai (extrait)**
```text
40.351216000  192.168.20.11  0.250000000
ligne de base :
  ('192.168.10.21', '192.168.20.10', '3')
  ('192.168.10.21', '192.168.20.11', '3')
ÉCART à t=30.4 s : 192.168.10.66 192.168.20.10 3
ÉCART à t=31.4 s : 192.168.10.66 192.168.20.10 6
période 192.168.10.21 192.168.20.10 3 : 1.000 s, écart-type 1.4 ms
```
**Questions**
1. Racontez l'incident : que fait `192.168.10.66`, dans quel ordre ?
2. Un seul automate a répondu lentement, une fois. Alerte de sécurité ou de maintenance ?
3. Pourquoi l'apprentissage sur 20 secondes serait-il insuffisant en réalité ?

*Réponses :* 1. Il tente de lire 10 registres, reçoit un refus, puis écrit 900 dans le registre 1. 2. Maintenance d'abord. 3. Il manquerait les opérations rares mais normales : fausses alertes assurées.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[Modbus_securite]]
- [[S7comm_securite]]
- [[PROFINET_securite]]
- [[Preservation_des_preuves]]
- [[SIEM_et_cas_d_usage]]
- [[Monter_un_laboratoire_isole]]
- [[Wireshark_OT_profil_et_methode]]
- [[Wireshark_PROFINET]]
- [[Wireshark_IEC_104]]
- [[Wireshark_IEC_61850]]
- [[Wireshark_BACnet]]
- [[Wireshark_OPC_UA]]
- [[Wireshark_EtherCAT]]
- [[Wireshark_MQTT]]
- [[Wireshark_FINS]]
- [[Wireshark_HART_IP]]
- [[Ports_des_systemes_industriels]]

## Sources
- [S1] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S2] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S3] *dumpcap - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/dumpcap.html
- [S4] *tshark - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *Display Filter Reference: Modbus*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/m/modbus.html
- [S6] *Display Filter Reference: S7 Communication*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/s/s7comm.html
- [S7] *Display Filter Reference: PROFINET DCP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/p/pn_dcp.html
