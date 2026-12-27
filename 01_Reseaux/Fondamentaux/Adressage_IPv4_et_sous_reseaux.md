---
id: SAV-01-002
titre: Adressage IPv4 et sous-réseaux
domaine: 01_Reseaux
sous_domaine: Fondamentaux
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 2.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 791 - Internet Protocol"
    organisme: IETF
    version: "STD 5"
    date: 1981-09
    url: https://www.rfc-editor.org/rfc/rfc791.txt
  - titre: "RFC 950 - Internet Standard Subnetting Procedure"
    organisme: IETF
    version: "STD 5"
    date: 1985-08
    url: https://www.rfc-editor.org/rfc/rfc950.txt
  - titre: "RFC 4632 - Classless Inter-domain Routing"
    organisme: IETF
    version: "BCP 122"
    date: 2006-08
    url: https://www.rfc-editor.org/rfc/rfc4632.txt
  - titre: "RFC 3021 - Using 31-Bit Prefixes on Point-to-Point Links"
    organisme: IETF
    version: "Standards Track"
    date: 2000-12
    url: https://www.rfc-editor.org/rfc/rfc3021.txt
  - titre: "RFC 1918 - Address Allocation for Private Internets"
    organisme: IETF
    version: "BCP 5"
    date: 1996-02
    url: https://www.rfc-editor.org/rfc/rfc1918.txt
  - titre: "RFC 6598 - Shared Address Space"
    organisme: IETF
    version: "BCP 153"
    date: 2012-04
    url: https://www.rfc-editor.org/rfc/rfc6598.txt
  - titre: "RFC 6890 - Special-Purpose IP Address Registries"
    organisme: IETF
    version: "BCP 153"
    date: 2013-04
    url: https://www.rfc-editor.org/rfc/rfc6890.txt
  - titre: "RFC 5737 - IPv4 Address Blocks Reserved for Documentation"
    organisme: IETF
    version: "Informational"
    date: 2010-01
    url: https://www.rfc-editor.org/rfc/rfc5737.txt
  - titre: "RFC 5227 - IPv4 Address Conflict Detection"
    organisme: IETF
    version: "Standards Track"
    date: 2008-07
    url: https://www.rfc-editor.org/rfc/rfc5227.txt
  - titre: "RFC 2827 - Network Ingress Filtering"
    organisme: IETF
    version: "BCP 38"
    date: 2000-05
    url: https://www.rfc-editor.org/rfc/rfc2827.txt
  - titre: "RFC 3704 - Ingress Filtering for Multihomed Networks"
    organisme: IETF
    version: "BCP 84"
    date: 2004-03
    url: https://www.rfc-editor.org/rfc/rfc3704.txt
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)"
    organisme: ANSSI
    version: "1.0"
    date: 2016-06-24
    url: https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Adressage IPv4 et sous-réseaux

## L'essentiel en 3 lignes
- Une adresse IPv4 fait **32 bits**, écrits en 4 nombres de 0 à 255 (`192.168.10.10`).
- Le **préfixe** (`/26`) dit quelle partie désigne le réseau ; il décide qui est joignable **directement**.
- Un bon plan d'adressage rend les règles de filtrage **courtes et lisibles**.

## Fonctionnement
### Lire une adresse
Une adresse [S1] ne veut rien dire sans son préfixe, ou masque [S2][S3]. `192.168.10.70/26` :

```text
192      .168      .10       .70
11000000 .10101000 .00001010 .01|000110
└──────── 26 bits : réseau ─────┘└ 6 bits : machine
```
- 6 bits de machine : 2⁶ = **64** adresses.
- Réseau : tous les bits de machine à 0, soit `192.168.10.64`.
- Diffusion : tous à 1, soit `192.168.10.127`.
- Utilisables : 64 − 2 = **62**, de `.65` à `.126`.

