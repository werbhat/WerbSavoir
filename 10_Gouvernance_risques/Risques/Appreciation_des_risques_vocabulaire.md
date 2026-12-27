---
id: SAV-10-005
titre: Appréciation des risques : vocabulaire
domaine: 10_Gouvernance_risques
sous_domaine: Risques
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Le guide de l'homologation de sécurité des systèmes d'information"
    organisme: ANSSI
    version: "2.2"
    date: 2026-03
    url: https://messervices.cyber.gouv.fr/documents-guides/guide-homologation-securite-web-04-2025.pdf
  - titre: "Guide for Conducting Risk Assessments (SP 800-30 Rev. 1)"
    organisme: NIST
    version: "Revision 1"
    date: 2012-09
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-30r1.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Appréciation des risques : vocabulaire

## L'essentiel en 3 lignes
- Un **risque** combine un événement redouté et un scénario de menaces ; son niveau dépend de sa gravité et de sa vraisemblance [S1].
- La **vraisemblance** (ou probabilité) et la **gravité** (impact) sont les deux axes classiques d'évaluation d'un risque.
- Une **condition prédisposante** est une faiblesse structurelle de l'organisation qui augmente la probabilité ou l'impact d'un risque, sans être elle-même une vulnérabilité technique [S2].

## Fonctionnement
Le guide de l'homologation de l'ANSSI rappelle qu'un risque est la combinaison d'un événement redouté et d'un scénario de menaces, et que son niveau s'apprécie selon sa gravité et sa vraisemblance [S1]. Le guide NIST SP 800-30 détaille les facteurs de risque : menace, vulnérabilité, impact, vraisemblance (likelihood) et condition prédisposante [S2]. Une condition prédisposante existe au sein de l'organisation, d'une mission ou métier, ou d'un environnement opérationnel, et contribue à la probabilité qu'une menace produise un effet indésirable, par exemple une architecture réseau structurellement exposée [S2].
Dans la méthode EBIOS Risk Manager, cette logique se traduit par l'« événement redouté » (atelier 1) et le « scénario de risque », combinant une source de risque, un chemin d'attaque et une gravité estimée.

## Risques et attaques
- Évaluer un risque uniquement par sa gravité, sans tenir compte de sa vraisemblance (avis).
- Confondre une vulnérabilité technique ponctuelle avec une condition prédisposante structurelle, qui demande un traitement différent (avis, d'après NIST SP 800-30).
- Utiliser des échelles de gravité et de vraisemblance incohérentes d'une analyse à l'autre dans la même organisation (recommandation).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Évaluer tout risque selon ses deux axes : vraisemblance et gravité | Essentiel | Recommandation | [S2] |
| Définir des échelles de vraisemblance et de gravité communes à l'organisation avant l'analyse | Essentiel | Recommandation | [S2] |
| Distinguer condition prédisposante (structurelle) et vulnérabilité (ponctuelle) dans le traitement du risque | Renforcé | Avis | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (exercice de vocabulaire, pas d'exercice technique).

```bash
# Pas de commande : exercice de classement — pour trois situations données
# (mot de passe faible sur un compte, absence de cloisonnement réseau,
# sauvegardes non testées), identifier laquelle est une condition
# prédisposante structurelle plutôt qu'une vulnérabilité ponctuelle.
```

Question : en quoi une « absence de cloisonnement réseau » est-elle plutôt une condition prédisposante qu'une vulnérabilité technique isolée ?

## Fiches liées
- [[EBIOS_Risk_Manager]]
- [[Guide_d_hygiene_ANSSI]]

## Sources
- [S1] *Le guide de l'homologation de sécurité des systèmes d'information*, ANSSI, version 2.2, 2026-03 — https://messervices.cyber.gouv.fr/documents-guides/guide-homologation-securite-web-04-2025.pdf
- [S2] *Guide for Conducting Risk Assessments (SP 800-30 Rev. 1)*, NIST, version Revision 1, 2012-09 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-30r1.pdf
