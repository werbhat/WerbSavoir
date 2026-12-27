---
id: SAV-10-006
titre: Guide d'hygiène ANSSI
domaine: 10_Gouvernance_risques
sous_domaine: Pratiques
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Guide d'hygiène ANSSI

## L'essentiel en 3 lignes
- Le guide d'hygiène informatique de l'ANSSI liste 42 mesures de base, en deux niveaux « standard » et « renforcé » [S1].
- Il sert de référence aux niveaux Essentiel et Renforcé utilisés dans WerbSavoir (voir [[Niveaux_et_statuts]]).
- Les mesures sont organisées en dix familles, de « sensibiliser et former » à « pour aller plus loin » [S1].

## Fonctionnement
Le guide d'hygiène informatique (version 2.0, septembre 2017) regroupe 42 mesures en dix familles : sensibiliser et former ; connaître le système d'information ; authentifier et contrôler les accès ; sécuriser les postes ; sécuriser le réseau ; sécuriser l'administration ; gérer le nomadisme ; maintenir le système d'information à jour ; superviser, auditer, réagir ; et une dixième famille « pour aller plus loin », qui recommande notamment l'analyse de risques formalisée (méthode EBIOS) et l'usage de produits et prestataires qualifiés par l'ANSSI [S1]. Chaque mesure porte un niveau, « standard » (niveau de base attendu) ou « renforcé » (niveau supérieur, par exemple les audits de sécurité réguliers, au moins annuels) [S1].
Ce guide est la source directe des niveaux « Essentiel » et « Renforcé » de WerbSavoir : une mesure « standard » du guide correspond typiquement au niveau Essentiel, une mesure « renforcé » au niveau Renforcé (voir [[Niveaux_et_statuts]] pour la correspondance complète).

## Risques et attaques
- Appliquer les mesures « standard » en pensant avoir couvert tous les risques, sans envisager les mesures « renforcé » propres au contexte (avis).
- Ignorer la dixième famille « pour aller plus loin » (analyse de risques, produits qualifiés), pourtant utile au-delà des bases (recommandation).
- Oublier qu'un référent en sécurité des systèmes d'information doit être désigné et connu de tous (mesure 39, standard) [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Couvrir au minimum les mesures « standard » des dix familles du guide | Essentiel | Norme | [S1] |
| Désigner un référent en sécurité des systèmes d'information, connu du personnel | Essentiel | Recommandation | [S1] |
| Réaliser des audits de sécurité réguliers, au moins annuels | Renforcé | Recommandation | [S1] |
| Mener une analyse de risques formelle (méthode EBIOS) au-delà des bonnes pratiques | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (démarche d'audit organisationnel, pas d'exercice technique).

```bash
# Pas de commande : exercice d'auto-évaluation — pour chacune des dix
# familles du guide d'hygiène, indiquer si l'organisation couvre au moins
# les mesures « standard » (outil de suivi fourni en fin de guide).
```

Question : pourquoi le guide distingue-t-il un référent en sécurité (mesure 39) d'un RSSI à part entière, et dans quel cas le référent devient-il son relais ?

## Fiches liées
- [[Appreciation_des_risques_vocabulaire]]
- [[Politique_de_securite_PSSI]]
- [[Sensibilisation_des_utilisateurs]]
- [[Gestion_des_fournisseurs]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
