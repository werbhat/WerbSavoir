---
id: SAV-13-003
titre: "tcpdump - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "tcpdump(1) - manuel"
    organisme: The Tcpdump Group
    version: "page consultée"
    date: 2026-12-26
    url: https://www.tcpdump.org/manpages/tcpdump.1.html
  - titre: "pcap-filter(7) - manuel"
    organisme: The Tcpdump Group
    version: "page consultée"
    date: 2026-12-26
    url: https://www.tcpdump.org/manpages/pcap-filter.7.html
  - titre: "tcpdump et libpcap - site officiel"
    organisme: The Tcpdump Group
    version: "page consultée"
    date: 2026-12-26
    url: https://www.tcpdump.org/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# tcpdump : guide et aide-mémoire

## L'essentiel en 3 lignes
- tcpdump capture et affiche le trafic en ligne de commande ; il est **présent ou installable sur presque tout** système Unix, pare-feu compris.
- Commande à connaître : `tcpdump -i eth0 -nn -w capture.pcap 'host 10.10.0.2 and port 443'`.
- Il sert surtout à **capturer** ; l'analyse fine se fait ensuite dans [[Guide_Wireshark]].

## Fonctionnement
### Installer et vérifier
```bash
apt install tcpdump          # version stable amont : 4.99.7
tcpdump --version
tcpdump -D                   # interfaces ; « any » les regroupe toutes sous Linux
```
La version 4.99.7 date du 21/09/2026 [S3] ; les essais de cette fiche ont été faits en 4.99.5.

### Lire une ligne
```text
14:43:13.052653 IP 10.10.0.1.60112 > 10.10.0.2.8080: Flags [S], seq 1894611678, win 64240, length 0
│               │  │         │       │         │            │                              └ octets de données
│               │  adresse   port    vers      port         drapeaux TCP
│               protocole
heure
```
| Drapeaux | Sens |
|---|---|
| `[S]` | Demande d'ouverture (SYN) |
| `[S.]` | Acceptation (SYN-ACK) ; le point signifie ACK |
| `[.]` | Accusé de réception seul |
| `[P.]` | Données à remettre tout de suite |
| `[F.]` | Fermeture normale |
| `[R]`, `[R.]` | Coupure immédiate (RST) |

**DNS :** `62661+ A? absent.test.` est une question avec récursion demandée (`+`) ; `62661 NXDomain` sa réponse ; `*` signale une réponse faisant autorité.

## Aide-mémoire
### Options
| Option | Effet |
|---|---|
| `-i eth0`, `-i any` | Interface ; `any` ajoute un en-tête particulier (« cooked ») |
| `-nn` | Ni noms de machines, ni noms de ports |
| `-c 100` | 100 paquets puis arrêt |
| `-w f.pcap` / `-r f.pcap` | Écrire / relire |
| `-s 128` | Garder 128 octets par paquet ; par défaut 262 144 [S1] |
| `-C 100 -W 10` | 10 fichiers tournants de 100 millions d'octets |
| `-G 3600 -w 'c-%H.pcap'` | Un fichier par heure |
| `-Z tcpdump` | Abandonner les droits root après ouverture |
| `-e` | Adresses MAC et VLAN |
| `-tttt` | Date et heure lisibles |
| `-v`, `-vv` | Plus de détail (TTL, options) |
| `-A` / `-X` | Contenu en texte / en hexadécimal et texte |
| `-Q in` | Entrant seulement, selon le système [S1] |
| `-U` | Écrire paquet par paquet : suivre la capture en direct |
| `-l` | Sortie ligne par ligne, pour `grep` |
| `--count` | Compter sans afficher |

