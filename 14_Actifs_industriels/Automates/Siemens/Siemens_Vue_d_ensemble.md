---
id: SAV-14-040
titre: Siemens SIMATIC, vue d'ensemble
domaine: 14_Actifs_industriels
sous_domaine: Automates/Siemens
niveau: Essentiel
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-27
sources:
  - titre: "SSB-898115 - Remarks Regarding SSA-568427"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssb-898115.html
  - titre: "The Race to Native Code Execution in PLCs - clés cryptographiques des S7-1200 et S7-1500"
    organisme: Claroty Team82
    version: "page consultée"
    date: 2026-12-26
    url: https://claroty.com/team82/research/the-race-to-native-code-execution-in-plcs-using-rce-to-uncover-siemens-simatic-s7-1200-1500-hardcoded-cryptographic-keys
  - titre: "SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssa-568427.html
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
  - titre: "SSA-731239 - Vulnérabilités des S7-300 et S7-400"
    organisme: Siemens ProductCERT
    version: "V1.6"
    date: 2020-03-10
    url: https://cert-portal.siemens.com/productcert/html/ssa-731239.html
  - titre: "SSA-381684 - Mot de passe insuffisamment protégé, S7-300 et S7-400"
    organisme: Siemens ProductCERT
    version: "mise à jour du 2020-12-08"
    date: 2020-12-08
    url: https://cert-portal.siemens.com/productcert/html/ssa-381684.html
  - titre: "SSA-431678 - Déni de service du serveur web, SIMATIC S7"
    organisme: Siemens ProductCERT
    version: "mise à jour du 2023-01-10"
    date: 2023-01-10
    url: https://cert-portal.siemens.com/productcert/html/ssa-431678.html
  - titre: "SSA-434534 - Memory Protection Bypass, S7-1200 et S7-1500"
    organisme: Siemens ProductCERT
    version: "page consultée"
    date: 2026-12-26
    url: https://cert-portal.siemens.com/productcert/html/ssa-434534.html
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
  - titre: "SSA-054046 - Divulgation d'information, serveur web des S7-1500"
    organisme: Siemens ProductCERT
    version: "V1.7"
    date: 2025-10-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-054046.html
  - titre: "Industroyer (S0604)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0604/
  - titre: "Industroyer2 (S1072)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1072/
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
  - titre: "SIMATIC S7-400"
    organisme: Siemens
    version: "page modifiée le 2026-10-12"
    date: 2026-10-12
    url: https://www.siemens.com/en-us/products/simatic/s7-400/
  - titre: "SIMATIC S7-1200 G2, Migration overview"
    organisme: Siemens
    version: "2026"
    date: 2026-01-01
    url: https://assets.new.siemens.com/siemens/assets/api/uuid:fc51c945-bda9-4356-b707-76960b699de6/SIMATIC-S7-1200-G2-Migration-overview.pdf
  - titre: "SSA-871035 - Session-Memory Deserialization Vulnerability in Siemens Engineering Platforms Before V19"
    organisme: Siemens ProductCERT
    version: "V1.1"
    date: 2025-01-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-871035.html
  - titre: "SSA-392859 - Local Arbitrary Code Execution Vulnerability in Siemens Engineering Platforms before V20"
    organisme: Siemens ProductCERT
    version: "V1.3"
    date: 2026-10-13
    url: https://cert-portal.siemens.com/productcert/html/ssa-392859.html
  - titre: "SSA-629254 - Remote Code Execution Vulnerability in SIMATIC SCADA and PCS 7 systems"
    organisme: Siemens ProductCERT
    version: "V1.3"
    date: 2025-01-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-629254.html
  - titre: "Simatic"
    organisme: Wikipédia (en anglais)
    version: "page consultée"
    date: 2026-12-27
    url: https://en.wikipedia.org/wiki/Simatic
  - titre: "LOGO! goes Cloud"
    organisme: Siemens, communiqué
    version: "page consultée"
    date: 2020-03-04
    url: https://press.siemens.com/global/en/pressrelease/logo-goes-cloud
  - titre: "Siemens adds safety functions to automation controllers"
    organisme: Automation.com
    version: "page consultée"
    date: 2014-10-10
    url: https://automation.com/en-us/products/product07/siemens-adds-safety-functions-to-automation-contro
  - titre: "Automation controller for distributed and PC-based applications"
    organisme: Siemens, communiqué
    version: "page consultée"
    date: 2018-02-01
    url: https://press.siemens.com/global/en/pressrelease/automation-controller-distributed-and-pc-based-applications
  - titre: "SIMATIC Drive Controller, communiqué PR201911195698EN"
    organisme: Siemens
    version: "page consultée"
    date: 2019-11-19
    url: https://assets.new.siemens.com/siemens/assets/api/uuid:a4109568-e9eb-4815-9aba-0ad06ff4b625/PR201911195698EN.pdf
  - titre: "PRC State-Sponsored Actors Compromise and Maintain Persistent Access to U.S. Critical Infrastructure (AA24-038A)"
    organisme: CISA, NSA, FBI et autres
    version: "page consultée"
    date: 2024-02-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-038a
  - titre: "Volt Typhoon (G1017)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/groups/G1017/
  - titre: "Sandworm Team (G0034)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/groups/G0034/
  - titre: "西门子在华推出新款Simatic PLC (Siemens lance en Chine le S7-200 SMART)"
    organisme: Siemens Chine (gkong.com)
    version: "communiqué, Nankin"
    date: 2012-07-30
    url: http://www.gkong.com/Company/SiemensIndustry/NewsDetail.ashx?id=67974
  - titre: "Siemens SIMATIC S7-200 SMART G2"
    organisme: Siemens Ltd., China (TCT Asia)
    version: "fiche d'exposant 2026"
    date: 2026-12-27
    url: https://online.tctasia.cn/en/showroom-2026/products/c0ebfha
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Siemens SIMATIC : vue d'ensemble de la gamme

