---
id: SAV-13-006
titre: "Commandes réseau Windows et Linux - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Decouverte_et_diagnostic
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "ipconfig"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig
  - titre: "netstat"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat
  - titre: "tracert"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert
  - titre: "pathping"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/pathping
  - titre: "Packet Monitor (Pktmon)"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/networking/technologies/pktmon/pktmon
  - titre: "ss(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/ss.8.html
  - titre: "ip-route(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/ip-route.8.html
  - titre: "ping(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/ping.8.html
  - titre: "traceroute(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/traceroute.8.html
  - titre: "Test-NetConnection"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection
  - titre: "Get-NetTCPConnection"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection
  - titre: "ip-rule(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/ip-rule.8.html
  - titre: "ip-neighbour(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/ip-neighbour.8.html
  - titre: "IP Sysctl"
    organisme: Linux Kernel Documentation
    version: "page consultée"
    date: 2026-12-27
    url: https://www.kernel.org/doc/Documentation/networking/ip-sysctl.rst
  - titre: "tcp(7)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man7/tcp.7.html
  - titre: "RFC 4821 - Packetization Layer Path MTU Discovery"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc4821.txt
  - titre: "tracepath(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/tracepath.8.html
  - titre: "ip-monitor(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/ip-monitor.8.html
  - titre: "ethtool(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/ethtool.8.html
  - titre: "tc-netem(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/tc-netem.8.html
  - titre: "route"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/route_ws2008
  - titre: "pktmon etl2pcap"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/pktmon-etl2pcap
  - titre: "netsh trace"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-trace
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Commandes réseau Windows et Linux : guide et aide-mémoire

## L'essentiel en 3 lignes
- Une dizaine de commandes déjà installées suffit à localiser la plupart des pannes réseau.
- Procéder **de bas en haut** : carte, adresse, passerelle, routage, nom, port, application.
- Un `ping` qui échoue **ne prouve pas** une panne, et un `ping` qui marche ne prouve pas que le service fonctionne.

## Fonctionnement
### La méthode, étape par étape
| Étape | Question | Windows | Linux |
|---|---|---|---|
| 1 | La carte est-elle active ? | `Get-NetAdapter` | `ip -br link` |
| 2 | Quelle adresse, quel masque, quel DNS ? | `ipconfig /all` | `ip -br addr` ; `resolvectl status` |
| 3 | La passerelle répond-elle ? | `ping 10.10.0.254` | `ping -c 4 10.10.0.254` |
| 4 | Par où passe-t-on ? | `tracert -d 10.20.0.2` | `ip route get 10.20.0.2` ; `traceroute -n 10.20.0.2` |
| 5 | Le nom est-il traduit ? | `Resolve-DnsName intranet.test` | `getent hosts intranet.test` |
| 6 | Le port est-il ouvert ? | `Test-NetConnection 10.20.0.2 -Port 443` | `nc -zv -w 2 10.20.0.2 443` |
| 7 | Le service écoute-t-il ? (sur le serveur) | `netstat -ano` | `ss -ltnp` |

S'arrêter à la première étape qui échoue : les suivantes échoueront aussi.

### Interpréter une adresse
| Adresse observée | Signification |
|---|---|
| `169.254.x.x` | Aucun serveur DHCP n'a répondu : voir [[DHCP]] |
| `127.0.0.1` | La machine elle-même |
| Bon réseau, mauvais masque | Une partie des machines reste injoignable : voir [[Adressage_IPv4_et_sous_reseaux]] |
| Pas de passerelle | Réseau local seulement |

## Aide-mémoire Windows
| Commande | Usage |
|---|---|
| `ipconfig /release` puis `/renew` | Redemander une adresse [S1] |
| `ipconfig /displaydns`, `/flushdns` | Voir, vider le cache DNS [S1] |
| `ping -n 10 -l 1472 -f 10.20.0.2` | 10 essais de 1 472 octets sans découpage |
| `tracert -d` | Chemin, sans traduire les noms : **plus rapide** [S3] |
| `pathping -n` | Chemin **et pertes** à chaque étape ; prend plusieurs minutes [S4] |
| `netstat -ano` | Connexions et ports, avec le numéro de processus [S2] |
| `netstat -anob` | Idem avec le nom du programme, en administrateur [S2] |
| `arp -a` | Voisins connus |
| `route print -4` | Table de routage |
| `netsh winhttp show proxy` | Proxy du système |
| `pktmon` | Capture intégrée à Windows, sans rien installer [S5] |

