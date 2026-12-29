---
id: SAV-13-048
titre: "UFW - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Pare_feu
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "ufw(8)"
    organisme: Debian
    version: "Debian 13 (0.36.2)"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/ufw/ufw.8.en.html
  - titre: "ufw-framework(8)"
    organisme: Debian
    version: "Debian 13 (0.36.2)"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/ufw/ufw-framework.8.en.html
  - titre: "Ubuntu Server - Firewall"
    organisme: Canonical
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://ubuntu.com/server/docs/how-to/security/firewalls/
  - titre: "Packet filtering and firewalls"
    organisme: Docker
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.docker.com/engine/network/packet-filtering-firewalls/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# UFW : guide et aide-mémoire

## L'essentiel en 3 lignes
- UFW (*Uncomplicated Firewall*) règle le pare-feu de Linux avec des phrases simples : `ufw allow 80/tcp`.
- À distance, **autoriser SSH avant** `ufw enable`, sinon l'accès est coupé.
- Un port publié par **Docker passe à côté** d'UFW [S4].

## Fonctionnement
### Sa place
```text
ufw (phrases)  ──écrit──>  règles iptables  ──>  netfilter (noyau)
```
UFW n'est pas un pare-feu de plus : c'est une façon d'écrire les règles du noyau. Voir [[Guide_nftables_et_iptables]] pour ce qui se passe dessous. Installé avec Ubuntu, disponible chez Debian (`apt install ufw`), **inactif** tant qu'on ne l'active pas.

### Les politiques par défaut
| Sens | Valeur d'origine | Concerne |
|---|---|---|
| `incoming` | `deny` | Ce qui arrive **pour cette machine** |
| `outgoing` | `allow` | Ce qui en part |
| `routed` | `deny` | Ce qui la **traverse** (routeur, conteneurs) |

### Quatre décisions
| Mot | Effet | L'autre voit |
|---|---|---|
| `allow` | Accepter | Connexion établie |
| `deny` | Jeter sans répondre | Attente, puis abandon |
| `reject` | Refuser en répondant | Refus immédiat |
| `limit` | Accepter, sauf trop d'essais | Refus à partir de **6 connexions en 30 secondes** depuis une même adresse |

### L'ordre
Les règles sont lues **dans l'ordre**, et **la première qui correspond gagne** [S1]. Une règle ajoutée va à la fin : pour bloquer une adresse déjà autorisée par une règle plus large, il faut l'**insérer** avant.

### Où sont les fichiers [S2]
| Fichier | Contenu |
|---|---|
| `/etc/default/ufw` | Politiques, IPv6 (`IPV6=yes`) |
| `/etc/ufw/ufw.conf` | Actif au démarrage, niveau de journal |
| `/etc/ufw/before.rules`, `before6.rules` | Règles lues **avant** les siennes : boucle locale, connexions établies, ping |
| `/etc/ufw/user.rules`, `user6.rules` | Ses règles ; ne pas les modifier à la main |
| `/etc/ufw/after.rules`, `after6.rules` | Règles lues après |
| `/etc/ufw/applications.d/` | Profils d'applications |
| `/etc/ufw/sysctl.conf` | Réglages du noyau, dont le routage |

## Aide-mémoire
### Mise en route
```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow from 192.0.2.10 to any port 22 proto tcp comment 'SSH, administration'
ufw --dry-run enable      # montre, sans rien faire
ufw enable
ufw status verbose
```

### Commandes [S1]
| Commande | Effet |
|---|---|
| `ufw status numbered` | Règles avec leur numéro |
| `ufw status verbose` | Avec les politiques et le journal |
| `ufw show added` | Règles saisies, **même si UFW est inactif** |
| `ufw show listening` | Ports ouverts et règles qui les concernent |
| `ufw show raw` | Tout le pare-feu, au format iptables |
| `ufw reload` | Relire les fichiers |
| `ufw disable` | Arrêter, garder les règles |
| `ufw reset` | **Tout effacer** et arrêter |
| `ufw delete 3` | Supprimer la règle n° 3 ; **les numéros changent ensuite** |
| `ufw delete allow 80/tcp` | Supprimer en répétant la règle |