## L'essentiel en 3 lignes
- **SIMATIC** est la gamme d'automates de **Siemens** ; protocole commun : **S7**, port **TCP 102**.
- Trois familles de risque : les gammes **anciennes** (S7-200, S7-300, S7-400, WinAC), les **récentes** (S7-1200, S7-1500 et dérivés), celles **posées sur un PC** (Software Controller, Open Controller).
- Le chiffrement existe sur les récentes, mais il faut **un micrologiciel ET un projet** à jour, et **refuser l'ancien mode**.

## Fonctionnement
### 1. Présentation
| Élément | Valeur |
|---|---|
| **Constructeur** | Siemens AG (Munich, Allemagne) |
| **Marque** | SIMATIC ; LOGO! pour les modules logiques |
| **Logiciel principal** | TIA Portal (STEP 7) |
| **Anciens logiciels** | STEP 7 V5.x (S7-300, S7-400), STEP 7-Micro/WIN (S7-200), Micro/WIN SMART |
| **Logiciel du LOGO!** | LOGO! Soft Comfort |
| **Protocoles réseau** | S7, S7 sécurisé par TLS, PROFINET |
| **Bus de terrain** | PROFIBUS DP, MPI, AS-Interface |
| **Avis de sécurité** | Siemens ProductCERT, repris par la CISA |
| **Emplois** | Énergie, automobile, chimie, eau, infrastructures ; très présent en Europe |

### 2. Une fiche par automate
| Automate | Fiche | Statut | Risque |
|---|---|---|---|
| LOGO! 8 | [[Siemens_LOGO]] | Actif | Moyen à **critique** selon la référence |
| S7-200 | [[Siemens_S7_200]] | Arrêté | **Critique** |
| S7-200 SMART | [[Siemens_S7_200_SMART]] | Actif : lancé **pour le marché chinois** [S31], deuxième génération (G2) présentée en 2026 [S32] | **Critique** |
| S7-300 | [[Siemens_S7_300]] | En retrait | Élevé |
| S7-400 | [[Siemens_S7_400]] | Actif : disponible au-delà de 2035 [S18] ; certains modules arrêtés | **Critique** |
| S7-1200 | [[Siemens_S7_1200]] | G2 : actif. **G1 : en retrait** depuis le 1er novembre 2026 [S19] | Moyen |
| S7-1500 | [[Siemens_S7_1500]] | Actif | Moyen |
| ET 200SP, avec CPU | [[Siemens_ET_200SP_CPU]] | Actif | Moyen |
| ET 200SP, coupleur IM 155-6 | [[Siemens_ET_200SP_IM_155_6]] | Actif | Élevé |
| ET 200SP Open Controller | [[Siemens_ET_200SP_Open_Controller]] | Actif | Élevé |
| S7-1500 Software Controller | [[Siemens_Software_Controller]] | Actif | Élevé |
| Drive Controller | [[Siemens_Drive_Controller]] | Actif | Moyen |
| WinAC | [[Siemens_WinAC]] | Remplacé | **Critique** |

