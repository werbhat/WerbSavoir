---
id: SAV-14-072
titre: Volt Typhoon - s'installer aujourd'hui pour couper demain
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "PRC State-Sponsored Actors Compromise and Maintain Persistent Access to U.S. Critical Infrastructure (AA24-038A)"
    organisme: CISA, NSA, FBI et autres
    version: "page consultée"
    date: 2024-02-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-038a
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Volt Typhoon : s'installer aujourd'hui pour couper demain

## L'essentiel en 3 lignes
- Un groupe lié à l'État chinois s'installe dans l'énergie, l'eau, les transports et les télécoms américains, **sans rien voler ni casser** [S1].
- Les agences estiment, avec une confiance élevée, qu'il se place pour pouvoir **perturber les systèmes industriels** en cas de crise.
- Certains accès ont duré au moins **cinq ans** : presque aucun logiciel malveillant, donc presque aucune alerte.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur [S1] |
|---|---|
| Publications | Mai 2023, puis 7 février 2024 |
| Autres noms | Vanguard Panda, BRONZE SILHOUETTE, Voltzite, Insidious Taurus |
| Secteurs | Communications, énergie, transports, eau |
| Territoire | États-Unis et territoires, dont Guam |
| Méthode | *Living off the land* (vivre sur le pays) : outils de Windows, comptes valides |
| Effet connu | Aucune coupure |

### Pourquoi en parler si rien ne s'est arrêté ?
Un espion **emporte** des données. Ici, on trouve surtout des mots de passe et des plans de réseau, repris régulièrement. Un tel comportement ne sert qu'à une chose : garder la clé.

### Déroulé type
```text
1. Étude de la cible : réseau, personnel, habitudes de travail
2. Entrée par un boîtier exposé (pare-feu, VPN, routeur) non corrigé
3. Compte administrateur, parfois trouvé dans le boîtier lui-même
4. Contrôleur de domaine : copie de la base NTDS.dit
5. Cassage des mots de passe, hors du réseau, sans bruit
6. Recherche des machines proches du réseau industriel
7. Silence, puis retour des mois plus tard pour rafraîchir les mots de passe
```
| Constat [S1] | Ce que cela montre |
|---|---|
| Base du domaine extraite sur trois contrôleurs en quatre ans | Patience |
| Comptes volés parfois non utilisés hors des heures de bureau | Connaissance des habitudes |
| Journaux effacés de façon ciblée | Prudence |
| Trafic relayé par de vieux routeurs domestiques | Adresses locales, d'allure normale |

### Le chemin vers l'industrie
Dans un cas décrit, l'attaquant a passé neuf mois à progresser, jusqu'à un serveur **vCenter** voisin du réseau industriel. Il y a lu les sessions enregistrées de **PuTTY**. Elles pouvaient mener à des usines d'eau, des puits, un poste électrique et des équipements de sécurité [S1].

| Autre constat | Portée |
|---|---|
| Essais des mots de passe **par défaut** d'éditeurs industriels | Sur des machines jointes au domaine |
| Passage confirmé vers un système de contrôle | Un cas ; en position d'en atteindre un second |
| Accès possible à la climatisation de salles serveurs ou à des caméras | Voie indirecte pour nuire |

### Ce que l'on peut voir

**Légende** : ✅ peu de fausses alertes · ⚠️ beaucoup de fausses alertes

| Indice | Où | Bruit |
|---|---|---|
| `ntdsutil`, `vssadmin create shadow` sur un contrôleur | Journal des commandes (4688, Sysmon) | ✅ Faible |
| Compte administrateur venu du VPN | Contrôleur de domaine | ✅ Faible |
| Journal effacé (1102) ou trou dans les journaux | Serveur central | ✅ Faible |
| Règle `portproxy` de `netsh` | Registre, poste | ✅ Faible |
| `whoami`, `net group`, `nltest` | Postes | ⚠️ Élevé : chercher la **série**, pas la commande |

Voir [[Journaux_d_evenements_Windows]] et [[SIEM_et_cas_d_usage]].

### Une difficulté honnête
L'attaquant utilise vos outils, vos comptes et vos horaires. Il n'existe pas de signature. Seule la connaissance de **votre** normale permet de le trouver.

