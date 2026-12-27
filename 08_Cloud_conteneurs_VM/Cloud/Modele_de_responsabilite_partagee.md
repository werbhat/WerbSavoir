---
id: SAV-08-001
titre: Modèle de responsabilité partagée dans le cloud
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Cloud
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "The NIST Definition of Cloud Computing (SP 800-145)"
    organisme: NIST
    version: "originale"
    date: 2011-09
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf
  - titre: "Shared responsibility in the cloud"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Modèle de responsabilité partagée dans le cloud

## L'essentiel en 3 lignes
- Dans le cloud, la sécurité se partage entre le fournisseur et le client : aucun des deux ne couvre tout [S1].
- Le fournisseur sécurise toujours l'infrastructure physique ; le client garde toujours ses données et ses identités.
- La part gérée par le client diminue du SaaS vers l'IaaS, mais ne disparaît jamais.

## Fonctionnement
Le NIST définit le calcul en nuage par cinq caractéristiques essentielles (libre-service à la demande, accès réseau large, mutualisation des ressources, élasticité rapide, service mesuré) et trois modèles de service : IaaS (infrastructure), PaaS (plateforme) et SaaS (logiciel) [S1].
Dans le modèle de responsabilité partagée documenté par les fournisseurs, le fournisseur assure toujours la sécurité physique des centres de données, du réseau physique et de l'hyperviseur ; le client garde toujours la responsabilité de ses données, de ses points d'accès (postes, mobiles) et de la gestion de ses comptes et accès [S2]. Entre les deux, la part gérée par chacun varie selon le modèle : en IaaS le client configure l'essentiel du réseau et des systèmes, en PaaS le fournisseur gère le système d'exploitation et le temps d'exécution, en SaaS il gère l'essentiel de l'application [S2].

## Risques et attaques
- Croire qu'un fournisseur cloud réputé dispense le client de configurer la sécurité de son propre périmètre (avis).
- Confusion sur qui corrige quoi après un incident (patch de l'OS en IaaS : au client) (recommandation).
- Données et identités laissées sans contrôle d'accès car « c'est la responsabilité du cloud » (norme : toujours la responsabilité du client selon tous les fournisseurs).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Documenter par écrit, pour chaque service cloud utilisé, qui fait quoi (matrice RACI) | Essentiel | Recommandation | [S2] |
| Les données, les identités et les points d'accès restent toujours de la responsabilité du client | Essentiel | Recommandation | [S2] |
| Vérifier la couverture contractuelle (SLA) de sécurité propre à chaque service souscrit | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (exercice de lecture et de classement, pas d'infrastructure cloud réelle nécessaire).

```bash
# Exercice sur table : pour un service IaaS (machine virtuelle louée), un PaaS
# (base de données managée) et un SaaS (messagerie en ligne), lister qui gère :
# le réseau physique, l'hyperviseur, le système d'exploitation, l'application,
# les données, les comptes utilisateurs.
```

Question : pour une base de données managée (PaaS), qui applique les correctifs du moteur de base de données, et qui est responsable des droits d'accès aux tables ?

## Fiches liées
- [[Identites_et_acces_dans_le_cloud]]
- [[SecNumCloud_a_quoi_ca_sert]]
- [[Docker_bonnes_pratiques]]
- [[Durcir_Exchange_Online]]

## Sources
- [S1] *The NIST Definition of Cloud Computing (SP 800-145)*, NIST, version originale, 2011-09 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf
- [S2] *Shared responsibility in the cloud*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility
