---
id: SAV-14-037
titre: Siemens S7-1500 Software Controller
domaine: 14_Actifs_industriels
sous_domaine: Automates/Siemens
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "S7-1500 Software Controller, Operating Manual (A5E32565315-AR)"
    organisme: Siemens
    version: "V30.1, 02/2024"
    date: 2024-02-01
    url: https://cache.industry.siemens.com/dl/files/803/109825803/att_1168168/v1/s71500_cpu150xs_manual_en-US_en-US.pdf
  - titre: "SSA-054046 - Divulgation d'information, serveur web des S7-1500"
    organisme: Siemens ProductCERT
    version: "V1.7"
    date: 2025-10-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-054046.html
  - titre: "SSB-898115 - Remarks Regarding SSA-568427"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssb-898115.html
  - titre: "SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssa-568427.html
  - titre: "CVE-2020-15782"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2021-05-28
    url: https://cveawg.mitre.org/api/cve/CVE-2020-15782
  - titre: "CVE-2023-46156"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2023-12-12
    url: https://cveawg.mitre.org/api/cve/CVE-2023-46156
  - titre: "ICSA-25-044-02 - Siemens SIMATIC S7-1200 and S7-1500 CPUs"
    organisme: CISA
    version: "dernière révision"
    date: 2025-02-13
    url: https://www.cisa.gov/news-events/ics-advisories/icsa-25-044-02
  - titre: "CVE-2021-37204"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2022-02-09
    url: https://cveawg.mitre.org/api/cve/CVE-2021-37204
  - titre: "CVE-2019-10943"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2019-08-13
    url: https://cveawg.mitre.org/api/cve/CVE-2019-10943
  - titre: "The Race to Native Code Execution in PLCs - clés cryptographiques des S7-1200 et S7-1500"
    organisme: Claroty Team82
    version: "page consultée"
    date: 2026-12-26
    url: https://claroty.com/team82/research/the-race-to-native-code-execution-in-plcs-using-rce-to-uncover-siemens-simatic-s7-1200-1500-hardcoded-cryptographic-keys
  - titre: "WannaCry (S0366)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0366/
  - titre: "Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)"
    organisme: NSA, CISA, FBI, DOE, EPA
    version: "page consultée"
    date: 2026-08-19
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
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
  - titre: "Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2026-07-22"
    date: 2026-04-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
  - titre: "ISA/IEC 62443 Series of Standards"
    organisme: ISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
  - titre: "Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)"
    organisme: NIST
    version: "Rev. 3"
    date: 2023-09-28
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
  - titre: "Communication, Function Manual, S7-1500, ET 200MP, ET 200SP (A5E03735815-AK)"
    organisme: Siemens
    version: "11/2022"
    date: 2022-11-01
    url: https://www.mroelectric.com/static/app/product/pdfs/s71500_communication_function_manual_en-US_en-US%20(2).pdf
  - titre: "Software Controller as of V30.0 - Getting Started (109977907)"
    organisme: Siemens
    version: "V1.1, 02/2025"
    date: 2025-02-01
    url: https://cache.industry.siemens.com/dl/files/907/109977907/att_1314803/v2/109977907_Getting_Started_SWCPU_DOC_V10_en.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Siemens S7-1500 Software Controller

## L'essentiel en 3 lignes
- Risque global **élevé** : l'automate est un **logiciel** installé sur un PC industriel Windows ou Linux.
- Un hyperviseur sépare l'automate de Windows [S1], mais les accès (console, réseau, disque) restent partagés.
- Stratégie : **V21.9.8 ou V31.1.4 au moins, Windows tenu à jour et durci, réseaux séparés**.

## Fonctionnement
*Pas de photo : c'est un logiciel.*

