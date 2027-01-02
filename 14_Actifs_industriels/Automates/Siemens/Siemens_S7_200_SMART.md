---
id: SAV-14-033
titre: Siemens SIMATIC S7-200 SMART
domaine: 14_Actifs_industriels
sous_domaine: Automates/Siemens
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-27
sources:
  - titre: "SSA-969738 - Déni de service, S7-200 SMART"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2024-09-10
    url: https://cert-portal.siemens.com/productcert/html/ssa-969738.html
  - titre: "SSA-481506 - Divulgation d'information, S7-200 SMART"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2024-06-11
    url: https://cert-portal.siemens.com/productcert/html/ssa-481506.html
  - titre: "S7-200 SMART System Manual (A5E03822230-AI)"
    organisme: Siemens
    version: "V2.5, 01/2020"
    date: 2020-01-01
    url: https://cache.industry.siemens.com/dl/files/610/109745610/att_1010424/v1/s7-200_SMART_system_manual_en-US.pdf
  - titre: "CVE-2024-43647"
    organisme: siemens
    version: "enregistrement CVE"
    date: 2024-09-10
    url: https://cveawg.mitre.org/api/cve/CVE-2024-43647
  - titre: "SSA-589181 - Déni de service, S7-200 SMART"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2020-07-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-589181.html
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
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
  - titre: "W32.Stuxnet Dossier"
    organisme: Symantec
    version: "1.4"
    date: 2011-02-11
    url: https://docs.broadcom.com/doc/security-response-w32-stuxnet-dossier-11-en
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
# Siemens SIMATIC S7-200 SMART

## L'essentiel en 3 lignes
- Risque global **critique** : successeur du S7-200 surtout vendu en Asie ; deux failles touchent **toutes** les versions, **sans correctif prévu** [S1] [S2].
- Un seul paquet TCP malformé le coupe du réseau jusqu'à débranchement du câble [S1].
- Stratégie : **pare-feu devant, mot de passe de niveau 4, version V2.5.1 au moins, remplacement étudié**.

## Fonctionnement
![Automate Siemens S7-200 SMART](data:image/png;base64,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)

### 1. Identification de l'équipement
| Champ | Valeur |
|---|---|
| **Constructeur** | Siemens AG |
| **Famille** | SIMATIC S7-200 SMART |
| **Unités centrales extensibles** | SR20, SR30, SR40, SR60 (relais) ; ST20, ST30, ST40, ST60 (transistors) |
| **Unités centrales compactes** | CR20s, CR30s, CR40s, CR60s : **sans Ethernet** [S3] ; CR40, CR60 : anciens modèles |
| **Références** | 6ES7288-1CR40-0AA0, 6ES7288-1SR20-0AA0, 6ES7288-1SR20-0AA1… [S4] |
| **Logiciel** | STEP 7-Micro/WIN SMART |
| **Micrologiciel** | V2.5.1 au moins ; branches V2.8 et V3.0 citées ailleurs : dernière version « À VÉRIFIER » |
| **Statut** | Lancé en Chine le **30 juillet 2012** [S14]. Une deuxième génération, **G2**, est présentée en 2026 [S15]. Les autres pays de vente ne sont pas donnés par ces pages |
| **Remplacement** | S7-1200 hors d'Asie (avis) |
| **Emplois** | Machines compactes, textile, emballage |

S7-200 SMART et S7-200 **classique** n'ont ni le même logiciel, ni les mêmes ports, ni les mêmes failles : voir [[Siemens_S7_200]].

### 2. Caractéristiques techniques
| Unité centrale [S3] | Programme | Données | Extensions |
|---|---|---|---|
| CR20s, CR30s, CR40s, CR60s | 12 Ko | 8 Ko | Aucune |
| SR20, ST20 | 12 Ko | 8 Ko | 6 modules |
| SR30, ST30 | 18 Ko | 12 Ko | 6 modules |
| SR40, ST40 | 24 Ko | 16 Ko | 6 modules |
| SR60, ST60 | 30 Ko | 20 Ko | 6 modules |

