---
id: SAV-11-007
titre: BGP
domaine: 11_Protocoles_IT
sous_domaine: Reseau_et_routage/BGP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 4271 - A Border Gateway Protocol 4 (BGP-4)"
    organisme: IETF
    version: "RFC 4271"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4271.txt
  - titre: "RFC 7454 - BGP Operations and Security"
    organisme: IETF
    version: "BCP 194"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7454.txt
  - titre: "RFC 6811 - BGP Prefix Origin Validation"
    organisme: IETF
    version: "RFC 6811"
    date: 2013-01
    url: https://www.rfc-editor.org/rfc/rfc6811.txt
  - titre: "RFC 8212 - Default EBGP Route Propagation Behavior without Policies"
    organisme: IETF
    version: "RFC 8212"
    date: 2017-07
    url: https://www.rfc-editor.org/rfc/rfc8212.txt
  - titre: "RFC 5082 - The Generalized TTL Security Mechanism (GTSM)"
    organisme: IETF
    version: "RFC 5082"
    date: 2007-10
    url: https://www.rfc-editor.org/rfc/rfc5082.txt
  - titre: "RFC 5925 - The TCP Authentication Option"
    organisme: IETF
    version: "RFC 5925"
    date: 2010-06
    url: https://www.rfc-editor.org/rfc/rfc5925.txt
  - titre: "RFC 8205 - BGPsec Protocol Specification"
    organisme: IETF
    version: "RFC 8205"
    date: 2017-09
    url: https://www.rfc-editor.org/rfc/rfc8205.txt
  - titre: "RFC 9234 - Route Leak Prevention and Detection Using Roles"
    organisme: IETF
    version: "RFC 9234"
    date: 2022-05
    url: https://www.rfc-editor.org/rfc/rfc9234.txt
  - titre: "BGP - documentation FRRouting"
    organisme: FRRouting
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.frrouting.org/en/latest/bgp.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# BGP

## L'essentiel en 3 lignes
- BGP relie les **réseaux entre eux** : opérateurs, hébergeurs, grandes entreprises. C'est la colle d'Internet.
- Chacun croit ce que son voisin annonce : sans filtre, un voisin peut **attirer votre propre trafic**. L'exercice le montre.
- Trois protections : **filtrer** les préfixes, **signer** les siens (RPKI), **protéger la session**.

## Fonctionnement
### Les mots
| Mot | Sens |
|---|---|
| **AS** | Réseau sous une même direction, avec un numéro |
| **Préfixe** | Bloc d'adresses, ex. 198.51.100.0/24 |
| **eBGP** / **iBGP** | Entre deux AS / dans un même AS |
| **Transit** | Un opérateur vous relie à tout Internet |
| **Peering** | Échange direct entre deux réseaux |
| **AS_PATH** | Liste des AS traversés |

Session TCP, port **179** [S1].

### Les quatre messages
| Message [S1] | Rôle |
|---|---|
| OPEN | Se présenter, proposer les délais |
| UPDATE | Annoncer ou **retirer** des préfixes |
| KEEPALIVE | « Je suis là » |
| NOTIFICATION | Erreur, puis fermeture |

### Quelle route gagne ?
1. **Le préfixe le plus précis**, toujours : un /25 l'emporte sur un /24. C'est une règle du routage IP, avant même BGP.
2. À préfixe égal, dans l'ordre : `local-preference` la plus **haute**, AS_PATH le plus **court**, origine, MED le plus bas, eBGP avant iBGP…

| Vouloir | Agir sur |
|---|---|
| Choisir ma **sortie** | `local-preference` |
| Influencer mon **entrée** | Allonger l'AS_PATH, communautés de l'opérateur |

### États de la session
| État | Piste si elle y reste |
|---|---|
| `Idle` | Pas de route vers le voisin, voisin désactivé |
| `Active` / `Connect` | Port 179 filtré, mot de passe différent |
| `OpenSent` / `OpenConfirm` | Numéro d'AS faux |
| `Established` | Tout va bien |