**PowerShell, à préférer dans un script** : le résultat est un objet que l'on filtre.
```powershell
Test-NetConnection 10.20.0.2 -Port 443                       # TcpTestSucceeded : True ou False
Test-NetConnection 10.20.0.2 -TraceRoute
Get-NetIPConfiguration                                       # adresse, passerelle, DNS
Find-NetRoute -RemoteIPAddress 10.20.0.2                     # route et adresse source choisies
Get-DnsClientServerAddress -AddressFamily IPv4
Get-NetFirewallProfile | Select-Object Name, Enabled
```
**Quel programme écoute sur quel port ?**
```powershell
Get-NetTCPConnection -State Listen | Sort-Object LocalPort |
  Select-Object LocalAddress, LocalPort, @{n='Processus';e={(Get-Process -Id $_.OwningProcess).ProcessName}}
```

## Aide-mémoire Linux
| Commande | Usage | Ancienne commande |
|---|---|---|
| `ip -br addr` | Adresses, une ligne par carte | `ifconfig` |
| `ip route`, `ip route get 10.20.0.2` | Table, puis **route réellement choisie** [S7] | `route -n` |
| `ip neigh` | Voisins : `REACHABLE`, `STALE`, `FAILED` | `arp -n` |
| `ss -ltnp` | Ports TCP en écoute et programme [S6] | `netstat -ltnp` |
| `ss -tnp state established` | Connexions en cours | `netstat -tnp` |
| `ss -s` | Totaux | |
| `ip -s link show eth0` | Erreurs et pertes de la carte | `ifconfig` |
| `ethtool eth0` | Vitesse et duplex négociés | |
| `ping -c 4 -M do -s 1472 10.20.0.2` | Taille maximale sans découpage [S8] | |
| `traceroute -n -T -p 443 10.20.0.2` | Chemin vers un **port TCP**, utile si l'ICMP est filtré [S9] | |
| `mtr -n -r -c 50 10.20.0.2` | Chemin et pertes, en rapport | |
| `curl -v -o /dev/null https://intranet.test` | Nom, connexion, certificat, réponse HTTP | |

**Où passe le temps d'une page Web ?**
```bash
curl -s -o /dev/null -w 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  total %{time_total}\n' https://intranet.test/
```
Les temps sont **cumulés** : le temps du serveur est la différence entre `total` et `tls`.

### Lire `ss -ltnp`
| Adresse locale | Qui peut se connecter |
|---|---|
| `127.0.0.1:5432` | La machine seule |
| `10.20.0.2:443` | Par cette carte |
| `0.0.0.0:80` ou `*:80` | **Tout le monde** : vérifier que c'est voulu |
| `[::]:22` | IPv6, et souvent IPv4 aussi |

## Trois messages, trois pannes
| Message | Ce qui s'est passé | Où chercher |
|---|---|---|
| **Connexion refusée** (immédiat) | La machine a répondu : aucun service sur ce port | Service arrêté, mauvais port |
| **Délai dépassé** | Rien n'est revenu | Pare-feu, machine éteinte, **route de retour** |
| **Réseau inaccessible** | Le poste n'a pas de route | Passerelle, VPN |

### La panne du retour
L'aller fonctionne, mais le serveur ne sait pas répondre : route absente ou autre passerelle. Vu du client, c'est un simple délai dépassé. **La preuve se fait sur le serveur**, avec une capture : la requête arrive, aucune réponse ne part. L'exercice le reproduit.

### Chercher la taille maximale (MTU)
Symptôme : le `ping` marche, les pages restent blanches, souvent dans un VPN.
1. Essayer 1 472 octets sans découpage : 1 472 + 8 (ICMP) + 20 (IP) = 1 500.
2. En cas d'échec, descendre : 1 400, 1 360…
3. La plus grande valeur qui passe, plus 28, est le MTU du chemin.

### Lire un `traceroute`
| Observation | Sens |
|---|---|
| `* * *` au milieu, puis la suite répond | Ce routeur ne répond pas : **normal** |
| `* * *` jusqu'à la fin | Filtrage ou panne après la dernière réponse |
| Délai élevé à **une** étape seulement | Routeur peu pressé de répondre : sans gravité |
| Délai élevé à partir d'une étape **et jusqu'au bout** | Vrai point lent |
| Deux adresses qui alternent sans fin | Boucle de routage |

