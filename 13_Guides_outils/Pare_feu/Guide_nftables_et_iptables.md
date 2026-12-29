---
id: SAV-13-018
titre: "nftables et iptables - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Pare_feu
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "nft - manuel"
    organisme: Netfilter
    version: "page consultée"
    date: 2026-12-26
    url: https://www.netfilter.org/projects/nftables/manpage.html
  - titre: "iptables(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/iptables.8.html
  - titre: "iptables-extensions(8)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/iptables-extensions.8.html
  - titre: "RFC 4890 - Recommendations for Filtering ICMPv6 Messages in Firewalls"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc4890.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# nftables et iptables : guide et aide-mémoire

## L'essentiel en 3 lignes
- **nftables** est le pare-feu actuel de Linux ; **iptables** reste très présent, souvent comme façade au-dessus de nftables.
- Le principe : **tout refuser**, puis autoriser le nécessaire, en commençant par les connexions déjà établies.
- Avant de charger une règle à distance : la vérifier, et prévoir un **retour automatique**.

## Fonctionnement
### Où passe un paquet ?
```text
                      ┌─> input ──> service local ──> output ─┐
Carte ─> prerouting ──┤                                       ├─> postrouting ─> Carte
        (DNAT)        └─────────> forward ────────────────────┘   (SNAT, masquerade)
```
| Chaîne | Paquets concernés |
|---|---|
| `input` | **Destinés à cette machine** |
| `forward` | Qui la **traversent** : routeur, conteneurs, machines virtuelles |
| `output` | Émis par elle |

Erreur classique : filtrer `input` et croire protéger les machines situées derrière. Il faut `forward`.

### nftables ou iptables ?
| | iptables | nftables |
|---|---|---|
| IPv4 et IPv6 | Deux commandes, deux jeux de règles | Une seule table `inet` [S1] |
| Listes d'adresses | Outil `ipset` à part | Ensembles intégrés |
| Chargement | Règle par règle | **Tout ou rien** : jamais d'état intermédiaire |
| Commande | `iptables`, `ip6tables` | `nft` |

Savoir ce que l'on utilise : `iptables -V` affiche `(nf_tables)` ou `(legacy)`. **Ne pas mélanger** les deux sans raison : l'ordre devient difficile à prévoir.

## Aide-mémoire nftables
### Commandes
| Commande | Effet |
|---|---|
| `nft list ruleset` | Tout afficher |
| `nft -c -f pare_feu.nft` | **Vérifier sans charger** |
| `nft -f pare_feu.nft` | Charger d'un bloc |
| `nft -a list chain inet filtre entree` | Afficher avec les numéros |
| `nft delete rule inet filtre entree handle 12` | Supprimer une règle |
| `nft insert rule …` / `nft add rule …` | En tête / en fin |
| `nft add element inet filtre bloques '{ 192.0.2.50 timeout 1h }'` | Bloquer une adresse une heure |
| `nft monitor trace` | Suivre un paquet, après `meta nftrace set 1` |

### Conditions
| Écriture | Sens |
|---|---|
| `ip saddr 10.10.0.0/24` ; `ip6 saddr …` | Source |
| `tcp dport { 80, 443 }` ; `udp dport 53` | Ports |
| `iifname "eth0"` / `oifname "eth1"` | Interface d'entrée, de sortie |
| `ct state established,related` | Suite d'une connexion déjà admise |
| `ct state invalid` | Paquet incohérent |
| `limit rate 5/minute` | Tant que le débit reste sous la limite |
| `meta l4proto { icmp, ipv6-icmp }` | Diagnostic ; **indispensable en IPv6** |

### Décisions
| Mot | Effet |
|---|---|
| `accept` | Accepter ; une autre table peut encore refuser |
| `drop` | Jeter en silence : le client attend |
| `reject` | Refuser en répondant : confortable en interne |
| `counter`, `log prefix "…"` | Compter, journaliser, puis continuer |
| `jump`, `goto` | Aller dans une autre chaîne |

