---
id: SAV-13-004
titre: "Nmap - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Decouverte_et_diagnostic
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "Nmap - Port Scanning Basics"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-port-scanning-basics.html
  - titre: "Nmap - Port Scanning Techniques"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-port-scanning-techniques.html
  - titre: "Nmap - Host Discovery"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-host-discovery.html
  - titre: "Nmap - Port Specification"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-port-specification.html
  - titre: "Nmap - Service and Version Detection"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-version-detection.html
  - titre: "Nmap Scripting Engine - Usage"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/nse-usage.html
  - titre: "Nmap - Timing and Performance"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-performance.html
  - titre: "Nmap - Output"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-output.html
  - titre: "Ndiff - manuel"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/ndiff-man.html
  - titre: "Nmap - Legal Issues"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/legal-issues.html
  - titre: "Download Nmap"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/download.html
  - titre: "Nmap - Timing Templates"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-27
    url: https://nmap.org/book/performance-timing-templates.html
  - titre: "Nmap - Script Writing Tutorial"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-27
    url: https://nmap.org/book/nse-tutorial.html
  - titre: "Nmap - XML Output"
    organisme: Nmap Project
    version: "page consultée"
    date: 2026-12-27
    url: https://nmap.org/book/output-formats-xml-output.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Nmap : guide et aide-mémoire

## L'essentiel en 3 lignes
- Nmap répond à trois questions sur **vos** machines : lesquelles sont allumées, quels ports répondent, quel logiciel est derrière.
- Usage de défense : **inventaire**, vérification d'un pare-feu, comparaison dans le temps avec `ndiff`.
- Un balayage **sans autorisation** peut violer un contrat ou la loi [S10] : accord écrit d'abord, voir [[Cadre_legal_et_autorisations]].

## Fonctionnement
### Avant de lancer
1. Accord **écrit** : adresses, dates, heures, contact en cas d'incident.
2. Prévenir l'équipe de supervision : le balayage doit déclencher une alerte, c'est aussi un test.
3. Exclure les équipements fragiles : automates, imprimantes, matériel médical (avis). Voir [[Analyser_le_trafic_OT_avec_Wireshark]] pour un inventaire **sans émettre**.
4. Commencer lentement, sur une seule adresse.

### Installer
| Système | Commande |
|---|---|
| Debian, Ubuntu | `apt install nmap ndiff` |
| Windows, macOS | Installeur officiel, version stable **7.993** [S11] |

Les essais de cette fiche ont été faits en 7.95.

### Ce que fait Nmap, dans l'ordre
```text
1. Découverte     la machine est-elle là ?       ARP sur le réseau local, sondes ailleurs
2. Ports          les 1 000 ports TCP courants par défaut
3. Versions  -sV  quel logiciel répond ?         échange avec le service
4. Scripts   -sC  informations complémentaires   scripts NSE
5. Rapport   -oA  texte, XML, « grepable »
```

### Les états d'un port
| État | Ce que Nmap a reçu | Traduction |
|---|---|---|
| `open` | `SYN-ACK` | Un service écoute |
| `closed` | `RST` | Machine joignable, rien n'écoute |
| `filtered` | Rien, ou un message ICMP d'interdiction | Un filtre bloque |
| `open\|filtered` | Rien, en UDP | **Impossible de trancher** |
| `unfiltered` | Joignable, état inconnu | Balayage ACK seulement |

Définitions d'après [S1]. L'option `--reason` affiche la preuve reçue.

## Aide-mémoire
### Choisir les cibles
| Option | Effet |
|---|---|
| `10.10.0.2` / `10.10.0.0/24` / `10.10.0.10-50` | Une machine, un réseau, une plage |
| `-iL liste.txt` | Cibles lues dans un fichier : **à préférer**, le périmètre est écrit |
| `--exclude 10.10.0.9` / `--excludefile f.txt` | Machines à ne jamais toucher |
| `-sL` | **Lister sans rien envoyer aux cibles** : vérifier le périmètre |
| `-n` | Pas de résolution DNS |