### Erreurs fréquentes
- Conclure « le serveur est en panne » parce que le `ping` est bloqué : tester le **port**.
- Tester depuis son propre poste au lieu du poste en panne.
- Oublier le proxy : le navigateur passe par lui, pas `Test-NetConnection`.
- Désactiver le pare-feu « pour voir » et l'oublier : lire plutôt ses journaux.

## Pour aller plus loin
### Ce que le noyau fait d'un paquet
1. **Quelle route ?** Linux lit d'abord les **règles** (`ip rule`), dans l'ordre des priorités : 0 pour la table `local`, 32766 pour `main`, 32767 pour `default` [S12]. Une règle ajoutée passe avant `main`.
2. **Quelle adresse source ?** Celle du champ `src` de la route : `ip route get` l'affiche.
3. **Quel voisin ?** Le prochain saut, pas la destination, est cherché dans la table des voisins (voir [[ARP_et_ICMP]]).
4. **Quelle taille ?** Un paquet plus grand que la MTU du lien est découpé, ou refusé si le découpage est interdit.

| État d'un voisin | Sens [S13] | À faire |
|---|---|---|
| `REACHABLE` | Entrée valide jusqu'à expiration du délai | Rien |
| `STALE` | Valide mais à confirmer | Rien : état courant |
| `INCOMPLETE`, `FAILED` | Aucune réponse | Machine éteinte, mauvais VLAN, masque faux |
| `PERMANENT` | Posée à la main | Vérifier qu'elle est encore juste |

La table des voisins est limitée : au plus 1 024 entrées non permanentes par défaut [S14]. Un très grand réseau à plat ou un balayage peut la remplir.

### Lire les états TCP
| État | Beaucoup de lignes veut dire |
|---|---|
| `SYN-SENT` | Le client n'a pas de réponse : filtrage ou route |
| `SYN-RECV` | Le serveur attend la fin de l'ouverture : retour perdu ou inondation |
| `CLOSE-WAIT` | L'autre côté a fermé, **le programme local ne ferme pas** : défaut du logiciel |
| `FIN-WAIT-2` | Nous avons fermé, l'autre côté non |
| `TIME-WAIT` | Fermeture normale, en attente. Gênant seulement si les ports manquent |

