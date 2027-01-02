---
id: SAV-12-026
titre: "Ports des systèmes industriels"
domaine: 12_Protocoles_OT
sous_domaine: Vue_d_ensemble
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-29
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Control Systems Ports (ICS-Security-Tools, protocols/PORTS.md)"
    organisme: GitHub, ITI
    version: "licence CC BY 4.0"
    date: 2021-05-30
    url: https://raw.githubusercontent.com/ITI/ICS-Security-Tools/master/protocols/PORTS.md
  - titre: "Control System Port List (copie Internet Archive)"
    organisme: Digital Bond
    version: "copie du 2011-12-03"
    date: 2011-12-03
    url: https://web.archive.org/web/20111203052654/http://www.digitalbond.com/tools/the-rack/control-system-port-list
  - titre: "OMRON-FINS"
    organisme: Wireshark Wiki
    version: "page consultée"
    date: 2026-12-29
    url: https://wiki.wireshark.org/OMRON-FINS
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Ports des systèmes industriels

## L'essentiel en 3 lignes
- Cette fiche sert à **reconnaître** un flux industriel dans un journal ou une capture : par protocole, par constructeur, puis par numéro de port.
- Un port est un **indice**, pas une preuve : 102 sert à trois protocoles, et beaucoup de numéros sont attribués à un autre usage au registre officiel.
- Les ports de constructeurs viennent d'une liste de **2011** : à confirmer dans la notice du produit avant d'écrire une règle de pare-feu.

## Fonctionnement
### D'où vient la liste
| Étape | Ce qui a été fait |
|---|---|
| Origine | Liste de Digital Bond, copie archivée de 2011 [S3] |
| Reprise | Dépôt ICS-Security-Tools, qui a ajouté FINS en 2021 [S2], licence CC BY 4.0 |
| Ici | **Toutes** les entrées sont reprises, traduites et comparées au registre IANA [S1] |

Corrections apportées :
- le tableau trié d'origine plaçait le serveur de découverte OPC UA sur TCP **3480**. Son premier tableau indique **4840**, comme le registre IANA [S1] : 4840 est retenu ;
- ICCP (102) et OPC UA XML (80 et 443) manquaient au tableau trié : ils y sont ajoutés ;
- le tri a été refait, et deux noms mal orthographiés corrigés (*Foxboro*, *Iconics*).

### Protocoles partagés par plusieurs constructeurs
| Protocole | Ports | Fiche | Contrôle |
|---|---|---|---|
| BACnet/IP | UDP 47808 | [[BACnet]] | Confirmé [S1] |
| DNP3 | TCP 20000, UDP 20000 | [[DNP3]] | Confirmé [S1] |
| EtherCAT | UDP 34980 | [[EtherCAT]] | Confirmé [S1] ; en usage courant, EtherCAT circule **sans** IP |
| EtherNet/IP | TCP 44818, UDP 2222, UDP 44818 | [[EtherNet_IP_et_CIP]] | Confirmé [S1] |
| FL-net | UDP 55000 à 55003 | — | À VÉRIFIER : plage non attribuée au registre [S1] |
| Foundation Fieldbus HSE | TCP 1089 à 1091, UDP 1089 à 1091 | — | Confirmé [S1] |
| ICCP | TCP 102 | — | IANA : `iso-tsap` [S1]. Port partagé avec S7comm et IEC 61850 |
| Modbus TCP | TCP 502 | [[Modbus_fonctionnement]] | Confirmé [S1] |
| OPC UA Binary | Selon le produit | [[OPC_UA_fonctionnement]] | Propre à chaque produit ; 4840 est l'usage courant |
| OPC UA Discovery Server | TCP 4840 | [[OPC_UA_fonctionnement]] | Confirmé [S1] ; 4843 est enregistré pour TLS |
| OPC UA XML | TCP 80, TCP 443 | [[OPC_UA_fonctionnement]] | Ports du web, rien de spécifique |
| PROFINET | TCP 34962 à 34964, UDP 34962 à 34964 | [[PROFINET_fonctionnement]] | Confirmé [S1] |
| ROC Plus | TCP et UDP 4000 | — | À VÉRIFIER : 4000 est attribué à un autre service au registre [S1] |

### Ports propres à un constructeur
Produits souvent anciens, aux protocoles rarement publiés. « À VÉRIFIER » : aucune documentation du constructeur n'a été ouverte pour confirmer.