### Filtrer : en entrée et en sortie
| Entrée : refuser [S2] | Pourquoi |
|---|---|
| **Vos propres préfixes** | Personne d'autre ne doit les annoncer |
| Adresses privées et réservées | Rien à faire sur Internet |
| Plus précis que /24 (IPv4) ou /48 (IPv6) | Usage admis [S2] |
| Au-delà d'un **nombre maximal** de préfixes | Limite les dégâts d'une fuite [S2] |
| Route par défaut, sauf demande | – |
| Origine **RPKI invalide** | Annonce non autorisée |

| Sortie : n'annoncer que | |
|---|---|
| Vos préfixes | Ni ceux d'un opérateur vers un autre : c'est la **fuite de routes** |

La RFC 8212 demande qu'une session eBGP **sans politique** n'accepte et n'annonce rien [S4]. Garder ce comportement ; l'exercice le désactive volontairement pour montrer le risque.

### RPKI en bref
```text
Vous, titulaire de 198.51.100.0/24, signez une ROA :
   « l'AS 65001 peut annoncer ce préfixe, longueur maximale /24 »
Opérateur : compare chaque annonce aux ROA
   Valid     → accepter
   NotFound  → accepter (pas de ROA)
   Invalid   → refuser
```
| Point | À retenir |
|---|---|
| Vérifie [S3] | L'**origine** : dernier AS du chemin |
| Ne vérifie pas | Le chemin complet : BGPsec le prévoit [S7], peu déployé |
| Longueur maximale | Ne pas la mettre plus large que vos annonces |
| Rôles BGP [S8] | Attribut *Only to Customer* contre les fuites |

Une entreprise sans routeur BGP mais avec **ses propres adresses** doit aussi créer ses ROA.

### Protéger la session
| Mesure | Effet |
|---|---|
| TCP-AO [S6] | Authentifie la connexion ; à préférer à MD5 [S2] |
| MD5 | À défaut : encore le plus répandu [S2] |
| **TTL security** [S5] | N'accepte que des paquets de TTL 255 : un voisin direct |
| Filtre sur le port 179 | Seulement les voisins connus |

### Commandes FRR
| Besoin | Commande [S9] |
|---|---|
| Sessions | `show bgp summary` |
| Tout sur un préfixe | `show bgp ipv4 unicast 198.51.100.0/24` |
| Reçu d'un voisin | `… neighbors <ip> received-routes` |
| **Rejeté** par le filtre | `… neighbors <ip> filtered-routes` |
| Annoncé à un voisin | `… neighbors <ip> advertised-routes` |
| Appliquer un filtre sans couper | `clear bgp <ip> soft in` |

## Risques et attaques
| Incident | Mécanisme | Parade |
|---|---|---|
| **Détournement** | Un tiers annonce votre préfixe, ou un plus précis | ROA, surveillance |
| **Fuite de routes** | Un client réannonce tout à son autre opérateur | Filtre de sortie, rôles |
| Trop de préfixes | Erreur du voisin | Nombre maximal |
| Session coupée | Faux paquets TCP | TCP-AO, TTL security |
| Interception | Détournement puis retransmission | TLS : le contenu reste protégé |

La plupart des incidents sont des **erreurs**, pas des attaques : la même liste de filtres protège des deux.

### Surveiller ses propres préfixes
| Quoi | Réaction |
|---|---|
| Origine inconnue pour votre préfixe | Appeler l'opérateur, vérifier la ROA |
| Préfixe plus précis que le vôtre | Idem, **urgent** |
| Disparition du préfixe | Session, filtre, facture impayée |

