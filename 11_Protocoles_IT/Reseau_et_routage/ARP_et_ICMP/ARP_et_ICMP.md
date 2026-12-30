---
id: SAV-11-005
titre: ARP et ICMP
domaine: 11_Protocoles_IT
sous_domaine: Reseau_et_routage/ARP_et_ICMP
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 826 - An Ethernet Address Resolution Protocol"
    organisme: IETF
    version: "STD 37"
    date: 1982-11
    url: https://www.rfc-editor.org/rfc/rfc826.txt
  - titre: "RFC 792 - Internet Control Message Protocol"
    organisme: IETF
    version: "STD 5"
    date: 1981-09
    url: https://www.rfc-editor.org/rfc/rfc792.txt
  - titre: "RFC 4443 - ICMPv6 for the IPv6 Specification"
    organisme: IETF
    version: "STD 89"
    date: 2006-03
    url: https://www.rfc-editor.org/rfc/rfc4443.txt
  - titre: "RFC 4890 - Recommendations for Filtering ICMPv6 Messages in Firewalls"
    organisme: IETF
    version: "RFC 4890"
    date: 2007-05
    url: https://www.rfc-editor.org/rfc/rfc4890.txt
  - titre: "RFC 5927 - ICMP Attacks against TCP"
    organisme: IETF
    version: "RFC 5927"
    date: 2010-07
    url: https://www.rfc-editor.org/rfc/rfc5927.txt
  - titre: "Display Filter Reference - Address Resolution Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/a/arp.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# ARP et ICMP

## L'essentiel en 3 lignes
- **ARP** répond à « quelle carte réseau possède cette adresse IP ? » ; **ICMP** transporte les messages d'erreur et le `ping`.
- ARP croit tout ce qu'on lui dit : c'est la base de l'**interception sur un réseau local**. La protection est dans le **commutateur**.
- Bloquer **tout** ICMP casse le réseau : les messages « trop grand » sont nécessaires.

## Fonctionnement
### ARP pas à pas
```text
Poste 192.168.10.10                              Passerelle 192.168.10.1
   │ « Qui a 192.168.10.1 ? »  → diffusion à tous (ff:ff:ff:ff:ff:ff)
   │ ◄── « 192.168.10.1 est à 02:00:00:00:00:01 »      réponse directe
   │ mémorisé dans le cache ARP, puis envoi des trames vers cette adresse MAC
```
| Point | Détail |
|---|---|
| Portée | Le réseau local **seulement** ; jamais à travers un routeur |
| Vers l'extérieur | On demande l'adresse MAC de la **passerelle** |
| EtherType | `0x0806` |
| Opérations [S1] | 1 demande, 2 réponse |
| ARP **gratuit** | Annonce non demandée : utile lors d'une bascule de secours |
| IPv6 | Pas d'ARP : *Neighbor Discovery*, porté par ICMPv6 |

La RFC de 1982 ne prévoit aucune authentification [S1].

### États du cache (Linux)
| État | Sens |
|---|---|
| `REACHABLE` | Confirmé récemment |
| `STALE` | Ancien, sera revérifié à l'usage : **normal** |
| `FAILED` | Pas de réponse : machine éteinte, mauvais VLAN |
| `PERMANENT` | Fixé à la main |

### ICMP : les messages utiles
| Type ICMPv4 [S2] | Nom | Exemple |
|---|---|---|
| 8 / 0 | Demande / réponse d'écho | `ping` |
| **3** | Destination injoignable | code 1 machine, 3 port, **4 fragmentation nécessaire** |
| 11 | Durée de vie dépassée | `traceroute` |
| 5 | Redirection | À ignorer |

| Type ICMPv6 [S3] | Nom |
|---|---|
| 1 | Destination injoignable |
| **2** | **Paquet trop grand** |
| 3 | Durée dépassée |
| 128 / 129 | Écho |
| 133 à 137 | Découverte des voisins et des routeurs |

### La découverte du MTU, ou pourquoi ne pas tout bloquer
```text
Poste ──1500 octets──► Routeur ──lien limité à 1400──► Serveur
Poste ◄── ICMP type 3 code 4 : « trop grand, maximum 1400 »
Poste ──1400 octets──► … ──► Serveur      la connexion fonctionne
```
Si ce message est bloqué : la connexion **s'ouvre**, puis **se fige** dès le premier gros paquet. Symptôme typique derrière un VPN : la page de connexion s'affiche, pas la suite.

### Que filtrer
| Message | Pare-feu Internet | Entre zones |
|---|---|---|
| Type 3 (surtout code 4), type 11 | **Autoriser** | Autoriser |
| ICMPv6 types 1, 2, 3, 4 | **Ne jamais bloquer** [S4] | Autoriser |
| Écho | Selon besoin, débit limité | Utile à la supervision |
| Redirection (type 5) | Bloquer | Bloquer |
| ICMPv6 133 à 137 | Bloquer au passage du routeur | Nécessaire **sur** le lien |