### Découverte et ports
| Option | Effet |
|---|---|
| `-sn` | Machines présentes, sans balayer les ports [S3] |
| `-Pn` | Considérer la machine présente même si elle ne répond pas |
| `-p 22,443` / `-p 1-1024` / `-p-` | Ports choisis / plage / les 65 535 |
| `--top-ports 100` | Les 100 plus courants |
| `-F` | Balayage court |
| `-sS` | TCP, demande d'ouverture seule ; par défaut avec les droits root [S2] |
| `-sT` | TCP, connexion complète ; par défaut sans droits [S2] |
| `-sU -p 53,123,161` | UDP : **lent**, toujours limiter les ports |
| `--open` | N'afficher que les ports ouverts |

### Identifier
| Option | Effet |
|---|---|
| `-sV` | Logiciel et version [S5] |
| `--version-intensity 2` | Moins de sondes : plus doux, moins précis |
| `-O` | Système d'exploitation, estimation |
| `-sC` | Scripts de la catégorie `default` |
| `--script "default and safe"` | Seulement ceux qui sont aussi classés sans danger |
| `--script-help ssh2-enum-algos` | Lire ce que fait un script **avant** de le lancer |

Certains scripts par défaut sont classés `intrusive`, et aucun ne s'exécute dans un bac à sable [S6]. Sur un réseau en service, rester à `safe` ; ne pas utiliser les catégories `dos`, `exploit` et `brute`.

### Vitesse
| Option | Usage |
|---|---|
| `-T2` | Réseau fragile |
| `-T3` | Valeur par défaut [S7] |
| `-T4` | Réseau local moderne et fiable [S7] |
| `--max-rate 50` | Plafond de 50 paquets par seconde |
| `--host-timeout 5m` | Abandonner une machine trop lente |

### Résultats
| Option | Effet |
|---|---|
| `-oN f.txt` / `-oX f.xml` / `-oG f.gnmap` | Texte / XML / une ligne par machine [S8] |
| `-oA nom` | Les trois : **à toujours mettre** |
| `--reason` | Preuve de chaque état |
| `ndiff a.xml b.xml` | Différences entre deux balayages |

## Exemples commentés
**Vérifier le périmètre, puis lister les machines présentes**
```bash
nmap -sL -n -iL perimetre.txt | tail -3
nmap -sn -n -iL perimetre.txt -oA presents
```
**Inventaire régulier et mesuré**
```bash
nmap -n -sV --version-intensity 2 --open --max-rate 100 -iL perimetre.txt -oA inventaire-$(date +%F)
```
**Contrôler une règle de pare-feu, depuis la zone cliente**
```bash
nmap -n -Pn -p 22,443,3389 --reason 10.10.0.2
```
Attendu : 443 `open`, le reste `filtered`. Un `closed` signifie que le paquet **traverse** le pare-feu.

**Contrôler les algorithmes d'un serveur**
```bash
nmap -n -p 22  --script ssh2-enum-algos 10.10.0.2
nmap -n -p 443 --script ssl-enum-ciphers 10.10.0.2
```
Comparer avec [[SSH_securise]] et [[TLS_configuration_et_versions]].

**Extraire les machines qui offrent un port**
```bash
awk '/ 3389\/open/ {print $2}' inventaire.gnmap
```

### Suivre les écarts
1. Conserver le premier inventaire validé, en XML.
2. Relancer la **même** commande chaque semaine.
3. `ndiff reference.xml nouveau.xml` : code de sortie 0 si rien n'a changé [S9], pratique dans un script.
4. Pour chaque port apparu : qui, pourquoi, jusqu'à quand ?

### Pièges de lecture
| Constat | Explication |
|---|---|
| Machine « éteinte » alors qu'elle fonctionne | Elle ne répond pas aux sondes : `-Pn` |
| Tout est `open\|filtered` en UDP | Silence normal : ajouter `-sV` sur ces ports |
| Service affiché sans `-sV` | **Déduit du numéro de port**, non vérifié |
| `ssl-enum-ciphers` et autres scripts muets | Port fermé, ou service sur un autre port |
| Résultat différent selon l'endroit | C'est le but : chaque zone voit un pare-feu différent |
| 1 000 ports testés, pas 65 535 | Un service sur 47808 échappe au balayage par défaut |

