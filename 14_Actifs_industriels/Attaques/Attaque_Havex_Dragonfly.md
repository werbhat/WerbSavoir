---
id: SAV-14-055
titre: Havex et Dragonfly, 2013-2014 - l'espionnage par les sites des fournisseurs
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "ICS Focused Malware (Update A) (ICS-ALERT-14-176-02A)"
    organisme: CISA (ICS-CERT)
    version: "dernière révision"
    date: 2018-08-22
    url: https://www.cisa.gov/news-events/ics-alerts/ics-alert-14-176-02a
  - titre: "TTPs of Indicted State-Sponsored Russian Cyber Actors Targeting the Energy Sector (AA22-083A)"
    organisme: CISA, FBI et DOE
    version: "page consultée"
    date: 2022-03-24
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-083a
  - titre: "Dragonfly (G0035)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/groups/G0035/
  - titre: "Die Lage der IT-Sicherheit in Deutschland 2014"
    organisme: BSI
    version: "2014"
    date: 2014
    url: https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/Publikationen/Lageberichte/Lagebericht2014.pdf?__blob=publicationFile
  - titre: "Backdoor.Oldrea, dit Havex (S0093)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0093/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Havex et Dragonfly, 2013-2014 : l'espionnage par les sites des fournisseurs

## L'essentiel en 3 lignes
- Le groupe **Dragonfly** a piégé des programmes d'installation **sur les sites mêmes de fournisseurs** de logiciels industriels [S1].
- Le module OPC de **Havex** dressait l'inventaire des serveurs OPC et de leurs variables : c'est de la **reconnaissance**, pas du sabotage.
- Leçon : un téléchargement venu du site officiel doit quand même être **vérifié** avant l'installation.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Période | Campagne de 2011 à 2018 ; Havex utilisé en 2013 et 2014 [S2] |
| Autres noms | Backdoor.Oldrea ; groupe Energetic Bear, Berserk Bear, Crouching Yeti [S3] |
| Attribution | Service fédéral de sécurité russe (FSB), Centre 16 [S3] ; officiers inculpés aux États-Unis, actes rendus publics le 24 mars 2022 [S2] |
| Secteur | Énergie principalement ; plusieurs dizaines d'entreprises allemandes selon le BSI [S4] |
| Cible technique | Postes Windows, serveurs **OPC classique** (DCOM) [S1] |
| Effet physique | Aucun connu ; plantages possibles de serveurs OPC [S1] |

### Chronologie
| Date | Fait |
|---|---|
| À partir de 2011 | Début de la campagne contre l'énergie [S2] |
| 2013 à 2014 | Havex déployé [S2] |
| 25 juin 2014 | Première alerte de l'ICS-CERT [S1] |
| 30 juin 2014 | Avis complémentaire ICSA-14-178-01 [S1] |
| 2016 à 2018 | Seconde phase : fournisseurs d'abord, énergéticiens américains ensuite [S2] |
| 24 mars 2022 | Inculpations publiées [S2] |

### Trois portes d'entrée
| Voie | Principe |
|---|---|
| Courriel piégé | Pièce jointe ou programme d'installation joint |
| Point d'eau | Site légitime fréquenté par la cible, modifié pour rediriger le visiteur |
| **Installateur piégé** | Au moins **trois** sites de fournisseurs proposaient un programme contenant Havex [S1] |

La troisième voie est la plus instructive. L'automaticien fait ce qu'on lui demande : il met à jour, depuis le site officiel. Le logiciel fonctionne normalement ; Havex s'installe à côté.

### Que fait Havex une fois installé ?
1. Il s'injecte dans `explorer.exe` et s'inscrit au démarrage (clé *Run*) [S5].
2. Il décrit le poste : système, fichiers, programmes, carnet d'adresses Outlook, configuration VPN [S5] [S2].
3. Il chiffre les données et les envoie à un serveur de commande.
4. Il reçoit des **modules** supplémentaires, dont celui consacré à OPC.
5. Un module de nettoyage peut effacer ses traces [S5].

