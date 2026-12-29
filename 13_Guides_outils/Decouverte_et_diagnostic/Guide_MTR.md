---
id: SAV-13-033
titre: "MTR - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Decouverte_et_diagnostic
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "mtr(8) - manuel"
    organisme: Debian Manpages (paquet mtr-tiny)
    version: "0.95-1.1+b1"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/mtr-tiny/mtr.8.en.html
  - titre: "mtr - README"
    organisme: Projet mtr (GitHub)
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/traviscross/mtr/master/README.md
  - titre: "mtr - SECURITY"
    organisme: Projet mtr (GitHub)
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/traviscross/mtr/master/SECURITY
  - titre: "MTR - site officiel"
    organisme: BitWizard
    version: "page consultée"
    date: 2026-12-27
    url: https://www.bitwizard.nl/mtr/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# MTR : guide et aide-mémoire

## L'essentiel en 3 lignes
- MTR réunit `traceroute` et `ping` : il liste les routeurs du trajet et mesure **en continu** la perte et le délai à chaque saut.
- Commande à connaître : `mtr -n -r -c 100 10.0.4.2` (rapport de 100 mesures, sans résolution de noms).
- Règle de lecture : une perte sur un saut **intermédiaire** ne compte que si elle **continue jusqu'à la destination**.

## Fonctionnement
### Installer et vérifier
```bash
apt install mtr-tiny         # sans interface graphique ; « mtr » ajoute la version GTK
mtr --version
```
Les essais de cette fiche ont été faits avec la version 0.95 de Debian 13 ; le dépôt du projet porte une étiquette v0.97. Sous Windows, l'outil fourni avec le système qui s'en rapproche est `pathping` : [[Guide_commandes_reseau]].

### Le principe : faire expirer les paquets
Chaque paquet IP porte une durée de vie (TTL), diminuée de 1 par chaque routeur. À zéro, le routeur jette le paquet et prévient l'expéditeur par un message ICMP « durée dépassée ».
```text
MTR ──TTL 1──> r1 ✗            r1 répond « durée dépassée »      → saut 1
MTR ──TTL 2──> r1 ──> r2 ✗     r2 répond « durée dépassée »      → saut 2
MTR ──TTL 3──> r1 ──> r2 ──> serveur    le serveur répond        → arrivée
```
MTR recommence sans arrêt et calcule des statistiques pour chaque saut [S1].

**Deux conséquences à garder en tête :**
- Ce qui est mesuré est un **aller-retour**. Un délai au saut 5 peut venir du chemin de **retour**, que MTR ne montre pas.
- Un routeur transmet les paquets et répond aux messages ICMP par **deux mécanismes différents**. Il peut très bien transmettre sans perte et répondre mal.

### Lire un rapport
```text
HOST: e90ee84f6f9f                Loss%   Snt   Last   Avg  Best  Wrst StDev
  1.|-- 10.0.1.1                   0.0%    40    0.0   0.0   0.0   0.2   0.0
  2.|-- 10.0.2.2                   0.0%    40    0.0   0.0   0.0   0.2   0.0
  3.|-- 10.0.3.2                   0.0%    40   30.1  30.2  30.1  30.4   0.1
  4.|-- 10.0.4.2                   0.0%    40   30.1  30.2  30.1  30.4   0.1
```
| Colonne | Sens | À regarder |
|---|---|---|
| `Loss%` | Réponses manquantes | D'abord la **dernière** ligne |
| `Snt` | Paquets envoyés | Au moins 100 pour conclure sur de faibles pertes |
| `Last` | Dernier aller-retour, en ms | — |
| `Avg` | Moyenne | L'écart d'un saut au suivant |
| `Best` | Minimum | Délai incompressible du trajet |
| `Wrst` | Maximum | Un pic isolé est sans gravité |
| `StDev` | Écart type | Élevé : délai instable, gênant pour la voix |