| Constructeur | Produit ou protocole | Ports | Contrôle |
|---|---|---|---|
| ABB | Ranger 2003 | TCP 10307, TCP 10311, TCP 10364 à 10365, TCP 10407, TCP 10409 à 10410, TCP 10412, TCP 10414 à 10415, TCP 10428, TCP 10431 à 10432, TCP 10447, TCP 10449 à 10450, TCP 12316, TCP 12645, TCP 12647 à 12648, TCP 13722, TCP 13724, TCP 13782 à 13783, TCP 38589, TCP 38593, TCP 38600, TCP 38971, TCP 39129, TCP 39278 | À VÉRIFIER |
| Emerson / Fisher | ROC Plus | TCP et UDP 4000 | À VÉRIFIER |
| Foxboro/Invensys | Foxboro DCS FoxApi | TCP et UDP 55555 | À VÉRIFIER |
| Foxboro/Invensys | Foxboro DCS AIMAPI | TCP et UDP 45678 | À VÉRIFIER |
| Foxboro/Invensys | Foxboro DCS Informix | TCP et UDP 1541 | À VÉRIFIER |
| Iconics | Genesis32 GenBroker (TCP) | TCP 18000 | À VÉRIFIER |
| Johnson Controls | Metasys N1 | TCP et UDP 11001 | Confirmé : `metasys` au registre [S1] |
| Johnson Controls | Metasys BACNet | UDP 47808 | Confirmé : port de BACnet [S1] |
| OSIsoft | PI Server | TCP 5450 | À VÉRIFIER |
| Siemens | Spectrum Power TG | TCP 50001 à 50016, TCP 50018 à 50020, UDP 50020 à 50021, TCP 50025 à 50028, TCP 50110 à 50111 | À VÉRIFIER |
| SNC | GENe | TCP 38000 à 38001, TCP 38011 à 38012, TCP 38014 à 38015, TCP 38200, TCP 38210, TCP 38301, TCP 38400, TCP 38700, TCP 62900, TCP 62911, TCP 62924, TCP 62930, TCP 62938, TCP 62956 à 62957, TCP 62963, TCP 62981 à 62982, TCP 62985, TCP 62992, TCP 63012, TCP 63027 à 63036, TCP 63041, TCP 63075, TCP 63079, TCP 63082, TCP 63088, TCP 63094, TCP 65443 | À VÉRIFIER |
| Telvent | OASyS DNA | UDP 5050 à 5051, TCP 5052, TCP 5065, TCP 12135 à 12137, TCP 56001 à 56099 | À VÉRIFIER |
| Omron | FINS | TCP et UDP 9600 | Usage confirmé par le wiki de Wireshark, en UDP [S4]. Voir [[Autres_protocoles_constructeurs]] |

### Protocoles absents de cette liste
La liste d'origine est ancienne. Ports déjà traités dans d'autres fiches du recueil :

| Protocole | Ports | Fiche |
|---|---|---|
| S7comm | TCP 102 | [[S7comm_fonctionnement]] |
| IEC 61850 MMS | TCP 102 | [[IEC_61850_fonctionnement]] |
| Modbus/TCP Security | TCP 802 | [[Modbus_securite]] |
| MQTT, MQTT sur TLS | TCP 1883, 8883 | [[MQTT]] |
| EtherNet/IP sur TLS ou DTLS | TCP et UDP 2221 | [[EtherNet_IP_et_CIP]] |
| IEC 60870-5-104 | TCP 2404 | [[IEC_104_fonctionnement]] |
| KNXnet/IP | UDP 3671 | [[KNX]] |
| HART-IP | TCP et UDP 5094 | [[Autres_protocoles_constructeurs]] |
| CODESYS | UDP 1740 à 1743, TCP 11740 à 11743 et 1217 | [[Autres_protocoles_constructeurs]] |
| GE-SRTP | TCP 18245 | [[Autres_protocoles_constructeurs]] |
| Niagara Fox | TCP 1911 | [[Autres_protocoles_constructeurs]] |

PROFINET RT, GOOSE et EtherCAT circulent aussi directement sur Ethernet, **sans aucun port** : une recherche par port ne les voit pas.

### Tous les ports, par numéro
Colonne « Registre IANA » [S1] : **Oui** si le port est attribué à ce protocole ; « Autre usage » avec le nom du service enregistré ; « — » si rien n'est attribué.