### La méthode du pas, sans binaire
1. Prendre l'octet où le masque n'est ni 255 ni 0. Pour `/26`, c'est le 4e : 192.
2. **Pas** = 256 − 192 = **64**.
3. Les réseaux commencent aux multiples du pas : 0, 64, 128, 192.
4. 70 est entre 64 et 128 : réseau `.64`, diffusion `.127`.

**Autre exemple**, `172.16.37.200/20` : masque `255.255.240.0`, pas = 256 − 240 = 16 sur le 3e octet. 37 est entre 32 et 48 : réseau `172.16.32.0`, diffusion `172.16.47.255`.

### Tableau de référence
| Préfixe | Masque | Adresses | Utilisables | Pas | Usage courant |
|---|---|---|---|---|---|
| /16 | 255.255.0.0 | 65 536 | 65 534 | 1 (2e) | Bloc d'un site |
| /20 | 255.255.240.0 | 4 096 | 4 094 | 16 (3e) | Bloc d'un bâtiment |
| /22 | 255.255.252.0 | 1 024 | 1 022 | 4 (3e) | Regroupement de 4 réseaux /24 |
| /24 | 255.255.255.0 | 256 | 254 | 1 (3e) | Réseau de postes |
| /25 | 255.255.255.128 | 128 | 126 | 128 | |
| /26 | 255.255.255.192 | 64 | 62 | 64 | Serveurs |
| /27 | 255.255.255.224 | 32 | 30 | 32 | Administration |
| /28 | 255.255.255.240 | 16 | 14 | 16 | Zone exposée |
| /29 | 255.255.255.248 | 8 | 6 | 8 | |
| /30 | 255.255.255.252 | 4 | 2 | 4 | Liaison entre routeurs |
| /31 | 255.255.255.254 | 2 | **2** | 2 | Liaison point à point [S4] |
| /32 | 255.255.255.255 | 1 | 1 | 1 | Une seule machine (règle, route) |

### Comment une machine décide
Pour chaque envoi, elle compare la destination à son propre réseau :
- **même réseau** : elle cherche l'adresse MAC du destinataire avec ARP et lui écrit directement ;
- **autre réseau** : elle écrit à la **passerelle**.

Quand plusieurs routes conviennent, la **plus précise** gagne (préfixe le plus long) [S3]. `ip route get <adresse>` montre la décision réelle.

**Le masque faux, panne classique** : un poste en `/24` au lieu de `/26` croit voisines des machines qui sont derrière un routeur. Il les cherche en ARP, sans succès. Le reste fonctionne, ce qui égare le diagnostic.

### Plages à connaître
| Plage | Usage | Source |
|---|---|---|
| 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | Privé | [S5] |
| 100.64.0.0/10 | Partagé, côté opérateur (CGN) | [S6] |
| 127.0.0.0/8 | Boucle locale | [S7] |
| 169.254.0.0/16 | Lien local : la machine n'a **pas obtenu de bail DHCP** | [S7] |
| 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 | Documentation | [S8] |
| 198.18.0.0/15 | Essais de performance | [S7] |
| 240.0.0.0/4 | Réservé | [S7] |

Piège : `172.16.0.0/12` va de `172.16.0.0` à `172.31.255.255`. **`172.32.x.x` est public.**

### Construire un plan d'adressage
**Besoin** : 200 postes, 90 serveurs, 50 téléphones, 25 équipements d'administration, une liaison entre routeurs. **Méthode** : trier du plus grand au plus petit, puis découper un bloc réservé au site.

| Zone | Besoin | Réseau | Plage |
|---|---|---|---|
| Postes | 200 | `10.20.0.0/24` | .0.0 à .0.255 |
| Serveurs | 90 | `10.20.1.0/25` | .1.0 à .1.127 |
| Voix | 50 | `10.20.1.128/26` | .1.128 à .1.191 |
| Administration | 25 | `10.20.1.192/27` | .1.192 à .1.223 |
| Liaison | 2 | `10.20.1.224/31` | .1.224 à .1.225 |
| Réserve | | `10.20.2.0/23` | croissance |