### 3. Les ports de la gamme
| Port | Usage |
|---|---|
| **102 TCP** | S7 : programmation, supervision, lecture, écriture ; **aussi** en mode sécurisé |
| **34962 à 34964 UDP** | PROFINET |
| 80, 443 TCP | Serveur web embarqué |
| 4840 TCP | OPC UA, port d'usage |
| 161 UDP | SNMP |
| 135, 10005 TCP | LOGO! : [[Siemens_LOGO]] |

Le port **8448**, donné dans beaucoup de notes pour « S7comm+ avec TLS », n'a été retrouvé dans **aucun** document de Siemens lu ici. Une règle de pare-feu qui ferme 102 et ouvre 8448 **couperait** la programmation.

### 4. S7, S7comm+ et communication sécurisée
Trois choses que l'on confond :

| Génération | Automates | Protection |
|---|---|---|
| **S7** d'origine | S7-200 (par CP), S7-300, S7-400, WinAC, LOGO! ; accepté par les récents si on le laisse | Ni chiffrement, ni authentification solide |
| **S7comm+**, ancien mode | S7-1200 et S7-1500 avant 2021 | Propriétaire, fondée sur une **clé commune** : CVE-2022-38465 |
| **Communication sécurisée, TLS** | S7-1200 dès **V4.5**, S7-1500 dès **V2.9.2**, avec TIA Portal **V17** [S1] | Certificat **propre à chaque automate** |

Des notes font débuter TLS à la V4.1 du S7-1200 : c'est le S7comm+ ancien mode, pas TLS.

### 5. CVE-2022-38465 : la faille d'architecture
**Le problème** : Siemens avait mis la **même clé privée** dans tous les S7-1200 et S7-1500. Team82 (Claroty) l'a extraite [S2]. Qui la possède peut déchiffrer les échanges, se faire passer pour un automate, retrouver des mots de passe. Note : **9,3** [S3].

**La réparation demande quatre gestes, dans cet ordre** :
1. Micrologiciel : V4.5.0 (S7-1200), V2.9.2 (S7-1500), V21.9 (Software Controller).
2. Projet migré en TIA Portal V17 ou plus.
3. Certificats créés, projet **rechargé** dans l'automate et dans les IHM.
4. « Uniquement communication sécurisée » : sans cela, l'ancien mode reste ouvert.

### 6. Les logiciels Siemens, autre surface d'attaque
| Logiciel | Usage | Risque |
|---|---|---|
| **TIA Portal** | Programmation de toutes les gammes récentes | Fichiers ouverts sans contrôle suffisant : CVE-2023-32736, avant V19 [S20]. Exécution de code en local : CVE-2024-52051, corrigée pour STEP 7 en V17 Update 9, V18 Update 6 et V19 Update 4 ; V20 non touchée [S21] |
| **STEP 7 V5.x** | S7-300, S7-400, WinAC | Échanges non chiffrés ; détourné par Stuxnet [S4] |
| **WinCC** | Supervision | Compte de base de données utilisé par Stuxnet [S4]  ; CVE-2024-35783, exécution de code à distance par un utilisateur authentifié : corrigée en V7.5 SP2 Update 18 et V8.0 Update 5, sans correctif en V7.4 [S22] |
| **SIMATIC NET** | Modules CP, communication | Failles propres aux modules |
| **S7-PLCSIM Advanced** | Simulation | Concerné par la clé commune, avant **V4.0** [S3] |
| **PRONETA** | Diagnostic PROFINET | Change noms et adresses : réservé au poste de maintenance |

