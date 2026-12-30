---
id: SAV-14-061
titre: TRITON, 2017 - l'attaque contre la dernière barrière de sécurité
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "TTPs of Indicted State-Sponsored Russian Cyber Actors Targeting the Energy Sector (AA22-083A)"
    organisme: CISA, FBI et DOE
    version: "page consultée"
    date: 2022-03-24
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-083a
  - titre: "Attackers Deploy New ICS Attack Framework TRITON and Cause Operational Disruption to Critical Infrastructure"
    organisme: Mandiant (Google Cloud)
    version: "page consultée"
    date: 2017-12-14
    url: https://cloud.google.com/blog/topics/threat-intelligence/attackers-deploy-new-ics-attack-framework-triton/
  - titre: "Schneider Electric Triconex Tricon (Update B) (ICSA-18-107-02)"
    organisme: CISA
    version: "Update B"
    date: 2018-12-18
    url: https://www.cisa.gov/news-events/ics-advisories/icsa-18-107-02
  - titre: "Triton Safety Instrumented System Attack (C0030)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0030/
  - titre: "Triton (S1009)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1009/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "Case Study - Triton Malware Attack Against Petro Rabigh"
    organisme: Idaho National Laboratory (programme CyOTE)
    version: "30 juin 2022"
    date: 2022-06-30
    url: https://cyote.inl.gov/content/uploads/24/2025/12/CyOTE-Case-Study_TRITON.pdf
  - titre: "The inside story of the world's most dangerous malware"
    organisme: E&E News (presse)
    version: "page consultée"
    date: 2019-03-07
    url: https://www.eenews.net/articles/the-inside-story-of-the-worlds-most-dangerous-malware/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# TRITON, 2017 : l'attaque contre la dernière barrière de sécurité

## L'essentiel en 3 lignes
- En **2017**, un logiciel reprogramme des automates **de sûreté** Triconex dans une raffinerie étrangère, au Moyen-Orient [S1].
- Ces automates arrêtent l'usine quand elle devient dangereuse. Les neutraliser, c'est accepter un **risque pour des vies**.
- L'attaque est découverte par accident : une erreur a mis les automates en repli, ce qui a **arrêté l'usine** [S2].

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Année | 2017 ; publication le 14 décembre 2017 [S2] |
| Autres noms | TRISIS, HatMan [S1] |
| Victime | Raffinerie étrangère ; organisation du secteur de l'énergie au Moyen-Orient [S1] |
| Cible | Schneider Electric **Triconex Tricon**, processeur principal **MP 3008**, micrologiciels 10.0 à 10.4 [S3] |
| Auteur | Acteurs liés à l'institut russe **TsNIIKhM** ; un employé inculpé aux États-Unis [S1]. MITRE : TEMP.Veles [S4] |
| Effet | Arrêt de plusieurs jours [S1] ; plus d'une semaine selon MITRE [S4] |
| Blessés | Aucun mentionné |

La raffinerie est **Petro Rabigh**, en Arabie saoudite. Elle est nommée par la presse [S8] puis par une étude du laboratoire national de l'Idaho, faite à partir d'informations publiques [S7].

| Date (2017) | Fait [S7] |
|---|---|
| Mai au plus tard | Accès au réseau de gestion, au moins 90 jours avant l'attaque |
| 2 juin | Un automate de sûreté s'arrête ; la raffinerie stoppe. L'arrêt est pris pour une panne mécanique |
| 4 août, 19 h 43 | Six automates Triconex déclenchent l'arrêt de sûreté |
| 14 août | Reprise, après 10 jours ; perte estimée à 938 000 dollars |

La leçon est dans la deuxième ligne : le **premier** arrêt n'a pas été traité comme un incident de sécurité, et les attaquants ont gardé deux mois d'accès.

### Rappel : à quoi sert un automate de sûreté ?
| Couche | Rôle |
|---|---|
| Conduite (DCS, automates) | Faire fonctionner le procédé |
| **Sûreté (SIS)** | **Arrêter** si une limite est franchie |
| Protections mécaniques | Soupape, disque de rupture, mur |

Le Tricon a trois processeurs qui votent. Un défaut dans l'un ne provoque ni arrêt inutile, ni absence d'arrêt. Voir [[Automates_de_securite_SIS]].

### Trois façons d'abuser d'un SIS
| Option | Effet [S2] |
|---|---|
| 1. Provoquer un arrêt inutile | Perte financière |
| 2. Empêcher l'arrêt | Une situation dangereuse continue |
| 3. Empêcher l'arrêt **et** créer le danger par la conduite | Dommage matériel, humain, environnemental |

Mandiant estime, avec une confiance modérée, que le but à long terme était un dommage physique : l'attaquant tenait **déjà** la conduite et pouvait arrêter l'usine sans s'attaquer au SIS [S2].

