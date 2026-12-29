---
id: SAV-01-007
titre: Spanning Tree - risques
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
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Spanning Tree : risques

## L'essentiel en 3 lignes
- **Spanning Tree** supprime les boucles d'un réseau qui a des liens redondants [S1].
- Ses messages (**BPDU**) ne sont pas à accepter depuis un poste utilisateur.
- La protection usuelle sur les ports des postes s'appelle **BPDU Guard**.

## Fonctionnement
Les commutateurs élisent une **racine** au moyen de trames BPDU, puis calculent un arbre sans boucle : les liens en trop sont bloqués [S1]. MSTP est la version normalisée ; PVST est une variante de Cisco. Du point de vue de la sécurité, la note de l'ANSSI ne fait pas de différence entre ces versions [S1].

## Risques et attaques
L'élection de la racine peut être attaquée depuis une machine du même domaine de diffusion [S1] :
- **Écoute** : se déclarer racine pour faire passer le trafic par soi ;
- **Déni de service** : provoquer sans cesse de nouvelles élections, panne difficile à diagnostiquer.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protéger les ports d'accès contre les BPDU, avec BPDU Guard (R39) | Renforcé | Recommandation | [S1] |
| Activer le mode *portfast* ou *edge* uniquement sur les ports des postes, jamais entre commutateurs (R40) | Renforcé | Recommandation | [S1] |
| Prévoir un contrôle des tempêtes de trames, avec des seuils testés (R41) | Renforcé | Recommandation | [S1] |
| Choisir et documenter le commutateur racine plutôt que de le laisser au hasard | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`. Deux ponts reliés par deux câbles forment une boucle.

```bash
ip netns add s
ip -n s link add br1 type bridge stp_state 1
ip -n s link add br2 type bridge stp_state 1
for k in a b; do
  ip -n s link add ${k}1 type veth peer name ${k}2
  ip -n s link set ${k}1 master br1; ip -n s link set ${k}2 master br2
  ip -n s link set ${k}1 up; ip -n s link set ${k}2 up
done
ip -n s link set br1 up; ip -n s link set br2 up
sleep 35
ip netns exec s bridge link show          # un des ports est en état « blocking »
ip -n s -d link show br1 | grep -oE "designated_root [^ ]+"
```

1. Quel port est bloqué, et pourquoi faut-il en bloquer un ?
2. Qui est la racine, et comment a-t-elle été choisie ?
3. Nettoyage : `ip netns del s`

## Fiches liées
- [[Securite_des_switchs]]
- [[VLAN_et_trunk_802_1Q]]

## Sources
- [S1] *Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)*, ANSSI, version 1.0, 2016-06-24 — https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
