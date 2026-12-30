---
id: SAV-14-068
titre: INCONTROLLER (PIPEDREAM), 2022 - la boîte à outils découverte à temps
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)"
    organisme: DOE, CISA, NSA et FBI
    version: "page consultée"
    date: 2022-04-13
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
  - titre: "INCONTROLLER - New State-Sponsored Cyber Attack Tools Target Multiple Industrial Control Systems"
    organisme: Mandiant (Google Cloud)
    version: "page consultée"
    date: 2022-04-13
    url: https://cloud.google.com/blog/topics/threat-intelligence/incontroller-state-sponsored-ics-tool/
  - titre: "INCONTROLLER (S1045)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1045/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# INCONTROLLER (PIPEDREAM), 2022 : la boîte à outils découverte à temps

## L'essentiel en 3 lignes
- Le **13 avril 2022**, les autorités américaines révèlent des outils faits pour attaquer des automates **Schneider Electric** et **OMRON**, et des serveurs **OPC UA** [S1].
- Aucune victime n'est décrite : les outils ont été trouvés **avant** usage.
- Ils visent des composants communs (CODESYS, Modbus, OPC UA) : bien d'autres marques pourraient être concernées.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Publication | 13 avril 2022 [S1] |
| Autres noms | INCONTROLLER (Mandiant), PIPEDREAM (Dragos) |
| Origine | Très probablement un État [S2] ; lien avec la Russie fondé sur des indices **indirects** |
| Usage réel | Aucun connu dans les sources ouvertes ici |
| Niveau requis | Faible : les outils ont une interface de commande, utilisable par un opérateur moyen [S1] |

### Trois outils
| Outil (Mandiant) | Cible | Ce qu'il sait faire |
|---|---|---|
| **TAGRUN** | Serveurs OPC UA | Chercher les serveurs, lire la structure, essayer des mots de passe, lire et écrire des valeurs |
| **CODECALL** | Automates Schneider Electric, par Modbus et CODESYS | Découvrir, essayer des mots de passe, charger et effacer des fichiers, couper des sessions, planter l'automate |
| **OMSHELL** | Automates et variateurs OMRON | Activer Telnet, installer un agent, effacer la mémoire, piloter des servomoteurs |

Un quatrième élément exploite un pilote ASRock vulnérable, `AsrDrv103.sys` (CVE-2020-15368), pour obtenir tous les droits sur un poste Windows d'ingénierie [S1].

### Matériels cités
| Marque | Avis officiel [S1] | Mandiant [S2] |
|---|---|---|
| Schneider Electric | TM251, TM241, M258, M238, LMC058, LMC078 | M251, M258, M221 |
| OMRON | Sysmac NJ et NX | NX1P2, NJ501, entre autres |

Les deux listes ne sont pas identiques. Une absence de la liste n'est **pas** une preuve d'innocuité.

### Déroulé possible contre un automate CODESYS
```text
1. Recherche      UDP multicast, port 27127 (NetManage)
2. Mot de passe   essais répétés, UDP 1740
3. Déconnexion    couper la session de l'ingénieur pour qu'il se reconnecte (et livre son mot de passe)
4. Programme      lire, remplacer
5. Rebond         ajouter une route : l'automate devient une passerelle
6. Arrêt          « paquet de la mort » : redémarrage électrique et rechargement nécessaires
```
Étapes d'après [S1] et [S3].

**L'étape 5 est la plus instructive** : l'automate sert de pont vers un réseau que l'on croyait isolé. Un automate à deux ports réseau n'est donc **pas** une séparation. Voir [[Schneider_Modicon_M251]].

### Côté OMRON
| Point | Détail |
|---|---|
| Entrée | API HTTP de l'automate, avec un compte **inscrit en dur** : CVE-2022-34151 [S3] |
| Suite | Telnet activé, agent installé dans l'automate |
| Danger | Paramètres de **servomoteurs** EtherCAT modifiables [S3] : des pièces mécaniques en mouvement |

### Côté OPC UA
Les fonctions utilisées sont celles du protocole. Un serveur en mode **None** ou avec un mot de passe simple s'ouvre comme un livre : la structure des variables, bien nommée, aide l'attaquant autant que l'opérateur. Voir [[OPC_UA_securite]].

### Ce que l'on peut voir
| Indice | Où |
|---|---|
| Une machine contacte **de nombreux** automates en peu de temps | Sonde |
| Échecs de connexion répétés vers OPC UA ou UDP 1740 | Journaux des serveurs, sonde |
| Port Telnet ouvert sur un automate OMRON | Balayage interne régulier |
| Chargement de `AsrDrv103.sys` | Poste d'ingénierie |
| Nouvelle route dans un automate | Diagnostic CODESYS |

