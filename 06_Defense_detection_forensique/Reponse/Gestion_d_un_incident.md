---
id: SAV-06-004
titre: Gestion d'un incident - les étapes
domaine: 06_Defense_detection_forensique
sous_domaine: Reponse
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "SP 800-61 Rev. 3 - Incident Response Recommendations and Considerations"
    organisme: NIST
    version: "Rev. 3"
    date: 2025-04
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r3.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Attaques par rançongiciels, tous concernés"
    organisme: ANSSI
    version: "1.0"
    date: 2020
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
  - titre: "Crise d'origine cyber, les clés d'une gestion opérationnelle et stratégique"
    organisme: ANSSI et CDSE
    version: "1.0"
    date: 2021-12
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-gestion_crise_cyber.pdf
  - titre: "RFC 3227 - Guidelines for Evidence Collection and Archiving"
    organisme: IETF
    version: "BCP 55"
    date: 2002-02
    url: https://www.rfc-editor.org/rfc/rfc3227.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Gestion d'un incident : les étapes

## L'essentiel en 3 lignes
- Un incident se gère avec une **procédure préparée avant** [S2].
- Le NIST relie la réponse aux six fonctions du CSF 2.0 [S1].
- Tracer chaque action et savoir qui décide.

## Fonctionnement
Le NIST SP 800-61 Rév. 3 remplace le cycle linéaire de la version précédente : **Gouverner, Identifier, Protéger** préparent et préviennent ; **Détecter, Répondre, Rétablir** traitent l'incident, et les enseignements alimentent l'amélioration [S1].

Étapes pratiques (synthèse de l'auteur) : signaler, qualifier, contenir, comprendre, éradiquer, rétablir, tirer les leçons.

## Risques et attaques
- Une **mauvaise réaction** peut aggraver la situation [S2].
- Preuves détruites par précipitation [S5].
- Décisions sans pilote, communication désordonnée [S4].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Définir une procédure de gestion des incidents (mesure 40) | Essentiel | Recommandation | [S2] |
| Désigner un référent sécurité connu de tous (mesure 39) | Essentiel | Recommandation | [S2] |
| Tenir une main courante horodatée des actions et événements | Essentiel | Recommandation | [S3] |
| Préparer une organisation de crise et s'exercer | Renforcé | Recommandation | [S4] |
| Notifier les autorités compétentes quand la loi l'impose (par exemple violation de données personnelles auprès de la CNIL) | Essentiel | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Les délais légaux de notification ne sont pas traités ici : voir [[Directive_NIS2]] et les textes applicables.

## Exercice pratique en lab isolé
> Exercice sur table, sans système réel.

Scénario : un utilisateur signale que ses fichiers ont une extension inconnue.
1. Qui prévenez-vous en premier ? Quel est son remplaçant ?
2. Écrivez les trois premières lignes de la main courante (date, heure, auteur, action).
3. Qui peut décider de couper l'accès à Internet ?
4. Listez ce qui manque dans votre organisation.

## Fiches liées
- [[Repondre_a_un_rancongiciel]]
- [[Compte_compromis]]
- [[Hameconnage_traiter_un_signalement]]
- [[Fuite_de_donnees]]
- [[Premiers_reflexes_rancongiciel]]
- [[Preservation_des_preuves]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Guide_Velociraptor]]

## Sources
- [S1] *SP 800-61 Rev. 3 - Incident Response Recommendations and Considerations*, NIST, version Rev. 3, 2025-04 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r3.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S3] *Attaques par rançongiciels, tous concernés*, ANSSI, version 1.0, 2020 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
- [S4] *Crise d'origine cyber, les clés d'une gestion opérationnelle et stratégique*, ANSSI et CDSE, version 1.0, 2021-12 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-gestion_crise_cyber.pdf
- [S5] *RFC 3227 - Guidelines for Evidence Collection and Archiving*, IETF, version BCP 55, 2002-02 — https://www.rfc-editor.org/rfc/rfc3227.txt
