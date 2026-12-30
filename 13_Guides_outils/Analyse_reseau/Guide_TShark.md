---
id: SAV-13-002
titre: "TShark - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "tshark - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "dumpcap - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/dumpcap.html
  - titre: "editcap - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/editcap.html
  - titre: "mergecap - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/mergecap.html
  - titre: "Wireshark Wiki - Capture privileges"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://wiki.wireshark.org/CaptureSetup/CapturePrivileges
  - titre: "wireshark-filter - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/wireshark-filter.html
  - titre: "text2pcap - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/man-pages/text2pcap.html
  - titre: "reordercap - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/man-pages/reordercap.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# TShark : guide et aide-mémoire

## L'essentiel en 3 lignes
- TShark est **Wireshark en ligne de commande** : mêmes décodeurs, mêmes filtres d'affichage [S1].
- À utiliser sur un serveur sans écran, pour une **capture longue** ou pour sortir des chiffres vers un tableur ou un script.
- Le trio à retenir : `-r` lire un fichier, `-Y` filtrer, `-T fields -e` choisir les colonnes.

## Fonctionnement
### TShark, tcpdump ou Wireshark ?
| Outil | Point fort | Limite |
|---|---|---|
| tcpdump | Présent partout, léger | Décodage sommaire |
| **TShark** | Décode les applications, extrait des champs, fait des statistiques | Plus lourd ; à installer |
| Wireshark | Exploration à la souris | Peu pratique au-delà de quelques centaines de Mo (avis) |

Méthode courante : capturer avec `tcpdump` ou `dumpcap`, trier avec `tshark`, explorer l'extrait dans Wireshark.

### Installer
```bash
apt install tshark                  # Debian, Ubuntu
tshark --version
tshark -D                           # interfaces utilisables
```
Sous Windows, `tshark.exe` est livré avec Wireshark, dans `C:\Program Files\Wireshark`.

### Construire une commande
```text
tshark -n  -r lab.pcap  -Y "http.request"  -T fields  -e ip.src -e http.host
       │       │              │                │              │
       │       │              │                │              └ colonnes voulues
       │       │              │                └ format de sortie
       │       │              └ filtre d'affichage
       │       └ fichier lu (sinon -i interface)
       └ aucun nom résolu : plus rapide, et aucune requête DNS parasite
```

## Aide-mémoire
### Options
| Option | Effet |
|---|---|
| `-i eth0` | Capturer sur une interface |
| `-f "tcp port 443"` | Filtre de **capture** |
| `-Y "tls.handshake"` | Filtre d'**affichage** |
| `-w fichier.pcapng` | Écrire les trames |
| `-r fichier` | Lire un fichier |
| `-c 100` | S'arrêter à 100 trames |
| `-a duration:60` | S'arrêter après 60 s |
| `-b filesize:100000 -b files:20` | Anneau : 20 fichiers de 100 000 ko, le plus ancien est écrasé [S1] |
| `-V` | Tout le détail |
| `-x` | Octets en hexadécimal |
| `-T fields`, `json`, `pdml` | Format de sortie |
| `-q -z …` | Statistiques seules |
| `-d tcp.port==8088,http` | Décoder un port inhabituel comme du HTTP |
| `-o tls.keylog_file:cles.txt` | Déchiffrer avec les clés de session |

### Statistiques `-z`
| Commande | Résultat |
|---|---|
| `tshark -r lab.pcap -q -z io,phs` | Protocoles présents : **première commande à lancer** |
| `tshark -r lab.pcap -q -z conv,tcp` | Conversations TCP, volume et durée |
| `tshark -r lab.pcap -q -z endpoints,ip` | Machines, paquets émis et reçus |
| `tshark -r lab.pcap -q -z expert` | Anomalies relevées |
| `tshark -r lab.pcap -q -z http,tree` | Codes de réponse Web |
| `tshark -r lab.pcap -q -z dns,tree` | Types et codes DNS |
| `tshark -r lab.pcap -q -z io,stat,60` | Volume par minute |
| `tshark -r lab.pcap -q -z follow,tcp,ascii,2` | Contenu de la conversation n° 2 |