L'identifiant « CVE-2025-7353-équivalent », lu dans des notes pour TIA Portal, n'existe pas : CVE-2025-7353 concerne des modules Rockwell.

Ce sont ces postes qu'il faut protéger d'abord : [[Stations_d_ingenierie]].

### 7. Comparatif

**Légende** : ✅ bon niveau · ⚠️ faible ou partiel · ❌ absent, contournable ou terminé

| Famille | Lancement | Authentification réseau | Chiffrement | Correctifs | Risque |
|---|---|---|---|---|---|
| **S7-200** | 1994 [S23] | ⚠️ Mot de passe facultatif | ❌ Aucun | ❌ Terminés | **Critique** |
| **S7-200 SMART** | 30 juillet 2012 [S31] | ⚠️ Mot de passe facultatif | ❌ Aucun | ⚠️ Deux failles sans correctif | **Critique** |
| **S7-300** | 1994 [S23] | ❌ Contournable | ❌ Aucun | ⚠️ Encore quelques-uns | Élevé |
| **S7-400** | 1994 [S23] | ❌ Contournable | ❌ Aucun | ⚠️ Selon le modèle | **Critique** |
| **S7-1200** | 2009 [S23] | ✅ Certificats dès V4.5 | ✅ TLS dès V4.5 | ✅ Oui | Moyen |
| **S7-1500** | 2013 ; présenté fin 2012 [S23] | ✅ Certificats dès V2.9.2 | ✅ TLS | ✅ Oui | Moyen |
| **LOGO!** | 1996 [S24] | ⚠️ Mot de passe | ✅ HTTPS, dès V8.3 | ⚠️ Souvent par **nouveau matériel** | Moyen à critique |
| **ET 200SP CPU** | 2013 : « À VÉRIFIER » | ✅ Comme S7-1500 | ✅ TLS | ✅ Oui | Moyen |
| **Open Controller** | Présenté comme nouveau en **octobre 2014** [S25] ; PC2 annoncé en février 2018 [S26] | ✅ S7-1500 **et** Windows | ✅ TLS | ⚠️ PC2 : oui ; PC : non | Élevé |
| **Software Controller** | Présenté en **octobre 2014** [S25] | ✅ S7-1500 **et** Windows | ✅ TLS | ✅ Oui | Élevé |
| **Drive Controller** | 2019 [S27] | ✅ Comme S7-1500 | ✅ TLS | ✅ Oui | Moyen |
| **WinAC** | 2000 : « À VÉRIFIER » | ⚠️ Faible | ❌ Aucun | ⚠️ SP3 Update 1, puis plus rien de prévu | **Critique** |

## Risques et attaques
### 8. Quelle faille pour quelle gamme ?

**Légende** : ❌ touché · ⚠️ certaines versions ou certains modèles

| CVE | S7-300 | S7-400 | S7-1200 | S7-1500, ET 200SP CPU, Drive | Software et Open Controller |
|---|---|---|---|---|---|
| CVE-2016-9158, 9159 [S5] | ❌ **Oui** | ❌ **Oui** | — | — | — |
| CVE-2020-15791 [S6] | ❌ **Oui**, sans correctif | ❌ **Oui**, sans correctif | — | — | — |
| CVE-2019-13940 [S7] | ❌ **Oui** | ❌ **Oui** | ❌ **Oui** | — | WinAC |
| CVE-2020-15782 [S8] | — | — | ⚠️ Avant V4.5.0 | ⚠️ Avant V2.9.2 | Avant V21.9 |
| CVE-2022-38465 [S3] | — | — | ⚠️ Avant V4.5.0 | ⚠️ Avant V2.9.2 | Avant V21.9 |
| CVE-2022-38773 [S9] | — | — | — | ❌ **Oui**, matériel | — |
| CVE-2023-46156 [S10] | — | — | — | ⚠️ Avant V3.1.0 | Avant V30.1.0 |
| CVE-2024-46887 [S11] | — | — | — | ⚠️ Avant V2.9.8, V3.1.4 | Avant V21.9.8, V31.1.4 |

