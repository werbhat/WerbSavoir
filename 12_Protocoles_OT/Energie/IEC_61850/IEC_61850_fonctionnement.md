---
id: SAV-12-022
titre: IEC 61850 - fonctionnement
domaine: 12_Protocoles_OT
sous_domaine: Energie/IEC_61850
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "IEC 61850 - Série complète (page de présentation)"
    organisme: IEC
    version: "2026"
    date: 2026-12-26
    url: https://webstore.iec.ch/en/publication/6028
  - titre: "libIEC61850 - README"
    organisme: MZ Automation
    version: "1.6.3"
    date: 2026-12-26
    url: https://github.com/mz-automation/libiec61850/blob/v1.6/README.md
  - titre: "RFC 8052 - Group Domain of Interpretation (GDOI) Protocol Support for IEC 62351 Security Services"
    organisme: IETF
    version: "RFC 8052"
    date: 2017-06
    url: https://www.rfc-editor.org/rfc/rfc8052
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Display Filter Reference - GOOSE"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/g/goose.html
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# IEC 61850 : fonctionnement

## L'essentiel en 3 lignes
- IEC 61850 organise les **postes électriques numériques** : un modèle de données commun, et trois protocoles pour l'échanger.
- **MMS** pour la conduite, **GOOSE** pour les ordres très rapides entre protections, **Sampled Values** pour les mesures brutes.
- Tout est décrit dans un fichier **SCD** : c'est le plan du poste, à protéger comme un secret.

## Fonctionnement
### Les trois niveaux d'un poste
```text
Niveau poste     [Supervision locale] [Passerelle vers le centre, IEC 104]
                          │ MMS (TCP 102)
── bus de poste ──────────┼──────────────────────────────
Niveau travée    [Relais de protection] ◄─ GOOSE ─► [Relais]
                          │ Sampled Values, GOOSE
── bus de procédé ────────┼──────────────────────────────
Niveau procédé   [Unité de fusion : courant, tension] [Disjoncteur]
```
Un **IED** est un équipement intelligent : relais, contrôleur de travée, unité de fusion.

### Les trois protocoles
| | MMS | GOOSE | Sampled Values |
|---|---|---|---|
| Usage | Conduite, réglages, fichiers, rapports | **Déclenchement**, verrouillage | Mesures numérisées |
| Transport | TCP 102 [S4] | **Ethernet direct**, sans IP | Ethernet direct |
| EtherType | – | `0x88B8` | `0x88BA` |
| Destinataires | Un client | Groupe (multicast) | Groupe |
| Accusé | Oui | **Non** : répétition | Non |
| Partie de la norme [S2] | 8-1 | 8-1 | 9-2 |

Le port 102 est aussi celui de [[S7comm_fonctionnement|S7comm]] : distinguer par le contenu. GOOSE et SV existent aussi en version routable sur IP : *R-GOOSE* et *R-SV* [S2].

### Le modèle de données
```text
PROT1 LD0 / PTOC1 . Str . general
  │    │      │     │      └ attribut
  │    │      │     └ donnée : démarrage
  │    │      └ nœud logique : protection à maximum de courant, n° 1
  │    └ appareil logique
  └ IED
```
| Nœud logique | Fonction |
|---|---|
| `XCBR` | Disjoncteur |
| `CSWI` | Commande d'appareil |
| `CILO` | Verrouillage |
| `PTOC` | Surintensité |
| `PDIF` | Différentielle |
| `PTRC` | Déclenchement |
| `RBRF` | Défaillance de disjoncteur |
| `MMXU` | Mesures |
| `LLN0` | Réglages communs |

La **première lettre** donne la famille : `P` protection, `R` fonction liée, `C` commande, `M` mesure, `X` appareil de puissance.

### GOOSE : la répétition remplace l'accusé
```text
repos          repos           ÉVÉNEMENT
  │ 1 s          │ 1 s           │││  │    │       │            │
stNum 7        stNum 7        stNum 8 ─ même valeur, sqNum 0, 1, 2, 3…
sqNum 41       sqNum 42
```
| Champ | Sens |
|---|---|
| `gocbRef` | Nom de l'émetteur logique |
| **`stNum`** | Augmente à **chaque changement** de valeur |
| **`sqNum`** | Augmente à chaque répétition, revient à 0 au changement |
| `timeAllowedtoLive` | Sans nouvelle après ce délai : **liaison perdue** |
| `simulation` | Message d'essai |
| `confRev` | Version de configuration, doit correspondre |

