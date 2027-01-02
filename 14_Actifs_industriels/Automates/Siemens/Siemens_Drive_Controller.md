---
id: SAV-14-038
titre: Siemens SIMATIC Drive Controller, CPU 1504D TF et 1507D TF
domaine: 14_Actifs_industriels
sous_domaine: Automates/Siemens
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssa-568427.html
  - titre: "SIMATIC Drive Controller, Equipment Manual (A5E46600370-AD)"
    organisme: Siemens
    version: "11/2023"
    date: 2023-11-01
    url: https://cache.industry.siemens.com/dl/files/666/109766666/att_1007125/v2/simatic_drive_controller_manual_en-US_en-US.pdf
  - titre: "SSB-898115 - Remarks Regarding SSA-568427"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssb-898115.html
  - titre: "CVE-2020-15782"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2021-05-28
    url: https://cveawg.mitre.org/api/cve/CVE-2020-15782
  - titre: "SSA-482757 - Missing Immutable Root of Trust in S7-1500 CPU"
    organisme: Siemens ProductCERT
    version: "V1.5"
    date: 2026-12-26
    url: https://cert-portal.siemens.com/productcert/html/ssa-482757.html
  - titre: "CVE-2023-46156"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2023-12-12
    url: https://cveawg.mitre.org/api/cve/CVE-2023-46156
  - titre: "CVE-2023-28831"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2023-09-12
    url: https://cveawg.mitre.org/api/cve/CVE-2023-28831
  - titre: "SSA-054046 - Divulgation d'information, serveur web des S7-1500"
    organisme: Siemens ProductCERT
    version: "V1.7"
    date: 2025-10-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-054046.html
  - titre: "CVE-2024-46886"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2024-10-08
    url: https://cveawg.mitre.org/api/cve/CVE-2024-46886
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
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Siemens SIMATIC Drive Controller, CPU 1504D TF et 1507D TF

## L'essentiel en 3 lignes
- Risque global **moyen** : S7-1500 et commande d'axes SINAMICS réunis ; une erreur fait **bouger** une machine.
- Avant V2.9.2, la clé privée est commune à tous les S7-1500 : CVE-2022-38465, note **9,3** [S1].
- Stratégie : **V3.1.4 au moins, communication sécurisée seule, armoire fermée, sûreté vérifiée**.

## Fonctionnement
*Pas de photo de ce modèle dans la base.*

### 1. Identification de l'équipement
| Champ | Valeur |
|---|---|
| **Constructeur** | Siemens AG |
| **Famille** | SIMATIC Drive Controller : S7-1500 et variateur SINAMICS S120 (base CU320-2) réunis [S2] |
| **Unités centrales** | CPU **1504D TF** (6ES7615-4DF10-0AB0), CPU **1507D TF** (6ES7615-7DF10-0AB0) |
| **Sûreté et mouvement** | « TF » : fonctions *Technology* et *Fail-safe* incluses |
| **Logiciel** | STEP 7 Professional (TIA Portal) et Startdrive |
| **Statut** | Gamme active |
| **Emplois** | Machines-outils, robotique, presses, emballage rapide |

### 2. Caractéristiques techniques
| Élément [S2] | CPU 1504D TF | CPU 1507D TF |
|---|---|---|
| Programme | 4 Mo | 15 Mo |
| Données | 6 Mo | 40 Mo |
| Données rémanentes | 768 Ko | 768 Ko |
| Carte mémoire SIMATIC | 32 Go au plus, emplacement X50 | Idem |
| Cycle isochrone minimal | 500 µs | 250 µs |
| PROFINET **X150** | 3 ports, temps réel isochrone | Idem |
| PROFINET **X160** | 1 port, temps réel | Idem |
| Ethernet **X130** | 1 port, 1 000 Mbit/s, services de base | Idem |
| PROFIBUS | X126 | Idem |
| DRIVE-CLiQ | 4 ports, X100 à X103 | Idem |
| USB 3.0 | 2 ports | Idem |