### Filtres (syntaxe pcap)
| Filtre pcap | Ce qu'il garde |
|---|---|
| `host 10.10.0.2` | Une machine, les deux sens |
| `src host 10.10.0.1 and dst port 443` | Un sens, un port |
| `net 10.10.0.0/24` | Un réseau |
| `portrange 8000-8999` | Une plage |
| `not port 22` | Tout sauf SSH |
| `udp port 53` | DNS |
| `port 67 or port 68` | DHCP |
| `arp or icmp` | Voisinage et diagnostic |
| `icmp6` | Voisinage IPv6 |
| `ether host 02:00:00:00:00:01` | Une carte |
| `ether broadcast or ether multicast` | Diffusions |
| `greater 1000` | Paquets d'au moins 1 000 octets |
| `vlan 20 and host 10.10.0.2` | Un VLAN étiqueté |
| `tcp[tcpflags] & (tcp-syn\|tcp-ack) == tcp-syn` | Demandes d'ouverture seules |
| `tcp[tcpflags] & tcp-rst != 0` | Coupures |
| `tcp port 80 and tcp[((tcp[12] & 0xf0) >> 2):4] = 0x47455420` | Requêtes HTTP `GET` |

**Lire la dernière ligne :** l'octet 12 de TCP donne la longueur de l'en-tête ; on saute donc à la fin de l'en-tête et on compare 4 octets à `47 45 54 20`, soit « GET ».

**Priorités :** `and` et `or` ont la même priorité et se lisent de gauche à droite [S2]. Mettre des **parenthèses**, et tout le filtre entre **apostrophes** : `'host 10.10.0.2 and (port 80 or port 443)'`.

**Le mot `vlan` décale la suite :** il modifie la lecture de tout ce qui vient après lui [S2]. Écrire `host X or (vlan and host X)` pour voir les deux cas.

## Cas d'usage commentés
**La requête arrive-t-elle jusqu'au serveur ?** À lancer sur le serveur, puis tester depuis le client :
```bash
tcpdump -i any -nn 'tcp port 443 and host 10.10.0.1'
```
| Résultat | Suite |
|---|---|
| Rien | Bloqué **avant** : pare-feu réseau, route, mauvaise adresse |
| `[S]` seul, répété | Reçu, mais jeté : pare-feu **local** |
| `[S]` puis `[R.]` | Aucun service n'écoute |
| `[S]`, `[S.]`, `[.]` | Réseau bon : lire les journaux du service |

**Capturer à distance, analyser chez soi**
```bash
ssh admin@serveur "sudo tcpdump -i eth0 -U -w - 'not port 22'" > serveur.pcap
```
`not port 22` évite de capturer la session SSH elle-même, ce qui ferait boule de neige.

**Capturer la nuit, sans surveillance**
```bash
tcpdump -i eth0 -nn -G 3600 -W 12 -w 'nuit-%Y%m%d-%H.pcap' -Z tcpdump 'host 10.10.0.2'
```
Un fichier par heure ; l'outil s'arrête après 12 fichiers.

**Repérer un protocole en clair à supprimer**
```bash
tcpdump -i eth0 -nn 'tcp port 21 or tcp port 23 or tcp port 110 or tcp port 143'
```

**Paquets perdus par la capture :** à l'arrêt, tcpdump affiche `packets dropped by kernel`. Un nombre non nul signifie que la capture est **incomplète** [S1] : écrire dans un fichier, affiner le filtre, réduire `-s`, augmenter `-B`.

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `Permission denied` à l'écriture | Droits abandonnés, dossier interdit | Dossier appartenant au compte `tcpdump` |
| Affichage par à-coups | Résolution de noms | `-nn` |
| `grep` n'affiche rien | Sortie mise en mémoire tampon | `-l` |
| Sommes de contrôle fausses | Calcul fait par la carte réseau | Sans gravité sur la machine émettrice |
| Filtre valable dans Wireshark, refusé ici | Deux langages différents | `port 80`, pas `tcp.port == 80` |

### Où la capture se place-t-elle ?
```text
Carte ──> pilote ──> [ copie pour tcpdump ] ──> pare-feu (prerouting, input…) ──> service
Service ──> pare-feu (output, postrouting) ──> [ copie pour tcpdump ] ──> pilote ──> carte
```
Sous Linux, deux conséquences pratiques :
- **En entrée**, tcpdump voit le paquet **avant** `iptables` ou `nftables` : le voir ne prouve pas que le service l'a reçu.
- **En sortie**, il le voit **après** le pare-feu : un paquet jeté en sortie n'apparaît pas.

