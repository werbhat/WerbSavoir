---
id: SAV-12-001
titre: Comparatif des protocoles industriels (OT)
domaine: 12_Protocoles_OT
sous_domaine: Vue_d_ensemble
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)"
    organisme: NIST
    version: "Rev. 3"
    date: 2023-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
  - titre: "MODBUS/TCP Security Protocol Specification"
    organisme: Modbus Organization
    version: "v36"
    date: 2021-07-30
    url: https://www.modbus.org/file/secure/modbussecurityprotocol.pdf
  - titre: "SSB-898115 - Remarks Regarding SSA-568427"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssb-898115.html
  - titre: "PROFINET - The Easy Way to PROFINET"
    organisme: PROFIBUS & PROFINET International
    version: "brochure"
    date: 2024-11
    url: https://www.profibus.com/fileadmin/user_upload/PROFINET_Technology_The_Easy_Way_engl_Nov2024.pdf
  - titre: "CIP Security"
    organisme: ODVA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.odva.org/technology-standards/distinct-cip-services/cip-security/
  - titre: "OPC UA Part 2 - Security Model"
    organisme: OPC Foundation
    version: "1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/Core/Part2/v105/docs/4
  - titre: "MQTT Version 5.0"
    organisme: OASIS
    version: "5.0"
    date: 2019-03-07
    url: https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html
  - titre: "IEC 62351-9:2023 (page de présentation)"
    organisme: IEC
    version: "2023"
    date: 2026-12-26
    url: https://webstore.iec.ch/en/publication/66864
  - titre: "BACnet Secure Connect - livre blanc"
    organisme: ASHRAE
    version: "v15"
    date: 2019-05-21
    url: https://www.ashrae.org/file%20library/technical%20resources/bookstore/bacnet-sc-whitepaper-v15_final_20190521.pdf
  - titre: "What makes KNX the secure solution for your smart building?"
    organisme: KNX Association
    version: "page consultée"
    date: 2026-12-26
    url: https://www.knx.org/knx-en/for-professionals/benefits/knx-secure/
  - titre: "FrostyGoop Incident (C0041)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0041/
  - titre: "Industroyer (S0604)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0604/
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
  - titre: "APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
  - titre: "Exploitation of Unitronics PLCs (AA23-335A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Comparatif des protocoles industriels (OT)

## L'essentiel en 3 lignes
- Un protocole **OT** transporte des mesures et des ordres vers des machines : une trame acceptée peut ouvrir une vanne ou arrêter un moteur.
- Beaucoup ont été conçus **sans authentification ni chiffrement** : l'ANSSI cite Modbus, S7comm, BACnet et EtherNet/IP [S1].
- Deux réponses : la **version sécurisée** du protocole quand le matériel la prend en charge, sinon **cloisonnement, filtrage applicatif et VPN** [S1].

## Fonctionnement
### Ce qui change par rapport à l'IT
| | IT | OT |
|---|---|---|
| Priorité habituelle (avis) | Confidentialité des données | **Sûreté des personnes, puis disponibilité** |
| Durée de vie du matériel (avis) | Quelques années | Souvent plus de dix ans |
| Effet d'une trame forgée | Donnée lue ou modifiée | **Action physique** |
| Analyse active (scan) | Courante | À proscrire en production sans essai préalable : un équipement ancien peut se bloquer (avis) |
| Correctifs | Réguliers | Lors d'un arrêt planifié |

### Où se placent les protocoles
```text
Niveau 4-5  Gestion, bureautique          HTTPS, SQL…
Niveau 3.5  DMZ industrielle              relais, passerelle, copie de l'historique
Niveau 3    Exploitation, historisation   OPC UA, MQTT
Niveau 2    Supervision (SCADA, IHM)      OPC UA, Modbus TCP, S7comm, IEC 104, DNP3
Niveau 1    Automates                     PROFINET, EtherNet/IP, Modbus, IEC 61850
Niveau 0    Capteurs et actionneurs       PROFIBUS, Modbus RTU, CANopen, EtherCAT
```
Ce découpage est une simplification du modèle de Purdue ; un même protocole peut servir à plusieurs niveaux. Le NIST recommande de séparer OT et réseau d'entreprise par une **DMZ**, sans trafic direct entre les deux [S3].

