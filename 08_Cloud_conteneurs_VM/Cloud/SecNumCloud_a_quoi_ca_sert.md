---
id: SAV-08-003
titre: SecNumCloud : à quoi ça sert
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Cloud
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Prestataires de services d'informatique en nuage (SecNumCloud) - référentiel d'exigences (copie archivée le 2026-11-30)"
    organisme: ANSSI (via Internet Archive)
    version: "3.2"
    date: 2022-03-08
    url: https://web.archive.org/web/20261130022128/https://cyber.gouv.fr/sites/default/files/document/secnumcloud-referentiel-exigences-v3.2.pdf
  - titre: "Décision de qualification SecNumCloud n° 2026_4103"
    organisme: ANSSI
    version: "décision"
    date: 2026-09-22
    url: https://messervices.cyber.gouv.fr/visas/2026_4103_np.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SecNumCloud : à quoi ça sert

## L'essentiel en 3 lignes
- SecNumCloud est le référentiel de l'ANSSI pour **qualifier** des services d'informatique en nuage [S1].
- La version 3.2 du 8 mars 2022 est toujours celle appliquée en septembre 2026 [S2].
- Elle ajoute à la technique des exigences de **localisation dans l'Union européenne** et de **protection contre le droit extra-européen** [S1].

## Fonctionnement
La qualification porte sur un **service** précis d'un prestataire, pas sur toute l'entreprise (déduction de l'auteur à partir de la décision consultée [S2]). Un arrêté du 12 août 2026 approuve le référentiel ; la décision consultée vise toujours la version 3.2 [S2].

**Localisation (chapitre 19.2)** [S1]
- Données du client stockées et traitées dans l'Union européenne.
- Administration et supervision du service réalisées depuis l'Union européenne.
- Données techniques (identités, journaux, annuaire, certificats, configuration) également dans l'Union.
- Le support peut venir de l'extérieur, si les opérations possibles sont listées, contrôlées et supervisées depuis l'Union.

**Droit extra-européen (chapitre 19.6)** [S1]
- Siège, administration centrale et principal établissement dans un État membre.
- Des entités non européennes ne peuvent détenir plus de **24 %** du capital ou des droits de vote individuellement, ni plus de **39 %** collectivement. Elles n'ont ni droit de veto, ni pouvoir de nommer la majorité des dirigeants.
- Un sous-traitant non européen, ou sous contrôle non européen, ne doit pas avoir la possibilité technique d'obtenir les données.
- Tout changement pouvant affecter cette conformité est signalé au client sous un mois.

## Risques et attaques
- Croire que « hébergé en France » suffit : le lieu de stockage ne dit rien du contrôle du prestataire ni du droit qui lui est applicable.
- Croire que la qualification couvre tout le catalogue du prestataire : vérifier le service exact.
- Oublier sa propre part : droits d'accès et configuration restent au client (voir [[Modele_de_responsabilite_partagee]]).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier que le **service exact** est qualifié, et la validité de la décision | Essentiel | Avis | [S2] |
| Préférer un prestataire qualifié (mesure 42 du guide d'hygiène) | Renforcé | Recommandation | [S3] |
| Demander où sont stockées les données **et** d'où le service est administré | Essentiel | Avis | [S1] |
| Prévoir au contrat la réversibilité et l'information en cas de changement de contrôle | Renforcé | Avis | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
Exercice sur table, sans commande. Une offre fictive : centre de données à Paris, administration depuis un pays hors de l'Union, capital détenu à 30 % par une société non européenne.

1. Relevez les deux écarts avec les chapitres 19.2 et 19.6.
2. Que faudrait-il changer pour les lever ?

*Réponses : l'administration doit se faire depuis l'Union (19.2 c) ; 30 % dépasse le plafond individuel de 24 % (19.6 b).*

## Fiches liées
- [[Modele_de_responsabilite_partagee]]
- [[Identites_et_acces_dans_le_cloud]]
- [[Gestion_des_fournisseurs]]

## Sources
- [S1] *Prestataires de services d'informatique en nuage (SecNumCloud) - référentiel d'exigences (copie archivée le 2026-11-30)*, ANSSI (via Internet Archive), version 3.2, 2022-03-08 — https://web.archive.org/web/20261130022128/https://cyber.gouv.fr/sites/default/files/document/secnumcloud-referentiel-exigences-v3.2.pdf
- [S2] *Décision de qualification SecNumCloud n° 2026_4103*, ANSSI, version décision, 2026-09-22 — https://messervices.cyber.gouv.fr/visas/2026_4103_np.pdf
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
