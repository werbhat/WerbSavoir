---
id: SAV-14-013
titre: Robots industriels et collaboratifs
domaine: 14_Actifs_industriels
sous_domaine: Surete_et_robots
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Robot Safety - ISO 10218, CRA and Compliance"
    organisme: KUKA
    version: "page consultée"
    date: 2026-11
    url: https://www.kuka.com/en-gb/company/press/news/2026/11/robot-safety-iso-10218-cybersecurity
  - titre: "Safety Paper - The Standard We Set"
    organisme: Universal Robots
    version: "page consultée"
    date: 2026-12-26
    url: https://www.universal-robots.com/articles/ur/safety/safety-paper-the-standard-we-set/
  - titre: "Machinery - Regulation (EU) 2023/1230"
    organisme: Commission européenne
    version: "page consultée"
    date: 2026-12-26
    url: https://single-market-economy.ec.europa.eu/sectors/mechanical-engineering/machinery_en
  - titre: "Cyber Resilience Act"
    organisme: Commission européenne
    version: "page consultée"
    date: 2026-12-26
    url: https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act
  - titre: "Rogue Robots - Testing the Limits of an Industrial Robot's Security"
    organisme: Trend Micro, Politecnico di Milano
    version: "page consultée"
    date: 2017
    url: https://documents.trendmicro.com/assets/wp/wp-industrial-robot-security.pdf
  - titre: "CVE-2020-10264 - Universal Robots - interface RTDE"
    organisme: Alias Robotics
    version: "CVE"
    date: 2020-04-06
    url: https://cveawg.mitre.org/api/cve/CVE-2020-10264
  - titre: "CVE-2020-10288 - ABB IRC5 - serveur FTP"
    organisme: Alias Robotics
    version: "CVE"
    date: 2020-07-15
    url: https://cveawg.mitre.org/api/cve/CVE-2020-10288
  - titre: "CVE-2020-10287 - ABB IRC5 - identifiants par défaut"
    organisme: Alias Robotics
    version: "CVE"
    date: 2020-07-15
    url: https://cveawg.mitre.org/api/cve/CVE-2020-10287
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Robots industriels et collaboratifs

## L'essentiel en 3 lignes
- Un robot est un ordinateur qui déplace une masse : une modification de réglage peut **blesser**.
- La norme **ISO 10218:2025** fait entrer la cybersécurité dans la sécurité des robots [S1].
- À surveiller d'abord : paramètres de sécurité, services réseau du contrôleur, comptes d'usine.

## Fonctionnement
### Les éléments
| Élément | Rôle | Point faible |
|---|---|---|
| Bras | Mouvement | |
| **Contrôleur** | Calcule et commande ; souvent un système Windows ou Linux | Mises à jour rares |
| **Boîtier d'apprentissage** | Programmer, déplacer à la main | Compte par défaut, liaison sans fil |
| Carte de sécurité | Arrêt d'urgence, vitesse, zones | Paramétrable par logiciel |
| Outil, pince, vision | Travail | Masse, réglages |
| Poste de programmation hors ligne | Prépare les programmes | Fichiers échangés |
| Routeur de télémaintenance | Constructeur | **Porte vers l'extérieur** |

### Robot en cage, robot collaboratif
| | Robot en cage | Collaboratif |
|---|---|---|
| Protection | Barrière, porte, barrage immatériel | **Limites logicielles** de force et de vitesse |
| Si les limites changent | La cage protège encore | **Plus rien** ne protège |

Pour un robot collaboratif, l'intégrité des paramètres de sécurité est donc une question de sécurité des personnes.

### Interfaces à connaître
| Constructeur | Exemple | Constat |
|---|---|---|
| Universal Robots | Échange temps réel (RTDE), port **30004** | Un accès authentifié peut modifier registres, sorties et curseur de vitesse ; les données du robot se lisent **sans** authentification [S6] |
| ABB, contrôleur IRC5 | FTP, port 21 | Tout identifiant non vide accepté, d'après l'avis [S7] |
| ABB, IRC5 | Comptes d'usine | Publiés dans les manuels, encore actifs en production [S8] |