Deux prises ne servent pas : **X127** (scellée) et **X140** (écran, réservé au service de Siemens) [S2]. X130 est la bonne place pour la supervision, séparée du terrain.

### 3. Interfaces réseau et ports
#### 3.1 Ports de l'automate

**Légende** : 🔓 ouvert · 🔒 fermé · ⚠️ selon la version ou le réglage · 🔴 critique · 🟠 élevé · 🟡 moyen

| Port | Protocole | Service | État | Criticité |
|---|---|---|---|---|
| **102** | TCP | S7, ancien mode **et** communication sécurisée (TLS) | 🔓 **Ouvert** | 🔴 **Critique** sans mode sécurisé |
| 80 | TCP | Serveur web HTTP | 🔒 Fermé d'origine [S20] | 🟠 Élevée |
| 443 | TCP | Serveur web HTTPS | 🔒 Fermé d'origine [S20] | 🟡 Moyenne |
| 4840 | TCP | OPC UA : port d'usage | 🔒 Fermé d'origine [S20] | 🟡 Moyenne |
| 161 | UDP | SNMP | ⚠️ **Ouvert** d'origine jusqu'à la V2.9, fermé à partir de la V3.0 [S20] | 🟡 Moyenne |
| 34962 à 34964 | UDP | PROFINET | 🔓 **Ouvert** | 🟡 Moyenne |

Le port **8448** parfois cité pour « S7comm+ » n'a été retrouvé dans aucun document de Siemens : la communication sécurisée passe par **102**.

État d'origine des services, d'après le manuel de communication de Siemens [S20] :
- **impossibles à fermer** dans l'automate : TCP 102 et UDP 34964. Seul un pare-feu placé devant les filtre ;
- **ouverts d'origine** : DCP et LLDP (découverte PROFINET), et SNMP jusqu'à la V2.9. Avant la V3.0, SNMP ne se ferme que par un enregistrement de données écrit par le programme ;
- **fermés d'origine** : web, OPC UA, Modbus TCP (502), NTP, envoi de courriels, communication ouverte (ports 2000 à 5000 conseillés).

Un projet peut avoir changé ces réglages : relever l'état réel sur votre machine.

#### 3.2 Commandes de reconnaissance
Sur son propre parc, avec autorisation, hors production :
```bash
nmap -sT -p 80,102,443,4840 <IP_CPU>
nmap --script s7-info -p 102 <IP_CPU>
```

### 4. Protocoles de communication

**Légende** : ✅ présent · ⚠️ faible, partiel, selon le réglage, ou identifiants envoyés en clair · ❌ absent

| Protocole | Usage | Chiffrement | Authentification | Remarques |
|---|---|---|---|---|
| **S7, ancien mode** | Programmation, IHM | ❌ Non | ⚠️ Faible | À refuser : [[S7comm_securite]] |
| **Communication sécurisée** | TIA Portal, IHM | ✅ **TLS 1.3** proposé en premier | ✅ Certificats | V2.9.2 et V17 au moins [S3] |
| **PROFINET** | Entrées et sorties : X150 et X160 | ❌ Non | ❌ Non | [[PROFINET_securite]] |
| **HTTP, HTTPS** | Serveur web | ✅ HTTPS seul | ✅ Comptes | HTTPS uniquement |
| **OPC UA** | Supervision | ⚠️ Oui, si réglé | ✅ Certificats, comptes | [[OPC_UA_securite]] |
| **DRIVE-CLiQ** | Moteurs et modules SINAMICS | ❌ Non | ❌ Non | Bus propriétaire, dans l'armoire |
| **PROFIBUS** | X126 | ❌ Non | ❌ Non | [[PROFIBUS]] |

### 5. Services exposés
- **Serveur web** et **OPC UA** : mêmes réglages que [[Siemens_S7_1500]].
- **SINAMICS Integrated** : la commande d'axes se paramètre par la même console ; qui a le projet a les **limites de vitesse et de couple**.
- **USB** : fermé par l'armoire.

