---
id: SAV-12-025
titre: KNX
domaine: 12_Protocoles_OT
sous_domaine: Batiment/KNX
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "What makes KNX the secure solution for your smart building?"
    organisme: KNX Association
    version: "page consultée"
    date: 2026-12-26
    url: https://www.knx.org/knx-en/for-professionals/benefits/knx-secure/
  - titre: "IPv4 Multicast Address Space Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/multicast-addresses/multicast-addresses.xhtml
  - titre: "Display Filter Reference - KNX/IP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/k/kip.html
  - titre: "KNX - documentation de l'intégration"
    organisme: Home Assistant
    version: "page consultée"
    date: 2026-12-26
    url: https://www.home-assistant.io/integrations/knx/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# KNX

## L'essentiel en 3 lignes
- KNX relie interrupteurs, éclairage, stores, chauffage et parfois **portes**, sur un bus à deux fils, par radio ou sur IP.
- Sans **KNX Secure**, un télégramme est obéi dès qu'il porte la bonne adresse de groupe.
- Deux règles suffisent souvent : **jamais de port 3671 sur Internet**, et KNX Secure pour ce qui ouvre, éteint une alarme, ou passe par radio.

## Fonctionnement
### Supports
| Support | Nom | Exposition |
|---|---|---|
| Paire torsadée | TP | Accès au câble : **y compris dehors** (portier, éclairage) |
| Radio | RF | Toute personne à portée ; KNX recommande fortement *Secure* [S1] |
| IP | KNXnet/IP, UDP ou TCP **3671** [S4] | Tout le réseau local |

### Deux sortes d'adresses
| | Individuelle | De groupe |
|---|---|---|
| Écriture | `1.1.10` | `1/0/3` |
| Désigne | **Un appareil** : zone.ligne.appareil | **Une fonction** : « éclairage couloir » |
| Sert à | Programmer | Agir |

```text
Bouton 1.1.10 ──écrit « 1 » sur 1/0/3──► Lampe 1.1.20, abonnée à 1/0/3
                                    └──► Lampe 1.1.21, abonnée à 1/0/3
```
Convention courante à trois niveaux : domaine / fonction / numéro, par exemple `1` éclairage, `2` stores, `3` chauffage, `4` accès. **À tenir par écrit** : sans la liste des groupes, un journal est illisible.

### KNXnet/IP : deux modes
| Mode | Principe | Emploi |
|---|---|---|
| **Tunnel** | Un client se connecte à une interface | Programmation (ETS), passerelle domotique |
| **Routage** | Diffusion à l'adresse multicast 224.0.23.12 [S2] | Relier des lignes par le réseau |

| Service | Code | Sens |
|---|---|---|
| Recherche | `0x0201` | Trouver les interfaces |
| Connexion | `0x0205` | Ouvrir un tunnel |
| Tunnel | `0x0420` | Télégramme dans un tunnel |
| Routage | `0x0530` | Télégramme diffusé |
| **Enveloppe sécurisée** | `0x0950` | KNX IP Secure |

Codes contrôlés dans les tables du décodeur Wireshark.

### KNX Secure : deux protections différentes
| | **KNX IP Secure** | **KNX Data Secure** |
|---|---|---|
| Protège | Ce qui passe sur **IP** [S1] | Le télégramme, **de bout en bout** [S1] |
| Sur le câble et la radio | Non | **Oui** |
| Se règle | Sur les interfaces et routeurs | Par adresse de groupe |
| Chiffrement | AES-128 en mode CCM [S1] | AES-128 en mode CCM [S1] |

**Un groupe Data Secure ne contient que des appareils Secure** : un seul ancien appareil oblige à tout laisser en clair. À vérifier avant l'achat.