Ces avis datent de 2020 : vérifier l'état de **votre** version. Selon l'avis, ABB considérait les comptes d'usine comme une fonction documentée.

### Ce qu'un attaquant peut viser [S5]
| But | Moyen | Effet |
|---|---|---|
| Précision | Réglages de la boucle de commande, étalonnage | Pièces défectueuses, **discret** |
| Sécurité | Limites, freins, affichage de l'état | Blessure |
| Intégrité du bras | Contraintes excessives | Casse |
| Production | Arrêt, chiffrement | Rançon |

L'étude citée a démontré en 2017 la prise de contrôle d'un contrôleur de robot, et recensé des robots joignables d'Internet [S5]. Le premier cas est le plus insidieux : quelques dixièmes de millimètre suffisent, et personne ne pense à une attaque.

### Les règles qui changent
| Texte | Date | Ce qu'il demande |
|---|---|---|
| **ISO 10218-1 et -2:2025** | Publiée | Évaluer les menaces informatiques ; protéger quand elles touchent la sécurité (clause 5.1.16, d'après un fabricant) [S2] |
| **Règlement machines (UE) 2023/1230** [S3] | **20 janvier 2027** | Remplace la directive 2006/42/CE |
| **Règlement sur la cyberrésilience** [S4] | Signalement depuis le 11 septembre 2026 ; reste au **11 décembre 2027** | Sécurité des produits numériques, suivi des failles |

Le texte de la norme ISO est payant et n'a pas été lu : ces points viennent de pages de fabricants. Un robot conforme ne rend pas la **cellule** conforme : l'intégrateur en répond [S1].

### Durcir
| Mesure | Détail |
|---|---|
| Réseau | Robot dans la zone de sa machine ; seul l'automate de cellule lui parle |
| Services | FTP, partage, bureau distant fermés ; interface temps réel limitée à une adresse |
| Comptes | Mots de passe d'usine changés ; opérateur, régleur, maintenance séparés |
| **Sécurité** | Somme de contrôle des paramètres relevée, affichée sur la cellule, comparée |
| Mode manuel | Clé, vitesse réduite, une personne dans la cage |
| Clés USB | Une seule, dédiée, analysée |
| Télémaintenance | À la demande, cage fermée, quelqu'un sur place |
| Sauvegarde | Programmes, étalonnage, configuration de sécurité |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Limite de vitesse ou de force modifiée | Mot de passe de sécurité connu | Somme de contrôle, accès réservé |
| Commande par l'interface temps réel [S6] | Port joignable, accès obtenu | Filtrage |
| Programme remplacé par FTP [S7] | Service ouvert | Le fermer |
| Mouvement lancé à distance pendant une intervention | Télémaintenance active | **Consignation**, réseau débranché |
| Rançongiciel sur le contrôleur | Système ancien | Isolement, image de secours |

**La consignation reste la seule protection de la personne** qui entre dans la cage. Aucune mesure informatique ne la remplace.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S9] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S9] |
| Comptes par défaut et services inutiles désactivés (R156) | Essentiel | Recommandation | [S9] |
| Accès des prestataires par télémaintenance maîtrisée (R129) | Essentiel | Recommandation | [S9] |
| Évaluation des menaces touchant la sécurité | Essentiel | Norme | [S2] |
| Somme de contrôle de sécurité comparée à chaque relève | Renforcé | Avis | — |
| Sauvegarde du robot, étalonnage compris | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**`robot_reference.json`**
```json
{"robot": "R1", "logiciel": "10.4", "securite": {"vitesse_max_mm_s": 250, "force_max_N": 140, "zone_interdite": {"x": [0, 2], "y": [0, 1.5]}, "arret_porte": true},
 "reseau": {"services": ["temps_reel:30004"], "pare_feu": true}, "comptes": {"defaut_actif": false}, "outil": {"masse_kg": 3.2}}
```

**`robot_actuel.json`**
```json
{"robot": "R1", "logiciel": "10.4", "securite": {"vitesse_max_mm_s": 750, "force_max_N": 140, "zone_interdite": {"x": [0, 2], "y": [0, 1.5]}, "arret_porte": false},
 "reseau": {"services": ["temps_reel:30004", "ftp:21"], "pare_feu": true}, "comptes": {"defaut_actif": true}, "outil": {"masse_kg": 3.4}}
```

