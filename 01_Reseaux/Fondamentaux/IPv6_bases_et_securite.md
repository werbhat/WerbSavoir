---
id: SAV-01-003
titre: IPv6, bases et sécurité
domaine: 01_Reseaux
sous_domaine: Fondamentaux
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 4291 - IPv6 Addressing Architecture"
    organisme: IETF
    version: "Draft Standard"
    date: 2006-02
    url: https://www.rfc-editor.org/rfc/rfc4291.txt
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-10-03
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
  - titre: "RFC 5952 - IPv6 Address Text Representation"
    organisme: IETF
    version: "Standards Track"
    date: 2010-08
    url: https://www.rfc-editor.org/rfc/rfc5952.txt
  - titre: "RFC 4193 - Unique Local IPv6 Unicast Addresses"
    organisme: IETF
    version: "Standards Track"
    date: 2005-10
    url: https://www.rfc-editor.org/rfc/rfc4193.txt
  - titre: "RFC 3849 - IPv6 Documentation Prefix"
    organisme: IETF
    version: "Informational"
    date: 2004-07
    url: https://www.rfc-editor.org/rfc/rfc3849.txt
  - titre: "RFC 9637 - Expanding the IPv6 Documentation Space"
    organisme: IETF
    version: "Informational"
    date: 2024-08
    url: https://www.rfc-editor.org/rfc/rfc9637.txt
  - titre: "RFC 6164 - 127-Bit IPv6 Prefixes on Inter-Router Links"
    organisme: IETF
    version: "Standards Track"
    date: 2011-04
    url: https://www.rfc-editor.org/rfc/rfc6164.txt
  - titre: "RFC 4861 - Neighbor Discovery"
    organisme: IETF
    version: "Draft Standard"
    date: 2007-09
    url: https://www.rfc-editor.org/rfc/rfc4861.txt
  - titre: "RFC 4862 - Stateless Address Autoconfiguration"
    organisme: IETF
    version: "Draft Standard"
    date: 2007-09
    url: https://www.rfc-editor.org/rfc/rfc4862.txt
  - titre: "RFC 8200 - IPv6 Specification"
    organisme: IETF
    version: "STD 86"
    date: 2017-07
    url: https://www.rfc-editor.org/rfc/rfc8200.txt
  - titre: "RFC 9099 - Operational Security for IPv6 Networks"
    organisme: IETF
    version: "Informational"
    date: 2021-08
    url: https://www.rfc-editor.org/rfc/rfc9099.txt
  - titre: "RFC 7217 - Stable and Opaque Interface Identifiers"
    organisme: IETF
    version: "Standards Track"
    date: 2014-04
    url: https://www.rfc-editor.org/rfc/rfc7217.txt
  - titre: "RFC 8981 - Temporary Address Extensions for SLAAC"
    organisme: IETF
    version: "Standards Track"
    date: 2021-02
    url: https://www.rfc-editor.org/rfc/rfc8981.txt
  - titre: "RFC 4890 - Filtering ICMPv6 Messages in Firewalls"
    organisme: IETF
    version: "Informational"
    date: 2007-05
    url: https://www.rfc-editor.org/rfc/rfc4890.txt
  - titre: "Recommandations sur le nomadisme numérique (ANSSI-PA-054)"
    organisme: ANSSI
    version: "2.0"
    date: 2023-11-13
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_nomadisme_anssi_pa_054_v2.pdf
  - titre: "RFC 7113 - Implementation Advice for RA-Guard"
    organisme: IETF
    version: "Informational"
    date: 2014-02
    url: https://www.rfc-editor.org/rfc/rfc7113.txt
  - titre: "RFC 7707 - Network Reconnaissance in IPv6 Networks"
    organisme: IETF
    version: "Informational"
    date: 2016-03
    url: https://www.rfc-editor.org/rfc/rfc7707.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# IPv6, bases et sécurité

## L'essentiel en 3 lignes
- Une adresse IPv6 fait **128 bits** ; un sous-réseau de postes est un **/64**, quel que soit le nombre de machines [S1].
- IPv6 fonctionne **tout seul** sur le réseau local : des machines l'utilisent sans qu'on l'ait décidé.
- Il faut donc le **sécuriser comme IPv4**, ou le désactiver là où il n'est pas utilisé [S2].

## Fonctionnement
### Écrire une adresse
Huit groupes de quatre chiffres hexadécimaux. Règles de forme canonique [S3] : zéros de tête supprimés, la **plus longue** suite de groupes nuls remplacée par `::` **une seule fois**, lettres minuscules.

`2001:0db8:0000:0000:00a0:0000:0000:0001` devient `2001:db8::a0:0:0:1`.