### Le filtre est un petit programme
Le filtre est traduit en instructions **BPF**, exécutées dans le noyau : un paquet refusé n'est jamais copié vers tcpdump. Un filtre précis coûte donc moins cher qu'un `grep`. L'option `-d` montre le programme sans rien capturer [S1] :
```console
$ tcpdump -y EN10MB -d 'tcp dst port 443'
(000) ldh      [12]
(001) jeq      #0x86dd          jt 2    jf 6
(002) ldb      [20]
(003) jeq      #0x6             jt 4    jf 15
(004) ldh      [56]
(005) jeq      #0x1bb           jt 14   jf 15
(006) jeq      #0x800           jt 7    jf 15
(007) ldb      [23]
(008) jeq      #0x6             jt 9    jf 15
(009) ldh      [20]
(010) jset     #0x1fff          jt 15   jf 11
(011) ldxb     4*([14]&0xf)
(012) ldh      [x + 16]
(013) jeq      #0x1bb           jt 14   jf 15
(014) ret      #262144
(015) ret      #0
```
| Lignes | Ce qu'elles font |
|---|---|
| 000-001 | Lire le type Ethernet (octet 12) ; `0x86dd` = IPv6 |
| 002-005 | Branche IPv6 : protocole 6 (TCP), puis port de destination à une place **fixe** |
| 006-008 | Branche IPv4 (`0x800`) : protocole 6 |
| 009-010 | Fragment autre que le premier : **refusé**, il ne contient pas de port |
| 011-013 | Calculer la longueur de l'en-tête IP, puis lire le port ; `0x1bb` = 443 |
| 014 / 015 | Garder (262 144 octets au plus) / jeter |

**Trois angles morts se lisent dans ce programme** : les fragments suivants, les trames étiquetées VLAN (le type vaut `0x8100`) et l'IPv6 avec des en-têtes d'extension, qui déplacent le port.

### Filtrer à l'octet
Écriture : `protocole[début:taille]`, taille 1, 2 ou 4 ; puis un masque `&`, un décalage `>>`, une comparaison [S2].

| Filtre pcap | Lecture | Usage |
|---|---|---|
| `ip[8] < 5` | Octet 8 : durée de vie (TTL) | Traceroute, boucle de routage |
| `ip[1] >> 2 == 46` | 6 premiers bits de l'octet 1 : DSCP | La voix est-elle bien marquée ? |
| `ip[6:2] & 0x3fff != 0` | « Encore des fragments » ou position non nulle | **Tous** les fragments |
| `ip[6] & 0x40 != 0` | Bit « ne pas fragmenter » | Diagnostic de MTU |
| `icmp[icmptype] == icmp-unreach and icmp[icmpcode] == 4` | Destination inaccessible, code 4 | « Fragmentation nécessaire » : MTU trop petite sur le trajet |
| `tcp[14:2] == 0` | Fenêtre TCP nulle | Le récepteur est saturé |
| `tcp[13] == 2` | Octet des drapeaux : `SYN` seul | Même effet que `tcp-syn` sans `tcp-ack` |
| `tcp[((tcp[12] & 0xf0) >> 2)] == 0x16 and tcp[((tcp[12] & 0xf0) >> 2) + 5] == 1` | Premier octet des données `16` (TLS), type `01` | `ClientHello` sur **n'importe quel port** |
| `ip[2:2] > 1400` | Longueur totale IP | Gros paquets, quel que soit l'en-tête Ethernet |

**IPv6 et drapeaux TCP :** `tcp[…]` ne lit que l'**IPv4** [S2]. En IPv6, passer par `ip6[…]` : l'en-tête fait 40 octets, donc l'octet 13 de TCP est `ip6[53]`, et `ip6[6] == 6` vérifie que TCP suit immédiatement.

**VLAN imbriqués :** `vlan 100 and vlan 200` lit une double étiquette, la première décalant la lecture de la seconde [S2].

