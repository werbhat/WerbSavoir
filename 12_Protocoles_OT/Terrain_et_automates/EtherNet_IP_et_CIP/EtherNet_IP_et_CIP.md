---
id: SAV-12-013
titre: EtherNet/IP et CIP
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/EtherNet_IP_et_CIP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "The Common Industrial Protocol and the Family of CIP Networks (PUB00123R1)"
    organisme: ODVA
    version: "R1"
    date: 2016-02
    url: https://www.odva.org/wp-content/uploads/2020/06/PUB00123R1_Common-Industrial_Protocol_and_Family_of_CIP_Networks.pdf
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Display Filter Reference - EtherNet/IP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/e/enip.html
  - titre: "Display Filter Reference - Common Industrial Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/c/cip.html
  - titre: "Overview of CIP Security (PUB00319R2)"
    organisme: ODVA
    version: "R2"
    date: 2026-12-26
    url: https://www.odva.org/wp-content/uploads/2023/07/PUB00319R2_CIP-Security-At-a-Glance.pdf
  - titre: "CIP Security"
    organisme: ODVA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.odva.org/technology-standards/distinct-cip-services/cip-security/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# EtherNet/IP et CIP

## L'essentiel en 3 lignes
- EtherNet/IP transporte **CIP**, un protocole orienté objets, très répandu avec les automates Rockwell. « IP » signifie ici *Industrial Protocol*.
- Deux trafics : messages **explicites** en TCP 44818 (lecture, réglage) et **implicites** en UDP 2222 (entrées-sorties cycliques).
- Sans **CIP Security**, tout poste qui joint l'automate peut lire, écrire et parfois l'arrêter.

## Fonctionnement
### La famille CIP
| Réseau | Support |
|---|---|
| **EtherNet/IP** | Ethernet, TCP et UDP |
| DeviceNet | Bus CAN, voir [[CAN_et_CANopen]] |
| ControlNet | Câble coaxial, ancien |
| CompoNet | Petits capteurs |

Même modèle d'objets sur tous [S1] : c'est l'intérêt de CIP.

### Tout est objet
| Niveau | Exemple | Notation |
|---|---|---|
| Classe | *Identity*, numéro 1 | `0x01` |
| Instance | La première | `1` |
| Attribut | 7, nom du produit | `7` |
| Service | Lire un attribut | `0x0E` |

« Lire le nom de l'appareil » devient : service `0x0E`, classe 1, instance 1, attribut 7.

### Explicite et implicite
| | Explicite | Implicite |
|---|---|---|
| Contenu | Service et objet écrits dans la requête [S1] | Données seules : le sens vient de l'identifiant de connexion [S1] |
| Port | TCP 44818 | UDP 2222 |
| Usage | Réglage, supervision, programmation | Entrées-sorties cycliques |
| Destinataires | Un | Un ou **plusieurs** (diffusion de groupe) |

### Ports
| Port [S2] | Usage |
|---|---|
| TCP et UDP 44818 | Messages explicites, découverte |
| UDP 2222 | Entrées-sorties |
| TCP et UDP **2221** | Version sécurisée : TLS et DTLS |

### Déroulé d'un échange
```text
Poste                                 Automate
  │ ListIdentity (UDP, diffusion)  ──►  qui est là ?
  │ RegisterSession (TCP)          ──►  ouvre une session
  │ ◄── numéro de session
  │ SendRRData + requête CIP       ──►  lire « Vitesse »
  │ ◄── 1450
```
**La session n'est pas une authentification** : l'automate donne un numéro à qui le demande.

### Services à reconnaître
| Code | Service | Vigilance |
|---|---|---|
| `0x01` / `0x0E` | Lire les attributs | Inventaire |
| `0x10` | Écrire un attribut | **Réglage** |
| `0x4C` | Lire une variable (Rockwell) | Normal depuis la supervision |
| `0x4D` | Écrire une variable (Rockwell) | **Ordre** |
| `0x05` | Réinitialiser | **Critique** |
| `0x06` / `0x07` | Démarrer / arrêter | **Critique** |
| `0x54` | *Forward Open* : ouvrir une connexion | Normal au démarrage |

Un même numéro peut changer de sens selon la classe visée : toujours lire **service et classe ensemble**.