### Commandes
| Besoin | Linux | Windows |
|---|---|---|
| Voir le cache | `ip neigh` | `Get-NetNeighbor` ou `arp -a` |
| Vider | `ip neigh flush all` | `Remove-NetNeighbor` |
| Fixer | `ip neigh replace … nud permanent` | `New-NetNeighbor` |
| Tester un MTU | `ping -M do -s 1472 <ip>` | `ping -f -l 1472 <ip>` |
| Chemin | `traceroute -n` | `tracert -d` |

1472 + 8 (ICMP) + 20 (IP) = **1500**.

### Protections du commutateur
| Fonction | Effet |
|---|---|
| *DHCP snooping* | Connaît le couple adresse IP, adresse MAC, port |
| ***Dynamic ARP Inspection*** | Rejette une réponse ARP contraire à ce tableau |
| *Port security* | Limite les adresses MAC par port |
| Isolation des ports | Les postes ne se voient pas |
| *RA Guard* | Même idée pour IPv6 |

*DHCP snooping* **avant** l'inspection ARP, sinon tout est rejeté ; ajouter les adresses fixes à la main.

### Diagnostic
| Symptôme | Piste |
|---|---|
| `FAILED` pour la passerelle | VLAN, câble, passerelle éteinte |
| Ping du voisin oui, au-delà non | Passerelle ou route |
| Accès qui coupe par moments | **Deux machines, une même IP** |
| Gros transferts figés | MTU, ICMP bloqué |

## Risques et attaques
| Attaque | Effet | Parade |
|---|---|---|
| **Empoisonnement ARP** | Le trafic passe par l'attaquant | *Dynamic ARP Inspection*, chiffrement |
| Conflit d'adresse volontaire | Coupure | Idem |
| Redirection ICMP | Trafic détourné | `accept_redirects=0` |
| Faux messages « trop grand » | Débit réduit [S5] | Pile système à jour |
| Tunnel dans ICMP | Fuite de données | Taille et débit surveillés |
| Balayage par ping | Cartographie | Segmentation |

**Le chiffrement reste la vraie défense** : avec TLS et vérification du certificat, l'intercepteur ne lit rien.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Découper le réseau en zones et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S7] |
| Inspection ARP et *DHCP snooping* sur les commutateurs d'accès | Renforcé | Avis | — |
| Messages ICMP d'erreur autorisés, dont type 3 code 4 | Essentiel | Avis | [S2] |
| ICMPv6 1 à 4 jamais bloqués | Essentiel | Recommandation | [S4] |
| Redirections ICMP ignorées par les machines | Essentiel | Avis | — |
| Alerte sur deux adresses MAC pour une même IP | Renforcé | Avis | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y iproute2 iputils-ping traceroute tcpdump tshark python3-scapy
mkdir -p ~/lab && cd ~/lab
```

**`voisins.sh`**
```bash
# Un poste, un commutateur, une passerelle à deux cartes, un serveur derrière un lien au MTU réduit
for n in poste gw srv sw; do ip netns add $n; ip -n $n link set lo up; done
ip link add p0 netns poste type veth peer name s1 netns sw; ip link add g0 netns gw type veth peer name s2 netns sw; ip link add g1 netns gw type veth peer name v0 netns srv
ip -n sw link add br0 type bridge; ip -n sw link set br0 up; for i in s1 s2; do ip -n sw link set $i master br0 up; done
ip -n gw link set g0 address 02:00:00:00:00:01; ip -n poste link set p0 address 02:00:00:00:00:10
ip -n poste addr add 192.168.10.10/24 dev p0; ip -n gw addr add 192.168.10.1/24 dev g0; ip -n gw addr add 10.9.0.1/24 dev g1; ip -n srv addr add 10.9.0.2/24 dev v0
for x in "poste p0" "gw g0" "gw g1" "srv v0"; do set -- $x; ip -n $1 link set $2 up; done
ip -n gw link set g1 mtu 1400; ip -n srv link set v0 mtu 1400
ip -n poste route add default via 192.168.10.1; ip -n srv route add default via 10.9.0.1; ip netns exec gw sysctl -qw net.ipv4.ip_forward=1; sleep 1
```

**`conflit_arp.py`**
```python
# Fabrique une capture où deux machines annoncent la même adresse IP : rien n'est envoyé
from scapy.all import Ether, ARP, wrpcap
GW, V, X = "02:00:00:00:00:01", "02:00:00:00:00:10", "02:00:00:00:00:66"
def rep(mac, ip, dst="ff:ff:ff:ff:ff:ff", ipd="192.168.10.10"): return Ether(src=mac, dst=dst) / ARP(op=2, hwsrc=mac, psrc=ip, hwdst=dst, pdst=ipd)
wrpcap("arp.pcap", [Ether(src=V, dst="ff:ff:ff:ff:ff:ff") / ARP(op=1, hwsrc=V, psrc="192.168.10.10", pdst="192.168.10.1"),
    rep(GW, "192.168.10.1", V)] + [rep(X, "192.168.10.1", V) for _ in range(3)])
