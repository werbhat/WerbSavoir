---
id: SAV-14-032
titre: Siemens SIMATIC S7-200
domaine: 14_Actifs_industriels
sous_domaine: Automates/Siemens
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-27
sources:
  - titre: "S7-200 Programmable Controller System Manual (A5E00307987-04)"
    organisme: Siemens
    version: "08/2008"
    date: 2008-08-01
    url: https://cache.industry.siemens.com/dl/files/582/1109582/att_22063/v1/s7200_system_manual_en-US.pdf
  - titre: "SSA-589181 - Déni de service, S7-200 SMART"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2020-07-14
    url: https://cert-portal.siemens.com/productcert/html/ssa-589181.html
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
  - titre: "S7-1200 Transition Manual (A5E02486860-AB)"
    organisme: Siemens, copie AWC
    version: "2014"
    date: 2014-01-01
    url: https://www.awc-inc.com/wp-content/uploads/2020/06/39637591_S7-1200_Transition_Manual_enUS.pdf
  - titre: "W32.Stuxnet Dossier"
    organisme: Symantec
    version: "1.4"
    date: 2011-02-11
    url: https://docs.broadcom.com/doc/security-response-w32-stuxnet-dossier-11-en
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Siemens SIMATIC S7-200

## L'essentiel en 3 lignes
- Risque global **critique** : micro-automate **arrêté**, sans aucun mécanisme de sécurité réseau, encore présent sur de petites machines.
- Sans module Ethernet, il n'est joignable que par liaison série : ne pas lui en ajouter un.
- Stratégie : **pas de réseau, mot de passe de niveau 4, projet sauvegardé, migration vers S7-1200**.

## Fonctionnement
*Pas de photo du S7-200 classique dans la base ; celle de son successeur figure dans [[Siemens_S7_200_SMART]].*

### 1. Identification de l'équipement
| Champ | Valeur |
|---|---|
| **Constructeur** | Siemens AG |
| **Famille** | SIMATIC S7-200 |
| **Unités centrales** | CPU 221, 222, 224, 224XP, 226 |
| **Modules réseau** | **CP 243-1** (Ethernet), **CP 243-1 IT** (Ethernet, web, courriel, FTP), CP 243-2 (AS-Interface) [S1] |
| **Logiciel** | STEP 7-Micro/WIN |
| **Statut** | **Arrêté** : retrait déclaré au **1er octobre 2013**, produits neufs jusqu'au 1er octobre 2014, puis pièces de rechange [S12] |
| **Remplacement** | S7-1200 |
| **Emplois** | Petites machines, automatismes simples, bâtiment, pompage |

S7-200 et S7-200 **SMART** n'ont ni le même logiciel, ni les mêmes ports, ni les mêmes failles : voir [[Siemens_S7_200_SMART]].

### 2. Caractéristiques techniques
| Unité centrale | Programme [S1] | Données [S1] |
|---|---|---|
| CPU 221 | 4 Ko | 2 Ko |
| CPU 222 | 4 Ko | 2 Ko |
| CPU 224 | 8 Ko (12 Ko sans modification en marche) | 8 Ko |
| CPU 224XP | 12 Ko (16 Ko sans modification en marche) | 10 Ko |
| CPU 226 | 16 Ko (24 Ko sans modification en marche) | 10 Ko |

| Élément commun | Valeur |
|---|---|
| **Processeur** | Microcontrôleur propriétaire : « À VÉRIFIER » |
| **Système** | Temps réel propriétaire |
| **Module de sécurité matériel** | Non |
| **Commutateur** | **RUN, TERM, STOP**, sous le volet [S1] |

**TERM** laisse le logiciel changer le mode à distance ; **RUN** et **STOP** le fixent au démarrage [S1]. En service : **RUN**.

### 3. Interfaces réseau et ports
#### 3.1 Ports
Sans module CP, **aucun port réseau**. Avec un CP 243-1 :

**Légende** : ✅ réglable · ❌ non réglable · ⚠️ selon la version ou le réglage · 🔴 critique · 🟠 élevé

| Port | Protocole | Service | État | Modifiable | Criticité |
|---|---|---|---|---|---|
| 102 | TCP | S7 (ISO-TSAP) | ⚠️ **Ouvert** avec CP 243-1 | ❌ Non | 🔴 **Critique** |
| 502 | TCP | Modbus TCP : cité par des notes, **absent du manuel** : Modbus n'y existe qu'en série, par bibliothèque [S1] | — | — | 🟠 Élevée |
| 80, 21 | TCP | Web et FTP, avec **CP 243-1 IT** seulement | ⚠️ Selon réglage | ✅ Oui | 🟠 Élevée |

#### 3.2 Commandes de reconnaissance
Sur son propre parc, avec autorisation, hors production :
```bash
nmap -sT -p 21,80,102 <IP_CP243>
nmap --script s7-info -p 102 <IP_CP243>
```

### 4. Protocoles de communication

**Légende** : ⚠️ faible, partiel, selon le réglage, ou identifiants envoyés en clair · ❌ absent

