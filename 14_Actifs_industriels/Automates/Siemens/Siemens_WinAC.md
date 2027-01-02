---
id: SAV-14-039
titre: Siemens SIMATIC WinAC
domaine: 14_Actifs_industriels
sous_domaine: Automates/Siemens
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-27
sources:
  - titre: "SSA-878278 - Déni de service, WinAC RTX (F) 2010"
    organisme: Siemens ProductCERT
    version: "V1.1"
    date: 2020-01-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-878278.html
  - titre: "SSA-473245 - Déni de service, équipements PROFINET"
    organisme: Siemens ProductCERT
    version: "V2.7"
    date: 2024-07-09
    url: https://cert-portal.siemens.com/productcert/html/ssa-473245.html
  - titre: "Windows 7, cycle de vie"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/lifecycle/products/windows-7
  - titre: "SSA-480230 - Déni de service du serveur web, produits industriels"
    organisme: Siemens ProductCERT
    version: "V2.7"
    date: 2023-05-09
    url: https://cert-portal.siemens.com/productcert/html/ssa-480230.html
  - titre: "SSA-346262 - Déni de service par SNMP, produits industriels"
    organisme: Siemens ProductCERT
    version: "V3.3"
    date: 2024-07-09
    url: https://cert-portal.siemens.com/productcert/html/ssa-346262.html
  - titre: "SSA-293562 - Déni de service, PROFINET DCP"
    organisme: Siemens ProductCERT
    version: "V3.6"
    date: 2024-09-10
    url: https://cert-portal.siemens.com/productcert/html/ssa-293562.html
  - titre: "SSA-431678 - Déni de service du serveur web, SIMATIC S7"
    organisme: Siemens ProductCERT
    version: "mise à jour du 2023-01-10"
    date: 2023-01-10
    url: https://cert-portal.siemens.com/productcert/html/ssa-431678.html
  - titre: "CVE-2017-0144"
    organisme: microsoft
    version: "enregistrement CVE"
    date: 2017-03-17
    url: https://cveawg.mitre.org/api/cve/CVE-2017-0144
  - titre: "MS17-010 - Mise à jour de sécurité pour Microsoft Windows SMB Server"
    organisme: Microsoft
    version: "bulletin"
    date: 2017-03-14
    url: https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
  - titre: "CVE-2019-0708"
    organisme: microsoft
    version: "enregistrement CVE"
    date: 2019-05-16
    url: https://cveawg.mitre.org/api/cve/CVE-2019-0708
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
  - titre: "SIMATIC WinAC RTX 2010, manuel (A5E00486536-04)"
    organisme: Siemens
    version: "07/2010"
    date: 2010-07-01
    url: https://cache.industry.siemens.com/dl/files/176/43715176/att_67641/v1/winac_rtx_2010_manual_en-US_en-US.pdf
  - titre: "Indicators Associated With WannaCry Ransomware (TA17-132A)"
    organisme: CISA
    version: "page consultée"
    date: 2017-05-12
    url: https://www.cisa.gov/news-events/alerts/2017/05/12/indicators-associated-wannacry-ransomware
  - titre: "Petya Ransomware (TA17-181A)"
    organisme: CISA
    version: "page consultée"
    date: 2017-07-01
    url: https://www.cisa.gov/news-events/alerts/2017/07/01/petya-ransomware
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Siemens SIMATIC WinAC

## L'essentiel en 3 lignes
- Risque global **critique** : ancien automate **logiciel**, posé sur un Windows souvent hors support (XP, 7).
- Une faille de Windows suffit : **EternalBlue** (SMB) ou **BlueKeep** (bureau à distance) donnent la main sur le PC, donc sur le procédé.
- Stratégie : **migrer vers le S7-1500 Software Controller** ; en attendant, réseau coupé, SP3 Update 1, SMB et bureau à distance fermés.

## Fonctionnement
*Pas de photo : c'est un logiciel.*

### 1. Identification de l'équipement
| Champ | Valeur |
|---|---|
| **Constructeur** | Siemens AG |
| **Type** | Automate logiciel sur PC, prédécesseur du S7-1500 Software Controller |
| **Versions** | **WinAC RTX 2010** (6ES7671-0RC08-0YA0), **WinAC RTX F 2010** pour la sûreté (6ES7671-1RC08-0YA0) [S1] ; WinAC MP, pour pupitres : « À VÉRIFIER » |
| **Système hôte** | WinAC RTX 2010 : **Windows XP Professionnel** (SP2, SP3) et **Windows 7** (Professionnel, Entreprise, Intégrale), en **32 bits seulement** [S17]. Windows 10 n'est pas cité |
| **Logiciel** | STEP 7 V5.x et WinAC |
| **Statut** | Gamme remplacée par le [[Siemens_Software_Controller]] ; date d'arrêt : « À VÉRIFIER » |
| **Emplois** | Anciennes installations réunissant PC et automate |

