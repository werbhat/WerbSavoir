---
id: SAV-06-009
titre: Tests de restauration
domaine: 06_Defense_detection_forensique
sous_domaine: Sauvegardes
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Sauvegarde des systèmes d'information, les fondamentaux (ANSSI-BP-100)"
    organisme: ANSSI
    version: "1.1"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi_fondamentaux_sauvegarde_systemes_dinformation_v1.1.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Tests de restauration

## L'essentiel en 3 lignes
- Une sauvegarde non restaurée est une **hypothèse**.
- On teste régulièrement et on écrit la procédure [S1].
- On fixe à l'avance l'**ordre** de redémarrage [S1].

## Fonctionnement
Trois formes de test : automatique sur les applications importantes, ponctuelle sur des fichiers, complète sur tout le système d'information [S2]. La stratégie de restauration tient compte des dépendances entre services [S1].

## Risques et attaques
- Sauvegarde incomplète ou corrompue découverte le jour de l'incident (avis).
- Clé de chiffrement de la sauvegarde introuvable [S1].
- **Implants** de l'attaquant restaurés avec les données [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Contrôler chaque sauvegarde avec une liste de vérifications (R21) | Essentiel | Recommandation | [S1] |
| Tester régulièrement et rédiger la procédure de restauration (R22) | Essentiel | Recommandation | [S1] |
| Définir une stratégie et un ordre de restauration (R23) | Renforcé | Recommandation | [S1] |
| Au moins un exercice de restauration par an, avec trace (mesure 37) | Renforcé | Recommandation | [S2] |
| Après un incident, rechercher les implants avant de restaurer (R27) | Renforcé | Recommandation | [S1] |
| Étudier la gestion des clés des sauvegardes chiffrées (R30) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `tar`, `coreutils`.

```bash
mkdir -p prod && echo "donnee" > prod/a.txt
tar -czf sauvegarde.tgz prod
printf 'X' | dd of=sauvegarde.tgz bs=1 seek=20 conv=notrunc status=none   # on abîme la copie
tar -xzf sauvegarde.tgz -C /tmp; echo "code retour : $?"
```

1. L'erreur apparaît-elle avant ou après que l'on ait besoin des données ?
2. Proposez un contrôle automatique à exécuter après chaque sauvegarde.
3. Mesurez la durée d'une restauration réelle de test : est-elle acceptable ?

## Fiches liées
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Gestion_d_un_incident]]

## Sources
- [S1] *Sauvegarde des systèmes d'information, les fondamentaux (ANSSI-BP-100)*, ANSSI, version 1.1, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/anssi_fondamentaux_sauvegarde_systemes_dinformation_v1.1.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
