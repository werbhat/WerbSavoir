---
id: SAV-13-032
titre: "netcat (nc et Ncat) - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Decouverte_et_diagnostic
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "nc(1) - page de manuel"
    organisme: OpenBSD
    version: "OpenBSD-current"
    date: 2026-12-27
    url: https://man.openbsd.org/nc.1
  - titre: "nc.traditional(1) - page de manuel"
    organisme: Debian Manpages (paquet netcat-traditional)
    version: "page consultée"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/netcat-traditional/nc.traditional.1.en.html
  - titre: "Ncat Reference Guide"
    organisme: Nmap Project
    version: "7.99SVN"
    date: 2026-12-27
    url: https://nmap.org/book/ncat-man.html
  - titre: "Ncat Users' Guide - SSL"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-27
    url: https://nmap.org/ncat/guide/ncat-ssl.html
  - titre: "Ncat Users' Guide - Access Control"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-27
    url: https://nmap.org/ncat/guide/ncat-access.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# netcat (nc et Ncat) : guide et aide-mémoire

## L'essentiel en 3 lignes
- netcat ouvre une connexion TCP ou UDP, ou attend qu'on se connecte, et relie le tout au clavier, à l'écran ou à un fichier.
- Commande à connaître : `nc -zv -w 3 10.0.4.2 443` (le port est-il ouvert, sans rien envoyer ?).
- **Il existe plusieurs netcat aux options différentes** ; aucun ne chiffre par défaut, et certains peuvent lancer un programme à la connexion : à ne pas laisser sur un serveur sans raison.

## Fonctionnement
### Trois programmes, un seul nom

**Légende** : ✅ présent · ⚠️ selon la version · ❌ absent

| | `nc.openbsd` | `nc.traditional` | `ncat` |
|---|---|---|---|
| Origine | OpenBSD [S1] | Version d'origine [S2] | Projet Nmap [S3] |
| Paquet Debian | `netcat-openbsd` | `netcat-traditional` | `ncat` |
| Écouter sur le port 9000 | `nc -l 9000` | `nc -l -p 9000` | `ncat -l 9000` |
| Lancer un programme (`-e`, `-c`) | ❌ **Absent** (paquet Debian essayé) | ✅ Oui | ✅ Oui |
| Chiffrement TLS | ⚠️ `-c` sur OpenBSD ; **absent** du paquet Debian essayé | ❌ Non | ✅ `--ssl` |
| Plusieurs clients | ✅ `-k`, l'un après l'autre | ❌ Non | ✅ `-k`, en même temps (100 au plus par défaut) |
| Liste d'adresses autorisées | ❌ Non | ❌ Non | ✅ `--allow`, `--deny` |
| Mandataire | ✅ `-x`, `-X` | ❌ Non | ✅ `--proxy` ; peut **servir** de mandataire HTTP |
| Windows | ❌ Non | ❌ Non | ✅ Oui |

**Savoir lequel répond à `nc` :**
```bash
readlink -f "$(command -v nc)"     # /usr/bin/nc.openbsd, par exemple
```
**Piège :** `-c` veut dire « TLS » pour OpenBSD, mais « lancer une commande » pour les deux autres. Écrire le nom complet du programme dans un script.

### Client et serveur
```text
serveur : nc -l 9000 > recu.bin        attend, écrit ce qui arrive
client  : nc -N 10.0.4.2 9000 < envoi  envoie, puis -N signale la fin
```
Une fois reliés, les deux côtés sont équivalents : ce qui entre d'un côté sort de l'autre. Sans `-N`, certains échanges **ne se terminent jamais** : le serveur attend la suite [S1].

## Aide-mémoire
### nc (OpenBSD, celui de Debian et d'Ubuntu)
| Option | Effet [S1] |
|---|---|
| `-z` | Tester sans envoyer de données |
| `-v` | Afficher le résultat |
| `-w 3` | Délai en secondes ; sans effet avec `-l` |
| `-n` | Pas de résolution de noms |
| `-u` | UDP |
| `-l` | Écouter |
| `-k` | Continuer d'écouter après un client |
| `-N` | Fermer la connexion à la fin de l'entrée |
| `-4` / `-6` | Forcer IPv4 / IPv6 |
| `-s 10.0.1.2`, `-p 40000` | Adresse et port de départ |
| `-U /run/app.sock` | Socket Unix locale |
| `-X connect -x proxy.test:3128` | Passer par un mandataire (`5` : SOCKS 5) |
| `-i 1` | Pause entre les lignes ou les ports |
| `-W 1` | S'arrêter après un paquet reçu |