### Déroulé
| Étape | Détail |
|---|---|
| 1. Entrée | Réseau de gestion, puis serveurs de rebond RDP et pare-feu industriels mal configurés [S4] |
| 2. Comptes | Mimikatz ; numéros de téléphone de comptes modifiés pour recevoir les codes SMS [S4] |
| 3. Discrétion | Fichiers renommés comme des mises à jour Windows ou des programmes Schneider [S4] |
| 4. Station du SIS | Prise à distance de la station d'ingénierie de sûreté [S2] |
| 5. TRITON | Programme `trilog.exe`, du nom d'un vrai outil Triconex [S2] |
| 6. Essais | Plusieurs tentatives **sur l'installation réelle** [S2] |
| 7. Échec | Les processeurs constatent un désaccord et passent en repli sûr [S2] |

### Les composants
```text
trilog.exe (Python compilé)
  |-- library.zip : TsHi (haut niveau) -> TsBase -> TsLow (UDP, protocole TriStation)
  |-- inject.bin  : code qui installe la charge
  '-- imain.bin   : charge résidente, donne la lecture et l'écriture en mémoire
```
| Point technique | Détail |
|---|---|
| Protocole | **TriStation**, non documenté publiquement, UDP **1502** [S5]. L'attaquant l'a reconstitué |
| Ajout discret | Le programme légitime **reste** en place ; le code malveillant est ajouté à la table d'exécution [S2] |
| Élévation | Faille du système du Tricon : passage en mode superviseur [S5] ; CVE-2018-7522 et CVE-2018-8872 [S3] |
| Persistance en mémoire | Le contrôle de cohérence entre mémoire vive et morte est désactivé [S5] |
| Effacement | En cas d'échec, retour à l'état précédent ou écriture d'un programme factice [S2] |

### La condition décisive : la clé
Pour écrire son programme, l'attaque avait besoin que la **clé physique** du Tricon soit sur **PROGRAM** [S3]. En position RUN, l'écriture est refusée. Un geste de deux secondes, gratuit, aurait changé l'histoire.

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Clé sur PROGRAM hors intervention | Voyant, alarme, ronde |
| Paquets UDP 1502 hors intervention, ou depuis une autre machine | Sonde sur le réseau de sûreté |
| `trilog.exe` non signé, avec un `library.zip` à côté | Station de sûreté |
| Connexion RDP vers la station de sûreté | Journaux Windows |
| **Défaut de diagnostic d'un processeur** | Journal du Tricon : à ne jamais acquitter sans comprendre |

### Idées reçues
| On lit souvent | Réalité |
|---|---|
| « La sûreté certifiée SIL protège des attaques » | Le SIL traite les **pannes**, pas la malveillance |
| « TRITON vise tous les automates Schneider » | Triconex Tricon MP 3008 ; aucune source ouverte ici ne cite les Modicon |
| « L'usine a explosé » | Non : elle s'est arrêtée |

## Risques et attaques
### Techniques, selon MITRE [S5] [S4]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Remote Services*, *Valid Accounts* | T0886, T0859 | Rebonds RDP |
| *Masquerading* | T0849 | `trilog.exe` |
| *Remote System Discovery: Broadcast Discovery* | T0846.002 | Recherche en UDP 1502 |
| *Detect Operating Mode* | T0868 | Lecture de la position de clé et de l'état |
| *Program Download: Program Append* | T0843.003 | Ajout de code sans remplacer |
| *Program Upload* | T0845 | Lecture préalable |
| *Exploitation for Privilege Escalation* | T0890 | Mode superviseur |
| *Exploitation for Evasion* | T0820 | Contrôle de cohérence désactivé |
| *Modify Firmware: System Firmware* | T1693.001 | Micrologiciel modifié en mémoire |
| *Indicator Removal on Host* | T0872 | Programme factice |
| *Loss of Safety* | T0880 | Capacité visée |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| La sûreté est une cible | L'inclure dans l'analyse cyber : [[EBIOS_Risk_Manager]] |
| La station de sûreté vaut le SIS lui-même | Aucune double connexion, aucun usage de bureau |
| Un arrêt « sans cause » mérite une enquête | Équipe mixte automatisme et cybersécurité avant redémarrage |
| Une protection physique bat un logiciel | Clé en RUN, retirée, sous registre |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Automates de sûreté cloisonnés des automates de conduite (R112) | Renforcé | Recommandation | [S6] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S6] |
| Console de programmation dédiée à son rôle (R190) | Essentiel | Recommandation | [S6] |
| Équipements dans des armoires à accès contrôlé (R68) | Essentiel | Recommandation | [S6] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S6] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S6] |
| Intégrité des logiciels et programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S6] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S6] |
| Clé jamais laissée sur PROGRAM hors intervention | Essentiel | Recommandation | [S2] |
| Alarme à l'écran si la clé est sur PROGRAM | Essentiel | Recommandation | [S3] |
| Station de sûreté reliée au seul réseau de sûreté | Essentiel | Recommandation | [S3] |
| Passerelle à sens unique pour les données issues du SIS | Élevé | Recommandation | [S2] |
| Passage à Tricon CX, version 11.4 ou plus récente | Renforcé | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : croiser la position de la clé, les interventions déclarées et le trafic UDP 1502.

