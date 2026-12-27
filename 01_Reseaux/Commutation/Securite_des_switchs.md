---
id: SAV-01-006
titre: Sécurité des switchs
domaine: 01_Reseaux
sous_domaine: Commutation
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)"
    organisme: ANSSI
    version: "1.0"
    date: 2016-06-24
    url: https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sécurité des switchs

## L'essentiel en 3 lignes
- Un commutateur relie les machines d'un même réseau local : s'il est mal réglé, elles peuvent s'attaquer entre elles.
- Trois protections clés : contrôle d'accès aux ports, **DHCP snooping** et **inspection ARP**.
- La référence utilisée est la note ANSSI sur le commutateur de desserte [S1].

## Fonctionnement
- Le commutateur apprend quelle adresse MAC se trouve derrière quel port et n'y envoie que le trafic utile.
- **Port security** limite le nombre d'adresses MAC par port ; **802.1X** authentifie l'équipement avant de lui ouvrir le réseau, et apporte davantage [S1].
- **DHCP snooping** désigne les ports de confiance d'où peuvent venir les réponses DHCP ; **IP Source Guard** bloque les adresses source non légitimes [S1].
- **L'inspection ARP** vérifie les réponses ARP, protocole qui associe adresses IP et MAC sans les authentifier [S1].

## Risques et attaques
- **Faux serveur DHCP** : une machine distribue une fausse passerelle ou un faux DNS [S1].
- **Usurpation d'adresse IP ou ARP** : détournement ou interception du trafic entre machines du même réseau [S1].
- **Prise accessible** : un équipement inconnu se branche et accède au réseau [S2].
- **Manipulation de l'arbre Spanning Tree** : voir [[Spanning_Tree_risques]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Contrôler l'accès aux ports par 802.1X, à défaut par port security (R35) | Renforcé | Recommandation | [S1] |
| Avec 802.1X, utiliser EAP-TLS, ce qui suppose une PKI (R36) | Élevé | Recommandation | [S1] |
| Activer DHCP snooping et IP Source Guard (R37) | Renforcé | Recommandation | [S1] |
| Activer l'inspection ARP (R38) | Renforcé | Recommandation | [S1] |
| Désactiver les ports inutilisés (R34) | Essentiel | Recommandation | [S1] |
| Restreindre ou désactiver les prises des zones ouvertes au public (mesure 26) | Essentiel | Recommandation | [S2] |
| Administrer en SSH version 2, pas en Telnet (R4, R8) | Essentiel | Recommandation | [S1] |
| Mettre à jour régulièrement le système du commutateur (R62) | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

La note de l'ANSSI date de 2016 : les commandes des constructeurs sont à adapter aux versions actuelles.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `iputils-ping`.

```bash
for n in sw h1 h2 gw; do ip netns add $n; done
ip -n sw link add br0 type bridge; ip -n sw link set br0 up
i=1
for h in h1 h2 gw; do
  ip link add eth0 netns $h type veth peer name p$i netns sw
  ip -n sw link set p$i master br0; ip -n sw link set p$i up
  ip -n $h addr add 192.168.60.$i/24 dev eth0; ip -n $h link set eth0 up
  i=$((i+1))
done
sleep 2
ip netns exec h1 ping -c1 -W1 192.168.60.2           # les postes se parlent
ip netns exec sw bridge link set dev p1 isolated on  # isolation des ports postes
ip netns exec sw bridge link set dev p2 isolated on
ip netns exec h1 ping -c1 -W1 192.168.60.2           # poste à poste : bloqué
ip netns exec h1 ping -c1 -W1 192.168.60.3           # vers la passerelle : permis
```

1. À quel mécanisme des commutateurs cette isolation ressemble-t-elle ? (Aux *private VLAN* ou *protected ports*.)
2. Nettoyage : `for n in sw h1 h2 gw; do ip netns del $n; done`

## Fiches liées
- [[VLAN_et_trunk_802_1Q]]
- [[Spanning_Tree_risques]]
- [[DHCP]]
- [[Segmentation_et_zones]]

## Sources
- [S1] *Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)*, ANSSI, version 1.0, 2016-06-24 — https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