## Aide-mémoire
### Options
| Option | Effet [S1] |
|---|---|
| `-n` | Pas de résolution de noms : plus rapide, plus sûr à lire |
| `-b` | Noms **et** adresses |
| `-r` | Mode rapport : mesure, affiche, s'arrête |
| `-w` | Rapport large : noms non coupés |
| `-c 100` | Nombre de cycles |
| `-i 0.2` | Intervalle en secondes ; 1 par défaut, moins de 1 réservé à root |
| `-G 2` | Attente des dernières réponses ; 5 s par défaut |
| `-4` / `-6` | Forcer IPv4 / IPv6 |
| `-u` | Paquets UDP |
| `-T -P 443` | Demandes de connexion **TCP** vers le port 443 |
| `-S` | SCTP |
| `-s 1472` | Taille du paquet, en-têtes IP et ICMP compris ; sans effet en TCP |
| `-f 3` / `-m 20` | Premier / dernier saut interrogé (30 au plus par défaut) |
| `-U 10` | Nombre de sauts muets acceptés avant l'arrêt (5 par défaut) |
| `-a 10.0.1.2` / `-I eth1` | Adresse source / interface de sortie |
| `-Q 184` | Champ de priorité (TOS) : teste le chemin de la voix |
| `-e` | Étiquettes MPLS annoncées par les routeurs |
| `-z` | Numéro d'opérateur (AS) de chaque saut |
| `-y 2` | Pays de l'AS (0 : AS, 1 : préfixe, 3 : registre, 4 : date d'attribution) |
| `-o "LSD NBAW"` | Choix et ordre des colonnes |
| `-j` / `-C` / `-x` / `-l` | Sortie JSON / CSV (séparateur `;`) / XML / brute |
| `-F hotes.txt` | Lire la liste des destinations dans un fichier |

### Colonnes de `-o`
| Lettre | Donnée | Lettre | Donnée |
|---|---|---|---|
| `L` | Perte en % | `W` | Maximum |
| `D` | Paquets perdus | `V` | Écart type |
| `R` | Paquets reçus | `G` | Moyenne géométrique |
| `S` | Paquets envoyés | `J` | Gigue du moment |
| `N` | Dernier délai | `M` | Gigue moyenne |
| `B` | Minimum | `X` | Gigue maximale |
| `A` | Moyenne | `I` | Gigue entre arrivées |

La **gigue** est la variation du délai d'un paquet à l'autre. Pour la voix : `mtr -n -r -c 200 -o "LS NABWV JMX" 10.0.4.2`.

### Touches en mode interactif
| Touche | Effet | Touche | Effet |
|---|---|---|---|
| `p`, espace | Pause, reprise | `n` | Noms ou adresses |
| `r` | Remise à zéro | `u` | ICMP ou UDP |
| `d` | Autre affichage (historique en bande) | `z` / `y` | AS / informations sur l'adresse |
| `j` | Délai ou gigue | `q` | Quitter |

## Cas d'usage commentés
### Lire sans se tromper
| Ce que montre le rapport | Ce que cela veut dire | Suite |
|---|---|---|
| Perte sur un saut, 0 % **après** | Le routeur limite ses réponses ICMP | Rien à réparer |
| Perte qui commence à un saut et **continue jusqu'au bout** | Vraie perte, sur ce lien ou juste avant | Vérifier ce lien, dans les deux sens |
| `???` à 100 % au milieu, suite normale | Routeur muet | Rien à réparer |
| `???` à partir d'un saut, jusqu'à la fin | Trafic bloqué, ou destination qui ignore l'ICMP | Refaire avec `-T -P 443` |
| Délai qui monte et **reste** haut | Lien long, lent ou saturé | Normal pour une liaison lointaine |
| Délai haut sur un seul saut | Routeur lent à répondre | Rien à réparer |
| Mêmes sauts qui se répètent | Boucle de routage | Corriger les routes |
| Plusieurs adresses sur un même saut | Partage de charge entre plusieurs chemins | Comparer avec `-T`, qui peut suivre un autre chemin |

La documentation le dit elle-même : des routeurs ne répondent jamais ou limitent leurs réponses, et la perte apparente d'un saut intermédiaire ne prouve pas que le trafic transmis est perdu [S2].

