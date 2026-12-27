---
id: SAV-14-057
titre: Ukraine, 23 décembre 2015 : la première coupure de courant par cyberattaque
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Cyber-Attack Against Ukrainian Critical Infrastructure (IR-ALERT-H-16-056-01)"
    organisme: CISA (ICS-CERT)
    version: "révision du 2021-07-20"
    date: 2021-07-20
    url: https://www.cisa.gov/news-events/ics-alerts/ir-alert-h-16-056-01
  - titre: "Analysis of the Cyber Attack on the Ukrainian Power Grid"
    organisme: E-ISAC et SANS ICS
    version: "18/03/2016"
    date: 2016-03-18
    url: https://nsarchive.gwu.edu/sites/default/files/documents/3891751/SANS-and-Electricity-Information-Sharing-and.pdf
  - titre: "2015 Ukraine Electric Power Attack (C0028)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0028/
  - titre: "KillDisk (S0607)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0607/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Ukraine, 23 décembre 2015 : la première coupure de courant par cyberattaque

## L'essentiel en 3 lignes
- Trois distributeurs d'électricité ukrainiens sont attaqués à **30 minutes** d'intervalle ; environ **225 000** clients perdent le courant plusieurs heures [S1].
- Les disjoncteurs ont été ouverts **à la main**, par des humains à distance, avec les outils et les comptes **légitimes** de l'exploitant.
- Tout le reste (effacement, convertisseurs détruits, onduleurs, téléphone saturé) servait à **retarder le retour** du courant.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 23 décembre 2015, vers 15 h 35 [S2] |
| Victimes | Trois distributeurs régionaux (*oblenergos*) [S1] |
| Postes coupés | Au moins 27 sur les trois entreprises, chiffre jugé bas [S2] ; chez Kyivoblenergo, 7 postes 110 kV et 23 postes 35 kV [S2] |
| Durée | Plusieurs heures ; environ 6 heures selon MITRE [S3] |
| Préparation | Accès acquis plus de **six mois** avant [S2] |
| Logiciels | BlackEnergy 3, KillDisk, client SSH modifié [S3] |
| Auteur | Sandworm [S3] ; attribué par les États-Unis à des acteurs étatiques russes en 2021 [S1] |

### Chronologie
| Moment | Fait |
|---|---|
| Mars 2015 | Début de l'attaque selon la frise du rapport [S2] |
| Printemps | Courriels avec documents Excel ou Word à macro [S2] |
| Six mois | Vol de comptes, cartographie, étude de **trois** logiciels de conduite différents [S2] |
| 23 décembre, 15 h 35 | Ouverture des disjoncteurs [S2] |
| Au même moment | Micrologiciels détruits, postes effacés, standard téléphonique saturé |
| Quelques heures après | Retour du courant en marche **manuelle** |
| Longtemps après | Exploitation toujours en mode dégradé [S1] |

### Phase 1 : s'installer dans l'informatique de gestion
1. **Courriel** vers des agents administratifs. Le document demande d'activer les macros ; aucune faille n'est utilisée [S2].
2. **BlackEnergy 3** s'installe et contacte son serveur en HTTP.
3. **Vol de mots de passe** : enregistreur de frappe, écoute du réseau [S3].
4. **Comptes de domaine** créés et utilisés comme des comptes normaux [S3].
5. L'attaquant **abandonne** ses premiers accès voyants pour se fondre dans les usages [S2].

### Phase 2 : passer dans le réseau de conduite
Le VPN entre le réseau de gestion et le réseau de conduite n'avait, semble-t-il, **pas de second facteur** [S2]. Avec un compte valide, l'attaquant entre comme un exploitant.

### Phase 3 : l'attaque
```text
          +-- prise de contrôle de la souris des opérateurs --> disjoncteurs OUVERTS
          |
15 h 35 --+-- micrologiciel corrompu --> convertisseurs série/Ethernet morts --> plus de télécommande
          |
          +-- onduleurs programmés pour s'arrêter --> serveurs et téléphones éteints
          |
          +-- milliers d'appels au standard --> clients injoignables
          |
          +-- KillDisk --> postes et serveurs effacés, y compris une IHM dans un RTU
```
| Rôle | Élément [S2] |
|---|---|
| **Attaque principale** | Détournement de la supervision, ouverture des disjoncteurs |
| **Soutien** | Onduleurs, appels téléphoniques en masse |
| **Amplification** | KillDisk, micrologiciels des convertisseurs |

