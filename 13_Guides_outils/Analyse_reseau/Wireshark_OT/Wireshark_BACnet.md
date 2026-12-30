---
id: SAV-13-094
titre: "Wireshark - BACnet"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - BACnet Virtual Link Control"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/b/bvlc.html
  - titre: "Display Filter Reference - Building Automation and Control Network NPDU"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/b/bacnet.html
  - titre: "Display Filter Reference - Building Automation and Control Network APDU"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/b/bacapp.html
  - titre: "tshark(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "ICS-Security-Tools - pcaps"
    organisme: GitHub, ITI
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/ITI/ICS-Security-Tools
  - titre: "ICS-pcap - A collection of ICS/SCADA PCAPs"
    organisme: GitHub, automayt
    version: "2020-01-03"
    date: 2026-12-29
    url: https://github.com/automayt/ICS-pcap
  - titre: "Remote System Discovery (T0846)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0846/
  - titre: "Remote System Information Discovery (T0888)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0888/
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Modify Parameter (T0836)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0836/
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0814/
  - titre: "Device Restart/Shutdown (T0816)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0816/
  - titre: "Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)"
    organisme: NIST
    version: "Rev. 3, 2023-09"
    date: 2026-12-29
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wireshark : BACnet

## L'essentiel en 3 lignes
- Trois couches à distinguer : **`bvlc`** (transport sur IP), **`bacnet`** (routage entre réseaux), **`bacapp`** (le service demandé).
- Les ordres : `writeProperty` (**15**), `writePropertyMultiple` (**16**), mise au silence (**17**), redémarrage (**20**).
- Une adresse IP n'est **pas** un équipement : derrière un routeur ou un relais de diffusion, elle en cache plusieurs. Identifier par le **numéro d'instance**.