**« Le site est lent » : commande à demander à l'utilisateur**
```bash
mtr -n -r -w -c 100 -T -P 443 10.0.4.2 > trajet_$(date +%F_%Hh%M).txt
```
Refaire la mesure **dans l'autre sens**, du serveur vers le client : sans elle, on ignore de quel côté se trouve la perte.

**Pare-feu qui bloque l'ICMP :** en TCP, MTR envoie de vraies demandes de connexion au port du service. Elles passent là où le service passe.

**Problème de MTU :** `-s 1500` fait partir des paquets pleins. Une perte qui n'apparaît qu'avec cette taille désigne un lien à MTU plus petite. À confirmer avec `ping -M do -s 1472`.

**Suivre dans le temps**
```bash
*/15 * * * * supervision mtr -n -j -c 60 10.0.4.2 >> /var/log/mtr/lyon.json
```

**Combien de mesures ?** Avec 10 paquets, un seul perdu affiche déjà 10 %. L'exercice le montre : un lien réglé à 20 % de perte s'affiche à 30 % sur une ligne et 17,5 % sur la suivante, avec 40 mesures.

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Refus d'ouvrir une socket brute | `mtr-packet` n'a pas ses droits | `setcap cap_net_raw+ep` sur `mtr-packet` [S3] |
| Refus de l'intervalle | Moins d'une seconde sans être root | `-i 1` |
| Affichage lent au démarrage | Résolution de noms | `-n` |
| Colonnes `Avg` à 0,0 sur un saut `???` | Aucune réponse : les zéros ne sont pas des mesures | Lire `Loss%` |
| Le trajet TCP diffère du trajet ICMP | Partage de charge ou règle de routage | Mesurer avec le protocole du service |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Cartographie du réseau | Les réponses « durée dépassée » révèlent les adresses des routeurs internes | Les filtrer **en sortie vers Internet**, pas à l'intérieur |
| Blocage de **tout** l'ICMP | Plus de diagnostic ; découverte de MTU cassée, transferts qui se figent | Laisser passer les messages utiles : [[ARP_et_ICMP]] |
| Droits de `mtr-packet` | Une faille y donnerait accès aux sockets brutes : écoute de l'ICMP reçu, paquets forgés [S3] | Capacité `cap_net_raw` seule, pas de setuid root |
| MTR lancé par `sudo` | **Non pris en charge** par les auteurs : élévation de droits possible [S3] | Groupe autorisé sur `mtr-packet` |
| Mesure trop agressive | Trafic inutile : la documentation avertit que MTR peut lui-même dégrader le réseau [S1] | Intervalle d'une seconde, durée limitée |
| `-z` et `-y` | Questions posées à un service extérieur sur les adresses du trajet | Ne pas les utiliser sur un réseau confidentiel |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Donner seulement `cap_net_raw` à `mtr-packet` | Essentiel | Recommandation | [S3] |
| Ne pas autoriser `mtr` par `sudo` | Essentiel | Recommandation | [S3] |
| Réserver l'outil à un groupe (`chgrp`, `chmod o-x` sur `mtr-packet`) | Renforcé | Recommandation | [S3] |
| Conclure sur la dernière ligne, avec au moins 100 mesures, dans les deux sens | Essentiel | Avis | [S2] |
| Filtrer les réponses « durée dépassée » sortant vers Internet | Renforcé | Avis | — |
| Accord avant de mesurer un réseau tiers | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root). Les trois routeurs sont simulés par des espaces réseau du noyau : rien ne sort de la machine.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y mtr-tiny iproute2 nftables ncat
```
**`reseau.sh`** : un client, trois routeurs, un serveur. Il sert aussi à [[Guide_iperf3]].
```bash
# client 10.0.1.2 -- r1 -- r2 -- r3 -- serveur 10.0.4.2 ; aucun lien avec le vrai réseau
for n in client r1 r2 r3 serveur; do ip netns add $n; ip -n $n link set lo up; done
lien() { ip -n $1 link add $2 type veth peer name $4 netns $3; ip -n $1 addr add $5/24 dev $2; ip -n $3 addr add $6/24 dev $4; ip -n $1 link set $2 up; ip -n $3 link set $4 up; }
lien client c0 r1 g1 10.0.1.2 10.0.1.1
lien r1 d1 r2 g2 10.0.2.1 10.0.2.2
lien r2 d2 r3 g3 10.0.3.1 10.0.3.2
lien r3 d3 serveur s0 10.0.4.1 10.0.4.2
for n in r1 r2 r3; do ip netns exec $n sysctl -qw net.ipv4.ip_forward=1 net.ipv4.icmp_ratelimit=0 net.ipv4.icmp_msgs_per_sec=100000 net.ipv4.icmp_msgs_burst=100000 2>/dev/null; done
ip -n client route add default via 10.0.1.1
ip -n r1 route add 10.0.3.0/24 via 10.0.2.2; ip -n r1 route add 10.0.4.0/24 via 10.0.2.2
ip -n r2 route add 10.0.1.0/24 via 10.0.2.1; ip -n r2 route add 10.0.4.0/24 via 10.0.3.2
ip -n r3 route add 10.0.1.0/24 via 10.0.3.1; ip -n r3 route add 10.0.2.0/24 via 10.0.3.1
ip -n serveur route add default via 10.0.4.1
```
**`mtr.sh`** : une seule panne à la fois, toutes posées sur `r2`.
```bash
. ./reseau.sh
M="ip netns exec client mtr -n -r -c 40 -i 0.1 -G 1"
echo "== 1. réseau sain";                      $M 10.0.4.2
ip netns exec r2 tc qdisc add dev d2 root netem delay 30ms
echo "== 2. r2 ajoute 30 ms vers r3";          $M 10.0.4.2
ip netns exec r2 tc qdisc replace dev d2 root netem loss 20% delay 30ms
echo "== 3. r2 perd 20 % vers r3";             $M 10.0.4.2
ip netns exec r2 tc qdisc del dev d2 root
ip netns exec r2 nft add table inet f; ip netns exec r2 nft 'add chain inet f s { type filter hook output priority 0; }'
ip netns exec r2 nft add rule inet f s icmp type time-exceeded limit rate over 3/second drop
echo "== 4. r2 limite ses réponses ICMP";      $M 10.0.4.2
ip netns exec r2 nft flush chain inet f s; ip netns exec r2 nft add rule inet f s icmp type time-exceeded drop
echo "== 5. r2 ne répond jamais";              $M 10.0.4.2
ip netns exec serveur nft add table inet f; ip netns exec serveur nft 'add chain inet f e { type filter hook input priority 0; }'
ip netns exec serveur nft add rule inet f e icmp type echo-request drop
ip netns exec serveur ncat -lk 443 --recv-only >/dev/null 2>&1 & sleep .5
echo "== 6. le serveur jette le ping : ICMP";  $M 10.0.4.2
echo "== 7. même serveur, en TCP 443";         $M -T -P 443 10.0.4.2
echo "== 8. JSON"; ip netns exec client mtr -n -j -c 5 -i 0.1 -G 1 10.0.4.2 | head -40
kill %1
```
```bash
bash mtr.sh
# pour tout effacer : for n in client r1 r2 r3 serveur; do ip netns del $n; done
```
**Résultat obtenu lors de l'essai** (lignes `Start` et `HOST` retirées ; les pertes varient)
```text
== 1. réseau sain
  1.|-- 10.0.1.1                   0.0%    40    0.0   0.1   0.0   1.7   0.3
  2.|-- 10.0.2.2                   0.0%    40    0.0   0.0   0.0   0.2   0.0
  3.|-- 10.0.3.2                   0.0%    40    0.0   0.1   0.0   3.0   0.5
  4.|-- 10.0.4.2                   0.0%    40    0.0   0.0   0.0   0.2   0.0
