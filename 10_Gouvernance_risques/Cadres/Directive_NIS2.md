---
id: SAV-10-002
titre: Directive NIS2
domaine: 10_Gouvernance_risques
sous_domaine: Cadres
niveau: Essentiel
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-26
sources:
  - titre: "Directive (UE) 2022/2555 (NIS 2)"
    organisme: Union européenne (Office des publications)
    version: "JO L 333"
    date: 2022-12-14
    url: http://publications.europa.eu/resource/celex/32022L2555
  - titre: "Cybersécurité des collectivités : la loi du 23 décembre 2026 (analyse, source secondaire)"
    organisme: Landot & associés
    version: "article"
    date: 2026-12-25
    url: https://blog.landot-avocats.net/2026/12/25/cybersecurite-des-collectivites-et-autres-administrations-la-loi-du-23-decembre-2026-ou-lart-de-prevenir-et-de-prevenir-vite/
  - titre: "Référentiel Cyber France (ReCyF), document de travail"
    organisme: ANSSI
    version: "2.5"
    date: 2026-03-17
    url: https://messervices.cyber.gouv.fr/documents-ressources/20260317_NIS_V2_ReCyF_v2.5.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Directive NIS2

## L'essentiel en 3 lignes
- NIS 2 est la directive (UE) 2022/2555 ; elle impose des mesures de sécurité et la **notification des incidents importants** [S1].
- Elle distingue entités **essentielles** et **importantes** [S1].
- En France, la loi n° 2026-1234 du **23 décembre 2026** la transpose ; de nombreux décrets restent attendus [S2].

## Fonctionnement
**Qui est concerné ?** Les entités des secteurs des annexes I et II qui sont au moins des entreprises moyennes, et certaines entités quelle que soit leur taille, par exemple les prestataires de services de confiance (article 2) [S1]. Sont notamment **essentielles** celles de l'annexe I qui dépassent les plafonds des entreprises moyennes (article 3) [S1].

**Les dix domaines minimaux (article 21)** [S1]
1. Analyse des risques et politique de sécurité
2. Gestion des incidents
3. Continuité, sauvegardes, gestion de crise
4. Chaîne d'approvisionnement
5. Acquisition, développement, maintenance, vulnérabilités
6. Évaluation de l'efficacité des mesures
7. Cyberhygiène et formation
8. Cryptographie
9. Ressources humaines, contrôle d'accès, gestion des actifs
10. Authentification multifacteur et communications sécurisées, selon les besoins

**Notifier un incident important (article 23)** [S1]

| Délai | Contenu |
|---|---|
| 24 heures après en avoir eu connaissance | Alerte précoce : acte malveillant suspecté ? effet transfrontière ? |
| 72 heures après en avoir eu connaissance | Notification : première évaluation, gravité, indicateurs de compromission |
| 1 mois après la notification | Rapport final : cause probable, mesures prises |

Les 24 et 72 heures partent du **même instant** et ne s'additionnent pas [S2].

**Dirigeants (article 20)** : ils approuvent les mesures, supervisent leur mise en œuvre et suivent une formation [S1].

**Amendes maximales (article 34)** [S1] : au moins 10 M€ ou 2 % du chiffre d'affaires mondial pour les entités essentielles, 7 M€ ou 1,4 % pour les importantes ; le montant le plus élevé est retenu.

**En France** : l'ANSSI prépare le Référentiel Cyber France (ReCyF), en 20 objectifs de sécurité ; les objectifs 16 à 20 ne visent que les entités essentielles. Les objectifs sont obligatoires, les moyens proposés ne le sont pas en général. La version 2.5 consultée est un **document de travail** [S3].

## Risques et attaques
- Attendre tous les décrets pour commencer, alors que l'hygiène, l'inventaire et la gestion d'incident sont utiles dans tous les cas (avis).
- Découvrir la procédure de notification le jour de l'incident : 24 heures passent vite (avis).
- Oublier qu'une violation de données personnelles se notifie aussi à la CNIL [S2].
- Se croire hors champ sans avoir vérifié le secteur et la taille.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier si l'entité entre dans le champ (annexes I et II, taille) | Essentiel | Norme | [S1] |
| Couvrir les dix domaines de l'article 21, en proportion des risques | Essentiel | Norme | [S1] |
| Tenir prête une procédure de notification 24 h / 72 h / 1 mois | Essentiel | Norme | [S1] |
| Former les dirigeants et leur faire approuver les mesures | Essentiel | Norme | [S1] |
| Se situer par rapport aux objectifs du ReCyF | Renforcé | Avis | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

**À VÉRIFIER** : le texte de la loi n° 2026-1234 n'a pas pu être lu sur Légifrance (accès automatique refusé). Les points sur la loi française viennent d'une analyse d'avocats [S2]. Les décrets d'application sont à suivre.

## Exercice pratique en lab isolé
Exercice sur table, sans commande. Un incident important est découvert **lundi à 9 h** et notifié **mercredi à 15 h**.

1. Quelle est l'heure limite de l'alerte précoce ? Et de la notification ?
2. Quand le rapport final est-il dû au plus tard ?
3. Rédigez l'alerte précoce en trois lignes.

*Réponses : mardi 9 h ; jeudi 9 h ; un mois après la notification de mercredi.*

## Fiches liées
- [[Guide_d_hygiene_ANSSI]]
- [[Gestion_d_un_incident]]
- [[Gestion_des_fournisseurs]]
- [[Politique_de_securite_PSSI]]

## Sources
- [S1] *Directive (UE) 2022/2555 (NIS 2)*, Union européenne (Office des publications), version JO L 333, 2022-12-14 — http://publications.europa.eu/resource/celex/32022L2555
- [S2] *Cybersécurité des collectivités : la loi du 23 décembre 2026 (analyse, source secondaire)*, Landot & associés, version article, 2026-12-25 — https://blog.landot-avocats.net/2026/12/25/cybersecurite-des-collectivites-et-autres-administrations-la-loi-du-23-decembre-2026-ou-lart-de-prevenir-et-de-prevenir-vite/
- [S3] *Référentiel Cyber France (ReCyF), document de travail*, ANSSI, version 2.5, 2026-03-17 — https://messervices.cyber.gouv.fr/documents-ressources/20260317_NIS_V2_ReCyF_v2.5.pdf