**`cle.csv`**
```text
debut;fin;position
2017-05-02 08:00;2017-05-02 11:30;PROGRAM
2017-05-02 11:30;2017-05-10 09:00;RUN
2017-05-10 09:00;2017-06-30 00:00;PROGRAM
```

**`interventions.csv`**
```text
debut;fin;bon
2017-05-02 08:00;2017-05-02 12:00;BT-118
2017-05-10 09:00;2017-05-10 12:00;BT-131
```

**`flux1502.csv`**
```text
quand;source
2017-05-02 09:10;SIS-ING-01
2017-05-10 10:20;SIS-ING-01
2017-06-03 23:41;SIS-ING-01
2017-06-04 00:12;PC-DCS-07
```

**`sis.py`**
```python
# sis.py cle.csv interventions.csv flux1502.csv : clé et programmation hors intervention
import csv, sys
from datetime import datetime as D
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
d = D.fromisoformat
bons = [(d(l["debut"]), d(l["fin"]), l["bon"]) for l in lire(sys.argv[2])]
for l in lire(sys.argv[1]):
    if l["position"] != "PROGRAM": continue
    a, b = d(l["debut"]), d(l["fin"])
    couvert = sum((min(b, y) - max(a, x)).total_seconds() for x, y, _ in bons if x < b and y > a)
    reste = (b - a).total_seconds() - couvert
    if reste > 0: print(f"CLÉ : PROGRAM {reste / 86400:.1f} jours sans intervention, depuis le {a}")
for f in lire(sys.argv[3]):
    q = d(f["quand"]); m = []
    if not any(x <= q <= y for x, y, _ in bons): m.append("hors intervention")
    if f["source"] != "SIS-ING-01": m.append("source non autorisée")
    if m: print(f"UDP 1502 : {q} depuis {f['source']} : {', '.join(m)}")
```

```bash
python3 sis.py cle.csv interventions.csv flux1502.csv
```

Résultat obtenu :
```text
CLÉ : PROGRAM 50.5 jours sans intervention, depuis le 2017-05-10 09:00:00
UDP 1502 : 2017-06-03 23:41:00 depuis SIS-ING-01 : hors intervention
UDP 1502 : 2017-06-04 00:12:00 depuis PC-DCS-07 : hors intervention, source non autorisée
```

Données **fictives**.

**Questions**
1. Quelle erreur humaine se lit dans ces données ? *Après le bon BT-131, personne n'a remis la clé sur RUN.*
2. Le trafic du 3 juin vient de la bonne station. Est-ce rassurant ? *Non : dans l'attaque réelle aussi, la station légitime était l'outil.*
3. Où installer l'alarme de clé ? *Sur un pupitre indépendant de la station de sûreté.*

## Fiches liées
- [[Automates_de_securite_SIS]]
- [[Attaque_Stuxnet]]
- [[Attaques_sur_les_automates_et_lecons]]
- [[Stations_d_ingenierie]]
- [[Segmentation_et_zones]]
- [[Bastion_d_administration]]
- [[IEC_62443_industriel]]

## Sources
- [S1] *TTPs of Indicted State-Sponsored Russian Cyber Actors Targeting the Energy Sector (AA22-083A)*, CISA, FBI et DOE, version page consultée, 2022-03-24 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-083a
- [S2] *Attackers Deploy New ICS Attack Framework TRITON and Cause Operational Disruption to Critical Infrastructure*, Mandiant (Google Cloud), version page consultée, 2017-12-14 — https://cloud.google.com/blog/topics/threat-intelligence/attackers-deploy-new-ics-attack-framework-triton/
- [S3] *Schneider Electric Triconex Tricon (Update B) (ICSA-18-107-02)*, CISA, version Update B, 2018-12-18 — https://www.cisa.gov/news-events/ics-advisories/icsa-18-107-02
- [S4] *Triton Safety Instrumented System Attack (C0030)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0030/
- [S5] *Triton (S1009)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S1009/
- [S6] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S7] *Case Study: Triton Malware Attack Against Petro Rabigh*, Idaho National Laboratory (programme CyOTE), version 30 juin 2022, 2022-06-30 — https://cyote.inl.gov/content/uploads/24/2025/12/CyOTE-Case-Study_TRITON.pdf
- [S8] *The inside story of the world's most dangerous malware*, E&E News (presse), version page consultée, 2019-03-07 — https://www.eenews.net/articles/the-inside-story-of-the-worlds-most-dangerous-malware/