### Découverte : ce qui part vraiment
| Situation | Sondes envoyées [S3] |
|---|---|
| Même réseau local, droits root | ARP, ou voisinage IPv6 : **quasi infaillible** |
| Réseau distant, droits root | ICMP écho, `SYN` vers 443, `ACK` vers 80, ICMP horodatage |
| Sans droits root | Connexions vers 80 et 443 |

| Option | Sonde |
|---|---|
| `-PS22,443` / `-PA80` | `SYN` / `ACK` vers ces ports |
| `-PU53` | UDP |
| `-PE`, `-PP`, `-PM` | ICMP écho, horodatage, masque |
| `-PR` | ARP |
| `--disable-arp-ping` | Même en local, ne pas utiliser ARP |

Une machine Windows avec son pare-feu ignore souvent le ping : ajouter `-PS135,445,3389` évite de la croire éteinte.

### Toutes les techniques de balayage
| Option | Envoi | Ce qu'elle apprend [S2] |
|---|---|---|
| `-sS` | `SYN` | Ouvert, fermé, filtré |
| `-sT` | Connexion complète | Idem, et laisse une trace dans le journal du service |
| `-sU` | UDP | Ouvert si réponse ; fermé si ICMP « port inaccessible » |
| `-sA` | `ACK` seul | **Filtré ou non**, jamais « ouvert » : sert à juger un pare-feu |
| `-sO` | Numéros de protocole IP | Protocoles acceptés : TCP, ICMP, GRE, ESP… |
| `-sY` | SCTP `INIT` | Services SCTP (télécoms) |

**`-sA` et le suivi d'état :** un `ACK` qui n'appartient à aucune connexion doit être refusé par un pare-feu à états. S'il traverse, le filtre ne regarde que le `SYN`. L'exercice 2 compare les deux.

**Pourquoi l'UDP est lent :** un port ouvert peut rester muet, et beaucoup de systèmes limitent leurs messages ICMP d'erreur. Se limiter à des ports utiles : `-sU -p 53,67,69,123,161,500,514,1900,5353`.

### Modèles de vitesse en détail
| | T0 | T1 | T2 | T3 | T4 | T5 |
|---|---|---|---|---|---|---|
| Attente initiale d'une réponse | 5 min | 15 s | 1 s | 1 s | 500 ms | 250 ms |
| Répétitions au plus | 10 | 10 | 10 | 10 | 6 | 2 |
| Pause minimale entre deux sondes | 5 min | 15 s | 400 ms | 0 | 0 | 0 |
| Abandon d'une machine | — | — | — | — | — | 15 min |

Valeurs de [S12]. À en retenir :
- **T5 perd en exactitude** : avec 2 répétitions et 250 ms, un réseau chargé donne de faux « filtré ».
- **T2 est environ dix fois plus lent** que la valeur par défaut [S12].
- Pour épargner une machine fragile, **renoncer à `-sV`** est plus utile que ralentir [S12].

| Réglage fin | Effet |
|---|---|
| `--max-rate 50` / `--min-rate 500` | Plafond / plancher de paquets par seconde |
| `--scan-delay 200ms` | Pause fixe entre sondes vers une machine |
| `--max-retries 2` | Moins de répétitions |
| `--max-parallelism 1` | Une sonde à la fois : matériel fragile |
| `--defeat-rst-ratelimit` | Ne pas attendre les machines qui freinent leurs `RST` |

**Estimer la durée :** sondes ÷ débit. 254 machines × 1 000 ports à 100 paquets/s ≈ 2 540 s, soit **42 min**, sans compter les répétitions.

### Détection de version
| Point | Détail [S5] |
|---|---|
| Intensité | 0 à 9, 7 par défaut ; `--version-light` = 2, `--version-all` = 9 |
| Port TCP 9100 | **Ignoré** (9100 à 9107 dans le fichier livré en 7.95) : certaines imprimantes impriment tout ce qu'elles reçoivent |
| `--allports` | Lève cette exception : à éviter |
| `--version-trace` | Montre chaque sonde et sa réponse |

