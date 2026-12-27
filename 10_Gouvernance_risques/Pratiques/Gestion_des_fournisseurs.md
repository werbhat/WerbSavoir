---
id: SAV-10-009
titre: Gestion des fournisseurs et de l'infogérance
domaine: 10_Gouvernance_risques
sous_domaine: Pratiques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Cybersecurity Supply Chain Risk Management Practices (SP 800-161 Rev. 1)"
    organisme: NIST
    version: "Revision 1, mise à jour 2024-11-01"
    date: 2022-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-161r1-upd1.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Gestion des fournisseurs et de l'infogérance

## L'essentiel en 3 lignes
- Externaliser son système d'information (infogérance, cloud) déplace une partie du risque chez un prestataire, sans le faire disparaître [S1].
- Les exigences de sécurité envers le prestataire doivent être précisées avant la contractualisation, pas après [S1].
- La gestion des risques de la chaîne d'approvisionnement logicielle et matérielle (C-SCRM) s'opère à plusieurs niveaux de l'organisation [S2].

## Fonctionnement
Le guide d'hygiène de l'ANSSI recommande, avant toute externalisation, d'évaluer les risques propres à l'infogérance (maîtrise du système d'information, actions à distance, hébergement mutualisé) et d'imposer au prestataire une liste d'exigences précises : réversibilité du contrat, réalisation d'audits, sauvegarde et restitution des données dans un format ouvert, maintien à niveau de la sécurité dans le temps ; ces engagements sont formalisés par un plan d'assurance sécurité (PAS) prévu dans l'appel d'offre [S1]. Le guide NIST SP 800-161 Rev. 1 situe la gestion des risques de chaîne d'approvisionnement cybersécurité (C-SCRM) à trois niveaux de l'organisation (stratégique, métier/processus, opérationnel/système), chaque niveau produisant et utilisant des documents adaptés à son périmètre de décision [S2].

## Risques et attaques
- Contractualiser avec un prestataire sans exigences de sécurité écrites, découvertes seulement après un incident (recommandation).
- Recours à des solutions non maîtrisées (par exemple hébergement cloud non qualifié) pour des informations sensibles, hors du cadre de l'infogérance classique (recommandation) [S1].
- Gestion des risques fournisseurs limitée au niveau opérationnel, sans remontée au niveau stratégique de l'organisation (avis, d'après [S2]).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Exiger un plan d'assurance sécurité (PAS) formalisant les engagements du prestataire | Renforcé | Recommandation | [S1] |
| Prévoir la réversibilité du contrat et la restitution des données dans un format ouvert | Renforcé | Recommandation | [S1] |
| Auditer régulièrement le prestataire selon le périmètre externalisé | Renforcé | Recommandation | [S1] |
| Faire remonter les risques fournisseurs significatifs jusqu'au niveau stratégique de l'organisation | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (démarche contractuelle, pas d'exercice technique).

```bash
# Pas de commande : exercice de rédaction — lister cinq exigences de
# sécurité minimales à inclure dans un appel d'offre d'infogérance
# (réversibilité, audits, format des données restituées, etc.).
```

Question : pourquoi le guide d'hygiène ANSSI ne considère-t-il pas l'hébergement dans le cloud comme relevant du cadre classique de l'infogérance ?

## Fiches liées
- [[Guide_d_hygiene_ANSSI]]
- [[Modele_de_responsabilite_partagee]]
- [[Dependances_et_chaine_d_approvisionnement]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *Cybersecurity Supply Chain Risk Management Practices (SP 800-161 Rev. 1)*, NIST, version Revision 1, mise à jour 2024-11-01, 2022-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-161r1-upd1.pdf
