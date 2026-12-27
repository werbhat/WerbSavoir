---
id: SAV-06-008
titre: Règle 3-2-1 et sauvegardes hors ligne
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
  - titre: "Attaques par rançongiciels, tous concernés"
    organisme: ANSSI
    version: "1.0"
    date: 2020
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Règle 3-2-1 et sauvegardes hors ligne

## L'essentiel en 3 lignes
- **3** copies des données (production comprise), sur **2** supports, dont **1** hors ligne [S1].
- Une sauvegarde toujours connectée peut être chiffrée avec le reste [S3].
- Les sauvegardes se **testent** [S1].

## Fonctionnement
L'ANSSI recommande la règle 3-2-1 : les données en production et deux sauvegardes, sur des supports différents, l'une étant hors ligne (ou au moins hors site, sous conditions) [S1]. L'infrastructure de sauvegarde se cloisonne et possède ses propres comptes [S1].

## Risques et attaques
- **Rançongiciel** qui chiffre aussi les sauvegardes [S3].
- **Comptes partagés** avec le domaine : la prise du domaine donne les sauvegardes [S1].
- **Sinistre** qui détruit production et copie au même endroit (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Appliquer la règle 3-2-1 (R11) | Essentiel | Recommandation | [S1] |
| Mettre en place une sauvegarde hors ligne (R12) | Essentiel | Recommandation | [S1] |
| Formaliser une politique de sauvegarde (mesure 37) | Essentiel | Recommandation | [S2] |
| Cloisonner les serveurs de sauvegarde et filtrer strictement les flux (R1, R6) | Renforcé | Recommandation | [S1] |
| Authentification indépendante du domaine et comptes d'administration dédiés (R5, R14, R15) | Renforcé | Recommandation | [S1] |
| Flux à l'initiative du serveur de sauvegarde (R8) | Renforcé | Recommandation | [S1] |
| Isoler l'infrastructure de sauvegarde en cas d'incident (R24) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `tar`, `coreutils`.

```bash
mkdir -p prod && echo "facture 1" > prod/a.txt && echo "contrat" > prod/b.txt
(cd prod && sha256sum *.txt > ../empreintes.sha256)
tar -czf sauvegarde.tgz prod
rm -r prod
mkdir restauration; tar -xzf sauvegarde.tgz -C restauration
(cd restauration/prod && sha256sum -c ../../empreintes.sha256)
```

1. Où ranger `sauvegarde.tgz` pour respecter la règle 3-2-1 ?
2. Que se serait-il passé si l'archive était restée dans le dossier supprimé ?

## Fiches liées
- [[Tests_de_restauration]]
- [[Premiers_reflexes_rancongiciel]]
- [[Chiffrement_symetrique_et_asymetrique]]
- [[Salle_serveur_energie_climatisation_incendie]]

## Sources
- [S1] *Sauvegarde des systèmes d'information, les fondamentaux (ANSSI-BP-100)*, ANSSI, version 1.1, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/anssi_fondamentaux_sauvegarde_systemes_dinformation_v1.1.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S3] *Attaques par rançongiciels, tous concernés*, ANSSI, version 1.0, 2020 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