### Outils voisins
| Commande | Usage |
|---|---|
| `capinfos lab.pcap` | Durée, nombre de trames, débit |
| `editcap -r lab.pcap extrait.pcap 1-10` | Garder les trames 1 à 10 [S3] |
| `editcap -s 54 lab.pcap court.pcap` | Tronquer à 54 octets : **retire le contenu** avant un partage |
| `editcap -i 60 gros.pcap part.pcap` | Un fichier par minute |
| `mergecap -w tout.pcap a.pcap b.pcap` | Fusionner par ordre d'heure [S4] |
| `dumpcap -i eth0 -b filesize:100000 -b files:20 -w c.pcapng` | Capture longue, sans décodage : le plus sobre [S2] |

## Exemples de requêtes
**Les machines les plus bavardes**
```bash
tshark -n -r lab.pcap -T fields -e ip.src -Y ip | sort | uniq -c | sort -rn | head
```
**Les noms DNS demandés, du plus fréquent au plus rare**
```bash
tshark -n -r lab.pcap -Y "dns.flags.response == 0" -T fields -e dns.qry.name | sort | uniq -c | sort -rn
```
**Les sites HTTPS visités, sans rien déchiffrer**
```bash
tshark -n -r lab.pcap -Y "tls.handshake.type == 1" -T fields -e ip.src -e tls.handshake.extensions_server_name | sort -u
```
**Un export pour tableur**
```bash
tshark -n -r lab.pcap -Y http.response -T fields -E header=y -E separator=";" -E quote=d \
  -e frame.time_relative -e ip.src -e http.response.code -e http.time > web.csv
```
**Les ports sans réponse : filtrés ou machine absente**
```bash
tshark -n -r lab.pcap -Y "tcp.analysis.retransmission and tcp.flags.syn == 1" -T fields -e ip.dst -e tcp.dstport | sort | uniq -c
```
**Une machine qui essaie beaucoup de ports (balayage)**
```bash
tshark -n -r lab.pcap -Y "tcp.flags.syn == 1 and tcp.flags.ack == 0" -T fields -e ip.src -e tcp.dstport | sort -u | cut -f1 | uniq -c
```
**Un champ précis en JSON, pour un script**
```bash
tshark -r lab.pcap -Y dns -T json | jq -r '.[]._source.layers.ip["ip.src"]' | sort -u
```
**Les fichiers transférés en HTTP**
```bash
mkdir -p objets && tshark -r lab.pcap -q --export-objects http,objets && ls objets
```
Les fichiers extraits peuvent être malveillants : ne pas les ouvrir, les passer d'abord à l'antivirus.

### Capturer plusieurs jours sans remplir le disque
```bash
dumpcap -i eth0 -f "host 10.10.0.2" -b filesize:100000 -b files:50 -w /var/captures/web.pcapng
```
Calcul : 50 fichiers de 100 000 ko, soit **5 Go au plus**. À 2 Mbit/s en moyenne, cela garde environ 5,5 heures : 5 000 Mo ÷ 0,25 Mo/s = 20 000 s. Ajuster le filtre avant d'agrandir l'anneau.

### Trouver le nom d'un champ
```bash
tshark -G fields | grep -i "http.*time"      # chercher dans tous les champs connus
tshark -r lab.pcap -Y "frame.number == 5" -V # voir une trame détaillée
```

### Erreurs fréquentes
| Message ou symptôme | Cause | Remède |
|---|---|---|
| `Some fields aren't valid` | Champ inconnu ou renommé dans cette version | `tshark -G fields` |
| `Running as user "root"` | Lancement en root | Donner le droit à `dumpcap` [S5] |
| Rien ne s'affiche avec `-w` | Normal : les trames vont dans le fichier | Ajouter `-P` |
| Filtre coupé par le shell | `!` ou `$` interprétés | Apostrophes simples autour du filtre |
| Une conversation porte un protocole inconnu | Port inhabituel | `-d tcp.port==8088,http` |
| Statistiques à zéro | `-Y` n'agit pas sur `-z` | Mettre le filtre dans `-z` : `io,stat,0,http` |