| Protocole | Usage | Chiffrement | Authentification | Intégrité | Remarques |
|---|---|---|---|---|---|
| **PPI** | Programmation, RS-485 | ❌ Non | ⚠️ Mot de passe facultatif | ❌ Non | *Point-to-Point Interface* ; câble multimaître |
| **S7** | Par CP 243-1 | ❌ Non | ❌ Non | ❌ Non | [[S7comm_securite]] |
| **Modbus RTU** | RS-485, par bibliothèque | ❌ Non | ❌ Non | ❌ Non | — |
| **MPI, PROFIBUS** | Esclave, par module EM 277 [S1] | ❌ Non | ❌ Non | ❌ Non | [[PROFIBUS]] |
| **HTTP, FTP, courriel** | CP 243-1 IT | ❌ Non | ⚠️ Faible | ❌ Non | — |
| **Freeport** | Protocole libre du programme | ⚠️ Selon le programme | ⚠️ Selon le programme | ⚠️ Selon le programme | À recenser |

### 5. Services exposés
#### 5.1 Interface web
Aucune sur l'automate. Le **CP 243-1 IT** ajoute web, FTP et courriel : à retirer si personne ne s'en sert.

#### 5.2 Accès par le logiciel : quatre niveaux

**Légende** : 🔓 libre · 🔑 mot de passe demandé · ⛔ impossible

| Fonction [S1] | Niveau 1 (**d'origine**) | Niveau 2 | Niveau 3 | Niveau 4 |
|---|---|---|---|---|
| Lire et écrire les données | 🔓 Oui | 🔓 Oui | 🔓 Oui | 🔓 Oui |
| Démarrer, arrêter | 🔓 Oui | 🔓 Oui | 🔓 Oui | 🔓 Oui |
| **Lire** le programme | 🔓 Oui | 🔓 Oui | 🔑 Mot de passe | ⛔ **Jamais** |
| **Écrire** le programme | 🔓 Oui | 🔑 Mot de passe | 🔑 Mot de passe | 🔑 Mot de passe ; jamais le bloc système |
| Modifier en marche | 🔓 Oui | 🔑 Mot de passe | 🔑 Mot de passe | ⛔ Jamais |

À retenir :
- Même au niveau 4, **les données restent modifiables sans mot de passe** : consignes et commandes passent.
- Le mot de passe ne distingue **pas** majuscules et minuscules [S1].
- Mot de passe perdu : il faut **effacer** l'automate, donc avoir le projet.

### 6. Mécanismes de sécurité natifs

**Légende** : ✅ oui · ❌ non · ❔ non confirmé

| Mécanisme | Disponible | Notes |
|---|---|---|
| Mot de passe à 4 niveaux | ✅ Oui | Non actif d'origine ; ne protège pas les données |
| Chiffrement des échanges | ❌ Non | — |
| HTTPS | ❌ Non | — |
| Filtrage d'adresses IP | ❔ Aucun décrit [S1] | Pare-feu externe |
| Journalisation des accès | ❌ Non | Écoute du réseau |
| Commutateur physique | ✅ Oui | RUN, TERM, STOP |
| Micrologiciel authentifié | ❔ Ni contrôle, ni mise à jour du micrologiciel décrits [S1] | — |

## Risques et attaques
### 7. Vulnérabilités connues
Aucun avis de Siemens ProductCERT propre au S7-200 classique n'a été trouvé. Cela ne veut **pas** dire qu'il est sain : il est arrêté, et la prise de contrôle ne demande aucune faille.

| CVE | Ce qu'on lit parfois | Ce que dit la source |
|---|---|---|
| **CVE-2020-7584, CVE-2024-43647, CVE-2024-35292** | « Touchent le S7-200 » | Concernent le S7-200 **SMART** seulement [S2] [S3] [S4] |

#### 7.1 Faiblesses de conception
| | Description | Effet |
|---|---|---|
| V-01 | S7 sans authentification ni chiffrement | Données et programme accessibles |
| V-02 | Données modifiables à tous les niveaux | Sorties pilotées malgré le mot de passe |
| V-03 | Aucun blocage des essais de mot de passe décrit au manuel [S1] | Essais répétés possibles |
| V-04 | Aucun journal | Pas de trace après coup |
| V-05 | Gamme arrêtée | Exposition permanente |

### 8. Attaques et recherches connues
| Année | Fait | Lien |
|---|---|---|
| 2010 | Stuxnet [S5] | Visait des S7-**300** et S7-**400**  ; l'étude de Symantec ne cite **jamais** le S7-200 [S13] |
| **2026** | AA26-231A : menace active sur les automates Siemens S7 [S6] | Protocole S7 sur 102, sans protection forte |

#### 8.1 Techniques MITRE ATT&CK for ICS

**Légende** : ❌ applicable · ⚠️ sous condition, ou lié à une faille précise

| Technique [S7] | Identifiant | Applicable |
|---|---|---|
| *Program Download* : **écrire** le programme | T0843 | ❌ Oui, par CP 243-1 ou PPI |
| *Program Upload* : **lire** le programme | T0845 | ⚠️ Oui, sauf niveau 4 |
| *Unauthorized Message: Command Message* | T1692.001, ex-T0855 | ❌ Oui : données modifiables à tous les niveaux |
| *Unauthorized Message: Reporting Message* | T1692.002, ex-T0856 | ❌ Oui |
| *Loss of Availability* | T0826 | ❌ Oui |
| *Loss of Control* | T0827 | ❌ Oui |

### 9. Surface d'attaque
| Vecteur | Vraisemblance | Impact | Risque |
|---|---|---|---|
| Module CP 243-1 joignable | Élevée si présent | Critique | **Critique** |
| Modem ou convertisseur série vers Ethernet | Moyenne | Critique | Élevé |
| Accès direct au port PPI | Moyenne | Critique | Élevé |
| Matériel arrêté, panne sans pièce | Élevée | Élevé | Élevé |

*Cotation indicative, à refaire avec votre analyse de risques.*

## Protections et exigences
### 10. Liste de durcissement
- [ ] **Migrer** vers S7-1200 : aucune mesure ne remplace le changement
- [ ] **Retirer** les CP 243-1 inutiles ; à défaut, pare-feu devant
- [ ] **Bloquer 102 et 502** hors des postes autorisés
- [ ] **Mot de passe de niveau 4**, projet gardé hors ligne
- [ ] **Commutateur sur RUN**, armoire fermée
- [ ] **Recenser** modems et convertisseurs série
- [ ] **Isoler** dans un réseau industriel sans Internet ni bureautique
- [ ] **Surveiller** les connexions S7 et Modbus avec une sonde
- [ ] **Vérifier** qu'aucune adresse publique ne mène à l'automate

### Exigences et sources
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S8] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S8] |
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S8] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S8] |
| Comptes par défaut et services inutiles désactivés (R156) | Essentiel | Recommandation | [S8] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S8] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S9] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S9] |
| Matériel arrêté inscrit au plan de remplacement | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