### 1. Identification de l'équipement
| Champ | Valeur |
|---|---|
| **Constructeur** | Siemens AG |
| **Famille** | SIMATIC S7-1500 Software Controller |
| **Unités centrales** | CPU **1507S**, **1508S**, et versions F ; 1508S T et TF ; 1505SP pour l'Open Controller [S1] |
| **Matériel** | PC industriels SIMATIC : IPC227G, IPC277G, IPC427E, IPC477E, IPC627E, IPC647E, IPC677E, IPC847E, BX et PX-39A [S1] |
| **Système hôte** | **Windows 10 Enterprise LTSC 2019 ou 2021** [S1] ; version Linux sur **SIMATIC Industrial OS**. « Windows Server », cité par des notes, ne figure ni dans la liste du manuel [S1] ni dans celle du guide de démarrage [S19] : **ne pas l'utiliser** |
| **Versions** | Branches **V21.9** et **V30, V31** [S2] |
| **Logiciel** | STEP 7 Professional (TIA Portal) ; WinCC Unified en option |
| **Statut** | Gamme active |
| **Emplois** | Lignes complexes, écran et automate réunis, traitement de données |

### 2. Caractéristiques techniques
| Élément | Valeur [S1] |
|---|---|
| Principe | **Hyperviseur** Siemens : il partage le PC et réserve à l'automate ses ressources ; Windows n'y a pas accès |
| Mémoire de travail | Part de la mémoire vive, réservée au démarrage, non extensible |
| Mémoire de chargement | **Volume à part** sur le disque du PC, non attribué à Windows |
| PROFINET | Interfaces du PC données à l'automate, indépendantes de Windows |
| Arrêt de Windows | L'automate est conçu pour en être indépendant |
| Mémoire rémanente | NVRAM selon le PC |

**Ce que l'hyperviseur ne fait pas** : il n'empêche pas une personne qui commande Windows d'arrêter le PC, de changer une carte réseau ou d'ouvrir TIA Portal s'il y est installé.

### 3. Interfaces réseau et ports
#### 3.1 Ports, côté automate

**Légende** : 🔓 ouvert · 🔒 fermé · ⚠️ selon la version ou le réglage · 🔴 critique · 🟠 élevé · 🟡 moyen

| Port | Protocole | Service | État | Criticité |
|---|---|---|---|---|
| **102** | TCP | S7, ancien mode **et** communication sécurisée (TLS) | 🔓 **Ouvert** | 🔴 **Critique** sans mode sécurisé |
| 80 | TCP | Serveur web HTTP | 🔒 Fermé d'origine [S18] | 🟠 Élevée |
| 443 | TCP | Serveur web HTTPS | 🔒 Fermé d'origine [S18] | 🟡 Moyenne |
| 81, 343 | TCP | Serveur web de l'automate **par une interface Windows**, valeurs d'origine [S1] | ⚠️ Selon le projet | 🟡 Moyenne |
| 4840 | TCP | OPC UA : port d'usage | 🔒 Fermé d'origine [S18] | 🟡 Moyenne |
| 161 | UDP | SNMP | ⚠️ **Ouvert** d'origine jusqu'à la V2.9, fermé à partir de la V3.0 [S18] | 🟡 Moyenne |
| 34962 à 34964 | UDP | PROFINET | 🔓 **Ouvert** | 🟡 Moyenne |

Le port **8448** parfois cité pour « S7comm+ » n'a été retrouvé dans aucun document de Siemens : la communication sécurisée passe par **102**.

État d'origine des services, d'après le manuel de communication de Siemens [S18] :
- **impossibles à fermer** dans l'automate : TCP 102 et UDP 34964. Seul un pare-feu placé devant les filtre ;
- **ouverts d'origine** : DCP et LLDP (découverte PROFINET), et SNMP jusqu'à la V2.9. Avant la V3.0, SNMP ne se ferme que par un enregistrement de données écrit par le programme ;
- **fermés d'origine** : web, OPC UA, Modbus TCP (502), NTP, envoi de courriels, communication ouverte (ports 2000 à 5000 conseillés).