### Une ou deux passes
TShark lit le fichier du début à la fin, **une seule fois** : une trame ne connaît pas celles qui la suivent. L'option `-2` lit deux fois [S1].

| | Une passe | Deux passes (`-2`) |
|---|---|---|
| Champs qui regardent en avant (« réponse dans la trame n° … ») | Vides | Remplis |
| `-Y filtre` | Agit à l'affichage | Agit à l'affichage |
| `-R filtre` | — | Filtre de **lecture** : les trames écartées n'existent plus pour la suite |
| Capture en direct, tube | Possible | Impossible : il faut un fichier |

```bash
tshark -n -2 -r lab.pcap -Y "http.request" -T fields -e frame.number -e http.response_in   # trame de la réponse
```
Piège de `-R` : écarter les `SYN` prive l'analyse TCP du début des conversations. Préférer `-Y`, sauf besoin précis.

### Mémoire
TShark garde l'état de chaque conversation : lors d'une capture de plusieurs jours, la mémoire grossit sans fin. Trois réponses, par ordre de préférence :
1. Capturer avec `dumpcap`, qui ne décode rien [S2], et analyser fichier par fichier.
2. `-M 100000` : repartir de zéro toutes les 100 000 trames ; incompatible avec `-2` [S1].
3. Couper le fichier avant l'analyse : `editcap -c 1000000 gros.pcapng part.pcapng`.

### Maîtriser la sortie `-T fields`
| Option | Effet [S1] |
|---|---|
| `-E header=y` | Ligne de titres |
| `-E separator=";"` ou `/t` | Séparateur |
| `-E quote=d` | Guillemets : indispensable si une valeur contient le séparateur |
| `-E occurrence=f` / `l` / `a` | Champ répété : première, dernière, toutes les valeurs |
| `-E aggregator="\|"` | Caractère entre les valeurs répétées (virgule par défaut) |
| `-E bom=y` | Marque UTF-8 : accents corrects à l'ouverture dans un tableur |
| `-e _ws.col.info` | Contenu de la colonne « Info » de Wireshark |

**Champ répété :** un paquet ICMP d'erreur contient **deux** en-têtes IP ; `-e ip.src` donne alors `10.10.0.2,10.10.0.1`. Un script qui attend une seule adresse se trompe : `-E occurrence=f`.

### Statistiques avancées
| Commande | Résultat |
|---|---|
| `-z "io,stat,60,FILTRE1,FILTRE2"` | Une colonne par filtre, une ligne par minute |
| `-z "io,stat,60,AVG(dns.time)dns.time"` | Moyenne d'un champ ; aussi `MIN`, `MAX`, `SUM`, `COUNT` |
| `-z "conv,tcp,ip.addr==10.10.0.2"` | Conversations filtrées |
| `-z flow,tcp,network` | Échange dessiné flèche par flèche |
| `-z credentials` | Identifiants circulant **en clair** : preuve pour faire supprimer un protocole |
| `-z rpc,srt,…`, `-z smb2,srt` | Temps de réponse par type d'opération |
| `-z help` | Liste complète |

`-z credentials` affiche de vrais mots de passe [S1] : résultat à ne jamais joindre à un rapport, citer seulement le protocole, le compte et la machine.

### Préparer un fichier avec `editcap`, `text2pcap`, `reordercap`
| Commande | Usage |
|---|---|
| `editcap -A "2026-12-27 08:00:00" -B "2026-12-27 08:10:00" a.pcapng b.pcapng` | Garder une période [S3] |
| `editcap -d a.pcap b.pcap` | Retirer les doublons proches, fréquents avec un port miroir |
| `editcap -D 100 …` / `-w 0.01 …` | Doublons parmi les 100 trames précédentes / les 10 dernières ms |
| `editcap -t -3600 a.pcap b.pcap` | Reculer d'une heure : horloge de sonde fausse |
| `editcap -C 4 a.pcap b.pcap` | Retirer 4 octets par trame |
| `editcap -a 12:"début de l'incident" a.pcapng b.pcapng` | Annoter la trame 12 |
| `editcap --inject-secrets tls,cles.txt a.pcapng b.pcapng` | Mettre les clés TLS **dans** la capture |
| `editcap --discard-all-secrets a.pcapng b.pcapng` | **Les retirer** avant un partage |
| `text2pcap -T 40000,80 vidage.txt out.pcap` | Transformer un vidage hexadécimal en capture, avec de faux en-têtes TCP [S7] |
| `reordercap a.pcap b.pcap` | Remettre les trames dans l'ordre de l'heure [S8] |

