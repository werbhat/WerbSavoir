---
id: SAV-13-030
titre: "iperf3 - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "iperf3 - Invoking iperf3 (page de manuel)"
    organisme: ESnet
    version: "novembre 2025"
    date: 2026-12-27
    url: https://software.es.net/iperf/invoking.html
  - titre: "iperf3 - FAQ"
    organisme: ESnet
    version: "page consultée"
    date: 2026-12-27
    url: https://software.es.net/iperf/faq.html
  - titre: "iperf3 - iperf3 Project News"
    organisme: ESnet
    version: "page consultée"
    date: 2026-12-27
    url: https://software.es.net/iperf/news.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# iperf3 : guide et aide-mémoire

## L'essentiel en 3 lignes
- iperf3 mesure le **débit réel** entre deux machines : l'une écoute (`-s`), l'autre envoie (`-c`).
- Commandes à connaître : `iperf3 -s` d'un côté, `iperf3 -c 10.0.4.2 -t 30 -O 3` de l'autre, puis la même avec `-R` pour le retour.
- Il teste le **réseau**, pas le disque ni l'application ; un serveur iperf3 laissé ouvert permet à n'importe qui de saturer le lien.

## Fonctionnement
### Installer et vérifier
```bash
apt install iperf3
iperf3 -v
```
La version 3.22.2 est sortie le 18/12/2026 [S3] ; les essais de cette fiche ont été faits en 3.18 (Debian 13). **Windows :** iperf3 n'y est pas pris en charge officiellement ; ESnet conseille iperf2 [S2]. iperf2 et iperf3 ne se parlent pas : même outil des deux côtés.

### Deux connexions, pas une
```text
client ──TCP 5201──> serveur    connexion de contrôle : réglages, début, fin, résultats
client ──TCP, UDP ou SCTP 5201──> serveur    données de mesure
```
- Même pour un essai **UDP**, la connexion de contrôle reste en TCP : ouvrir **les deux** au pare-feu [S1].
- Un serveur ne traite **qu'un essai à la fois**. Pour en mener plusieurs : un serveur par port (`-p 5202`).
- Par défaut, le client **envoie** : on mesure son débit montant. Avec `-R`, le serveur envoie [S1].

### Lire le résultat TCP
```text
[ ID] Interval           Transfer     Bitrate         Retr
[  5]   0.00-4.00   sec  24.6 MBytes  51.6 Mbits/sec   28            sender
[  5]   0.00-4.05   sec  23.0 MBytes  47.7 Mbits/sec                  receiver
```
| Élément | Sens |
|---|---|
| `sender` | Ce que l'émetteur a **remis à son système** : surestimé, une partie attend encore |
| `receiver` | Ce qui est **arrivé** : la valeur à retenir |
| `Retr` | Segments réémis : perte ou saturation |
| `Cwnd` | Fenêtre de congestion : quantité de données envoyées sans attendre d'accusé |

**Unités :** `MBytes` compte en puissances de 1 024, `Mbits/sec` en puissances de 1 000.

### Lire le résultat UDP
| Élément | Sens |
|---|---|
| `Jitter` | Variation du délai : importante pour la voix et la vidéo |
| `Lost/Total Datagrams` | Perte vue par le **récepteur** |

UDP n'adapte pas son débit : il envoie ce qu'on lui demande. **Par défaut, 1 Mbit/s seulement** [S1] : toujours préciser `-b`.