Un projet peut avoir changé ces réglages : relever l'état réel sur votre machine. Le seuil V2.9 / V3.0 est celui des automates S7-1500 ; le manuel ne le traduit pas dans la numérotation V21 et V30 de l'automate logiciel. Contrôler SNMP dans les propriétés de l'unité centrale.

#### 3.2 Ports, côté Windows

**Légende** : 🔴 critique · 🟠 élevé

| Port | Protocole | Service | Criticité |
|---|---|---|---|
| 3389 | TCP | Bureau à distance (RDP) | 🔴 **Critique** s'il est exposé |
| 445 | TCP | Partage de fichiers (SMB) | 🔴 **Critique** |
| 135 | TCP | RPC, DCOM | 🟠 Élevée |
| 5985, 5986 | TCP | WinRM | 🟠 Élevée |

Sous Industrial OS, chercher plutôt **SSH (22)**.

#### 3.3 Commandes de reconnaissance
Sur son propre parc, avec autorisation, hors production :
```bash
nmap -sT -p 22,80,81,102,135,343,443,445,3389,4840,5985,5986 <IP_PC>
nmap --script s7-info -p 102 <IP_AUTOMATE>
```

### 4. Protocoles de communication

**Légende** : ✅ présent · ⚠️ faible, partiel, selon le réglage, ou identifiants envoyés en clair · ❌ absent

| Protocole | Usage | Chiffrement | Authentification | Remarques |
|---|---|---|---|---|
| **S7, ancien mode** | Programmation, IHM | ❌ Non | ⚠️ Faible | À refuser : [[S7comm_securite]] |
| **Communication sécurisée** | TIA Portal, IHM | ✅ **TLS 1.3** proposé en premier | ✅ Certificats | V2.9.2 et V17 au moins [S3] |
| **PROFINET** | Entrées et sorties, par les cartes du PC | ❌ Non | ❌ Non | [[PROFINET_securite]] |
| **HTTP, HTTPS** | Serveur web | ✅ HTTPS seul | ✅ Comptes | HTTPS uniquement |
| **OPC UA** | Supervision | ⚠️ Oui, si réglé | ✅ Certificats, comptes | [[OPC_UA_securite]] |
| **SMB** | Fichiers Windows | ⚠️ Selon la version | ✅ Compte Windows | [[SMB_securite]] |
| **RDP** | Bureau à distance | ✅ TLS | ✅ Compte Windows | [[RDP_securite]] |

### 5. Services exposés
Trois surfaces à la fois, ce qu'un automate classique n'a pas :

1. **Automate** : S7, PROFINET, OPC UA.
2. **Système** : bureau à distance, partages, gestion à distance, mises à jour.
3. **Web** : serveur de l'automate, et tout ce que Windows héberge.

Le programme d'installation **règle lui-même le pare-feu Windows** pour les fonctions de base ; les ports du web et de la communication ouverte sont à ouvrir **à la main** [S1].

### 6. Mécanismes de sécurité natifs

**Légende** : ✅ oui

| Mécanisme | Disponible | Notes |
|---|---|---|
| Niveaux de protection du programme | ✅ Oui | Quatre niveaux, jusqu'à « aucun accès » |
| Communication sécurisée par certificats | ✅ Oui | V21.9 au moins |
| Refus de l'ancien mode S7 | ✅ Oui | Réglage « uniquement communication sécurisée » [S4] |
| HTTPS | ✅ Oui | — |
| Journal vers un serveur (Syslog) | ✅ Oui | Événements : connexions, micrologiciel ou carte altérés, droits changés, dès V30.1 [S1] |
| Mises à jour du système | ✅ Oui | À organiser avec la production |
| Antivirus | ✅ Oui | Essayé par Siemens avec Windows Defender, Symantec, Trend Micro et McAfee [S1] |
| Liste d'applications admises | ✅ Oui | AppLocker, WDAC : avis |
| Pare-feu Windows | ✅ Oui | — |