Corriger l'heure ou retirer des doublons **modifie la preuve** : garder l'original intact, son empreinte, et noter la commande. Voir [[Preservation_des_preuves]].

### Vers un SIEM ou un script
| Besoin | Commande |
|---|---|
| Une ligne JSON par trame, pour Elasticsearch | `tshark -r f.pcap -T ek > f.json` |
| Seulement certains protocoles | `tshark -r f.pcap -T ek -J "ip tcp dns"` |
| Gabarit d'index correspondant | `tshark -G elastic-mapping --elastic-mapping-filter ip,tcp,dns` |
| Liste des protocoles d'export d'objets | `tshark --export-objects help` |
| Un profil Wireshark (colonnes, réglages) | `tshark -C nom_du_profil …` |

Une trame décodée en JSON pèse souvent bien plus que la trame d'origine : filtrer **avant** d'exporter.

### Détecter une « balise »
Un programme malveillant contacte souvent son serveur à **intervalle régulier**. Le contenu est chiffré, mais le rythme se voit : heures d'ouverture des connexions, écart moyen, écart type. Un écart type très inférieur à la moyenne trahit une machine, pas un humain.

| Faux positif courant | Comment le reconnaître |
|---|---|
| Supervision, NTP, mise à jour | Destination connue, documentée |
| Page Web qui se rafraîchit | S'arrête avec le navigateur |
| Agent de sauvegarde ou d'antivirus | Même destination depuis **tous** les postes |

À l'inverse, une balise peut varier volontairement son rythme : l'absence de résultat ne prouve rien.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Capture sans limite | Disque plein, serveur arrêté | Toujours `-b files:` ou `-a duration:` |
| TShark lancé en root | Une faille de décodeur donne la machine | `dumpcap` seul avec des droits, analyse en simple utilisateur [S5] |
| Capture sur le serveur de production | Charge du processeur | `dumpcap` avec filtre, analyse ailleurs |
| Résolution de noms active | Requêtes DNS qui révèlent l'enquête | `-n` |
| Partage du fichier complet | Mots de passe et cookies divulgués | `editcap -s` et extrait limité |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Capture avec `dumpcap` ou `tcpdump`, analyse dans un compte sans privilège | Essentiel | Recommandation | [S5] |
| Limite de taille, de nombre de fichiers ou de durée sur toute capture | Essentiel | Avis | [S1] |
| Captures lisibles par les seuls enquêteurs (`chmod 700` sur le dossier) | Essentiel | Avis | — |
| Trames tronquées avant tout partage | Renforcé | Avis | [S3] |
| Accord écrit et durée de conservation fixée | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y tshark tcpdump dnsmasq openssl curl bind9-dnsutils nftables iproute2 python3
mkdir -p ~/lab && cd ~/lab
```

Créer `serveur.py` et `trafic.sh` à partir de [[Guide_Wireshark]], puis :
```bash
bash trafic.sh
tshark -n -r lab.pcap -q -z conv,tcp 2>/dev/null | tail -8 | cut -c1-140
tshark -n -r lab.pcap -Y "tcp.analysis.retransmission and tcp.flags.syn == 1" -T fields -e ip.dst -e tcp.dstport 2>/dev/null | sort | uniq -c
tshark -n -r lab.pcap -Y http.response -T fields -E header=y -E separator=";" -e http.response.code -e http.time 2>/dev/null
editcap -s 54 lab.pcap court.pcap; ls -l lab.pcap court.pcap | awk '{print $5, $9}'
tshark -r court.pcap -Y urlencoded-form 2>/dev/null | wc -l
```
**Résultat obtenu lors de l'essai** (ports source et tailles varient)
```text
capture prête : 82 trames
10.10.0.1:55262            <-> 10.10.0.2:443                    9 9395 bytes      10 2444 bytes      19 11 kB         2.551204000         0.
10.10.0.1:54444            <-> 10.10.0.2:80                     6 3718 bytes       6 481 bytes      12 4199 bytes     1.027574000         0.
10.10.0.1:54446            <-> 10.10.0.2:80                     6 3718 bytes       6 485 bytes      12 4203 bytes     1.033568000         1.
10.10.0.1:54482            <-> 10.10.0.2:80                     6 529 bytes       6 486 bytes      12 1015 bytes     2.540465000         0.0
10.10.0.1:54488            <-> 10.10.0.2:80                     5 446 bytes       5 518 bytes      10 964 bytes     2.545608000         0.00
10.10.0.1:52568            <-> 10.10.0.2:8443                   0 0 bytes         4 296 bytes       4 296 bytes     2.569799000         3.05
10.10.0.1:41058            <-> 10.10.0.2:8080                   1 54 bytes        1 74 bytes        2 128 bytes     2.565382000         0.00
================================================================================
      3 10.10.0.2	8443