### Les fichiers SCL
| Fichier | Contenu |
|---|---|
| **ICD** | Capacités d'un modèle d'IED |
| **SSD** | Schéma du poste |
| **SCD** | **Tout le poste** : IED, adresses, abonnements |
| **CID** | Configuration d'un IED précis |

Le langage est défini par la partie 6 de la norme [S1]. Règle d'exploitation : **un seul SCD de référence**, versionné, avec empreinte. Voir [[Guide_Git]].

### Réseau
| Point | Bonne pratique |
|---|---|
| VLAN et priorité | GOOSE et SV étiquetés, priorité haute |
| Filtrage du multicast | Chaque port ne reçoit que ses groupes |
| Redondance | PRP ou HSR selon l'architecture |
| Horloge | PTP pour les mesures échantillonnées |

### Filtres Wireshark
| Besoin | Filtre |
|---|---|
| GOOSE | `goose` |
| Changement d'état | `goose.sqNum == 0` |
| Message d'essai | `goose.simulation == 1` [S5] |
| Sampled Values | `sv` |
| MMS | `mms` |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Abonné en alarme « GOOSE perdu » | VLAN, filtrage multicast, `confRev` |
| `stNum` augmente sans cesse | Donnée instable dans l'ensemble : mesure, horodatage |
| Fonctionne en atelier, pas sur site | Commutateur qui retire l'étiquette VLAN |
| L'IED ignore les ordres d'essai | Mode essai non activé des deux côtés |

## Risques et attaques
| Point faible | Conséquence |
|---|---|
| GOOSE et SV sans authentification à l'origine | Un message fabriqué peut **déclencher** ou **bloquer** |
| Multicast | Tout le segment les reçoit |
| MMS sans mot de passe dans bien des cas | Lecture du modèle, commandes, fichiers |
| Fichier SCD diffusé par courriel | L'attaquant connaît tout le poste |

