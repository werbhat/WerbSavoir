---
id: SAV-11-003
titre: DHCP
domaine: 11_Protocoles_IT
sous_domaine: Infrastructure/DHCP
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 2131 - Dynamic Host Configuration Protocol"
    organisme: IETF
    version: "Standards Track"
    date: 1997-03
    url: https://www.rfc-editor.org/rfc/rfc2131.txt
  - titre: "Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)"
    organisme: ANSSI
    version: "1.0"
    date: 2016-06-24
    url: https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DHCP

## L'essentiel en 3 lignes
- **DHCP** donne automatiquement à une machine son adresse et ses réglages réseau [S1].
- Le protocole **n'authentifie pas** le serveur : n'importe qui sur le réseau local peut répondre [S1] [S2].
- La parade côté commutateur est le **DHCP snooping** [S2].

## Fonctionnement
Échange en quatre messages [S1] : **Discover** (le client cherche), **Offer** (un serveur propose), **Request** (le client demande), **Acknowledge** (le serveur confirme). L'adresse est accordée pour une durée limitée (bail). Les options transmettent notamment la passerelle et le serveur DNS.

## Risques et attaques
- **Faux serveur DHCP** : il indique une passerelle ou un DNS contrôlé par l'attaquant [S2].
- **Épuisement des adresses** par des demandes en masse [S1].
- **Machine inconnue** qui obtient une adresse dès son branchement [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer DHCP snooping et IP Source Guard sur les commutateurs (R37) | Renforcé | Recommandation | [S2] |
| Limiter le débit des paquets ARP, DHCP et IGMP (R43) | Renforcé | Recommandation | [S2] |
| Désactiver le serveur DHCP intégré au commutateur s'il ne sert pas (R70) | Essentiel | Recommandation | [S2] |
| Journaliser les baux pour relier une adresse à une machine | Essentiel | Avis | — |
| Attribuer des adresses fixes aux serveurs et équipements réseau, et les documenter | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `dnsmasq-base`, `busybox`, `tcpdump`.

```bash
ip netns add s; ip netns add c
ip link add eth0 netns s type veth peer name eth0 netns c
ip -n s addr add 10.0.0.1/24 dev eth0; ip -n s link set eth0 up; ip -n c link set eth0 up
ip netns exec s dnsmasq --conf-file=/dev/null --interface=eth0 --bind-interfaces --port=0 \
  --dhcp-range=10.0.0.50,10.0.0.60,1h --log-dhcp --log-facility=/tmp/dhcp.log --pid-file=/tmp/d.pid
ip netns exec c timeout 8 tcpdump -ni eth0 -c 4 port 67 or port 68 &
sleep 1
ip netns exec c busybox udhcpc -i eth0 -f -q -n -s /bin/true
```

1. Retrouvez les quatre messages dans la capture et dans `/tmp/dhcp.log`.
2. Que se passerait-il si un second serveur répondait plus vite ?
3. Nettoyage : `kill $(cat /tmp/d.pid); ip netns del s; ip netns del c`

## Fiches liées
- [[Securite_des_switchs]]
- [[Adressage_IPv4_et_sous_reseaux]]
- [[DNS_et_sa_securite]]

## Sources
- [S1] *RFC 2131 - Dynamic Host Configuration Protocol*, IETF, version Standards Track, 1997-03 — https://www.rfc-editor.org/rfc/rfc2131.txt
- [S2] *Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)*, ANSSI, version 1.0, 2016-06-24 — https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
