---
id: SAV-13-029
titre: "Zeek - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Zeek - Quick Start"
    organisme: Zeek Project
    version: "9.0.2"
    date: 2026-12-27
    url: https://docs.zeek.org/en/current/quickstart.html
  - titre: "Zeek - conn.log"
    organisme: Zeek Project
    version: "9.0.2"
    date: 2026-12-27
    url: https://docs.zeek.org/en/current/reference/logs/conn.html
  - titre: "Zeek - base/protocols/conn/main.zeek"
    organisme: Zeek Project
    version: "9.0.2"
    date: 2026-12-27
    url: https://docs.zeek.org/en/current/scripts/base/protocols/conn/main.zeek.html
  - titre: "Zeek - Log Files"
    organisme: Zeek Project
    version: "9.0.2"
    date: 2026-12-27
    url: https://docs.zeek.org/en/current/reference/zeekscript/log-files.html
  - titre: "Zeek - Notice Framework"
    organisme: Zeek Project
    version: "9.0.2"
    date: 2026-12-27
    url: https://docs.zeek.org/en/current/frameworks/notice.html
  - titre: "Zeek - Cluster Setup"
    organisme: Zeek Project
    version: "9.0.2"
    date: 2026-12-27
    url: https://docs.zeek.org/en/current/cluster-setup.html
  - titre: "Get Zeek"
    organisme: Zeek Project
    version: "page consultée"
    date: 2026-12-27
    url: https://zeek.org/get-zeek/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Zeek : guide et aide-mémoire

## L'essentiel en 3 lignes
- Zeek écoute une **copie** du trafic et le traduit en journaux : une ligne par connexion, requête DNS, page web, fichier, commande Modbus…
- Commande à connaître : `zeek -C -r capture.pcap local`, puis `zeek-cut id.orig_h id.resp_h service < conn.log`.
- Il **décrit** plus qu'il n'alerte : il complète [[Guide_Suricata]], qui cherche des signatures. Ses journaux servent surtout à répondre après coup à « qui a parlé à qui, quand, pour quoi ? ».

## Fonctionnement
### Où le placer
```text
postes ──── commutateur ──── pare-feu ──── autres réseaux
                 │ copie (port miroir ou TAP)
                 ▼
            sonde Zeek ──journaux──> SIEM
```
- Zeek ne bloque rien et ne se place pas **sur** le trajet : une panne de la sonde ne coupe pas le réseau.
- Il ne voit que ce qui passe par le point de copie : le trafic entre deux postes d'un même commutateur échappe souvent à une sonde placée au pare-feu.
- La carte d'écoute n'a **pas d'adresse IP** ; une autre carte sert à l'administration.

| Outil | Question à laquelle il répond | Volume gardé |
|---|---|---|
| Capture complète ([[Guide_tcpdump]]) | Quel était le contenu exact ? | Énorme |
| **Zeek** | Qui, quand, quel protocole, quel nom, quel fichier ? | Faible |
| Suricata, Snort | Est-ce une attaque **connue** ? | Alertes |

### Installer
| Moyen | Remarque |
|---|---|
| Paquets de l'openSUSE Build Service | Conseillés par le projet pour Linux [S7] ; installés dans `/opt/zeek` [S1] |
| Image `zeek/zeek:lts` | Pratique pour analyser des captures |
| Sources | Installées dans `/usr/local/zeek` [S1] |

La version LTS courante est la **9.0.2**, du 02/12/2026 ; la LTS précédente, 8.0.12, est encore proposée. Une version LTS est maintenue **un an** [S7]. Les essais de cette fiche ont été faits en 9.0.2.
```bash
export PATH=/opt/zeek/bin:$PATH
zeek --version
zeek -N Zeek::AF_Packet      # module de capture rapide sous Linux
```