Tenir **hors ligne** : contacts techniques des opérateurs, numéros de contrat, accès au registre.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Filtrage des préfixes en entrée et en sortie | Essentiel | Recommandation | [S2] |
| Nombre maximal de préfixes par voisin | Essentiel | Recommandation | [S2] |
| Aucun échange sans politique explicite | Essentiel | Norme | [S4] |
| Session protégée : TCP-AO de préférence | Renforcé | Recommandation | [S2] |
| TTL security avec les voisins directs | Renforcé | Recommandation | [S2] [S5] |
| ROA créées pour tous ses préfixes, annonces *Invalid* refusées | Renforcé | Avis | [S3] |
| Surveillance externe de ses préfixes | Renforcé | Avis | — |
| Deux opérateurs, deux routeurs, chemins distincts | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y frr iproute2
mkdir -p ~/lab && cd ~/lab
```

**`bgp.sh`**
```bash
# Notre AS 65001 (r1) et un opérateur AS 65010 (r2) qui annonce aussi des routes qu'il ne devrait pas
F=${1:-sans}; D=/usr/lib/frr
for r in r1 r2; do ip netns add $r; ip -n $r link set lo up; mkdir -p /etc/frr/$r /var/run/frr/$r; touch /etc/frr/$r/vtysh.conf; done
ip link add e1 netns r1 type veth peer name e2 netns r2
ip -n r1 addr add 192.0.2.1/30 dev e1; ip -n r1 link set e1 up; ip -n r2 addr add 192.0.2.2/30 dev e2; ip -n r2 link set e2 up
cat > /etc/frr/r2/frr.conf <<EOF
ip route 203.0.113.0/24 blackhole
ip route 198.51.100.0/25 blackhole
ip route 10.0.0.0/8 blackhole
router bgp 65010
 bgp router-id 2.2.2.2
 no bgp ebgp-requires-policy
 neighbor 192.0.2.1 remote-as 65001
 neighbor 192.0.2.1 password Secret-de-lab
 neighbor 192.0.2.1 ttl-security hops 1
 neighbor 192.0.2.1 timers connect 1
 address-family ipv4 unicast
  redistribute static
EOF
{ cat <<EOF
ip route 198.51.100.0/24 blackhole
ip prefix-list NOUS seq 5 permit 198.51.100.0/24
ip prefix-list ENTREE seq 5 deny 198.51.100.0/24 le 32
ip prefix-list ENTREE seq 10 deny 10.0.0.0/8 le 32
ip prefix-list ENTREE seq 15 deny 172.16.0.0/12 le 32
ip prefix-list ENTREE seq 20 deny 192.168.0.0/16 le 32
ip prefix-list ENTREE seq 90 permit 0.0.0.0/0 ge 8 le 24
router bgp 65001
 bgp router-id 1.1.1.1
$([ $F = sans ] && echo " no bgp ebgp-requires-policy")
 neighbor 192.0.2.2 remote-as 65010
 neighbor 192.0.2.2 password Secret-de-lab
 neighbor 192.0.2.2 ttl-security hops 1
 neighbor 192.0.2.2 timers connect 1
 address-family ipv4 unicast
  network 198.51.100.0/24
  neighbor 192.0.2.2 soft-reconfiguration inbound
  neighbor 192.0.2.2 maximum-prefix 100
EOF
[ $F = filtre ] && echo "  neighbor 192.0.2.2 prefix-list ENTREE in" && echo "  neighbor 192.0.2.2 prefix-list NOUS out"; } > /etc/frr/r1/frr.conf
chown -R frr:frr /etc/frr /var/run/frr
for r in r1 r2; do for d in mgmtd zebra staticd bgpd; do ip netns exec $r $D/$d -N $r -d -A 127.0.0.1 2>/dev/null; done; sleep 1; vtysh -N $r -b >/dev/null 2>&1; done
```

L'opérateur factice annonce trois routes : la sienne, un /25 **pris dans notre bloc**, et 10.0.0.0/8.
```bash
voir() {
  vtysh -N r1 -c "show bgp ipv4 unicast" | grep -E "^ ?\*>" | awk '{print "  acceptée :", $2, "origine", $(NF-1), $NF}'
  vtysh -N r1 -c "show bgp ipv4 unicast neighbors 192.0.2.2 filtered-routes" | grep "^ \*" | awk '{print "  REFUSÉE  :", $2}'
  echo "  vers 198.51.100.10 -> $(ip netns exec r1 ip route get 198.51.100.10 2>&1 | head -1 | cut -c1-45)"
}
echo "== Sans filtre";  bash bgp.sh sans;   sleep 5; voir
pkill -9 -f /usr/lib/frr; sleep 1; ip netns del r1; ip netns del r2; rm -rf /etc/frr/r1 /etc/frr/r2 /var/run/frr/r1 /var/run/frr/r2
echo "== Avec filtre";  bash bgp.sh filtre; sleep 5; voir
```

Résultat obtenu :
```text
== Sans filtre
  acceptée : 10.0.0.0/8 origine 65010 ?
  acceptée : 198.51.100.0/24 origine 32768 i
  acceptée : 198.51.100.0/25 origine 65010 ?
  acceptée : 203.0.113.0/24 origine 65010 ?
  vers 198.51.100.10 -> 198.51.100.10 via 192.0.2.2 dev e1 src 192.0.