Tout le site tient dans `10.20.0.0/22` : **une seule route** et une seule règle suffisent à le désigner.

**Conventions utiles (avis) :**
- un site, un bloc ; le 2e octet donne le site, le 3e la zone ;
- numéro de VLAN proche du 3e octet, voir [[VLAN_et_trunk_802_1Q]] ;
- passerelle toujours à la même place, en première ou dernière adresse ;
- plage DHCP séparée des adresses fixes, voir [[DHCP]] ;
- éviter `192.168.0.0/24` et `192.168.1.0/24` : ce sont les réseaux des box, donc des **conflits avec les télétravailleurs en VPN** ;
- éviter `172.17.0.0/16`, réseau par défaut de Docker.

### Regrouper et exclure
Des réseaux contigus se résument : `192.168.0.0/24`, `192.168.1.0/24` et `192.168.2.0/23` donnent `192.168.0.0/22`. Un regroupement n'est juste que si le premier réseau est **aligné** : `192.168.1.0/24` et `192.168.2.0/24` se suivent, mais ne se résument pas en `/23`.

### Calculer sans se tromper
```python
import ipaddress as ip
ip.ip_interface("172.16.37.200/20").network                          # 172.16.32.0/20
ip.ip_address("10.20.1.200") in ip.ip_network("10.20.1.128/26")       # False
list(ip.ip_network("192.168.10.0/24").subnets(new_prefix=26))         # quatre /26
```

### Dépannage
| Symptôme | Cause probable | Vérification |
|---|---|---|
| Adresse en `169.254.x.x` | Pas de réponse DHCP | VLAN du port, serveur DHCP, relais |
| Le réseau local marche, pas le reste | Passerelle absente ou fausse | `ip route`, `route print` |
| Certaines machines joignables, d'autres non | Masque faux | Comparer les masques des deux côtés |
| Coupures par intermittence | Adresse en double [S9] | `arping -D -I <carte> <adresse>`, journal du système |
| Un réseau distant inaccessible par VPN | Même plage chez soi et au bureau | Comparer les deux plans |

## Risques et attaques
- **Usurpation d'adresse source** : IPv4 ne prouve pas l'origine d'un paquet. Une adresse falsifiée sert notamment aux dénis de service [S10].
- **Réseau à plat** : une machine compromise atteint toutes les autres [S12].
- **Usurpation ARP** : sur le même sous-réseau, une machine se fait passer pour la passerelle [S13]. Un sous-réseau plus petit limite le nombre de victimes, l'inspection ARP les protège.
- **« C'est une adresse privée, donc c'est protégé »** : faux. Elle reste joignable par tout ce qui est à l'intérieur. La traduction d'adresses n'est pas un pare-feu, voir [[NAT]].
- **Règles trop larges** : autoriser `10.0.0.0/8` « pour simplifier » ouvre tous les sites présents et futurs.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Découper le réseau en zones homogènes, avec sous-réseaux dédiés et filtrage entre elles (mesure 19) | Essentiel | Recommandation | [S12] |
| Filtrer en entrée les paquets dont l'adresse source ne peut pas venir du réseau concerné | Essentiel | Recommandation (BCP) | [S10] |
| Vérification de l'adresse source sur les routeurs : mode strict, ou adapté si plusieurs liens | Renforcé | Recommandation (BCP) | [S11] |
| Activer l'inspection ARP (R38), avec DHCP snooping et IP Source Guard (R37) | Renforcé | Recommandation | [S13] |
| Tenir à jour un plan d'adressage documenté, avec réserve par site | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `iputils-ping`, `python3`.

