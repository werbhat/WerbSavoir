---
id: SAV-12-014
titre: EtherCAT
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/EtherCAT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "EtherCAT - the Ethernet Fieldbus"
    organisme: EtherCAT Technology Group
    version: "page consultée"
    date: 2026-12-26
    url: https://www.ethercat.org/en/technology.html
  - titre: "EtherCAT & Cybersecurity"
    organisme: EtherCAT Technology Group
    version: "page consultée"
    date: 2026-12-26
    url: https://www.ethercat.org/en/cybersecurity.html
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Display Filter Reference - EtherCAT datagram(s)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/e/ecat.html
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "SOEM - ethercattype.h et tutoriel (code source)"
    organisme: Open EtherCAT Society
    version: "1.4.0"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/OpenEtherCATsociety/SOEM/v1.4.0/soem/ethercattype.h
---
<!-- WerbSavoir – Développé par @WerbHat -->
# EtherCAT

## L'essentiel en 3 lignes
- EtherCAT pilote des moteurs et des entrées-sorties en temps réel : **une seule trame** traverse tous les appareils, qui la lisent et la complètent **au vol** [S1].
- Cycles de 100 µs ou moins, écart de synchronisation d'une microseconde au plus : ce sont les objectifs de conception [S1].
- La sécurité repose sur le **cloisonnement du segment** et sur la protection du maître ; le protocole n'authentifie pas les trames.

## Fonctionnement
### Le principe : un train qui ne s'arrête pas
```text
Maître ──► [Appareil 1] ──► [Appareil 2] ──► [Appareil 3] ─┐
   ▲         lit/écrit        lit/écrit        lit/écrit    │ dernier port ouvert :
   └────────────────────── retour, même câble ◄─────────────┘ la trame repart
```
Une station classique reçoit la trame, la traite, puis répond. Ici, chaque appareil prend et dépose ses données **pendant le passage**, par un circuit dédié [S1]. Plus de 90 % de la trame sert aux données [S1].

### Repères
| Point [S1] | Valeur |
|---|---|
| Type de trame | `0x88A4`, directement dans Ethernet, sans IP |
| Appareils par segment | 65 535 au plus |
| Émetteur | **Le maître seul** crée les trames |
| Norme | IEC 61158 |
| Port du maître | Carte Ethernet ordinaire |
| Termes actuels | *MainDevice* et *SubDevice* |

Il existe aussi un numéro de port enregistré, 34980 [S3], pour un transport par IP entre systèmes.

### Le datagramme
| Champ | Rôle |
|---|---|
| Commande | Lire, écrire, ou les deux |
| Adresse | Par position, par adresse fixe, ou **logique** |
| Données | L'image des entrées-sorties |
| **Compteur de travail** (WKC) | Chaque appareil qui a réussi l'augmente |

| Commande | Nom | Usage |
|---|---|---|
| `0x02` | APWR, écriture par position | Démarrage : donner les adresses |
| `0x04` / `0x05` | FPRD / FPWR, par adresse fixe | Réglage, diagnostic |
| `0x07` | BRD, lecture par tous | Compter les appareils |
| `0x0C` | LRW, lecture et écriture logiques | **Cycle normal** |

### Le compteur de travail, outil de diagnostic
Au retour, le maître compare le compteur à la valeur attendue. Pour une commande LRW, un appareil ajoute 1 s'il a lu, 2 s'il a écrit, 3 s'il a fait les deux. Trois appareils qui font les deux : **9** attendu. Un retour à 6 signifie qu'un appareil n'a pas traité ses données.

### États d'un appareil
| Code [S7] | État | Échanges |
|---|---|---|
| `0x01` | INIT | Aucun |
| `0x02` | PRE-OP | Réglages |
| `0x04` | SAFE-OP | Entrées lues, sorties au repos |
| `0x08` | OP | Tout |

Le registre de commande est `0x0120`, celui d'état `0x0130` [S7]. Un ordre écrivant `01` dans `0x0120` ramène l'appareil à INIT : les sorties cessent.