### Le module OPC
```text
1. Lister les machines du réseau Windows (API WNet)
2. Chercher, sur chacune, un serveur OPC par DCOM
3. Noter : CLSID, nom, ProgID, version, constructeur, état, bande passante
4. Lister les variables : nom, type, droits d'accès
5. Envoyer le tout
```
Le nom d'une variable parle : `Four2.Temp_Consigne` dit ce qu'est l'installation. Avec cette liste, un attaquant connaît le procédé sans avoir touché un automate.

L'ICS-CERT n'a trouvé **aucune** fonction de commande dans ce module, et il ne visait pas OPC UA [S1]. Il a toutefois fait planter plusieurs serveurs OPC courants : un simple inventaire peut donc arrêter une supervision.

### Ce que l'on pouvait voir
| Où | Indice |
|---|---|
| Téléchargement | Empreinte ou signature différente de celle publiée |
| Poste | `rundll32.exe` lançant une bibliothèque du profil utilisateur ; nouvelle clé *Run* |
| Réseau | Un poste interroge **toutes** les machines sur le port 135, puis des ports hauts |
| Serveur OPC | Plantages, nouveaux clients inconnus |
| Sortie Internet | Un poste industriel qui parle en HTTP vers l'extérieur |

### Idées reçues
| On lit souvent | Réalité |
|---|---|
| « Havex a saboté des centrales » | Aucune source ouverte ici ne le dit : espionnage |
| « Il exploite une faille d'OPC » | Il utilise OPC normalement, avec les droits du poste |
| « Il visait les Modicon » | Aucune source ouverte ici ne nomme ces automates |
| « OPC UA suffit à s'en protéger » | Contre ce module, oui ; contre un installateur piégé, non |

## Risques et attaques
### Techniques, selon MITRE [S5]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Supply Chain Compromise* | T0862 | Installateurs piégés sur les sites de fournisseurs |
| *Spearphishing Attachment* | T0865 | Courriels |
| *User Execution* | T0863 | L'utilisateur lance l'installation |
| *Remote System Discovery* | T0846 | Recherche des serveurs par WNet |
| *Remote System Information Discovery* | T0888 | CLSID, version, constructeur |
| *Point & Tag Identification* | T0861 | Liste des variables OPC |
| *Automated Collection* | T0802 | Envoi groupé |
| *Denial of Service* | T0814 | Plantage de plateformes OPC |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Le site officiel peut être compromis | Vérifier l'empreinte par un **autre canal** (téléphone, contrat, portail client) |
| Un inventaire volé prépare un sabotage | Traiter une fuite de noms de variables comme un incident |
| Un poste industriel n'a pas à joindre Internet | Sortie interdite par défaut |
| Les petits fournisseurs sont un chemin | Clauses de sécurité et droit d'alerte au contrat |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Intégrité et authenticité des logiciels livrés vérifiées (R165) | Essentiel | Recommandation | [S6] |
| Aucun accès direct vers Internet depuis le système industriel (R122) | Essentiel | Recommandation | [S6] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S6] |
| Exigences de cybersécurité inscrites au cahier des charges (R27) | Essentiel | Recommandation | [S6] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S6] |
| Console de programmation dédiée à son rôle (R190) | Essentiel | Recommandation | [S6] |
| Protocoles non sécurisés désactivés (R153) | Essentiel | Recommandation | [S6] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S6] |
| Contrôle d'accès strict aux clients et serveurs OPC | Essentiel | Recommandation | [S1] |
| Tunnel OPC pour ne pas exposer DCOM | Renforcé | Recommandation | [S1] |
| Migration vers OPC UA avec authentification | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : contrôler des installateurs avant usage, et repérer dans un journal de flux un poste qui énumère le réseau par DCOM.

**`outil_a.bin`**
```text
installateur outil A version 3.2
```

**`outil_b.bin`**
```text
installateur outil B version 1.8 + ajout inattendu
```

**`references.csv`**
```text
fichier;sha256;origine
outil_a.bin;5a1fd6d1f1c0a83a8d6b1f7a8f3b8f2f1df0f6f7b7d8b0c3a4f5e6d7c8b9a0f1;recopiée depuis le site de téléchargement
outil_b.bin;0000000000000000000000000000000000000000000000000000000000000000;lue au téléphone avec le support
```

