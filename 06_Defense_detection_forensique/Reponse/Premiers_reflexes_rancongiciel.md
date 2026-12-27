---
id: SAV-06-005
titre: Premiers réflexes face à un rançongiciel
domaine: 06_Defense_detection_forensique
sous_domaine: Reponse
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Attaques par rançongiciels, tous concernés"
    organisme: ANSSI
    version: "1.0"
    date: 2020
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Premiers réflexes face à un rançongiciel

## L'essentiel en 3 lignes
- **Isoler** les machines touchées et **protéger les sauvegardes** [S1].
- **Couper les communications avec Internet** pour arrêter le pilotage à distance [S1].
- **Ne pas payer** la rançon et **déposer plainte** [S1].

## Fonctionnement
Un rançongiciel chiffre ou bloque les données, parfois après les avoir volées, puis réclame de l'argent [S1].

## Risques et attaques
- Propagation aux autres machines et aux sauvegardes connectées [S1].
- Nouvelle vague de chiffrement pilotée depuis Internet [S1].
- Perte d'éléments en mémoire si l'on éteint brutalement une machine entièrement chiffrée [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ouvrir une main courante dès le début | Essentiel | Recommandation | [S1] |
| Déconnecter les supports de sauvegarde après avoir vérifié qu'ils ne sont pas infectés, et isoler les équipements infectés du réseau (Wi-Fi compris) | Essentiel | Recommandation | [S1] |
| Bloquer les communications vers et depuis Internet | Essentiel | Recommandation | [S1] |
| Si possible, mettre la machine en veille prolongée plutôt que l'éteindre | Renforcé | Recommandation | [S1] |
| Laisser éteints les équipements non démarrés et interdire les supports amovibles | Essentiel | Recommandation | [S1] |
| Conserver les données chiffrées : un déchiffrement peut apparaître plus tard | Essentiel | Recommandation | [S1] |
| Restaurer depuis des sources saines | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Le guide de l'ANSSI date de 2020 ; aucune version plus récente n'a été trouvée lors de la vérification.

## Exercice pratique en lab isolé
> Exercice sur table, sans programme malveillant.

1. Rédigez une fiche réflexe d'une page : qui appeler, quoi débrancher, quoi ne pas faire.
2. Imprimez-la : elle doit rester disponible si le réseau est chiffré.
3. Vérifiez que les numéros sont à jour.

## Fiches liées
- [[Repondre_a_un_rancongiciel]]
- [[Gestion_d_un_incident]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Attaques par rançongiciels, tous concernés*, ANSSI, version 1.0, 2020 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