### 6. Mécanismes de sécurité natifs

**Légende** : ✅ oui · ❌ non · ❔ non confirmé

| Mécanisme | Disponible | Notes |
|---|---|---|
| Niveaux de protection du programme | ✅ Oui | Quatre niveaux, jusqu'à « aucun accès » |
| Communication sécurisée par certificats | ✅ Oui | V2.9.2 au moins |
| Refus de l'ancien mode S7 | ✅ Oui | Réglage « uniquement communication sécurisée » [S1] |
| HTTPS | ✅ Oui | — |
| Journal vers un serveur (Syslog) | ✅ Oui | [S2] |
| Démarrage vérifié par le matériel | ❌ **Non** sur les références de CVE-2022-38773 | Voir § 7 |
| Antivirus, pare-feu interne | ❌ Non | Pare-feu externe |
| Filtrage d'adresses IP | ❔ Aucun n'est décrit dans le manuel du produit [S2] ni dans celui de la communication [S20] | Compter sur un pare-feu externe |

## Risques et attaques
### 7. Vulnérabilités connues
| CVE | CVSS | Type | Versions touchées | Correctif |
|---|---|---|---|---|
| **CVE-2022-38465** | **9,3** | Clé privée commune | Avant V2.9.2 [S1] | V2.9.2 **et** projet V17 |
| **CVE-2020-15782** | **9,8** | Protection mémoire contournée, code exécuté par TCP 102 | Avant V2.9.2 [S4] | V2.9.2 |
| **CVE-2022-38773** | 4,6 | Démarrage non vérifié, **accès physique** | 1504D TF et 1507D TF, **toutes** [S5] | **Aucun prévu** : accès physique maîtrisé |
| **CVE-2023-46156** | 7,5 | Déni de service par TCP 102 | Avant V3.1.0 [S6] | V3.1.0 |
| **CVE-2023-28831** | 7,5 | Boucle infinie par un certificat, OPC UA | Avant V2.9.7 ou V3.0.3 [S7] | V2.9.7, V3.0.3 |
| **CVE-2024-46887** | 5,3 (v3) ; 6,9 (v4) | Fuite d'informations du serveur web, sans compte | Avant V3.1.4 [S8] | V3.1.4 |
| **CVE-2024-46886** | 4,7 | Redirection web trompeuse | Avant V3.1.4 [S9] | V3.1.4 |
| **CVE-2023-37482** | 5,3 (v3) ; 6,9 (v4) | Noms d'utilisateur devinés par le temps de réponse du serveur web | V3.1.0 à avant V3.1.2 [S10] | V3.1.2 |
| **CVE-2021-37204** | 7,5 | Déni de service par TCP 102 | Avant V2.9.4 [S11] | V2.9.4 |
| **CVE-2019-10943** | — | Le programme exécuté peut différer du source affiché | **Toutes** [S12] | Protéger l'accès |

**Identifiants à corriger** : « CVE-2023-XXXX », lu dans des notes pour l'énumération de comptes, est en fait **CVE-2023-37482** [S10].

#### 7.1 Faiblesses de conception
| | Description | Effet |
|---|---|---|
| V-01 | Ancien mode S7 encore accepté | Interception, modification |
| V-02 | Démarrage non vérifié sur ce matériel | Micrologiciel remplacé par accès physique |
| V-03 | PROFINET sans authentification | Trames injectées depuis le réseau industriel |
| V-04 | Commande d'axes et automate dans le même projet | Une seule console compromise suffit pour changer un mouvement |

### 8. Attaques et recherches connues
| Année | Fait | Lien |
|---|---|---|
| 2021-2022 | Clé commune extraite par Team82 (Claroty) [S13] | **Direct** |
| 2023 | Démarrage non vérifié : recherche de Red Balloon Security, avis de Siemens [S5] | **Direct** ; accès physique exigé |
| **2026** | AA26-231A : menace active sur les automates Siemens S7 [S14] | S7-1500 cité, « toutes CPU » |