```bash
ss -tnp state close-wait                                   # quel programme oublie de fermer ?
ss -tn state established '( dport = :443 or sport = :443 )'
ss -ltn 'sport = :443'                                     # Recv-Q : ouvertures en attente ; Send-Q : maximum
nstat -az TcpExtListenOverflows TcpExtListenDrops          # file d'attente débordée ?
```
**`ss -tin`, les champs utiles** [S6] : `rtt` (délai moyen / variation, en ms), `cwnd` (fenêtre d'envoi), `retrans` (renvois en cours / au total), `mss` (taille utile), `pmtu` (MTU du chemin). Un `retrans` qui monte avec un `rtt` stable indique des pertes.

### Pourquoi une panne dure un temps précis
| Réglage Linux | Valeur par défaut | Effet visible |
|---|---|---|
| `tcp_syn_retries` | 6 | Une connexion vers un port **filtré** échoue après 131 s [S14] |
| `tcp_retries2` | 15 | Une connexion ouverte coupée sans prévenir tient au moins 924 s [S14] |
| `tcp_keepalive_time` | 7 200 s | Première vérification d'une connexion muette, si le programme l'a demandée [S15] |
| `ip_local_port_range` | 32768 à 60999 | Ports de départ disponibles [S14] |

Un pare-feu qui oublie les connexions muettes avant 2 h coupe donc des sessions que les deux machines croient ouvertes : c'est la panne « ça marche le matin, puis ça se fige ».

### Le trou noir de MTU
**Symptôme :** le ping passe, la connexion s'ouvre, les petites pages s'affichent, les grosses **figent**. **Cause :** un lien plus étroit (tunnel, VPN) et un pare-feu qui jette le message ICMP annonçant la bonne taille. La RFC 4821 décrit ce cas et une méthode qui se passe de l'ICMP [S16].

| Remède | Où | Remarque |
|---|---|---|
| Laisser passer l'ICMP « destination inaccessible » | Pare-feu | **Le vrai remède** |
| Réduire la MSS annoncée | Routeur du lien étroit | TCP seulement |
| `net.ipv4.tcp_mtu_probing=1` | Serveur | S'active quand un trou noir est détecté [S15] |
| Baisser la MTU de la carte | Poste | Dernier recours |

`tracepath -n 10.20.0.2` montre la MTU du chemin **sans être root** [S17] ; il dépend lui aussi de l'ICMP.

### Lenteur : latence, pertes ou serveur ?
```bash
curl -s -o /dev/null -w 'nom %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  1er octet %{time_starttransfer}  total %{time_total}\n' https://intranet.test/
```
Les temps sont cumulés depuis le départ. Comparer les écarts :

| Ce qui est long | Coupable probable |
|---|---|
| `nom` | Serveur DNS : voir [[Guide_nslookup_et_dig]] |
| `tcp` moins `nom` | Latence du réseau (un aller-retour) |
| `tls` moins `tcp` | Latence, ou serveur chargé |
| `1er octet` moins `tls` | **L'application**, pas le réseau |
| `total` moins `1er octet` | Débit ou pertes |

### Machines à plusieurs cartes
Le serveur reçoit par une carte et répond par l'autre. Avec `rp_filter=1`, Linux **jette** même le paquet entrant, car il n'arrive pas par la carte de retour ; en mode 2, il suffit que la source soit joignable par une carte quelconque [S14]. La valeur du noyau est 0, mais des distributions l'activent [S14]. Compteur à surveiller : `nstat -az TcpExtIPReversePathFilter`. Remède : une table de routage par carte (exercice 2).

### Autres commandes Linux
| Commande | Usage |
|---|---|
| `ip monitor link route neigh` | **Voir en direct** cartes, routes et voisins qui changent [S18] |
| `ip route get 10.9.0.1 from 10.1.0.1` | Route choisie pour une source donnée |
| `ip route show table all` | Toutes les tables |
| `ip -j route \| jq -r '.[].dst'` | Sortie JSON, pour un script |
| `ethtool -S eth0` | Compteurs détaillés de la carte [S19] |
| `ethtool -k eth0` | Calculs confiés à la carte [S19] |
| `arping -D -I eth0 -c 2 10.1.0.1` | Adresse déjà prise ? Une réponse = oui |
| `arping -I eth0 -c 1 10.1.0.9` | Présence sur le même réseau, même si le ping est filtré |
| `tc qdisc add dev eth0 root netem delay 80ms loss 8%` | **En lab** : simuler un mauvais lien [S20] |

### Autres commandes Windows
| Commande | Usage |
|---|---|
| `Find-NetRoute -RemoteIPAddress 10.20.0.2` | Route et adresse source choisies |
| `Get-NetIPInterface -AddressFamily IPv4` | Priorité (métrique) et MTU de chaque carte |
| `netsh interface ipv4 show subinterfaces` | MTU et octets par carte |
| `Get-NetAdapterStatistics` | Trafic, erreurs et rejets |
| `Get-NetConnectionProfile` | Réseau public, privé ou domaine : change les règles du pare-feu |
| `netsh interface ipv4 show dynamicport tcp` | Ports de départ : 49152, sur 16384 ports, sur le poste d'essai |
| `netsh interface ipv4 show excludedportrange protocol=tcp` | Ports **réservés** : « accès refusé » alors que rien n'écoute |
| `netsh interface portproxy show all` | Redirections cachées : à vérifier lors d'une enquête |
| `Get-NetTCPConnection -State CloseWait` | Connexions non fermées |
| `route -p add 10.41.0.0 mask 255.255.0.0 10.27.0.1` | Route **gardée** au redémarrage [S21] |

**Capturer sans rien installer**, en administrateur [S5] [S22] :
```powershell
pktmon filter add -i 10.20.0.2 -t tcp
pktmon start --capture --comp nics --pkt-size 0 --file-name C:\Temp\trace.etl
pktmon counters
pktmon stop
pktmon etl2pcap C:\Temp\trace.etl --out C:\Temp\trace.pcapng
pktmon filter remove
```
`--type drop` ne garde que les paquets **jetés par Windows** [S5]. Lire ensuite le fichier dans [[Guide_Wireshark]]. `netsh trace start capture=yes tracefile=C:\Temp\t.etl` fait un travail voisin [S23].

## Risques et attaques
| Risque | Ce que ces commandes montrent |
|---|---|
| Service exposé par erreur | Écoute sur `0.0.0.0` au lieu de `127.0.0.1` |
| Programme inconnu en écoute | `netstat -anob`, `ss -ltnp` |
| Connexions sortantes anormales | `Get-NetTCPConnection -State Established` vers une adresse inconnue |
| Usurpation de la passerelle | Deux adresses IP avec la même adresse MAC dans `arp -a` ou `ip neigh` |
| DNS détourné | Serveur inattendu dans `ipconfig /all` |

Les mêmes commandes servent à un intrus pour découvrir le réseau. Une rafale de `ipconfig`, `net`, `arp` et `route` lancée par un compte bureautique mérite une alerte : voir [[EDR_et_antivirus]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Services internes en écoute sur la seule adresse utile | Essentiel | Avis | [S6] |
| Relevé régulier des ports en écoute, comparé à une liste validée | Renforcé | Avis | [S2] |
| Lignes de commande journalisées sur les postes et serveurs | Renforcé | Avis | — |
| Pare-feu local laissé actif pendant un diagnostic | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les commandes Windows ont été lancées une fois sur un poste Windows 11, sauf la capture `pktmon` (droits d'administrateur) et le renouvellement d'adresse.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y iproute2 iputils-ping traceroute netcat-openbsd tcpdump nftables python3
mkdir -p ~/lab && cd ~/lab
```

Trois machines simulées : un client, un routeur et un serveur. Le script fait un diagnostic complet, puis provoque la panne du retour.

**`pannes.sh`**
```bash
# client 10.10.0.1 -- routeur -- serveur 10.20.0.2
for n in cli rtr srv; do ip netns add $n; ip -n $n link set lo up; done
ip link add c0 netns cli type veth peer name r0 netns rtr; ip link add r1 netns rtr type veth peer name s0 netns srv
ip -n cli addr add 10.10.0.1/24 dev c0; ip -n rtr addr add 10.10.0.254/24 dev r0; ip -n rtr addr add 10.20.0.254/24 dev r1; ip -n srv addr add 10.20.0.2/24 dev s0
for x in "cli c0" "rtr r0" "rtr r1" "srv s0"; do set -- $x; ip -n $1 link set $2 up; done
ip -n cli route add default via 10.10.0.254; ip -n srv route add default via 10.20.0.254; ip netns exec rtr sysctl -qw net.ipv4.ip_forward=1
ip netns exec srv python3 -m http.server 80 >/dev/null 2>&1 &
ip netns exec srv nft 'table ip f { chain i { type filter hook input priority 0; tcp dport 8443 drop; }; }'
C="ip netns exec cli"; until $C nc -z 10.20.0.2 80 2>/dev/null; do sleep 0.5; done
echo "== adresse et route"; $C ip -br addr show c0 | awk '{print $1,$2,$3}'; $C ip route get 10.20.0.2 | head -1
echo "== ping";       $C ping -c 2 -q 10.20.0.2 | grep packets
echo "== voisins";    $C ip neigh | awk '{print $1,$NF}'
echo "== chemin";     $C traceroute -n -q 1 10.20.0.2 | tail -n +2 | awk '{print $1,$2}'
echo "== ports";      for p in 80 81 8443; do echo "$p : $($C nc -nzvw2 10.20.0.2 $p 2>&1 | grep -o 'succeeded\|refused\|timed out')"; done
echo "== écoute";     ip netns exec srv ss -ltnp | awk 'NR>1{print $1,$4,$6}'
ip -n srv route del default
echo "== panne : route de retour supprimée"; $C ping -c 2 -W 1 -q 10.20.0.2 | grep packets
ip netns exec srv tcpdump -nni s0 -c 1 -w vu.pcap icmp 2>/dev/null & sleep 1; $C ping -c 1 -W 1 10.20.0.2 >/dev/null; sleep 1
echo "reçu par le serveur :"; tcpdump -nn -r vu.pcap 2>/dev/null | cut -d' ' -f2-9
echo "réponse du serveur :"; ip netns exec srv ping -c1 -W1 10.10.0.1 2>&1 | head -1
```
```bash
bash pannes.sh
```
**Résultat obtenu lors de l'essai**
```text
== adresse et route
c0@if2 UP 10.10.0.1/24
10.20.0.2 via 10.10.0.254 dev c0 src 10.10.0.1 uid 0 
== ping
2 packets transmitted, 2 received, 0% packet loss, time 1024ms
== voisins
10.10.0.254 REACHABLE
== chemin
1 10.10.0.254
2 10.20.0.2
== ports
80 : succeeded
81 : refused
8443 : timed out
== écoute
LISTEN 0.0.0.0:80 users:(("python3",pid=30,fd=3))
== panne : route de retour supprimée
2 packets transmitted, 0 received, 100% packet loss, time 1005ms
reçu par le serveur :
IP 10.10.0.1 > 10.20.0.2: ICMP echo request, id
réponse du serveur :
ping: connect: Network is unreachable
```
**Questions**
1. Que signifient les trois réponses de l'étape « ports » ?
2. Pendant la panne, le client peut-il savoir que sa requête arrive ?
3. Quelle commande répare le serveur ?

*Réponses :* 1. 80 fonctionne ; 81 n'a pas de service ; 8443 est filtré. 2. Non, il voit 100 % de pertes ; seule la capture côté serveur le montre. 3. `ip route add default via 10.20.0.254`.

### Exercice 2 : cinq pannes difficiles
Le ping répond, et pourtant rien ne marche. Quatre machines simulées, dont un serveur à deux cartes. Installer aussi `curl`.

**`pannes2.sh`**
```bash
# client 10.10.0.1 -- rtr -- 10.15.0.0/24 -- rt2 -- serveur 10.20.0.2 ; second lien direct : rtr -- 10.30.0.2 serveur
for n in cli rtr rt2 srv dbl; do ip netns add $n; ip -n $n link set lo up; done
lien(){ ip link add $2 netns $1 type veth peer name $5 netns $4; ip -n $1 addr add $3 dev $2; ip -n $4 addr add $6 dev $5; ip -n $1 link set $2 up; ip -n $4 link set $5 up; }
ip -n rtr link add br0 type bridge; ip -n rtr addr add 10.10.0.254/24 dev br0; ip -n rtr link set br0 up
for x in "cli c0 p1 10.10.0.1" "dbl d0 p2 10.10.0.9"; do set -- $x; ip link add $2 netns $1 type veth peer name $3 netns rtr; ip -n rtr link set $3 master br0 up; ip -n $1 addr add $4/24 dev $2; ip -n $1 link set $2 up; done
lien rtr w0 10.15.0.1/24 rt2 w1 10.15.0.2/24; lien rt2 l0 10.20.0.254/24 srv s0 10.20.0.2/24; lien rtr m0 10.30.0.254/24 srv s1 10.30.0.2/24
for n in rtr rt2; do ip netns exec $n sysctl -qw net.ipv4.ip_forward=1; done
ip -n cli route add default via 10.10.0.254; ip -n rtr route add 10.20.0.0/24 via 10.15.0.2; ip -n rt2 route add 10.10.0.0/24 via 10.15.0.1; ip -n srv route add default via 10.20.0.254
C="ip netns exec cli"; V="ip netns exec srv"; mkdir -p site; echo court > site/petit; head -c 300000 /dev/zero > site/gros
(cd site; $V python3 -m http.server 80 >/dev/null 2>&1) & until $C nc -z 10.20.0.2 80 2>/dev/null; do sleep 0.3; done
web(){ $C curl -s -o /dev/null -m ${2:-4} -w "$1 : %{size_download} octets, code de sortie %{exitcode}\n" http://10.20.0.2/$1; }

echo "=== 1. Trou noir de MTU"
ip -n rtr link set w0 mtu 1400; ip -n rt2 link set w1 mtu 1400
ip netns exec rt2 nft 'table ip f { chain o { type filter hook output priority 0; icmp type destination-unreachable drop; }; }'
web petit; web gros & sleep 2; $V ss -tin state established | grep -o ' mss:[0-9]*\| retrans:[0-9/]*\| unacked:[0-9]*' | paste -sd' '; wait %2
for t in 1472 1372 1373; do $C ping -c1 -W1 -M do -s $t 10.20.0.2 2>&1 | grep -q '1 received' && echo "ping $t : passe" || echo "ping $t : bloqué"; done
echo "-- remède A : le serveur sonde lui-même la taille"; $V sysctl -w net.ipv4.tcp_mtu_probing=1; web gros 15
$V sysctl -qw net.ipv4.tcp_mtu_probing=0; $V ip tcp_metrics flush 2>/dev/null
echo "-- remède B : le routeur réduit la MSS annoncée"
ip netns exec rt2 nft 'table ip m { chain f { type filter hook forward priority -150; tcp flags syn tcp option maxseg size set rt mtu; }; }'; web gros

echo "=== 2. Lenteur : latence ou pertes ?"
mesure(){ $C ping -q -c 100 -i 0.02 10.20.0.2 | sed -n 's/.*received, \(.*\) packet loss.*/pertes \1/p;s/^rtt[^=]*= /min,moy,max,écart /p' | paste -sd' '; $C curl -s -o /dev/null -m 30 -w 'connexion %{time_connect} s, premier octet %{time_starttransfer} s, total %{time_total} s\n' http://10.20.0.2/gros; }
echo "-- sans défaut"; mesure
ip netns exec rtr tc qdisc add dev br0 root netem delay 80ms; echo "-- 80 ms de latence"; mesure
ip netns exec rtr tc qdisc change dev br0 root netem delay 80ms loss 8%; echo "-- 80 ms et 8 % de pertes"; mesure
ip netns exec rtr tc -s qdisc show dev br0 | grep -o 'dropped [0-9]*' | sed 's/dropped [1-9][0-9]*/compteur du routeur : paquets jetés > 0/'; ip netns exec rtr tc qdisc del dev br0 root

echo "=== 3. Serveur à deux cartes : la réponse sort par l'autre"
$V sysctl -qw net.ipv4.conf.all.rp_filter=1; $V sysctl -qw net.ipv4.conf.s1.rp_filter=1
$C ping -c 3 -i 0.2 -W 1 -q 10.30.0.2 | grep packets | cut -d, -f1-3; echo "route de retour : $($V ip route get 10.10.0.1 from 10.30.0.2 | head -1)"
$V nstat -az TcpExtIPReversePathFilter | tail -1 | awk '{print $1,$2}'
echo "-- remède : une table de routage par carte"; $V ip route add default via 10.30.0.254 dev s1 table 30; $V ip rule add from 10.30.0.2 lookup 30
$V ip rule show; echo "route de retour : $($V ip route get 10.10.0.1 from 10.30.0.2 | head -1)"; $C ping -c 3 -i 0.2 -W 1 -q 10.30.0.2 | grep packets | cut -d, -f1-3

echo "=== 4. Une adresse en double : celle de la passerelle"
ip -n dbl addr add 10.10.0.254/24 dev d0; ip -n cli neigh flush all; $C tcpdump -nn -i c0 -c 3 -w arp.pcap arp 2>/dev/null & sleep 1
$C ping -c 1 -W 1 10.10.0.254 >/dev/null; sleep 1; ip netns exec cli pkill tcpdump; sleep 0.5
echo "réponses ARP pour 10.10.0.254 : $(tcpdump -nn -r arp.pcap 'arp[6:2]=2' 2>/dev/null | grep -o 'is-at [0-9a-f:]*' | sort -u | wc -l) cartes différentes"

echo "=== 5. Programme qui ne ferme pas ses connexions"
cat > fuite.py <<'P'
import socket,time
s=socket.create_server(('',9000)); g=[]
while True: g.append(s.accept())
P
$V python3 fuite.py & sleep 0.7; for i in 1 2 3 4 5; do $C nc -zw1 10.20.0.2 9000 2>/dev/null; done; sleep 0.3
echo "côté serveur : $($V ss -Htn state close-wait | wc -l) CLOSE-WAIT"; echo "côté client  : $($C ss -Htn state fin-wait-2 | wc -l) FIN-WAIT-2"
$V ss -ltn 'sport = :9000' | awk '{print $1,$2,$3,$4}'; kill $(jobs -p) 2>/dev/null; pkill python3
```
```bash
bash pannes2.sh      # en root, dans ~/lab
```
**Résultat obtenu lors de l'essai** (les temps et les pertes varient)
```text
=== 1. Trou noir de MTU
petit : 6 octets, code de sortie 0
 mss:1448  unacked:11  retrans:1/3
gros : 0 octets, code de sortie 28
ping 1472 : bloqué
ping 1372 : passe
ping 1373 : bloqué
-- remède A : le serveur sonde lui-même la taille
net.ipv4.tcp_mtu_probing = 1
gros : 300000 octets, code de sortie 0
-- remède B : le routeur réduit la MSS annoncée
gros : 300000 octets, code de sortie 0
=== 2. Lenteur : latence ou pertes ?
-- sans défaut
pertes 0% min,moy,max,écart 0.037/0.067/0.164/0.022 ms
connexion 0.000108 s, premier octet 0.000882 s, total 0.001020 s
-- 80 ms de latence
pertes 0% min,moy,max,écart 80.105/80.360/80.709/0.143 ms, pipe 4
connexion 0.080858 s, premier octet 0.163963 s, total 0.485521 s
-- 80 ms et 8 % de pertes
pertes 7% min,moy,max,écart 80.067/80.174/80.408/0.077 ms, pipe 4
connexion 0.080447 s, premier octet 0.161464 s, total 4.614196 s
compteur du routeur : paquets jetés > 0
=== 3. Serveur à deux cartes : la réponse sort par l'autre
3 packets transmitted, 0 received, 100% packet loss
route de retour : 10.10.0.1 from 10.30.0.2 via 10.20.0.254 dev s0 uid 0
TcpExtIPReversePathFilter 3
-- remède : une table de routage par carte
0:	from all lookup local
32765:	from 10.30.0.2 lookup 30
32766:	from all lookup main
32767:	from all lookup default
route de retour : 10.10.0.1 from 10.30.0.2 via 10.30.0.254 dev s1 table 30 uid 0
3 packets transmitted, 3 received, 0% packet loss
=== 4. Une adresse en double : celle de la passerelle
réponses ARP pour 10.10.0.254 : 2 cartes différentes
=== 5. Programme qui ne ferme pas ses connexions
côté serveur : 5 CLOSE-WAIT
côté client  : 5 FIN-WAIT-2
State Recv-Q Send-Q Local
LISTEN 0 128 0.0.0.0:9000
```
**Questions**
1. Panne 1 : `petit` passe et `gros` non. Quel est le plus grand ping possible, et quelle MTU cela donne-t-il ?
2. Panne 2 : 80 ms de latence font passer le téléchargement de 1 ms à une demi-seconde. Pourquoi pas à 80 ms ?
3. Panne 3 : le ping n'a aucune réponse. Le paquet est-il arrivé au serveur ?
4. Panne 4 : pourquoi l'accès à Internet marche-t-il « une fois sur deux » ?
5. Panne 5 : redémarrer le client suffit-il ?

*Réponses :* 1. 1 372 octets, plus 28 d'en-têtes : 1 400. 2. Il faut plusieurs allers-retours : ouverture, demande, puis des envois qui grossissent peu à peu. 3. Oui, mais le noyau l'a jeté : le compteur `IPReversePathFilter` vaut 3. 4. Deux cartes répondent pour la passerelle ; le client garde l'une ou l'autre. 5. Non : les `CLOSE-WAIT` sont sur le serveur, dont le programme ne ferme pas ses connexions.

## Fiches liées
- [[Guide_nslookup_et_dig]]
- [[Guide_tcpdump]]
- [[Guide_Nmap]]
- [[Adressage_IPv4_et_sous_reseaux]]
- [[DHCP]]
- [[Bases_de_PowerShell]]
- [[Guide_MTR]]
- [[Guide_netcat]]
- [[Guide_curl]]
- [[Guide_iperf3]]
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Reseau_et_diagnostic]]

## Sources
- [S1] *ipconfig*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig
- [S2] *netstat*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat
- [S3] *tracert*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert
- [S4] *pathping*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/pathping
- [S5] *Packet Monitor (Pktmon)*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/networking/technologies/pktmon/pktmon
- [S6] *ss(8)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/ss.8.html
- [S7] *ip-route(8)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/ip-route.8.html
- [S8] *ping(8)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/ping.8.html
- [S9] *traceroute(8)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/traceroute.8.html
- [S10] *Test-NetConnection*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection
- [S11] *Get-NetTCPConnection*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection
- [S12] *ip-rule(8)*, Linux man-pages, version page consultée, 2026-12-27 — https://man7.org/linux/man-pages/man8/ip-rule.8.html
- [S13] *ip-neighbour(8)*, Linux man-pages, version page consultée, 2026-12-27 — https://man7.org/linux/man-pages/man8/ip-neighbour.8.html
- [S14] *IP Sysctl*, Linux Kernel Documentation, version page consultée, 2026-12-27 — https://www.kernel.org/doc/Documentation/networking/ip-sysctl.rst
- [S15] *tcp(7)*, Linux man-pages, version page consultée, 2026-12-27 — https://man7.org/linux/man-pages/man7/tcp.7.html
- [S16] *RFC 4821 - Packetization Layer Path MTU Discovery*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc4821.txt
- [S17] *tracepath(8)*, Linux man-pages, version page consultée, 2026-12-27 — https://man7.org/linux/man-pages/man8/tracepath.8.html
- [S18] *ip-monitor(8)*, Linux man-pages, version page consultée, 2026-12-27 — https://man7.org/linux/man-pages/man8/ip-monitor.8.html
- [S19] *ethtool(8)*, Linux man-pages, version page consultée, 2026-12-27 — https://man7.org/linux/man-pages/man8/ethtool.8.html
- [S20] *tc-netem(8)*, Linux man-pages, version page consultée, 2026-12-27 — https://man7.org/linux/man-pages/man8/tc-netem.8.html
- [S21] *route*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/route_ws2008
- [S22] *pktmon etl2pcap*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/pktmon-etl2pcap
- [S23] *netsh trace*, Microsoft Learn, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-trace
