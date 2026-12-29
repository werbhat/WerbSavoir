---
id: SAV-14-077
titre: AA26-231A, août 2026 - automates Siemens S7 et scripts écrits par une IA
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)"
    organisme: NSA, CISA, FBI, DOE, EPA
    version: "page consultée"
    date: 2026-08-19
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AA26-231A, août 2026 : automates Siemens S7 et scripts écrits par une IA

## L'essentiel en 3 lignes
- Le **19 août 2026**, cinq agences américaines alertent : des attaquants repèrent et testent les automates **Siemens S7** exposés [S1].
- Leurs scripts sont produits avec l'aide d'une **IA** et déguisés en outils de surveillance.
- Aucun dégât n'est décrit : c'est la phase de **préparation**, donc le moment d'agir.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur [S1] |
|---|---|
| Publication | 19 août 2026, par NSA, CISA, FBI, DOE et EPA |
| Matériel | S7-200, S7-300, S7-400, S7-1200, S7-1500, **y compris** les modèles de sûreté F |
| Protocole | S7comm, TCP 102 |
| Secteurs | Industrie critique, énergie, eau, chimie, alimentation, bâtiments commerciaux |
| Auteur | Non nommé |
| Effet constaté | Reconnaissance et mise au point d'outils |

### Déroulé
```text
Censys, ZoomEye --> automates visibles --> script Python + snap7 --> lecture des blocs de données
                                                                 '-> essais d'écriture
```
| Étape | Détail [S1] |
|---|---|
| Recherche | Bases publiques d'équipements exposés |
| Fabrication | Code produit et corrigé rapidement avec une IA, à partir d'informations publiques |
| Accès | Protection absente ou minimale |
| Bibliothèque | **snap7**, libre et légitime, utilisée par de vrais outils de supervision |
| Déguisement | Le script se présente comme un outil de surveillance |
| Actions | Lecture et écriture de blocs de données |

### Ce que l'IA change, et ce qu'elle ne change pas
| Change | Ne change pas |
|---|---|
| Moins de connaissances nécessaires | Il faut toujours **atteindre** l'automate |
| Un essai se corrige en minutes | Un accès refusé reste refusé |
| Adaptation rapide à chaque modèle | Les bonnes défenses restent les mêmes |

L'IA n'a pas inventé de faille : elle abaisse le **prix** d'attaques déjà possibles.

### Lire une trame S7comm
```text
03 00 00 1F | 02 F0 80 | 32 01 ... | 04 01 | 12 0A 10 02 00 01 00 01 84 00 00 00
TPKT, long.   COTP       S7, demande  lire    1 octet, bloc DB1, zone 84
```
| Code de fonction | Sens | À surveiller |
|---|---|---|
| 0x04 | Lire | Depuis une source nouvelle |
| 0x05 | Écrire | Depuis tout autre poste que la supervision |
| 0x1A à 0x1C | Charger un bloc dans l'automate | Hors intervention |
| 0x1D à 0x1F | Lire un bloc du programme | Hors intervention |
| 0x28, 0x29 | Commande, arrêt | Toujours |

Le détail du protocole est dans [[S7comm_fonctionnement]].

### Détecter : les cinq familles de l'avis
| Famille | Exemple |
|---|---|
| Comportement S7 anormal | Écriture hors créneau, source qui n'est pas une station d'ingénierie |
| Reconnaissance | Adresses successives sur le port 102, lecture des propriétés de l'unité centrale |
| Traces d'outils | `snap7.dll` ou Python hors des postes prévus |
| Horaires | Rythme trop régulier pour un humain, modification sans bon de travail |
| Origine | Pays sans lien avec vos fournisseurs |

### Sept actions demandées
1. **Inventorier** les S7 et comparer leurs versions à une copie de référence.
2. **Corriger**, en commençant par les automates exposés.
3. **Séparer** : port 102 fermé en bordure.
4. **Restreindre** : protection de l'unité centrale, mots de passe, second facteur à distance.
5. **Surveiller** le port 102 et les opérations PUT/GET.
6. **Durcir** : serveur web et protocoles inutiles désactivés.
7. **Demander** conseil à Siemens pour chaque modèle.

### Que faire selon la génération
| Modèle | Réalité |
|---|---|
| S7-200, S7-300, S7-400 | S7comm d'origine : protection limitée. **Cloisonner** est la vraie mesure |
| S7-1200, S7-1500 | Niveaux d'accès, PUT/GET à désactiver, communication protégée selon le micrologiciel |

Voir la fiche de chaque modèle, liée plus bas.

