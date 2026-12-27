---
id: SAV-14-014
titre: IHM, SCADA et historisation
domaine: 14_Actifs_industriels
sous_domaine: Supervision_et_postes
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "ICS Assets"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/assets/
  - titre: "Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2026-07-22"
    date: 2026-04-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
  - titre: "Avis conjoint sur la menace active visant les automates Siemens S7 (AA26-231A)"
    organisme: NSA, CISA, FBI, DOE, EPA
    version: "page consultée"
    date: 2026-08-19
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
  - titre: "Top 20 Secure PLC Coding Practices"
    organisme: plc-security.com
    version: "1.0"
    date: 2021-06-15
    url: https://plc-security.com/content/Top_20_Secure_PLC_Coding_Practices_V1.0.pdf
  - titre: "CVE-2023-6448 - Unitronics : mot de passe par défaut"
    organisme: CISA
    version: "CVE"
    date: 2023-12-05
    url: https://cveawg.mitre.org/api/cve/CVE-2023-6448
  - titre: "CVE-2011-4510 - WinCC et pupitres : script injecté"
    organisme: ICS-CERT
    version: "CVE"
    date: 2012-02-03
    url: https://cveawg.mitre.org/api/cve/CVE-2011-4510
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# IHM, SCADA et historisation

## L'essentiel en 3 lignes
- L'IHM **montre et commande** : la prendre, c'est piloter sans connaître l'automate, et mentir à l'opérateur.
- Trois défauts partout : compte partagé, Windows ancien, écran ouvert sur l'extérieur.
- L'historisation relie l'atelier à la gestion : elle doit être **poussée** vers une copie, jamais lue directement.

## Fonctionnement
### Les composants
| Élément [S1] | Rôle | Où le placer |
|---|---|---|
| Pupitre (IHM) | Écran de machine | Zone de la machine |
| Serveur SCADA | Collecte, alarmes, commandes | Supervision |
| Client SCADA | Écran d'opérateur | Supervision |
| **Historisation** | Archive | Exploitation, **copie** en DMZ |
| Serveur web du SCADA | Vue à distance | DMZ, **lecture seule** |
| Client léger, bureau distant | Affichage | Passerelle avec second facteur |

### Un poste d'opérateur n'est pas un poste de bureau
| Contrainte | Mauvaise réponse | Bonne réponse |
|---|---|---|
| Session toujours ouverte | Compte partagé administrateur | Session Windows limitée, identité **dans l'application** (badge) |
| Pas de verrouillage d'écran | Rien | Local fermé, commandes sensibles confirmées |
| Mise à jour difficile | Jamais | Deux postes redondants, l'un après l'autre |
| Antivirus gênant | Aucun | **Liste blanche** d'applications |
| Clé USB pour les recettes | Libre | Poste d'analyse, port fermé |

### Durcir
| Mesure | Détail |
|---|---|
| Mode kiosque | Pas de bureau, pas de navigateur |
| Droits | Voir, acquitter, changer une consigne, configurer : quatre rôles |
| Consignes | Bornes à l'IHM **et dans l'automate** [S4] |
| Alarmes | Masquage limité dans le temps, tracé, revu |
| Fichiers de projet | Lecture seule pour l'opérateur |
| Pupitres | Mot de passe, transfert de projet et web désactivés |
| Base de données | Pas de compte `sa`, pas de port ouvert vers la gestion |
| Reprise | Image du poste, licence, clé matérielle de rechange |

### Historisation : sortir sans ouvrir
```text
[Automates] ─► [Historisation, niveau 3] ──envoi──► [Copie, DMZ] ◄──lecture── [Gestion]
                                        aucun retour
```
Pour les installations les plus sensibles, une **diode** rend le retour physiquement impossible. L'avis de 2026 sur les S7 conseille une passerelle à sens unique lorsque c'est pertinent [S3].

### Quand l'écran ment
Dans la campagne de 2026, les attaquants ont modifié **les données affichées** sur les IHM et SCADA, en plus des programmes [S2].

| Contrôle | Coût |
|---|---|
| Manomètre, règle graduée, voyant câblé | Faible |
| Ronde avec relevé comparé à l'écran | Temps |
| Mesure essentielle doublée par une autre voie | Moyen |
| Calcul de vraisemblance : débit entrant, sortant, niveau | Programmation |

### Liaison avec le reste
OPC UA de préférence ([[OPC_UA_securite]]). S'il reste du DCOM, voir [[DCOM_certificats_et_migration]]. Les certificats de la supervision ont une **date d'expiration** : l'inscrire à la maintenance.

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Mot de passe d'usine [S5] | Automate à écran sur Internet, 2023 | Changer, débrancher |
| Accès par outil de bureau à distance | Mot de passe partagé | Passerelle, second facteur |
| Script injecté dans le web d'un pupitre [S6] | WinCC et pupitres anciens | Web désactivé, mise à jour |
| Rançongiciel venu de la gestion | Réseau commun, partages | Cloisonnement, hors domaine de gestion |
| **Alarmes masquées** avant l'action | Droits trop larges | Détection, ci-dessous |
| Affichage falsifié [S2] | Projet modifiable | Lecture seule, comparaison |