## Risques et attaques
### Techniques, d'après l'avis officiel [S1]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Exploit Public-Facing Application* | T1190 | Boîtiers de bordure |
| *OS Credential Dumping: NTDS* | T1003.003 | Base du domaine |
| *Remote Services: RDP* | T1021.001 | Déplacement |
| *Brute Force: Password Cracking* | T1110.002 | Hors ligne |
| *Query Registry* | T1012 | Sessions PuTTY |
| *Remote Service Session Hijacking* | T1563 | Accès possibles par les sessions enregistrées |
| *Proxy: Multi-hop Proxy* | T1090.003 | Routeurs domestiques |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| L'attaque commence des années avant l'effet | Journaux gardés longtemps, hors du domaine |
| Le raccourci de l'administrateur est une carte | Pas de sessions ni de mots de passe enregistrés sur un serveur partagé |
| Le domaine de bureau ne doit pas ouvrir l'atelier | Annuaire séparé pour l'industrie |
| Le petit site est une étape | De petites structures étaient visées pour ce qu'elles alimentent |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S2] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S2] |
| Équipements obsolètes identifiés et cloisonnés (R107) | Essentiel | Recommandation | [S2] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S2] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S2] |
| Journaux envoyés sur un serveur distant (R209) | Renforcé | Recommandation | [S2] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S2] |
| Revue régulière des intervenants et de leurs comptes (R17) | Essentiel | Recommandation | [S2] |
| Second facteur résistant à l'hameçonnage | Essentiel | Recommandation | [S1] |
| Journaux d'accès et de sécurité activés et centralisés | Essentiel | Recommandation | [S1] |
| Planifier la fin de vie des équipements | Essentiel | Recommandation | [S1] |
| Annuaire industriel sans relation d'approbation avec la gestion | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : noter des **séries** de commandes ordinaires, pour faire ressortir une session anormale.

**`commandes.csv`**
```text
session;poste;compte;commande
S1;PC-12;l.martin;ipconfig
S1;PC-12;l.martin;ping srv-fic
S2;SRV-DC1;adm-sauv;vssadmin list shadows
S3;SRV-DC1;adm-ti;whoami
S3;SRV-DC1;adm-ti;net group "Admins du domaine"
S3;SRV-DC1;adm-ti;vssadmin create shadow
S3;SRV-DC1;adm-ti;wevtutil qe Security
S3;SRV-DC1;adm-ti;reg query PuTTY\Sessions
```

**`serie.py`**
```python
# serie.py commandes.csv seuil : score par session
import csv, sys
POIDS = {"whoami": 1, "net group": 1, "nltest": 1, "wevtutil": 1, "vssadmin create": 3, "ntdsutil": 4, "putty\\sessions": 2, "portproxy": 3}
s = {}
for l in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    x = s.setdefault((l["session"], l["poste"], l["compte"]), {})
    for m, p in POIDS.items():
        if m in l["commande"].lower(): x[m] = p
for c, x in sorted(s.items(), key=lambda i: -sum(i[1].values())):
    n = sum(x.values())
    print(f"{'EXAMINER' if n >= int(sys.argv[2]) else 'normal  '} {' '.join(c)} : {n} {sorted(x) if x else ''}")
```

```bash
python3 serie.py commandes.csv 5
```

Résultat obtenu :
```text
EXAMINER S3 SRV-DC1 adm-ti : 8 ['net group', 'putty\\sessions', 'vssadmin create', 'wevtutil', 'whoami']
normal   S1 PC-12 l.martin : 0 
normal   S2 SRV-DC1 adm-sauv : 0
```

Données **fictives**.

**Questions**
1. Quelle est la limite de cette méthode ? *Un attaquant lent, sur plusieurs sessions, reste sous le seuil : cumuler aussi par compte et par semaine.*
2. S3 peut être un administrateur au travail. Que faire ? *L'appeler, par téléphone.*

## Fiches liées
- [[Attaque_Danemark_2023]]
- [[Attaque_Pologne_2025]]
- [[Attaques_courantes_Active_Directory]]
- [[Modele_d_administration_en_niveaux]]
- [[Journaux_d_evenements_Windows]]
- [[Bastion_d_administration]]
- [[Segmentation_et_zones]]

## Sources
- [S1] *PRC State-Sponsored Actors Compromise and Maintain Persistent Access to U.S. Critical Infrastructure (AA24-038A)*, CISA, NSA, FBI et autres, version page consultée, 2024-02-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-038a
- [S2] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