> Le protocole est décrit dans [[BACnet]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Les trois couches
| Couche | Champs utiles | Question |
|---|---|---|
| `bvlc` | `bvlc.function`, `bvlc.result`, `bvlc.fwd_ip` | Diffusion, relais, inscription à distance |
| `bacnet` [S2] | `bacnet.snet`, `bacnet.dnet`, `bacnet.mesgtyp` | De quel **réseau BACnet** vient le message ? |
| `bacapp` | `bacapp.type`, `bacapp.confirmed_service`, `bacapp.objectType` | Que demande-t-on, à quel objet ? |

Le port usuel est UDP **47808**. Un autre port se décode avec `-d udp.port==47809,bvlc`.

### Le transport : `bvlc.function`
| Valeur [S1] | Fonction | Vigilance |
|---|---|---|
| `0x00` | Résultat | Lire `bvlc.result` |
| **`0x01`** | **Écriture** de la table des relais | **Critique** : détourne les diffusions |
| `0x02` / `0x03` | Lecture de cette table / réponse | Reconnaissance |
| `0x04` | Message relayé | L'émetteur réel est dans `bvlc.fwd_ip` |
| **`0x05`** | **Inscription à distance** | Un poste extérieur rejoint le réseau |
| `0x06` / `0x07` | Lecture des inscrits / réponse | Reconnaissance |
| `0x08` | Suppression d'un inscrit | Coupe un poste |
| `0x0a` / `0x0b` | Message direct / diffusé | Normal |

| `bvlc.result` | Sens |
|---|---|
| `0x0000` | Accepté |
| `0x0020` | Lecture de la table **refusée** |
| `0x0030` | Inscription **refusée** |

### Les types de message
| `bacapp.type` | Nature |
|---|---|
| **0** | **Demande** attendant une réponse |
| 1 | Annonce sans réponse (`who-Is`, `i-Am`, heure) |
| 2 / 3 | Accusé simple / réponse avec données |
| 5 / 6 / 7 | **Erreur** / rejet / abandon |

**Point clé :** la réponse porte le **même** numéro de service que la demande. Sans `bacapp.type == 0`, chaque écriture est comptée deux fois, et une réponse passe pour un ordre.

### Les services à surveiller
Numéros affichés par Wireshark [S3] :

| Service | Nom | Vigilance |
|---|---|---|
| 12, 14 | Lecture, lecture multiple | Normal ; en rafale : inventaire |
| **15**, **16** | **Écriture**, écriture multiple | **Ordre** |
| **17** | `deviceCommunicationControl` | L'équipement se **tait** |
| **20** | `reinitializeDevice` | **Redémarrage** |
| 7 | `atomicWriteFile` | Écriture de fichier |
| 10, 11 | Création, suppression d'objet | Rare en exploitation |
| 6, 9 (type 1) | Mise à l'heure | Décale les programmes horaires |

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout BACnet | `bvlc \|\| bacnet` |
| **Écritures** † | `bacapp.type == 0 && bacapp.confirmed_service in {15,16}` |
| Écriture d'une **sortie** † | `bacapp.type == 0 && bacapp.confirmed_service == 15 && bacapp.objectType in {1,4,14}` |
| **Silence, redémarrage** † | `bacapp.type == 0 && bacapp.confirmed_service in {17,20}` |
| Fichiers, création, suppression ° | `bacapp.type == 0 && bacapp.confirmed_service in {7,10,11}` |
| Mise à l'heure † | `bacapp.type == 1 && bacapp.unconfirmed_service in {6,9}` |
| Découverte | `bacapp.type == 1 && bacapp.unconfirmed_service == 8` |
| Annonces des équipements | `bacapp.type == 1 && bacapp.unconfirmed_service == 0` |
| **Inscription à distance** | `bvlc.function == 0x05` |
| **Table des relais modifiée** † | `bvlc.function == 0x01` |
| Refus du relais | `bvlc.function == 0x00 && bvlc.result != 0` |
| Erreurs, rejets, abandons | `bacapp.type in {5,6,7}` |
| Écriture interdite † | `bacapp.error_code == 40` |
| Mauvais mot de passe ° | `bacapp.error_code == 26` |
| Un équipement | `bacapp.objectType == 8 && bacapp.instance_number == 884456` |
| Vient d'un autre réseau BACnet | `bacnet.snet` |
| BACnet hors du port usuel ° | `bvlc && !(udp.port == 47808)` |

*† : vérifié sur des trames fabriquées pour l'essai ; les captures publiques étudiées ne contiennent aucune écriture. ° : filtre accepté par TShark, aucune trame correspondante.*

Types d'objet utiles : 0 entrée analogique, **1 sortie analogique**, 2 valeur analogique, 3 entrée binaire, **4 sortie binaire**, 8 équipement, **14 sortie à états**.

### Lire une écriture
Détail affiché par TShark sur une écriture fabriquée :

| Champ | Valeur | Lecture |
|---|---|---|
| Objet | `analog-output, 1` | La sortie visée |
| Propriété | `present-value (85)` | La valeur actuelle |
| `bacapp.present_value.real` | 100 | La consigne |
| *Priority* | 8 | Le rang de priorité, de 1 (le plus fort) à 16 |

**La priorité mérite l'attention :** une écriture en priorité basse peut être acceptée sans effet, parce qu'un rang plus fort commande déjà. À l'inverse, une valeur laissée à un rang fort **bloque** la régulation bien après le départ de son auteur.

### Commandes prêtes à l'emploi
```bash
# quels services, de qui vers qui ?
tshark -n -r f.pcap -Y "bacapp.type==0" -T fields -e ip.src -e ip.dst -e bacapp.confirmed_service | sort | uniq -c | sort -rn

# inventaire des équipements annoncés : adresse IP, adresse d'origine, instance
tshark -n -r f.pcap -Y "bacapp.type==1 && bacapp.unconfirmed_service==0" -T fields -E occurrence=f -e ip.src -e bvlc.fwd_ip -e bacapp.instance_number | sort -u

# journal des écritures
tshark -n -r f.pcap -Y "bacapp.type==0 && bacapp.confirmed_service in {15,16}" -T fields -E occurrence=f -e frame.time -e ip.src -e ip.dst -e bacapp.objectType -e bacapp.instance_number -e bacapp.property_identifier

# réponses du relais à une inscription ou une lecture de table
tshark -n -r f.pcap -Y "bvlc.function==0" -T fields -e ip.src -e ip.dst -e bvlc.result
```

## Cas d'usage commentés
### 1. Un interrogatoire en une demi-seconde
`bacnet_test.pcap` [S5], 26 trames, un poste `10.1.1.167` et un équipement `10.1.1.165` :

| Instant | Demande | Lecture |
|---|---|---|
| 0 et 1 s | UDP **vide** sur 47808 | « Le port est-il ouvert ? » |
| 2,01 à 2,45 s | 9 lectures à l'équipement **4194303** | Numéro, fabricant (code et nom), micrologiciel, logiciel, nom, modèle, description, lieu |
| 2,51 s | Lecture de la table des relais | **Refusée**, `0x0020` |
| 20,9 et 21,9 s | UDP vide | Le même essai recommence |
| 22,92 s | Inscription à distance | **Refusée**, `0x0030` |

Trois signatures d'un **outil** : les trames vides, le rythme, et surtout **4194303**. C'est le plus grand numéro d'instance possible, utilisé comme joker : « qui que vous soyez, répondez ». Une supervision connaît le numéro de ses équipements et n'en a pas besoin. Filtre : `bacapp.instance_number == 4194303`.

À relever aussi : l'équipement a **refusé** de servir de relais, mais a livré toute son identité [S8].

### 2. Cinq équipements, trois adresses
`BACnet-BBMD-on-same-subnet.pcap` [S6] : le poste `192.168.0.134` s'inscrit auprès du relais `192.168.0.24`, pour 60 000 secondes, puis lance un `who-Is`. Le relais le rediffuse et lui renvoie les réponses.

| Équipement annoncé | Vu depuis |
|---|---|
| 123 | `192.168.0.105`, puis relayé |
| 18 et 884456 | `192.168.0.18`, puis relayés |
| 2401 et 86114 | `192.168.0.24` seulement |

Deux leçons :
- **une** adresse porte **plusieurs** équipements : un inventaire par adresse IP serait faux ;
- le poste étant sur le **même** sous-réseau que le relais, il reçoit chaque annonce **deux fois**. C'est un défaut de configuration, pas une attaque.

### 3. Une inscription qui franchit les réseaux
`BACnetARRAY-elements.pcap` [S6] : un poste en `10.0.218.174` s'inscrit auprès de `192.168.222.128`. Deux plages différentes : le poste est **ailleurs**, et reçoit pourtant toutes les diffusions du bâtiment. C'est exactement la fonction prévue, et exactement ce qu'un intrus recherche. Toute inscription doit correspondre à un poste connu.

L'unique erreur de la capture, `invalid-array-index (42)`, vient d'une lecture au-delà de la fin d'une liste : banal.

### 4. Le bruit du réseau série
`BACnetIP-MSTP-Mix.pcap` [S6] mêle BACnet/IP et MS/TP. Sur 2 411 trames, **2 264** sont du MS/TP, du bruit de fonctionnement : 1 557 passages de **jeton** (« à toi de parler ») et 707 recherches de voisin (*Poll For Master*). Le même `i-Am` y apparaît deux fois, une par support. Pour voir l'utile : `bacapp`.

Une boucle série saturée de recherches de voisin signale plutôt un réglage à revoir qu'un intrus (avis).

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Oublier `bacapp.type == 0` | Réponses prises pour des ordres | Toujours l'ajouter |
| Compter les adresses IP | Nombre d'équipements faux | Compter les instances |
| Prendre `ip.src` d'un message relayé pour l'émetteur | Mauvais coupable | `bvlc.fwd_ip` |
| Surveiller `writeProperty` seul | 16, 17 et 20 oubliés | Liste complète |
| Accuser un `who-Is` | C'est la vie normale du réseau | Regarder l'émetteur et la fréquence |
| Oublier que « accepté » ne veut pas dire « effectif » | Ordre sans effet, ou l'inverse | Lire la priorité |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| `who-Is` ou joker 4194303 d'un inconnu | Découverte [S7] |
| Lecture en rafale des propriétés d'identité | Recherche d'informations [S8] |
| 15, 16 vers une sortie | Commande non autorisée [S9] |
| 15, 16 vers une consigne ou un horaire | Modification de paramètres [S10] |
| 17, ou table des relais modifiée | Déni de service [S11] |
| 20 | Redémarrage [S12] |

**Ce que la capture ne dit pas :** à quoi correspond `analog-output, 1`. Lire l'`object-name`, souvent parlant, ou demander la liste des points au gestionnaire technique du bâtiment.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun port 47808 exposé hors du réseau du bâtiment | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S13] |
| Inscriptions à distance désactivées ou limitées à une liste | Renforcé | Avis | — |
| Alerte sur 15, 16, 17, 20 et sur `bvlc.function` 1, 5 et 8 | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S14] |
| Corrélation avec les journaux d'exploitation (R210) | Élevé | Recommandation | [S14] |
| Migration vers BACnet/SC | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** avec BACnet/SC, le contenu est chiffré par TLS et ces filtres ne montrent plus rien.

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : résumer **qui fait quoi**, et compter les équipements réels.