### Options avancées
| Option ou signal | Effet [S1] |
|---|---|
| `-F filtre.txt` | Lire le filtre dans un fichier : relu, versionné, sans piège d'apostrophes |
| `-w f.pcap --print` | Enregistrer **et** afficher |
| `-B 8192` | Tampon de capture en Kio : contre les pertes |
| `-r f.pcap -w extrait.pcap 'filtre'` | Découper une capture |
| `-V liste.txt` | Lire plusieurs captures, dont les noms sont dans un fichier |
| `--number` | Numéroter les lignes **affichées** : ce n'est pas le numéro de trame d'origine si un filtre est posé |
| `--time-stamp-precision=nano` | Heure en nanosecondes |
| `-j` / `-J` | Choisir / lister la source de l'heure (carte ou système) |
| `-K` | Ne pas vérifier les sommes de contrôle |
| `-S` | Numéros de séquence **absolus**, pour comparer deux captures |
| `-E`, `-M` | Fournir un secret ESP (IPsec) ou TCP-MD5 : **visible dans la liste des processus** si tapé en clair |
| `--skip`, `--lengths`, `--print-sampling` | Sauter, afficher les longueurs, échantillonner : versions récentes seulement |
| `kill -USR1 <pid>` | Afficher les compteurs sans arrêter |
| `kill -USR2 <pid>` | Avec `-w`, forcer l'écriture du tampon |

### Deux captures, un seul paquet
Pour savoir **où** un paquet se perd, capturer aux deux bouts en même temps, puis comparer :
```bash
tcpdump -i eth0 -nn -w cote_client.pcap  'host 10.20.0.2 and tcp port 443'   # sur le client
tcpdump -i eth0 -nn -w cote_serveur.pcap 'tcp port 443'                      # sur le serveur
```
| Côté client | Côté serveur | Conclusion |
|---|---|---|
| `SYN` parti | Rien | Perdu à l'aller : route ou pare-feu |
| `SYN` parti, pas de réponse | `SYN`, `SYN-ACK` partis | Perdu **au retour** : route de retour absente ou asymétrique |
| `SYN-ACK` reçu, puis blocage aux gros transferts | Gros paquets partis, répétés | MTU : chercher l'ICMP code 4, souvent bloqué à tort |
| `RST` reçu | Aucun `RST` émis | Un **équipement intermédiaire** coupe la connexion |

Repères pour relier les deux fichiers : identifiant IP (`-v`), numéros de séquence (`-S`). Derrière un NAT, adresses et ports changent : se fier aux numéros de séquence. Les deux horloges doivent être à la même heure : [[NTP_synchronisation_horaire]].

### Estimer la taille avant de capturer
Taille ≈ débit moyen × durée ÷ 8, plus 16 octets d'en-tête par paquet dans le format pcap.

| Débit moyen | 1 minute | 1 heure | 24 heures |
|---|---|---|---|
| 1 Mbit/s | 7,5 Mo | 450 Mo | 10,8 Go |
| 100 Mbit/s | 750 Mo | 45 Go | 1,08 To |
| 1 Gbit/s | 7,5 Go | 450 Go | 10,8 To |

Au-delà de quelques Mbit/s, tronquer (`-s 128`) ou filtrer devient indispensable.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Outil laissé sur un serveur | Un intrus lit les mots de passe en clair | Le retirer ou limiter `sudo` ; chiffrer les protocoles |
| `sudo tcpdump` sans restriction | L'option `-z` lance une commande : **élévation de droits** | Règle `sudo` aux arguments fixés, ou script contrôlé |
| Capture sans limite | Disque plein | `-c`, `-C -W` ou `-G -W` |
| Fichier lisible par tous | Fuite de données | `umask 077`, dossier dédié |