**`ecarts_robot.py`**
```python
# ecarts_robot.py référence.json actuel.json : écarts de réglage, les paramètres de sécurité d'abord
import json, sys
def plat(d, p=""):
    for k, v in d.items():
        if isinstance(v, dict): yield from plat(v, p + k + ".")
        else: yield p + k, v
a, b = (dict(plat(json.load(open(f, encoding="utf-8")))) for f in sys.argv[1:3])
rang = lambda k: 0 if k.startswith("securite.") else 1 if k.startswith(("reseau.", "comptes.")) else 2
NOM = ["ARRÊT ET ENQUÊTE", "à corriger", "à expliquer"]
for k in sorted(a.keys() | b.keys(), key=lambda k: (rang(k), k)):
    if a.get(k) != b.get(k): print(f"[{NOM[rang(k)]}] {k} : {a.get(k)} -> {b.get(k)}")
```

```bash
python3 ecarts_robot.py robot_reference.json robot_actuel.json
```

Résultat obtenu :
```text
[ARRÊT ET ENQUÊTE] securite.arret_porte : True -> False
[ARRÊT ET ENQUÊTE] securite.vitesse_max_mm_s : 250 -> 750
[à corriger] comptes.defaut_actif : False -> True
[à corriger] reseau.services : ['temps_reel:30004'] -> ['temps_reel:30004', 'ftp:21']
[à expliquer] outil.masse_kg : 3.2 -> 3.4
```

Fichiers **fictifs** : chaque constructeur a son format. Le principe reste : exporter, comparer, expliquer.

**Questions**
1. La vitesse est passée de 250 à 750 mm/s. Qui prévenir en premier ?
2. La masse de l'outil a changé de 0,2 kg. Pourquoi s'y intéresser ?
3. Le service FTP est réapparu. Quelle cause banale chercher ?

*Réponses :* 1. Le responsable de la cellule, **robot arrêté** : personne ne doit entrer avant explication. 2. Une masse fausse trompe la détection de collision ; un changement de pince peut aussi l'expliquer. 3. Une mise à jour ou une restauration qui a remis les réglages d'usine.

## Fiches liées
- [[Panorama_des_actifs_industriels]]
- [[Automates_de_securite_SIS]]
- [[EtherCAT]]
- [[PROFINET_securite]]
- [[IEC_62443_industriel]]

## Sources
- [S1] *Robot Safety: ISO 10218, CRA and Compliance*, KUKA, version page consultée, 2026-11 — https://www.kuka.com/en-gb/company/press/news/2026/11/robot-safety-iso-10218-cybersecurity
- [S2] *Safety Paper - The Standard We Set*, Universal Robots, version page consultée, 2026-12-26 — https://www.universal-robots.com/articles/ur/safety/safety-paper-the-standard-we-set/
- [S3] *Machinery - Regulation (EU) 2023/1230*, Commission européenne, version page consultée, 2026-12-26 — https://single-market-economy.ec.europa.eu/sectors/mechanical-engineering/machinery_en
- [S4] *Cyber Resilience Act*, Commission européenne, version page consultée, 2026-12-26 — https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act
- [S5] *Rogue Robots: Testing the Limits of an Industrial Robot's Security*, Trend Micro, Politecnico di Milano, version page consultée, 2017 — https://documents.trendmicro.com/assets/wp/wp-industrial-robot-security.pdf
- [S6] *CVE-2020-10264 - Universal Robots : interface RTDE*, Alias Robotics, version CVE, 2020-04-06 — https://cveawg.mitre.org/api/cve/CVE-2020-10264
- [S7] *CVE-2020-10288 - ABB IRC5 : serveur FTP*, Alias Robotics, version CVE, 2020-07-15 — https://cveawg.mitre.org/api/cve/CVE-2020-10288
- [S8] *CVE-2020-10287 - ABB IRC5 : identifiants par défaut*, Alias Robotics, version CVE, 2020-07-15 — https://cveawg.mitre.org/api/cve/CVE-2020-10287
- [S9] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
