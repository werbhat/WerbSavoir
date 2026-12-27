---
id: SAV-14-066
titre: AcidRain et KA-SAT, 2022 : des éoliennes rendues muettes par satellite
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "KA-SAT Network cyber attack overview"
    organisme: Viasat
    version: "page consultée"
    date: 2022-03-30
    url: https://www.viasat.com/perspectives/corporate/2022/ka-sat-network-cyber-attack-overview/
  - titre: "Viasat says KA-SAT outage caused by a cyber event"
    organisme: The Stack (presse)
    version: "page consultée"
    date: 2022-02-28
    url: https://www.thestack.technology/viasat-ka-sat-outage-cyber/
  - titre: "AcidRain (S1125)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1125/
  - titre: "ICS Techniques"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/ics/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AcidRain et KA-SAT, 2022 : des éoliennes rendues muettes par satellite

## L'essentiel en 3 lignes
- Le **24 février 2022**, au début de l'invasion de l'Ukraine, des dizaines de milliers de modems satellite s'arrêtent en 45 minutes [S1].
- En Allemagne, **5 800 éoliennes** perdent leur télésurveillance, sans cesser de produire [S2].
- L'éolien n'était pas visé : c'est un **dommage collatéral** par un fournisseur commun.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 24 février 2022 |
| Cible | Réseau KA-SAT, service grand public ; modems SurfBeam2 [S1] |
| Logiciel | AcidRain, effaceur pour processeurs MIPS [S3] |
| Effet industriel | 5 800 éoliennes Enercon, 11 GW, sans surveillance à distance [S2] |
| Non touchés | Le satellite lui-même, les données des clients, les clients gouvernementaux directs, selon l'opérateur [S1] |
| Remise en service | Près de 30 000 modems neufs expédiés [S1] |

### Chronologie (heures universelles)
| Heure | Fait [S1] |
|---|---|
| 3 h 02 | Trafic malveillant massif venant de modems situés en Ukraine : d'autres modems perdent le réseau |
| Vers 4 h 15 | Des dizaines de milliers de modems quittent le réseau en 45 minutes, dans plusieurs pays d'Europe |
| Jours suivants | Ils n'essaient même plus de se reconnecter |

### Déroulé
```text
Boîtier VPN mal configuré
      --> segment d'administration du réseau satellite
            --> segment qui pilote les modems
                  --> commandes d'administration LÉGITIMES, envoyées à tous à la fois
                        --> mémoire flash des modems écrasée
```
Aucune faille du modem n'a été nécessaire, d'après l'opérateur : l'attaquant a utilisé la fonction qui sert à **gérer** les modems [S1].

### Ce que fait AcidRain
| Étape | Action [S3] |
|---|---|
| 1 | Cherche les fichiers et les mémoires de l'appareil |
| 2 | Les écrase, ou les efface par des appels directs au pilote |
| 3 | Redémarre : l'appareil n'a plus rien à charger |

### Points discutés
| Sujet | Positions |
|---|---|
| Rôle d'AcidRain | MITRE associe le logiciel à la panne [S3] ; la page de l'opérateur parle de commandes destructrices sans citer de nom [S1] |
| Modems détruits ? | Selon l'opérateur, récupérables par une remise à zéro d'usine ; il a tout de même préféré les **remplacer** pour aller vite [S1] |
| Parenté | MITRE relève des ressemblances avec VPNFilter [S3] |

### Pourquoi les éoliennes ont continué à tourner
Une éolienne se règle **seule** : orientation, pales, freins. La liaison sert à surveiller et à donner des consignes. C'est l'architecture à rechercher : la perte de la liaison doit coûter du confort, pas de la sécurité.

| Fonction | Sans liaison |
|---|---|
| Production, arrêt de sécurité | Continue, en local |
| Diagnostic d'une panne | Perdu : il faut se déplacer |
| Réduction demandée par le réseau électrique | À contrôler pour chaque parc |

### Ce que l'on pouvait voir côté exploitant
| Indice | Sens |
|---|---|
| Des dizaines de sites muets **à la même minute** | Panne commune, pas des pannes locales |
| Sites du même fournisseur seulement | Fournisseur en cause |
| Production normale au compteur | Seule la liaison est tombée |