**À surveiller :** une interface passée en mode promiscuité laisse une ligne `entered promiscuous mode` dans le journal du noyau. Hors intervention, c'est une alerte.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Droits root abandonnés après ouverture (`-Z`) | Essentiel | Recommandation | [S1] |
| `sudo` limité à une commande précise, sans `-z` ni `-w` libres | Renforcé | Avis | — |
| Limite de taille ou de durée | Essentiel | Avis | [S1] |
| Protocoles en clair remplacés par leur version chiffrée | Essentiel | Avis | — |
| Accord écrit avant de capturer le trafic d'autrui | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y tcpdump dnsmasq openssl curl bind9-dnsutils nftables iproute2 python3
mkdir -p ~/lab && cd ~/lab
```

Créer `serveur.py` et `trafic.sh` à partir de [[Guide_Wireshark]], puis :
```bash
bash trafic.sh
tcpdump -nn -r lab.pcap 'port 53' 2>/dev/null | cut -d' ' -f2-
tcpdump -nn -r lab.pcap 'portrange 8000-8999' 2>/dev/null | cut -d' ' -f2-7
tcpdump -nn -r lab.pcap --count 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn' 2>/dev/null
tcpdump -nn -A -r lab.pcap 'tcp port 80' 2>/dev/null | grep -a -o 'compte=.*'
```
**Résultat obtenu lors de l'essai** (ports source et identifiants varient)
```text
capture prête : 80 trames
IP 10.10.0.1.48106 > 10.10.0.2.53: 1984+ [1au] A? intranet.test. (54)
IP 10.10.0.2.53 > 10.10.0.1.48106: 1984* 1/0/1 A 10.10.0.2 (58)
IP 10.10.0.1.53243 > 10.10.0.2.53: 47974+ [1au] A? absent.test. (52)
IP 10.10.0.2.53 > 10.10.0.1.53243: 47974 NXDomain 0/0/1 (40)
IP 10.10.0.1.41080 > 10.10.0.2.8080: Flags [S],
IP 10.10.0.2.8080 > 10.10.0.1.41080: Flags [R.],
IP 10.10.0.1.52590 > 10.10.0.2.8443: Flags [S],
IP 10.10.0.1.52590 > 10.10.0.2.8443: Flags [S],
IP 10.10.0.1.52590 > 10.10.0.2.8443: Flags [S],
IP 10.10.0.1.52590 > 10.10.0.2.8443: Flags [S],
10 packets
compte=alice&secret=demo
```
**Questions**
1. Combien d'ouvertures TCP, dont combien de répétitions ?
2. Quelle réponse DNS indique que le nom n'existe pas ?
3. Pourquoi la dernière ligne est-elle inquiétante ?

*Réponses :* 1. Dix `SYN`, dont trois répétitions vers 8443. 2. `NXDomain`. 3. Elle montre un mot de passe lisible par quiconque capture sur le trajet.

### Exercice 2 : vérifier ses filtres sur une capture fabriquée
Un filtre faux ne prévient pas : il laisse passer sans rien dire. Le seul moyen sûr est de l'essayer sur des trames **connues**. Ici, onze trames, dont l'heure est égale au numéro. Rien n'est émis.
```bash
apt-get install -y python3-scapy tcpdump
```
**`trames.py`**
```python
# fabrique bits.pcap : une trame par cas, rien n'est émis
from scapy.all import *
E = lambda: Ether(src="02:00:00:00:00:01", dst="02:00:00:00:00:02")
A, B = "10.10.0.1", "10.10.0.2"; S = dict(sport=40000, dport=443, flags="S")
p = [
 E()/IP(src=A, dst=B)/TCP(**S),                                        # 1 SYN IPv4
 E()/IPv6(src="fd00::1", dst="fd00::2")/TCP(**S),                      # 2 SYN IPv6
 E()/Dot1Q(vlan=20)/IP(src=A, dst=B)/TCP(**S),                         # 3 SYN dans le VLAN 20
 E()/IP(src=A, dst=B, tos=184)/UDP(sport=16384, dport=16384)/b"voix",  # 4 DSCP 46 (voix)
 E()/IP(src=A, dst=B, ttl=1)/UDP(sport=33434, dport=33434),            # 5 TTL 1 (traceroute)
 E()/IP(src=B, dst=A)/ICMP(type=3, code=4, nexthopmtu=1400),           # 6 « fragmentation nécessaire »
 E()/IP(src=A, dst=B, flags="DF")/TCP(sport=40001, dport=443, flags="PA")/bytes.fromhex("160301002e0100002a"),  # 7 ClientHello
 E()/IP(src=A, dst=B)/TCP(sport=40002, dport=80, flags="FPU"),         # 8 drapeaux incohérents
] + fragment(E()/IP(src=A, dst=B)/UDP(sport=5000, dport=5000)/(b"x"*2000), fragsize=1000)       # 9 à 11
for i, x in enumerate(p, 1): x.time = i                                        # l'heure = le numéro
wrpcap("bits.pcap", p); print(len(p), "trames")
```
**`filtres.sh`**
```bash
n() { printf '%-66s %s\n' "$1" "$(tcpdump -nn -tt -r bits.pcap "$1" 2>/dev/null | cut -d. -f1 | paste -sd' ')"; }
python3 trames.py 2>/dev/null
echo "== trames retenues par chaque filtre"
n 'tcp[tcpflags] & tcp-syn != 0'
n 'tcp[tcpflags] & tcp-syn != 0 or (ip6[6] == 6 and ip6[53] & 2 != 0)'
n 'tcp port 443'
n 'tcp port 443 or (vlan and tcp port 443)'
n 'ip[1] >> 2 == 46'
n 'ip[8] < 5'
n 'icmp[icmptype] == icmp-unreach and icmp[icmpcode] == 4'
n 'ip[6:2] & 0x3fff != 0'
n 'udp port 5000'
n 'tcp[tcpflags] & (tcp-fin|tcp-push|tcp-urg) == (tcp-fin|tcp-push|tcp-urg)'
n 'tcp[((tcp[12] & 0xf0) >> 2)] == 0x16 and tcp[((tcp[12] & 0xf0) >> 2) + 5] == 1'
echo "== programme produit par un filtre"; tcpdump -y EN10MB -d 'tcp dst port 443' 2>/dev/null
```
```bash
bash filtres.sh
```
**Résultat obtenu lors de l'essai**
```text
11 trames
== trames retenues par chaque filtre
tcp[tcpflags] & tcp-syn != 0                                       1
tcp[tcpflags] & tcp-syn != 0 or (ip6[6] == 6 and ip6[53] & 2 != 0) 1 2
tcp port 443                                                       1 2 7
tcp port 443 or (vlan and tcp port 443)                            1 2 3 7
ip[1] >> 2 == 46                                                   4
ip[8] < 5                                                          5
icmp[icmptype] == icmp-unreach and icmp[icmpcode] == 4             6
ip[6:2] & 0x3fff != 0                                              9 10 11
udp port 5000                                                      9
tcp[tcpflags] & (tcp-fin|tcp-push|tcp-urg) == (tcp-fin|tcp-push|tcp-urg) 8
tcp[((tcp[12] & 0xf0) >> 2)] == 0x16 and tcp[((tcp[12] & 0xf0) >> 2) + 5] == 1 7
```
Le programme BPF affiché ensuite est celui expliqué plus haut.

**Questions**
1. Pourquoi le premier filtre oublie-t-il la trame 2 ?
2. Quelle trame manque à `tcp port 443`, et pourquoi ?
3. `udp port 5000` ne garde que la trame 9. Où sont passées 10 et 11 ?
4. Quel danger pour une règle de surveillance écrite trop vite ?

*Réponses :* 1. C'est de l'IPv6, que `tcp[…]` ne lit pas. 2. La trame 3 : l'étiquette VLAN décale tout. 3. Ce sont les fragments suivants, sans en-tête UDP : seul `ip[6:2] & 0x3fff != 0` les retrouve. 4. Conclure « il n'y a rien » alors que le trafic passe en IPv6, dans un VLAN ou en fragments.

## Fiches liées
- [[Guide_Wireshark]]
- [[Guide_TShark]]
- [[Pare_feu_principes_et_regles]]
- [[Bases_de_Bash]]
- [[Journalisation_Linux]]
- [[Guide_Zeek]]

## Sources
- [S1] *tcpdump(1) - manuel*, The Tcpdump Group, version page consultée, 2026-12-26 — https://www.tcpdump.org/manpages/tcpdump.1.html
- [S2] *pcap-filter(7) - manuel*, The Tcpdump Group, version page consultée, 2026-12-26 — https://www.tcpdump.org/manpages/pcap-filter.7.html
- [S3] *tcpdump et libpcap - site officiel*, The Tcpdump Group, version page consultée, 2026-12-26 — https://www.tcpdump.org/