### Les trois familles de transport
| Famille | Exemples | Conséquence pour la sécurité |
|---|---|---|
| **Liaison série et bus de terrain** | Modbus RTU, PROFIBUS, CANopen | Invisible d'un pare-feu ; la protection est **physique** |
| **Ethernet sans IP** (couche 2) | PROFINET RT, GOOSE, EtherCAT | Ne traverse pas un routeur, mais atteint tout le VLAN ; un pare-feu IP ne le voit pas |
| **TCP ou UDP sur IP** | Modbus TCP, S7comm, OPC UA, IEC 104 | Filtrable par adresse et par port, routable **donc exposable par erreur** |

### Tableau comparatif
Ports contrôlés dans le registre IANA [S2] et, pour BACnet/SC, dans le guide de l'ANSSI [S1]. « Aucune » signifie : rien dans le protocole d'origine.

**Légende** : ✅ prévue · ⚠️ faible ou à compléter · ❌ aucune

| Protocole | Usage | Transport et port | Sécurité d'origine | Évolution sécurisée |
|---|---|---|---|---|
| **Modbus TCP** | Lire et écrire des registres | TCP 502 | ❌ Aucune | ✅ Modbus/TCP Security : TLS mutuel, **TCP 802** [S4] |
| **Modbus RTU** | Idem, sur liaison série | RS-485 | ❌ Aucune (le CRC ne protège que des erreurs) | ❌ Aucune : protéger le câble ou passer par une passerelle |
| **S7comm** | Automates Siemens | TCP 102 | ❌ Très faible | ✅ Communication PG/HMI sécurisée par TLS [S5] |
| **PROFINET** | Automate vers entrées-sorties | Ethernet, UDP et TCP 34962 à 34964 | ❌ Aucune | ✅ Classes de sécurité 1, 2 et 3 [S6] |
| **EtherNet/IP** (CIP) | Automate vers entrées-sorties | TCP et UDP 44818, UDP 2222 | ❌ Aucune | ✅ CIP Security : TLS et DTLS [S7], port 2221 |
| **EtherCAT** | Mouvement, temps réel | Ethernet, port 34980 enregistré | ❌ Aucune (avis) | ⚠️ Isolement physique (avis) |
| **OPC UA** | Échanges entre systèmes | TCP 4840 | ✅ **Signature et chiffrement prévus** [S8] | ⚠️ Refuser le mode `None` |
| **MQTT** | Messagerie légère, objets connectés | TCP 1883 | ⚠️ Mot de passe facultatif, en clair | ✅ MQTT sur TLS, **TCP 8883** [S9] |
| **IEC 60870-5-104** | Téléconduite électrique | TCP 2404 | ❌ Aucune | ✅ IEC 62351-3 et 62351-5 [S10] ; port 19998 enregistré |
| **DNP3** | Téléconduite (eau, énergie) | TCP et UDP 20000 | ❌ Aucune | ✅ IEC 62351-5 [S10] ; port 19999 enregistré |
| **IEC 61850** | Postes électriques | TCP 102 (MMS) ; Ethernet (GOOSE, SV) | ❌ Aucune | ✅ IEC 62351-4 et 62351-6 [S10] |
| **BACnet/IP** | Bâtiment | UDP 47808 | ❌ Aucune en pratique | ✅ BACnet/SC : WebSocket sur TLS 1.3 [S11] |
| **KNXnet/IP** | Bâtiment | UDP 3671 | ❌ Aucune | ✅ KNX IP Secure et KNX Data Secure [S12] |

**À retenir :** « il existe une version sécurisée » ne veut pas dire « mon équipement la prend en charge ». Vérifier la référence, la version du micrologiciel **et** la configuration.

### PROFINET : ce que couvre chaque classe
| Classe | Apport [S6] |
|---|---|
| 1 | Robustesse : DCP et SNMP mieux protégés, fichiers de description signés |
| 2 | Classe 1 **plus** intégrité et authenticité, avec des certificats X.509 |
| 3 | Classe 2 **plus** confidentialité des données |

### Faut-il chiffrer ?
L'ANSSI nuance la réponse, à l'inverse du réflexe IT [S1] :
- **Réseau non maîtrisé** ou accessible au public : chiffrement **nécessaire**.
- **Réseau maîtrisé** : intégrité et authenticité suffisent ; le chiffrement peut **gêner la détection**, car la sonde ne lit plus les commandes.