**`flux.csv`**
```text
heure;source;destination;port
08:00:01;10.20.1.5;10.20.1.10;135
08:00:02;10.20.1.5;10.20.1.10;49667
09:14:00;10.20.1.44;10.20.1.1;135
09:14:00;10.20.1.44;10.20.1.2;135
09:14:01;10.20.1.44;10.20.1.3;135
09:14:01;10.20.1.44;10.20.1.10;135
09:14:02;10.20.1.44;10.20.1.11;135
09:14:09;10.20.1.44;203.0.113.7;80
```

**`controle.py`**
```python
# controle.py references.csv flux.csv
import csv, hashlib, sys
lire = lambda f: csv.DictReader(open(f, encoding="utf-8"), delimiter=";")
for r in lire(sys.argv[1]):
    h = hashlib.sha256(open(r["fichier"], "rb").read()).hexdigest()
    print(f"{r['fichier']} : {'CONFORME' if h == r['sha256'] else 'NE PAS INSTALLER'} (calculé {h[:12]}…, attendu {r['sha256'][:12]}…)")
cibles, dehors = {}, set()
for f in lire(sys.argv[2]):
    if f["port"] == "135": cibles.setdefault(f["source"], set()).add(f["destination"])
    if not f["destination"].startswith("10."): dehors.add((f["source"], f["destination"], f["port"]))
for src, d in cibles.items():
    if len(d) >= 4: print(f"ÉNUMÉRATION DCOM : {src} a interrogé {len(d)} machines sur le port 135")
for src, dst, port in dehors: print(f"SORTIE INTERNET : {src} -> {dst}:{port}")
```

```bash
python3 controle.py references.csv flux.csv
```

Résultat obtenu :
```text
outil_a.bin : NE PAS INSTALLER (calculé 67da2b81a2f2…, attendu 5a1fd6d1f1c0…)
outil_b.bin : NE PAS INSTALLER (calculé abf44e6f3dc2…, attendu 000000000000…)
ÉNUMÉRATION DCOM : 10.20.1.44 a interrogé 5 machines sur le port 135
SORTIE INTERNET : 10.20.1.44 -> 203.0.113.7:80
```

Données **fictives**.

Les deux références sont volontairement fausses : le contrôle doit refuser. Calculez l'empreinte avec `sha256sum outil_a.bin`, corrigez la première ligne et relancez.

**Questions**
1. Pourquoi l'empreinte affichée **sur la page de téléchargement** ne suffit-elle pas ? *Qui modifie le fichier peut modifier la page.*
2. Une signature valide est-elle meilleure ? *Oui, si le certificat est bien celui du fournisseur, et si sa clé n'a pas été volée.*
3. Que faire de `10.20.1.44` ? *L'isoler du réseau sans l'éteindre, puis suivre [[Preservation_des_preuves]].*

## Fiches liées
- [[Attaques_sur_les_automates_et_lecons]]
- [[OPC_Classic]]
- [[OPC_UA_securite]]
- [[DCOM_securite_et_evolutions]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Gestion_des_fournisseurs]]
- [[Attaque_Pologne_2025]]
- [[Attaque_NotPetya]]

## Sources
- [S1] *ICS Focused Malware (Update A) (ICS-ALERT-14-176-02A)*, CISA (ICS-CERT), version dernière révision, 2018-08-22 — https://www.cisa.gov/news-events/ics-alerts/ics-alert-14-176-02a
- [S2] *TTPs of Indicted State-Sponsored Russian Cyber Actors Targeting the Energy Sector (AA22-083A)*, CISA, FBI et DOE, version page consultée, 2022-03-24 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-083a
- [S3] *Dragonfly (G0035)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/groups/G0035/
- [S4] *Die Lage der IT-Sicherheit in Deutschland 2014*, BSI, version 2014, 2014 — https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/Publikationen/Lageberichte/Lagebericht2014.pdf?__blob=publicationFile
- [S5] *Backdoor.Oldrea, dit Havex (S0093)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0093/
- [S6] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