### 2. Caractéristiques techniques
| Élément | Valeur |
|---|---|
| Principe | L'automate tourne à côté de Windows, avec l'extension temps réel **RTX d'IntervalZero** ; le manuel prévoit même son comportement après un écran bleu de Windows [S17] |
| Famille de programme | STEP 7 V5.x, comme les S7-300 et S7-400 |
| Protocole | S7, ancien mode seulement |
| Dépendance | Disque, carte réseau, BIOS et Windows du PC |

**Dépendance au BIOS** : Siemens demande d'appliquer, avec le SP3, **les mises à jour du BIOS et de Windows** [S2]. Mettre à jour WinAC seul ne suffit pas.

### 3. Interfaces réseau et ports

**Légende** : 🔴 critique · 🟠 élevé · 🟡 moyen

| Port | Protocole | Service | État | Criticité |
|---|---|---|---|---|
| **102** | TCP | S7 (STEP 7) | **Ouvert** | 🔴 **Critique** |
| 80, 443 | TCP | Serveur web, HTTP : vecteur de CVE-2019-13921 [S1] | Selon le projet | 🟠 Élevée |
| 161 | UDP | SNMP | Selon Windows | 🟡 Moyenne |
| **445** | TCP | Partages Windows (SMB) | Souvent ouvert | 🔴 **Critique** |
| **3389** | TCP | Bureau à distance | Selon réglage | 🔴 **Critique** |
| 135 | TCP | RPC, DCOM | Souvent ouvert | 🟠 Élevée |

```bash
# Sur son propre parc, avec autorisation, hors production
nmap -sT -p 80,102,135,443,445,3389 <IP_WINAC>
```

### 4. Protocoles de communication

**Légende** : ✅ présent · ⚠️ faible, partiel, selon le réglage, ou identifiants envoyés en clair · ❌ absent

| Protocole | Usage | Chiffrement | Authentification | Remarques |
|---|---|---|---|---|
| **S7** | Programmation, supervision | ❌ Non | ⚠️ Faible | [[S7comm_securite]] |
| **PROFINET, PROFIBUS** | Terrain, selon la carte | ❌ Non | ❌ Non | [[PROFINET_securite]] |
| **SMB** | Fichiers | ⚠️ Partiel | ✅ Compte Windows | Chemin d'EternalBlue : [[SMB_securite]] |
| **RDP** | Bureau à distance | ⚠️ Selon la version | ✅ Compte Windows | Chemin de BlueKeep : [[RDP_securite]] |

### 5. Services exposés
Deux surfaces réunies : celle d'un S7 **sans chiffrement** et celle d'un **vieux Windows**. La seconde est la plus attaquée, car ses outils d'attaque sont publics depuis 2017.

### 6. Mécanismes de sécurité natifs
| Mécanisme | Disponible | Notes |
|---|---|---|
| Communication S7 chiffrée | **Non** | Réservée aux S7-1200 et S7-1500 |
| Certificats | **Non** | — |
| Mises à jour de Windows | Terminées pour XP et 7 | Windows 7 : support arrêté le **14/01/2020** [S3] |
| Antivirus | Limité | Produits récents souvent incompatibles avec XP et 7 |
| Liste d'applications admises | Difficile mais utile | Parc figé : peu d'exceptions (avis) |
| Bureau à distance sécurisé | Limité | Le fermer |
| Pare-feu Windows | Limité | Pare-feu **externe** |

## Risques et attaques
### 7. Vulnérabilités connues
#### 7.1 Automate WinAC
| CVE | CVSS | Effet | Correctif |
|---|---|---|---|
| **CVE-2019-13921** | 7,5 | Déni de service par une grande requête HTTP [S1] | **SP3 Update 1** |
| **CVE-2019-6568** | 7,5 | Déni de service du serveur web [S4] | **SP3**, BIOS et Windows |
| **CVE-2019-10936** | 7,5 | Déni de service par paquets UDP [S2] | Idem |
| **CVE-2017-12741** | 7,5 | Déni de service par SNMP [S5] | Idem |
| **CVE-2017-2680, CVE-2017-2681** | 6,5 | Déni de service, PROFINET DCP [S6] | Idem |
| **CVE-2019-13940** | 5,3 | Déni de service du serveur web | **Aucun prévu** [S7] |

Des notes affirment qu'**aucun** correctif n'est sorti depuis l'arrêt de la gamme : c'est inexact, le **SP3** et son **Update 1** en corrigent plusieurs.

