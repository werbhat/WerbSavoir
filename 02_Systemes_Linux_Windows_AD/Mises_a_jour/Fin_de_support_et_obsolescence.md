---
id: SAV-02-012
titre: Fin de support et obsolescence
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Mises_a_jour
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Windows 10 Home and Pro, lifecycle"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/lifecycle/products/windows-10-home-and-pro
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Fin de support et obsolescence

## L'essentiel en 3 lignes
- Après la fin de support, les failles **ne sont plus corrigées** [S1].
- **Windows 10** a atteint la fin de support le **14 octobre 2025** [S2].
- L'échéance se **planifie** des mois à l'avance.

## Fonctionnement
Tenir l'inventaire des systèmes et applications avec leurs dates de fin de support, budgéter le remplacement, et réduire les dépendances qui bloquent les mises à jour [S1]. Des programmes de mises à jour de sécurité étendues peuvent exister ; leurs conditions se vérifient chez l'éditeur.

## Risques et attaques
- Vulnérabilités définitivement ouvertes [S1].
- Application métier qui impose un système ancien [S1].
- Matériel incompatible avec la version suivante (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Anticiper la fin de maintenance et limiter les adhérences logicielles (mesure 35) | Essentiel | Recommandation | [S1] |
| Isoler strictement les systèmes obsolètes qui doivent rester | Renforcé | Avis | — |
| Exiger des fournisseurs un engagement de compatibilité | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sur vos machines.

1. Relevez la version de chaque système (`winver`, ou `cat /etc/os-release`).
2. Cherchez la date de fin de support sur le site de l'éditeur et notez l'adresse consultée.
3. Classez : expiré, moins d'un an, au-delà.

## Fiches liées
- [[Gestion_des_correctifs]]
- [[Segmentation_et_zones]]
- [[Guide_GLPI]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *Windows 10 Home and Pro, lifecycle*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/lifecycle/products/windows-10-home-and-pro