### Traduction d'adresses
```bash
table ip nat {
  chain entree { type nat hook prerouting priority dstnat;
    iifname "eth0" tcp dport 443 dnat to 10.20.0.2:443
  }
  chain sortie { type nat hook postrouting priority srcnat;
    oifname "eth0" masquerade
  }
}
```
Une accolade fermante collée à une règle est refusée par `nft` : la mettre à la ligne, ou ajouter `;` avant elle.

Traduire n'est pas autoriser : le paquet doit **aussi** être admis dans `forward`. Voir [[NAT]].

## Correspondance avec iptables
| Besoin | iptables | nftables |
|---|---|---|
| Lister | `iptables -L -n -v --line-numbers` | `nft -a list ruleset` |
| Refus par défaut | `iptables -P INPUT DROP` | `policy drop;` |
| Connexions établies | `-m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT` | `ct state established,related accept` |
| Autoriser un port | `-A INPUT -p tcp --dport 443 -j ACCEPT` | `tcp dport 443 accept` |
| Plusieurs ports | `-m multiport --dports 80,443` | `tcp dport { 80, 443 }` |
| Supprimer la règle 3 | `-D INPUT 3` | `delete rule … handle n` |
| Sauvegarder | `iptables-save > f` | `nft list ruleset > f` |

`iptables-translate` convertit une règle, `iptables-restore-translate -f f` un fichier entier : **relire** le résultat.

## Modifier à distance sans se bloquer
```bash
nft -c -f /etc/nftables.new || exit 1                       # 1. syntaxe
nft list ruleset > /root/avant.nft                          # 2. sauvegarde
(sleep 60; nft flush ruleset; nft -f /root/avant.nft) &     # 3. retour automatique dans 60 s
nft -f /etc/nftables.new                                    # 4. chargement
# 5. ouvrir une NOUVELLE connexion ; si elle fonctionne :
kill %1; cp /etc/nftables.new /etc/nftables.conf            # 6. valider
```
Une session déjà ouverte continue de marcher grâce à `established` : elle **ne prouve rien**. Seule une nouvelle connexion compte.

### Diagnostiquer
| Constat | Cause probable |
|---|---|
| Règle présente, compteur à zéro | Une règle placée **avant** décide déjà |
| Fonctionne en IPv4, pas en IPv6 | Table `ip` au lieu de `inet`, ou ICMPv6 bloqué |
| Le service local marche, pas la machine derrière | Règle dans `input` au lieu de `forward` |
| Un conteneur reste joignable malgré la règle | Docker utilise ses propres chaînes : [[Guide_Docker]] |
| Règles perdues au redémarrage | Service `nftables` non activé |

### Familles, points d'accroche et priorités
| Famille | Paquets | Usage |
|---|---|---|
| `ip`, `ip6` | IPv4 ou IPv6 seul | NAT propre à une version |
| `inet` | IPv4 **et** IPv6 | **Choix par défaut** |
| `arp` | ARP | Limiter l'usurpation ARP |
| `bridge` | Trames traversant un pont | Machines virtuelles, pont transparent |
| `netdev` | Dès l'arrivée sur la carte (`ingress`), et `egress` | Jeter très tôt un trafic massif |

D'après [S1]. Plusieurs chaînes peuvent s'accrocher au même endroit ; la **priorité** la plus basse passe en premier :

| Nom | Valeur [S1] | Rôle habituel |
|---|---|---|
| `raw` | −300 | Avant le suivi de connexion : `notrack`, traces |
| `mangle` | −150 | Marquage, DSCP |
| `dstnat` | −100 | Traduction de destination |
| `filter` | 0 | Filtrage |
| `security` | 50 | Règles SELinux |
| `srcnat` | 100 | Traduction de source |

**Conséquence :** en `forward`, la destination a **déjà** été traduite. Une règle doit citer l'adresse interne et le port interne, pas l'adresse publique.

