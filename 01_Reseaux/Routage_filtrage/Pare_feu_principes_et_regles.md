---
id: SAV-01-008
titre: Pare-feu : principes et règles
domaine: 01_Reseaux
sous_domaine: Routage_filtrage
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Définition d'une politique de filtrage réseau d'un pare-feu (DAT-NT-006)"
    organisme: ANSSI
    version: "1.0"
    date: 2013-03-30
    url: https://messervices.cyber.gouv.fr/documents-guides/NP_Politique_pare_feu_NoteTech.pdf
  - titre: "SP 800-41 Rev. 1 - Guidelines on Firewalls and Firewall Policy"
    organisme: NIST
    version: "Rev. 1"
    date: 2009-09
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-41r1.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Pare-feu : principes et règles

## L'essentiel en 3 lignes
- Un pare-feu filtre les flux selon une **politique** : des règles ordonnées.
- Principe de base : **tout ce qui n'est pas explicitement autorisé est interdit** [S1] [S2].
- Les règles se documentent, se testent et se relisent régulièrement.

## Fonctionnement
- Un filtrage **à états** suit les connexions : la réponse à un flux autorisé est acceptée sans règle dédiée.
- Les règles sont évaluées dans l'ordre : leur organisation compte.
- La note ANSSI propose d'ordonner la politique ainsi : accès au pare-feu lui-même, flux émis par le pare-feu, protection du pare-feu, flux métiers, règles « antiparasites », puis interdiction finale journalisée [S1].

## Risques et attaques
- **Règles trop larges** (« tout vers tout ») : le pare-feu ne filtre plus rien.
- **Règles obsolètes** qui s'accumulent et ouvrent des accès oubliés.
- **Flux implicites** ajoutés par le produit, invisibles dans la politique [S1].
- **Pare-feu exposé** : son interface d'administration doit être protégée [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Terminer la politique par une règle d'interdiction explicite et journalisée (R6) | Essentiel | Recommandation | [S1] |
| Bloquer par défaut le trafic entrant non expressément autorisé | Essentiel | Recommandation | [S2] |
| Ajouter une règle protégeant le pare-feu contre les flux non légitimes (R3) | Essentiel | Recommandation | [S1] |
| Désactiver les flux implicites quand c'est possible (R11) | Renforcé | Recommandation | [S1] |
| Documenter la gestion de la politique et la tester après mise en œuvre (R13, R14) | Essentiel | Recommandation | [S1] |
| Relire la politique au moins une fois par an, voire deux (R15) | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Les deux documents sont anciens (2013 et 2009). Leurs principes restent utilisés ; aucune version plus récente n'a été trouvée lors de la vérification.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `nftables`, `python3`, `curl`.

```bash
ip netns add client; ip netns add srv
ip link add c0 netns client type veth peer name s0 netns srv
ip -n client addr add 10.0.0.1/24 dev c0; ip -n srv addr add 10.0.0.2/24 dev s0
ip -n client link set c0 up; ip -n srv link set s0 up
ip netns exec srv python3 -m http.server 80 >/dev/null 2>&1 &
ip netns exec srv python3 -m http.server 8080 >/dev/null 2>&1 &
sleep 1
ip netns exec srv nft -f - <<'R'
table inet filtre {
  chain entree {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    tcp dport 80 accept
    log prefix "refus: " counter drop
  }
}
R
ip netns exec client curl -s -m 3 -o /dev/null -w "%{http_code}\n" http://10.0.0.2/       # 200
ip netns exec client curl -s -m 3 -o /dev/null -w "%{http_code}\n" http://10.0.0.2:8080/  # 000 : bloqué
ip netns exec srv nft list ruleset
```

1. Que montre le compteur de la dernière règle ?
2. Pourquoi le `ping` échoue-t-il aussi ? Quelle règle faudrait-il pour l'autoriser ?
3. Nettoyage : `kill %1 %2; ip netns del client; ip netns del srv`

## Fiches liées
- [[Segmentation_et_zones]]
- [[NAT]]
- [[Ports_et_protocoles_courants]]
- [[Journalisation_et_centralisation]]

## Sources
- [S1] *Définition d'une politique de filtrage réseau d'un pare-feu (DAT-NT-006)*, ANSSI, version 1.0, 2013-03-30 — https://messervices.cyber.gouv.fr/documents-guides/NP_Politique_pare_feu_NoteTech.pdf
- [S2] *SP 800-41 Rev. 1 - Guidelines on Firewalls and Firewall Policy*, NIST, version Rev. 1, 2009-09 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-41r1.pdf
