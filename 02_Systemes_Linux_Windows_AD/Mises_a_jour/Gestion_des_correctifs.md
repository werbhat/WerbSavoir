---
id: SAV-02-011
titre: Gestion des correctifs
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
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-10-03
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Gestion des correctifs

## L'essentiel en 3 lignes
- Les failles connues sont exploitées : il faut **corriger vite**.
- Le guide ANSSI vise l'application des correctifs de sécurité **dans le mois** suivant leur publication [S1].
- Sans **inventaire**, on ne sait pas quoi corriger [S1].

## Fonctionnement
S'informer (CERT-FR), recenser les composants, prioriser, tester, déployer, vérifier. La politique est écrite et déclinée en procédures [S1].

## Risques et attaques
- Exploitation d'une vulnérabilité publiée avant la correction (avis).
- Composants oubliés : micrologiciels, équipements réseau, bibliothèques (avis).
- Correctif non testé qui interrompt un service (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Définir une politique de mise à jour et appliquer les correctifs de sécurité dans le mois (mesure 34) | Essentiel | Recommandation | [S1] |
| Effectuer des mises à jour régulières sous Linux (R61) | Essentiel | Recommandation | [S2] |
| Traiter plus vite les systèmes exposés et les failles activement exploitées | Renforcé | Avis | — |
| Contrôler que le correctif est réellement installé | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sur vos machines de test.

```powershell
Get-HotFix | Sort-Object InstalledOn | Select-Object -Last 5
```

```bash
apt list --upgradable
```

Établissez un tableau : machine, version, correctifs en attente, date prévue, responsable.

## Fiches liées
- [[Fin_de_support_et_obsolescence]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Guide_GLPI]]
- [[Catalogue_Paquets_et_administration_distante]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2022-10-03 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