**`accept` n'est pas définitif**, `drop` l'est : un paquet accepté dans une table continue vers les chaînes suivantes du même point d'accroche, qui peuvent le refuser [S1]. C'est ce qui permet à Docker, fail2ban et vos règles de cohabiter… et de se contredire.

### Types de chaînes
| Type | Particularité [S1] |
|---|---|
| `filter` | Filtrage, dans toutes les familles |
| `nat` | Ne voit que le **premier paquet** de chaque connexion : ne jamais y filtrer |
| `route` | En sortie : recalcule la route si le paquet est modifié |

Une chaîne sans ligne `type … hook …` est une simple sous-chaîne, appelée par `jump` ou `goto`. Sans `policy`, la politique est `accept`.

### Structures : remplacer cent règles par une
| Structure | Écriture | Usage |
|---|---|---|
| Ensemble | `set clients { type ipv4_addr; flags interval; auto-merge; }` | Listes d'adresses ; `auto-merge` fusionne les plages |
| Ensemble composé | `type ipv4_addr . inet_service` | Couples adresse **et** port |
| Table de correspondance | `dnat ip to tcp dport map @publie` | Plusieurs publications en une règle |
| Table de décisions (`vmap`) | `ct state vmap { established : accept, invalid : drop }` | Aiguillage immédiat |
| Matrice de zones | `iifname . oifname vmap { "lan" . "dmz" : jump lan_dmz }` | **Pare-feu à zones** lisible |
| Compteur nommé | `counter vers_dmz { }` | Lu et remis à zéro à part |
| Quota | `quota q { over 10000 mbytes }` | Couper au-delà d'un volume ; unités `bytes`, `kbytes`, `mbytes` seulement |
| Nombre de connexions | `ct count over 20 drop` | Limiter les connexions **simultanées** |
| Variable | `define DMZ = 10.20.0.2` | Une valeur, un seul endroit |
| Fichiers séparés | `include "/etc/nftables.d/*.nft"` | Une zone par fichier |

Un ensemble rempli **par les paquets** (`flags dynamic`) doit toujours avoir une durée de vie (`timeout`), et de préférence une taille (`size`) : sinon, un attaquant le fait grossir.

### L'ordre qui compte : quota et `established`
La règle `established accept` est en tête : les paquets suivants d'une connexion n'atteignent **jamais** les règles placées après. Un quota mis plus bas ne compte donc que le premier paquet. Constaté lors de la préparation de l'exercice : quota de 20 ko placé après, fichier de 60 000 octets reçu en entier, compteur à 60 octets. Placé **avant**, il coupe le transfert.

### ICMPv6 : ce qu'il ne faut pas bloquer
Bloquer tout ICMPv6 **casse IPv6**. Types à ne pas bloquer **vers le pare-feu ou la machine elle-même**, d'après la RFC 4890, § 4.4.1 [S4] (le transit a sa propre liste, § 4.3.1) :