Un tiret signifie « non cité par l'avis lu », pas « prouvé sain ». LOGO!, S7-200 SMART et coupleurs IM ont leurs propres failles : voir leur fiche.

### 9. Attaques documentées
| Année | Attaque | Gamme | Nature |
|---|---|---|---|
| 2010 | **Stuxnet** [S4] | S7-315 et S7-417 | Sabotage physique de centrifugeuses, à Natanz |
| 2016 | **Industroyer** [S12] | Réseau électrique ukrainien | Protocoles de l'**énergie**, pas d'attaque des S7-300/400 par S7 |
| 2022 | **Industroyer2** [S13] | Postes électriques | IEC 60870-5-104 ; **aucun** module S7 |
| 2022 | Clé commune [S2] | S7-1200, S7-1500 | Recherche |
| 2022-2023 | Démarrage non vérifié [S9] | S7-1500, ET 200SP, Drive Controller | Recherche, accès physique |
| 2023-2025 | Volt Typhoon, Sandworm | **Aucun ciblage des S7 documenté** : l'avis AA24-038A [S28] et les fiches MITRE [S29] [S30] ne citent pas Siemens | Reconnaissance |
| **2026** | **Menace active sur les S7** [S14] | Gammes S7 | Avis commun de cinq agences américaines |

#### 9.1 Techniques MITRE ATT&CK for ICS
| Technique [S15] | Identifiant | Applicable |
|---|---|---|
| *Program Download* : **écrire** le programme | T0843 | Toutes les gammes ; Stuxnet l'a fait |
| *Program Upload* : **lire** le programme | T0845 | Toutes les gammes |
| *Unauthorized Message: Command Message* | T1692.001, ex-T0855 | Toutes les gammes sans mode sécurisé |
| *Unauthorized Message: Reporting Message* | T1692.002, ex-T0856 | S7 et PROFINET |
| *Exploitation of Remote Services* | T0866 | Selon les versions |
| *Denial of Service* | T0814 | Toutes les gammes |
| *Remote System Information Discovery* | T0888 | Toutes les gammes : `s7-info` |

## Protections et exigences
### 10. Mesures communes à toute la gamme
- [ ] **Port 102** fermé hors de la zone industrielle, ouvert à des postes nommés
- [ ] **Références complètes** relevées : le même nom couvre plusieurs matériels
- [ ] **Micrologiciel et projet** à jour, ensemble
- [ ] **Ancien mode S7 refusé** là où c'est possible
- [ ] **PUT/GET** désactivé
- [ ] **Commutateur sur RUN** et armoire fermée, quand il existe
- [ ] **Serveurs web** fermés, ou en HTTPS avec comptes
- [ ] **Postes TIA Portal et STEP 7** durcis et réservés
- [ ] **Programmes sauvegardés** hors ligne et comparés
- [ ] **Avis ProductCERT** suivis chaque mois
- [ ] **Gammes anciennes** inscrites au registre des risques, avec une date de remplacement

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
| Communication sécurisée seule sur S7-1200 et S7-1500 | Essentiel | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

Classer un inventaire à partir des **références** de commande :

**`inventaire.csv`**
```text
ip;reference
10.10.1.10;6ES7512-1DM03-0AB0
10.10.1.11;6ED1052-1MD08-0BA1
10.10.1.12;6ED1052-1MD08-0BA2
10.10.1.13;6ES7288-1SR20-0AA0
10.10.1.14;6ES7315-2EH14-0AB0
10.10.1.15;6ES7155-6AU30-0CN0
10.10.1.16;6ES7214-1AG40-0XB0
10.10.1.17;6SL3210-1KE11-8UF2
```