#### 7.2 Système Windows
| Faille | CVSS | Effet | Correctif |
|---|---|---|---|
| **MS17-010**, EternalBlue, CVE-2017-0144 | 8,8 | Code exécuté par **SMB** [S8] | Mises à jour de mars 2017 [S9] ; **KB4012212** pour Windows 7 [S9] |
| **CVE-2019-0708**, BlueKeep | 9,8 | Code exécuté par le **bureau à distance**, sans compte [S10] | Mise à jour de mai 2019 |

#### 7.3 Faiblesses de conception
| | Description | Effet |
|---|---|---|
| V-01 | Système hôte hors support | Failles nouvelles jamais corrigées |
| V-02 | S7 sans chiffrement | Écoute, modification |
| V-03 | Automate dépendant du disque du PC | Panne ou rançongiciel : arrêt du procédé |
| V-04 | PC souvent utilisé aussi comme écran | Navigation, clé USB, courriel |

### 8. Attaques et recherches connues
| Année | Fait | Lien |
|---|---|---|
| 2017 | **WannaCry** : atteint des réseaux industriels par SMB [S11] | Tout Windows non corrigé ; l'alerte de la CISA ne cite ni WinAC ni Siemens [S18] |
| 2017 | **NotPetya** : même faille | Tout Windows non corrigé ; l'alerte de la CISA ne cite ni WinAC ni Siemens [S19] |
| 2019 | **BlueKeep** | Windows 7 avec bureau à distance |
| **2026** | AA26-231A : menace active sur les automates Siemens S7 [S12] | Même protocole, sur 102 |

#### 8.1 Techniques MITRE ATT&CK for ICS

**Légende** : ❌ applicable · ⚠️ sous condition, ou lié à une faille précise

| Technique [S13] | Identifiant | Applicable |
|---|---|---|
| *Exploitation of Remote Services* | T0866 | ⚠️ SMB, bureau à distance |
| *Program Download* : **écrire** le programme | T0843 | ❌ Oui |
| *Program Upload* : **lire** le programme | T0845 | ❌ Oui |
| *Unauthorized Message: Command Message* | T1692.001, ex-T0855 | ❌ Oui |
| *Unauthorized Message: Reporting Message* | T1692.002, ex-T0856 | ❌ Oui |
| *Denial of Service* | T0814 | ⚠️ CVE-2019-13921 et autres |
| *Loss of Availability* | T0826 | ❌ Oui |
| *Loss of Control* | T0827 | ❌ Oui |

### 9. Surface d'attaque
| Vecteur | Vraisemblance | Impact | Risque |
|---|---|---|---|
| SMB joignable, MS17-010 absent | Élevée | Critique | **Critique** |
| Bureau à distance joignable | Moyenne | Critique | Élevé |
| S7 ancien mode | Fréquente | Élevé | Élevé |
| Clé USB sur le PC | Moyenne | Critique | Élevé |
| Panne du PC sans pièce ni image | Élevée | Élevé | Élevé |

*Cotation indicative, à refaire avec votre analyse de risques.*

## Protections et exigences
### 10. Liste de durcissement
- [ ] **Migrer** vers le S7-1500 Software Controller, ou un automate matériel
- [ ] **En attendant : isoler**. Aucun lien avec la bureautique ni Internet
- [ ] **SP3 Update 1**, puis BIOS et mises à jour Windows encore disponibles
- [ ] **MS17-010** et **BlueKeep** : correctifs vérifiés un par un
- [ ] **SMB version 1** désactivé, port 445 fermé
- [ ] **Bureau à distance** fermé
- [ ] **Serveur web** de l'automate fermé : CVE-2019-13940 reste sans correctif
- [ ] **USB** fermés, session ordinaire pour l'exploitation
- [ ] **Image complète du disque** hors ligne, **restauration essayée** sur un PC de rechange
- [ ] **Inscription** au registre des risques, avec date de remplacement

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
| WinAC en SP3 Update 1 | Essentiel | Recommandation | [S1] |
| Remplacement planifié | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

### 11. Conformité
| Référentiel | Situation |
|---|---|
| ANSSI-PA-108 [S14] | Applicable : obsolescence, cloisonnement |
| NIS2 | Un système hors support doit figurer dans la gestion des risques, avec ses mesures compensatoires (avis) : [[Directive_NIS2]] |
| IEC 62443 [S16] | Non atteinte sans mesures compensatoires (avis) |

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

Lister ce qui manque à un poste WinAC, à partir d'un relevé :

**`releve.csv`**
```text
nom;windows;winac;ms17_010;smb_445;rdp_3389;image_essayee
pc-four;Windows 7;SP3 Update 1;non;ouvert;ferme;oui
pc-ligne;Windows XP;SP2;non;ouvert;ouvert;non
pc-labo;Windows 10;SP3 Update 1;oui;ferme;ferme;oui
```