### Protocoles transportés
| Sigle [S1] | Contenu |
|---|---|
| CoE | Dictionnaire d'objets repris de CANopen |
| SoE | Profil de variateurs |
| EoE | Ethernet ordinaire, **tunnel vers des équipements IP** |
| FoE | Transfert de fichiers, donc de **micrologiciel** |
| FSoE | Sécurité des personnes (*Safety over EtherCAT*) |

**Sûreté n'est pas cybersécurité** : FSoE détecte les erreurs de transmission pour protéger les personnes. Il ne vise pas un attaquant.

### Panne de câble
En reliant le dernier appareil à un second port du maître, la ligne devient un anneau. Une coupure est rattrapée en moins de 15 µs [S1].

### Diagnostic
| Symptôme | Piste |
|---|---|
| Compteur trop bas | Appareil hors tension ou resté en SAFE-OP |
| Coupure à un endroit précis | Compteurs d'erreurs de port, de part et d'autre |
| Décrochages irréguliers | Commutateur ordinaire dans la ligne : l'enlever |
| Rien ne démarre | Ordre réel différent de l'ordre configuré |

### Capturer sans gêner
Filtre Wireshark : `ecat` [S4]. Une prise en dérivation ajoutée dans la ligne **change les temps** : employer un module prévu pour la mesure, ou capturer sur le maître.

## Risques et attaques
### Deux positions
| Source | Position |
|---|---|
| EtherCAT Technology Group [S2] | Technologie robuste par conception : pas d'IP, trames créées par le seul maître, traitement matériel. Annonce le niveau SL 2 de l'IEC 62443-3-3 **sans modification**, et des extensions logicielles pour le niveau SL 3 |
| Avis WerbSavoir | Ces qualités réduisent la surface d'attaque **à distance**. Elles ne protègent pas d'un appareil branché dans la ligne ni d'un maître compromis |

| Attaque | Condition | Conséquence |
|---|---|---|
| Trame forgée [S5] | Présence sur le segment | Arrêt ou ordre faux |
| Maître compromis | Accès au PC industriel, relié à l'IT | **Contrôle complet** |
| Tunnel EoE | Équipement IP derrière le bus | Passage entre deux zones |
| Transfert FoE | Maître compromis | Micrologiciel modifié |
| Appareil retiré ou ajouté | Accès à l'armoire | Détecté par le maître si le contrôle de topologie est actif |

Le maître est souvent un **PC** avec deux cartes réseau : l'une vers la machine, l'autre vers l'usine. C'est la vraie porte d'entrée.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Équipements et câbles dans des locaux ou armoires à accès maîtrisé (R184) | Renforcé | Recommandation | [S6] |
| Fonction de console de programmation encadrée (R190) | Essentiel | Recommandation | [S6] |
| Segment EtherCAT physiquement séparé, sans commutateur partagé | Essentiel | Avis | — |
| PC maître durci et corrigé (R159) | Essentiel | Recommandation | [S6] |
| Pas de routage entre les deux cartes réseau du maître | Essentiel | Avis | — |
| Contrôle de la topologie et de l'identité des appareils au démarrage | Renforcé | Avis | [S1] |
| Tunnel EoE et transfert FoE désactivés s'ils ne servent pas (R156) | Renforcé | Recommandation | [S6] |
| Alerte sur compteur de travail inattendu | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`ecat.py`**
```python
# ecat.py : trames EtherCAT fabriquées, écrites dans ecat.pcap
import struct
from scapy.all import Ether, Raw, wrpcap
MAITRE, ETRANGER = "02:00:00:00:00:01", "02:00:00:00:00:66"
def dg(cmd, adp, ado, d, wc=0, suite=0): return struct.pack("<BBHHHH", cmd, 1, adp, ado, len(d) | suite << 15, 0) + d + struct.pack("<H", wc)
def trame(src, *dgs): c = b"".join(dgs); return Ether(src=src, dst="ff:ff:ff:ff:ff:ff", type=0x88A4) / Raw((struct.pack("<H", len(c) | 1 << 12) + c).ljust(46, b"\0"))
BRD, APWR, FPWR, FPRD, LRW = 7, 2, 5, 4, 12
wrpcap("ecat.pcap", [
    trame(MAITRE, dg(BRD, 0, 0x0130, b"\0\0")), trame(MAITRE, dg(BRD, 3, 0x0130, b"\x01\0", 3)),
    trame(MAITRE, dg(APWR, 0, 0x0010, struct.pack("<H", 1001))),
    trame(MAITRE, dg(FPWR, 1001, 0x0120, b"\x08\0")),
    trame(MAITRE, dg(LRW, 0x1000, 0, bytes.fromhex("5802"))), trame(MAITRE, dg(LRW, 0x1000, 0, bytes.fromhex("5802"), 9)),
    trame(MAITRE, dg(LRW, 0x1000, 0, bytes.fromhex("5802"), 6)),
    trame(ETRANGER, dg(FPWR, 1001, 0x0120, b"\x01\0"))])
```