| Élément | Valeur |
|---|---|
| Ethernet | **1 port 10/100** sur SR et ST ; **aucun** sur les compactes CR…s [S3] |
| RS-485 | 1 port, plus une carte additionnelle RS-485/RS-232 |
| PROFIBUS | Esclave, par module EM DP01 [S3] |
| Carte microSDHC | Oui, 4 à 32 Go, unités centrales standard : programme, mise à jour [S3] |
| Afficheur | Option : TD400C, en RS-485 |

| Élément commun | Valeur |
|---|---|
| **Processeur** | Microcontrôleur propriétaire : « À VÉRIFIER » |
| **Système** | Temps réel propriétaire |
| **Module de sécurité matériel** | Non |
| **Commutateur** | Aucun commutateur RUN/STOP décrit au manuel [S3] ; le mode se change par le logiciel |

### 3. Interfaces réseau et ports
#### 3.1 Ports

**Légende** : 🔓 ouvert · ✅ réglable · ❌ non réglable · ⚠️ selon la version ou le réglage · 🔴 critique · 🟠 élevé · 🟡 moyen

| Port | Protocole | Service | État | Modifiable | Criticité |
|---|---|---|---|---|---|
| 102 | TCP | S7 et ISO-on-TCP [S3] | 🔓 **Ouvert** | ❌ Non | 🔴 **Critique** |
| 502 | TCP | Modbus TCP, par **bibliothèque** ajoutée au programme [S3] | ⚠️ Si programmé | ✅ Oui | 🟠 Élevée |
| 80, 443 | TCP | Serveur web, HTTPS : ports **réservés** par l'automate [S3] | V2.5 : aucune page web décrite [S3]. Versions suivantes : « À VÉRIFIER » | — | 🟠 Élevée |
| 161 | UDP | SNMP : port réservé [S3] | V2.5 : aucun agent ni réglage décrit [S3] ; contrôler par un balayage | — | 🟡 Moyenne |
| 34962 à 34964 | UDP | PROFINET : ports réservés [S3] | ⚠️ Si utilisé | — | 🟡 Moyenne |
| 20547 | TCP | « Protocole Micro/WIN SMART » selon des notes : « À VÉRIFIER », absent du manuel | — | — | — |

#### 3.2 Commandes de reconnaissance
Sur son propre parc, avec autorisation, hors production :
```bash
nmap -sT -p 80,102,443,502 <IP_S7200SMART>
nmap --script s7-info -p 102 <IP_S7200SMART>
```
Attention : un seul paquet malformé suffit à couper l'appareil. **Aucun** scan agressif, et jamais en marche.

### 4. Protocoles de communication

**Légende** : ⚠️ faible, partiel, selon le réglage, ou identifiants envoyés en clair · ❌ absent · ❔ non confirmé

| Protocole | Usage | Chiffrement | Authentification | Intégrité | Remarques |
|---|---|---|---|---|---|
| **PPI** | RS-485, IHM | ❌ Non | ⚠️ Mot de passe facultatif | ❌ Non | — |
| **S7** | Programmation, IHM, automates | ❌ Non | ⚠️ Mot de passe facultatif | ❌ Non | [[S7comm_securite]] |
| **Modbus TCP** | Supervision | ❌ Non | ❌ Non | ❌ Non | [[Modbus_securite]] |
| **Modbus RTU** | RS-485, par bibliothèque | ❌ Non | ❌ Non | ❌ Non | — |
| **HTTP** | Pages web | ❌ Non | ❔ Aucune page décrite en V2.5 [S3] | ❌ Non | — |
| **PROFINET** | Entrées et sorties, versions récentes | ❌ Non | ❌ Non | ❌ Non | [[PROFINET_securite]] |
| **Freeport** | Protocole libre du programme | ⚠️ Selon le programme | ⚠️ Selon le programme | ⚠️ Selon le programme | À recenser |

### 5. Services exposés
#### 5.1 Interface web
| Paramètre | Valeur |
|---|---|
| **Présence** | Le manuel **V2.5** ne décrit **aucune page web** [S3] ; les pages « diagnostic, état » viennent de notes |
| **HTTPS** | V2.5 : le port 443 est réservé, aucun usage n'est décrit [S3] |
| **Authentification** | Sans objet en V2.5 |