### Choisir un protocole pour un nouveau projet
1. **Le besoin est-il temps réel ?** Si oui, le choix est dicté par l'automate (PROFINET, EtherNet/IP, EtherCAT) : prévoir un réseau de cellule dédié.
2. **Échange entre systèmes différents ?** Privilégier une technologie sécurisée et interopérable ; l'ANSSI donne **OPC UA** en exemple (R155) [S1].
3. **Protocole imposé et non sécurisé ?** Le confiner à une zone et placer une passerelle à la frontière.
4. **Écrire l'exigence dans le cahier des charges** : version sécurisée, gestion des certificats, durée de prise en charge.

### Reconnaître un protocole dans une capture
| Indice | Protocole probable | Filtre Wireshark |
|---|---|---|
| TCP 502 | Modbus TCP | `modbus` |
| TCP 102, charge débutant par `03 00` | Transport ISO : **S7comm ou IEC 61850 MMS** | `s7comm`, `mms` |
| TCP 4840 | OPC UA | `opcua` |
| TCP 2404 | IEC 60870-5-104 | `iec60870_104` |
| UDP 47808 | BACnet/IP | `bacapp` |
| Trames Ethernet sans IP | PROFINET, GOOSE, EtherCAT | `pn_rt`, `goose`, `ecat` |

Le **port 102 est ambigu** : Siemens et les postes électriques l'utilisent tous les deux. Une règle « autoriser 102 » n'indique pas ce qui passe réellement.

## Risques et attaques
| Attaque | Protocoles touchés | Cas documenté |
|---|---|---|
| Écriture d'une consigne par un tiers | Tous ceux sans authentification | **FrostyGoop** : chauffage urbain coupé en Ukraine, janvier 2024, par des commandes Modbus **légitimes** [S13] |
| Commande de disjoncteurs | IEC 104, IEC 61850, OPC | **Industroyer** : réseau électrique ukrainien, décembre 2016 [S14] |
| Modification du programme de l'automate | S7comm et équivalents | **Stuxnet** [S15] |
| Outil multi-protocoles | Modbus, OPC UA, CODESYS | Alerte AA22-103A [S16] |
| Mot de passe par défaut sur un automate exposé à Internet | Protocoles constructeur | Automates Unitronics, port TCP 20256 [S17] |

**Le point commun :** aucun défaut logiciel n'est nécessaire quand le protocole obéit à quiconque le parle. Corriger les vulnérabilités ne suffit donc pas ; c'est **l'accès au réseau** qui fait la sécurité.

**Erreurs fréquentes** (avis)
- Compter sur un protocole « peu connu » : les outils et les décodeurs sont publics.
- Prendre un **contrôle CRC** pour une protection. L'ANSSI le rappelle : utile à la sûreté de fonctionnement, il ne protège pas d'une attaque [S1].
- Ouvrir un port OT sur Internet « le temps d'une mise en service ».
- Activer la version sécurisée en **laissant l'ancienne ouverte**.
- Oublier les flux non IP : un pare-feu ne voit pas PROFINET RT ni GOOSE.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Inventorier les protocoles réellement présents, par capture passive | Essentiel | Avis | — |
| Segmenter en zones et filtrer entre elles, refus par défaut (R101, R102) | Essentiel | Recommandation | [S1] |
| Interdire tout accès direct entre Internet et le système industriel (R122, R123) | Essentiel | Recommandation | [S1] |
| Remplacer HTTP, Telnet, FTP, SNMP v1 et v2 par leurs équivalents sécurisés (R153) | Essentiel | Recommandation | [S1] |
| Protéger en intégrité et en authenticité les flux passant par un réseau non maîtrisé (R134) | Essentiel | Recommandation | [S1] |
| Séparer OT et réseau d'entreprise par une DMZ | Renforcé | Recommandation | [S3] |
| Pour un protocole non sécurisable : tunnel VPN **et** filtrage applicatif (R154) | Renforcé | Recommandation | [S1] |
| Filtrer par adresse MAC les flux non IP (R113) | Renforcé | Recommandation | [S1] |
| Privilégier des protocoles sécurisés et interopérables (R155) | Renforcé | Recommandation | [S1] |
| Flux unidirectionnels depuis les systèmes les plus critiques (R120, R121) | Élevé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

**Limites :** les normes IEC, KNX et BACnet complètes sont payantes et n'ont pas été lues ; leurs évolutions sécurisées sont décrites d'après les pages et livres blancs publics cités.

## Exercice pratique en lab isolé
> Lab isolé uniquement. Cet exercice est un travail **sur papier et sur capture** : il n'envoie rien à un automate.