```

```bash
. ./voisins.sh; P="ip netns exec poste"
$P tcpdump -i p0 -w v.pcap -U arp or icmp 2>/dev/null & sleep 1
echo "== 1. Le cache se remplit"
$P ping -c1 -W1 10.9.0.2 | sed -n 2p; $P ip neigh
echo "== 2. Paquet trop grand"
$P ping -c1 -W1 -M do -s 1472 10.9.0.2 | sed -n 2p
$P ping -c1 -W1 -M do -s 1372 10.9.0.2 | sed -n 2p
$P ip route get 10.9.0.2 | tail -1
echo "== 3. Le chemin"; $P traceroute -n -q1 10.9.0.2 | tail -2
sleep 1; kill %1
echo "== 4. Sur le réseau"; tshark -n -r v.pcap -T fields -e eth.src -e _ws.col.info 2>/dev/null | head -6
echo "== 5. Conflit : une seconde machine se dit passerelle"
python3 conflit_arp.py
tshark -n -r arp.pcap -Y arp.duplicate-address-detected -T fields -e frame.number -e eth.src -e _ws.col.info 2>/dev/null
```

Résultat obtenu :
```text
== 1. Le cache se remplit
64 bytes from 10.9.0.2: icmp_seq=1 ttl=63 time=0.194 ms
192.168.10.1 dev p0 lladdr 02:00:00:00:00:01 REACHABLE 
== 2. Paquet trop grand
From 192.168.10.1 icmp_seq=1 Frag needed and DF set (mtu = 1400)
1380 bytes from 10.9.0.2: icmp_seq=1 ttl=63 time=0.031 ms
    cache expires 599sec mtu 1400 
== 3. Le chemin
 1  192.168.10.1  0.080 ms
 2  10.9.0.2  0.011 ms
== 4. Sur le réseau
02:00:00:00:00:10	Who has 192.168.10.1? Tell 192.168.10.10
02:00:00:00:00:01	192.168.10.1 is at 02:00:00:00:00:01
02:00:00:00:00:10	Echo (ping) request  id=0x002b, seq=1/256, ttl=64
02:00:00:00:00:01	Echo (ping) reply    id=0x002b, seq=1/256, ttl=63 (request in 3)
02:00:00:00:00:10	Echo (ping) request  id=0x002e, seq=1/256, ttl=64
02:00:00:00:00:01	Destination unreachable (Fragmentation needed)
== 5. Conflit : une seconde machine se dit passerelle
3	02:00:00:00:00:66	192.168.10.1 is at 02:00:00:00:00:66
4	02:00:00:00:00:66	192.168.10.1 is at 02:00:00:00:00:66
5	02:00:00:00:00:66	192.168.10.1 is at 02:00:00:00:00:66
```

**Questions**
1. Pourquoi l'adresse MAC de 10.9.0.2 n'apparaît-elle pas dans le cache ?
2. Après l'erreur, le poste connaît le bon MTU. Où ?
3. Une alerte de conflit apparaît lors d'un remplacement de routeur. Attaque ?

*Réponses :* 1. Ce serveur n'est pas sur le réseau local : seule la passerelle compte. 2. Dans son cache de routes, `mtu 1400`. 3. Probablement non : comparer à l'inventaire et au calendrier.

## Fiches liées
- [[Comparatif_des_protocoles_IT]]
- [[VLAN_et_trunk_802_1Q]]
- [[DHCP]]
- [[Guide_Wireshark]]

## Sources
- [S1] *RFC 826 - An Ethernet Address Resolution Protocol*, IETF, version STD 37, 1982-11 — https://www.rfc-editor.org/rfc/rfc826.txt
- [S2] *RFC 792 - Internet Control Message Protocol*, IETF, version STD 5, 1981-09 — https://www.rfc-editor.org/rfc/rfc792.txt
- [S3] *RFC 4443 - ICMPv6 for the IPv6 Specification*, IETF, version STD 89, 2006-03 — https://www.rfc-editor.org/rfc/rfc4443.txt
- [S4] *RFC 4890 - Recommendations for Filtering ICMPv6 Messages in Firewalls*, IETF, version RFC 4890, 2007-05 — https://www.rfc-editor.org/rfc/rfc4890.txt
- [S5] *RFC 5927 - ICMP Attacks against TCP*, IETF, version RFC 5927, 2010-07 — https://www.rfc-editor.org/rfc/rfc5927.txt
- [S6] *Display Filter Reference: Address Resolution Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/a/arp.html
- [S7] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