**Préparation** (Internet nécessaire, captures publiques [S5] [S6]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
curl -sLO https://github.com/ITI/ICS-Security-Tools/raw/master/pcaps/BACnet/bacnet_test.pcap
B=https://github.com/automayt/ICS-pcap/raw/master/BACNET
for f in BACnet-BBMD-on-same-subnet BACnetARRAY-elements; do curl -sLO "$B/$f/$f.pcap"; done
```

**`bacnet_bilan.py`**, qui s'appuie sur `tshark` [S4]
```python
import collections, subprocess, sys
CONF = {5: "abonnement (COV)", 6: "lecture de fichier", 7: "ÉCRITURE DE FICHIER", 10: "CRÉATION D'OBJET", 11: "SUPPRESSION D'OBJET", 12: "lecture", 14: "lecture multiple", 15: "ÉCRITURE", 16: "ÉCRITURE MULTIPLE",
        17: "MISE AU SILENCE", 20: "REDÉMARRAGE", 26: "lecture d'historique"}
LIBRE = {0: "I-Am", 1: "I-Have", 2: "changement de valeur", 6: "MISE À L'HEURE", 7: "Who-Has", 8: "Who-Is", 9: "MISE À L'HEURE UTC"}
BV = {1: "ÉCRITURE de la table BBMD", 2: "lecture de la table BBMD", 5: "inscription à distance", 6: "lecture des inscrits", 8: "SUPPRESSION d'un inscrit"}
c = ["frame.time_relative", "ip.src", "ip.dst", "bvlc.function", "bacapp.type", "bacapp.confirmed_service", "bacapp.unconfirmed_service", "bacapp.instance_number", "bacapp.property_identifier", "bacapp.error_code"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "bvlc", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    act, dev = {}, collections.defaultdict(set); print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        t, s, d, bv, ty, co, un, inst, prop, err = l.split("\t"); t, bv = float(t), int(bv, 0)
        nom = BV.get(bv) or (CONF.get(int(co), "service " + co) if ty == "0" and co else LIBRE.get(int(un), "service " + un) if ty == "1" and un else "réponse en ERREUR" if ty == "5" else None)
        if ty == "1" and un == "0" and inst: dev[inst].add(s)
        if nom:
            x = act.setdefault((s, d, nom), [0, t, t, set()]); x[0] += 1; x[2] = t
            if prop: x[3].add(prop)
    for (s, d, nom), (n, a1, a2, p) in act.items(): print(f"{a1:8.2f} à {a2:8.2f} s  {s:15} -> {d:15} {nom:26} x{n}" + (f"  ({len(p)} propriétés différentes)" if len(p) > 1 else ""))
    for i, src in dev.items(): print(f"   équipement {i} annoncé par {', '.join(sorted(src))}")
```

```bash
python3 bacnet_bilan.py bacnet_test.pcap BACnet-BBMD-on-same-subnet.pcap BACnetARRAY-elements.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== bacnet_test.pcap
    2.01 à     2.45 s  10.1.1.167      -> 10.1.1.165      lecture                    x9  (9 propriétés différentes)
    2.51 à     2.51 s  10.1.1.167      -> 10.1.1.165      lecture de la table BBMD   x1
   22.92 à    22.92 s  10.1.1.167      -> 10.1.1.165      inscription à distance     x1
== BACnet-BBMD-on-same-subnet.pcap
    0.00 à     0.00 s  192.168.0.134   -> 192.168.0.24    inscription à distance     x1
    0.00 à     0.00 s  192.168.0.134   -> 192.168.0.24    Who-Is                     x1
    0.01 à     0.01 s  192.168.0.24    -> 192.168.0.255   Who-Is                     x1
    0.01 à     0.01 s  192.168.0.105   -> 192.168.0.255   I-Am                       x1
    0.03 à     0.17 s  192.168.0.24    -> 192.168.0.134   I-Am                       x5
    0.03 à     0.17 s  192.168.0.18    -> 192.168.0.255   I-Am                       x2
    0.05 à     0.14 s  192.168.0.24    -> 192.168.0.255   I-Am                       x2
   équipement 123 annoncé par 192.168.0.105, 192.168.0.24
   équipement 18 annoncé par 192.168.0.18, 192.168.0.24
   équipement 2401 annoncé par 192.168.0.24
   équipement 86114 annoncé par 192.168.0.24
   équipement 884456 annoncé par 192.168.0.18, 192.168.0.24
== BACnetARRAY-elements.pcap
    0.00 à   126.98 s  10.0.218.174    -> 192.168.222.128 inscription à distance     x4
    0.00 à   126.98 s  10.0.218.174    -> 192.168.222.128 Who-Is                     x4
    0.00 à   126.98 s  192.168.222.128 -> 192.168.222.255 Who-Is                     x4
    0.00 à   126.98 s  192.168.222.128 -> 10.0.218.174    Who-Is                     x8
    0.00 à   126.98 s  192.168.222.128 -> 192.168.222.255 I-Am                       x4
    0.00 à   126.98 s  192.168.222.128 -> 10.0.218.174    I-Am                       x4
    0.00 à   126.98 s  10.0.218.174    -> 192.168.222.128 lecture                    x4
  126.98 à   126.98 s  192.168.222.128 -> 10.0.218.174    réponse en ERREUR          x1
   équipement 12345 annoncé par 192.168.222.128
```

**Questions**
1. Laquelle de ces trois captures montre une reconnaissance, et à quoi le voit-on ?
2. Combien d'équipements y a-t-il dans la deuxième, et combien d'adresses IP les annoncent ?
3. Le bilan de la troisième contient une erreur : faut-il s'en inquiéter ?

*Réponses :* 1. La première : neuf propriétés d'identité lues en moins d'une seconde, puis deux essais sur le relais. 2. Cinq équipements, annoncés par trois adresses. 3. Non : une seule erreur, sur une lecture.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[BACnet]]
- [[Wireshark_Modbus]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - BACnet Virtual Link Control*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/b/bvlc.html
- [S2] *Display Filter Reference - Building Automation and Control Network NPDU*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/b/bacnet.html
- [S3] *Display Filter Reference - Building Automation and Control Network APDU*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/b/bacapp.html
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-Security-Tools - pcaps*, GitHub, ITI, version page consultée, 2026-12-29 — https://github.com/ITI/ICS-Security-Tools
- [S6] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S7] *Remote System Discovery (T0846)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0846/
- [S8] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S9] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S10] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S11] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S12] *Device Restart/Shutdown (T0816)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0816/
- [S13] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S14] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
