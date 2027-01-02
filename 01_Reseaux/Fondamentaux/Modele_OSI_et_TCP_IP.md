---
id: SAV-01-001
titre: Modèle OSI et TCP/IP
domaine: 01_Reseaux
sous_domaine: Fondamentaux
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 2.0
date_verification: 2026-12-26
sources:
  - titre: "X.200 - Open Systems Interconnection, Basic Reference Model"
    organisme: UIT-T
    version: "07/1994"
    date: 1994-07
    url: https://www.itu.int/rec/T-REC-X.200-199407-I
  - titre: "RFC 1122 - Requirements for Internet Hosts"
    organisme: IETF
    version: "STD 3"
    date: 1989-10
    url: https://www.rfc-editor.org/rfc/rfc1122.txt
  - titre: "RFC 9293 - Transmission Control Protocol"
    organisme: IETF
    version: "STD 7"
    date: 2022-08
    url: https://www.rfc-editor.org/rfc/rfc9293.txt
  - titre: "RFC 768 - User Datagram Protocol"
    organisme: IETF
    version: "STD 6"
    date: 1980-08
    url: https://www.rfc-editor.org/rfc/rfc768.txt
  - titre: "RFC 894 - IP Datagrams over Ethernet Networks"
    organisme: IETF
    version: "STD 41"
    date: 1984-04
    url: https://www.rfc-editor.org/rfc/rfc894.txt
  - titre: "RFC 1191 - Path MTU Discovery"
    organisme: IETF
    version: "Draft Standard"
    date: 1990-11
    url: https://www.rfc-editor.org/rfc/rfc1191.txt
  - titre: "RFC 2923 - TCP Problems with Path MTU Discovery"
    organisme: IETF
    version: "Informational"
    date: 2000-09
    url: https://www.rfc-editor.org/rfc/rfc2923.txt
  - titre: "RFC 9000 - QUIC"
    organisme: IETF
    version: "Standards Track"
    date: 2021-05
    url: https://www.rfc-editor.org/rfc/rfc9000.txt
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Modèle OSI et TCP/IP

## L'essentiel en 3 lignes
- Un réseau se découpe en **couches** : chacune rend un service à celle du dessus.
- Le modèle **OSI** (7 couches) sert à raisonner ; la suite **TCP/IP** (4 couches) est celle d'Internet.
- Le modèle sert surtout à **dépanner** : on cherche la première couche qui échoue, en partant du bas.

## Fonctionnement
### Les deux modèles côte à côte
| OSI [S1] | Rôle en bref | TCP/IP [S2] | Unité | Adresse | Équipement | Exemples |
|---|---|---|---|---|---|---|
| 7 Application | Service rendu à l'utilisateur | Application | message | nom, URL | mandataire, pare-feu applicatif | HTTP, DNS, SMTP |
| 6 Présentation | Format, encodage, chiffrement | Application | message | | | UTF-8, TLS (classement discuté) |
| 5 Session | Organisation du dialogue | Application | message | | | |
| 4 Transport | De programme à programme | Transport | segment, datagramme | **port** | pare-feu à états | TCP, UDP |
| 3 Réseau | D'un réseau à l'autre | Internet | paquet | **adresse IP** | routeur | IP, ICMP |
| 2 Liaison | Entre voisins d'un même lien | Liaison | trame | **adresse MAC** | commutateur | Ethernet, Wi-Fi |
| 1 Physique | Les bits | (sous Liaison) | bit | | câble, répéteur | cuivre, fibre, radio |

La RFC 1122 indique que la couche Application d'Internet réunit en pratique les fonctions des couches 6 et 7 d'OSI [S2]. TLS, lui, se place entre transport et application : aucun modèle ne le range parfaitement (avis).

### L'encapsulation, chiffres à l'appui
Chaque couche ajoute son en-tête devant les données reçues du dessus :

```text
[ Ethernet 14 | IPv4 20 | TCP 20 | données : 1460 au plus ]  + contrôle Ethernet 4
               └──────────── 1500 octets : le MTU ───────┘
```
- **MTU** : taille maximale du paquet IP sur un lien. Ethernet transporte 1500 octets de données au plus [S5].
- **MSS** : taille maximale des données TCP. 1500 − 20 − 20 = **1460** en IPv4. En IPv6, l'en-tête fait 40 octets : 1500 − 40 − 20 = **1440**.
- Sans option MSS reçue, TCP suppose **536** octets en IPv4 et **1220** en IPv6 [S3].
- Un tunnel (VPN, VXLAN) ajoute ses propres en-têtes : il reste moins de place, d'où des pannes de MTU.

### Le trajet d'une requête web, étape par étape
Un poste `192.168.10.10` demande une page à `192.168.20.20`, derrière un routeur :

1. **Résolution du nom** en adresse IP : voir [[DNS_et_sa_securite]].
2. **Décision** : l'adresse est-elle dans mon sous-réseau ? Non, donc j'envoie à la **passerelle**.
3. **ARP** : « qui a l'adresse de la passerelle ? » Le routeur répond avec son adresse MAC.
4. **TCP** ouvre la connexion en trois messages : `SYN`, `SYN-ACK`, `ACK` [S3].
5. **TLS** puis **HTTP** circulent dans cette connexion.
6. Le **routeur** retire la trame, diminue le TTL, choisit la sortie et fabrique une nouvelle trame.