**Légende** : ✅ enregistré pour cet usage · ⚠️ enregistré pour un autre usage

| Port | Protocole ou produit | Registre IANA |
|---|---|---|
| TCP 80 | OPC UA XML | ✅ Oui, pour le web en général |
| TCP 102 | ICCP | ✅ Oui : `iso-tsap`, le transport d'ICCP |
| TCP 443 | OPC UA XML | ✅ Oui, pour le web en général |
| TCP 502 | Modbus TCP | ✅ **Oui** |
| TCP et UDP 1089 | Foundation Fieldbus HSE | ✅ **Oui** |
| TCP et UDP 1090 | Foundation Fieldbus HSE | ✅ **Oui** |
| TCP et UDP 1091 | Foundation Fieldbus HSE | ✅ **Oui** |
| TCP et UDP 1541 | Foxboro/Invensys Foxboro DCS Informix | ⚠️ Autre usage : `rds2` |
| UDP 2222 | EtherNet/IP | ✅ **Oui** |
| TCP et UDP 4000 | Emerson/Fisher ROC Plus | ⚠️ Autre usage : `terabase` |
| TCP 4840 | OPC UA Discovery Server | ✅ **Oui** |
| UDP 5050 à 5051 | Telvent OASyS DNA | ⚠️ Autre usage : `ita-agent`, `mmcc` |
| TCP 5052 | Telvent OASyS DNA | ⚠️ Autre usage : `ita-manager` |
| TCP 5065 | Telvent OASyS DNA | ⚠️ Autre usage : `ca-2` |
| TCP 5450 | OSIsoft PI Server | ⚠️ Autre usage : `tiepie` |
| TCP et UDP 9600 | OMRON FINS | ⚠️ Autre usage : `micromuse-ncpw` |
| TCP 10307 | ABB Ranger 2003 | — |
| TCP 10311 | ABB Ranger 2003 | — |
| TCP 10364 à 10365 | ABB Ranger 2003 | — |
| TCP 10407 | ABB Ranger 2003 | — |
| TCP 10409 à 10410 | ABB Ranger 2003 | — |
| TCP 10412 | ABB Ranger 2003 | — |
| TCP 10414 à 10415 | ABB Ranger 2003 | — |
| TCP 10428 | ABB Ranger 2003 | — |
| TCP 10431 à 10432 | ABB Ranger 2003 | — |
| TCP 10447 | ABB Ranger 2003 | — |
| TCP 10449 à 10450 | ABB Ranger 2003 | — |
| TCP et UDP 11001 | Johnson Controls Metasys N1 | ✅ **Oui** |
| TCP 12135 à 12137 | Telvent OASyS DNA | — |
| TCP 12316 | ABB Ranger 2003 | — |
| TCP 12645 | ABB Ranger 2003 | — |
| TCP 12647 à 12648 | ABB Ranger 2003 | — |
| TCP 13722 | ABB Ranger 2003 | ⚠️ Autre usage : `bpjava-msvc` |
| TCP 13724 | ABB Ranger 2003 | ⚠️ Autre usage : `vnetd` |
| TCP 13782 à 13783 | ABB Ranger 2003 | ⚠️ Autre usage : `bpcd`, `vopied` |
| TCP 18000 | Iconics Genesis32 GenBroker (TCP) | ⚠️ Autre usage : `biimenu` |
| TCP et UDP 20000 | DNP3 | ✅ **Oui** |
| TCP et UDP 34962 | PROFINET | ✅ **Oui** |
| TCP et UDP 34963 | PROFINET | ✅ **Oui** |
| TCP et UDP 34964 | PROFINET | ✅ **Oui** |
| UDP 34980 | EtherCAT | ✅ **Oui** |
| TCP 38000 à 38001 | SNC GENe | ⚠️ Autre usage : `ivs-database`, `ivs-insertion` |
| TCP 38011 à 38012 | SNC GENe | — |
| TCP 38014 à 38015 | SNC GENe | — |
| TCP 38200 | SNC GENe | — |
| TCP 38210 | SNC GENe | — |
| TCP 38301 | SNC GENe | — |
| TCP 38400 | SNC GENe | — |
| TCP 38589 | ABB Ranger 2003 | — |
| TCP 38593 | ABB Ranger 2003 | — |
| TCP 38600 | ABB Ranger 2003 | — |
| TCP 38700 | SNC GENe | — |
| TCP 38971 | ABB Ranger 2003 | — |
| TCP 39129 | ABB Ranger 2003 | — |
| TCP 39278 | ABB Ranger 2003 | — |
| TCP et UDP 44818 | EtherNet/IP | ✅ **Oui** |
| TCP et UDP 45678 | Foxboro/Invensys Foxboro DCS AIMAPI | ⚠️ Autre usage : `eba` |
| UDP 47808 | BACnet/IP | ✅ **Oui** |
| TCP 50001 à 50016 | Siemens Spectrum Power TG | — |
| TCP 50018 à 50020 | Siemens Spectrum Power TG | — |
| UDP 50020 à 50021 | Siemens Spectrum Power TG | — |
| TCP 50025 à 50028 | Siemens Spectrum Power TG | — |
| TCP 50110 à 50111 | Siemens Spectrum Power TG | — |
| UDP 55000 à 55002 | FL-net réception | — |
| UDP 55003 | FL-net émission | — |
| TCP et UDP 55555 | Foxboro/Invensys Foxboro DCS FoxAPI | — |
| TCP 56001 à 56099 | Telvent OASyS DNA | — |
| TCP 62900 | SNC GENe | — |
| TCP 62911 | SNC GENe | — |
| TCP 62924 | SNC GENe | — |
| TCP 62930 | SNC GENe | — |
| TCP 62938 | SNC GENe | — |
| TCP 62956 à 62957 | SNC GENe | — |
| TCP 62963 | SNC GENe | — |
| TCP 62981 à 62982 | SNC GENe | — |
| TCP 62985 | SNC GENe | — |
| TCP 62992 | SNC GENe | — |
| TCP 63012 | SNC GENe | — |
| TCP 63027 à 63036 | SNC GENe | — |
| TCP 63041 | SNC GENe | — |
| TCP 63075 | SNC GENe | — |
| TCP 63079 | SNC GENe | — |
| TCP 63082 | SNC GENe | — |
| TCP 63088 | SNC GENe | — |
| TCP 63094 | SNC GENe | — |
| TCP 65443 | SNC GENe | — |

