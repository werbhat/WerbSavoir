---
id: SAV-10-007
titre: Politique de sécurité des systèmes d'information (PSSI)
domaine: 10_Gouvernance_risques
sous_domaine: Pratiques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Le guide de l'homologation de sécurité des systèmes d'information"
    organisme: ANSSI
    version: "2.2"
    date: 2026-03
    url: https://messervices.cyber.gouv.fr/documents-guides/guide-homologation-securite-web-04-2025.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Référentiel Cyber France (ReCyF), document de travail"
    organisme: ANSSI
    version: "2.5"
    date: 2026-03-17
    url: https://messervices.cyber.gouv.fr/documents-ressources/20260317_NIS_V2_ReCyF_v2.5.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Politique de sécurité des systèmes d'information (PSSI)

## L'essentiel en 3 lignes
- La PSSI décrit la stratégie de l'organisation en matière de sécurité des systèmes d'information [S1].
- Le dirigeant l'approuve ; elle est revue au moins une fois par an [S3].
- Elle se décline en politiques plus précises (accès, sauvegarde, etc.) selon les besoins [S3].

## Fonctionnement
Le guide de l'homologation de l'ANSSI définit la politique de sécurité des systèmes d'information (PSSI) comme le document qui décrit la stratégie de l'organisation en matière de sécurité des systèmes d'information ; elle doit être disponible, à jour et révisée après chaque changement majeur [S1].
Le Référentiel Cyber France (ReCyF, document de travail) propose un contenu minimal : gouvernance, rôles et responsabilités (internes et prestataires), orientations stratégiques, engagement du dirigeant à assurer la sécurité et à respecter les obligations légales, exigences propres au secteur. Le dirigeant approuve la PSSI, qui est revue au moins une fois par an et déclinée au besoin en politiques plus précises [S3].

## Risques et attaques
- Absence de PSSI écrite, la sécurité reposant uniquement sur des pratiques informelles non documentées (recommandation).
- PSSI rédigée une fois puis jamais révisée malgré l'évolution du système d'information ou des menaces (avis).
- PSSI méconnue du personnel, qui ne sait pas à qui se référer pour les questions de sécurité (avis, lié à la mesure 39 du guide d'hygiène) [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Rédiger une PSSI formalisant stratégie, responsabilités et périmètre de sécurité | Essentiel | Recommandation | [S1] |
| Faire approuver la PSSI par le dirigeant, la revoir chaque année et après tout changement majeur | Essentiel | Recommandation | [S3][S1] |
| Faire connaître la PSSI et le référent sécurité à l'ensemble du personnel | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (exercice rédactionnel, pas d'exercice technique).

```bash
# Pas de commande : exercice rédactionnel — rédiger en cinq lignes les
# objectifs et le périmètre d'une PSSI pour une petite structure fictive
# (par exemple une association disposant d'un site web et d'un intranet).
```

Question : pourquoi l'approbation du dirigeant est-elle demandée, et pas seulement celle du responsable informatique ?

## Fiches liées
- [[Guide_d_hygiene_ANSSI]]
- [[Sensibilisation_des_utilisateurs]]

## Sources
- [S1] *Le guide de l'homologation de sécurité des systèmes d'information*, ANSSI, version 2.2, 2026-03 — https://messervices.cyber.gouv.fr/documents-guides/guide-homologation-securite-web-04-2025.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S3] *Référentiel Cyber France (ReCyF), document de travail*, ANSSI, version 2.5, 2026-03-17 — https://messervices.cyber.gouv.fr/documents-ressources/20260317_NIS_V2_ReCyF_v2.5.pdf
