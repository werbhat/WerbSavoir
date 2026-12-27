---
id: SAV-14-064
titre: Oldsmar, 2021 : l'eau potable et une attaque jamais confirmée
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Compromise of U.S. Water Treatment Facility (AA21-042A)"
    organisme: CISA, FBI, EPA et MS-ISAC
    version: "dernière révision"
    date: 2021-02-12
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-042a
  - titre: "Ongoing Cyber Threats to U.S. Water and Wastewater Systems (AA21-287A)"
    organisme: FBI, CISA, EPA et NSA
    version: "page consultée"
    date: 2021-10-14
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-287a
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
  - titre: "Florida city water cyber incident allegedly caused by employee error"
    organisme: Route Fifty (presse)
    version: "page consultée"
    date: 2023-03-21
    url: https://www.route-fifty.com/cybersecurity/2023/03/florida-city-water-cyber-incident-allegedly-caused-employee-error/384267/
  - titre: "Oldsmar's Cyber Attack Raises the Alarm for the Water Industry"
    organisme: Cisco
    version: "page consultée"
    date: 2021-02-17
    url: https://blogs.cisco.com/security/oldsmars-cyber-attack-raises-the-alarm-for-the-water-industry
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Oldsmar, 2021 : l'eau potable et une attaque jamais confirmée

## L'essentiel en 3 lignes
- Le **5 février 2021**, la consigne de **soude** d'une usine d'eau potable américaine est augmentée depuis l'écran de conduite ; un agent la corrige aussitôt [S1].
- Le FBI n'a **pas pu confirmer** une intrusion ciblée [S1] : l'erreur humaine reste possible.
- Attaque ou erreur, la leçon est la même : **le procédé doit refuser** une valeur dangereuse.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 5 février 2021 [S1] |
| Lieu | Usine d'eau potable ; comté de Pinellas, Floride (Oldsmar) |
| Action | Quantité d'hydroxyde de sodium augmentée, avec le logiciel de supervision lui-même [S1] |
| Effet | **Aucun** : la modification est vue et corrigée avant l'alarme automatique [S1] |
| Entrée | Peut-être un logiciel de bureau à distance comme TeamViewer ; non confirmé [S1] |
| Faiblesses relevées | Mots de passe mal gérés, système d'exploitation dépassé [S1] |

### Les deux récits
| Version | Ce qu'elle dit | Source |
|---|---|---|
| Intrusion | Des acteurs non identifiés ont obtenu un accès non autorisé | Première partie de [S1] |
| Doute officiel | Le FBI n'a pas pu confirmer que l'incident provenait d'une intrusion ciblée | Même avis, [S1] |
| Erreur interne | En mars 2023, l'ancien directeur de la ville parle d'un « non-événement » dû à une erreur d'employé, et dit que le FBI a conclu de même ; le FBI a refusé de commenter | Presse, [S5] |

Beaucoup de présentations ne citent que la première version. Ce cas est donc aussi un exercice d'**esprit critique** : une histoire spectaculaire peut rester célèbre après avoir été mise en doute.

La valeur de la consigne n'est pas dans l'avis officiel. Elle est rapportée par Cisco : 11 100 ppm, pour 100 ppm en temps normal [S6].

### Ce qui se serait passé sans l'agent
L'avis indique que la supervision aurait de toute façon signalé le dépassement [S1]. Plusieurs barrières se succèdent en général :
```text
Consigne --> limite dans l'automate --> taille de la pompe --> mesure de pH --> réservoir --> analyses --> réseau
```
Il faut que **chacune** tienne sans compter sur les autres.

### La mesure la plus élégante de l'avis
Les agences conseillent des protections **physiques** [S1] :
| Barrière | Effet |
|---|---|
| Pompe doseuse de petite taille | Même à fond, elle ne peut pas atteindre un dosage dangereux |
| Réservoir journalier limité | La quantité disponible est bornée |
| Réducteur sur les vannes | Aucune ouverture brutale |
| Pressostat | Arrêt sans informatique |

Une petite collectivité sans équipe de cybersécurité peut les mettre en place.

### Le secteur de l'eau : des cas confirmés
Un avis d'octobre 2021 recense des intrusions aux États-Unis [S2] :
| Date | Fait |
|---|---|
| Mars 2019, Kansas | Un ancien employé, dont le compte était **toujours actif**, tente de nuire à distance |
| Septembre 2020, New Jersey | Rançongiciel Makop |
| Mars 2021, Nevada | Rançongiciel sur la supervision et les sauvegardes |
| Juillet 2021, Maine | Rançongiciel ZuCaNo sur la supervision ; marche manuelle |
| Août 2021, Californie | Rançongiciel Ghost, présent depuis un mois, sur trois serveurs |

### Ce que l'on doit pouvoir voir
Repris de la liste officielle [S2] :
- dosage de produit chimique inhabituel ;
- accès à la supervision à une heure anormale ;
- valeur qui **ne bouge plus** alors qu'elle varie d'ordinaire ;
- redémarrage inexpliqué ;
- fenêtre ou alerte inconnue à l'écran.