### Mettre en service
1. Chaque appareil Secure a une **clé d'usine** sur son étiquette : la relever **avant** la pose, puis ranger l'étiquette.
2. Mettre un mot de passe au projet ETS.
3. Activer *Secure* sur l'interface IP, puis sur les groupes sensibles.
4. Garder les mots de passe de tunnel proposés par ETS, plutôt que des mots de passe personnels [S1].
5. Exporter le **trousseau** et le projet, chiffrés, hors du site.

Sans le projet ETS et ses clés, l'installation n'est plus modifiable : prévoir sa remise au propriétaire **dans le contrat**.

### Accès à distance
KNX est explicite : pour un accès par Internet, un tunnel **VPN est obligatoire** [S1]. Voir [[VPN_IPsec]].

### Filtres Wireshark
| Besoin | Filtre [S3] |
|---|---|
| Tout KNXnet/IP | `kip` |
| Routage | `knxip.service == 0x0530` |
| Tunnels ouverts | `knxip.service == 0x0205` |
| Trafic **non** protégé | `knxip.service in {0x0420, 0x0530}` |
| Trafic protégé | `knxip.service == 0x0950` |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Recherche sans résultat | Multicast bloqué, autre VLAN |
| « Plus de connexion disponible » | Tunnels tous occupés : une domotique en garde un |
| Une ligne muette | Alimentation, coupleur, table de filtrage |
| Appareil Secure refusé | Clé d'usine fausse, projet restauré trop ancien |

## Risques et attaques
| Attaque | Condition | Conséquence |
|---|---|---|
| Écriture sur un groupe | Réseau local ou bus accessible | Porte, alarme, éclairage commandés |
| Branchement sur le bus **à l'extérieur** | Portier démonté | Accès à toute la ligne |
| Port 3671 ouvert sur Internet | Redirection de la box | Commande depuis n'importe où |
| Appareils verrouillés par un tiers | Accès sans protection | Installation inutilisable |
| Vol du projet ETS | Poste d'installateur | Toutes les adresses connues |

**Choix de conception** : une ligne extérieure se met derrière un **coupleur filtrant**, et une porte ne dépend jamais d'un télégramme non protégé.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Port 3671 jamais exposé ; VPN pour l'accès distant | Essentiel | Recommandation | [S1] |
| Interfaces KNX dans un réseau séparé (R101) | Essentiel | Recommandation | [S5] |
| KNX Secure pour la radio, les accès et l'alarme | Renforcé | Recommandation | [S1] |
| Mots de passe de tunnel générés par ETS | Essentiel | Recommandation | [S1] |
| Appareils extérieurs derrière un coupleur filtrant | Renforcé | Avis | — |
| Projet ETS, clés et trousseau sauvegardés, remis au propriétaire | Essentiel | Avis | — |
| KNX Data Secure de bout en bout sur les fonctions sensibles | Élevé | Avis | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`knx.py`**
```python
# Fabrique des trames KNXnet/IP pour les décoder : rien n'est envoyé sur un réseau
import struct
from scapy.all import Ether, IP, UDP, Raw, wrpcap
def groupe(a): p, m, s = map(int, a.split("/")); return p << 11 | m << 8 | s
def indiv(a): z, l, n = map(int, a.split(".")); return z << 12 | l << 8 | n
def cemi(src, dst, valeur, code=0x29):      # écriture d'un bit sur une adresse de groupe
    return struct.pack(">BBBBHHBBB", code, 0, 0xBC, 0xE0, indiv(src), groupe(dst), 1, 0, 0x80 | valeur)
def knxip(service, corps): return struct.pack(">BBHH", 6, 0x10, service, 6 + len(corps)) + corps
def p(src, dst, d): return Ether(src="02:00:00:00:00:%02x" % int(src.split(".")[3]), dst="02:00:00:00:00:fe") / IP(src=src, dst=dst) / UDP(sport=3671, dport=3671) / Raw(d)
HPAI = lambda ip: struct.pack(">BB4sH", 8, 1, bytes(map(int, ip.split("."))), 3671)
PC, X, IPI, MULTI = "192.168.40.5", "192.168.40.66", "192.168.40.10", "224.0.23.12"
wrpcap("knx.pcap", [
    p(PC, MULTI, knxip(0x0201, HPAI(PC))),                                       # 1 recherche
    p(PC, IPI, knxip(0x0205, HPAI(PC) * 2 + bytes.fromhex("04040200"))),         # 2 ouverture d'un tunnel
    p(PC, IPI, knxip(0x0420, bytes([4, 1, 0, 0]) + cemi("0.0.0", "1/0/3", 1, 0x11))),  # 3 allumer 1/0/3 par le tunnel
    p(IPI, MULTI, knxip(0x0530, cemi("1.1.10", "1/0/3", 1))),                    # 4 même ordre diffusé
    p(X, MULTI, knxip(0x0530, cemi("1.1.10", "4/0/1", 1))),                      # 5 machine inconnue : ouvrir la porte 4/0/1
    p(IPI, MULTI, knxip(0x0950, bytes(2) + bytes(6) + bytes.fromhex("00fa12345678") + bytes(2) + bytes(range(17)) + bytes(16)))])  # 6 version sécurisée
print("1/0/3 vaut", hex(groupe("1/0/3")), "; 1.1.10 vaut", hex(indiv("1.1.10")))
```