== Avec filtre
  acceptée : 198.51.100.0/24 origine 32768 i
  acceptée : 203.0.113.0/24 origine 65010 ?
  REFUSÉE  : 10.0.0.0/8
  REFUSÉE  : 198.51.100.0/24
  REFUSÉE  : 198.51.100.0/25
  vers 198.51.100.10 -> RTNETLINK answers: Invalid argument
```

**Questions**
1. Pourquoi notre adresse 198.51.100.10 part-elle chez l'opérateur dans le premier cas ?
2. « Invalid argument » dans le second cas : panne ou réussite ?
3. Une ROA avec longueur maximale /25 aurait-elle aidé ?

*Réponses :* 1. Le /25 est plus précis que notre /24. 2. Réussite : la route est la nôtre (`blackhole` représente ici notre réseau interne). 3. Non : elle aurait rendu le /25 plus facile à faire passer pour vrai. Mettre /24.

## Fiches liées
- [[OSPF]]
- [[ARP_et_ICMP]]
- [[Pare_feu_principes_et_regles]]
- [[TLS_configuration_et_versions]]

## Sources
- [S1] *RFC 4271 - A Border Gateway Protocol 4 (BGP-4)*, IETF, version RFC 4271, 2006-01 — https://www.rfc-editor.org/rfc/rfc4271.txt
- [S2] *RFC 7454 - BGP Operations and Security*, IETF, version BCP 194, 2015-02 — https://www.rfc-editor.org/rfc/rfc7454.txt
- [S3] *RFC 6811 - BGP Prefix Origin Validation*, IETF, version RFC 6811, 2013-01 — https://www.rfc-editor.org/rfc/rfc6811.txt
- [S4] *RFC 8212 - Default EBGP Route Propagation Behavior without Policies*, IETF, version RFC 8212, 2017-07 — https://www.rfc-editor.org/rfc/rfc8212.txt
- [S5] *RFC 5082 - The Generalized TTL Security Mechanism (GTSM)*, IETF, version RFC 5082, 2007-10 — https://www.rfc-editor.org/rfc/rfc5082.txt
- [S6] *RFC 5925 - The TCP Authentication Option*, IETF, version RFC 5925, 2010-06 — https://www.rfc-editor.org/rfc/rfc5925.txt
- [S7] *RFC 8205 - BGPsec Protocol Specification*, IETF, version RFC 8205, 2017-09 — https://www.rfc-editor.org/rfc/rfc8205.txt
- [S8] *RFC 9234 - Route Leak Prevention and Detection Using Roles*, IETF, version RFC 9234, 2022-05 — https://www.rfc-editor.org/rfc/rfc9234.txt
- [S9] *BGP - documentation FRRouting*, FRRouting, version page consultée, 2026-12-26 — https://docs.frrouting.org/en/latest/bgp.html