| Types | Rôle |
|---|---|
| 1, 2, 3 (code 0), 4 (codes 1 et 2) | Destination inaccessible, **paquet trop gros**, délai dépassé, en-tête invalide |
| 128, 129 | Écho (ping) |
| 133 à 136, 141, 142 | Routeurs et **voisinage** (équivalent d'ARP) |
| 130 à 132, 143 | Écoute multicast |
| 148, 149 | Voisinage sécurisé (SEND) |
| 151 à 153 | Découverte des routeurs multicast |

Le type 2 est vital : en IPv6, les routeurs ne fragmentent pas. Sans lui, les pages légères s'affichent et les gros transferts se figent.

### Refuser, journaliser, accélérer
| Écriture | Effet |
|---|---|
| `reject with tcp reset` | Coupure nette pour TCP |
| `reject with icmpx admin-prohibited` | Refus explicite, IPv4 et IPv6 avec une seule règle |
| `log prefix "FW " level info` | Journal du noyau : `journalctl -k` |
| `log group 1` | Vers `ulogd` par netlink : ne remplit pas le journal du noyau |
| `log level audit` | Vers le journal d'audit |
| `flowtable` + `flow add @ft` | Raccourci pour les connexions établies en transit : gain de débit |
| `synproxy` | Répondre aux `SYN` à la place du serveur, contre leur inondation |

Un flux confié à une `flowtable` **ne repasse plus** par la chaîne `forward` : les compteurs, quotas et règles placés là ne le voient plus. `flowtable` et `synproxy` sont décrits d'après le manuel [S1] et **n'ont pas été essayés** : le module `flowtable` manquait au noyau de test.

### Commandes avancées
| Commande | Effet [S1] |
|---|---|
| `nft -c -o -f regles.nft` | **Proposer** un regroupement de règles, sans charger |
| `nft -t list ruleset` | Sans le contenu des ensembles |
| `nft -s list ruleset` | Sans les compteurs : comparer deux sauvegardes |
| `nft -j list ruleset` | JSON, pour un script |
| `nft destroy table inet filtre` | Supprimer, sans erreur si elle n'existe pas |
| `nft reset counters` | Lire puis remettre à zéro |
| `conntrack -L`, `conntrack -D -s 10.10.0.5` | Voir, **couper** les connexions suivies (paquet `conntrack`) |

**Après un blocage, les connexions ouvertes continuent** à cause de `established`. Pour les couper : placer le blocage avant cette règle, ou effacer l'entrée avec `conntrack -D`.

### Suivre un paquet pas à pas
```bash
nft add chain inet pare_feu trace '{ type filter hook prerouting priority raw; }'
nft add rule  inet pare_feu trace ip saddr 10.10.0.2 tcp dport 3306 meta nftrace set 1
nft monitor trace
nft delete chain inet pare_feu trace        # toujours retirer après usage
```
Chaque ligne donne la règle rencontrée et sa décision (`verdict`) : la règle fautive est nommée, sans deviner.

### Migrer depuis iptables
1. `iptables-save > anciennes.txt`, et `ip6tables-save` à part.
2. `iptables-restore-translate -f anciennes.txt > brouillon.nft`.
3. Réécrire à la main avec ensembles et `vmap` : la traduction est ligne à ligne, sans regroupement.
4. Vérifier (`nft -c -f`), puis essayer en maquette avec une liste de flux attendus, **permis et interdits**.
5. Basculer avec le retour automatique décrit plus haut, puis désactiver l'ancien service.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| IPv6 oublié | Service ouvert par un autre chemin | Table `inet` |
| Règle « temporaire » large | Ouverture permanente | Commentaire avec date et demandeur |
| `accept` tout en haut | Le reste ne sert à rien | Relire l'ordre, compteurs |
| Blocage automatique trompé | Une adresse légitime bloquée | Liste d'exceptions, durée courte |
| Journal sans limite | Disque plein pendant une attaque | `limit rate` devant `log` |
| Sortie jamais filtrée | Un intrus communique librement | Filtrer `output` sur les serveurs sensibles |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Refus par défaut en entrée et en transit | Essentiel | Avis | [S1] |
| IPv4 et IPv6 filtrés ensemble | Essentiel | Avis | [S1] |
| Administration réservée à un réseau précis | Essentiel | Avis | — |
| Règles commentées, versionnées, relues chaque trimestre | Renforcé | Avis | — |
| Filtrage de la sortie des serveurs | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y nftables iptables iproute2 netcat-openbsd python3
mkdir -p ~/lab && cd ~/lab
```

Un poste d'administration (`10.10.0.1`), un autre poste (`10.10.0.100`), un serveur.

**`pare_feu.nft`**
```text
flush ruleset
table inet filtre {
  set admin { type ipv4_addr; flags interval; elements = { 10.10.0.0/28 } }
  set compteur { type ipv4_addr; flags dynamic; timeout 1m; }
  set bloques  { type ipv4_addr; flags dynamic, timeout; }

  chain entree {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    ct state invalid drop
    iif "lo" accept
    ip saddr @bloques counter drop
    meta l4proto { icmp, ipv6-icmp } limit rate 10/second accept
    tcp dport 22 ip saddr @admin accept
    tcp dport 80 ct state new add @compteur { ip saddr limit rate over 20/second } add @bloques { ip saddr timeout 60s } drop
    tcp dport { 80, 443 } accept
    limit rate 5/minute log prefix "NFT-REFUS " counter
    counter comment "refus"
  }
  chain passage { type filter hook forward priority filter; policy drop; }
  chain sortie  { type filter hook output  priority filter; policy accept; }
}
```
**`essai.sh`**
```bash
ip netns add srv; ip link add cli0 type veth peer name srv0 netns srv
ip addr add 10.10.0.1/24 dev cli0; ip addr add 10.10.0.100/24 dev cli0; ip link set cli0 up
ip -n srv addr add 10.10.0.2/24 dev srv0; ip -n srv link set srv0 up; ip -n srv link set lo up
N="ip netns exec srv nft"
$N -c -f pare_feu.nft && $N -f pare_feu.nft && echo "règles valides et chargées"
for p in 22 80 3306; do ip netns exec srv python3 -m http.server $p >/dev/null 2>&1 & done; sleep 3
t() { nc -z -w1 -s $1 10.10.0.2 $2 2>/dev/null && echo "$1 -> $2 : passe" || echo "$1 -> $2 : bloqué"; }
t 10.10.0.1 22; t 10.10.0.100 22; t 10.10.0.100 80; t 10.10.0.100 3306
echo "== rafale de 60 connexions"; ( for i in $(seq 60); do nc -z -w1 -s 10.10.0.100 10.10.0.2 80 2>/dev/null & done; wait )
t 10.10.0.100 80; $N list set inet filtre bloques | grep -o "elements.*timeout [0-9a-z]*" | sed "s/$/ }/"
echo "== compteur de refus"; $N list chain inet filtre entree | grep '"refus"'
echo "== retirer une adresse"; $N flush set inet filtre bloques; $N flush set inet filtre compteur; t 10.10.0.100 80
echo "== traduire une ancienne règle"; iptables-translate -A INPUT -p tcp --dport 443 -s 10.10.0.0/24 -j ACCEPT
```
```bash
bash essai.sh 2>/dev/null
```
**Résultat obtenu lors de l'essai**
```text
règles valides et chargées
10.10.0.1 -> 22 : passe
10.10.0.100 -> 22 : bloqué
10.10.0.100 -> 80 : passe
10.10.0.100 -> 3306 : bloqué
== rafale de 60 connexions
10.10.0.100 -> 80 : bloqué
elements = { 10.10.0.100 timeout 1m }
== compteur de refus
		counter packets 2 bytes 120 comment "refus"
== retirer une adresse
10.10.0.100 -> 80 : passe
== traduire une ancienne règle
nft 'add rule ip filter INPUT ip saddr 10.10.0.0/24 tcp dport 443 counter accept'
```
**Questions**
1. Pourquoi le port 3306 est-il bloqué, alors qu'aucune règle ne le cite ?
2. Que se passe-t-il pour l'adresse qui a ouvert 60 connexions ? Pour les autres ?
3. Où ajouter la règle qui protège une machine située derrière ce serveur ?

*Réponses :* 1. `policy drop`. 2. Elle est bloquée une minute, sur tous les ports ; les autres ne sont pas touchées, car le compteur est tenu par adresse. 3. Dans la chaîne `passage` (`forward`).

### Exercice 2 : un routeur à trois zones
Un pare-feu et trois machines simulées : poste (`lan`), serveur (`dmz`), extérieur (`ext`). Le site du serveur est publié sur le port 8080. L'adresse `192.0.2.0/24` est réservée à la documentation : rien ne sort de la machine.

**`zones.nft`**
```text
flush ruleset
define DMZ = 10.20.0.2
table inet pare_feu {
  counter vers_dmz { }
  quota telechargement { over 20 kbytes }
  set clients { type ipv4_addr; flags interval; auto-merge; elements = { 10.10.0.0/25, 10.10.0.128/25 } }
  map publie { type inet_service : ipv4_addr . inet_service; elements = { 8080 : $DMZ . 80 } }

  chain redirige {
    type nat hook prerouting priority dstnat;
    iifname "ext" dnat ip to tcp dport map @publie
  }
  chain transit {
    type filter hook forward priority filter; policy drop;
    iifname "ext" oifname "lan" quota name "telechargement" drop
    ct state vmap { established : accept, related : accept, invalid : drop }
    iifname . oifname vmap { "lan" . "dmz" : jump lan_dmz, "ext" . "dmz" : jump ext_dmz, "lan" . "ext" : accept }
    limit rate 5/minute log prefix "FW-REFUS "
    reject with icmpx admin-prohibited
  }
  chain lan_dmz { ip saddr @clients tcp dport { 22, 80 } counter name "vers_dmz" accept; }
  chain ext_dmz {
    ct status dnat tcp dport 80 ct count over 20 drop
    ct status dnat tcp dport 80 accept
  }
  chain entree {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    iif "lo" accept
    icmpv6 type { nd-neighbor-solicit, nd-neighbor-advert, nd-router-solicit, nd-router-advert, packet-too-big, destination-unreachable, time-exceeded, parameter-problem } accept
    iifname "lan" tcp dport 22 accept
  }
}
```
**`routeur.sh`**
```bash
# un routeur (fw) et trois machines : lan 10.10.0.2, dmz 10.20.0.2, ext 192.0.2.2
ip netns add fw; N="ip netns exec fw"; $N sysctl -qw net.ipv4.ip_forward=1
z() { ip netns add $1; ip link add $1 netns fw type veth peer name eth0 netns $1; ip -n fw addr add $2.1/24 dev $1; ip -n fw link set $1 up
      ip -n $1 addr add $2.2/24 dev eth0; ip -n $1 link set eth0 up; ip -n $1 link set lo up; ip -n $1 route add default via $2.1; }
z lan 10.10.0; z dmz 10.20.0; z ext 192.0.2; head -c 60000 /dev/zero > gros
for s in "dmz 22" "dmz 80" "dmz 3306" "lan 22" "ext 80"; do set -- $s; ip netns exec $1 python3 -m http.server $2 >/dev/null 2>&1 &
  until ip netns exec $1 curl -so /dev/null http://127.0.0.1:$2/; do sleep .2; done; done
t() { ip netns exec $1 curl -s -o /dev/null -m 2 http://$2:$3/ && r=passe || r="refusé"; printf '%s vers %-10s port %-5s %s\n' $1 $2 $3 "$r"; }
essais() { t lan 10.20.0.2 80; t lan 10.20.0.2 3306; t ext 10.20.0.2 80; t ext 192.0.2.1 8080; t ext 10.10.0.2 22; t dmz 10.10.0.2 22; }
echo "== avant le pare-feu"; essais
$N nft -c -f zones.nft && $N nft -f zones.nft && echo "== après"; essais
echo "== compteur"; $N nft list counter inet pare_feu vers_dmz | grep packets
echo "== suivre un paquet refusé"
$N nft 'add chain inet pare_feu trace { type filter hook prerouting priority raw; }; add rule inet pare_feu trace tcp dport 3306 meta nftrace set 1'
$N timeout 3 nft monitor trace > trace.txt & sleep 1; t lan 10.20.0.2 3306; sleep 3
grep -E "transit" trace.txt | sed 's/trace id [0-9a-f]* //' | cut -c1-175 | awk '!v[$0]++'
echo "== quota : fichier de 60 000 octets"; echo "octets reçus : $(ip netns exec lan curl -s -m 3 http://192.0.2.2/gros | wc -c)"; $N nft list quota inet pare_feu telechargement | grep over
$N nft reset quota inet pare_feu telechargement >/dev/null; $N nft list quota inet pare_feu telechargement | grep over
echo "== simplifier"; nft -c -o -f long.nft 2>&1
```
```bash
printf 'table ip t { chain c {\n ip saddr 10.0.0.1 tcp dport 22 accept\n ip saddr 10.0.0.2 tcp dport 443 accept\n }\n}\n' > long.nft
bash routeur.sh
```
**Résultat obtenu lors de l'essai** (la ligne décrivant le paquet est raccourcie)
```text
== avant le pare-feu
lan vers 10.20.0.2  port 80    passe
lan vers 10.20.0.2  port 3306  passe
ext vers 10.20.0.2  port 80    passe
ext vers 192.0.2.1  port 8080  refusé
ext vers 10.10.0.2  port 22    passe
dmz vers 10.10.0.2  port 22    passe
== après
lan vers 10.20.0.2  port 80    passe
lan vers 10.20.0.2  port 3306  refusé
ext vers 10.20.0.2  port 80    refusé
ext vers 192.0.2.1  port 8080  passe
ext vers 10.10.0.2  port 22    refusé
dmz vers 10.10.0.2  port 22    refusé
== compteur
		packets 1 bytes 60
== suivre un paquet refusé
lan vers 10.20.0.2  port 3306  refusé
inet pare_feu transit packet: iif "lan" oif "dmz" … ip saddr 10.10.0.2 ip daddr 10.20.0.2 …
inet pare_feu transit rule iifname . oifname vmap { "lan" . "ext" : accept, "lan" . "dmz" : jump lan_dmz, "ext" . "dmz" : jump ext_dmz } (verdict jump lan_dmz)
inet pare_feu transit rule limit rate 5/minute burst 5 packets log prefix "FW-REFUS " (verdict continue)
inet pare_feu transit rule reject with icmpx admin-prohibited (verdict drop)
== quota : fichier de 60 000 octets
octets reçus : 14480
		over 20 kbytes used 20 kbytes
		over 20 kbytes
== simplifier
Merging:
long.nft:2:2-38:  ip saddr 10.0.0.1 tcp dport 22 accept
long.nft:3:2-39:  ip saddr 10.0.0.2 tcp dport 443 accept
into:
	ip saddr . tcp dport { 10.0.0.1 . 22, 10.0.0.2 . 443 } accept
```
**Questions**
1. Pourquoi `ext vers 10.20.0.2 port 80` est-il refusé, alors que le port 8080 mène au même serveur ?
2. Dans la trace, combien de règles le paquet refusé a-t-il rencontrées dans `transit` après l'aiguillage ?
3. Le compteur indique un seul paquet. La page en a pourtant demandé plusieurs. Pourquoi ?
4. Pourquoi les serveurs de `dmz` et `lan` sont-ils testés **avant** le chargement ?

*Réponses :* 1. `ct status dnat` n'accepte que ce qui est passé par la publication ; l'accès direct est refusé. 2. Deux : le journal, puis `reject`. La sous-chaîne `lan_dmz` n'a rien décidé. 3. Les suivants sont acceptés plus haut par `established`. 4. Pour prouver que le refus vient du pare-feu, et non d'un service arrêté.

## Fiches liées
- [[Pare_feu_principes_et_regles]]
- [[NAT]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Guide_pfSense_et_OPNsense]]
- [[Guide_Docker]]
- [[Guide_Fail2ban]]
- [[Guide_CrowdSec]]
- [[Guide_UFW]]

## Sources
- [S1] *nft - manuel*, Netfilter, version page consultée, 2026-12-26 — https://www.netfilter.org/projects/nftables/manpage.html
- [S2] *iptables(8)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/iptables.8.html
- [S3] *iptables-extensions(8)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/iptables-extensions.8.html
- [S4] *RFC 4890 - Recommendations for Filtering ICMPv6 Messages in Firewalls*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc4890.txt