## Risques et attaques
### 7. Vulnérabilités connues
| CVE | CVSS | Type | Versions touchées | Correctif |
|---|---|---|---|---|
| **CVE-2022-38465** | **9,3** | Clé privée commune | Avant V21.9 [S4] | **V21.9**, projet migré, communication sécurisée seule |
| **CVE-2020-15782** | **9,8** | Protection mémoire contournée, code exécuté par TCP 102 | Avant V21.9 [S5] | V21.9 |
| **CVE-2023-46156** | 7,5 | Déni de service par TCP 102 | Avant V30.1.0 [S6] | V30.1.0 |
| **CVE-2024-46887** | 5,3 (v3) ; 6,9 (v4) | Fuite d'informations du serveur web, sans compte | Avant V21.9.8 ou V31.1.4 ; version Linux V2 : **toutes** [S2] | V21.9.8, V31.1.4 |
| **CVE-2023-37482** | 5,3 (v3) ; 6,9 (v4) | Noms d'utilisateur devinés par le temps de réponse du serveur web | À partir de V30.1.0 [S7] | Voir l'avis |
| **CVE-2021-37204** | 7,5 | Déni de service par TCP 102 | Avant V21.9, puis avant V21.9.4 [S8] | V21.9.4 |
| **CVE-2019-10943** | — | Le programme exécuté peut différer du source affiché | **Toutes** [S9] | Protéger l'accès |
| Failles de Windows | Variable | Système | Selon les mises à jour | Mises à jour mensuelles |

**Identifiants à corriger** : « CVE-2025-044-02 » et « CVE-2023-XXXX », lus dans des notes, ne sont pas des CVE. Le premier est le numéro d'un avis, **ICSA-25-044-02** ; la faille est **CVE-2023-37482** [S7].

#### 7.1 Faiblesses de conception
| | Description | Effet |
|---|---|---|
| V-01 | Ancien mode S7 encore accepté | Interception, modification |
| V-02 | Deux systèmes sur un même PC | Windows compromis : pas vers l'automate |
| V-03 | Cycle mensuel de mises à jour contre arrêt annuel de production | Retard permanent |
| V-04 | Support amovible ou disque portant tout | Vol ou copie complète |

### 8. Attaques et recherches connues
| Année | Fait | Lien |
|---|---|---|
| 2021-2022 | Clé commune extraite par Team82 (Claroty) [S10] | **Direct** |
| 2017 | WannaCry : du réseau bureautique vers des réseaux industriels, par SMB [S11] | Tout Windows non corrigé |
| **2026** | AA26-231A : menace active sur les automates Siemens S7 [S12] | S7-1500 cité, « toutes CPU » |

#### 8.1 Techniques MITRE ATT&CK for ICS

**Légende** : ❌ applicable · ⚠️ sous condition, ou lié à une faille précise

| Technique [S13] | Identifiant | Applicable |
|---|---|---|
| *Program Download* : **écrire** le programme | T0843 | ⚠️ Oui, si l'ancien mode ou un mot de passe faible restent |
| *Program Upload* : **lire** le programme | T0845 | ⚠️ Idem |
| *Exploitation of Remote Services* | T0866 | ⚠️ CVE-2020-15782 |
| *Denial of Service* | T0814 | ⚠️ CVE-2023-46156, CVE-2021-37204 |
| *Unauthorized Message: Command Message* | T1692.001, ex-T0855 | ❌ Oui, par l'ancien mode |
| *Unauthorized Message: Reporting Message* | T1692.002, ex-T0856 | ⚠️ PROFINET, ou clé commune : CVE-2022-38465 |
| *Remote System Information Discovery* | T0888 | ❌ Oui : `s7-info`, web |