```bash
python3 knx.py
echo "== Tout"
tshark -n -r knx.pcap -T fields -e frame.number -e ip.src -e _ws.col.info 2>/dev/null
echo "== Ordres diffusés par une machine qui n'est pas l'interface"
tshark -n -r knx.pcap -Y "knxip.service == 0x0530 && !(ip.src == 192.168.40.10)" \
  -T fields -e frame.number -e ip.src -e _ws.col.info 2>/dev/null
```

Résultat obtenu :
```text
1/0/3 vaut 0x803 ; 1.1.10 vaut 0x110a
== Tout
1	192.168.40.5	SearchReq @192.168.40.5:3671
2	192.168.40.5	Tunnel ConnectReq @192.168.40.5:3671 @192.168.40.5:3671
3	192.168.40.5	TunnelReq #01:0 L_Data.req 0.0.0->1/0/3 GroupValueWrite $01
4	192.168.40.10	RoutingInd L_Data.ind 1.1.10->1/0/3 GroupValueWrite $01
5	192.168.40.66	RoutingInd L_Data.ind 1.1.10->4/0/1 GroupValueWrite $01
6	192.168.40.10	SecureWrapper $000000000000.00FA12345678.0000
== Ordres diffusés par une machine qui n'est pas l'interface
5	192.168.40.66	RoutingInd L_Data.ind 1.1.10->4/0/1 GroupValueWrite $01
```

**Questions**
1. Que devinez-vous de la trame 6 ?
2. La trame 5 annonce l'appareil 1.1.10. Qu'est-ce qui la trahit ?
3. Le groupe 4/0/1 commande une porte. Quelles deux mesures appliquer ?

*Réponses :* 1. Presque rien : seulement qu'elle est protégée. 2. Son adresse IP n'est pas celle de l'interface. 3. Data Secure sur ce groupe, et réseau séparé.

## Fiches liées
- [[BACnet]]
- [[Comparatif_des_protocoles_OT]]
- [[VPN_IPsec]]
- [[Guide_Wireshark]]

## Sources
- [S1] *What makes KNX the secure solution for your smart building?*, KNX Association, version page consultée, 2026-12-26 — https://www.knx.org/knx-en/for-professionals/benefits/knx-secure/
- [S2] *IPv4 Multicast Address Space Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/multicast-addresses/multicast-addresses.xhtml
- [S3] *Display Filter Reference: KNX/IP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/k/kip.html
- [S4] *KNX - documentation de l'intégration*, Home Assistant, version page consultée, 2026-12-26 — https://www.home-assistant.io/integrations/knx/
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