### Les fichiers à connaître
| Fichier (sous le dossier d'installation) | Rôle |
|---|---|
| `etc/node.cfg` | Interface écoutée, rôle de chaque processus |
| `etc/networks.cfg` | Réseaux **internes** : à remplir, sinon `local_orig` et les notices sont faux |
| `etc/zeekctl.cfg` | Rotation, courriels, durée de conservation |
| `share/zeek/site/local.zeek` | Vos réglages ; jamais écrasé par une mise à jour [S1] |
| `share/zeek/policy/` | Scripts fournis, à charger au besoin |
| `logs/current/` | Journaux du moment ; les anciens sont rangés par date, compressés [S1] |

### Les principaux journaux
| Journal | Contenu [S4] | Sert à |
|---|---|---|
| `conn.log` | Toutes les connexions TCP, UDP, ICMP | Point de départ de toute recherche |
| `dns.log` | Questions et réponses | Domaines suspects, tunnels |
| `http.log` | Méthode, hôte, adresse, client | Téléchargements, outils inhabituels |
| `ssl.log`, `x509.log` | Version TLS, nom demandé (SNI) ; certificats | TLS ancien, certificats douteux |
| `files.log`, `pe.log` | Fichiers vus : type, taille, empreinte | Recherche d'une empreinte connue |
| `smb_files.log`, `smb_mapping.log`, `dce_rpc.log` | Partages et appels Windows | Déplacement latéral |
| `kerberos.log`, `ntlm.log`, `ldap.log` | Authentifications | NTLM restant, comptes attaqués |
| `ssh.log`, `rdp.log` | Accès distants | Accès inattendus |
| `modbus.log`, `dnp3.log` | Commandes industrielles | Écritures sur un automate |
| `known_hosts.log`, `known_services.log`, `software.log` | Machines, services et logiciels observés | Inventaire **passif** |
| `weird.log` | Anomalies de protocole | Outils mal écrits, évasion |
| `notice.log` | Constats jugés dignes d'attention | Ce qui mérite une alerte |
| `capture_loss.log`, `stats.log`, `reporter.log` | Santé de la sonde | **Savoir si l'on perd des paquets** |

### Relier les journaux : l'`uid`
Chaque connexion reçoit un identifiant `uid`, repris dans tous les journaux qui la concernent [S1] :
```text
conn.log   uid=CmgO6f…  10.10.0.1 → 10.10.0.2:80  http  SF
http.log   uid=CmgO6f…  GET /outil.exe  client « outil-inconnu/1.0 »
files.log  uid=CmgO6f…  application/x-dosexec  3002 octets  sha256=733c…
```
```bash
grep -h "CmgO6f3ddanrRjiCoc" *.log       # toute l'histoire d'une connexion
```

### Lire `conn_state`
| État | Sens [S3] | Interprétation courante |
|---|---|---|
| `SF` | Ouverture et fermeture normales | Échange complet |
| `S0` | Demande sans réponse | Pare-feu qui jette, machine absente, balayage |
| `REJ` | Demande refusée | Port fermé, balayage |
| `S1` | Établie, pas terminée | Encore ouverte à la fin de l'observation |
| `S2` / `S3` | Fermeture demandée par le client / le serveur, sans réponse de l'autre | — |
| `RSTO` / `RSTR` | Coupée par le client / le serveur | Souvent normal : certains logiciels ferment ainsi |
| `RSTOS0` | Demande suivie d'une coupure, sans réponse vue | Balayage « demi-ouvert » |
| `SH`, `SHR`, `RSTRH` | Un seul côté visible | Trafic **asymétrique** : sonde mal placée |
| `OTH` | Début non vu | Connexion plus ancienne que la sonde |

### Lire `history`
Une lettre par événement ; **majuscule = client**, minuscule = serveur [S3].

| Lettre | Sens | Lettre | Sens |
|---|---|---|---|
| `s` | SYN | `r` | RST |
| `h` | SYN-ACK | `t` | Données répétées |
| `a` | Accusé seul | `w` | Fenêtre nulle |
| `d` | Données | `g` | **Trou** : données manquantes |
| `f` | FIN | `c` | Somme de contrôle fausse |

`ShADadFf` : demande, acceptation, accusé, données du client, accusé et données du serveur, fin des deux côtés. Un `g` signale que la sonde a perdu une partie : l'analyse du contenu n'est plus sûre.

## Aide-mémoire
### Commandes
| Commande | Effet |
|---|---|
| `zeek -C -r f.pcap` | Analyser une capture ; `-C` ignore les sommes de contrôle fausses |
| `zeek -C -r f.pcap local mon_script.zeek` | Avec les réglages du site et un script |
| `zeek -i eth1 -C` | Écouter en direct |
| `zeek -i af_packet::eth1` | Capture rapide sous Linux [S6] |
| `zeek -r f.pcap LogAscii::use_json=T` | Journaux en JSON, pour un SIEM |
| `zeek -a mon_script.zeek` | Vérifier la syntaxe sans exécuter |
| `zeekctl deploy` | Vérifier, installer et démarrer la configuration |
| `zeekctl status`, `top`, `stop` | État, consommation, arrêt |
| `zeekctl check`, `diag` | Contrôle, diagnostic après un arrêt anormal |
| `zkg install <paquet>` | Ajouter un module de la communauté |

**`-C` et les sommes de contrôle :** la carte réseau calcule souvent les sommes au dernier moment ; une capture prise sur la machine émettrice les montre fausses. Zeek **jette alors ces paquets** [S1] : journaux presque vides. Sur une vraie sonde, mieux vaut couper la délégation à la carte (`ethtool -K eth1 rx off gro off lro off…`) [S6].

### Extraire avec `zeek-cut`
```bash
# les 10 plus gros envois vers une machine
zeek-cut id.orig_h id.resp_h orig_bytes < conn.log | sort -k3 -rn | head
# connexions les plus longues
zeek-cut -d ts id.orig_h id.resp_h id.resp_p duration < conn.log | sort -t$'\t' -k5 -rn | head
# TLS ancien
zeek-cut version id.orig_h id.resp_h server_name < ssl.log | grep -vE '^TLSv1[23]'
# noms DNS inexistants, par poste
zeek-cut id.orig_h rcode_name < dns.log | grep NXDOMAIN | sort | uniq -c | sort -rn
# connexions ouvertes de l'extérieur et abouties
zeek-cut local_orig conn_state id.orig_h id.resp_h id.resp_p < conn.log | awk '$1=="F" && $2=="SF"'
# journaux archivés
zcat logs/2026-12-*/conn.*.log.gz | zeek-cut id.orig_h id.resp_h | sort | uniq -c | sort -rn | head
```
`-d` affiche une date lisible. En JSON, utiliser `jq` : `jq -r 'select(.conn_state=="S0") | ."id.resp_h"' conn.log`.

### Scripts fournis
Le fichier `local.zeek` livré avec la 9.0.2 en charge déjà une partie : inventaire des machines, services et certificats, empreinte des fichiers, validation des certificats, essais de mots de passe SSH, injection SQL, taux de perte. À **ajouter** selon le besoin :

| Ligne | Effet |
|---|---|
| `@load protocols/ssl/expiring-certs` | Certificats bientôt expirés |
| `@load protocols/ssl/weak-keys` | Clés et algorithmes faibles |
| `@load protocols/ftp/detect-bruteforcing` | Essais de mots de passe FTP |
| `@load protocols/modbus/known-masters-slaves` | Maîtres et esclaves Modbus |
| `@load protocols/modbus/track-memmap` | Évolution des registres |
| `@load protocols/conn/community-id-logging` | Identifiant commun avec Suricata et Wireshark |
| `@load policy/tuning/json-logs` | Tous les journaux en JSON |

**À regarder dans le fichier livré :**
- `frameworks/files/detect-MHR` interroge par DNS un **service extérieur** (Team Cymru) avec l'empreinte des fichiers vus. À commenter sur un réseau confidentiel ou isolé.
- `digest_salt` contient une valeur d'exemple, à remplacer comme le fichier le demande.

### Écrire un script
Zeek produit des **événements** ; un script dit quoi faire de chacun. `NOTICE` écrit dans `notice.log`, une seule fois par `$identifier` pendant une durée donnée. L'action (journal, courriel) se règle ensuite à part, dans `Notice::policy` [S5] :
```zeek
redef Notice::mail_dest = "soc@exemple.test";
hook Notice::policy(n: Notice::Info)
    {
    if ( n$note == LabOT::Ecriture_Modbus )
        add n$actions[Notice::ACTION_EMAIL];
    }
```
Le script complet est dans l'exercice.

## Cas d'usage commentés
| Question | Journal | Indice |
|---|---|---|
| Ce poste a-t-il contacté cette adresse ? | `conn.log` | `id.orig_h`, `id.resp_h`, `duration` |
| Qui a résolu ce nom piégé ? | `dns.log` | `query` |
| Ce fichier est-il passé ? | `files.log` | `sha256` |
| Un programme appelle-t-il son maître ? | `conn.log`, `http.log` | Intervalles **réguliers** |
| Données sorties en masse ? | `conn.log` | `orig_bytes` élevé vers l'extérieur |
| Tunnel DNS ? | `dns.log` | Noms très longs, nombreux, sous un même domaine |
| Qui a écrit dans l'automate ? | `modbus.log` | `WRITE_…`, adresse source |
| Quel matériel est sur ce réseau ? | `known_*.log`, `software.log` | Inventaire **sans envoyer un paquet**, utile en industriel |

**Ce que le chiffrement cache :** en **TLS 1.3**, le certificat du serveur est chiffré. L'exercice le montre : `ssl.log` donne la version et le nom demandé, mais `x509.log` n'existe pas et la validation est vide. Il reste les adresses, les volumes, les durées, la régularité et le SNI.

### Passer en service
```ini
# etc/node.cfg : une seule sonde
[zeek]
type=standalone
host=localhost
interface=af_packet::eth1
```
Au-delà de ce qu'un cœur peut suivre, passer en **grappe** : la boucle principale de Zeek n'utilise qu'un cœur [S6].

| Rôle | Travail [S6] |
|---|---|
| `worker` | Analyse le trafic : le plus gourmand |
| `manager` | Rassemble les constats |
| `logger` | Reçoit les journaux, facultatif |
| `proxy` | Partage des données entre processus |

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Journaux presque vides, avertissement `invalid TCP and UDP checksums` | Sommes calculées par la carte | `-C`, ou `ethtool` |
| Beaucoup de `SH`, `SHR`, `OTH` | Un seul sens du trafic est copié | Revoir le port miroir |
| `g` dans `history`, `capture_loss.log` élevé | Sonde trop lente ou miroir saturé | AF_PACKET, grappe, filtrage |
| `local_orig` vide ou faux | Réseaux internes non déclarés | `networks.cfg` ou `Site::local_nets` |
| Disque plein | Aucune limite par défaut (valeur `0`) | `LogExpireInterval` dans `zeekctl.cfg` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Sonde piratée | L'intrus voit tout le réseau et ses historiques | Réseau d'administration à part, comptes nominatifs |
| Trafic piégé contre un décodeur | Arrêt ou prise de contrôle de la sonde | Version LTS à jour ; droits réduits au lieu de root |
| Journaux trop bavards | Adresses visitées, noms, parfois mots de passe HTTP | Accès limité, durée fixée, information des personnes |
| Perte de paquets ignorée | On conclut « rien vu » à tort | Surveiller `capture_loss.log` |
| Angle mort | Trafic interne non copié | Plan des points de copie |
| Confiance aveugle dans `software.log` | Le nom du client se falsifie | Le recouper |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Écoute sur une copie du trafic, carte sans adresse IP | Essentiel | Avis | — |
| Zeek lancé sans root : `setcap cap_net_raw,cap_net_admin=+eip` | Renforcé | Recommandation | [S6] |
| Délégations de la carte d'écoute coupées | Essentiel | Recommandation | [S6] |
| Réseaux internes déclarés | Essentiel | Avis | [S3] |
| Version LTS suivie ; changement avant la fin de l'année de maintenance | Essentiel | Avis | [S7] |
| Journaux envoyés vers un serveur à part, à durée fixée | Essentiel | Avis | — |
| Taux de perte surveillé, avec seuil d'alerte | Renforcé | Avis | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root). Le client et le serveur sont simulés ; l'automate Modbus est un script. Rien ne sort de la machine.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3 dnsmasq curl openssl tcpdump nftables iproute2 bind9-dnsutils
docker pull zeek/zeek:lts
```
**`trafic.py`** : le serveur (web, TLS, faux automate) et le client.
```python
import http.server, ssl, socket, struct, threading, time, subprocess, sys
S, C = "10.10.0.2", "10.10.0.1"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def modbus(c):
    while (d := c.recv(260)):
        t, f = d[:4], d[7]
        c.sendall(t + (b"\x00\x05\x01\x03\x02\x00\x2a" if f == 3 else d[4:]))
def tcp(port, f):
    s = socket.create_server((S, port))
    while True: c, _ = s.accept(); threading.Thread(target=f, args=(c,), daemon=True).start()
if sys.argv[1] == "serveur":
    threading.Thread(target=tcp, args=(502, modbus), daemon=True).start()
    threading.Thread(target=http.server.ThreadingHTTPServer((S, 80), H).serve_forever, daemon=True).start()
    w = http.server.ThreadingHTTPServer((S, 443), H); x = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); x.load_cert_chain("c.pem", "k.pem")
    w.socket = x.wrap_socket(w.socket, server_side=True); w.serve_forever()