La version affichée vient de la **bannière**. Debian et Red Hat corrigent les failles sans changer ce numéro : un `OpenSSH 9.2` peut être à jour. Confirmer sur la machine avec le gestionnaire de paquets avant de conclure à une vulnérabilité.

### Scripts NSE : catégories
| Catégorie [S6] | Contenu | En production |
|---|---|---|
| `safe` | Sans effet attendu | **Oui** |
| `default` | Lancés par `-sC` | Croiser avec `safe` |
| `discovery`, `version` | Informations complémentaires | Après lecture |
| `auth` | Authentification, accès anonyme | Avec accord explicite |
| `broadcast` | Diffusion sur le réseau local | Peut trouver des machines **hors périmètre** |
| `external` | **Envoie des données à un tiers** | Non, sauf accord |
| `intrusive`, `vuln` | Peut perturber | Maquette d'abord |
| `brute`, `dos`, `exploit`, `fuzzer`, `malware` | Attaque, ou recherche d'infection | Hors de ce guide |

| Commande | Usage |
|---|---|
| `--script "safe and not external"` | Expression logique |
| `--script "ssl-*"` | Par nom |
| `--script-args-file args.txt` | Arguments dans un fichier, hors de l'historique |
| `--script-trace` | Voir les échanges d'un script |
| `--script-timeout 30s` | Limiter la durée |

### Anatomie d'un script
| Élément | Rôle [S13] |
|---|---|
| `description`, `author`, `license` | Documentation |
| `categories` | Détermine quand il est sélectionné |
| `portrule` / `hostrule` | Condition : pour ce port, pour cette machine |
| `prerule` / `postrule` | Avant, après le balayage |
| `action` | Le travail ; le texte renvoyé est affiché, `nil` n'affiche rien |

Écrire un petit script maison vaut souvent mieux qu'un script inconnu : on sait exactement ce qu'il envoie. Exemple complet dans l'exercice 2.

### Exploiter le XML
Le format XML est le seul complet et stable pour un programme [S14] ; la sortie texte est faite pour l'œil.

| Balise | Contenu |
|---|---|
| `nmaprun` | Commande exacte, version, heure : **preuve de ce qui a été fait** |
| `host/address` | Adresses IP et MAC |
| `host/ports/port/state` | État, et `reason` |
| `host/ports/port/service` | `name`, `product`, `version`, et `method` |

`method="table"` signifie que le nom est **déduit du numéro de port** ; `method="probed"`, qu'il a été vérifié. Ne jamais mettre les deux au même niveau dans un inventaire.

Un inventaire XML traité par un script doit rester une donnée **non fiable** : bannières et noms viennent des machines balayées.

### Plan de balayage d'un réseau d'entreprise
| Étape | Commande type | Sortie |
|---|---|---|
| 1. Périmètre | `nmap -sL -n -iL perimetre.txt --excludefile fragiles.txt` | Liste relue avec le client |
| 2. Présence | `nmap -sn -n -iL perimetre.txt --excludefile fragiles.txt -oA 1_presents` | Machines actives |
| 3. Ports | `nmap -n -sS -p- --max-rate 300 -iL actifs.txt -oA 2_ports` | Ports ouverts |
| 4. Versions | `nmap -n -sV -p <ports trouvés> -iL actifs.txt -oA 3_versions` | Logiciels |
| 5. UDP utile | `nmap -n -sU -p 53,123,161 -iL actifs.txt -oA 4_udp` | Services UDP |
| 6. Écarts | Comparer à la liste autorisée | Actions |

Répéter les étapes 2 et 3 **depuis chaque zone** : un port invisible de l'extérieur peut être ouvert à tous les postes internes. Un arrêt se reprend avec `nmap --resume 2_ports.gnmap`.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Balayage non autorisé | Plainte, coupure d'accès, sanction [S10] | Accord écrit |
| Équipement fragile | Arrêt d'un automate ou d'une imprimante | Exclusion, écoute passive |
| Rapport d'inventaire volé | Plan du réseau offert à l'attaquant | Stockage restreint, chiffré |
| Script intrusif | Service interrompu | `default and safe`, essai en maquette |