## Aide-mémoire
### Options du client
| Option | Effet [S1] |
|---|---|
| `-c 10.0.4.2`, `-p 5202` | Serveur, port (5201 par défaut) |
| `-t 30` | Durée ; 10 s par défaut |
| `-n 1G` / `-k 1000` | Quantité / nombre de blocs, à la place de la durée |
| `-O 3` | Ignorer les 3 premières secondes (démarrage lent de TCP) |
| `-i 1` | Intervalle d'affichage |
| `-R` | Sens inverse : le serveur envoie |
| `--bidir` | Les deux sens en même temps |
| `-P 4` | 4 flux en parallèle ; un fil d'exécution par flux depuis la 3.16 |
| `-u -b 50M` | UDP à 50 Mbit/s ; avec `-P`, la limite vaut **par flux** |
| `-b 100M` | En TCP : plafonner, pour ne pas saturer un lien de production |
| `-w 1M` | Taille des tampons, donc de la fenêtre TCP |
| `-M 1360` | Taille maximale de segment : tester un tunnel |
| `-l 200` | Taille des blocs ; en UDP, taille du datagramme |
| `-C bbr` | Algorithme de congestion (Linux et FreeBSD) |
| `-S 0xb8`, `--dscp ef` | Marquage de priorité : vérifier la qualité de service |
| `--dont-fragment` | UDP sur IPv4 : interdire la fragmentation |
| `-B 10.0.1.2`, `--bind-dev eth1` | Adresse ou interface de départ |
| `-4` / `-6` | Forcer IPv4 / IPv6 |
| `-Z` | Envoi sans copie : moins de processeur |
| `-F fichier` | Lire ou écrire un fichier : met en cause le disque |
| `--get-server-output` | Rapatrier aussi l'affichage du serveur |
| `-J`, `--json-stream` | JSON à la fin / au fil de l'eau |
| `--connect-timeout 3000` | Abandonner vite si le serveur est absent (ms) |