Une même adresse peut s'écrire de plusieurs façons : **normaliser avant de comparer** dans les journaux, les listes et les scripts.

### Les types d'adresses
| Préfixe | Usage | Portée | Source |
|---|---|---|---|
| `::1/128` | Boucle locale | Machine | [S1] |
| `fe80::/10` | **Lien local** : toujours présente, s'écrit avec la carte (`fe80::1%eth0`) | Lien | [S1] |
| `2000::/3` | Globale, routée sur Internet | Mondiale | [S1] |
| `fc00::/7`, en pratique `fd…` | Locale unique (ULA), identifiant de 40 bits tiré **au hasard** | Organisation | [S4] |
| `ff00::/8` | Multidiffusion ; il n'y a plus de diffusion générale | Variable | [S1] |
| `2001:db8::/32` et `3fff::/20` | Documentation | Aucune | [S5][S6] |

Une machine a normalement **plusieurs** adresses à la fois : lien local, globale stable, globale temporaire. C'est voulu.

### Découper
| Taille | Rôle | Calcul |
|---|---|---|
| /48 | Un site | 65 536 réseaux /64 |
| /56 | Petit site | 256 réseaux /64 |
| /64 | **Un VLAN de postes** | Requis pour l'autoconfiguration |
| /127 | Liaison entre routeurs [S7] | 2 adresses |

On ne compte plus les machines, on compte les **réseaux**. Exemple lisible : `2001:db8:42:20::/64` pour le VLAN 20 du site 42.

### Ce qui change par rapport à IPv4
| Sujet | IPv4 | IPv6 |
|---|---|---|
| Trouver un voisin | ARP | **Découverte de voisins** (NDP), portée par ICMPv6 [S8] |
| Trouver la passerelle | DHCP | **Annonces de routeur** (RA) [S8] |
| Obtenir une adresse | DHCP | SLAAC [S9], DHCPv6, ou les deux |
| Fragmentation | Émetteur et routeurs | **Émetteur seulement** [S10] |
| MTU minimal d'un lien | 68 | **1280** [S10] |
| Traduction d'adresses | Presque partout | Inutile en général : le pare-feu fait seul la protection |
| Bloquer ICMP | Gênant | **Casse le réseau** |

### Comment une machine obtient son adresse
1. Elle se crée une adresse `fe80::` et vérifie qu'elle est unique [S9].
2. Elle demande : « y a-t-il un routeur ? » (sollicitation, type 133).
3. Le routeur annonce (type 134) le préfixe, sa durée, et des indicateurs :

| Indicateur | Sens |
|---|---|
| **A** (autonome) | Construis ton adresse avec ce préfixe (SLAAC) |
| **M** (géré) | Demande ton adresse à DHCPv6 |
| **O** (autre) | Demande seulement les options (DNS…) à DHCPv6 |

4. Elle vérifie encore l'unicité, puis utilise l'adresse.

**La route par défaut vient toujours de l'annonce de routeur**, jamais de DHCPv6. Celui qui envoie une annonce contrôle donc la sortie du réseau.

### L'identifiant de machine et la vie privée
- **EUI-64** : construit à partir de l'adresse MAC, donc suivi possible d'un réseau à l'autre [S11]. À éviter.
- **Stable et opaque** : fixe sur un réseau, différent sur un autre [S12]. Bon choix pour un serveur.
- **Temporaire** : renouvelée, préférée un jour et valide deux jours par défaut [S13]. Bon choix pour un poste, mais elle complique l'enquête : il faut **journaliser les correspondances** adresse, MAC et heure [S11].

### ICMPv6 : ce qu'un pare-feu doit laisser passer
| Type | Message | En transit [S14] | Vers la machine |
|---|---|---|---|
| 1 | Destination inaccessible | Autoriser | Autoriser |
| **2** | **Paquet trop grand** | **Autoriser** (sinon trou noir de MTU) | Autoriser |
| 3, 4 | Temps dépassé, paramètre | Autoriser | Autoriser |
| 128, 129 | Écho | Autoriser | Selon politique |
| 133 à 136 | Routeur et voisins | Ne traverse jamais un routeur | **Autoriser** : sans eux, plus de réseau |
| 137 | Redirection | Ne traverse jamais | Refuser sur un serveur (avis) |

Exemple de base pour un serveur, avec nftables :
```bash
table inet filtre {
  chain entree {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    iif lo accept
    icmpv6 type { destination-unreachable, packet-too-big, time-exceeded, parameter-problem, echo-request } accept
    icmpv6 type { nd-router-advert, nd-neighbor-solicit, nd-neighbor-advert } ip6 hoplimit 255 accept
    tcp dport { 22, 443 } accept
  }
}
```
La famille `inet` applique les règles à **IPv4 et IPv6 ensemble** : c'est le moyen le plus simple de ne pas oublier l'un des deux. Le `hoplimit 255` prouve que le message vient du lien local.

