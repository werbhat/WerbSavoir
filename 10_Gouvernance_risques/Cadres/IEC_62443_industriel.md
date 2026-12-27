---
id: SAV-10-003
titre: IEC 62443 pour l'industriel
domaine: 10_Gouvernance_risques
sous_domaine: Cadres
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "La cybersécurité des systèmes industriels - Méthode de classification (ANSSI-PA-107), citant la norme IEC 62443"
    organisme: ANSSI
    version: "2.0"
    date: 2025-03-10
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-systemes_industriels-methode_de_classification_v2-0.pdf.pdf
  - titre: "ISA/IEC 62443 Series of Standards"
    organisme: ISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
---
<!-- WerbSavoir – Développé par @WerbHat -->
# IEC 62443 pour l'industriel

## L'essentiel en 3 lignes
- IEC 62443 est la famille de normes internationales de référence pour la cybersécurité des systèmes industriels (OT).
- L'ANSSI positionne ses quatre classes de cybersécurité des systèmes industriels en miroir des niveaux de sécurité (SL) d'IEC 62443, sans que les deux échelles soient identiques [S1].
- Le texte est **payant** et n'a pas été lu : cette fiche s'appuie sur la présentation officielle de l'ISA, qui coédite la série, et sur le guide de l'ANSSI.

## Fonctionnement
Le guide ANSSI-PA-107 définit quatre classes de cybersécurité des systèmes industriels selon l'impact d'une attaque (classe 1 : impact faible ; classe 4 : impact catastrophique, avec vérification de conformité recommandée par un organisme qualifié) [S1]. Le guide précise que ces classes ne sont pas une transposition directe des niveaux de sécurité (Security Level, SL) d'IEC 62443 : la norme positionne les SL en fonction du niveau de menace (opportuniste, criminelle, étatique), tandis que les classes ANSSI s'appuient sur l'impact, les classes 1 et 2 mettant l'accent sur la résilience [S1]. La norme IEC 62443 définit aussi la notion de zone (ensemble de sous-systèmes partageant des exigences de sécurité communes) et de système à l'étude (System Under Consideration) [S1].

**Les parties utiles, selon votre rôle** [S2]

| Partie | Sujet | Pour qui (avis) |
|---|---|---|
| 1-1 | Vocabulaire, concepts, modèles | Tous |
| 2-1 | Programme de sécurité de l'exploitant | Exploitant |
| 2-3 | Gestion des correctifs | Exploitant, fournisseur |
| 2-4 | Exigences pour les prestataires | Intégrateur, mainteneur |
| 3-2 | Appréciation des risques, **zones et conduits** | Exploitant, intégrateur |
| 3-3 | Exigences du système et niveaux de sécurité | Intégrateur |
| 4-1 | Développement sécurisé des produits | Fabricant |
| 4-2 | Exigences des composants | Fabricant |

- Une **zone** regroupe des équipements aux mêmes besoins de sécurité ; un **conduit** est le passage contrôlé entre deux zones (avis de synthèse).
- Les éditions **ISA-62443** et **IEC 62443** sont publiées par deux organismes ; vérifiez toujours l'année de l'édition citée.

## Risques et attaques
- Appliquer directement un niveau SL d'IEC 62443 comme s'il correspondait à une classe ANSSI, alors que les deux échelles reposent sur des critères différents (norme/avis selon le guide ANSSI).
- Ne pas segmenter le réseau industriel en zones, à l'opposé du principe de zonage de la norme (recommandation).
- Confondre systèmes industriels (OT) et systèmes de gestion (IT) alors que leurs exigences de disponibilité diffèrent fortement (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Classer les systèmes industriels par impact (classes ANSSI) avant tout choix de mesures | Renforcé | Recommandation | [S1] |
| Segmenter le réseau industriel en zones selon IEC 62443 | Renforcé | Recommandation | [S1] |
| Faire vérifier la conformité par un organisme qualifié pour les classes 3 et 4 | Élevé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Exercice sur papier : aucune commande, aucun accès à une installation réelle.

Installation fictive : un automate de pompage, un poste de supervision, un poste d'ingénierie, un accès distant du mainteneur, un lien vers le réseau de bureau.

1. Regroupez ces éléments en **zones** et tracez les **conduits** entre elles.
2. Pour chaque conduit : qui parle à qui, avec quel protocole, dans quel sens ? Que peut-on couper ?
3. Estimez l'impact d'un arrêt du pompage et déduisez la classe ANSSI [S1].
4. Où placez-vous l'accès du mainteneur, et quand est-il ouvert ? ([[Bastion_d_administration]])

Question : pourquoi une classe ANSSI n'est-elle pas équivalente à un niveau SL ?

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[Segmentation_et_zones]]
- [[ISO_IEC_27001_et_27002]]

## Sources
- [S1] *La cybersécurité des systèmes industriels - Méthode de classification (ANSSI-PA-107), citant la norme IEC 62443*, ANSSI, version 2.0, 2025-03-10 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-systemes_industriels-methode_de_classification_v2-0.pdf.pdf
- [S2] *ISA/IEC 62443 Series of Standards*, ISA, version page consultée, 2026-12-26 — https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