### 11. Conformité
| Référentiel | Situation |
|---|---|
| IEC 62443 [S10] | Non atteinte ; mesures compensatoires (avis) |
| NIST SP 800-82 Rev. 3 [S11] | Référence : segmentation |
| ANSSI-PA-108 [S8] | Applicable : obsolescence, cloisonnement |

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
11:30:05;192.168.50.14;TCP;80
11:31:05;192.168.50.14;TCP;21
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
INTERDIT 192.168.50.14  -> 80/TCP 1 fois, première à 11:30:05
INTERDIT 192.168.50.14  -> 21/TCP 1 fois, première à 11:31:05
INUTILISÉ 10.10.1.30    -> 102/TCP (station d'ingénierie) : règle à retirer ?
4 session(s) hors matrice
```

Données **fictives**.

**Questions**
1. Le mot de passe de niveau 4 aurait-il arrêté 10.10.1.77 ?
2. Quel est l'équipement joint, puisqu'un S7-200 n'a pas d'Ethernet ?

*Réponses :* 1. Non pour les **données** : elles restent lisibles et modifiables. 2. Le module CP 243-1 : c'est lui qu'il faut inventorier et filtrer.

## Fiches liées
- [[Siemens_S7_200_SMART]]
- [[Siemens_S7_1200]]
- [[Siemens_Vue_d_ensemble]]
- [[S7comm_securite]]
- [[Fin_de_support_et_obsolescence]]
- [[Durcir_un_automate]]

## Sources
- [S1] *S7-200 Programmable Controller System Manual (A5E00307987-04)*, Siemens, version 08/2008, 2008-08-01 — https://cache.industry.siemens.com/dl/files/582/1109582/att_22063/v1/s7200_system_manual_en-US.pdf
- [S2] *SSA-589181 - Déni de service, S7-200 SMART*, Siemens ProductCERT, version V1.0, 2020-07-14 — https://cert-portal.siemens.com/productcert/html/ssa-589181.html
- [S3] *SSA-969738 - Déni de service, S7-200 SMART*, Siemens ProductCERT, version V1.0, 2024-09-10 — https://cert-portal.siemens.com/productcert/html/ssa-969738.html
- [S4] *SSA-481506 - Divulgation d'information, S7-200 SMART*, Siemens ProductCERT, version V1.0, 2024-06-11 — https://cert-portal.siemens.com/productcert/html/ssa-481506.html
- [S5] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S6] *Defending Against an Active Threat to Siemens S7 Series PLCs (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S7] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S8] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S9] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S10] *ISA/IEC 62443 Series of Standards*, ISA, version page consultée, 2026-12-26 — https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards
- [S11] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09-28 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S12] *S7-1200 Transition Manual (A5E02486860-AB)*, Siemens, copie AWC, version 2014, 2014-01-01 — https://www.awc-inc.com/wp-content/uploads/2020/06/39637591_S7-1200_Transition_Manual_enUS.pdf
- [S13] *W32.Stuxnet Dossier*, Symantec, version 1.4, 2011-02-11 — https://docs.broadcom.com/doc/security-response-w32-stuxnet-dossier-11-en
