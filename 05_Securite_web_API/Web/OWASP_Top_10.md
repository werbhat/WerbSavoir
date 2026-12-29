---
id: SAV-05-001
titre: OWASP Top 10 - vue d'ensemble
domaine: 05_Securite_web_API
sous_domaine: Web
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "OWASP Top 10:2025"
    organisme: OWASP
    version: "2025"
    date: 2026-12-26
    url: https://owasp.org/Top10/2025/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OWASP Top 10 : vue d'ensemble

## L'essentiel en 3 lignes
- Liste des **dix catégories de risques** les plus critiques des applications web [S1].
- L'édition en vigueur à la consultation est **2025** [S1].
- C'est un document de sensibilisation, pas une liste exhaustive de contrôles.

## Fonctionnement
| Code | Catégorie 2025 [S1] |
|---|---|
| A01 | Broken Access Control (contrôle d'accès défaillant) |
| A02 | Security Misconfiguration (mauvaise configuration) |
| A03 | Software Supply Chain Failures (chaîne logicielle) |
| A04 | Cryptographic Failures (cryptographie) |
| A05 | Injection |
| A06 | Insecure Design (conception) |
| A07 | Authentication Failures (authentification) |
| A08 | Software or Data Integrity Failures (intégrité) |
| A09 | Security Logging and Alerting Failures (journaux et alertes) |
| A10 | Mishandling of Exceptional Conditions (gestion des erreurs) |

## Risques et attaques
- Traiter le Top 10 comme une case à cocher (avis).
- Ignorer les risques propres à son application (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser le Top 10 pour former et orienter les revues | Essentiel | Recommandation | [S1] |
| Vérifier le contrôle d'accès côté serveur à chaque requête | Essentiel | Avis | — |
| Compléter par une analyse de risques propre à l'application | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*


## Exercice pratique en lab isolé
> Sur une application **volontairement vulnérable**, installée en local (par exemple OWASP Juice Shop), jamais sur un site tiers.

1. Choisissez une catégorie et expliquez-la avec un exemple observé.
2. Proposez la correction.

## Fiches liées
- [[Injections_SQL_et_commandes]]
- [[XSS_et_CSP]]
- [[Sessions_et_cookies]]
- [[OWASP_API_Security_Top_10]]
- [[Catalogue_Pentest_web_et_vulnerabilites]]

## Sources
- [S1] *OWASP Top 10:2025*, OWASP, version 2025, 2026-12-26 — https://owasp.org/Top10/2025/