#### 8.1 Techniques MITRE ATT&CK for ICS

**Légende** : ❌ applicable · ⚠️ sous condition, ou lié à une faille précise

| Technique [S15] | Identifiant | Applicable |
|---|---|---|
| *Program Download* : **écrire** le programme | T0843 | ⚠️ Oui, si l'ancien mode ou un mot de passe faible restent |
| *Program Upload* : **lire** le programme | T0845 | ⚠️ Idem |
| *Exploitation of Remote Services* | T0866 | ⚠️ CVE-2020-15782 |
| *Denial of Service* | T0814 | ⚠️ CVE-2023-46156, CVE-2023-28831 |
| *Unauthorized Message: Command Message* | T1692.001, ex-T0855 | ❌ Oui, par l'ancien mode |
| *Unauthorized Message: Reporting Message* | T1692.002, ex-T0856 | ⚠️ PROFINET, ou clé commune : CVE-2022-38465 |
| *Remote System Information Discovery* | T0888 | ❌ Oui : `s7-info`, web |
| *Modify Firmware: Module Firmware* | T1693.002 | ⚠️ CVE-2022-38773, par accès physique |
| *Loss of Safety* | T0880 | ⚠️ Limites d'axes ou fonctions F modifiées |

### 9. Surface d'attaque
| Vecteur | Vraisemblance | Impact | Risque |
|---|---|---|---|
| Ancien mode S7 accepté | Fréquente | Élevé | Élevé |
| Clé commune, version non corrigée | Élevée | Critique | **Critique** |
| Remplacement du micrologiciel par accès physique | Faible | Critique | Moyen |
| Limites de vitesse ou de couple modifiées | Faible | **Critique** : personnes | Élevé |

*Cotation indicative, à refaire avec votre analyse de risques.*

## Protections et exigences
### 10. Liste de durcissement
- [ ] **Micrologiciel** V3.1.4 au moins
- [ ] **Projet en TIA Portal V17 ou plus**, « uniquement communication sécurisée »
- [ ] **Niveau « aucun accès »** et comptes nominatifs
- [ ] **PUT/GET** désactivé
- [ ] **HTTPS seul**, ou serveur web fermé
- [ ] **Zone dédiée** ; postes de programmation admis un par un
- [ ] **Armoire fermée** : carte mémoire et USB sont à portée de main
- [ ] **Séparer** X130 (supervision) de X150 (terrain)
- [ ] **Sûreté** : signature du programme F notée, contrôlée après chaque intervention
- [ ] **Limites d'axes** (vitesse, couple, position) comparées à la référence


### Exigences et sources
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S16] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S16] |
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S16] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S16] |
| Comptes par défaut et services inutiles désactivés (R156) | Essentiel | Recommandation | [S16] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S16] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S17] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S17] |
| Communication sécurisée seule, projet migré | Essentiel | Recommandation | [S1] |
| Accès physique maîtrisé | Essentiel | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

