---
id: SAV-12-015
titre: CAN et CANopen
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/CAN_et_CANopen
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "CAN CC"
    organisme: CAN in Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://www.can-cia.org/can-knowledge/can-cc
  - titre: "CANopen CC"
    organisme: CAN in Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://www.can-cia.org/can-knowledge/canopen
  - titre: "PDO protocol"
    organisme: CAN in Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://www.can-cia.org/can-knowledge/pdo-protocol
  - titre: "SDO protocol"
    organisme: CAN in Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://www.can-cia.org/can-knowledge/sdo-protocol
  - titre: "Network management"
    organisme: CAN in Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://www.can-cia.org/can-knowledge/network-management
  - titre: "Error control protocols"
    organisme: CAN in Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://www.can-cia.org/can-knowledge/error-control-protocols
  - titre: "SocketCAN - Controller Area Network"
    organisme: Linux Kernel
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.kernel.org/networking/can.html
  - titre: "Display Filter Reference - CANopen"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/c/canopen.html
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T0814/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# CAN et CANopen

## L'essentiel en 3 lignes
- **CAN** est un bus à deux fils né dans l'automobile : pas d'adresse, chaque message porte un **identifiant** qui dit son contenu et sa priorité [S1].
- **CANopen** ajoute les règles communes pour les machines : états, réglages, échange cyclique.
- Aucun message n'indique son auteur de façon sûre : un appareil ajouté peut **tout dire**, et bloquer le bus.

## Fonctionnement
### CAN en bref
| Point [S1] | Valeur |
|---|---|
| Support | Paire torsadée, *CAN high-speed*, ISO 11898-2 |
| Données par trame | 0 à 8 octets (CAN classique) |
| Identifiant | 11 bits, ou 29 bits en format étendu |
| Diffusion | **Tous** reçoivent tout |
| Contrôle | CRC, accusé, surveillance de bit, format, bits de bourrage |

Terminaison de 120 Ω à chaque bout, soit **60 Ω** mesurés entre les deux fils hors tension : premier test sur site.

### L'arbitrage : le plus petit gagne
Deux appareils parlent en même temps. Chacun relit le fil bit à bit ; un `0` (dominant) écrase un `1` (récessif). Celui qui voit un `0` alors qu'il a émis un `1` **se tait** et réessaiera [S1].

```text
0x185 : 0 0 1 …   perd au 3e bit
0x080 : 0 0 0 …   gagne
0x705 : 1 …       perd au 1er bit
```
Le message le plus important a donc le **plus petit** identifiant, sans perte de temps. Revers : qui émet sans arrêt `0x000` fait taire tout le monde.

### Un appareil en défaut se retire
Un appareil qui provoque trop d'erreurs passe à l'état *bus-off* et se déconnecte [S1]. Utile contre une panne, mais **détournable** : provoquer des erreurs peut pousser un appareil sain à se retirer.

### CANopen : les messages
| Message | Rôle | Identifiant par défaut |
|---|---|---|
| **NMT** [S5] | Démarrer, arrêter, réinitialiser | `0x000` |
| SYNC | Cadencer | `0x080` |
| EMCY | Signaler un défaut | `0x080` + n° |
| **PDO** [S3] | Données rapides, 8 octets | `0x180`, `0x200`… + n° |
| **SDO** [S4] | Lire ou écrire un réglage, avec réponse | `0x600` (demande), `0x580` (réponse) + n° |
| *Heartbeat* [S6] | « Je suis là », avec l'état | `0x700` + n° |

Le n° va de 1 à 127. `0x185` se lit donc : premier PDO émis par l'appareil 5.

### États
| Code du *heartbeat* | État |
|---|---|
| `00` | Démarrage |
| `7F` | Pré-opérationnel : réglages seulement |
| `05` | **Opérationnel** |
| `04` | Arrêté |

| Ordre NMT | Effet |
|---|---|
| `01` | Démarrer |
| `02` | Arrêter |
| `80` | Pré-opérationnel |
| `81` | Réinitialiser l'appareil |

Le second octet donne le numéro ; **`00` vise tous les appareils** [S5].

### Dictionnaire d'objets
Chaque réglage a un index de 16 bits et un sous-index. La zone `1000h` à `1FFFh` règle la communication [S2].