```bash
python3 ecat.py
echo "== Trames"
tshark -n -r ecat.pcap -T fields -e frame.number -e eth.src -e _ws.col.info 2>/dev/null
echo "== Cycle incomplet : LRW revenue avec un compteur différent de 9"
tshark -n -r ecat.pcap -Y "ecat.cmd == 0x0c && ecat.cnt > 0 && ecat.cnt != 9" -T fields -e frame.number -e ecat.cnt 2>/dev/null
echo "== Trame EtherCAT qui ne vient pas du maître"
tshark -n -r ecat.pcap -Y "ecat && eth.src != 02:00:00:00:00:01" -T fields -e frame.number -e eth.src -e ecat.ado 2>/dev/null
```

Résultat obtenu :
```text
== Trames
1	02:00:00:00:00:01	'BRD': Len: 2, Adp 0x0, Ado 0x130, Wc 0 
2	02:00:00:00:00:01	'BRD': Len: 2, Adp 0x3, Ado 0x130, Wc 3 
3	02:00:00:00:00:01	'APWR': Len: 2, Adp 0x0, Ado 0x10, Wc 0 
4	02:00:00:00:00:01	'FPWR': Len: 2, Adp 0x3e9, Ado 0x120, Wc 0 
5	02:00:00:00:00:01	'LRW': Len: 2, Adp 0x1000, Ado 0x0, Wc 0 
6	02:00:00:00:00:01	'LRW': Len: 2, Adp 0x1000, Ado 0x0, Wc 9 
7	02:00:00:00:00:01	'LRW': Len: 2, Adp 0x1000, Ado 0x0, Wc 6 
8	02:00:00:00:00:66	'FPWR': Len: 2, Adp 0x3e9, Ado 0x120, Wc 0 
== Cycle incomplet : LRW revenue avec un compteur différent de 9
7	6
== Trame EtherCAT qui ne vient pas du maître
8	02:00:00:00:00:66	0x0120
```

**Questions**
1. Combien d'appareils ont répondu à la trame 2 ?
2. Que demande la trame 8 ?
3. Le filtre sur l'adresse source suffit-il contre un attaquant ?

*Réponses :* 1. Trois : `Wc 3`. 2. Le retour à INIT de l'appareil 1001, donc l'arrêt de ses sorties. 3. Non, une adresse MAC se copie ; il repère surtout une erreur ou un appareil oublié.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[CAN_et_CANopen]]
- [[PROFINET_fonctionnement]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Wireshark_EtherCAT]]

## Sources
- [S1] *EtherCAT - the Ethernet Fieldbus*, EtherCAT Technology Group, version page consultée, 2026-12-26 — https://www.ethercat.org/en/technology.html
- [S2] *EtherCAT & Cybersecurity*, EtherCAT Technology Group, version page consultée, 2026-12-26 — https://www.ethercat.org/en/cybersecurity.html
- [S3] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S4] *Display Filter Reference: EtherCAT datagram(s)*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/e/ecat.html
- [S5] *Unauthorized Message: Command Message (T1692.001)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T1692/001/
- [S6] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S7] *SOEM - ethercattype.h et tutoriel (code source)*, Open EtherCAT Society, version 1.4.0, 2026-12-26 — https://raw.githubusercontent.com/OpenEtherCATsociety/SOEM/v1.4.0/soem/ethercattype.h