**`tri_siemens.py`**
```python
# tri_siemens.py inventaire.csv : gamme et priorité depuis la référence de commande
import csv, re, sys
TABLE = [(r"6ES721\d-\d\w\w2[1-3]-0XB", "S7-200", "arrêté", 1), (r"6ES7288-1", "S7-200 SMART", "failles sans correctif", 1),
         (r"6ES7671-", "WinAC RTX", "remplacé", 1), (r"6ED1052-\w{5}-0BA[01]", "LOGO! 8", "matériel à remplacer", 1),
         (r"6ED1052-\w{5}-0BA2", "LOGO! 8.4", "actuel, à isoler", 3), (r"6ES741", "S7-400", "actif, sans chiffrement", 1),
         (r"6ES731", "S7-300", "en retrait", 2), (r"6ES721[1-7]-1", "S7-1200", "version à vérifier", 3),
         (r"6ES7155-6", "IM 155-6", "voir SSA-674753", 2), (r"6ES751[0-24]-\w+", "S7-1500 ou ET 200SP", "version à vérifier", 3),
         (r"6ES7615-", "Drive Controller", "version à vérifier", 3)]
lignes = []
for a in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    g = next(((n, s, p) for m, n, s, p in TABLE if re.match(m, a["reference"])), ("INCONNU", "à identifier", 0))
    lignes.append((g[2], a["ip"], a["reference"], g[0], g[1]))
for p, ip, ref, nom, st in sorted(lignes): print(f"priorité {p}  {ip:11} {ref:20} {nom:20} {st}")
```

```bash
python3 tri_siemens.py inventaire.csv
```

Résultat obtenu :
```text
priorité 0  10.10.1.17  6SL3210-1KE11-8UF2   INCONNU              à identifier
priorité 1  10.10.1.11  6ED1052-1MD08-0BA1   LOGO! 8              matériel à remplacer
priorité 1  10.10.1.13  6ES7288-1SR20-0AA0   S7-200 SMART         failles sans correctif
priorité 2  10.10.1.14  6ES7315-2EH14-0AB0   S7-300               en retrait
priorité 2  10.10.1.15  6ES7155-6AU30-0CN0   IM 155-6             voir SSA-674753
priorité 3  10.10.1.10  6ES7512-1DM03-0AB0   S7-1500 ou ET 200SP  version à vérifier
priorité 3  10.10.1.12  6ED1052-1MD08-0BA2   LOGO! 8.4            actuel, à isoler
priorité 3  10.10.1.16  6ES7214-1AG40-0XB0   S7-1200              version à vérifier
```

Données **fictives**.

**Questions**
1. Quel équipement n'a pas été reconnu, et que faire ?
2. Pourquoi deux LOGO! n'ont-ils pas la même priorité ?

*Réponses :* 1. Un variateur : l'inscrire à l'inventaire et compléter la table. 2. Le suffixe 0BA1 est un ancien matériel, touché par une faille notée 9,8 sans correctif.

## Fiches liées
- [[S7comm_securite]]
- [[PROFINET_securite]]
- [[Durcir_un_automate]]
- [[Stations_d_ingenierie]]
- [[Fin_de_support_et_obsolescence]]