### 9. Surface d'attaque
| Vecteur | Vraisemblance | Impact | Risque |
|---|---|---|---|
| Ancien mode S7 accepté | Fréquente | Élevé | Élevé |
| Clé commune, version non corrigée | Élevée | Critique | **Critique** |
| Bureau à distance exposé, sans second facteur | Moyenne | Critique | Élevé |
| Partage SMB joignable depuis la bureautique | Moyenne | Critique | Élevé |
| Windows non mis à jour | Élevée | Critique | Élevé |
| Clé USB, disque ou carte retirés | Faible | Critique | Moyen |

*Cotation indicative, à refaire avec votre analyse de risques.*

## Protections et exigences
### 10. Liste de durcissement
- [ ] **Automate logiciel** V21.9.8 ou V31.1.4 au moins
- [ ] **Projet en TIA Portal V17 ou plus**, « uniquement communication sécurisée »
- [ ] **Niveau « aucun accès »** et comptes nominatifs
- [ ] **PUT/GET** désactivé
- [ ] **HTTPS seul**, ou serveur web fermé
- [ ] **Zone dédiée** ; postes de programmation admis un par un

**Système d'exploitation**
- [ ] **Mises à jour mensuelles** essayées, puis appliquées aux arrêts
- [ ] **RDP fermé** ; sinon NLA, second facteur, liste d'adresses, jamais depuis Internet
- [ ] **SMB fermé** sur les interfaces industrielles
- [ ] **Liste d'applications admises**, antivirus essayé avec l'automate
- [ ] **Compte Windows ordinaire** pour l'exploitation, administrateur à part [S1]
- [ ] **Interfaces séparées** : PROFINET d'un côté, administration de l'autre
- [ ] **TIA Portal absent** de ce PC
- [ ] **Disque et démarrage protégés** : mot de passe du BIOS, USB fermés
- [ ] **Sauvegarde complète** du PC et du volume de l'automate

Base Windows : [[Durcissement_d_un_poste_Windows]].

### Exigences et sources
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S14] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S14] |
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S14] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S14] |
| Comptes par défaut et services inutiles désactivés (R156) | Essentiel | Recommandation | [S14] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S14] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S15] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S15] |
| Communication sécurisée seule, projet migré | Essentiel | Recommandation | [S4] |
| Mots de passe d'origine changés à la mise en service | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

### 11. Conformité
| Référentiel | Situation |
|---|---|
| IEC 62443 [S16] | Certificat par version de produit : demander celui du vôtre |
| NIST SP 800-82 Rev. 3 [S17] | Référence |
| ANSSI-PA-108 [S14] | Applicable |
| NIS2 | Un système hors support ou non corrigé doit figurer dans la gestion des risques : [[Directive_NIS2]] |

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

Comparer un inventaire aux versions minimales du § 7 :

**`inventaire.csv`**
```text
nom;produit;version
ipc-01;1507S;21.9.8
ipc-02;1508S;20.8.0
ipc-03;1508S;31.1.2
ipc-04;Linux V2;21.9.0
```

**`versions_s7.py`**
```python
# versions_s7.py inventaire.csv : versions minimales des avis SSA-054046 et SSA-568427
import csv, sys
MINI = {"1507S": [(21, (21, 9, 8)), (31, (31, 1, 4))], "1508S": [(21, (21, 9, 8)), (31, (31, 1, 4))], "Linux V2": None}
def avis(p, ver):
    if p in MINI and MINI[p] is None: return "REMPLACER : aucun correctif"
    v = tuple(int(x) for x in ver.split("."))
    for branche, mini in MINI.get(p, []):
        if v[0] <= branche: return "conforme" if v >= mini else "METTRE À JOUR en " + ".".join(map(str, mini))
    return "branche inconnue : à étudier"
for a in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    print(f"{a['nom']:11} {a['produit']:13} {a['version']:7} {avis(a['produit'], a['version'])}")
```

```bash
python3 versions_s7.py inventaire.csv
```