### Ncat
| Option | Effet [S3] |
|---|---|
| `-l`, `-k`, `-u`, `-v`, `-w`, `-z`, `-n` | Même sens que ci-dessus |
| `--ssl` | Chiffrer, **sans vérifier** le certificat ; DTLS avec `-u` |
| `--ssl-verify` | Chiffrer et vérifier l'autorité et le nom |
| `--ssl-trustfile ac.pem` | Autorité acceptée |
| `--ssl-cert`, `--ssl-key` | Certificat et clé ; sans eux, le serveur en fabrique un, temporaire |
| `--ssl-servername`, `--ssl-alpn` | Nom et protocoles annoncés |
| `--allow 10.0.0.0/8`, `--allowfile f` | Seules adresses acceptées |
| `-m 5` | Nombre de connexions en même temps |
| `--send-only`, `--recv-only` | Un seul sens : évite les blocages |
| `-i 60` | Fermer après 60 s d'inactivité |
| `-o f`, `-x f` | Enregistrer l'échange, en texte ou en hexadécimal |
| `-C` | Fins de ligne `CRLF`, attendues par HTTP et SMTP |
| `--broker`, `--chat` | Relier plusieurs clients entre eux |

**Port par défaut de Ncat : 31337** [S3], si aucun n'est donné. Toujours écrire l'adresse et le port d'écoute : sans adresse, il écoute sur **toutes** les cartes.

## Cas d'usage commentés
### Tester un port TCP
| Réponse de `nc -zv -w 3` | Sens |
|---|---|
| `succeeded!` | Ouvert |
| `Connection refused`, tout de suite | Joignable, mais aucun service (ou pare-feu qui rejette) |
| `timed out`, après le délai | Jeté par un pare-feu, ou machine absente |

```bash
nc -zv -w 3 10.0.4.2 443
nc -zv -w 1 10.0.4.2 20-25          # quelques ports ; au-delà, voir Guide_Nmap
```
Sous Windows : `Test-NetConnection 10.0.4.2 -Port 443` ([[Guide_commandes_reseau]]).

**Tester une règle de pare-feu avant l'installation du service** : ouvrir une écoute provisoire sur le futur serveur, puis tester depuis le client.
```bash
nc -l 10.0.4.2 8443                 # sur le serveur, à arrêter ensuite
nc -zv -w 3 10.0.4.2 8443           # depuis le client
```

### UDP : une réponse à ne pas croire
En UDP, il n'y a pas de connexion. Le manuel d'OpenBSD prévient que `-uz` annonce **toujours** un succès [S1]. La version de Debian essayée fait un peu mieux :

| Situation | Réponse obtenue lors de l'essai |
|---|---|
| Rien n'écoute, la machine renvoie un ICMP « port inaccessible » | Code 1 |
| Un pare-feu **jette** le paquet | `succeeded!`, code 0 : **faux** |

Pour un service UDP, poser une **vraie question** : `dig` pour DNS, `snmpget` pour SNMP.

### Parler à un service
```bash
printf 'HEAD / HTTP/1.0\r\n\r\n' | nc -N 10.0.4.2 80
nc -w 5 10.0.4.2 25                 # bannière SMTP, puis QUIT
ncat -C --ssl-verify intranet.test 443
```
### Transférer un fichier
Sans chiffrement ni contrôle : réservé à un réseau isolé, et toujours vérifier l'empreinte des deux côtés. Dès que SSH existe, préférer `scp` ou `sftp` ([[Guide_OpenSSH]]). Avec Ncat, chiffrer **et vérifier** :
```bash
ncat -l 10.0.4.2 9001 --ssl --ssl-cert c.pem --ssl-key k.pem --allow 10.0.1.2 --recv-only > recu.bin
ncat --ssl-verify --ssl-trustfile c.pem --send-only srv.test 9001 < envoi.bin
```
### Passer SSH par un mandataire
```text
Host interne.test
    ProxyCommand nc -X connect -x proxy.test:3128 %h %p
```
### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `invalid option` | Autre netcat que prévu | `readlink`, nom complet |
| Le transfert ne se termine pas | Fin non signalée | `-N` (OpenBSD), `--send-only` (Ncat) |
| Rien n'est reçu avec `nc -l 9000` | Version d'origine : le port se donne par `-p` | `nc -l -p 9000` |
| `Permission denied` à l'écoute | Port inférieur à 1024 | Port plus haut |
| Le serveur HTTP ne répond pas | Fins de ligne `LF` | `printf '…\r\n'`, ou `ncat -C` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Option `-e` ou `-c` | Un programme, voire un **interpréteur de commandes**, offert à qui se connecte | Paquet `netcat-openbsd` de préférence ; retirer les autres |
| Outil légitime détourné | Accès dissimulé, sortie de données, relais entre réseaux | Filtrer les sorties, surveiller les lancements |
| Données en clair | Lecture et modification sur le trajet | Ncat `--ssl-verify`, ou SSH |
| `--ssl` sans vérification | **Homme du milieu** possible malgré le chiffrement [S4] | `--ssl-verify` |
| Certificat révoqué | Ncat ne vérifie pas la révocation [S4] | Ne pas en faire un service durable |
| Écoute oubliée | Porte ouverte sur toutes les cartes | Adresse précise, `--allow`, contrôle par `ss -ltnp` |
| `--allow` seul | Filtre par adresse, contournable par usurpation [S5] | Le compléter par un certificat ou un pare-feu |