Des opérateurs ont vu **leur propre souris** bouger : l'attaquant utilisait un outil d'assistance à distance déjà présent [S3].

### Pourquoi les convertisseurs ?
Un convertisseur série/Ethernet relie le réseau informatique aux équipements anciens du poste électrique. Sans lui, plus de commande à distance, même si l'on répare tous les ordinateurs. Le rapport parle de « faire sauter les ponts » [S2]. Voir [[Liaisons_serie_RS232_RS422_RS485_UART]].

### Ce qui a permis le retour du courant
Des équipes se sont rendues dans les postes et ont refermé les disjoncteurs **à la main**. Un réseau entièrement automatisé, sans mode manuel ni personnel formé, aurait attendu bien plus longtemps.

### Ce que l'on pouvait voir, sur six mois
| Moment | Indice |
|---|---|
| Mars | Macro activée sur un poste administratif, `rundll32.exe` inhabituel |
| Printemps, été | Nouveau compte à privilèges ; connexions VPN à des heures inhabituelles |
| Automne | Inventaire du réseau de conduite depuis un poste de bureau |
| Avant l'attaque | Modification de la programmation des onduleurs |
| Jour J | Sessions d'assistance ouvertes sans demande |

Aucune surveillance active du réseau de conduite ne semble avoir existé [S2].

### Points discutés
| Sujet | Positions |
|---|---|
| Rôle de BlackEnergy | L'ICS-CERT ne sait pas s'il a servi à l'attaque [S1] ; le SANS le range parmi les moyens d'accès, et note que ni lui ni KillDisk ne pouvaient **causer** la coupure [S2] |
| Preuves techniques | L'équipe américaine s'est appuyée sur des entretiens et n'a pas pu tout vérifier elle-même [S1] |
| Gravité | Faible à l'échelle du pays, élevée pour les entreprises touchées [S2] |

## Risques et attaques
### Techniques, selon MITRE [S3]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Phishing: Spearphishing Attachment* | T1566.001 | Documents à macro |
| *External Remote Services*, *Valid Accounts* | T0822, T0859 | VPN avec comptes volés |
| *Remote Services* | T0886 | Outil d'assistance pour déplacer la souris |
| *Graphical User Interface* | T0823 | Disjoncteurs ouverts depuis l'IHM |
| *Unauthorized Message: Command Message* | T1692.001 | Ordres aux postes |
| *Modify Firmware: System Firmware* | T1693.001 | Convertisseurs détruits |
| *Block Communications: Serial COM* | T1695.001 | Équipements aval injoignables |
| *Device Restart/Shutdown* | T0816 | Onduleurs programmés |
| *Denial of Service* | T0814 | Standard téléphonique, convertisseurs |
| *Data Destruction* (KillDisk [S4]) | T0809 | Postes et serveurs effacés |
| *Loss of Control*, *Loss of Availability* | T0827, T0826 | Conduite perdue, courant coupé |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Pas besoin de logiciel industriel spécial | Surveiller l'usage des outils **légitimes** |
| Six mois de présence, six mois pour détecter | Relire les connexions VPN et les nouveaux comptes chaque semaine |
| La reprise est attaquée en même temps | Rechanges de convertisseurs, micrologiciels d'origine hors ligne |
| Les onduleurs sont des ordinateurs | Les inventorier, changer leurs mots de passe, isoler leur gestion |
| Le téléphone fait partie de l'incident | Un moyen de communication indépendant du réseau |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S5] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S5] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S5] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S5] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S5] |
| Revue régulière des intervenants et de leurs comptes (R17) | Essentiel | Recommandation | [S5] |
| Journaux envoyés sur un serveur distant (R209) | Renforcé | Recommandation | [S5] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S5] |
| Restauration des sauvegardes essayée régulièrement (R10) | Essentiel | Recommandation | [S5] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S5] |
| Prévoir une marche sûre en supposant que le système de conduite **agit contre** l'exploitant | Essentiel | Recommandation | [S1] |
| Accès distant des fournisseurs : ouvert par l'exploitant, limité dans le temps | Essentiel | Recommandation | [S1] |
| Convertisseurs de rechange et micrologiciels d'origine hors ligne | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : relier trois journaux (VPN, comptes, ordres) pour voir l'attaque avant et pendant.