```bash
# 1. Vérifier le plan de la fiche
python3 - <<'P'
import ipaddress as ip
plan = {"postes":"10.20.0.0/24","serveurs":"10.20.1.0/25","voix":"10.20.1.128/26","admin":"10.20.1.192/27","liaison":"10.20.1.224/31"}
r = {k: ip.ip_network(v) for k, v in plan.items()}
site = ip.ip_network("10.20.0.0/22")
for k, n in r.items(): print(f"{k:9}{n!s:17}{n.netmask!s:17}{n.num_addresses:4} adresses, dans le site : {n.subnet_of(site)}")
print("chevauchement :", any(a.overlaps(b) for x, a in r.items() for y, b in r.items() if x < y))
P

# 2. Deux machines, un masque juste
ip netns add a; ip netns add b
ip link add eth0 netns a type veth peer name eth0 netns b
ip -n a addr add 192.168.10.10/26 dev eth0
ip -n b addr add 192.168.10.20/26 dev eth0; ip -n b addr add 192.168.10.70/26 dev eth0
ip -n a link set eth0 up; ip -n b link set eth0 up
ip netns exec a ping -c1 -W1 192.168.10.20     # même /26 : réponse
ip netns exec a ping -c1 -W1 192.168.10.70     # autre /26 : Network is unreachable

# 3. Le même poste avec un masque faux
ip -n a addr flush dev eth0; ip -n a addr add 192.168.10.10/24 dev eth0
ip netns exec a ping -c1 -W1 192.168.10.70     # répond : les deux sont sur le même câble !
ip -n a neigh

ip netns del a; ip netns del b
```

1. L'étape 3 répond, alors que les deux adresses sont dans des `/26` différents. Que faut-il en conclure sur un sous-réseau **sans** séparation par VLAN ? (Le découpage IP seul ne cloisonne rien.)
2. Calculez à la main, puis vérifiez avec Python : réseau et diffusion de `10.45.200.130/21`.

*Exécuté le 2026-12-26 dans un conteneur jetable sans réseau.*

## Fiches liées
- [[Modele_OSI_et_TCP_IP]]
- [[IPv6_bases_et_securite]]
- [[VLAN_et_trunk_802_1Q]]
- [[Segmentation_et_zones]]
- [[DHCP]]
- [[NAT]]

## Sources
- [S1] *RFC 791 - Internet Protocol*, IETF, version STD 5, 1981-09 — https://www.rfc-editor.org/rfc/rfc791.txt
- [S2] *RFC 950 - Internet Standard Subnetting Procedure*, IETF, version STD 5, 1985-08 — https://www.rfc-editor.org/rfc/rfc950.txt
- [S3] *RFC 4632 - Classless Inter-domain Routing*, IETF, version BCP 122, 2006-08 — https://www.rfc-editor.org/rfc/rfc4632.txt
- [S4] *RFC 3021 - Using 31-Bit Prefixes on Point-to-Point Links*, IETF, version Standards Track, 2000-12 — https://www.rfc-editor.org/rfc/rfc3021.txt
- [S5] *RFC 1918 - Address Allocation for Private Internets*, IETF, version BCP 5, 1996-02 — https://www.rfc-editor.org/rfc/rfc1918.txt
- [S6] *RFC 6598 - Shared Address Space*, IETF, version BCP 153, 2012-04 — https://www.rfc-editor.org/rfc/rfc6598.txt
- [S7] *RFC 6890 - Special-Purpose IP Address Registries*, IETF, version BCP 153, 2013-04 — https://www.rfc-editor.org/rfc/rfc6890.txt
- [S8] *RFC 5737 - IPv4 Address Blocks Reserved for Documentation*, IETF, version Informational, 2010-01 — https://www.rfc-editor.org/rfc/rfc5737.txt
- [S9] *RFC 5227 - IPv4 Address Conflict Detection*, IETF, version Standards Track, 2008-07 — https://www.rfc-editor.org/rfc/rfc5227.txt
- [S10] *RFC 2827 - Network Ingress Filtering*, IETF, version BCP 38, 2000-05 — https://www.rfc-editor.org/rfc/rfc2827.txt
- [S11] *RFC 3704 - Ingress Filtering for Multihomed Networks*, IETF, version BCP 84, 2004-03 — https://www.rfc-editor.org/rfc/rfc3704.txt
- [S12] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S13] *Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)*, ANSSI, version 1.0, 2016-06-24 — https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