### Signaux à surveiller
| Signal | Pourquoi |
|---|---|
| Consigne hors des bornes habituelles | Erreur ou sabotage |
| Plusieurs alarmes masquées à la suite | Préparation |
| Action depuis un poste ou une heure inhabituels | Compte volé |
| Projet modifié hors intervention | Falsification |
| Alarme muette depuis longtemps | Capteur, ou logique supprimée |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S7] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S7] |
| Contrôle de plage dans l'automate (R196) | Essentiel | Recommandation | [S7] |
| Changements de paramètres et de mode journalisés (R206) | Renforcé | Recommandation | [S7] |
| Comptes nominatifs dans l'application | Essentiel | Avis | — |
| Liste blanche d'applications | Renforcé | Avis | — |
| Historisation poussée vers une copie en DMZ | Renforcé | Avis | — |
| Passerelle à sens unique pour l'historisation | Élevé | Recommandation | [S3] |
| Mesure indépendante de l'écran pour les grandeurs critiques | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**`supervision.csv`**
```text
heure;poste;compte;action;objet;valeur
08:02;IHM1;durand;consigne;Niveau_max;85
08:40;IHM1;durand;acquittement;AL_POMPE;1
13:10;ING1;martin;consigne;Niveau_max;88
02:14;IHM2;operateur;consigne;Niveau_max;140
02:14;IHM2;operateur;masquage;AL_NIVEAU_HAUT;1
02:15;IHM2;operateur;masquage;AL_ARRET_URGENCE;1
02:16;VPN7;operateur;consigne;Pression;12
```

**`audit_supervision.py`**
```python
# audit_supervision.py journal.csv : actions d'opérateur à examiner
import collections, csv, sys
BORNES = {"Niveau_max": (20, 95), "Pression": (1, 8)}; POSTES = {"IHM1", "IHM2", "ING1"}; GENERIQUES = {"operateur", "admin"}
alertes, masques = [], collections.defaultdict(list)
for l in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    r, h = [], int(l["heure"][:2])
    if l["action"] == "consigne":
        b, m = BORNES[l["objet"]]
        if not b <= float(l["valeur"]) <= m: r.append(f"hors bornes {b}-{m}")
    if l["action"] == "masquage": r.append("alarme masquée"); masques[l["poste"]].append(l["objet"])
    if l["poste"] not in POSTES: r.append("poste inconnu")
    if r and not 6 <= h < 20: r.append("de nuit")
    if r and l["compte"] in GENERIQUES: r.append("compte partagé")
    if r: print(f"{l['heure']} {l['poste']} {l['objet']}={l['valeur']} : {', '.join(r)}")
for p, o in masques.items():
    if len(o) > 1: print(f"!! {p} : {len(o)} alarmes masquées à la suite ({', '.join(o)})")
```

```bash
python3 audit_supervision.py supervision.csv
```

Résultat obtenu :
```text
02:14 IHM2 Niveau_max=140 : hors bornes 20-95, de nuit, compte partagé
02:14 IHM2 AL_NIVEAU_HAUT=1 : alarme masquée, de nuit, compte partagé
02:15 IHM2 AL_ARRET_URGENCE=1 : alarme masquée, de nuit, compte partagé
02:16 VPN7 Pression=12 : hors bornes 1-8, poste inconnu, de nuit, compte partagé
!! IHM2 : 2 alarmes masquées à la suite (AL_NIVEAU_HAUT, AL_ARRET_URGENCE)
```

Journal **fictif**. L'export réel dépend du logiciel ; adapter les colonnes et les bornes.

**Questions**
1. La modification de 13 h 10 n'est pas signalée. Est-ce normal ?
2. Dans quel ordre les actions de la nuit ont-elles été faites, et que révèle cet ordre ?
3. Pourquoi ne peut-on pas dire **qui** a agi ?

*Réponses :* 1. Oui : poste, heure et valeur attendus. 2. Seuil relevé, puis alarmes masquées, puis pression montée depuis un autre poste : une préparation, pas une erreur. 3. Le compte `operateur` est partagé.

## Fiches liées
- [[Panorama_des_actifs_industriels]]
- [[OPC_UA_securite]]
- [[DCOM_certificats_et_migration]]
- [[Stations_d_ingenierie]]
- [[Durcissement_d_un_poste_Windows]]
- [[RDP_securite]]

## Sources
- [S1] *ICS Assets*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/assets/
- [S2] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S3] *Avis conjoint sur la menace active visant les automates Siemens S7 (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S4] *Top 20 Secure PLC Coding Practices*, plc-security.com, version 1.0, 2021-06-15 — https://plc-security.com/content/Top_20_Secure_PLC_Coding_Practices_V1.0.pdf
- [S5] *CVE-2023-6448 - Unitronics : mot de passe par défaut*, CISA, version CVE, 2023-12-05 — https://cveawg.mitre.org/api/cve/CVE-2023-6448
- [S6] *CVE-2011-4510 - WinCC et pupitres : script injecté*, ICS-CERT, version CVE, 2012-02-03 — https://cveawg.mitre.org/api/cve/CVE-2011-4510
- [S7] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