Voir [[IEC_61850_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Fichier SCD classé sensible, versionné, avec empreinte | Essentiel | Avis | — |
| Bus de poste et de procédé séparés du reste (R101, R102) | Essentiel | Recommandation | [S6] |
| Filtrage MAC et VLAN pour les flux sans IP (R113) | Renforcé | Recommandation | [S6] |
| Ports inutilisés désactivés (R182) | Essentiel | Recommandation | [S6] |
| Alarme de perte de GOOSE traitée comme un incident | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Le fichier est inventé et très réduit ; Python 3 suffit.

```bash
python3 --version
```

**`poste.scd`**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<SCL xmlns="http://www.iec.ch/61850/2003/SCL">
  <Header id="lab"/>
  <Communication><SubNetwork name="poste">
    <ConnectedAP iedName="PROT1" apName="A"><Address><P type="IP">192.168.61.11</P></Address>
      <GSE ldInst="LD0" cbName="gcb_dec"><Address><P type="MAC-Address">01-0C-CD-01-00-01</P><P type="APPID">0001</P><P type="VLAN-ID">00A</P><P type="VLAN-PRIORITY">4</P></Address></GSE></ConnectedAP>
    <ConnectedAP iedName="DISJ1" apName="A"><Address><P type="IP">192.168.61.12</P></Address></ConnectedAP>
    <ConnectedAP iedName="BUS1" apName="A"><Address><P type="IP">192.168.61.13</P></Address></ConnectedAP>
  </SubNetwork></Communication>
  <IED name="PROT1" manufacturer="Lab"><AccessPoint name="A"><Server><LDevice inst="LD0"><LN0 lnClass="LLN0" inst="">
      <DataSet name="ds_dec"><FCDA ldInst="LD0" lnClass="PTRC" lnInst="1" doName="Tr" daName="general" fc="ST"/></DataSet>
      <GSEControl name="gcb_dec" datSet="ds_dec" appID="DEC1" confRev="1"><IEDName>DISJ1</IEDName><IEDName>BUS1</IEDName></GSEControl>
    </LN0><LN lnClass="PTRC" inst="1"/><LN lnClass="PTOC" inst="1"/><LN lnClass="MMXU" inst="1"/></LDevice></Server></AccessPoint></IED>
  <IED name="DISJ1" manufacturer="Lab"><AccessPoint name="A"><Server><LDevice inst="LD0"><LN0 lnClass="LLN0" inst=""/><LN lnClass="XCBR" inst="1"/><LN lnClass="CSWI" inst="1"/></LDevice></Server></AccessPoint></IED>
  <IED name="BUS1" manufacturer="Lab"><AccessPoint name="A"><Server><LDevice inst="LD0"><LN0 lnClass="LLN0" inst=""/><LN lnClass="RBRF" inst="1"/></LDevice></Server></AccessPoint></IED>
</SCL>
```

**`lire_scd.py`**
```python
# Lit un fichier SCD : qui existe, quelles fonctions, qui envoie quel GOOSE à qui
import sys, xml.etree.ElementTree as ET
S = "{http://www.iec.ch/61850/2003/SCL}"
R = ET.parse(sys.argv[1]).getroot()
NOMS = dict(PTRC="déclenchement", PTOC="surintensité", MMXU="mesures", XCBR="disjoncteur", CSWI="commande", RBRF="défaillance disjoncteur")
ip = {a.get("iedName"): a.find(f"{S}Address/{S}P[@type='IP']").text for a in R.iter(S + "ConnectedAP")}
for i in R.iter(S + "IED"):
    print(i.get("name"), ip.get(i.get("name")), ":", ", ".join(f"{n.get('lnClass')} ({NOMS.get(n.get('lnClass'), '?')})" for n in i.iter(S + "LN")))
for a in R.iter(S + "ConnectedAP"):
    for g in a.iter(S + "GSE"):
        P = {p.get("type"): p.text for p in g.iter(S + "P")}
        c = R.find(f".//{S}IED[@name='{a.get('iedName')}']//{S}GSEControl[@name='{g.get('cbName')}']")
        d = [f"{f.get('lnClass')}{f.get('lnInst')}.{f.get('doName')}.{f.get('daName')}" for f in R.iter(S + "FCDA")]
        print(f"GOOSE {a.get('iedName')} -> {', '.join(x.text for x in c.iter(S + 'IEDName'))}")
        print(f"   MAC {P['MAC-Address']}  APPID 0x{P['APPID']}  VLAN {int(P['VLAN-ID'], 16)}  contenu {', '.join(d)}")
```

```bash
python3 lire_scd.py poste.scd
sha256sum poste.scd | cut -c1-16
```

Résultat obtenu :
```text
PROT1 192.168.61.11 : PTRC (déclenchement), PTOC (surintensité), MMXU (mesures)
DISJ1 192.168.61.12 : XCBR (disjoncteur), CSWI (commande)
BUS1 192.168.61.13 : RBRF (défaillance disjoncteur)
GOOSE PROT1 -> DISJ1, BUS1
   MAC 01-0C-CD-01-00-01  APPID 0x0001  VLAN 10  contenu PTRC1.Tr.general
782a1f629bb3a47c
```

**Questions**
1. Un seul fichier vous donne quoi, si vous préparez une attaque ?
2. Quelle liste utile à la **défense** en tirer ?
3. La valeur VLAN `00A` est écrite dans quelle base ?

*Réponses :* 1. Adresses, rôles, message de déclenchement et ses destinataires. 2. La liste blanche des émetteurs GOOSE, à donner à la sonde. 3. En hexadécimal : 10.

## Fiches liées
- [[IEC_61850_securite]]
- [[IEC_104_fonctionnement]]
- [[VLAN_et_trunk_802_1Q]]
- [[NTP_synchronisation_horaire]]
- [[Wireshark_IEC_61850]]

## Sources
- [S1] *IEC 61850 - Série complète (page de présentation)*, IEC, version 2026, 2026-12-26 — https://webstore.iec.ch/en/publication/6028
- [S2] *libIEC61850 - README*, MZ Automation, version 1.6.3, 2026-12-26 — https://github.com/mz-automation/libiec61850/blob/v1.6/README.md
- [S3] *RFC 8052 - Group Domain of Interpretation (GDOI) Protocol Support for IEC 62351 Security Services*, IETF, version RFC 8052, 2017-06 — https://www.rfc-editor.org/rfc/rfc8052
- [S4] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S5] *Display Filter Reference: GOOSE*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/g/goose.html
- [S6] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