**Repérer un netcat en écoute ou relié à un interpréteur**
```bash
ss -Hltnp | grep -E 'nc\.|ncat|"nc"'
ps -eo pid,ppid,user,lstart,cmd | grep -E '[n]cat|[n]c\.|[n]etcat'
```
Un renommage suffit à tromper une recherche par nom : surveiller aussi les **connexions** inattendues d'un processus `sh` ou `bash`, et les lancements ([[Journalisation_Linux]], [[Regles_Sigma]]).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Pas de netcat sur un serveur qui n'en a pas l'usage | Essentiel | Avis | — |
| Si nécessaire, version sans exécution de programme | Essentiel | Avis | [S1], [S2] |
| Vérifier le certificat dès que `--ssl` est utilisé | Essentiel | Recommandation | [S4] |
| Écoute sur une adresse précise, le temps de l'essai | Essentiel | Avis | [S3] |
| Ne pas se fier à `--allow` seul | Essentiel | Recommandation | [S5] |
| Sorties des serveurs filtrées, écoutes inhabituelles signalées | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root). Tout reste sur `127.0.0.1`.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y netcat-openbsd netcat-traditional ncat nftables openssl python3 iproute2
```
**`nc.sh`**
```bash
mkdir -p lab && cd lab
echo "== 1. quel netcat ?"
for x in nc.openbsd nc.traditional ncat; do printf '%-15s -e : ' $x; $x -h 2>&1 | grep -qE '^\s+-e' && echo oui || echo non; done
echo "nc désigne : $(readlink -f $(command -v nc))"
python3 -m http.server 8080 --bind 127.0.0.1 >/dev/null 2>&1 &
nft add table inet f; nft 'add chain inet f e { type filter hook input priority 0; }'; nft add rule inet f e tcp dport 8443 drop
sleep .7
echo "== 2. port ouvert, fermé, filtré"
for p in 8080 8081 8443; do s=$(date +%s); nc.openbsd -zv -w 2 127.0.0.1 $p; echo "   code $? en $(( $(date +%s)-s )) s"; done 2>&1
echo "== 3. UDP : rien n'écoute sur 5353, le port 5354 est filtré"
nft add rule inet f e udp dport 5354 drop
for p in 5353 5354; do nc.openbsd -zuv -w 1 127.0.0.1 $p; echo "   port $p : code $?"; done 2>&1
echo "== 4. parler à un service"; printf 'HEAD / HTTP/1.0\r\n\r\n' | nc.openbsd -N 127.0.0.1 8080 | head -2
echo "== 5. transfert avec contrôle"
head -c 5000000 /dev/urandom > envoi.bin
nc.openbsd -l 127.0.0.1 9000 > recu.bin & sleep .3; nc.openbsd -N 127.0.0.1 9000 < envoi.bin; wait $!; sha256sum envoi.bin recu.bin | cut -c1-16,65-
echo "== 6. transfert chiffré et vérifié (Ncat)"
openssl req -x509 -newkey rsa:3072 -nodes -keyout k.pem -out c.pem -days 5 -subj /CN=localhost -addext subjectAltName=DNS:localhost 2>/dev/null
ncat -l 127.0.0.1 9001 --ssl --ssl-cert c.pem --ssl-key k.pem --recv-only > tls.bin & sleep .4
ncat --ssl-verify --ssl-trustfile c.pem --send-only localhost 9001 < envoi.bin; echo "code $?"; wait $!; cmp envoi.bin tls.bin && echo identique
ncat -lk 127.0.0.1 9002 --ssl >/dev/null 2>&1 & sleep .6
echo -n "--ssl seul, certificat inconnu : "; echo x | ncat --ssl --send-only localhost 9002 2>&1 | tail -1; echo "accepté"
echo -n "--ssl-verify : "; echo x | ncat -v --ssl-verify --send-only localhost 9002 2>&1 | grep -i certif
echo "== 7. liste d'autorisation"
ncat -lk 127.0.0.1 9003 --allow 127.0.0.9 -c 'echo bienvenue' & sleep .4
echo -n "depuis 127.0.0.1 : [$(ncat -w 2 --recv-only 127.0.0.1 9003 2>&1)]"; echo; echo "depuis 127.0.0.9 : [$(ncat -w 2 --recv-only -s 127.0.0.9 127.0.0.1 9003 2>&1)]"
echo "== 8. ce que voit le défenseur"; ss -Hltnp | awk '/ncat|nc\./{print $4, $6}'
```
```bash
bash nc.sh
# nettoyer : nft delete table inet f; pkill ncat; pkill -f http.server; apt-get remove netcat-traditional ncat
```
**Résultat obtenu lors de l'essai** (empreintes et numéros de processus varient)
```text
== 1. quel netcat ?
nc.openbsd      -e : non
nc.traditional  -e : oui
ncat            -e : oui
nc désigne : /usr/bin/nc.openbsd
== 2. port ouvert, fermé, filtré
Connection to 127.0.0.1 8080 port [tcp/http-alt] succeeded!
   code 0 en 0 s