### Désactiver ou maîtriser ?
Deux positions, à connaître :
- **ANSSI, système Linux** : désactiver IPv6 quand il n'est pas utilisé (R13) [S2] ; de même sur un poste nomade qui n'a besoin que d'IPv4 (R13) [S15].
- **IETF** : traiter IPv6 à parité de sécurité avec IPv4 sur un réseau à double pile [S11].

*Conciliation (avis) :* serveur ou réseau sans besoin IPv6 : désactiver, **et** bloquer les annonces sur les commutateurs. Réseau qui l'utilise : mêmes règles, même supervision et même inventaire que pour IPv4.

```bash
# Linux : désactiver durablement
printf 'net.ipv6.conf.all.disable_ipv6 = 1\nnet.ipv6.conf.default.disable_ipv6 = 1\n' > /etc/sysctl.d/90-ipv6.conf
sysctl --system
# Linux : garder IPv6 sur un serveur à adresse fixe, sans écouter les annonces
sysctl -w net.ipv6.conf.eth0.accept_ra=0
```
Sous Windows, ne pas décocher IPv6 à la légère : tester d'abord, plusieurs composants du système l'utilisent (avis).

### Dépannage
| Symptôme | Vérification |
|---|---|
| Seulement une adresse `fe80::` | Aucune annonce reçue : `rdisc6 -1 eth0` |
| Adresse globale, mais pas d'Internet | `ip -6 route` : route `default via fe80::…` présente ? |
| Adresse marquée `dadfailed` | Doublon, ou blocage malveillant de la vérification |
| Connexion lente puis correcte | IPv6 annoncé mais cassé : la machine essaie, échoue, repasse en IPv4 |
| `ping fe80::…` refuse | Préciser la carte : `ping fe80::1%eth0` |
| Voir les voisins | `ip -6 neigh` ; Windows : `Get-NetNeighbor -AddressFamily IPv6` |

## Risques et attaques
- **Fausses annonces de routeur** : une machine du réseau se déclare routeur. Les autres lui envoient leur trafic ou perdent la connexion [S11]. Cela marche **aussi sur un réseau « IPv4 seulement »**, dont les postes écoutent les annonces.
- **Attaques sur NDP** : usurpation de voisin, blocage de la détection de doublon, saturation de la table des voisins [S11].
- **Contournement de RA-Guard** : des en-têtes d'extension ou la fragmentation cachent l'annonce à certains équipements [S16].
- **Angle mort** : règles, listes de blocage ou supervision écrites pour IPv4 seulement.
- **« IPv6 est trop grand pour être balayé »** : inexact. Des adresses prévisibles (`::1`, `::10`), le DNS et les journaux réduisent fortement la recherche [S17].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Désactiver IPv6 sur les systèmes qui ne l'utilisent pas (Linux : R13) | Essentiel | Recommandation | [S2] |
| À défaut, le sécuriser au même titre qu'IPv4 | Essentiel | Recommandation | [S2] |
| Poste nomade qui n'a besoin que d'IPv4 en local : ne pas laisser IPv6 activé (R13) | Essentiel | Recommandation | [S15] |
| Laisser passer les messages ICMPv6 indispensables, dont le type 2 | Essentiel | Recommandation | [S14] |
| Activer RA-Guard et la validation des adresses sources (SAVI), après étude de la topologie | Renforcé | Recommandation | [S11] |
| Choisir des équipements dont le RA-Guard résiste aux contournements connus | Renforcé | Recommandation | [S16] |
| Journaliser les correspondances adresse IPv6, MAC et heure | Renforcé | Recommandation | [S11] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `iputils-ping`, `radvd`, `ndisc6`, `python3`.

```bash
# Un routeur (r) et un poste (h)
ip netns add r; ip netns add h
ip link add eth0 netns h type veth peer name eth0 netns r
ip netns exec h sysctl -qw net.ipv6.conf.eth0.use_tempaddr=2
ip netns exec r sysctl -qw net.ipv6.conf.all.forwarding=1
ip -n r addr add 2001:db8:42:20::1/64 dev eth0
ip -n r link set eth0 up; ip -n h link set eth0 up

cat > /tmp/radvd.conf <<'C'
interface eth0 {
  AdvSendAdvert on;
  MinRtrAdvInterval 3;
  MaxRtrAdvInterval 4;
  prefix 2001:db8:42:20::/64 { AdvOnLink on; AdvAutonomous on; };
};
C
ip netns exec r radvd -C /tmp/radvd.conf -m stderr -n &
sleep 6

ip -n h -6 addr show dev eth0                  # lien local, stable et temporaire
ip -n h -6 route                               # default via fe80::… proto ra
ip netns exec h rdisc6 -1 eth0                 # contenu de l'annonce
ip netns exec h ping -6 -c 2 ff02::1%eth0      # tous les nœuds du lien répondent
ip -n h -6 neigh

# Le poste n'écoute plus les annonces
ip netns exec h sysctl -w net.ipv6.conf.eth0.accept_ra=0
kill %1; ip netns del r; ip netns del h
```