### Filtres Wireshark
| Besoin | Filtre |
|---|---|
| Tout EtherNet/IP | `enip` [S3] |
| Découverte | `enip.command == 0x0063` |
| Écriture de variable | `cip.service == 0x4d` [S4] |
| Arrêt, démarrage, remise à zéro | `cip.service in {0x05, 0x06, 0x07}` |
| Erreurs | `cip.genstat != 0` |
| Entrées-sorties | `udp.port == 2222` |

### Diagnostic
| Symptôme | Cause fréquente |
|---|---|
| Automate visible par `ping`, pas par le logiciel | Port 44818 filtré |
| Entrées-sorties qui décrochent | Diffusion de groupe non maîtrisée : activer l'écoute IGMP sur les commutateurs |
| Réseau lent partout | Idem : la diffusion inonde tous les ports |
| Connexion refusée | Nombre de connexions de l'automate atteint |

## Risques et attaques
| Menace [S5] | Traduction concrète |
|---|---|
| Session non autorisée | N'importe quel poste envoie des ordres |
| Rejeu | Un ordre capturé est renvoyé plus tard |
| Faux serveur | Un faux automate donne de fausses valeurs |
| Modification en route | Consigne changée |
| Écoute | Recettes et réglages lus |

| Situation à risque | Effet |
|---|---|
| Automate joignable depuis la bureautique | Arrêt possible par simple message |
| Commutateur de façade en position *REM* ou *PROG* | Programme modifiable à distance |
| Découverte ouverte | Modèle, version, numéro de série connus |

### CIP Security
L'ODVA vise un appareil capable de se défendre : refuser un message **modifié**, venu d'un **inconnu**, ou demandant une action **non permise** [S5].

| Apport | Moyen |
|---|---|
| Identité des deux côtés | Certificats X.509 ou clés partagées |
| Intégrité et confidentialité | TLS pour TCP, DTLS pour UDP [S6] |
| Droits par utilisateur | Profil d'authentification des utilisateurs [S6] |

**En pratique** : vérifier la référence **et** la version de micrologiciel de chaque appareil. Dans un parc mixte, un seul appareil ancien oblige à garder une voie non protégée : la confiner.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) ; zone dédiée, refus par défaut (R101, R102) | Essentiel | Recommandation | [S7] |
| Commutateur à clé en position *RUN* en exploitation, clé retirée | Essentiel | Avis | — |
| Adresses autorisées limitées sur l'automate (R162) | Renforcé | Recommandation | [S7] |
| CIP Security sur les équipements compatibles (R155) | Renforcé | Recommandation | [S7] [S6] |
| Diffusion de groupe maîtrisée sur les commutateurs | Essentiel | Avis | — |
| Écritures, arrêts et changements de mode journalisés (R206) | Renforcé | Recommandation | [S7] |
| Sonde de détection sur les interconnexions (R139) | Élevé | Recommandation | [S7] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`enip.py`**
```python
# enip.py : trames EtherNet/IP fabriquées, écrites dans enip.pcap
import struct
from scapy.all import Ether, IP, TCP, UDP, Raw, wrpcap
PC, API = "192.168.20.21", "192.168.20.10"; mac = lambda a: "02:00:00:00:00:%02x" % int(a.split(".")[3])
seq = {}
def tcp(src, dst, d):
    a, b = (40000, 44818) if src == PC else (44818, 40000); n = seq.setdefault((src, dst), 1); seq[src, dst] = n + len(d)
    return Ether(src=mac(src), dst=mac(dst)) / IP(src=src, dst=dst) / TCP(sport=a, dport=b, flags="PA", seq=n, ack=seq.get((dst, src), 1)) / Raw(d)
def enip(cmd, d=b"", s=0): return struct.pack("<HHII8sI", cmd, len(d), s, 0, b"werblab1", 0) + d
def cip(c, s=7): return enip(0x6F, struct.pack("<IHHHHHH", 0, 5, 2, 0, 0, 0xB2, len(c)) + c, s)
tag = lambda n: b"\x91" + bytes([len(n)]) + n + b"\0" * (len(n) % 2)
req = lambda svc, chemin, d=b"": bytes([svc, len(chemin) // 2]) + chemin + d
def syn(src, dst, f, a=0): x, y = (40000, 44818) if src == PC else (44818, 40000); return Ether(src=mac(src), dst=mac(dst)) / IP(src=src, dst=dst) / TCP(sport=x, dport=y, flags=f, seq=0, ack=a)
t = [syn(PC, API, "S"), syn(API, PC, "SA", 1), Ether(src=mac(PC), dst="ff:ff:ff:ff:ff:ff") / IP(src=PC, dst="192.168.20.255") / UDP(sport=40000, dport=44818) / Raw(enip(0x63)),
     tcp(PC, API, enip(0x65, struct.pack("<HH", 1, 0))), tcp(API, PC, enip(0x65, struct.pack("<HH", 1, 0), 7)),
     tcp(PC, API, cip(req(0x0E, b"\x20\x01\x24\x01\x30\x07"))), tcp(API, PC, cip(b"\x8e\0\0\0\x07Automat")),
     tcp(PC, API, cip(req(0x4C, tag(b"Vitesse"), b"\x01\0"))), tcp(API, PC, cip(b"\xcc\0\0\0\xc4\0" + struct.pack("<i", 1450))),
     tcp(PC, API, cip(req(0x4D, tag(b"Vitesse"), b"\xc4\0\x01\0" + struct.pack("<i", 3000)))), tcp(API, PC, cip(b"\xcd\0\0\0")),
     tcp(PC, API, cip(req(0x07, b"\x20\x8e\x24\x01"))),
     Ether(src=mac(API), dst=mac(PC)) / IP(src=API, dst=PC) / UDP(sport=2222, dport=2222) / Raw(struct.pack("<HHHIIHHHI", 2, 0x8002, 8, 0x1234, 1, 0xB1, 6, 1, 42))]
wrpcap("enip.pcap", t)
```