### Options du serveur
| Option | Effet [S1] |
|---|---|
| `-s` | Écouter |
| `-1` | **Un seul essai**, puis arrêt : le réglage le plus sûr |
| `-D`, `-I pid` | En arrière-plan, avec fichier de numéro de processus |
| `-B 10.0.4.2` | N'écouter que sur cette adresse |
| `--idle-timeout 300` | Redémarrer (ou, avec `-1`, s'arrêter) après 300 s sans activité |
| `--server-bitrate-limit 100M` | Couper un essai dont le débit moyen dépasse la limite |
| `--server-max-duration 30` | Refuser les essais trop longs ; **absent de la 3.18** essayée |
| `--rsa-private-key-path`, `--authorized-users-path` | Exiger un compte |

## Cas d'usage commentés
**Méthode de mesure en cinq essais**
```bash
iperf3 -c 10.0.4.2 -t 30 -O 3              # 1. aller
iperf3 -c 10.0.4.2 -t 30 -O 3 -R           # 2. retour
iperf3 -c 10.0.4.2 -t 30 -O 3 -P 4         # 3. plusieurs flux
iperf3 -c 10.0.4.2 -u -b 50M -t 30         # 4. perte et gigue à un débit choisi
iperf3 -c 10.0.4.2 -t 30 -O 3 --bidir      # 5. les deux sens ensemble
```
| Constat | Cause probable | Suite |
|---|---|---|
| 1 flux lent, 4 flux rapides | Fenêtre TCP trop petite pour le délai, ou limite par flux | Calculer la fenêtre (ci-dessous) |
| 1 flux et 4 flux au même plafond | Lien saturé ou limité en débit | Comparer au débit souscrit |
| Aller et retour très différents | Lien asymétrique, duplex mal négocié, limite dans un sens | `ethtool eth0`, configuration du commutateur |
| `Retr` élevé, débit faible | Perte sur le trajet | [[Guide_MTR]] dans les deux sens |
| Environ 94 Mbit/s sur du gigabit | Un port négocié à 100 Mbit/s | Câble, prise, port |
| Débit proche de zéro après la première seconde | Gros paquets perdus : MTU ou délégation à la carte (TSO) [S2] | Essayer `-l 512`, `-M 1360`, puis `-R` |
| iperf3 rapide, copie de fichiers lente | Le réseau est bon : disque, protocole, antivirus | `-F` pour tester le disque |

**Calculer la fenêtre nécessaire :** débit × délai aller-retour. Pour 50 Mbit/s et 40 ms : 50 000 000 × 0,040 ÷ 8 = **250 000 octets**. Avec une fenêtre plus petite, l'émetteur attend les accusés de réception et le lien reste en partie vide.

| Débit | 1 ms | 10 ms | 40 ms | 100 ms |
|---|---|---|---|---|
| 100 Mbit/s | 12,5 Ko | 125 Ko | 500 Ko | 1,25 Mo |
| 1 Gbit/s | 125 Ko | 1,25 Mo | 5 Mo | 12,5 Mo |
| 10 Gbit/s | 1,25 Mo | 12,5 Mo | 50 Mo | 125 Mo |

Linux règle la fenêtre tout seul : ne mettre `-w` que pour une expérience. Il réserve environ le double de la valeur demandée [S1].

**Simuler la voix :** de petits datagrammes, à faible débit, avec priorité.
```bash
iperf3 -c 10.0.4.2 -u -b 80K -l 160 -t 60 --dscp ef
```
**Exploiter le JSON**
```bash
iperf3 -c 10.0.4.2 -J | jq '.end.sum_received.bits_per_second / 1e6'
```

### Protéger un serveur par un compte
```bash
openssl genrsa -out prive.pem 2048 && openssl rsa -in prive.pem -pubout -out public.pem
printf 'labo,%s\n' "$(printf '{labo}motdepasse-lab' | sha256sum | cut -d' ' -f1)" > comptes.csv
iperf3 -s --rsa-private-key-path prive.pem --authorized-users-path comptes.csv
IPERF3_PASSWORD=motdepasse-lab iperf3 -c 10.0.4.2 --username labo --rsa-public-key-path public.pem
```
- Le fichier contient `compte,SHA-256 de {compte}motdepasse` [S1]. C'est une empreinte **rapide et sans sel aléatoire** : choisir un mot de passe long, propre à cet usage.
- Client et serveur doivent être à la même heure : l'écart toléré se règle par `--time-skew-threshold`.
- Avant la **3.17**, le chiffrement du mot de passe (PKCS#1) pouvait révéler la clé privée du serveur. La 3.17 est passée à OAEP, **incompatible** avec les anciennes versions ; `--use-pkcs1-padding` rétablit l'ancien mode, à éviter [S1].
- Seule l'**authentification** est protégée : les données de mesure circulent en clair, ce qui est sans gravité, elles sont aléatoires.

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `Connection refused` | Serveur absent ou autre port | `ss -ltn` sur le serveur |
| `the server is busy` | Un essai est déjà en cours | Attendre, ou autre port |
| `unable to receive control message … Connection reset by peer` | Essai lancé juste après le précédent | Attendre une seconde |
| `test authorization failed` | Compte, mot de passe, heure ou version | Vérifier les quatre |
| `control socket has closed unexpectedly` | Serveur arrêté ou limite de débit dépassée | Voir l'affichage du serveur |
| Forte perte UDP inattendue | Tampon trop petit | `-w 2M` [S2] |
| UDP bloqué sous 100 Kbit/s | Datagrammes trop gros | `-l 100` [S2] |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Serveur ouvert en permanence | N'importe qui sature le lien, à répétition | `-1`, pare-feu, arrêt après l'essai |
| Essai en pleine journée | Téléphonie et applications coupées | `-b`, heures creuses, accord préalable |
| Essai sur un réseau industriel | Automates et supervision perturbés | **À proscrire en production** : [[Panorama_des_actifs_industriels]] |
| Version antérieure à 3.17 avec authentification | Clé privée exposée [S1] | Mettre à jour les deux côtés |
| Mot de passe dans la commande | Lisible dans l'historique | Saisie à la demande, ou variable d'environnement posée par un script protégé |
| Outil détourné | Mesure de la capacité de sortie avant un vol de données | Alerter sur le port 5201 vers l'extérieur |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Serveur à usage unique (`-1`), arrêté après l'essai | Essentiel | Avis | [S1] |
| Port 5201 ouvert seulement entre les deux machines, le temps de l'essai | Essentiel | Avis | — |
| Accord du responsable du réseau et débit plafonné en production | Essentiel | Avis | — |
| Compte et limite de débit sur un serveur permanent | Renforcé | Avis | [S1] |
| Version 3.17 au moins si l'authentification sert | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root). Le réseau est simulé : rien ne sort de la machine.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y iperf3 iproute2 openssl python3 procps
```
Reprendre `reseau.sh` dans [[Guide_MTR]], puis créer **`iperf.sh`** :
```bash
. ./reseau.sh
S="ip netns exec serveur"; C="ip netns exec client"
$S iperf3 -s -D; sleep .5
f() { grep -E 'sender|receiver|Lost|error'; sleep 1; }
echo "== 1. sans limite";              $C iperf3 -c 10.0.4.2 -t 4 | f
ip netns exec r2 tc qdisc add dev d2 root tbf rate 50mbit burst 64kb latency 50ms
echo "== 2. aller limité à 50 Mbit/s"; $C iperf3 -c 10.0.4.2 -t 4 | f
echo "== 3. retour (-R)";              $C iperf3 -c 10.0.4.2 -t 4 -R | f
echo "== 4. UDP à 30 Mbit/s";          $C iperf3 -c 10.0.4.2 -u -b 30M -t 4 | f
echo "== 5. UDP à 80 Mbit/s";          $C iperf3 -c 10.0.4.2 -u -b 80M -t 4 | f
ip netns exec r2 tc qdisc replace dev d2 root netem delay 40ms rate 50mbit
echo "== 6. 50 Mbit/s, 40 ms, fenêtre 32K"; $C iperf3 -c 10.0.4.2 -t 5 -w 32K | f
echo "== 7. même lien, fenêtre automatique"; $C iperf3 -c 10.0.4.2 -t 5 -O 1 | f
echo "== 8. même lien, fenêtre 32K, 4 flux"; $C iperf3 -c 10.0.4.2 -t 5 -w 32K -P 4 | f | tail -2
ip netns exec r2 tc qdisc replace dev d2 root netem delay 40ms loss 1%
echo "== 9. 1 % de perte, 40 ms";      $C iperf3 -c 10.0.4.2 -t 5 | f
echo "== 10. JSON"; $C iperf3 -c 10.0.4.2 -t 1 -J | python3 -c "import json,sys;e=json.load(sys.stdin)['end'];print(round(e['sum_received']['bits_per_second']/1e6),'Mbit/s,',e['sum_sent']['retransmits'],'réémissions, RTT moyen',e['streams'][0]['sender']['mean_rtt'],'µs')"
pkill iperf3; sleep 1
echo "== 11. serveur protégé"
openssl genrsa -out prive.pem 2048 2>/dev/null; openssl rsa -in prive.pem -pubout -out public.pem 2>/dev/null
printf 'labo,%s\n' "$(printf '{labo}motdepasse-lab' | sha256sum | cut -d' ' -f1)" > comptes.csv
$S iperf3 -s -D --rsa-private-key-path prive.pem --authorized-users-path comptes.csv --server-bitrate-limit 20M; sleep .5
echo "-- sans compte";     $C iperf3 -c 10.0.4.2 -t 1 2>&1 | tail -1; sleep 1
echo "-- mauvais mot de passe"; IPERF3_PASSWORD=faux $C iperf3 -c 10.0.4.2 -t 1 --username labo --rsa-public-key-path public.pem 2>&1 | tail -1; sleep 1
export IPERF3_PASSWORD=motdepasse-lab; A="--username labo --rsa-public-key-path public.pem"
echo "-- bon compte";      $C iperf3 -c 10.0.4.2 -t 1 -b 10M $A 2>&1 | f
echo "-- trop rapide";     $C iperf3 -c 10.0.4.2 -t 8 -b 100M $A 2>&1 | tail -1; sleep 1
```
```bash
bash iperf.sh
```
**Résultat obtenu lors de l'essai** (les débits varient)
```text
== 1. sans limite
[  5]   0.00-4.00   sec  21.9 GBytes  47.0 Gbits/sec    0            sender
[  5]   0.00-4.00   sec  21.9 GBytes  47.0 Gbits/sec                  receiver
== 2. aller limité à 50 Mbit/s
[  5]   0.00-4.00   sec  24.6 MBytes  51.6 Mbits/sec   28            sender
[  5]   0.00-4.05   sec  23.0 MBytes  47.7 Mbits/sec                  receiver
== 3. retour (-R)
[  5]   0.00-4.00   sec  22.9 GBytes  49.2 Gbits/sec  315            sender
[  5]   0.00-4.00   sec  22.9 GBytes  49.2 Gbits/sec                  receiver
== 4. UDP à 30 Mbit/s
[ ID] Interval           Transfer     Bitrate         Jitter    Lost/Total Datagrams
[  5]   0.00-4.00   sec  14.3 MBytes  30.0 Mbits/sec  0.000 ms  0/10362 (0%)  sender
[  5]   0.00-4.00   sec  14.3 MBytes  30.0 Mbits/sec  0.020 ms  0/10362 (0%)  receiver
== 5. UDP à 80 Mbit/s
[ ID] Interval           Transfer     Bitrate         Jitter    Lost/Total Datagrams
[  5]   0.00-4.00   sec  38.2 MBytes  80.0 Mbits/sec  0.000 ms  0/27632 (0%)  sender
[  5]   0.00-4.06   sec  23.6 MBytes  48.7 Mbits/sec  0.065 ms  10553/27632 (38%)  receiver
== 6. 50 Mbit/s, 40 ms, fenêtre 32K
[  5]   0.00-5.00   sec  4.38 MBytes  7.34 Mbits/sec    0            sender
[  5]   0.00-5.04   sec  4.38 MBytes  7.28 Mbits/sec                  receiver
== 7. même lien, fenêtre automatique
[  5]   0.00-5.00   sec  29.5 MBytes  49.5 Mbits/sec    0            sender
[  5]   0.00-5.34   sec  30.5 MBytes  47.9 Mbits/sec                  receiver
== 8. même lien, fenêtre 32K, 4 flux
[SUM]   0.00-5.00   sec  17.2 MBytes  28.9 Mbits/sec    0             sender
[SUM]   0.00-5.04   sec  17.2 MBytes  28.7 Mbits/sec                  receiver
== 9. 1 % de perte, 40 ms
[  5]   0.00-5.00   sec  3.62 MBytes  6.08 Mbits/sec   24            sender
[  5]   0.00-5.04   sec  3.00 MBytes  4.99 Mbits/sec                  receiver
== 10. JSON
9 Mbit/s, 9 réémissions, RTT moyen 40920 µs
== 11. serveur protégé
-- sans compte
iperf3: error - test authorization failed
-- mauvais mot de passe
iperf3: error - test authorization failed
-- bon compte
[  5]   0.00-1.00   sec  1.25 MBytes  10.5 Mbits/sec    0            sender
[  5]   0.00-1.04   sec  1.25 MBytes  10.1 Mbits/sec                  receiver
-- trop rapide
iperf3: error - control socket has closed unexpectedly
```
**Questions**
1. Essais 2 et 3 : qu'aurait-on conclu en ne mesurant qu'avec `-R` ?
2. Essai 5 : l'émetteur affiche 80 Mbit/s et 0 % de perte. Qui croire ?
3. Essais 6, 7 et 8 : le lien est le même. Pourquoi 7, puis 48, puis 29 Mbit/s ?
4. Essai 9 : aucune limite de débit n'est posée. Pourquoi seulement 5 Mbit/s ?

*Réponses :* 1. Que le lien est parfait : la limite n'existe que dans le sens aller. 2. Le récepteur : 48,7 Mbit/s reçus, 38 % perdus. 3. Il faut 250 Ko en transit. La fenêtre de 32K bride l'essai 6 ; Linux l'agrandit dans l'essai 7 ; quatre petites fenêtres s'additionnent dans l'essai 8. 4. TCP prend la perte pour de la congestion et ralentit : 1 % de perte à 40 ms suffit à effondrer le débit.

## Fiches liées
- [[Guide_MTR]]
- [[Guide_commandes_reseau]]
- [[Guide_Wireshark]]
- [[Modele_OSI_et_TCP_IP]]

## Sources
- [S1] *iperf3 - Invoking iperf3 (page de manuel)*, ESnet, version novembre 2025, 2026-12-27 — https://software.es.net/iperf/invoking.html
- [S2] *iperf3 - FAQ*, ESnet, version page consultée, 2026-12-27 — https://software.es.net/iperf/faq.html
- [S3] *iperf3 - iperf3 Project News*, ESnet, version page consultée, 2026-12-27 — https://software.es.net/iperf/news.html