### Reconnaître un balayage chez soi
| Signe | Où |
|---|---|
| Une source vers **beaucoup de ports** en peu de temps | Pare-feu, sonde |
| Une source vers **beaucoup de machines** sur un port | Pare-feu interne |
| `SYN` avec une fenêtre de 1024 | Capture : vu dans l'exercice, là où Linux annonce 64240 |
| Connexions SSH fermées avant authentification | Journal du service |

Parade durable : **moins de ports exposés** et un cloisonnement. Un balayage ne trouve que ce qui répond.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Accord écrit, périmètre dans un fichier, exclusions listées | Essentiel | Avis | [S10] |
| Inventaire des services exposés, comparé régulièrement | Essentiel | Avis | [S9] |
| Scripts limités à `default and safe` en production | Renforcé | Avis | [S6] |
| Débit plafonné sur les réseaux sensibles | Renforcé | Avis | [S7] |
| Aucun balayage actif vers des automates sans essai préalable | Renforcé | Avis | — |
| Détection des balayages internes par le pare-feu ou une sonde | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y nmap ndiff tshark tcpdump dnsmasq openssh-server nftables iproute2 python3
mkdir -p ~/lab && cd ~/lab
```

Reprendre `serveur.py` de [[Guide_Wireshark]].

**`inventaire.sh`**
```bash
# cible simulée 10.10.0.2 : SSH, DNS, Web ; port 3306 bloqué par un pare-feu
ip netns add srv; ip link add cli0 type veth peer name srv0 netns srv
ip addr add 10.10.0.1/24 dev cli0; ip link set cli0 up; ip link set lo up
ip -n srv addr add 10.10.0.2/24 dev srv0; ip -n srv link set srv0 up; ip -n srv link set lo up
ip netns exec srv nft 'table ip f { chain i { type filter hook input priority 0; tcp dport 3306 drop; }; }'
ip netns exec srv python3 serveur.py &
ip netns exec srv dnsmasq -k --no-resolv --no-hosts --user=root &
mkdir -p /run/sshd; ip netns exec srv /usr/sbin/sshd -D 2>/dev/null &
sleep 2
echo "== états";    nmap -n -Pn -p 22,443,3306 --reason 10.10.0.2 | grep tcp
echo "== versions"; nmap -n -sV -p 22,53,80 10.10.0.2 | grep /tcp
nmap -n -p 22,53,80,8080 -oX avant.xml 10.10.0.2 >/dev/null
ip netns exec srv python3 -m http.server 8080 >/dev/null 2>&1 &
sleep 1; nmap -n -p 22,53,80,8080 -oX apres.xml 10.10.0.2 >/dev/null
echo "== écarts";   ndiff avant.xml apres.xml | tail -n +4; echo
echo "== vu par une sonde"
tcpdump -i cli0 -U -w scan.pcap 2>/dev/null & sleep 1
nmap -n 10.10.0.2 >/dev/null; sleep 1; pkill tcpdump; sleep 1
tshark -n -r scan.pcap -Y "tcp.flags.syn == 1 and tcp.flags.ack == 0" -T fields -e ip.src -e tcp.dstport 2>/dev/null | sort -u | cut -f1 | uniq -c
```
```bash
bash inventaire.sh
```
**Résultat obtenu lors de l'essai** (extraits)
```text
== états
22/tcp   open     ssh     syn-ack ttl 64
443/tcp  closed   https   reset ttl 64
3306/tcp filtered mysql   no-response
== versions
22/tcp open  ssh     OpenSSH 10.0p2 Debian 7+deb13u4 (protocol 2.0)
53/tcp open  domain  dnsmasq 2.91
80/tcp open  http    BaseHTTPServer 0.6 (Python 3.13.5)
== écarts
 10.10.0.2, 42:87:4F:5F:E0:0B:
 PORT     STATE  SERVICE    VERSION
-8080/tcp closed http-proxy
+8080/tcp open   http-proxy

== vu par une sonde
   1000 10.10.0.1
