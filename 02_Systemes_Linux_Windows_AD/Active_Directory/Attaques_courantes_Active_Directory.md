---
id: SAV-02-010
titre: Attaques courantes sur Active Directory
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
  - titre: "Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)"
    organisme: ANSSI
    version: "1.0"
    date: 2022-07-18
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Attaques courantes sur Active Directory

## L'essentiel en 3 lignes
- Les attaquants visent les **secrets réutilisables** et les **droits mal placés** [S1].
- La défense est d'abord architecturale : cloisonner les niveaux [S1].
- Cette fiche décrit les familles pour **se défendre**, sans mode opératoire.

## Fonctionnement
Après un premier accès, l'attaquant cartographie l'annuaire, récupère des secrets en mémoire ou faibles, se déplace, puis vise le Tier 0.

## Risques et attaques
| Famille | Principe | Parade principale |
|---|---|---|
| Réutilisation de condensats ou de tickets | Rejouer un secret volé en mémoire [S1] | Cloisonnement des niveaux |
| Comptes sans pré-authentification | Attaque hors ligne du mot de passe [S1] | R66 |
| Comptes de service faibles | Attaque hors ligne de tickets de service (avis) | Mots de passe longs et aléatoires |
| Certificats faibles | Obtenir des droits par la PKI [S1] | R37 |
| krbtgt compromis | Forger des tickets (avis) | Renouvellement (R41) |
| Délégations et permissions | Chemin de contrôle vers le Tier 0 [S1] | Analyse des chemins (R27) |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Traiter les condensats NTLM et secrets Kerberos en mémoire comme réutilisables (R61) | Renforcé | Recommandation | [S1] |
| Proscrire les certificats faibles donnant accès au Tier 0 (R37) | Élevé | Recommandation | [S1] |
| Interdire la délégation Kerberos à travers les approbations entrantes (R26) | Élevé | Recommandation | [S1] |
| Renouveler le mot de passe krbtgt chaque année (R41) | Renforcé | Recommandation | [S1] |
| Journaliser et surveiller les contrôleurs de domaine | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> **Cadre** : laboratoire isolé, autorisation écrite ; accès frauduleux puni (Code pénal, art. 323-1 et suivants).

Exercice défensif sur un domaine de test : avec les droits d'un simple utilisateur, listez les comptes à privilèges visibles, puis vérifiez que leur activité est journalisée. Aucune extraction de secrets.

## Fiches liées
- [[Modele_d_administration_en_niveaux]]
- [[Kerberos_et_NTLM]]
- [[Journaux_d_evenements_Windows]]
- [[Cadre_legal_et_autorisations]]
- [[Durcissement_AD_CS]]
- [[Guide_BloodHound]]
- [[Catalogue_Pentest_AD_et_mots_de_passe]]

## Sources
- [S1] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
- [S2] *Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)*, ANSSI, version 1.0, 2022-07-18 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