#### 5.2 Accès par le logiciel : quatre niveaux

**Légende** : 🔓 libre · 🔑 mot de passe demandé · ⛔ impossible

| Fonction [S3] | Niveau 1 (**d'origine**) | Niveau 2, lecture | Niveau 3, minimal | Niveau 4 |
|---|---|---|---|---|
| Lire et écrire les données | 🔓 Oui | 🔓 Oui | 🔓 Oui | 🔓 Oui |
| Démarrer, arrêter | 🔓 Oui | 🔑 Mot de passe | 🔑 Mot de passe | 🔑 Mot de passe |
| **Lire** le programme | 🔓 Oui | 🔓 Oui | 🔑 Mot de passe | ⛔ **Jamais** |
| **Écrire** le programme | 🔓 Oui | 🔑 Mot de passe | 🔑 Mot de passe | 🔑 Mot de passe ; jamais le bloc système |

À retenir :
- Même au niveau 4, **les données restent modifiables sans mot de passe** : consignes et commandes passent.
- Le mot de passe distingue majuscules et minuscules [S3].
- Il reste valable **jusqu'à une minute** après la déconnexion [S3] : fermer le logiciel avant de débrancher.
- Mot de passe perdu : il faut **effacer** l'automate, donc avoir le projet.

### 6. Mécanismes de sécurité natifs

**Légende** : ✅ oui · ❌ non · ❔ non confirmé

| Mécanisme | Disponible | Notes |
|---|---|---|
| Mot de passe à 4 niveaux | ✅ Oui | Non actif d'origine ; ne protège pas les données |
| Mot de passe de projet et de blocs | ✅ Oui | Renforcé à partir de Micro/WIN SMART V2.3 [S3] |
| Chiffrement des échanges | ❌ Non | — |
| HTTPS | ❔ Aucun usage décrit en V2.5 [S3] | — |
| Filtrage d'adresses IP | ❔ Aucun décrit [S3] | Pare-feu externe |
| Journalisation des accès | ❌ Non | Écoute du réseau |
| Micrologiciel authentifié | Mise à jour par carte microSDHC ; aucune signature décrite [S3] | Protéger l'accès physique |

## Risques et attaques
### 7. Vulnérabilités connues
| CVE | CVSS | Type | Description | Versions | Correctif |
|---|---|---|---|---|---|
| **CVE-2024-43647** | 7,5 (v3) ; 8,7 (v4) | Déni de service | Paquet TCP mal structuré ; pour rétablir, **débrancher et rebrancher le câble** [S1] | **Toutes** | **Aucun prévu** |
| **CVE-2024-35292** | 8,2 (v3) ; 8,8 (v4) | Numéro IP prévisible | Aide à des attaques par rebond, jusqu'au déni de service [S2] | **Toutes** | **Aucun prévu** |
| **CVE-2020-7584** | 7,5 | Déni de service | Trop de nouvelles connexions : arrêt [S5] | De V2.2 à avant V2.5.1 | **V2.5.1** |

L'identifiant « CVE-2022-XXXXX (SSA-481506) », lu dans des notes, est en fait **CVE-2024-35292**.

#### 7.1 Faiblesses de conception
| | Description | Effet |
|---|---|---|
| V-01 | S7 sans authentification ni chiffrement | Données et programme accessibles |
| V-02 | Données modifiables à tous les niveaux | Sorties pilotées malgré le mot de passe |
| V-03 | Aucun blocage des essais de mot de passe décrit au manuel [S3] | Essais répétés possibles |
| V-04 | Aucun journal | Pas de trace après coup |
| V-05 | Identifiant IP prévisible | Rebond facilité |
| V-06 | Modbus TCP sans authentification | Commandes acceptées de tout poste |

### 8. Attaques et recherches connues
| Année | Fait | Lien |
|---|---|---|
| 2010 | Stuxnet [S6] | Visait des S7-**300** et S7-**400**  ; l'étude de Symantec ne cite **jamais** le S7-200 [S13] |
| 2020 | CVE-2020-7584 | **Direct** |
| 2024 | CVE-2024-35292 (juin), CVE-2024-43647 (septembre) | **Direct**, sans correctif |
| **2026** | AA26-231A : menace active sur les automates Siemens S7 [S7] | Protocole S7 sur 102, sans protection forte |

#### 8.1 Techniques MITRE ATT&CK for ICS

**Légende** : ❌ applicable · ⚠️ sous condition, ou lié à une faille précise

| Technique [S8] | Identifiant | Applicable |
|---|---|---|
| *Program Download* : **écrire** le programme | T0843 | ⚠️ Oui, selon le niveau |
| *Program Upload* : **lire** le programme | T0845 | ⚠️ Oui, sauf niveau 4 |
| *Unauthorized Message: Command Message* | T1692.001, ex-T0855 | ❌ Oui : données modifiables à tous les niveaux |
| *Unauthorized Message: Reporting Message* | T1692.002, ex-T0856 | ❌ Oui |
| *Denial of Service* | T0814 | ❌ **Un seul paquet** : CVE-2024-43647 |
| *Loss of Availability* | T0826 | ⚠️ Jusqu'à débranchement du câble |
| *Loss of Control* | T0827 | ❌ Oui |
| *Remote System Information Discovery* | T0888 | ❌ Oui : `s7-info` |

### 9. Surface d'attaque
| Vecteur | Vraisemblance | Impact | Risque |
|---|---|---|---|
| S7 : données et programme | Très élevée | Critique | **Critique** |
| Modbus TCP sans authentification | Élevée si programmé | Critique | **Critique** |
| CVE-2024-43647, sans correctif | Élevée | Élevé (procédé coupé de la supervision) | Élevé |
| Exposition sur Internet | Moyenne | Critique | Élevé |

*Cotation indicative, à refaire avec votre analyse de risques.*

## Protections et exigences
### 10. Liste de durcissement
- [ ] **Mettre à jour** en V2.5.1 au moins
- [ ] **Pare-feu devant l'automate** : seule réponse aux deux failles sans correctif
- [ ] **Bloquer 102 et 502** hors des postes autorisés
- [ ] **Mot de passe de niveau 4**, projet gardé hors ligne
- [ ] **Désactiver** « démarrer et arrêter sans mot de passe » dans le bloc système
- [ ] **Recenser** modems et convertisseurs série
- [ ] **Isoler** dans un réseau industriel sans Internet ni bureautique
- [ ] **Surveiller** les connexions S7 et Modbus avec une sonde
- [ ] **Vérifier** qu'aucune adresse publique ne mène à l'automate
- [ ] **Préparer** le remplacement pour les fonctions importantes

### Exigences et sources
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S9] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S9] |
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S9] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S9] |
| Comptes par défaut et services inutiles désactivés (R156) | Essentiel | Recommandation | [S9] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S9] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S10] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S10] |
| Appareil sans correctif placé derrière une protection réseau | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