### Écrire une règle
| Besoin | Règle |
|---|---|
| Un port | `ufw allow 443/tcp` |
| TCP **et** UDP | `ufw allow 53` |
| Plusieurs ports | `ufw allow proto tcp from any to any port 80,443,8080:8090` |
| Depuis un réseau | `ufw allow from 192.0.2.0/24 to any port 5432 proto tcp` |
| Sur une carte réseau | `ufw allow in on eth1 to any port 9100 proto tcp` |
| Bloquer une adresse **en premier** | `ufw prepend deny from 203.0.113.7` |
| À une place précise | `ufw insert 2 deny from 203.0.113.7` |
| Limiter SSH | `ufw limit 22/tcp` |
| En sortie | `ufw reject out 25/tcp` |
| Traverser la machine | `ufw route allow in on eth0 out on eth1 to 192.0.2.5 port 80 proto tcp` |
| Avec un commentaire | `… comment 'ticket 1234'` |
| Journaliser une règle | `ufw allow log 22/tcp` |

Une règle accepte 15 ports au plus ; un intervalle compte pour deux.

### Profils d'applications
```bash
ufw app list
ufw app info 'Nginx Full'
ufw allow 'Nginx Full'
```
```ini
# /etc/ufw/applications.d/appli
[Appli]
title=Application interne
description=Interface et API
ports=8080,8443/tcp
```