### 11. Conformité
| Référentiel | Situation |
|---|---|
| IEC 62443 [S18] | Certificat par version de produit : demander celui du vôtre |
| NIST SP 800-82 Rev. 3 [S19] | Référence |
| ANSSI-PA-108 [S16] | Applicable |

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
presse1;1504D TF;2.9.4
presse2;1507D TF;3.1.4
robot1;1504D TF;3.0.3
robot2;1507D TF;2.8.0
```

**`versions_s7.py`**
```python
# versions_s7.py inventaire.csv : versions minimales des avis SSA-054046 et SSA-568427
import csv, sys
MINI = {"1504D TF": [(2, (3, 1, 4)), (3, (3, 1, 4))], "1507D TF": [(2, (3, 1, 4)), (3, (3, 1, 4))]}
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
presse1     1504D TF      2.9.4   METTRE À JOUR en 3.1.4
presse2     1507D TF      3.1.4   conforme
robot1      1504D TF      3.0.3   METTRE À JOUR en 3.1.4
robot2      1507D TF      2.8.0   METTRE À JOUR en 3.1.4
```

Données **fictives**.

**Questions**
1. La mise à jour d'une presse touche aux axes. Que faire avant de redémarrer ?
2. La version est bonne partout. Le risque de la clé commune a-t-il disparu ?

*Réponses :* 1. Comparer les limites d'axes et la signature du programme F à la référence, puis essayer **à vitesse réduite**, zone évacuée. 2. Non : il faut aussi un projet migré, rechargé, et l'ancien mode **refusé** [S1].

## Fiches liées
- [[Siemens_S7_1500]]
- [[Siemens_Software_Controller]]
- [[Siemens_ET_200SP_Open_Controller]]
- [[Siemens_Vue_d_ensemble]]
- [[S7comm_securite]]
- [[Durcir_un_automate]]

## Sources
- [S1] *SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssa-568427.html
- [S2] *SIMATIC Drive Controller, Equipment Manual (A5E46600370-AD)*, Siemens, version 11/2023, 2023-11-01 — https://cache.industry.siemens.com/dl/files/666/109766666/att_1007125/v2/simatic_drive_controller_manual_en-US_en-US.pdf
- [S3] *SSB-898115 - Remarks Regarding SSA-568427*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssb-898115.html
- [S4] *CVE-2020-15782*, siemens, version enregistrement CVE, 2021-05-28 — https://cveawg.mitre.org/api/cve/CVE-2020-15782
- [S5] *SSA-482757 - Missing Immutable Root of Trust in S7-1500 CPU*, Siemens ProductCERT, version V1.5, 2026-12-26 — https://cert-portal.siemens.com/productcert/html/ssa-482757.html
- [S6] *CVE-2023-46156*, siemens, version enregistrement CVE, 2023-12-12 — https://cveawg.mitre.org/api/cve/CVE-2023-46156
- [S7] *CVE-2023-28831*, siemens, version enregistrement CVE, 2023-09-12 — https://cveawg.mitre.org/api/cve/CVE-2023-28831
- [S8] *SSA-054046 - Divulgation d'information, serveur web des S7-1500*, Siemens ProductCERT, version V1.7, 2025-10-14 — https://cert-portal.siemens.com/productcert/html/ssa-054046.html
- [S9] *CVE-2024-46886*, siemens, version enregistrement CVE, 2024-10-08 — https://cveawg.mitre.org/api/cve/CVE-2024-46886
- [S10] *ICSA-25-044-02 - Siemens SIMATIC S7-1200 and S7-1500 CPUs*, CISA, version dernière révision, 2025-02-13 — https://www.cisa.gov/news-events/ics-advisories/icsa-25-044-02
- [S11] *CVE-2021-37204*, siemens, version enregistrement CVE, 2022-02-09 — https://cveawg.mitre.org/api/cve/CVE-2021-37204
- [S12] *CVE-2019-10943*, siemens, version enregistrement CVE, 2019-08-13 — https://cveawg.mitre.org/api/cve/CVE-2019-10943
- [S13] *The Race to Native Code Execution in PLCs: clés cryptographiques des S7-1200 et S7-1500*, Claroty Team82, version page consultée, 2026-12-26 — https://claroty.com/team82/research/the-race-to-native-code-execution-in-plcs-using-rce-to-uncover-siemens-simatic-s7-1200-1500-hardcoded-cryptographic-keys
- [S14] *Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S15] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S16] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S17] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S18] *ISA/IEC 62443 Series of Standards*, ISA, version page consultée, 2026-12-26 — https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
- [S19] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09-28 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S20] *Communication, Function Manual, S7-1500, ET 200MP, ET 200SP (A5E03735815-AK)*, Siemens, version 11/2022, 2022-11-01 — https://www.mroelectric.com/static/app/product/pdfs/s71500_communication_function_manual_en-US_en-US%20(2).pdf
