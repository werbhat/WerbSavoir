---
id: SAV-14-071
titre: CyberAv3ngers et Unitronics, 2023 - l'automate au mot de passe d'usine
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "IRGC-Affiliated Cyber Actors Exploit PLCs in Multiple Sectors (AA23-335A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2024-12-18"
    date: 2024-12-18
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
  - titre: "Unitronics Defacement Campaign (C0031)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0031/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# CyberAv3ngers et Unitronics, 2023 : l'automate au mot de passe d'usine

## L'essentiel en 3 lignes
- Entre **novembre 2023 et janvier 2024**, au moins **75** automates Unitronics sont détournés aux États-Unis, dont 34 dans le secteur de l'eau [S1].
- La méthode : ils étaient sur Internet, avec le mot de passe **par défaut** ou sans mot de passe.
- Le programme a été **remplacé par un programme vide** : l'automate ne pilotait plus rien.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur [S1] |
|---|---|
| Période | À partir du 22 novembre 2023, sans doute en quatre vagues |
| Cible | Automates à écran Unitronics, série Vision, port TCP **20256** |
| Auteur | CyberAv3ngers, lié au Corps des gardiens de la révolution islamique (Iran) |
| Motif affiché | Matériel fabriqué en Israël |
| Choix des victimes | Selon la marque et l'exposition, pas selon l'entreprise |

Des appareils étaient vendus sous **d'autres marques** : certains propriétaires ignoraient posséder un Unitronics.

### Ce que l'attaquant a fait, geste par geste
| Action [S1] | Effet pour l'exploitant |
|---|---|
| Effacer le programme, en charger un autre **sans entrée ni sortie** | Le procédé n'est plus piloté |
| Renommer l'automate | Le logiciel de programmation ne le trouve plus : le nom est demandé |
| Déclarer une version ancienne | Refus de dialogue avec le poste d'ingénierie |
| Bloquer la lecture et le chargement, ajouter un mot de passe | Impossible de réparer à distance |
| Changer le port, de 20256 à 20257 | Les outils habituels échouent |
| Afficher un message politique | Les mesures ne sont plus visibles |

Le message à l'écran a fait la une. Le plus grave était invisible : le **programme** avait disparu. Beaucoup ont d'abord cru à une simple dégradation d'affichage.

### Pourquoi cela marchait
```text
Moteur de recherche d'équipements --> port 20256 ouvert --> mot de passe d'usine --> automate ouvert
```
Aucune faille, aucun outil rare. Un modem cellulaire posé par un installateur, pour dépanner à distance, suffisait à créer l'exposition.

### Vrai et faux
Ce groupe revendique beaucoup. Plusieurs de ses annonces contre Israël étaient **fausses** [S1]. Une revendication n'est pas une preuve : voir aussi [[Attaque_Fuxnet]].

### Remise en service
1. Couper l'accès Internet de l'automate.
2. Passer en conduite manuelle.
3. Relever l'état : nom, version, port, écran. Photographier.
4. Remise à zéro d'usine.
5. Recharger un programme **de confiance**, issu d'une sauvegarde hors ligne.
6. Nouveau mot de passe, accès distant par VPN avec second facteur.
7. Essais du procédé avant retour en automatique.

Sans l'étape 5, le site doit faire réécrire son programme : des jours, parfois des semaines.

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Connexion entrante sur 20256 depuis Internet | Modem, pare-feu |
| Automate « introuvable » alors qu'il répond au réseau | Poste d'ingénierie |
| Port 20257 ouvert | Balayage interne |
| Sorties figées, écran remplacé | Sur place |

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Internet Accessible Device* | T0883 | Automates exposés |
| *Insecure Credentials: Default Credentials* | T1694.001 | Mot de passe d'usine |
| *Denial of Service* | T0814 | Écran et fonctions bloqués |
| *Loss of View* | T0829 | Image remplacée |
| *Loss of Availability* | T0826 | Arrêt d'activité |
| *Loss of Productivity and Revenue* | T0828 | Entreprises arrêtées |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Petit site, même risque | Une station d'eau de village est visible du monde entier |
| Le matériel choisit la victime | Suivre l'actualité de **ses** marques |
| L'attaquant gêne la réparation | Sauvegarde du programme, câble et accès local prêts |
| L'installateur laisse des portes | Contrôle de recette : ports, comptes, modem |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S3] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S3] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S3] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S3] |
| Mécanismes de sécurité de l'automate activés (R162) | Essentiel | Recommandation | [S3] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S3] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S3] |
| Exigences de cybersécurité inscrites au cahier des charges (R27) | Essentiel | Recommandation | [S3] |
| Remplacer le mot de passe par défaut de l'automate | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : comparer l'état d'un automate à sa fiche de référence et choisir l'action.

**`reference.json`**
```text
{"nom": "POMPAGE-02", "version": "9.8.65", "port": 20256, "entrees_sorties": 24, "mot_de_passe_usine": false, "lecture_autorisee": true}
```

**`releve.json`**
```text
{"nom": "X1", "version": "5.1", "port": 20257, "entrees_sorties": 0, "mot_de_passe_usine": false, "lecture_autorisee": false}
```

**`etat.py`**
```python
# etat.py reference.json releve.json : écarts d'un automate et conduite à tenir
import json, sys
a, b = (json.load(open(f, encoding="utf-8")) for f in sys.argv[1:3])
ec = [c for c in a if a[c] != b.get(c)]
for c in ec: print(f"ÉCART {c} : {a[c]} -> {b.get(c)}")
if b["entrees_sorties"] == 0: print("GRAVE : le programme ne lit et ne commande plus rien. Conduite manuelle.")
if {"nom", "port"} & set(ec): print("Le poste d'ingénierie ne trouvera pas l'automate : intervenir en local.")
if b["mot_de_passe_usine"]: print("Mot de passe d'usine : à changer avant tout raccordement.")
print("Conclusion :", "conforme" if not ec else "remise à zéro puis programme de confiance")
```

```bash
python3 etat.py reference.json releve.json
```

Résultat obtenu :
```text
ÉCART nom : POMPAGE-02 -> X1
ÉCART version : 9.8.65 -> 5.1
ÉCART port : 20256 -> 20257
ÉCART entrees_sorties : 24 -> 0
ÉCART lecture_autorisee : True -> False
GRAVE : le programme ne lit et ne commande plus rien. Conduite manuelle.
Le poste d'ingénierie ne trouvera pas l'automate : intervenir en local.
Conclusion : remise à zéro puis programme de confiance
```

Données **fictives**.

**Questions**
1. Pourquoi ne pas simplement remettre l'écran d'origine ? *Le programme est vide : la pompe ne serait toujours pas pilotée.*
2. Où garder la fiche de référence ? *Hors ligne, avec le programme et sa version de logiciel.*

## Fiches liées
- [[Attaque_Automates_AA26_097A]]
- [[Attaque_Oldsmar_2021]]
- [[Attaque_FrostyGoop]]
- [[Durcir_un_automate]]
- [[Mots_de_passe_et_phrases_de_passe]]
- [[Attaques_sur_les_automates_et_lecons]]

## Sources
- [S1] *IRGC-Affiliated Cyber Actors Exploit PLCs in Multiple Sectors (AA23-335A)*, CISA, FBI, NSA et autres, version mise à jour du 2024-12-18, 2024-12-18 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
- [S2] *Unitronics Defacement Campaign (C0031)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0031/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