### Journal
| Niveau | Contenu |
|---|---|
| `off` | Rien |
| `low` | Paquets bloqués, avec limite de débit (niveau d'origine) |
| `medium` | + paquets invalides et nouvelles connexions |
| `high`, `full` | Tout ; peut remplir le disque |

Lire : `/var/log/ufw.log` ou `journalctl -k | grep UFW`.
```text
[UFW BLOCK] IN=eth0 SRC=203.0.113.7 DST=192.0.2.20 PROTO=TCP SPT=51544 DPT=3306 SYN
```
`IN` : carte d'entrée ; `SRC` : qui ; `DPT` : port visé ; `SYN` : ouverture de connexion.

## Cas d'usage commentés
### Un serveur web
| Règle | Pourquoi |
|---|---|
| `allow 80/tcp`, `allow 443/tcp` | Le service |
| `allow from <administration> to any port 22 proto tcp` | SSH pour quelques adresses |
| Rien pour la base de données | Elle n'écoute que sur `127.0.0.1` |

Le pare-feu vient **après** : d'abord, fermer les services inutiles (`ss -tulpn`).

### Activer à distance sans se bloquer
1. Autoriser SSH, puis relire avec `ufw show added`.
2. Programmer un retour : `echo "ufw disable" | at now + 5 minutes`.
3. `ufw enable`, puis ouvrir une **deuxième** session SSH, sans fermer la première.
4. Si elle s'ouvre, annuler le retour (`atq`, `atrm`).

### UFW et Docker
Docker détourne les paquets dans la table `nat`, avant les chaînes d'UFW [S4]. `ufw deny 8080` est accepté, affiché… et **sans effet**.

| Solution | Exemple |
|---|---|
| **Publier seulement en local**, derrière un proxy inverse | `-p 127.0.0.1:8080:80` |
| Ne pas publier : réseau Docker interne | Pas de `-p` |
| Filtrer dans la chaîne prévue par Docker | `iptables -I DOCKER-USER …` |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Connexion SSH perdue après `enable` | SSH non autorisé avant | Console ; voir la méthode ci-dessus |
| `deny` sans effet | Une règle `allow` placée avant | `ufw prepend` ou `insert` |
| `Skipping inserting existing rule` | La règle existe déjà plus bas | La supprimer, puis l'insérer |
| Mauvaise règle supprimée | Numéros décalés après une suppression | Refaire `status numbered` à chaque fois |
| Bloqué en IPv4, ouvert en IPv6 | `IPV6=no` dans `/etc/default/ufw` | `IPV6=yes`, puis `ufw reload` |
| Port joignable malgré `deny` | Docker | Voir plus haut |
| Ping toujours accepté | Autorisé dans `before.rules` | Voulu ; à garder en général : [[ARP_et_ICMP]] |
| Règles effacées ou doublées | Deux outils de pare-feu actifs | N'en garder qu'un |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Règle trop large | `allow 3306` ouvre la base à tous | Toujours préciser `from` pour un service interne |
| Conteneurs exposés | Base ou interface sur Internet à son insu | Publier sur `127.0.0.1` ; **vérifier depuis dehors** |
| Sortie libre | Un programme malveillant appelle son serveur | Filtrer la sortie sur les serveurs sensibles |
| IPv6 oublié | Tout ouvert par l'autre protocole | Règles en double (`v6`) dans `status` |
| `limit` seul contre les mots de passe | Une attaque répartie passe | Clés SSH ; [[Guide_Fail2ban]] ou [[Guide_CrowdSec]] |
| Règles oubliées | Accès d'un ancien prestataire | Commentaire daté, revue périodique |
| Compte `root` volé | Pare-feu désactivé | Un filtrage **en dehors** de la machine |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Refus par défaut en entrée | Essentiel | Recommandation | [S1] |
| SSH autorisé avant l'activation à distance | Essentiel | Recommandation | [S1] |
| Services internes ouverts à des adresses précises | Essentiel | Avis | — |
| IPv6 filtré comme IPv4 | Essentiel | Avis | [S1] |
| Ports publiés par Docker limités à `127.0.0.1` ou filtrés à part | Essentiel | Avis | [S4] |
| Contrôle depuis une autre machine (`nmap`) après chaque changement | Essentiel | Avis | — |
| Journal actif et envoyé à un autre serveur | Renforcé | Avis | — |
| Sorties limitées au nécessaire | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, dans **un** conteneur sans réseau. Les deux clients sont des espaces réseau du même conteneur ; les services sont de simples serveurs de test.

**`Dockerfile`**
```dockerfile
FROM debian:13-slim
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends ufw iptables nftables iproute2 python3 curl procps kmod >/dev/null 2>&1
```
**`ufw.sh`** : six situations, puis le cas de Docker reproduit à la main.
```bash
# ufw.sh : cette machine (10.8.0.1) est le serveur ; deux clients, bureau (10.8.0.2) et admin (10.8.0.9)
export LC_ALL=C.UTF-8
ip link add br8 type bridge; ip addr add 10.8.0.1/24 dev br8; ip link set br8 up
for c in bureau:2 admin:9; do n=${c%:*}; ip netns add $n; ip link add v$n type veth peer name e0 netns $n; ip link set v$n master br8 up
  ip -n $n addr add 10.8.0.${c#*:}/24 dev e0; ip -n $n link set e0 up; done
for p in 22 80 3306; do python3 -m http.server $p --bind 0.0.0.0 >/dev/null 2>&1 & done; sleep 2
voir() { for n in bureau admin; do printf "%-7s" $n; for p in 22 80 3306; do
  ip netns exec $n curl -s -o /dev/null -m 1 http://10.8.0.1:$p/; case $? in 0) r=ouvert;; 7) r=refusé;; *) r=muet;; esac; printf " %s:%s" $p $r; done; echo; done; }
echo "== 1. sans pare-feu"; voir
echo "== 2. préparer, puis activer"; ufw default deny incoming; ufw default allow outgoing
ufw allow proto tcp from 10.8.0.9 to any port 22 comment 'SSH, administration'; ufw allow 80/tcp comment 'site web'; ufw reject 3306/tcp
ufw --dry-run enable >/dev/null && ufw --force enable; voir
echo "== 3. état"; ufw status numbered
echo "== 4. l'ordre compte"; ufw deny from 10.8.0.2; voir | head -1; ufw delete deny from 10.8.0.2; ufw insert 1 deny from 10.8.0.2; voir | head -1; ufw delete deny from 10.8.0.2
echo "== 5. limiter les essais"; ufw limit 2222/tcp; python3 -m http.server 2222 >/dev/null 2>&1 & sleep 2
for i in 1 2 3 4 5 6 7 8; do ip netns exec admin curl -s -o /dev/null -m 1 http://10.8.0.1:2222/ && printf "oui " || printf "non "; done; echo
echo "== 6. ce que ufw a écrit"; iptables -S | grep -E 'ufw-user-input' | head -12
echo "== 7. un port publié par Docker, imité"; ip netns add cont; ip link add vc type veth peer name e0 netns cont; ip addr add 172.30.0.1/24 dev vc; ip link set vc up
ip -n cont addr add 172.30.0.2/24 dev e0; ip -n cont link set e0 up; ip -n cont route add default via 172.30.0.1; ip -n cont link set lo up; ip netns exec cont python3 -m http.server 80 --bind 172.30.0.2 >/dev/null 2>&1 & sleep 2
sysctl -qw net.ipv4.ip_forward=1; iptables -t nat -A PREROUTING -p tcp --dport 8080 -j DNAT --to 172.30.0.2:80; iptables -I FORWARD -d 172.30.0.2 -j ACCEPT; iptables -I FORWARD -s 172.30.0.2 -j ACCEPT
ufw deny 8080/tcp; for n in bureau; do ip netns exec $n curl -s -o /dev/null -m 1 -w "8080 depuis $n : %{http_code}\n" http://10.8.0.1:8080/; done
```
```bash
docker build -t werbsavoir-ufw .
docker run --rm --privileged --network none -v "$PWD:/src:ro" werbsavoir-ufw bash /src/ufw.sh
```
`--privileged` donne au conteneur des droits très larges : à réserver à une machine de test.

**Résultat obtenu lors de l'essai** (ufw 0.36.2, Debian 13)
```text
== 1. sans pare-feu
bureau  22:ouvert 80:ouvert 3306:ouvert
admin   22:ouvert 80:ouvert 3306:ouvert
== 2. préparer, puis activer
Default incoming policy changed to 'deny'
(be sure to update your rules accordingly)
Default outgoing policy changed to 'allow'
(be sure to update your rules accordingly)
Rules updated
Rules updated
Rules updated (v6)
Rules updated
Rules updated (v6)
Firewall is active and enabled on system startup
bureau  22:muet 80:ouvert 3306:refusé
admin   22:ouvert 80:ouvert 3306:refusé
== 3. état
Status: active

     To                         Action      From
     --                         ------      ----
[ 1] 22/tcp                     ALLOW IN    10.8.0.9                   # SSH, administration
[ 2] 80/tcp                     ALLOW IN    Anywhere                   # site web
[ 3] 3306/tcp                   REJECT IN   Anywhere                  
[ 4] 80/tcp (v6)                ALLOW IN    Anywhere (v6)              # site web
[ 5] 3306/tcp (v6)              REJECT IN   Anywhere (v6)             

== 4. l'ordre compte
Rule added
bureau  22:muet 80:ouvert 3306:refusé
Rule deleted
Rule inserted
bureau  22:muet 80:muet 3306:muet
Rule deleted
== 5. limiter les essais
Rule added
Rule added (v6)
oui oui oui oui oui non non non 
== 6. ce que ufw a écrit
-N ufw-user-input
-A ufw-before-input -j ufw-user-input
-A ufw-user-input -s 10.8.0.9/32 -p tcp -m tcp --dport 22 -j ACCEPT
-A ufw-user-input -p tcp -m tcp --dport 80 -j ACCEPT
-A ufw-user-input -p tcp -m tcp --dport 3306 -j REJECT --reject-with tcp-reset
-A ufw-user-input -p tcp -m tcp --dport 2222 -m conntrack --ctstate NEW -m recent --set --name DEFAULT --mask 255.255.255.255 --rsource
-A ufw-user-input -p tcp -m tcp --dport 2222 -m conntrack --ctstate NEW -m recent --update --seconds 30 --hitcount 6 --name DEFAULT --mask 255.255.255.255 --rsource -j ufw-user-limit
-A ufw-user-input -p tcp -m tcp --dport 2222 -j ufw-user-limit-accept
== 7. un port publié par Docker, imité
Rule added
Rule added (v6)
8080 depuis bureau : 200
```
**Questions**
1. Différence entre `muet` et `refusé` ? Laquelle renseigne le plus un attaquant ?
2. À l'étape 4, la même règle est sans effet, puis efficace. Pourquoi ?
3. Combien de connexions `limit` a-t-il laissé passer ? Retrouver le réglage à l'étape 6.
4. À l'étape 7, UFW refuse 8080 et le client obtient `200`. Par où passe-t-il ?
5. Comment s'en apercevoir sur un vrai serveur ?

*Réponses :* 1. `deny` jette le paquet, `reject` répond « non » ; un refus confirme qu'une machine existe à cette adresse. 2. Ajoutée à la fin, elle vient après `allow 80/tcp`, qui gagne pour le port 80 ; insérée en premier, elle gagne pour tout. 3. Cinq ; `--seconds 30 --hitcount 6` bloque à partir de la sixième en 30 secondes. 4. L'adresse de destination est changée dans la table `nat` : le paquet traverse la machine (chaîne `FORWARD`) et ne rencontre jamais les règles d'entrée d'UFW. 5. Tester **depuis une autre machine** : `ufw status` affiche ce qu'on a demandé, pas ce qui est joignable.

## Fiches liées
- [[Guide_nftables_et_iptables]]
- [[Guide_pfSense_et_OPNsense]]
- [[Guide_Fail2ban]]
- [[Guide_OpenSSH]]
- [[Guide_Docker]]
- [[Guide_Nmap]]

## Sources
- [S1] *ufw(8)*, Debian, version Debian 13 (0.36.2), 2026-12-27 — https://manpages.debian.org/trixie/ufw/ufw.8.en.html
- [S2] *ufw-framework(8)*, Debian, version Debian 13 (0.36.2), 2026-12-27 — https://manpages.debian.org/trixie/ufw/ufw-framework.8.en.html
- [S3] *Ubuntu Server - Firewall*, Canonical, version documentation en ligne, 2026-12-27 — https://ubuntu.com/server/docs/how-to/security/firewalls/
- [S4] *Packet filtering and firewalls*, Docker, version documentation en ligne, 2026-12-27 — https://docs.docker.com/engine/network/packet-filtering-firewalls/