## Risques et attaques
### Techniques, d'après l'avis officiel [S1]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Search Open Technical Databases: Scan Databases* | T1596.005 | Automates exposés |
| *Develop Capabilities: Exploits* | T1587.004 | Scripts |
| *Obtain Capabilities: Artificial Intelligence* | T1588.007 | Aide au développement |
| *Insecure Credentials* | T1694 | Protection absente |
| *Native API* | T0834 | snap7 |
| *Masquerading* | T0849 | Faux outil de surveillance |
| *Data from Local System* | T0893 | Lecture de blocs |
| *Modify Controller Tasking* | T0821 | Essais d'écriture |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| L'obscurité ne protège plus | Le protocole est connu, l'IA l'explique à tous |
| L'outil légitime peut être hostile | Liste des postes **autorisés** à utiliser snap7 |
| Même la gamme de sûreté est citée | Réseau de sûreté séparé, mot de passe de sûreté |
| La reconnaissance est un avertissement | Un balayage du port 102 déclenche une enquête |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S2] |
| Cartographie du système industriel établie et tenue à jour (R5, R6) | Essentiel | Recommandation | [S2] |
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S2] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S2] |
| Mécanismes de sécurité de l'automate activés (R162) | Essentiel | Recommandation | [S2] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S2] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S2] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S2] |
| Port TCP 102 bloqué en bordure de réseau | Essentiel | Recommandation | [S1] |
| Serveur web de l'automate désactivé s'il est inutile | Essentiel | Recommandation | [S1] |
| Alerte sur toute écriture PUT non autorisée | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : décoder des trames S7comm enregistrées, repérer le balayage et l'écriture. Rien n'est envoyé.

**`trames.txt`**
```text
09:00:00 10.20.0.10 10.20.1.1 0300001F02F080320100000001000E00000401120A10020001000184000000
09:00:02 10.20.0.77 10.20.1.1 0300001F02F080320100000001000E00000401120A10020001000184000000
09:00:04 10.20.0.77 10.20.1.2 0300001F02F080320100000001000E00000401120A10020001000184000000
09:00:06 10.20.0.77 10.20.1.3 0300001F02F080320100000001000E00000401120A10020001000184000000
09:00:08 10.20.0.77 10.20.1.3 0300002402F080320100000002000E00050501120A100200010001840000000004000801
```

**`s7lire.py`**
```python
# s7lire.py trames.txt postes_autorises(virgules) : décode S7comm et repère les écarts
import sys
F = {0x04: "lire", 0x05: "ÉCRIRE", 0x1A: "charger un bloc", 0x1D: "extraire un bloc", 0x28: "commande", 0x29: "ARRÊT"}
aut, vus = set(sys.argv[2].split(",")), {}
s = lambda h: sum(int(x) * k for x, k in zip(h.split(":"), (3600, 60, 1)))
for l in open(sys.argv[1], encoding="utf-8"):
    h, src, dst, x = l.split(); b = bytes.fromhex(x)
    assert b[0] == 3 and int.from_bytes(b[2:4], "big") == len(b) and b[7] == 0x32, "trame mal formée"
    f, db = b[17], int.from_bytes(b[25:27], "big")
    a = "" if src in aut else "  <-- source non autorisée"
    print(f"{h} {src} -> {dst} {F.get(f, hex(f))} DB{db}{a}")
    vus.setdefault(src, {}).setdefault(dst, s(h))
for src, d in vus.items():
    t = sorted(d.values()); e = {y - x for x, y in zip(t, t[1:])}
    if len(d) >= 3: print(f"BALAYAGE : {src}, {len(d)} automates" + (f", un toutes les {e.pop()} s exactement : script" if len(e) == 1 else ""))
```

```bash
python3 s7lire.py trames.txt 10.20.0.10
```

Résultat obtenu :
```text
09:00:00 10.20.0.10 -> 10.20.1.1 lire DB1
09:00:02 10.20.0.77 -> 10.20.1.1 lire DB1  <-- source non autorisée
09:00:04 10.20.0.77 -> 10.20.1.2 lire DB1  <-- source non autorisée
09:00:06 10.20.0.77 -> 10.20.1.3 lire DB1  <-- source non autorisée
09:00:08 10.20.0.77 -> 10.20.1.3 ÉCRIRE DB1  <-- source non autorisée
BALAYAGE : 10.20.0.77, 3 automates, un toutes les 2 s exactement : script
```

Données **fictives**.

**Questions**
1. Qu'est-ce qui distingue ce script d'un humain ? *La régularité : deux secondes exactement.*
2. Votre supervision utilise snap7. Faut-il l'interdire ? *Non : l'autoriser depuis cette machine seulement.*
3. Que vérifier après la dernière trame ? *La valeur écrite dans DB1, puis le programme entier.*

## Fiches liées
- [[Attaque_Automates_AA26_097A]]
- [[Attaque_Stuxnet]]
- [[S7comm_securite]]
- [[Siemens_S7_200]]
- [[Siemens_S7_300]]
- [[Siemens_S7_400]]
- [[Siemens_S7_1200]]
- [[Siemens_S7_1500]]
- [[Attaques_sur_les_automates_et_lecons]]

## Sources
- [S1] *Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S2] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