### 11. Conformité
| Référentiel | Situation |
|---|---|
| IEC 62443 [S11] | Non atteinte ; mesures compensatoires (avis) |
| NIST SP 800-82 Rev. 3 [S12] | Référence : segmentation |
| ANSSI-PA-108 [S9] | Applicable : obsolescence, cloisonnement |

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

Le pare-feu étant la seule défense, vérifier qu'il est respecté :

**`flux.csv`**
```text
heure;source;proto;port
08:00:01;10.10.1.20;TCP;102
08:00:02;10.10.1.20;TCP;102
09:12:44;10.10.1.77;TCP;102
09:12:51;10.10.1.77;TCP;102
11:30:05;192.168.50.14;TCP;502
11:31:05;192.168.50.14;TCP;80
```

**`autorises.csv`**
```text
source;proto;port;usage
10.10.1.20;TCP;102;supervision
10.10.1.30;TCP;102;station d'ingénierie
```

**`flux_s7.py`**
```python
# flux_s7.py flux.csv autorises.csv : sessions interdites vers les ports de l'automate
import csv, sys
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
ok = {(a["source"], a["proto"], a["port"]): a["usage"] for a in lire(sys.argv[2])}
mal = {}
for f in lire(sys.argv[1]):
    k = (f["source"], f["proto"], f["port"])
    if k not in ok: mal.setdefault(k, []).append(f["heure"])
for (src, proto, port), h in sorted(mal.items(), key=lambda x: -len(x[1])):
    print(f"INTERDIT {src:14} -> {port}/{proto:3} {len(h)} fois, première à {h[0]}")
vus = {(f["source"], f["proto"], f["port"]) for f in lire(sys.argv[1])}
for k in sorted(ok.keys() - vus): print(f"INUTILISÉ {k[0]:13} -> {k[2]}/{k[1]} ({ok[k]}) : règle à retirer ?")
print(f"{sum(map(len, mal.values()))} session(s) hors matrice")
```