Résultat obtenu :
```text
ipc-01      1507S         21.9.8  conforme
ipc-02      1508S         20.8.0  METTRE À JOUR en 21.9.8
ipc-03      1508S         31.1.2  METTRE À JOUR en 31.1.4
ipc-04      Linux V2      21.9.0  REMPLACER : aucun correctif
```

Données **fictives**.

**Questions**
1. `ipc-01` est conforme. Que manque-t-il au contrôle ?
2. La version est bonne partout. Le risque de la clé commune a-t-il disparu ?

*Réponses :* 1. **Windows** : ses mises à jour, son bureau à distance, ses partages. Le script ne regarde que l'automate. 2. Non : il faut aussi un projet migré, rechargé, et l'ancien mode **refusé** [S4].

## Fiches liées
- [[Siemens_S7_1500]]
- [[Siemens_ET_200SP_Open_Controller]]
- [[Siemens_WinAC]]
- [[Siemens_Vue_d_ensemble]]
- [[S7comm_securite]]
- [[Durcir_un_automate]]

## Sources
- [S1] *S7-1500 Software Controller, Operating Manual (A5E32565315-AR)*, Siemens, version V30.1, 02/2024, 2024-02-01 — https://cache.industry.siemens.com/dl/files/803/109825803/att_1168168/v1/s71500_cpu150xs_manual_en-US_en-US.pdf
- [S2] *SSA-054046 - Divulgation d'information, serveur web des S7-1500*, Siemens ProductCERT, version V1.7, 2025-10-14 — https://cert-portal.siemens.com/productcert/html/ssa-054046.html
- [S3] *SSB-898115 - Remarks Regarding SSA-568427*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssb-898115.html
- [S4] *SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssa-568427.html
- [S5] *CVE-2020-15782*, siemens, version enregistrement CVE, 2021-05-28 — https://cveawg.mitre.org/api/cve/CVE-2020-15782
- [S6] *CVE-2023-46156*, siemens, version enregistrement CVE, 2023-12-12 — https://cveawg.mitre.org/api/cve/CVE-2023-46156
- [S7] *ICSA-25-044-02 - Siemens SIMATIC S7-1200 and S7-1500 CPUs*, CISA, version dernière révision, 2025-02-13 — https://www.cisa.gov/news-events/ics-advisories/icsa-25-044-02
- [S8] *CVE-2021-37204*, siemens, version enregistrement CVE, 2022-02-09 — https://cveawg.mitre.org/api/cve/CVE-2021-37204
- [S9] *CVE-2019-10943*, siemens, version enregistrement CVE, 2019-08-13 — https://cveawg.mitre.org/api/cve/CVE-2019-10943
- [S10] *The Race to Native Code Execution in PLCs: clés cryptographiques des S7-1200 et S7-1500*, Claroty Team82, version page consultée, 2026-12-26 — https://claroty.com/team82/research/the-race-to-native-code-execution-in-plcs-using-rce-to-uncover-siemens-simatic-s7-1200-1500-hardcoded-cryptographic-keys
- [S11] *WannaCry (S0366)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0366/
- [S12] *Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S13] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S14] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S15] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S16] *ISA/IEC 62443 Series of Standards*, ISA, version page consultée, 2026-12-26 — https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
- [S17] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09-28 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S18] *Communication, Function Manual, S7-1500, ET 200MP, ET 200SP (A5E03735815-AK)*, Siemens, version 11/2022, 2022-11-01 — https://www.mroelectric.com/static/app/product/pdfs/s71500_communication_function_manual_en-US_en-US%20(2).pdf
- [S19] *Software Controller as of V30.0 - Getting Started (109977907)*, Siemens, version V1.1, 02/2025, 2025-02-01 — https://cache.industry.siemens.com/dl/files/907/109977907/att_1314803/v2/109977907_Getting_Started_SWCPU_DOC_V10_en.pdf