**1. Reconnaître les ports sans rien émettre.** Sur une machine Linux de test, ce script crée un fichier de flux fictif et le classe :
```bash
cat > flux.csv <<'F'
192.168.10.21,192.168.20.10,tcp,502
192.168.10.21,192.168.20.11,tcp,102
192.168.10.30,192.168.20.12,tcp,4840
192.168.1.57,192.168.20.10,tcp,502
192.168.20.10,192.168.1.5,tcp,80
F
python3 - <<'P'
import csv
OT = {"502": "Modbus TCP", "102": "S7comm ou MMS", "4840": "OPC UA", "2404": "IEC 104", "44818": "EtherNet/IP", "47808": "BACnet"}
for src, dst, proto, port in csv.reader(open("flux.csv")):
    nom = OT.get(port, "IT ou inconnu")
    industriel = src.startswith(("192.168.10.", "192.168.20.")) and dst.startswith(("192.168.10.", "192.168.20."))
    print(f"{src:15} -> {dst:15} {port:>6} {nom:14}", "" if industriel else "<== sort de la zone industrielle")
P
```
**Résultat attendu :** les deux dernières lignes sont signalées. L'une est un poste bureautique qui parle Modbus à un automate, l'autre un automate qui ouvre une page web vers la bureautique.

**2. Remplir la fiche d'un protocole de votre site** (ou d'un site imaginaire) :

| Question | Réponse |
|---|---|
| Qui émet, qui reçoit, à quelle fréquence ? | |
| Lecture seule, ou écriture ? | |
| Que se passe-t-il **physiquement** si la valeur est fausse ? | |
| L'équipement prend-il en charge la version sécurisée ? | |
| Quelle mesure compensatoire sinon ? | |

**3. Questions**
1. Pourquoi une règle de pare-feu « autoriser TCP 102 vers le poste électrique » est-elle insuffisante ?
2. Un fournisseur affirme que son protocole est sûr « parce qu'il a un CRC ». Que répondre ?
3. Dans quel cas l'ANSSI admet-elle de ne pas chiffrer ?

## Fiches liées
- [[Modbus_fonctionnement]]
- [[Modbus_securite]]
- [[S7comm_fonctionnement]]
- [[S7comm_securite]]
- [[IEC_62443_industriel]]
- [[Segmentation_et_zones]]
- [[Certificats_en_environnement_industriel]]
- [[Ports_et_protocoles_courants]]
- [[Ports_des_systemes_industriels]]

## Sources
- [S1] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S2] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S3] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S4] *MODBUS/TCP Security Protocol Specification*, Modbus Organization, version v36, 2021-07-30 — https://www.modbus.org/file/secure/modbussecurityprotocol.pdf
- [S5] *SSB-898115 - Remarks Regarding SSA-568427*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssb-898115.html
- [S6] *PROFINET - The Easy Way to PROFINET*, PROFIBUS & PROFINET International, version brochure, 2024-11 — https://www.profibus.com/fileadmin/user_upload/PROFINET_Technology_The_Easy_Way_engl_Nov2024.pdf
- [S7] *CIP Security*, ODVA, version page consultée, 2026-12-26 — https://www.odva.org/technology-standards/distinct-cip-services/cip-security/
- [S8] *OPC UA Part 2 - Security Model*, OPC Foundation, version 1.05, 2026-12-26 — https://reference.opcfoundation.org/Core/Part2/v105/docs/4
- [S9] *MQTT Version 5.0*, OASIS, version 5.0, 2019-03-07 — https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html
- [S10] *IEC 62351-9:2023 (page de présentation)*, IEC, version 2023, 2026-12-26 — https://webstore.iec.ch/en/publication/66864
- [S11] *BACnet Secure Connect - livre blanc*, ASHRAE, version v15, 2019-05-21 — https://www.ashrae.org/file%20library/technical%20resources/bookstore/bacnet-sc-whitepaper-v15_final_20190521.pdf
- [S12] *What makes KNX the secure solution for your smart building?*, KNX Association, version page consultée, 2026-12-26 — https://www.knx.org/knx-en/for-professionals/benefits/knx-secure/
- [S13] *FrostyGoop Incident (C0041)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0041/
- [S14] *Industroyer (S0604)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0604/
- [S15] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S16] *APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
- [S17] *Exploitation of Unitronics PLCs (AA23-335A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
