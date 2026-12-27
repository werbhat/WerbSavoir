---
id: SAV-08-002
titre: Identités et accès dans le cloud
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Cloud
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Security best practices in IAM"
    organisme: AWS
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Identités et accès dans le cloud

## L'essentiel en 3 lignes
- Dans le cloud, l'identité remplace le périmètre réseau comme première ligne de défense.
- Les comptes humains doivent utiliser une fédération avec authentification multifacteur, jamais des clés statiques [S1].
- Les charges de travail (applications, fonctions) doivent utiliser des identifiants temporaires, pas des secrets codés en dur [S1].

## Fonctionnement
AWS recommande que les utilisateurs humains accèdent au cloud via une fédération avec un fournisseur d'identité externe, obtenant des identifiants temporaires plutôt que des clés d'accès durables, et que l'authentification multifacteur soit exigée [S1]. De même, les charges de travail (applications, machines, fonctions) doivent utiliser des rôles avec identifiants temporaires plutôt que des identifiants à long terme intégrés au code [S1].
Le principe de moindre privilège s'applique aussi aux politiques d'accès cloud : partir des politiques gérées par le fournisseur puis les restreindre à l'usage réel, limiter les accès entre comptes et vérifier régulièrement les permissions inutilisées [S1].

## Risques et attaques
- Clé d'accès à long terme stockée dans le code source ou une image de conteneur (norme : AWS la déconseille explicitement).
- Compte racine (root) du fournisseur cloud utilisé pour les tâches courantes au lieu d'un compte nommé (recommandation).
- Politiques d'accès trop larges (« *:* ») jamais révisées après la mise en production (recommandation).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentification multifacteur obligatoire pour tout accès humain au cloud | Essentiel | Recommandation | [S1] |
| Identifiants temporaires (rôles) pour les charges de travail, jamais de secret en dur | Essentiel | Recommandation | [S1] |
| Revue régulière des permissions et suppression des accès inutilisés | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (revue de configuration ; nécessite un compte cloud de test, hors laboratoire isolé générique).

```bash
# Pas de commande générique multi-fournisseur : exercice de lecture des
# recommandations AWS IAM citées en source, à comparer avec la configuration
# d'un compte cloud de formation (sandbox fournisseur), jamais un compte réel.
```

Question : pourquoi un identifiant temporaire (rôle assumé) est-il préférable à une clé d'accès statique pour une charge de travail automatisée ?

## Fiches liées
- [[Journaux_du_cloud]]
- [[Modele_de_responsabilite_partagee]]
- [[SSO_SAML_OpenID_Connect]]
- [[Comptes_a_privileges]]

## Sources
- [S1] *Security best practices in IAM*, AWS, version consultée le 2026-12-26, 2026-12-26 — https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
