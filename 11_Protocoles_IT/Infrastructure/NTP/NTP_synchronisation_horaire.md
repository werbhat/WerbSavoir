---
id: SAV-11-004
titre: NTP : synchronisation de l'heure
domaine: 11_Protocoles_IT
sous_domaine: Infrastructure/NTP
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 5905 - Network Time Protocol Version 4"
    organisme: IETF
    version: "Standards Track"
    date: 2010-06
    url: https://www.rfc-editor.org/rfc/rfc5905.txt
  - titre: "RFC 8915 - Network Time Security"
    organisme: IETF
    version: "Standards Track"
    date: 2020-09
    url: https://www.rfc-editor.org/rfc/rfc8915.txt
  - titre: "Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)"
    organisme: ANSSI
    version: "1.0"
    date: 2016-06-24
    url: https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# NTP : synchronisation de l'heure

## L'essentiel en 3 lignes
- **NTP** synchronise les horloges des machines [S1].
- Sans heure commune, les journaux ne peuvent pas être recoupés [S3].
- **NTS** ajoute l'authentification du serveur de temps [S2].

## Fonctionnement
Les serveurs sont organisés en niveaux (*strates*) : la strate 1 est reliée à une horloge de référence, chaque niveau suivant se synchronise sur le précédent [S1]. NTP utilise UDP, port 123.

## Risques et attaques
- **Heure faussée** par une réponse falsifiée : journaux incohérents, certificats jugés à tort valides ou expirés (avis).
- **Source non authentifiée** : NTS répond à ce besoin [S2].
- **Serveur exposé** réutilisé pour des attaques par déni de service (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Synchroniser automatiquement, si possible sur plusieurs sources internes (R45) | Essentiel | Recommandation | [S3] |
| Faire passer la synchronisation des équipements réseau par le réseau d'administration (R46) | Renforcé | Recommandation | [S3] |
| Horodater les événements journalisés (R47) | Essentiel | Recommandation | [S3] |
| Authentifier les sources de temps externes avec NTS | Renforcé | Avis | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `chrony`.

```bash
ip netns add s; ip netns add c
ip link add eth0 netns s type veth peer name eth0 netns c
ip -n s addr add 10.0.0.1/24 dev eth0; ip -n c addr add 10.0.0.20/24 dev eth0
ip -n s link set eth0 up; ip -n c link set eth0 up
printf 'allow 10.0.0.0/24\nlocal stratum 10\npidfile /tmp/c.pid\n' > /tmp/srv.conf
ip netns exec s chronyd -x -u root -f /tmp/srv.conf     # -x : ne touche pas à l'horloge
sleep 2
ip netns exec c chronyd -Q -u root -t 10 'server 10.0.0.1 iburst'   # mesure l'écart sans corriger
```

1. Quel écart est mesuré ? Pourquoi est-il presque nul ici ?
2. Nettoyage : `kill $(cat /tmp/c.pid); ip netns del s; ip netns del c`

## Fiches liées
- [[Journalisation_et_centralisation]]
- [[Ports_et_protocoles_courants]]

## Sources
- [S1] *RFC 5905 - Network Time Protocol Version 4*, IETF, version Standards Track, 2010-06 — https://www.rfc-editor.org/rfc/rfc5905.txt
- [S2] *RFC 8915 - Network Time Security*, IETF, version Standards Track, 2020-09 — https://www.rfc-editor.org/rfc/rfc8915.txt
- [S3] *Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)*, ANSSI, version 1.0, 2016-06-24 — https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