**`vpn.csv`**
```text
date;heure;compte;origine
2015-11-02;09:05;o.dispatch1;10.1.4.11
2015-11-03;09:02;o.dispatch1;10.1.4.11
2015-11-04;02:47;o.dispatch1;10.1.9.80
2015-11-04;13:55;o.dispatch2;10.1.4.12
2015-12-23;15:31;o.dispatch1;10.1.9.80
2015-12-23;15:32;o.dispatch2;10.1.9.80
```

**`ordres.csv`**
```text
date;heure;compte;ordre
2015-12-22;10:12;o.dispatch1;ouvrir D-114
2015-12-23;15:35;o.dispatch1;ouvrir D-101
2015-12-23;15:35;o.dispatch2;ouvrir D-207
2015-12-23;15:36;o.dispatch1;ouvrir D-102
2015-12-23;15:36;o.dispatch2;ouvrir D-208
2015-12-23;15:37;o.dispatch1;ouvrir D-103
```

**`relie.py`**
```python
# relie.py vpn.csv ordres.csv : anomalies d'accès puis rafales d'ouvertures
import csv, sys
from datetime import datetime, timedelta
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
t = lambda l: datetime.fromisoformat(l["date"] + " " + l["heure"])
habit, comptes = {}, {}
for l in lire(sys.argv[1]):
    h = habit.setdefault(l["compte"], l["origine"]); m = []
    if l["origine"] != h: m.append(f"origine {l['origine']} au lieu de {h}")
    if not 6 <= t(l).hour < 20: m.append("hors horaires")
    comptes.setdefault((l["date"], l["origine"]), set()).add(l["compte"])
    if len(comptes[(l["date"], l["origine"])]) > 1: m.append("plusieurs comptes depuis le même poste")
    if m: print(f"VPN    {t(l)} {l['compte']} : {', '.join(m)}")
o = [l for l in lire(sys.argv[2]) if l["ordre"].startswith("ouvrir")]
for i, l in enumerate(o):
    n = [x for x in o if t(l) <= t(x) <= t(l) + timedelta(minutes=5)]
    if len(n) >= 4:
        print(f"ORDRES {t(l)} : {len(n)} ouvertures en 5 minutes par {len({x['compte'] for x in n})} comptes"); break
```

```bash
python3 relie.py vpn.csv ordres.csv
```

Résultat obtenu :
```text
VPN    2015-11-04 02:47:00 o.dispatch1 : origine 10.1.9.80 au lieu de 10.1.4.11, hors horaires
VPN    2015-12-23 15:31:00 o.dispatch1 : origine 10.1.9.80 au lieu de 10.1.4.11
VPN    2015-12-23 15:32:00 o.dispatch2 : origine 10.1.9.80 au lieu de 10.1.4.12, plusieurs comptes depuis le même poste
ORDRES 2015-12-23 15:35:00 : 5 ouvertures en 5 minutes par 2 comptes
```

Données **fictives**.

**Questions**
1. Quel est le premier signal, et combien de temps avant ? *Le 4 novembre à 2 h 47 : 49 jours.*
2. Une limite automatique d'ouvertures aurait-elle aidé ? *Oui, si elle est appliquée **dans l'automate** ou le poste, pas dans l'IHM que l'attaquant pilote.*
3. Le délestage légitime ouvre aussi beaucoup de disjoncteurs. Comment le distinguer ? *Ordre d'exploitation préalable, confirmé par téléphone.*

## Fiches liées
- [[Attaque_Industroyer]]
- [[Attaque_Ukraine_2022_MicroSCADA]]
- [[Attaque_Pologne_2025]]
- [[Attaques_sur_les_automates_et_lecons]]
- [[IHM_SCADA_et_historisation]]
- [[Authentification_multifacteur]]
- [[Liaisons_serie_RS232_RS422_RS485_UART]]
- [[Attaques_courantes_Active_Directory]]

## Sources
- [S1] *Cyber-Attack Against Ukrainian Critical Infrastructure (IR-ALERT-H-16-056-01)*, CISA (ICS-CERT), version révision du 2021-07-20, 2021-07-20 — https://www.cisa.gov/news-events/ics-alerts/ir-alert-h-16-056-01
- [S2] *Analysis of the Cyber Attack on the Ukrainian Power Grid*, E-ISAC et SANS ICS, version 18/03/2016, 2016-03-18 — https://nsarchive.gwu.edu/sites/default/files/documents/3891751/SANS-and-Electricity-Information-Sharing-and.pdf
- [S3] *2015 Ukraine Electric Power Attack (C0028)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0028/
- [S4] *KillDisk (S0607)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0607/
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