Ce qui change et ce qui ne change pas au passage du routeur (capture réelle de l'exercice) :

| Champ | Avant le routeur | Après le routeur |
|---|---|---|
| MAC source et destination | poste → routeur | routeur → serveur : **changées** |
| IP source et destination | .10.10 → .20.20 | **identiques** (sauf traduction, voir [[NAT]]) |
| TTL | 64 | **63** |
| Ports | 48530 → 8000 | identiques |

**Conséquence en sécurité** : l'adresse MAC d'une machine distante n'est jamais visible au-delà du premier routeur. Un filtrage par MAC n'a de sens que sur le lien local.

### TCP, UDP et QUIC

**Légende** : ✅ oui · ❌ non

| | TCP [S3] | UDP [S4] | QUIC [S8] |
|---|---|---|---|
| Connexion | ✅ Oui, 3 messages | ❌ Non | ✅ Oui, dans UDP |
| Ordre et retransmission | ✅ Oui | ❌ Non | ✅ Oui, par flux |
| Chiffrement | ❌ Non (ajouté par TLS) | ❌ Non | ✅ **Intégré** |
| Usage | Web, courriel, fichiers | DNS, voix, temps | HTTP/3 |
| Vu par un pare-feu | États lisibles | Requête et réponse | UDP 443, contenu opaque |

### Dépanner par les couches
| Couche | Question | Linux | Windows |
|---|---|---|---|
| 1-2 | Le lien est-il actif ? | `ip -br link` | `Get-NetAdapter` |
| 2 | Est-ce que je vois mon voisin ? | `ip neigh` | `arp -a` |
| 3 | Ai-je une adresse et une route ? | `ip -br addr`, `ip route get <ip>` | `ipconfig /all`, `route print` |
| 3 | La cible répond-elle ? Par où ? | `ping`, `traceroute -n` | `ping`, `tracert -d` |
| 4 | Le port est-il ouvert ? | `nc -vz <ip> 443` | `Test-NetConnection <ip> -Port 443` |
| 7 | Le nom est-il résolu ? | `dig <nom>` | `Resolve-DnsName <nom>` |
| 7 | Le service répond-il ? | `curl -v` | `curl.exe -v` |

**Lire le symptôme :**

| Ce qu'on observe | Ce que cela veut dire | Où chercher |
|---|---|---|
| `Network is unreachable` | Pas de route sur **ma** machine | Passerelle, masque |
| `No route to host` avec ARP `FAILED` | Le voisin ne répond pas à ARP | Câble, VLAN, machine éteinte |
| `Connection refused` (curl code 7) | La machine répond : **rien n'écoute** sur ce port | Service arrêté, mauvais port |
| Délai dépassé (curl code 28) | Aucun retour | Pare-feu qui jette, route de retour absente |
| `ping` passe, le web bloque sur les grosses pages | Trou noir de MTU | Voir ci-dessous |
| L'IP marche, pas le nom | Couche 7 : DNS | Serveur DNS |

Un `ping` sans réponse ne prouve pas une panne : ICMP est souvent filtré.

### Le trou noir de MTU
Un émetteur envoie des paquets « ne pas fragmenter ». Si un lien du trajet est plus petit, le routeur renvoie un message ICMP « fragmentation nécessaire », et l'émetteur réduit sa taille [S6]. **Si un pare-feu jette cet ICMP, la connexion s'ouvre puis se fige** : les petits paquets passent, pas les gros [S7].
- **Test** : `ping -M do -s 1472 <ip>` (Linux) ou `ping -f -l 1472 <ip>` (Windows). 1472 + 8 (ICMP) + 20 (IP) = 1500.
- **Correction** : laisser passer ICMP type 3 code 4. À défaut, réduire le MSS à l'entrée du tunnel.

## Risques et attaques
| Couche | Exemple de risque | Protection typique |
|---|---|---|
| 1 Physique | Branchement sur une prise accessible au public | Prises désactivées, locaux fermés |
| 2 Liaison | Usurpation ARP, faux serveur DHCP | [[Securite_des_switchs]], [[VLAN_et_trunk_802_1Q]] |
| 3 Réseau | Adresse IP source falsifiée | Filtrage d'entrée, [[Segmentation_et_zones]] |
| 4 Transport | Saturation par demandes de connexion | [[Ports_et_protocoles_courants]] |
| 7 Application | Identifiants en clair, injection | Protocoles chiffrés, code sûr |

Ce classement aide à comprendre (avis) : une attaque peut toucher plusieurs couches. Surtout, **une protection ne vaut que pour sa couche** : un VLAN n'arrête pas une injection SQL, et TLS n'empêche pas l'usurpation ARP, il la rend seulement inexploitable pour lire le contenu si le certificat est vérifié.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Segmenter le réseau en zones et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S9] |
| Utiliser des protocoles réseau sécurisés dès qu'ils existent (mesure 21) | Essentiel | Recommandation | [S9] |
| Restreindre ou désactiver les prises réseau des zones ouvertes au public (mesure 26) | Essentiel | Recommandation | [S9] |
| Maintenir un schéma du réseau à jour (mesure 4) | Essentiel | Recommandation | [S9] |
| Laisser passer les messages ICMP nécessaires à la découverte du MTU | Essentiel | Avis | [S7] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Les commandes créent un réseau virtuel dans une machine Linux de test (droits root), sans toucher au réseau réel. Paquets : `iproute2`, `tcpdump`, `traceroute`, `python3`, `curl`.

```bash
# Un poste (a), un routeur (r), un serveur (b)
for n in a r b; do ip netns add $n; done
ip link add eth0 netns a type veth peer name eth0 netns r
ip link add eth0 netns b type veth peer name eth1 netns r
ip -n a addr add 192.168.10.10/24 dev eth0
ip -n b addr add 192.168.20.20/24 dev eth0
ip -n r addr add 192.168.10.1/24 dev eth0
ip -n r addr add 192.168.20.1/24 dev eth1
ip -n a link set eth0 up; ip -n b link set eth0 up; ip -n r link set eth0 up; ip -n r link set eth1 up
ip netns exec r sysctl -qw net.ipv4.ip_forward=1
ip -n a route add default via 192.168.10.1
ip -n b route add default via 192.168.20.1

# 1. Voir le même paquet des deux côtés du routeur
ip netns exec b python3 -m http.server 8000 --bind 192.168.20.20 >/dev/null 2>&1 &
sleep 1
ip netns exec r timeout 5 tcpdump -i eth0 -nn -e -v -c 6 tcp > avant.txt 2>/dev/null &
ip netns exec r timeout 5 tcpdump -i eth1 -nn -e -v -c 6 tcp > apres.txt 2>/dev/null &
sleep 1
ip netns exec a curl -s -o /dev/null http://192.168.20.20:8000/
sleep 1; head -2 avant.txt; head -2 apres.txt      # MAC différentes, ttl 64 puis 63

# 2. Voisin et chemin
ip -n a neigh                                      # seulement la passerelle, jamais le serveur
ip netns exec a traceroute -n -m 3 192.168.20.20

# 3. Provoquer une panne de MTU
ip -n r link set eth1 mtu 1400
ip netns exec a ping -c 1 -W 1 -M do -s 1472 192.168.20.20   # Frag needed and DF set (mtu = 1400)
ip netns exec a ping -c 1 -W 1 -M do -s 1372 192.168.20.20   # passe : 1372 + 28 = 1400

# 4. Deux échecs différents
ip netns exec a curl -s -m 2 http://192.168.20.20:81/; echo "code $?"   # 7 : refusé
ip netns exec a curl -s -m 2 http://192.168.20.99/;    echo "code $?"   # échec : machine absente

# Nettoyage
kill %1; for n in a r b; do ip netns del $n; done
```

1. Relevez dans `avant.txt` et `apres.txt` ce qui change, et comparez au tableau de la fiche.
2. Pourquoi la table des voisins de `a` ne contient-elle pas l'adresse du serveur ?

*Exécuté le 2026-12-26 dans un conteneur jetable sans réseau ; les résultats de la fiche en viennent. Commandes Windows non exécutées.*

## Fiches liées
- [[Adressage_IPv4_et_sous_reseaux]]
- [[IPv6_bases_et_securite]]
- [[Ports_et_protocoles_courants]]
- [[VLAN_et_trunk_802_1Q]]
- [[NAT]]
- [[Segmentation_et_zones]]

## Sources
- [S1] *X.200 - Open Systems Interconnection, Basic Reference Model*, UIT-T, version 07/1994, 1994-07 — https://www.itu.int/rec/T-REC-X.200-199407-I
- [S2] *RFC 1122 - Requirements for Internet Hosts*, IETF, version STD 3, 1989-10 — https://www.rfc-editor.org/rfc/rfc1122.txt
- [S3] *RFC 9293 - Transmission Control Protocol*, IETF, version STD 7, 2022-08 — https://www.rfc-editor.org/rfc/rfc9293.txt
- [S4] *RFC 768 - User Datagram Protocol*, IETF, version STD 6, 1980-08 — https://www.rfc-editor.org/rfc/rfc768.txt
- [S5] *RFC 894 - IP Datagrams over Ethernet Networks*, IETF, version STD 41, 1984-04 — https://www.rfc-editor.org/rfc/rfc894.txt
- [S6] *RFC 1191 - Path MTU Discovery*, IETF, version Draft Standard, 1990-11 — https://www.rfc-editor.org/rfc/rfc1191.txt
- [S7] *RFC 2923 - TCP Problems with Path MTU Discovery*, IETF, version Informational, 2000-09 — https://www.rfc-editor.org/rfc/rfc2923.txt
- [S8] *RFC 9000 - QUIC*, IETF, version Standards Track, 2021-05 — https://www.rfc-editor.org/rfc/rfc9000.txt
- [S9] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