## Sources
- [S1] *SSB-898115 - Remarks Regarding SSA-568427*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssb-898115.html
- [S2] *The Race to Native Code Execution in PLCs: clés cryptographiques des S7-1200 et S7-1500*, Claroty Team82, version page consultée, 2026-12-26 — https://claroty.com/team82/research/the-race-to-native-code-execution-in-plcs-using-rce-to-uncover-siemens-simatic-s7-1200-1500-hardcoded-cryptographic-keys
- [S3] *SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssa-568427.html
- [S4] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S5] *SSA-731239 - Vulnérabilités des S7-300 et S7-400*, Siemens ProductCERT, version V1.6, 2020-03-10 — https://cert-portal.siemens.com/productcert/html/ssa-731239.html
- [S6] *SSA-381684 - Mot de passe insuffisamment protégé, S7-300 et S7-400*, Siemens ProductCERT, version mise à jour du 2020-12-08, 2020-12-08 — https://cert-portal.siemens.com/productcert/html/ssa-381684.html
- [S7] *SSA-431678 - Déni de service du serveur web, SIMATIC S7*, Siemens ProductCERT, version mise à jour du 2023-01-10, 2023-01-10 — https://cert-portal.siemens.com/productcert/html/ssa-431678.html
- [S8] *SSA-434534 - Memory Protection Bypass, S7-1200 et S7-1500*, Siemens ProductCERT, version page consultée, 2026-12-26 — https://cert-portal.siemens.com/productcert/html/ssa-434534.html
- [S9] *SSA-482757 - Missing Immutable Root of Trust in S7-1500 CPU*, Siemens ProductCERT, version V1.5, 2026-12-26 — https://cert-portal.siemens.com/productcert/html/ssa-482757.html
- [S10] *CVE-2023-46156*, siemens, version enregistrement CVE, 2023-12-12 — https://cveawg.mitre.org/api/cve/CVE-2023-46156
- [S11] *SSA-054046 - Divulgation d'information, serveur web des S7-1500*, Siemens ProductCERT, version V1.7, 2025-10-14 — https://cert-portal.siemens.com/productcert/html/ssa-054046.html
- [S12] *Industroyer (S0604)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0604/
- [S13] *Industroyer2 (S1072)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S1072/
- [S14] *Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S15] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S16] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S17] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S18] *SIMATIC S7-400*, Siemens, version page modifiée le 2026-10-12, 2026-10-12 — https://www.siemens.com/en-us/products/simatic/s7-400/
- [S19] *SIMATIC S7-1200 G2, Migration overview*, Siemens, version 2026, 2026-01-01 — https://assets.new.siemens.com/siemens/assets/api/uuid:fc51c945-bda9-4356-b707-76960b699de6/SIMATIC-S7-1200-G2-Migration-overview.pdf
- [S20] *SSA-871035 - Session-Memory Deserialization Vulnerability in Siemens Engineering Platforms Before V19*, Siemens ProductCERT, version V1.1, 2025-01-14 — https://cert-portal.siemens.com/productcert/html/ssa-871035.html
- [S21] *SSA-392859 - Local Arbitrary Code Execution Vulnerability in Siemens Engineering Platforms before V20*, Siemens ProductCERT, version V1.3, 2026-10-13 — https://cert-portal.siemens.com/productcert/html/ssa-392859.html
- [S22] *SSA-629254 - Remote Code Execution Vulnerability in SIMATIC SCADA and PCS 7 systems*, Siemens ProductCERT, version V1.3, 2025-01-14 — https://cert-portal.siemens.com/productcert/html/ssa-629254.html
- [S23] *Simatic*, Wikipédia (en anglais), version page consultée, 2026-12-27 — https://en.wikipedia.org/wiki/Simatic
- [S24] *LOGO! goes Cloud*, Siemens, communiqué, version page consultée, 2020-03-04 — https://press.siemens.com/global/en/pressrelease/logo-goes-cloud
- [S25] *Siemens adds safety functions to automation controllers*, Automation.com, version page consultée, 2014-10-10 — https://automation.com/en-us/products/product07/siemens-adds-safety-functions-to-automation-contro
- [S26] *Automation controller for distributed and PC-based applications*, Siemens, communiqué, version page consultée, 2018-02-01 — https://press.siemens.com/global/en/pressrelease/automation-controller-distributed-and-pc-based-applications
- [S27] *SIMATIC Drive Controller, communiqué PR201911195698EN*, Siemens, version page consultée, 2019-11-19 — https://assets.new.siemens.com/siemens/assets/api/uuid:a4109568-e9eb-4815-9aba-0ad06ff4b625/PR201911195698EN.pdf
- [S28] *PRC State-Sponsored Actors Compromise and Maintain Persistent Access to U.S. Critical Infrastructure (AA24-038A)*, CISA, NSA, FBI et autres, version page consultée, 2024-02-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-038a
- [S29] *Volt Typhoon (G1017)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/groups/G1017/
- [S30] *Sandworm Team (G0034)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/groups/G0034/
- [S31] *西门子在华推出新款Simatic PLC (Siemens lance en Chine le S7-200 SMART)*, Siemens Chine (gkong.com), version communiqué, Nankin, 2012-07-30 — http://www.gkong.com/Company/SiemensIndustry/NewsDetail.ashx?id=67974
- [S32] *Siemens SIMATIC S7-200 SMART G2*, Siemens Ltd., China (TCT Asia), version fiche d'exposant 2026, 2026-12-27 — https://online.tctasia.cn/en/showroom-2026/products/c0ebfha