| Index | Contenu |
|---|---|
| `1000h` | Type d'appareil |
| `1017h` | Période du *heartbeat* [S6] |
| `1018h` | Identité : fabricant, produit, version, série |
| `1400h`–`1BFFh` | Réglage des PDO [S3] |
| `6000h` et plus | Fonctions du profil : variateur, entrées-sorties |

Écrire `0` dans `1017h` **coupe la surveillance** de l'appareil : à contrôler.

### Commandes Linux
| Besoin | Commande |
|---|---|
| Bus réel à 250 kbit/s | `ip link set can0 up type can bitrate 250000` |
| **Écoute seule** | `ip link set can0 up type can bitrate 250000 listen-only on` |
| Bus virtuel | `ip link add dev vcan0 type vcan && ip link set vcan0 up` [S7] |
| Voir passer | `candump can0` |
| Statistiques, *bus-off* | `ip -details -statistics link show can0` |

Toujours commencer en **écoute seule** : une vitesse fausse, sans cette option, provoque des erreurs sur tout le bus.

### Filtres Wireshark
| Besoin | Filtre |
|---|---|
| Un identifiant | `can.id == 0x185` |
| Ordres d'état | `canopen.cob_id == 0x000` [S8] |
| Écritures de réglage | `can.id >= 0x601 && can.id <= 0x67f` |

Choisir CANopen dans *Decode As › CAN next level dissector* ; en ligne de commande : `-d can.subdissector,canopen`.

### Diagnostic
| Symptôme | Piste |
|---|---|
| Aucun accusé | Un seul appareil sur le bus, ou vitesse différente |
| *Bus-off* répété | Vitesse, câble, terminaison |
| 120 Ω au lieu de 60 Ω | Une terminaison manque |
| 40 Ω | Une terminaison **de trop** |

## Risques et attaques
| Attaque | Moyen | Conséquence |
|---|---|---|
| Écoute | Un boîtier sur le bus | Tout est lu |
| Imitation [S9] | Même identifiant qu'un appareil sain | Fausse mesure, faux ordre |
| Saturation [S10] | `0x000` en continu | Bus bloqué |
| Ordre NMT `02 00` | Un seul message | **Tous** les appareils arrêtés |
| Réglage par SDO | Écriture d'un seuil | Comportement modifié |
| Passerelle CAN vers IP ou radio | Accès réseau | Tout ce qui précède, à distance |

Le CRC du CAN protège du **bruit**, pas d'un message forgé.

**Même bus, mêmes limites** : DeviceNet, J1939 des engins, bus de véhicules. Un boîtier de télématique ou une prise de diagnostic est une passerelle à traiter comme telle.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Équipements et câbles dans des locaux ou armoires à accès maîtrisé (R184) | Renforcé | Recommandation | [S11] |
| Fonction de console de programmation encadrée (R190) | Essentiel | Recommandation | [S11] |
| Passerelle filtrante entre bus critique et bus de service | Renforcé | Avis | — |
| Passerelle CAN vers IP placée en zone filtrée (R101, R102) | Essentiel | Recommandation | [S11] |
| Prises de diagnostic condamnées ou sous clé (R182) | Essentiel | Recommandation | [S11] |
| Contrôle de plage et de vraisemblance côté automate (R196) | Renforcé | Recommandation | [S11] |
| Surveillance du *heartbeat*, arrêt sûr en cas de perte | Essentiel | Avis | [S6] |
| Alerte sur ordre NMT ou écriture SDO en production | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y tshark
mkdir -p ~/lab && cd ~/lab
```

**`canlab.py`**
```python
# canlab.py : trames CANopen fabriquées, écrites dans can.pcap, puis arbitrage
import struct
def can(i, d): return struct.pack(">IB3x", i, len(d)) + d.ljust(8, b"\0")
x = bytes.fromhex
t = [(0x000, x("0105")), (0x705, x("00")), (0x705, x("05")), (0x080, b""), (0x185, x("5802")), (0x205, x("0f00e803")),
     (0x605, x("4018100100000000")), (0x585, x("431810019a020000")), (0x605, x("2b17100000000000")), (0x000, x("0205"))]
