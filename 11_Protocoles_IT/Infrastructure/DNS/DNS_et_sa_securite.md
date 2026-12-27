---
id: SAV-11-002
titre: DNS et sa sécurité
domaine: 11_Protocoles_IT
sous_domaine: Infrastructure/DNS
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 1034 - Domain Names, Concepts and Facilities"
    organisme: IETF
    version: "STD 13"
    date: 1987-11
    url: https://www.rfc-editor.org/rfc/rfc1034.txt
  - titre: "RFC 4033 - DNS Security Introduction and Requirements"
    organisme: IETF
    version: "Standards Track"
    date: 2005-03
    url: https://www.rfc-editor.org/rfc/rfc4033.txt
  - titre: "RFC 7858 - DNS over TLS"
    organisme: IETF
    version: "Standards Track"
    date: 2016-05
    url: https://www.rfc-editor.org/rfc/rfc7858.txt
  - titre: "RFC 8484 - DNS Queries over HTTPS"
    organisme: IETF
    version: "Standards Track"
    date: 2018-10
    url: https://www.rfc-editor.org/rfc/rfc8484.txt
  - titre: "SP 800-81r3 - Secure Domain Name System (DNS) Deployment Guide"
    organisme: NIST
    version: "Rev. 3"
    date: 2026-03
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-81r3.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DNS et sa sécurité

## L'essentiel en 3 lignes
- Le **DNS** fait correspondre les noms (`exemple.fr`) aux adresses et à d'autres informations [S1] [S5].
- **DNSSEC** garantit l'origine et l'intégrité des réponses, pas leur confidentialité [S2].
- **DoT** et **DoH** chiffrent les échanges avec le résolveur [S3] [S4].

## Fonctionnement
- Un serveur **faisant autorité** détient les données d'une zone ; un serveur **récursif** (résolveur) cherche la réponse pour le client et la met en cache [S1].
- **DNSSEC** ajoute des signatures que le résolveur valide [S2].
- Le **DNS protecteur** analyse les requêtes et bloque l'accès aux domaines malveillants [S5].

## Risques et attaques
- **Réponses falsifiées** (empoisonnement de cache) : l'utilisateur est envoyé vers un faux serveur [S2].
- **Écoute** : les requêtes en clair révèlent les sites visités [S3].
- **Exfiltration ou commande** de logiciels malveillants par des requêtes DNS (avis).
- **Résolveur ouvert** à tout Internet, réutilisable pour des attaques (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Signer les zones avec DNSSEC pour protéger l'intégrité des données | Renforcé | Recommandation | [S5] |
| Activer la validation DNSSEC sur les résolveurs | Renforcé | Recommandation | [S5] |
| Utiliser un DNS protecteur et journaliser les requêtes | Renforcé | Recommandation | [S5] |
| Chiffrer les requêtes entre clients et résolveurs (DoT ou DoH) selon le contexte | Renforcé | Recommandation | [S5] [S3] [S4] |
| Désactiver sur les postes la résolution directe de noms publics et la déléguer au serveur mandataire (mesure 22) | Renforcé | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `dnsmasq-base`, `dnsutils`.

```bash
ip netns add s; ip netns add c
ip link add eth0 netns s type veth peer name eth0 netns c
ip -n s addr add 10.0.0.1/24 dev eth0; ip -n c addr add 10.0.0.20/24 dev eth0
ip -n s link set eth0 up; ip -n c link set eth0 up
ip netns exec s dnsmasq --conf-file=/dev/null --interface=eth0 --bind-interfaces --no-resolv \
  --address=/intranet.lab/10.0.0.1 --log-queries --log-facility=/tmp/dns.log --pid-file=/tmp/d.pid
ip netns exec c dig @10.0.0.1 intranet.lab
cat /tmp/dns.log
```

1. Qui voit les noms demandés ? Qu'est-ce que cela implique pour la vie privée et pour la détection ?
2. Qui pourrait répondre à la place du serveur sur ce réseau ?
3. Nettoyage : `kill $(cat /tmp/d.pid); ip netns del s; ip netns del c`

## Fiches liées
- [[DHCP]]
- [[Ports_et_protocoles_courants]]
- [[Journalisation_et_centralisation]]

## Sources
- [S1] *RFC 1034 - Domain Names, Concepts and Facilities*, IETF, version STD 13, 1987-11 — https://www.rfc-editor.org/rfc/rfc1034.txt
- [S2] *RFC 4033 - DNS Security Introduction and Requirements*, IETF, version Standards Track, 2005-03 — https://www.rfc-editor.org/rfc/rfc4033.txt
- [S3] *RFC 7858 - DNS over TLS*, IETF, version Standards Track, 2016-05 — https://www.rfc-editor.org/rfc/rfc7858.txt
- [S4] *RFC 8484 - DNS Queries over HTTPS*, IETF, version Standards Track, 2018-10 — https://www.rfc-editor.org/rfc/rfc8484.txt
- [S5] *SP 800-81r3 - Secure Domain Name System (DNS) Deployment Guide*, NIST, version Rev. 3, 2026-03 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-81r3.pdf
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