### Lire cette liste sans se tromper
| Piège | Explication |
|---|---|
| **Ports partagés** | 102 : ICCP, S7comm ou MMS. Seul le contenu tranche |
| **Ports éphémères** | Un client prend un port au hasard, en général à partir de 32768 sous Linux et de 49152 sous Windows. Les ports 38000, 50001, 56001 ou 62900 peuvent être de simples ports de **client** |
| **Attributions croisées** | 13722, 13724, 13782 et 13783 sont enregistrés pour des outils de **sauvegarde** : leur présence n'indique pas forcément un système ABB |
| **Port modifié** | Un administrateur peut déplacer un service |
| **TCP ou UDP** | UDP 2222 est EtherNet/IP ; TCP 2222 est souvent un SSH déplacé (avis) |

## Risques et attaques
| Situation | Conséquence |
|---|---|
| Port industriel joignable depuis la bureautique ou Internet | Beaucoup de ces protocoles obéissent **sans authentification** |
| Règle « autoriser 50001 à 50028 » copiée d'une liste | Ouverture large, sans savoir ce qui passe |
| Balayage de tous ces ports en production | Un équipement ancien peut se bloquer (avis) |
| Port industriel vu dans un journal, jamais expliqué | Équipement oublié ou liaison de maintenance non déclarée |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Filtrer entre zones, refus par défaut (R101, R102) | Essentiel | Recommandation | [S5] |
| Aucun accès direct entre Internet et le système industriel (R122, R123) | Essentiel | Recommandation | [S5] |
| Relever les ports réellement utilisés par écoute passive, avant d'écrire les règles | Essentiel | Avis | — |
| Confirmer chaque port dans la notice du constructeur | Essentiel | Avis | — |
| Règle limitée à une source, une destination et un port | Renforcé | Avis | — |
| Tunnel et filtrage applicatif pour un protocole non sécurisable (R154) | Renforcé | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Le script lit un fichier fictif : aucune trame n'est émise, aucun port n'est testé.

Objectif : classer des flux, sans confondre un port de service et un port de client.