with open("can.pcap", "wb") as f:
    f.write(struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 227))                       # 227 = SocketCAN
    for n, (i, d) in enumerate(t): f.write(struct.pack("<IIII", n, 0, 16, 16) + can(i, d))
def arbitrage(ids):
    reste = set(ids)
    for b in range(10, -1, -1):
        if any(not i >> b & 1 for i in reste): reste = {i for i in reste if not i >> b & 1}     # 0 = dominant : il gagne
    return reste.pop()
print("0x185, 0x080 et 0x705 parlent ensemble ; passe en premier :", hex(arbitrage([0x185, 0x080, 0x705])))
print("Un appareil émet sans arrêt 0x000 :", hex(arbitrage([0x185, 0x080, 0x000])), "passe toujours, les autres attendent")
```

```bash
python3 canlab.py
echo "== Trames décodées"
tshark -n -r can.pcap -d can.subdissector,canopen -T fields -e frame.number -e canopen.cob_id -e _ws.col.info 2>/dev/null
echo "== À surveiller : ordres d'état et écritures de réglage"
tshark -n -r can.pcap -d can.subdissector,canopen -Y "canopen.cob_id == 0 || _ws.col.info contains \"download request\"" \
  -T fields -e frame.number -e _ws.col.info 2>/dev/null
```

Résultat obtenu :
```text
0x185, 0x080 et 0x705 parlent ensemble ; passe en premier : 0x80
Un appareil émet sans arrêt 0x000 : 0x0 passe toujours, les autres attendent
== Trames décodées
1	0x00000000	NMT: Start remote node [0x5]
2	0x00000705	NMT Error Control: Boot-up [0x5]
3	0x00000705	NMT Error Control: Operational [0x5]
4	0x00000080	SYNC
5	0x00000185	PDO1 (tx)
6	0x00000205	PDO1 (rx)
7	0x00000605	Default-SDO (rx): Initiate upload request
8	0x00000585	Default-SDO (tx): Initiate upload response
9	0x00000605	Default-SDO (rx): Initiate download request
10	0x00000000	NMT: Stop remote node [0x5]
== À surveiller : ordres d'état et écritures de réglage
1	NMT: Start remote node [0x5]
9	Default-SDO (rx): Initiate download request
10	NMT: Stop remote node [0x5]
```

**Questions**
1. La trame 9 écrit `0` dans `1017h` de l'appareil 5. Quel est l'effet ?
2. La trame 10 arrête l'appareil 5. Comment arrêter tous les appareils ? Pourquoi est-ce inquiétant ?
3. Pourquoi ne peut-on pas dire **qui** a envoyé la trame 10 ?

*Réponses :* 1. L'appareil n'envoie plus de *heartbeat* : on ne saura plus s'il est tombé. 2. Numéro `00` ; un seul message suffit. 3. L'identifiant dit le contenu, pas l'auteur.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[EtherCAT]]
- [[EtherNet_IP_et_CIP]]
- [[Liaisons_serie_RS232_RS422_RS485_UART]]

## Sources
- [S1] *CAN CC*, CAN in Automation, version page consultée, 2026-12-26 — https://www.can-cia.org/can-knowledge/can-cc
- [S2] *CANopen CC*, CAN in Automation, version page consultée, 2026-12-26 — https://www.can-cia.org/can-knowledge/canopen
- [S3] *PDO protocol*, CAN in Automation, version page consultée, 2026-12-26 — https://www.can-cia.org/can-knowledge/pdo-protocol
- [S4] *SDO protocol*, CAN in Automation, version page consultée, 2026-12-26 — https://www.can-cia.org/can-knowledge/sdo-protocol
- [S5] *Network management*, CAN in Automation, version page consultée, 2026-12-26 — https://www.can-cia.org/can-knowledge/network-management
- [S6] *Error control protocols*, CAN in Automation, version page consultée, 2026-12-26 — https://www.can-cia.org/can-knowledge/error-control-protocols
- [S7] *SocketCAN - Controller Area Network*, Linux Kernel, version page consultée, 2026-12-26 — https://docs.kernel.org/networking/can.html
- [S8] *Display Filter Reference: CANopen*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/c/canopen.html
- [S9] *Unauthorized Message: Command Message (T1692.001)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T1692/001/
- [S10] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/T0814/
- [S11] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