```
**Questions**
1. Que nous apprend la différence entre 443 et 3306 ?
2. Quel service est apparu entre les deux inventaires ?
3. Combien de ports le balayage par défaut a-t-il visés ?

*Réponses :* 1. 443 est fermé, sans filtre ; 3306 est bloqué par le pare-feu. 2. 8080. 3. 1 000 : c'est le nombre que verrait une sonde.

### Exercice 2 : contrôle de conformité, script maison et test du pare-feu
La liste des services **autorisés** est écrite à l'avance ; le balayage est comparé à cette liste.

**`attendu.csv`**
```text
adresse;port;logiciel
10.10.0.2;22/tcp;OpenSSH
10.10.0.2;53/tcp;dnsmasq
10.10.0.2;443/tcp;nginx
```
**`conforme.py`**
```python
# conforme.py inventaire.xml attendu.csv : compare un balayage à la liste des services autorisés
import csv, sys, xml.etree.ElementTree as X
ok = {(l["adresse"], l["port"]): l for l in csv.DictReader(open(sys.argv[2], encoding="utf-8"), delimiter=";")}
vus = set()
for h in X.parse(sys.argv[1]).getroot().iter("host"):
    ip = h.find("address[@addrtype='ipv4']").get("addr")
    for p in h.iter("port"):
        if p.find("state").get("state") != "open": continue
        k = (ip, f"{p.get('portid')}/{p.get('protocol')}"); vus.add(k); s = p.find("service")
        nom = " ".join(x for x in (s.get("product"), s.get("version")) if x) if s is not None else "?"
        l = ok.get(k)
        if not l: print(f"NON AUTORISÉ {ip} {k[1]} {nom}")
        elif l["logiciel"] not in nom: print(f"LOGICIEL INATTENDU {ip} {k[1]} : {nom} au lieu de {l['logiciel']}")
        else: print(f"conforme     {ip} {k[1]} {nom}")