**`flux.csv`**
```csv
src,port_src,dst,port_dst,proto
192.0.2.10,51544,192.0.2.50,502,tcp
192.0.2.50,102,192.0.2.10,49733,tcp
192.0.2.11,50001,198.51.100.8,443,tcp
192.0.2.12,56012,192.0.2.60,50001,tcp
192.0.2.13,47808,192.0.2.255,47808,udp
192.0.2.14,40122,192.0.2.70,2222,tcp
```

**`tri.py`**
```python
import csv, sys
OT = {}
def ajoute(protos, plages, nom):
    for p in protos.split("/"):
        for a, b in plages:
            for n in range(a, b + 1): OT[(p, n)] = nom
ajoute("tcp", [(102, 102)], "ICCP, S7comm ou IEC 61850 MMS"); ajoute("tcp", [(502, 502)], "Modbus TCP"); ajoute("tcp", [(4840, 4840)], "OPC UA")
ajoute("tcp/udp", [(9600, 9600)], "OMRON FINS"); ajoute("tcp/udp", [(20000, 20000)], "DNP3"); ajoute("tcp/udp", [(44818, 44818)], "EtherNet/IP")
ajoute("udp", [(2222, 2222)], "EtherNet/IP, données cycliques"); ajoute("udp", [(47808, 47808)], "BACnet/IP")
ajoute("tcp", [(50001, 50016), (50018, 50020), (50025, 50028)], "Siemens Spectrum Power TG"); ajoute("tcp", [(56001, 56099)], "Telvent OASyS DNA")
EPHEMERE = 32768                                                     # au-dessus : ports tirés au hasard par les clients (Linux) ; 49152 pour Windows
for l in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    p, src, dst = l["proto"], int(l["port_src"]), int(l["port_dst"])
    if (p, dst) in OT: avis = f"{OT[(p, dst)]}" + ("  (port élevé : à confirmer)" if dst >= EPHEMERE and dst not in (44818, 47808) else "")
    elif (p, src) in OT: avis = f"FAUX AMI : {src} est le port du client, pas {OT[(p, src)]}" if src >= EPHEMERE else f"réponse : {OT[(p, src)]}"
    else: avis = "hors liste"
    print(f"{l['src']:13} {src:>5} -> {l['dst']:13} {dst:>5}/{p}  {avis}")
```

```bash
python3 tri.py flux.csv
```
**Résultat obtenu lors de l'essai**
```text
192.0.2.10    51544 -> 192.0.2.50      502/tcp  Modbus TCP
192.0.2.50      102 -> 192.0.2.10    49733/tcp  réponse : ICCP, S7comm ou IEC 61850 MMS
192.0.2.11    50001 -> 198.51.100.8    443/tcp  FAUX AMI : 50001 est le port du client, pas Siemens Spectrum Power TG
192.0.2.12    56012 -> 192.0.2.60    50001/tcp  Siemens Spectrum Power TG  (port élevé : à confirmer)
192.0.2.13    47808 -> 192.0.2.255   47808/udp  BACnet/IP
192.0.2.14    40122 -> 192.0.2.70     2222/tcp  hors liste
```

**Questions**
1. Pourquoi la troisième ligne n'est-elle pas un flux Siemens ?
2. La quatrième peut-elle en être un ? Comment trancher ?
3. Pourquoi la dernière est-elle « hors liste », alors que 2222 y figure ?

*Réponses :* 1. 50001 est le port **source**, tiré au hasard par un navigateur ; le service est 443. 2. Oui, le port de destination correspond : vérifier ce qu'est la machine `192.0.2.60` dans l'inventaire, puis le contenu. 3. La liste donne 2222 en **UDP** ; ici, c'est du TCP.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[Autres_protocoles_constructeurs]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Wireshark_OT_profil_et_methode]]
- [[Ports_et_protocoles_courants]]
- [[Segmentation_et_zones]]

## Sources
- [S1] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-29 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S2] *Control Systems Ports (ICS-Security-Tools, protocols/PORTS.md)*, GitHub, ITI, version licence CC BY 4.0, 2021-05-30 — https://raw.githubusercontent.com/ITI/ICS-Security-Tools/master/protocols/PORTS.md
- [S3] *Control System Port List (copie Internet Archive)*, Digital Bond, version copie du 2011-12-03, 2011-12-03 — https://web.archive.org/web/20111203052654/http://www.digitalbond.com/tools/the-rack/control-system-port-list
- [S4] *OMRON-FINS*, Wireshark Wiki, version page consultée, 2026-12-29 — https://wiki.wireshark.org/OMRON-FINS
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
