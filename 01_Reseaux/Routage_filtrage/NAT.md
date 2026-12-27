---
id: SAV-01-009
titre: NAT : traduction d'adresses
domaine: 01_Reseaux
sous_domaine: Routage_filtrage
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 3022 - Traditional IP Network Address Translator"
    organisme: IETF
    version: "Informational"
    date: 2001-01
    url: https://www.rfc-editor.org/rfc/rfc3022.txt
  - titre: "RFC 2663 - IP NAT Terminology and Considerations"
    organisme: IETF
    version: "Informational"
    date: 1999-08
    url: https://www.rfc-editor.org/rfc/rfc2663.txt
  - titre: "RFC 1918 - Address Allocation for Private Internets"
    organisme: IETF
    version: "BCP 5"
    date: 1996-02
    url: https://www.rfc-editor.org/rfc/rfc1918.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# NAT : traduction d'adresses

## L'essentiel en 3 lignes
- Le **NAT** remplace des adresses (et souvent des ports) au passage d'un équipement [S1].
- Il permet à des adresses privées de partager une adresse publique [S1] [S3].
- Le NAT **n'est pas un pare-feu** : il ne remplace pas le filtrage.

## Fonctionnement
- **NAT simple** : une adresse est associée à une autre.
- **NAPT** : plusieurs adresses internes et leurs ports sont traduits vers une seule adresse [S1].
- **Redirection de port** : un port de l'adresse publique est envoyé vers une machine interne.
La terminologie et les effets sur les applications sont décrits par la RFC 2663 [S2].

## Risques et attaques
- **Fausse sécurité** : croire qu'une machine derrière un NAT est protégée (avis).
- **Redirections de port oubliées** qui exposent un service interne (avis).
- **Traçabilité** : sans journal des traductions, on ne sait plus quel poste était derrière une adresse publique (avis).
- Certains protocoles et le chiffrement de bout en bout supportent mal la réécriture des adresses [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Filtrer les flux par des règles de pare-feu, indépendamment du NAT | Essentiel | Avis | — |
| Limiter, documenter et revoir les redirections de port | Essentiel | Avis | — |
| Journaliser les connexions sortantes de façon à relier une adresse publique à un poste | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `nftables`, `tcpdump`, `iputils-ping`.

```bash
for n in lan rt wan; do ip netns add $n; done
ip link add eth0 netns lan type veth peer name in netns rt
ip link add out netns rt type veth peer name eth0 netns wan
ip -n lan addr add 192.168.1.10/24 dev eth0; ip -n rt addr add 192.168.1.1/24 dev in
ip -n rt addr add 203.0.113.1/24 dev out; ip -n wan addr add 203.0.113.50/24 dev eth0
ip -n lan link set eth0 up; ip -n rt link set in up; ip -n rt link set out up; ip -n wan link set eth0 up
ip -n lan route add default via 192.168.1.1
ip netns exec rt sysctl -qw net.ipv4.ip_forward=1
ip netns exec rt nft add table ip nat
ip netns exec rt nft 'add chain ip nat post { type nat hook postrouting priority 100; }'
ip netns exec rt nft add rule ip nat post oifname out masquerade
ip netns exec wan timeout 4 tcpdump -ni eth0 -c 2 icmp &
sleep 1
ip netns exec lan ping -c1 -W1 203.0.113.50
```

1. Quelle adresse source voit la machine « extérieure » ? (`203.0.113.1`, pas celle du poste.)
2. L'extérieur peut-il joindre `192.168.1.10` de lui-même ? Est-ce une garantie de sécurité ?
3. Nettoyage : `for n in lan rt wan; do ip netns del $n; done`

## Fiches liées
- [[Adressage_IPv4_et_sous_reseaux]]
- [[Pare_feu_principes_et_regles]]

## Sources
- [S1] *RFC 3022 - Traditional IP Network Address Translator*, IETF, version Informational, 2001-01 — https://www.rfc-editor.org/rfc/rfc3022.txt
- [S2] *RFC 2663 - IP NAT Terminology and Considerations*, IETF, version Informational, 1999-08 — https://www.rfc-editor.org/rfc/rfc2663.txt
- [S3] *RFC 1918 - Address Allocation for Private Internets*, IETF, version BCP 5, 1996-02 — https://www.rfc-editor.org/rfc/rfc1918.txt