for k in ok.keys() - vus: print(f"ABSENT       {k[0]} {k[1]} ({ok[k]['logiciel']})")
```
**`entetes.nse`**
```lua
local http = require "http"
local shortport = require "shortport"
description = "Relève les en-têtes de sécurité absents. Une seule requête GET, sans modification."
author = "WerbSavoir, @WerbHat"
license = "MIT"
categories = {"safe", "discovery"}
portrule = shortport.http
action = function(host, port)
  local r = http.get(host, port, "/")
  if not r or not r.status then return nil end
  local absents = {}
  for _, h in ipairs {"content-security-policy", "x-content-type-options", "strict-transport-security"} do
    if not r.header[h] then absents[#absents + 1] = h end
  end
  return ("serveur : %s ; absents : %s"):format(r.header["server"] or "non", #absents > 0 and table.concat(absents, ", ") or "aucun")
end
```
**`controle.sh`**
```bash
ip netns add srv; ip link add cli0 type veth peer name srv0 netns srv
ip addr add 10.10.0.1/24 dev cli0; ip link set cli0 up; ip link set lo up
ip -n srv addr add 10.10.0.2/24 dev srv0; ip -n srv link set srv0 up; ip -n srv link set lo up
S="ip netns exec srv"; mkdir -p /run/sshd; ssh-keygen -A >/dev/null
$S /usr/sbin/sshd -D 2>/dev/null & $S dnsmasq -k --no-resolv --no-hosts --user=root & $S python3 -m http.server 80 >/dev/null 2>&1 & sleep 2
echo "== conformité"; nmap -n -sV --version-intensity 2 -p 22,53,80,443 -oX inv.xml 10.10.0.2 >/dev/null; python3 conforme.py inv.xml attendu.csv
echo "== script maison"; nmap -n -p 80 --script ./entetes.nse 10.10.0.2 | grep '|'
a() { $S nft flush ruleset; $S nft "$1"; printf '%-12s' "$2"; for m in -sS -sA; do printf ' %s %s' $m "$(nmap -n -Pn $m -p 8443 10.10.0.2 | awk '/^8443/ {print $2}')"; done; echo; }
echo "== filtre sans état ou avec état ?"
a 'table ip f { chain i { type filter hook input priority 0; tcp dport 8443 tcp flags & (syn|ack) == syn drop; }; }' "sans état"
a 'table ip f { chain i { type filter hook input priority 0; ct state established accept; tcp dport 8443 drop; }; }' "avec état"
$S nft flush ruleset
echo "== coût des options (paquets émis)"
for o in "-F" "-p 22,53,80 -sV --version-intensity 0" "-p 22,53,80 -sV" "-p 22,53,80 -sV -sC"; do
  a0=$(cat /sys/class/net/cli0/statistics/tx_packets); nmap -n $o 10.10.0.2 >/dev/null; a1=$(cat /sys/class/net/cli0/statistics/tx_packets); printf '%-42s %s\n' "$o" $((a1-a0)); done
```
```bash
bash controle.sh
```
**Résultat obtenu lors de l'essai** (le nombre de paquets varie légèrement)
```text
== conformité
conforme     10.10.0.2 22/tcp OpenSSH 10.0p2 Debian 7+deb13u4
conforme     10.10.0.2 53/tcp dnsmasq 2.91
NON AUTORISÉ 10.10.0.2 80/tcp SimpleHTTPServer 0.6
ABSENT       10.10.0.2 443/tcp (nginx)
== script maison
|_entetes: serveur : SimpleHTTP/0.6 Python/3.13.5 ; absents : content-security-policy, x-content-type-options, strict-transport-security
== filtre sans état ou avec état ?
sans état   -sS filtered -sA unfiltered
avec état   -sS filtered -sA filtered
== coût des options (paquets émis)
-F                                         104
-p 22,53,80 -sV --version-intensity 0      25
-p 22,53,80 -sV                            66
-p 22,53,80 -sV -sC                        301
```
**Questions**
1. Quels sont les deux écarts, et lequel est le plus urgent ?
2. Les deux pare-feu semblent identiques avec `-sS`. Que révèle `-sA` ?
3. Combien de fois plus de paquets `-sV -sC` envoie-t-il que `-sV` seul, sur ces trois ports ?
4. Pourquoi le script signale-t-il `strict-transport-security` absent sans que ce soit une faute ici ?

*Réponses :* 1. Le port 80 n'est pas autorisé : à traiter d'abord, car il est exposé ; le 443 attendu manque, donc un service est arrêté. 2. Le premier ne filtre que les `SYN` : il laisse passer les `ACK` isolés. 3. Près de cinq fois. 4. Cet en-tête n'a de sens qu'en HTTPS ; le service est en HTTP.

## Fiches liées
- [[Cadre_legal_et_autorisations]]
- [[Reconnaissance_et_cartographie]]
- [[Ports_et_protocoles_courants]]
- [[Pare_feu_principes_et_regles]]
- [[Guide_Wireshark]]
- [[Guide_nslookup_et_dig]]
- [[Guide_netcat]]
- [[Catalogue_Pentest_reconnaissance]]

## Sources
- [S1] *Nmap - Port Scanning Basics*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/man-port-scanning-basics.html
- [S2] *Nmap - Port Scanning Techniques*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/man-port-scanning-techniques.html
- [S3] *Nmap - Host Discovery*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/man-host-discovery.html
- [S4] *Nmap - Port Specification*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/man-port-specification.html
- [S5] *Nmap - Service and Version Detection*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/man-version-detection.html
- [S6] *Nmap Scripting Engine - Usage*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/nse-usage.html
- [S7] *Nmap - Timing and Performance*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/man-performance.html
- [S8] *Nmap - Output*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/man-output.html
- [S9] *Ndiff - manuel*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/ndiff-man.html
- [S10] *Nmap - Legal Issues*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/book/legal-issues.html
- [S11] *Download Nmap*, Nmap Project, version page consultée, 2026-12-26 — https://nmap.org/download.html
- [S12] *Nmap - Timing Templates*, Nmap Project, version page consultée, 2026-12-27 — https://nmap.org/book/performance-timing-templates.html
- [S13] *Nmap - Script Writing Tutorial*, Nmap Project, version page consultée, 2026-12-27 — https://nmap.org/book/nse-tutorial.html
- [S14] *Nmap - XML Output*, Nmap Project, version page consultée, 2026-12-27 — https://nmap.org/book/output-formats-xml-output.html