**`controle_winac.py`**
```python
# controle_winac.py releve.csv : écarts d'un poste WinAC
import csv, sys
REGLES = [("winac", "SP3 Update 1", "installer SP3 Update 1"), ("ms17_010", "oui", "MS17-010 ABSENT"), ("smb_445", "ferme", "fermer SMB (445)"),
          ("rdp_3389", "ferme", "fermer le bureau à distance"), ("image_essayee", "oui", "essayer la restauration")]
for a in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    e = [msg for champ, bon, msg in REGLES if a[champ] != bon]
    print(f"{a['nom']:9} {a['windows']:11} {len(e)} écart(s) : {', '.join(e) or 'aucun ; migration toujours à planifier'}")
```

```bash
python3 controle_winac.py releve.csv
```

Résultat obtenu :
```text
pc-four   Windows 7   2 écart(s) : MS17-010 ABSENT, fermer SMB (445)
pc-ligne  Windows XP  5 écart(s) : installer SP3 Update 1, MS17-010 ABSENT, fermer SMB (445), fermer le bureau à distance, essayer la restauration
pc-labo   Windows 10  0 écart(s) : aucun ; migration toujours à planifier
```

Données **fictives**.

**Questions**
1. `pc-four` est à jour côté WinAC. Est-il protégé ?
2. Pourquoi l'isolement passe-t-il avant les mises à jour ?

*Réponses :* 1. Non : SMB est ouvert et MS17-010 absent. 2. Il se fait en une heure et couvre aussi les failles futures d'un Windows sans support.

## Fiches liées
- [[Siemens_Software_Controller]]
- [[Siemens_S7_300]]
- [[Siemens_Vue_d_ensemble]]
- [[S7comm_securite]]
- [[Fin_de_support_et_obsolescence]]
- [[Durcir_un_automate]]

## Sources
- [S1] *SSA-878278 - Déni de service, WinAC RTX (F) 2010*, Siemens ProductCERT, version V1.1, 2020-01-14 — https://cert-portal.siemens.com/productcert/html/ssa-878278.html
- [S2] *SSA-473245 - Déni de service, équipements PROFINET*, Siemens ProductCERT, version V2.7, 2024-07-09 — https://cert-portal.siemens.com/productcert/html/ssa-473245.html
- [S3] *Windows 7, cycle de vie*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/lifecycle/products/windows-7
- [S4] *SSA-480230 - Déni de service du serveur web, produits industriels*, Siemens ProductCERT, version V2.7, 2023-05-09 — https://cert-portal.siemens.com/productcert/html/ssa-480230.html
- [S5] *SSA-346262 - Déni de service par SNMP, produits industriels*, Siemens ProductCERT, version V3.3, 2024-07-09 — https://cert-portal.siemens.com/productcert/html/ssa-346262.html
- [S6] *SSA-293562 - Déni de service, PROFINET DCP*, Siemens ProductCERT, version V3.6, 2024-09-10 — https://cert-portal.siemens.com/productcert/html/ssa-293562.html
- [S7] *SSA-431678 - Déni de service du serveur web, SIMATIC S7*, Siemens ProductCERT, version mise à jour du 2023-01-10, 2023-01-10 — https://cert-portal.siemens.com/productcert/html/ssa-431678.html
- [S8] *CVE-2017-0144*, microsoft, version enregistrement CVE, 2017-03-17 — https://cveawg.mitre.org/api/cve/CVE-2017-0144
- [S9] *MS17-010 - Mise à jour de sécurité pour Microsoft Windows SMB Server*, Microsoft, version bulletin, 2017-03-14 — https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
- [S10] *CVE-2019-0708*, microsoft, version enregistrement CVE, 2019-05-16 — https://cveawg.mitre.org/api/cve/CVE-2019-0708
- [S11] *WannaCry (S0366)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0366/
- [S12] *Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S13] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S14] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S15] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S16] *ISA/IEC 62443 Series of Standards*, ISA, version page consultée, 2026-12-26 — https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
- [S17] *SIMATIC WinAC RTX 2010, manuel (A5E00486536-04)*, Siemens, version 07/2010, 2010-07-01 — https://cache.industry.siemens.com/dl/files/176/43715176/att_67641/v1/winac_rtx_2010_manual_en-US_en-US.pdf
- [S18] *Indicators Associated With WannaCry Ransomware (TA17-132A)*, CISA, version page consultée, 2017-05-12 — https://www.cisa.gov/news-events/alerts/2017/05/12/indicators-associated-wannacry-ransomware
- [S19] *Petya Ransomware (TA17-181A)*, CISA, version page consultée, 2017-07-01 — https://www.cisa.gov/news-events/alerts/2017/07/01/petya-ransomware