== 2. r2 ajoute 30 ms vers r3
  1.|-- 10.0.1.1                   0.0%    40    0.0   0.0   0.0   0.2   0.0
  2.|-- 10.0.2.2                   0.0%    40    0.0   0.0   0.0   0.2   0.0
  3.|-- 10.0.3.2                   0.0%    40   30.1  30.2  30.1  30.4   0.1
  4.|-- 10.0.4.2                   0.0%    40   30.1  30.2  30.1  30.4   0.1
== 3. r2 perd 20 % vers r3
  1.|-- 10.0.1.1                   0.0%    40    0.0   0.0   0.0   0.1   0.0
  2.|-- 10.0.2.2                   0.0%    40    0.0   0.0   0.0   0.1   0.0
  3.|-- 10.0.3.2                  30.0%    40   30.1  30.1  30.1  30.2   0.0
  4.|-- 10.0.4.2                  17.5%    40   30.1  30.1  30.1  30.3   0.1
== 4. r2 limite ses réponses ICMP
  1.|-- 10.0.1.1                   0.0%    40    0.1   0.0   0.0   0.1   0.0
  2.|-- 10.0.2.2                  60.0%    40    0.1   0.1   0.0   0.1   0.0
  3.|-- 10.0.3.2                   0.0%    40    0.0   0.1   0.0   0.1   0.0
  4.|-- 10.0.4.2                   0.0%    40    0.1   0.1   0.0   0.3   0.1