## Risques et attaques
### Techniques, selon MITRE [S3]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *File and Directory Discovery* | T1083 | Recherche des mémoires |
| *Data Destruction* | T1485 | Fichiers effacés |
| *Disk Wipe: Disk Content Wipe* | T1561.001 | Mémoires écrasées |
| *System Shutdown/Reboot* | T1529 | Redémarrage final |
| *Loss of View*, avis de l'auteur [S4] | T0829 | Éoliennes |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Un fournisseur unique est un point de panne unique | Deux liaisons de **nature** différente pour les sites vitaux |
| L'outil d'administration de masse est une arme | Déploiement par vagues, double validation |
| L'autonomie locale sauve | Exiger au contrat le fonctionnement sans liaison |
| Le remplacement prend des semaines | Stock de modems, procédure de pose |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Cartographie du système industriel établie et tenue à jour (R5, R6) | Essentiel | Recommandation | [S5] |
| Équipements dans des armoires à accès contrôlé (R68) | Essentiel | Recommandation | [S5] |
| Comptes des personnes parties supprimés (R86) | Essentiel | Recommandation | [S5] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S5] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S5] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S5] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S5] |
| Inventaire des sites par fournisseur de liaison | Essentiel | Avis | WerbSavoir |
| Liaison de secours pour les sites vitaux | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : à partir des pertes de liaison, dire s'il s'agit d'une panne locale ou d'une cause commune.

**`pertes.csv`**
```text
heure;site
02:10;P-07
04:16;P-01
04:17;P-02
04:19;P-03
04:22;P-05
```

**`parc.csv`**
```text
site;fournisseur;secours
P-01;SatA;non
P-02;SatA;oui
P-03;SatA;non
P-04;Fibre;non
P-05;SatA;non
P-06;Mobile;non
P-07;Fibre;non
```

**`commun.py`**
```python
# commun.py pertes.csv parc.csv fenetre_min : cause commune d'une perte de liaison
import csv, sys
from collections import Counter
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
mn = lambda h: int(h[:2]) * 60 + int(h[3:])
parc = {l["site"]: l for l in lire(sys.argv[2])}
p, F = lire(sys.argv[1]), int(sys.argv[3])
total = Counter(l["fournisseur"] for l in parc.values())
vus = set()
for a in p:
    if a["site"] in vus: continue
    g = [b["site"] for b in p if 0 <= mn(b["heure"]) - mn(a["heure"]) <= F]
    vus |= set(g)
    if len(g) < 3: print(f"{a['heure']} {g} : panne locale probable"); continue
    for f, n in Counter(parc[s]["fournisseur"] for s in g).items():
        print(f"{a['heure']} CAUSE COMMUNE : {f}, {n} site(s) perdus sur {total[f]}")
        print("   sans secours, à visiter :", [s for s in g if parc[s]["secours"] == "non"])
```

```bash
python3 commun.py pertes.csv parc.csv 10
```

Résultat obtenu :
```text
02:10 ['P-07'] : panne locale probable
04:16 CAUSE COMMUNE : SatA, 4 site(s) perdus sur 4
   sans secours, à visiter : ['P-01', 'P-03', 'P-05']
```

Données **fictives**.

**Questions**
1. Qui appeler en premier à 4 h 25 ? *Le fournisseur, pas quatre techniciens.*
2. Le secours de P-02 passe par une carte SIM du même groupe. Est-ce suffisant ? *Non, sauf preuve que les deux réseaux d'administration sont séparés.*

## Fiches liées
- [[Attaque_Fuxnet]]
- [[Attaque_Pologne_2025]]
- [[Attaque_Ukraine_2022_MicroSCADA]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Segmentation_et_zones]]

## Sources
- [S1] *KA-SAT Network cyber attack overview*, Viasat, version page consultée, 2022-03-30 — https://www.viasat.com/perspectives/corporate/2022/ka-sat-network-cyber-attack-overview/
- [S2] *Viasat says KA-SAT outage caused by a cyber event*, The Stack (presse), version page consultée, 2022-02-28 — https://www.thestack.technology/viasat-ka-sat-outage-cyber/
- [S3] *AcidRain (S1125)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S1125/
- [S4] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