```bash
python3 flux_s7.py flux.csv autorises.csv
```

Résultat obtenu :
```text
INTERDIT 10.10.1.77     -> 102/TCP 2 fois, première à 09:12:44
INTERDIT 192.168.50.14  -> 502/TCP 1 fois, première à 11:30:05
INTERDIT 192.168.50.14  -> 80/TCP 1 fois, première à 11:31:05
INUTILISÉ 10.10.1.30    -> 102/TCP (station d'ingénierie) : règle à retirer ?
4 session(s) hors matrice
```

Données **fictives**.

**Questions**
1. Le mot de passe de niveau 4 aurait-il arrêté 10.10.1.77 ?
2. Pourquoi surveiller aussi les connexions **bloquées** ?

*Réponses :* 1. Non pour les **données** : elles restent lisibles et modifiables. 2. Elles montrent qui essaie, alors que l'automate n'a pas de journal.

## Fiches liées
- [[Siemens_S7_200]]
- [[Siemens_S7_1200]]
- [[Siemens_Vue_d_ensemble]]
- [[S7comm_securite]]
- [[Fin_de_support_et_obsolescence]]
- [[Durcir_un_automate]]

## Sources
- [S1] *SSA-969738 - Déni de service, S7-200 SMART*, Siemens ProductCERT, version V1.0, 2024-09-10 — https://cert-portal.siemens.com/productcert/html/ssa-969738.html
- [S2] *SSA-481506 - Divulgation d'information, S7-200 SMART*, Siemens ProductCERT, version V1.0, 2024-06-11 — https://cert-portal.siemens.com/productcert/html/ssa-481506.html
- [S3] *S7-200 SMART System Manual (A5E03822230-AI)*, Siemens, version V2.5, 01/2020, 2020-01-01 — https://cache.industry.siemens.com/dl/files/610/109745610/att_1010424/v1/s7-200_SMART_system_manual_en-US.pdf
- [S4] *CVE-2024-43647*, siemens, version enregistrement CVE, 2024-09-10 — https://cveawg.mitre.org/api/cve/CVE-2024-43647
- [S5] *SSA-589181 - Déni de service, S7-200 SMART*, Siemens ProductCERT, version V1.0, 2020-07-14 — https://cert-portal.siemens.com/productcert/html/ssa-589181.html
- [S6] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S7] *Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S8] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S9] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S10] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S11] *ISA/IEC 62443 Series of Standards*, ISA, version page consultée, 2026-12-26 — https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
- [S12] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09-28 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S13] *W32.Stuxnet Dossier*, Symantec, version 1.4, 2011-02-11 — https://docs.broadcom.com/doc/security-response-w32-stuxnet-dossier-11-en
- [S14] *西门子在华推出新款Simatic PLC (Siemens lance en Chine le S7-200 SMART)*, Siemens Chine (gkong.com), version communiqué, Nankin, 2012-07-30 — http://www.gkong.com/Company/SiemensIndustry/NewsDetail.ashx?id=67974
- [S15] *Siemens SIMATIC S7-200 SMART G2*, Siemens Ltd., China (TCT Asia), version fiche d'exposant 2026, 2026-12-27 — https://online.tctasia.cn/en/showroom-2026/products/c0ebfha