Résultat obtenu le 2026-12-26 : trois adresses sur le poste, **sans aucune configuration de sa part**, et une route par défaut apprise du routeur.

1. Qui, sur votre réseau de bureau, pourrait lancer ce même `radvd` ? Quel équipement l'en empêcherait ?
2. Lisez la sortie de `rdisc6` : quels indicateurs disent au poste de ne pas utiliser DHCPv6 ?
3. Comparez les deux adresses globales : laquelle contient `ff:fe` au milieu ? Que révèle-t-elle ?

*Exécuté dans un conteneur jetable sans réseau ; la règle nftables et les commandes Windows n'ont pas été exécutées.*

## Fiches liées
- [[Adressage_IPv4_et_sous_reseaux]]
- [[Modele_OSI_et_TCP_IP]]
- [[Pare_feu_principes_et_regles]]
- [[Securite_des_switchs]]
- [[DHCP]]
- [[NAT]]

## Sources
- [S1] *RFC 4291 - IPv6 Addressing Architecture*, IETF, version Draft Standard, 2006-02 — https://www.rfc-editor.org/rfc/rfc4291.txt
- [S2] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2022-10-03 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
- [S3] *RFC 5952 - IPv6 Address Text Representation*, IETF, version Standards Track, 2010-08 — https://www.rfc-editor.org/rfc/rfc5952.txt
- [S4] *RFC 4193 - Unique Local IPv6 Unicast Addresses*, IETF, version Standards Track, 2005-10 — https://www.rfc-editor.org/rfc/rfc4193.txt
- [S5] *RFC 3849 - IPv6 Documentation Prefix*, IETF, version Informational, 2004-07 — https://www.rfc-editor.org/rfc/rfc3849.txt
- [S6] *RFC 9637 - Expanding the IPv6 Documentation Space*, IETF, version Informational, 2024-08 — https://www.rfc-editor.org/rfc/rfc9637.txt
- [S7] *RFC 6164 - 127-Bit IPv6 Prefixes on Inter-Router Links*, IETF, version Standards Track, 2011-04 — https://www.rfc-editor.org/rfc/rfc6164.txt
- [S8] *RFC 4861 - Neighbor Discovery*, IETF, version Draft Standard, 2007-09 — https://www.rfc-editor.org/rfc/rfc4861.txt
- [S9] *RFC 4862 - Stateless Address Autoconfiguration*, IETF, version Draft Standard, 2007-09 — https://www.rfc-editor.org/rfc/rfc4862.txt
- [S10] *RFC 8200 - IPv6 Specification*, IETF, version STD 86, 2017-07 — https://www.rfc-editor.org/rfc/rfc8200.txt
- [S11] *RFC 9099 - Operational Security for IPv6 Networks*, IETF, version Informational, 2021-08 — https://www.rfc-editor.org/rfc/rfc9099.txt
- [S12] *RFC 7217 - Stable and Opaque Interface Identifiers*, IETF, version Standards Track, 2014-04 — https://www.rfc-editor.org/rfc/rfc7217.txt
- [S13] *RFC 8981 - Temporary Address Extensions for SLAAC*, IETF, version Standards Track, 2021-02 — https://www.rfc-editor.org/rfc/rfc8981.txt
- [S14] *RFC 4890 - Filtering ICMPv6 Messages in Firewalls*, IETF, version Informational, 2007-05 — https://www.rfc-editor.org/rfc/rfc4890.txt
- [S15] *Recommandations sur le nomadisme numérique (ANSSI-PA-054)*, ANSSI, version 2.0, 2023-11-13 — https://messervices.cyber.gouv.fr/documents-guides/guide_nomadisme_anssi_pa_054_v2.pdf
- [S16] *RFC 7113 - Implementation Advice for RA-Guard*, IETF, version Informational, 2014-02 — https://www.rfc-editor.org/rfc/rfc7113.txt
- [S17] *RFC 7707 - Network Reconnaissance in IPv6 Networks*, IETF, version Informational, 2016-03 — https://www.rfc-editor.org/rfc/rfc7707.txt