## Risques et attaques
### Techniques, selon MITRE [S3]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Remote System Discovery: Multicast Discovery*, *Port Scan* | T0846.003, T0846.001 | UDP 27127, TCP 4840 |
| *Insecure Credentials: Hardcoded Credentials* | T1694.002 | OMRON |
| *Valid Accounts* | T0859 | Essais de mots de passe |
| *Connection Proxy* | T0884 | Automate utilisé comme pont |
| *Program Upload*, *Program Download* | T0845, T0843 | Programme lu, remplacé |
| *Change Operating Mode* | T0858 | OMRON, par HTTP |
| *Modify Parameter* | T0836 | Servomoteurs |
| *Unauthorized Message: Command Message* | T1692.001 | Écritures Modbus et OPC UA |
| *Data Destruction* | T0809 | Mémoire effacée |
| *Exploitation for Privilege Escalation* | T0890 | Pilote ASRock |
| *Point & Tag Identification* | T0861 | Structure OPC UA |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| L'expertise est mise en boîte | Ne plus compter sur la « complexité » de l'industrie |
| Les composants sont partagés | Demander à ses fournisseurs : « utilisez-vous CODESYS ? » |
| L'automate peut router | Filtrer aussi **entre** automates |
| Le poste d'ingénierie reste la porte | Pilotes et logiciels en liste autorisée |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S4] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S4] |
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S4] |
| Équipements raccordés identifiés et validés (R188) | Essentiel | Recommandation | [S4] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S4] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S4] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S4] |
| Station de décontamination des supports amovibles (R174, R176) | Essentiel | Recommandation | [S4] |
| Changer tous les mots de passe d'automates, les rendre uniques | Essentiel | Recommandation | [S1] |
| N'autoriser vers les automates que des postes d'ingénierie désignés | Essentiel | Recommandation | [S1] |
| Chercher les pilotes ASRock inattendus | Renforcé | Recommandation | [S1] |
| Serveur OPC UA en *SignAndEncrypt*, sans accès anonyme | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : repérer l'éventail (une machine vers beaucoup d'automates) et les essais de mots de passe.

**`flux.csv`**
```text
heure;source;destination;port;resultat
09:00;ING-01;PLC-1;1740;ok
09:20;ING-01;PLC-2;1740;ok
11:00;PC-77;PLC-1;27127;ok
11:00;PC-77;PLC-2;27127;ok
11:00;PC-77;PLC-3;27127;ok
11:01;PC-77;PLC-1;1740;echec
11:01;PC-77;PLC-1;1740;echec
11:01;PC-77;PLC-1;1740;echec
11:01;PC-77;PLC-1;1740;echec
11:01;PC-77;PLC-1;1740;ok
11:05;PLC-1;PLC-9;502;ok
```

**`eventail.py`**
```python
# eventail.py flux.csv postes_autorises(virgules)
import csv, sys
from collections import defaultdict
aut = set(sys.argv[2].split(","))
dest, echecs = defaultdict(set), defaultdict(int)
for f in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    s, d = f["source"], f["destination"]
    if s not in aut and s not in dest: print(f"{f['heure']} source non autorisée : {s} vers {d}:{f['port']}")
    neuf = d not in dest[s]; dest[s].add(d)
    if neuf and s not in aut and len(dest[s]) == 3: print(f"{f['heure']} ÉVENTAIL : {s} touche 3 automates")
    if f["resultat"] == "echec": echecs[(s, d)] += 1
    elif echecs[(s, d)] >= 3: print(f"{f['heure']} MOT DE PASSE TROUVÉ ? {s} vers {d} après {echecs.pop((s, d))} échecs")
    if s.startswith("PLC") and d.startswith("PLC"): print(f"{f['heure']} REBOND ? l'automate {s} contacte {d}")
```

```bash
python3 eventail.py flux.csv ING-01
```

Résultat obtenu :
```text
11:00 source non autorisée : PC-77 vers PLC-1:27127
11:00 ÉVENTAIL : PC-77 touche 3 automates
11:01 MOT DE PASSE TROUVÉ ? PC-77 vers PLC-1 après 4 échecs
11:05 source non autorisée : PLC-1 vers PLC-9:502
11:05 REBOND ? l'automate PLC-1 contacte PLC-9
```

Données **fictives**.

**Questions**
1. Que faire à 11 h 01 ? *Isoler PC-77 ; considérer PLC-1 comme compromis, contrôler son programme.*
2. Pourquoi 11 h 05 est-il le plus grave ? *L'attaquant sort du réseau où il était visible.*

## Fiches liées
- [[Attaque_TRITON]]
- [[OPC_UA_securite]]
- [[Modbus_securite]]
- [[Schneider_Modicon_M251]]
- [[Schneider_Modicon_M258]]
- [[Schneider_Modicon_M241]]
- [[Schneider_Modicon_M221]]
- [[Stations_d_ingenierie]]
- [[Durcir_un_automate]]

## Sources
- [S1] *APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)*, DOE, CISA, NSA et FBI, version page consultée, 2022-04-13 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
- [S2] *INCONTROLLER: New State-Sponsored Cyber Attack Tools Target Multiple Industrial Control Systems*, Mandiant (Google Cloud), version page consultée, 2022-04-13 — https://cloud.google.com/blog/topics/threat-intelligence/incontroller-state-sponsored-ics-tool/
- [S3] *INCONTROLLER (S1045)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S1045/
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