== 5. r2 ne répond jamais
  1.|-- 10.0.1.1                   0.0%    40    0.0   0.1   0.0   0.1   0.0
  2.|-- ???                       100.0    40    0.0   0.0   0.0   0.0   0.0
  3.|-- 10.0.3.2                   0.0%    40    0.0   0.1   0.0   0.2   0.0
  4.|-- 10.0.4.2                   0.0%    40    0.0   0.1   0.0   0.2   0.0
== 6. le serveur jette le ping : ICMP
  1.|-- 10.0.1.1                   0.0%    40    0.0   0.0   0.0   0.1   0.0
  2.|-- ???                       100.0    40    0.0   0.0   0.0   0.0   0.0
  3.|-- 10.0.3.2                   0.0%    40    0.0   0.1   0.0   0.2   0.0
  4.|-- ???                       100.0    40    0.0   0.0   0.0   0.0   0.0
== 7. même serveur, en TCP 443
  1.|-- 10.0.1.1                   0.0%    40    0.1   0.1   0.1   0.1   0.0
  2.|-- ???                       100.0    40    0.0   0.0   0.0   0.0   0.0
  3.|-- 10.0.3.2                   0.0%    40    0.4   0.1   0.1   0.4   0.1
  4.|-- 10.0.4.2                   0.0%    40    0.2   0.2   0.1   0.9   0.1
```
**Questions**
1. Cas 2 : sur quel lien se trouvent les 30 ms ?
2. Cas 3 et 4 : dans lequel l'utilisateur souffre-t-il ? Quel indice le dit ?
3. Cas 3 : pourquoi 30 % puis 17,5 %, alors que la perte réglée est de 20 % ?
4. Cas 6 : le serveur est-il en panne ?

*Réponses :* 1. Entre `r2` (saut 2) et `r3` (saut 3) : le délai apparaît au saut 3 et reste. 2. Le cas 3 : la perte continue jusqu'à la destination. Dans le cas 4, 60 % sur `r2` mais 0 % à l'arrivée. 3. Le hasard sur 40 mesures : il en faut davantage. 4. Non : il jette le ping, mais répond en TCP 443 (cas 7).

## Fiches liées
- [[Guide_commandes_reseau]]
- [[Guide_iperf3]]
- [[ARP_et_ICMP]]
- [[Pare_feu_principes_et_regles]]
- [[Guide_tcpdump]]

## Sources
- [S1] *mtr(8) - manuel*, Debian Manpages (paquet mtr-tiny), version 0.95-1.1+b1, 2026-12-27 — https://manpages.debian.org/trixie/mtr-tiny/mtr.8.en.html
- [S2] *mtr - README*, Projet mtr (GitHub), version branche master, 2026-12-27 — https://raw.githubusercontent.com/traviscross/mtr/master/README.md
- [S3] *mtr - SECURITY*, Projet mtr (GitHub), version branche master, 2026-12-27 — https://raw.githubusercontent.com/traviscross/mtr/master/SECURITY
- [S4] *MTR - site officiel*, BitWizard, version page consultée, 2026-12-27 — https://www.bitwizard.nl/mtr/