nc.openbsd: connect to 127.0.0.1 port 8081 (tcp) failed: Connection refused
   code 1 en 0 s
nc.openbsd: connect to 127.0.0.1 port 8443 (tcp) timed out: Operation now in progress
   code 1 en 2 s
== 3. UDP : rien n'écoute sur 5353, le port 5354 est filtré
   port 5353 : code 1
Connection to 127.0.0.1 5354 port [udp/*] succeeded!
   port 5354 : code 0
== 4. parler à un service
HTTP/1.0 200 OK
Server: SimpleHTTP/0.6 Python/3.13.5
== 5. transfert avec contrôle
e8bf0ac80de385f6  envoi.bin
e8bf0ac80de385f6  recu.bin
== 6. transfert chiffré et vérifié (Ncat)
code 0
identique
--ssl seul, certificat inconnu : accepté
--ssl-verify : Ncat: Certificate verification failed (self-signed certificate).
== 7. liste d'autorisation
depuis 127.0.0.1 : []
depuis 127.0.0.9 : [bienvenue]
== 8. ce que voit le défenseur
127.0.0.1:9002 users:(("ncat",pid=51,fd=3))
127.0.0.1:9003 users:(("ncat",pid=59,fd=3))
```
**Questions**
1. Comment distinguer un port fermé d'un port filtré ?
2. Section 3 : quel port est annoncé « ouvert » à tort, et pourquoi ?
3. Section 6 : `--ssl` seul a accepté un certificat inconnu. Que risque-t-on ?
4. Section 8 : quelles écoutes faut-il fermer après l'exercice ?

*Réponses :* 1. Refus immédiat ou délai de 2 s. 2. Le 5354 : le pare-feu jette, donc aucune erreur ne revient. 3. Parler à un intermédiaire, en chiffré. 4. Les ports 9002 et 9003, laissés par Ncat avec `-k`.

## Fiches liées
- [[Guide_Nmap]]
- [[Guide_curl]]
- [[Guide_commandes_reseau]]
- [[Guide_OpenSSH]]
- [[Pare_feu_principes_et_regles]]

## Sources
- [S1] *nc(1) - page de manuel*, OpenBSD, version OpenBSD-current, 2026-12-27 — https://man.openbsd.org/nc.1
- [S2] *nc.traditional(1) - page de manuel*, Debian Manpages (paquet netcat-traditional), version page consultée, 2026-12-27 — https://manpages.debian.org/trixie/netcat-traditional/nc.traditional.1.en.html
- [S3] *Ncat Reference Guide*, Nmap Project, version 7.99SVN, 2026-12-27 — https://nmap.org/book/ncat-man.html
- [S4] *Ncat Users' Guide - SSL*, Nmap Project, version page consultée, 2026-12-27 — https://nmap.org/ncat/guide/ncat-ssl.html
- [S5] *Ncat Users' Guide - Access Control*, Nmap Project, version page consultée, 2026-12-27 — https://nmap.org/ncat/guide/ncat-access.html