```bash
python3 enip.py
echo "== Lecture"
tshark -n -r enip.pcap -Y "enip || cipio" -T fields -e frame.number -e ip.src -e _ws.col.info 2>/dev/null
echo "== Ordres à surveiller"
tshark -n -r enip.pcap -Y "cip.service in {0x05, 0x06, 0x07, 0x10, 0x4d} && ip.dst == 192.168.20.10" \
  -T fields -e frame.number -e ip.src -e cip.service -e _ws.col.info 2>/dev/null
```

Résultat obtenu :
```text
== Lecture
3	192.168.20.21	List Identity (Req)
4	192.168.20.21	Register Session (Req), Session: 0x00000000
5	192.168.20.10	Register Session (Rsp), Session: 0x00000007
6	192.168.20.21	Identity - Get Attribute Single
7	192.168.20.10	Success: Identity - Get Attribute Single
8	192.168.20.21	'Vitesse' - Service (0x4c)
9	192.168.20.10	Success: 'Vitesse' - Service (0x4c)
10	192.168.20.21	'Vitesse' - Service (0x4d)
11	192.168.20.10	Success: 'Vitesse' - Service (0x4d)
12	192.168.20.21	Class (0x8e) - Stop
13	192.168.20.10	Connection: ID=0x00001234, SEQ=0000000001
== Ordres à surveiller
10	192.168.20.21	0x4d	'Vitesse' - Service (0x4d)
12	192.168.20.21	0x07	Class (0x8e) - Stop
```

**Questions**
1. Quelle trame aurait donné le numéro de session à un intrus ?
2. Pourquoi l'écriture de `Vitesse` passe-t-elle sans mot de passe ?
3. Une règle de pare-feu « autoriser TCP 44818 depuis la supervision » arrête-t-elle l'ordre de la dernière trame explicite ?

*Réponses :* 1. La réponse à *Register Session*. 2. Le protocole d'origine n'a pas d'authentification. 3. Non, si l'ordre vient de la supervision : il faut une inspection du contenu, ou CIP Security avec des droits.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[CAN_et_CANopen]]
- [[Guide_Wireshark]]
- [[Wireshark_EtherNet_IP_et_CIP]]

## Sources
- [S1] *The Common Industrial Protocol and the Family of CIP Networks (PUB00123R1)*, ODVA, version R1, 2016-02 — https://www.odva.org/wp-content/uploads/2020/06/PUB00123R1_Common-Industrial_Protocol_and_Family_of_CIP_Networks.pdf
- [S2] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S3] *Display Filter Reference: EtherNet/IP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/e/enip.html
- [S4] *Display Filter Reference: Common Industrial Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/c/cip.html
- [S5] *Overview of CIP Security (PUB00319R2)*, ODVA, version R2, 2026-12-26 — https://www.odva.org/wp-content/uploads/2023/07/PUB00319R2_CIP-Security-At-a-Glance.pdf
- [S6] *CIP Security*, ODVA, version page consultée, 2026-12-26 — https://www.odva.org/technology-standards/distinct-cip-services/cip-security/
- [S7] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