http.response.code;http.time
200;0.000771000
200;1.500773000
404;0.000462000
302;0.000431000
7276 court.pcap
24826 lab.pcap
0
```
**Questions**
1. Quelle requête a pris le plus de temps ?
2. Pourquoi 8443 apparaît-il trois fois ?
3. Que perd-on en tronquant à 54 octets ? Que garde-t-on ?

*Réponses :* 1. `/lent`, 1,5 s. 2. Le `SYN` est renvoyé trois fois faute de réponse. 3. On perd les contenus, dont le formulaire ; on garde adresses, ports, heures et tailles, assez pour diagnostiquer une panne.

### Exercice 2 : trouver un poste suspect par les chiffres
Une heure de trafic fabriqué : un poste normal (`10.10.0.12`) et un poste (`10.10.0.31`) qui contacte la même adresse toutes les 60 s. Rien n'est émis.
```bash
apt-get install -y python3-scapy tshark
```
**`journee.py`**
```python
# fabrique journee.pcap : trafic d'une heure, avec un poste qui « bat » toutes les 60 s
from scapy.all import *
import random; random.seed(4)
p = []; n = [40000]
def ajoute(t, x): x.time = 1700000000 + t; p.append(x)
E = lambda: Ether(src="02:00:00:00:00:01", dst="02:00:00:00:00:02")
def session(t, src, dst, port, octets):
    n[0] += 1; a = dict(sport=n[0], dport=port); b = dict(sport=port, dport=n[0]); e = IP(src=src, dst=dst); r = IP(src=dst, dst=src)
    ajoute(t, E()/e/TCP(flags="S", seq=1, **a)); ajoute(t+.02, E()/r/TCP(flags="SA", seq=9, ack=2, **b)); ajoute(t+.021, E()/e/TCP(flags="A", seq=2, ack=10, **a))
    ajoute(t+.03, E()/e/TCP(flags="PA", seq=2, ack=10, **a)/(b"x"*octets)); ajoute(t+.05, E()/r/TCP(flags="FA", seq=10, ack=2+octets, **b))
def dns(t, src, nom, delai, rc=0):
    i = random.randrange(65535); q = DNSQR(qname=nom); s = random.randrange(20000, 60000)
    ajoute(t, E()/IP(src=src, dst="10.10.0.53")/UDP(sport=s, dport=53)/DNS(id=i, rd=1, qd=q))
    ajoute(t+delai, E()/IP(src="10.10.0.53", dst=src)/UDP(sport=53, dport=s)/DNS(id=i, qr=1, rcode=rc, qd=q, an=None if rc else DNSRR(rrname=nom, rdata="192.0.2.10")))
for m in range(60): session(m*60 + random.uniform(0, .4), "10.10.0.31", "198.51.100.7", 443, 120)            # balise
for _ in range(60): session(random.uniform(0, 3500), "10.10.0.12", "192.0.2.10", 443, random.randrange(80, 1200))   # navigation
for _ in range(40): dns(random.uniform(0, 3500), "10.10.0.12", "intranet.test", random.uniform(.001, .004))
for k in range(15): dns(random.uniform(0, 3500), "10.10.0.31", f"{random.randrange(16**8):08x}.exemple.test", .3, 3)
p.sort(key=lambda x: x.time); wrpcap("journee.pcap", p); print(len(p), "trames")
```
**`regulier.py`**
```python
import sys, statistics as st
d = {}
for l in sys.stdin:
    *k, t = l.split(); d.setdefault(" ".join(k), []).append(float(t))
