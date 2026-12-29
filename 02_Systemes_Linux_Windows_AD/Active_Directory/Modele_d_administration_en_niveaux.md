---
id: SAV-02-008
titre: Modèle d'administration en niveaux (tiering)
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Active_Directory
niveau: Élevé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2023-10-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Modèle d'administration en niveaux (tiering)

## L'essentiel en 3 lignes
- On cloisonne les ressources en **niveaux** (Tier 0, 1, 2) selon leur sensibilité [S1].
- Un secret d'un niveau élevé ne doit pas se retrouver sur un niveau inférieur [S1].
- La priorité est le **Tier 0** : l'annuaire et tout ce qui le contrôle [S1].

## Fonctionnement
Tier 0 : contrôleurs de domaine et tout ce qui peut les contrôler. Tier 1 : serveurs et applications. Tier 2 : postes de travail. Chaque niveau a ses comptes, ses postes et ses méthodes d'administration [S1].

## Risques et attaques
- Administrateur du domaine qui ouvre une session sur un poste : secret récupérable [S1].
- Outil de gestion centralisé présent partout qui relie les niveaux [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Adopter un modèle de gestion des accès privilégiés (R1) | Renforcé | Recommandation | [S1] |
| Catégoriser les ressources, comptes compris, dans les niveaux (R7) | Renforcé | Recommandation | [S1] |
| Ne pas créer de chemin entre niveaux par les comptes et postes d'administration (R8) | Élevé | Recommandation | [S1] |
| Proscrire ou encadrer les droits de Tier 0 pour administrer les Tiers 1 et 2 (R12) | Élevé | Recommandation | [S1] |
| Limiter les agents de gestion centralisée sur le Tier 0 (R48) | Élevé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Exercice sur table.

1. Listez dix ressources et comptes de votre lab et affectez-les à un Tier.
2. Repérez un chemin qui permet de monter d'un Tier 2 vers le Tier 0 (compte commun, outil de déploiement, sauvegarde, hyperviseur).
3. Proposez la coupure.

## Fiches liées
- [[Comptes_a_privileges]]
- [[Fondamentaux_Active_Directory]]
- [[Bastion_d_administration]]
- [[Securite_des_hyperviseurs]]
- [[GPO_de_securite]]
- [[BitLocker]]
- [[Guide_RSAT]]
- [[Guide_BloodHound]]

## Sources
- [S1] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
