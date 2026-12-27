---
id: SAV-10-004
titre: EBIOS Risk Manager
domaine: 10_Gouvernance_risques
sous_domaine: Risques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "La méthode EBIOS Risk Manager (page de présentation, copie archivée le 2026-12-11)"
    organisme: ANSSI (via Internet Archive)
    version: "page"
    date: 2026-12-11
    url: https://web.archive.org/web/20261211192326/https://cyber.gouv.fr/securisation/analyse-des-risques/methode-ebios-rm/
  - titre: "La méthode EBIOS Risk Manager - Le guide (ANSSI-PA-048), copie hébergée par un tiers"
    organisme: ANSSI (copie silexo.fr)
    version: "1.5"
    date: 2024-09
    url: https://silexo.fr/uploads/20240901_Guide-EBIOS-RM-V1.5.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# EBIOS Risk Manager

## L'essentiel en 3 lignes
- EBIOS Risk Manager est la méthode française de référence pour apprécier et traiter les risques numériques [S1].
- Elle combine un **socle de sécurité** (conformité) et des **scénarios** d'attaque ciblée [S1].
- Elle se déroule en **cinq ateliers**, avec un cycle stratégique et un cycle opérationnel [S1] [S2].

## Fonctionnement
| Atelier | Question | Résultat |
|---|---|---|
| 1. Cadrage et socle | Que protège-t-on, et que craint-on ? | Missions, **valeurs métier**, biens supports, événements redoutés et leur **gravité**, écarts au socle |
| 2. Sources de risque | Qui attaquerait, et dans quel but ? | Couples source de risque / objectif visé (**SR/OV**) retenus |
| 3. Scénarios stratégiques | Par quel chemin, y compris via un partenaire ? | Cartographie de l'écosystème, chemins d'attaque, gravité |
| 4. Scénarios opérationnels | Techniquement, comment ? | Modes opératoires sur les biens supports, **vraisemblance** |
| 5. Traitement du risque | Que fait-on ? | Synthèse, plan de traitement, risques résiduels, suivi |

Source : [S1].

**Le fil à retenir** : la gravité vient des ateliers 1 et 3, la vraisemblance de l'atelier 4. Un scénario de risque associe un chemin d'attaque et son scénario opérationnel ; son niveau résulte des deux [S2].

**Deux cycles** [S2] : le cycle stratégique revoit toute l'étude ; le cycle opérationnel reprend les scénarios opérationnels après des incidents, de nouvelles vulnérabilités ou de nouveaux modes opératoires. Pour une homologation, le guide cite couramment **trois ans** et **un an**.

**Participants** : direction, RSSI et DSI pour les ateliers 1 et 5 ; métiers, achats ou juridique et architectes pour l'atelier 3 ; un spécialiste en cybersécurité si besoin pour les ateliers 3 et 4 [S1].

**Vocabulaire** : « valeurs métier » remplace les « biens essentiels » d'EBIOS 2010 [S2].

## Risques et attaques
- Sauter le socle : les scénarios ciblés ont peu d'intérêt si l'hygiène de base manque (avis).
- Oublier l'écosystème : les attaques passent de plus en plus par les partenaires et fournisseurs [S1].
- Multiplier les scénarios : l'étude devient illisible ; retenir les plus pertinents.
- Laisser la direction hors de l'atelier 5 : personne n'accepte alors les risques résiduels (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mener une analyse de risques formelle (mesure 41 du guide d'hygiène) | Renforcé | Recommandation | [S3] |
| Évaluer le socle avant de construire les scénarios | Renforcé | Recommandation | [S1] |
| Faire participer la direction au cadrage et au traitement | Renforcé | Recommandation | [S1] |
| Fixer dès l'atelier 1 la durée des deux cycles | Renforcé | Recommandation | [S2] |
| Faire valider le plan de traitement par une autorité désignée | Renforcé | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
Exercice sur table, sans commande. Cas fictif : un cabinet médical et son logiciel d'agenda en ligne, hébergé par un prestataire.

1. **Atelier 1** : citez une valeur métier, un bien support, un événement redouté et sa gravité de 1 à 4.
2. **Atelier 2** : proposez un couple SR/OV.
3. **Atelier 3** : tracez un chemin d'attaque qui passe par le prestataire.
4. **Atelier 4** : décrivez-le en trois étapes techniques et estimez sa vraisemblance de 1 à 4.
5. **Atelier 5** : choisissez deux mesures et nommez le risque résiduel.

*Exemple : prise de rendez-vous / serveur de l'agenda / agenda indisponible une semaine (3) ; groupe criminel / rançon ; compte de maintenance du prestataire ; hameçonnage, connexion à distance, chiffrement (3) ; authentification multifacteur et sauvegarde hors ligne ; résiduel : arrêt d'une journée.*

## Fiches liées
- [[Appreciation_des_risques_vocabulaire]]
- [[Guide_d_hygiene_ANSSI]]
- [[Gestion_des_fournisseurs]]
- [[MITRE_ATT_CK]]

## Sources
- [S1] *La méthode EBIOS Risk Manager (page de présentation, copie archivée le 2026-12-11)*, ANSSI (via Internet Archive), version page, 2026-12-11 — https://web.archive.org/web/20261211192326/https://cyber.gouv.fr/securisation/analyse-des-risques/methode-ebios-rm/
- [S2] *La méthode EBIOS Risk Manager - Le guide (ANSSI-PA-048), copie hébergée par un tiers*, ANSSI (copie silexo.fr), version 1.5, 2024-09 — https://silexo.fr/uploads/20240901_Guide-EBIOS-RM-V1.5.pdf
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