for k, v in d.items():
    e = [b - a for a, b in zip(v, v[1:])]
    if len(e) > 9: m, s = st.mean(e), st.pstdev(e); print(f"{k:32} {len(v):3} fois {m:6.1f} {s:6.1f} {'BALISE PROBABLE' if s < m * .1 else ''}")
```
**`rapport.sh`**
```bash
F=journee.pcap; T="tshark -n -r $F"
echo "== durée"; capinfos -u -c $F | tail -2
echo "== DNS par poste : réponses, en erreur, temps moyen (ms)"
$T -Y "dns.flags.response == 1" -T fields -e ip.dst -e dns.flags.rcode -e dns.time 2>/dev/null |
  awk '{n[$1]++; e[$1]+=($2!=0); s[$1]+=$3} END {for (i in n) printf "%-12s %3d %3d %6.1f\n", i, n[i], e[i], 1000*s[i]/n[i]}' | sort
echo "== volume et délai par tranche de 20 min"
$T -q -z 'io,stat,1200,ip.addr==10.10.0.31,ip.addr==10.10.0.12,AVG(dns.time)dns.time' 2>/dev/null | grep '<>'
echo "== régularité des connexions (écart moyen, écart type, en s)"
$T -Y "tcp.flags.syn == 1 and tcp.flags.ack == 0" -T fields -E separator=' ' -e ip.src -e ip.dst -e tcp.dstport -e frame.time_epoch 2>/dev/null | python3 regulier.py
```
```bash
python3 journee.py 2>/dev/null; bash rapport.sh
```
**Résultat obtenu lors de l'essai**
```text
710 trames
== durée
Number of packets:   710
Capture duration:    3540.066103 seconds
== DNS par poste : réponses, en erreur, temps moyen (ms)
10.10.0.12    40   0    2.5
10.10.0.31    15  15  300.0
== volume et délai par tranche de 20 min
|    0 <> 1200 |    106 |  8286 |    147 | 21339 | 0.049522 |
| 1200 <> 2400 |    118 |  9258 |    111 | 18424 | 0.160071 |
| 2400 <> Dur  |    106 |  8286 |    122 | 18914 | 0.049403 |
== régularité des connexions (écart moyen, écart type, en s)
10.10.0.31 198.51.100.7 443       60 fois   60.0    0.1 BALISE PROBABLE
10.10.0.12 192.0.2.10 443         60 fois   58.1   54.6
```
**Questions**
1. Que disent les réponses DNS du poste `10.10.0.31` ?
2. Les deux postes ouvrent 60 connexions chacun. Qu'est-ce qui les distingue ?
3. Quelle est la suite de l'enquête ?

*Réponses :* 1. Toutes en erreur, sur des noms aléatoires : comportement typique d'un programme qui cherche son serveur. 2. Le rythme : écart type de 0,1 s contre plusieurs dizaines. 3. Identifier le poste et le **programme** qui ouvre la connexion, isoler, préserver les preuves : [[Gestion_d_un_incident]].

## Fiches liées
- [[Guide_Wireshark]]
- [[Guide_tcpdump]]
- [[Bases_de_Bash]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Preservation_des_preuves]]
- [[Wireshark_OT_profil_et_methode]]

## Sources
- [S1] *tshark - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S2] *dumpcap - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/dumpcap.html
- [S3] *editcap - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/editcap.html
- [S4] *mergecap - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/mergecap.html
- [S5] *Wireshark Wiki - Capture privileges*, Wireshark, version page consultée, 2026-12-26 — https://wiki.wireshark.org/CaptureSetup/CapturePrivileges
- [S6] *wireshark-filter - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/wireshark-filter.html
- [S7] *text2pcap - manuel*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/man-pages/text2pcap.html
- [S8] *reordercap - manuel*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/man-pages/reordercap.html