sh = lambda c: subprocess.run(c, shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
sh(f"dig +tries=1 +time=1 @{S} intranet.test; dig +tries=1 +time=1 @{S} absent.test")
sh(f"curl -s http://{S}/doc.txt; curl -s -X BIZARRE http://{S}/; curl -s -A 'outil-inconnu/1.0' http://{S}/outil.exe -o /dev/null")
sh(f"curl -sk --resolve intranet.test:443:{S} https://intranet.test/doc.txt; curl -s -m 1 http://{S}:8443/")
for p in range(1000, 1030):                                   # balayage de 30 ports fermés
    try: socket.create_connection((S, p), 1)
    except OSError: pass
for _ in range(6): sh(f"curl -s http://{S}/etat"); time.sleep(1)   # appels réguliers, une fois par seconde
c = socket.create_connection((S, 502), source_address=(C, 0))      # Modbus : une lecture, une écriture
c.sendall(struct.pack(">HHHBBHH", 1, 0, 6, 1, 3, 100, 1)); c.recv(99)
c.sendall(struct.pack(">HHHBBHH", 2, 0, 6, 1, 6, 100, 999)); c.recv(99); c.close()
```
**`trafic.sh`** : le réseau simulé et la capture.
```bash
ip netns add client; ip netns add serveur
ip -n client link add c0 type veth peer name s0 netns serveur
ip -n client addr add 10.10.0.1/24 dev c0; ip -n serveur addr add 10.10.0.2/24 dev s0
ip -n client link set c0 up; ip -n serveur link set s0 up
openssl req -x509 -newkey rsa:3072 -nodes -keyout k.pem -out c.pem -days 5 -subj /CN=intranet.test 2>/dev/null
mkdir -p www; echo "document" > www/doc.txt; echo ok > www/etat; (printf 'MZ'; head -c 3000 /dev/zero) > www/outil.exe; cp c.pem k.pem www/
ip netns exec serveur nft add table inet f; ip netns exec serveur nft 'add chain inet f e { type filter hook input priority 0; }'; ip netns exec serveur nft add rule inet f e tcp dport 8443 drop
ip netns exec serveur dnsmasq --no-resolv --no-hosts --no-daemon --listen-address=10.10.0.2 --bind-interfaces --address=/intranet.test/10.10.0.2 --local=/test/ >/dev/null 2>&1 &
cp trafic.py www/; (cd www; ip netns exec serveur python3 trafic.py serveur) & sleep 1
ip netns exec client tcpdump -i c0 -U -w lab.pcap 2>/dev/null & T=$!; sleep 1
ip netns exec client python3 trafic.py client; sleep 1; kill $T; sleep .5; tcpdump -r lab.pcap --count 2>/dev/null
pkill dnsmasq; pkill -f "trafic.py serveur"; ip netns del client; ip netns del serveur
```
**`lab.zeek`** : deux constats faits maison, balayage de ports et écriture Modbus non autorisée.
```zeek
@load protocols/conn/known-services
@load frameworks/files/hash-all-files
@load protocols/ssl/validate-certs
redef Site::local_nets += { 10.10.0.0/24 };

module LabOT;
export {
    redef enum Notice::Type += { Ecriture_Modbus, Balayage };
    const postes_autorises: set[addr] = { 10.10.0.50 } &redef;
    const seuil = 20 &redef;
}
global refus: table[addr] of set[port] &create_expire=5min;

event modbus_write_single_register_request(c: connection, headers: ModbusHeaders, address: count, value: count)
    {
    if ( c$id$orig_h !in postes_autorises )
        NOTICE([$note=Ecriture_Modbus, $conn=c, $msg=fmt("écriture du registre %d, valeur %d", address, value),
                $identifier=cat(c$id$orig_h, c$id$resp_h, address)]);
    }

event connection_rejected(c: connection)
    {
    local s = c$id$orig_h;
    if ( s !in refus ) refus[s] = set();
    add refus[s][c$id$resp_p];
    if ( |refus[s]| == seuil )
        NOTICE([$note=Balayage, $src=s, $msg=fmt("%s : %d ports refusés en moins de 5 min", s, seuil), $identifier=cat(s)]);
    }
```
**`zeek.sh`** : l'analyse.
```bash
mkdir -p journaux && cd journaux
zeek -C -r ../lab.pcap local ../lab.zeek; echo "code $?"; ls
echo "== connexions, par état";  zeek-cut conn_state < conn.log | sort | uniq -c
echo "== qui parle à quoi";      zeek-cut id.resp_h id.resp_p proto service conn_state history < conn.log | grep -v REJ | sort | uniq -c | sort -rn
echo "== DNS";                   zeek-cut query qtype_name rcode_name answers < dns.log
echo "== HTTP";                  zeek-cut method host uri status_code user_agent < http.log | sort | uniq -c
echo "== TLS";                   zeek-cut version cipher server_name validation_status < ssl.log
echo "== certificat";            ls x509.log 2>/dev/null || echo "pas de x509.log"
echo "== fichiers";              zeek-cut mime_type seen_bytes sha256 < files.log | sort | uniq -c
echo "== Modbus";                zeek-cut id.orig_h pdu_type func < modbus.log
echo "== bizarreries";           zeek-cut name addl < weird.log | sort | uniq -c
echo "== notices";               zeek-cut note msg < notice.log
U=$(zeek-cut uid uri < http.log | awk '/outil.exe/{print $1}'); echo "== tout sur une connexion"; grep -l "$U" *.log
echo "== intervalles réguliers"; zeek-cut ts uri < http.log | awk '$2=="/etat"{if(p)printf "%.1f ",$1-p;p=$1}END{print ""}'
```
```bash
bash trafic.sh
docker run --rm --network none -v "$PWD:/lab" -w /lab zeek/zeek:lts bash zeek.sh
```
**Résultat obtenu lors de l'essai** (`code 0`, puis la liste des journaux ; les empreintes du texte varient)
```text
code 0
analyzer.log
capture_loss.log
conn.log
dns.log
files.log
http.log
known_hosts.log
known_services.log
loaded_scripts.log
modbus.log
notice.log
packet_filter.log
software.log
ssl.log
stats.log
weird.log
== connexions, par état
      5 OTH
     30 REJ
      1 RSTR
      1 S0
      1 S2
     11 SF
== qui parle à quoi
      6 10.10.0.2	80	tcp	http	SF	ShADadfF
      3 10.10.0.2	80	tcp	http	SF	ShADadFf
      2 ff02::2	134	icmp	-	OTH	-
      2 ff02::16	0	icmp	-	OTH	-
      2 10.10.0.2	53	udp	dns	SF	Dd
      1 ff02::1:ff1a:2334	136	icmp	-	OTH	-
      1 10.10.0.2	8443	tcp	-	S0	S
      1 10.10.0.2	502	tcp	modbus	S2	ShADadF
      1 10.10.0.2	443	tcp	ssl	RSTR	ShADadfr
== DNS
intranet.test	A	NOERROR	10.10.0.2
absent.test	A	NXDOMAIN	-
== HTTP
      1 BIZARRE	10.10.0.2	/	501	curl/8.14.1
      1 GET	10.10.0.2	/doc.txt	200	curl/8.14.1
      6 GET	10.10.0.2	/etat	200	curl/8.14.1
      1 GET	10.10.0.2	/outil.exe	200	outil-inconnu/1.0
== TLS
TLSv13	TLS_AES_256_GCM_SHA384	intranet.test	-
== certificat
pas de x509.log
== fichiers
      6 -	3	dc51b8c96c2d745df3bd5590d990230a482fd247123599548e0632fdbf97fc22
      1 -	9	7aac4c0884d2c896b90bf4223ad7e57c1c02e589ad152de9f1bedcef6470ce62
      1 application/x-dosexec	3002	733c7603fee6e8debcabb05c416aea4901b5180e766291f59e8a65a569fcd01f
      1 text/html	360	995c07d02f5596f37585b2a250e026d17f86ea77ae8eed423142ba7c4765755c
== Modbus
10.10.0.1	REQ	READ_HOLDING_REGISTERS
10.10.0.1	RESP	READ_HOLDING_REGISTERS
10.10.0.1	REQ	WRITE_SINGLE_REGISTER
10.10.0.1	RESP	WRITE_SINGLE_REGISTER
== bizarreries
      1 unknown_HTTP_method	BIZARRE
== notices
LabOT::Balayage	10.10.0.1 : 20 ports refusés en moins de 5 min
LabOT::Ecriture_Modbus	écriture du registre 100, valeur 999
== tout sur une connexion
analyzer.log
conn.log
files.log
http.log
== intervalles réguliers
1.0 1.0 1.0 1.0 1.0 
```
**Questions**
1. Que révèlent les 30 connexions `REJ` ?
2. Pourquoi `x509.log` est-il absent alors qu'un échange TLS a eu lieu ?
3. Six appels à `/etat`, espacés de 1,0 s : que faut-il se demander ?
4. L'écriture Modbus a été acceptée par l'automate. Qu'aurait dit Suricata sans règle dédiée ?
5. `outil.exe` : comment savoir si d'autres postes l'ont reçu ?

*Réponses :* 1. Un balayage : une seule source, 30 ports refusés de suite. 2. TLS 1.3 chiffre le certificat. 3. Supervision légitime ou logiciel malveillant qui prend ses ordres : la régularité ne tranche pas, elle désigne quoi vérifier. 4. Rien : l'écriture est conforme au protocole ; seul le contexte la rend anormale. 5. Chercher son empreinte `sha256` dans tous les `files.log`.

## Fiches liées
- [[Guide_Suricata]]
- [[Guide_Wireshark]]
- [[Modbus_securite]]
- [[Regles_Sigma]]
- [[Guide_Elastic_et_Kibana]]

## Sources
- [S1] *Zeek - Quick Start*, Zeek Project, version 9.0.2, 2026-12-27 — https://docs.zeek.org/en/current/quickstart.html
- [S2] *Zeek - conn.log*, Zeek Project, version 9.0.2, 2026-12-27 — https://docs.zeek.org/en/current/reference/logs/conn.html
- [S3] *Zeek - base/protocols/conn/main.zeek*, Zeek Project, version 9.0.2, 2026-12-27 — https://docs.zeek.org/en/current/scripts/base/protocols/conn/main.zeek.html
- [S4] *Zeek - Log Files*, Zeek Project, version 9.0.2, 2026-12-27 — https://docs.zeek.org/en/current/reference/zeekscript/log-files.html
- [S5] *Zeek - Notice Framework*, Zeek Project, version 9.0.2, 2026-12-27 — https://docs.zeek.org/en/current/frameworks/notice.html
- [S6] *Zeek - Cluster Setup*, Zeek Project, version 9.0.2, 2026-12-27 — https://docs.zeek.org/en/current/cluster-setup.html
- [S7] *Get Zeek*, Zeek Project, version page consultée, 2026-12-27 — https://zeek.org/get-zeek/