## Risques et attaques
### Techniques, avis de l'auteur d'après [S1] et [S3]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *External Remote Services* | T0822 | Bureau à distance, si l'intrusion est réelle |
| *Graphical User Interface* | T0823 | Consigne changée depuis l'IHM |
| *Modify Parameter* | T0836 | Dosage de soude |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| L'erreur et l'attaque ont le même effet | Les mêmes limites protègent des deux |
| L'opérateur attentif est une barrière | Mais une seule : la nuit, il est parfois absent |
| L'accès distant permanent est un cadeau | L'ouvrir à la demande, le refermer |
| Un compte partagé empêche de conclure | Sans compte nominatif, impossible de dire **qui** |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Contrôles de cohérence dans la logique de l'automate (R196) | Renforcé | Recommandation | [S4] |
| Modifications de paramètres journalisées (R206) | Essentiel | Recommandation | [S4] |
| Comptes des personnes parties supprimés (R86) | Essentiel | Recommandation | [S4] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S4] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S4] |
| Équipements obsolètes identifiés et cloisonnés (R107) | Essentiel | Recommandation | [S4] |
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S4] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S4] |
| Barrières physiques indépendantes de l'informatique | Essentiel | Recommandation | [S1] |
| Bureau à distance en démarrage manuel, sans accès permanent | Essentiel | Recommandation | [S1] |
| Mesures faites à la main, comparées à l'écran | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : programmer, en simulation, le contrôle de cohérence d'une consigne. En production, ce code se trouve **dans l'automate**.

**`demandes.csv`**
```text
heure;origine;consigne
08:00;local;100
08:05;local;110
08:06;distant;112
13:30;distant;11100
13:31;local;400
13:32;local;-5
```

**`dosage.py`**
```python
# dosage.py demandes.csv : limites d'une consigne de dosage (valeurs fictives, sans unité réelle)
import csv, sys
MINI, MAXI, PAS = 50, 150, 20       # bornes du procédé et variation maximale par demande
actuel = 100.0
for d in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    v, refus = float(d["consigne"]), []
    if not MINI <= v <= MAXI: refus.append(f"hors de {MINI}-{MAXI}")
    elif abs(v - actuel) > PAS: refus.append(f"variation supérieure à {PAS}")
    elif d["origine"] == "distant" and v > actuel: refus.append("hausse à confirmer sur place")
    if refus: print(f"{d['heure']} REFUS  {v:g} ({d['origine']}) : {refus[0]} ; consigne gardée à {actuel:g}")
    else: actuel = v; print(f"{d['heure']} accepté {v:g} ({d['origine']})")
```

```bash
python3 dosage.py demandes.csv
```

Résultat obtenu :
```text
08:00 accepté 100 (local)
08:05 accepté 110 (local)
08:06 REFUS  112 (distant) : hausse à confirmer sur place ; consigne gardée à 110
13:30 REFUS  11100 (distant) : hors de 50-150 ; consigne gardée à 110
13:31 REFUS  400 (local) : hors de 50-150 ; consigne gardée à 110
13:32 REFUS  -5 (local) : hors de 50-150 ; consigne gardée à 110
```

Données **fictives**.

**Questions**
1. Qui fixe les bornes ? *Le responsable du procédé, pas l'informaticien.*
2. Pourquoi les mettre dans l'automate et non dans l'IHM ? *Un attaquant peut écrire dans l'automate sans passer par l'IHM.*
3. Que faire si l'on doit vraiment sortir des bornes ? *Procédure écrite, deux personnes, action locale à clé.*

## Fiches liées
- [[Attaque_Maroochy_2000]]
- [[Attaque_Unitronics_CyberAv3ngers]]
- [[Attaque_Automates_AA26_097A]]
- [[RDP_securite]]
- [[Durcir_un_automate]]
- [[Fin_de_support_et_obsolescence]]

## Sources
- [S1] *Compromise of U.S. Water Treatment Facility (AA21-042A)*, CISA, FBI, EPA et MS-ISAC, version dernière révision, 2021-02-12 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-042a
- [S2] *Ongoing Cyber Threats to U.S. Water and Wastewater Systems (AA21-287A)*, FBI, CISA, EPA et NSA, version page consultée, 2021-10-14 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-287a
- [S3] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S5] *Florida city water cyber incident allegedly caused by employee error*, Route Fifty (presse), version page consultée, 2023-03-21 — https://www.route-fifty.com/cybersecurity/2023/03/florida-city-water-cyber-incident-allegedly-caused-employee-error/384267/
- [S6] *Oldsmar's Cyber Attack Raises the Alarm for the Water Industry*, Cisco, version page consultée, 2021-02-17 — https://blogs.cisco.com/security/oldsmars-cyber-attack-raises-the-alarm-for-the-water-industry
