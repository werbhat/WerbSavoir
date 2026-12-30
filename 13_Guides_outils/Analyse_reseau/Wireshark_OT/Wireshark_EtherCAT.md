---
id: SAV-13-096
titre: "Wireshark - EtherCAT"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - EtherCAT datagram(s)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/e/ecat.html
  - titre: "Display Filter Reference - EtherCAT Mailbox Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/e/ecat_mailbox.html
  - titre: "tshark(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "SampleCaptures"
    organisme: Wireshark Wiki
    version: "page consultée"
    date: 2026-12-29
    url: https://wiki.wireshark.org/SampleCaptures
  - titre: "ICS-pcap - A collection of ICS/SCADA PCAPs"
    organisme: GitHub, automayt
    version: "2020-01-03"
    date: 2026-12-29
    url: https://github.com/automayt/ICS-pcap
  - titre: "Change Operating Mode (T0858)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0858/
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0814/
  - titre: "Program Download (T0843)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0843/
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
# Wireshark : EtherCAT

## L'essentiel en 3 lignes
- Chaque trame est vue **deux fois** : à l'aller, puis au retour après avoir traversé tous les appareils. Seul le **retour** contient les réponses.
- Le **compteur de travail** (`ecat.cnt`) dit combien d'appareils ont traité la demande : c'est le premier outil de diagnostic.
- Les ordres à surveiller : l'écriture du registre **`0x0120`** (changement d'état) et les transferts de fichiers par la **boîte aux lettres**.

> Le protocole est décrit dans [[EtherCAT]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Une trame, plusieurs datagrammes
EtherCAT n'a ni adresse IP ni port : c'est de l'Ethernet de type `0x88a4`. Une trame transporte un ou plusieurs **datagrammes**, chacun avec sa commande, son adresse et son compteur.

| Champ [S1] | Contenu |
|---|---|
| `ecat.cmd` | Commande : lire, écrire, à qui |
| `ecat.adp` | Appareil visé (position ou adresse) |
| `ecat.ado` | Registre ou zone mémoire de l'appareil |
| `ecat.lad` | Adresse **logique**, à la place des deux précédents pour LRD, LWR et LRW |
| `ecat.cnt` | Compteur de travail |

**Piège n° 1 :** la colonne *Info* n'affiche que la **première** commande : `7 Cmds, SumLen 14, 'BWR'...`. Les six autres sont à lire dans le détail de la trame.

**Piège n° 2 :** ces champs ont plusieurs valeurs par trame. Le filtre `ecat.cmd == 5 && ecat.ado == 0x0120` accepte une trame où **un** datagramme est une écriture et où **un autre** vise `0x0120`. Pour être certain, il faut aligner les valeurs une à une : c'est ce que fait le script de l'exercice.

### Aller ou retour ?
Dans la capture étudiée [S5], une seule machine émet, et pourtant deux adresses MAC sources apparaissent :

| Adresse source | Trames | Sens |
|---|---|---|
| `00:14:4f:23:98:cf` | 493 | **Aller** : la demande du maître, compteurs à 0 |
| `02:14:4f:23:98:cf` | 493 | **Retour** : la même trame, remplie, 7 à 20 µs plus tard |

La différence tient à **un bit** du premier octet, celui des adresses « locales », modifié au passage dans la ligne. Ce n'est **pas** un second maître. Wireshark l'expose directement :
- `eth.src.lg == 0` : aller ;
- `eth.src.lg == 1` : retour.

### Les commandes
| `ecat.cmd` [S1] | Nom | Adressage |
|---|---|---|
| 1 / **2** / 3 | APRD / **APWR** / APRW | Par **position** dans la ligne |
| 4 / **5** / 6 | FPRD / **FPWR** / FPRW | Par **adresse** attribuée |
| 7 / **8** / 9 | BRD / **BWR** / BRW | À **tous** |
| 10 / **11** / **12** | LRD / **LWR** / **LRW** | **Logique** : les données de la machine |
| 13 / 14 | ARMW / FRMW | Lecture par l'un, écriture chez les autres (horloge) |

En gras, les commandes qui écrivent. `RD` lit, `WR` écrit, `RW` fait les deux.

### Les registres utiles
| `ecat.ado` | Contenu | Champ décodé |
|---|---|---|
| `0x0010` | Adresse attribuée à l'appareil | `ecat.reg.physaddr` |
| **`0x0120`** | **Ordre** de changement d'état | `ecat.reg.alctrl` |
| `0x0130` | État actuel | `ecat.reg.alstatus` |
| `0x0134` | Motif du refus | `ecat.reg.alstatuscode` |
| `0x0300` | Erreurs de réception par port | `ecat.reg.crc0` |
| `0x0502` | Accès à la mémoire de configuration (EEPROM) | — |

États : 1 INIT, 2 PRE-OP, 3 BOOT, 4 SAFE-OP, 8 OP. Le bit `0x10` en plus signale une **erreur** dans l'état lu, et un **acquittement** dans l'ordre envoyé.

### La boîte aux lettres
Les échanges non cycliques passent par `ecat_mailbox` :

| `ecat_mailbox.type` [S2] | Protocole | Vigilance |
|---|---|---|
| 1 | AoE | Messages Beckhoff ADS |
| **2** | **EoE** | Ethernet ordinaire **dans** EtherCAT : un tunnel |
| 3 | CoE | Paramètres (*SDO*) : normal au démarrage |
| **4** | **FoE** | **Fichier**, donc micrologiciel |
| 5 | SoE | Paramètres de variateur |
| 15 | VoE | Propre au constructeur |

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout EtherCAT | `ecat` |
| Demandes seulement | `ecat && eth.src.lg == 0` |
| Réponses seulement | `ecat && eth.src.lg == 1` |
| **Ordres de changement d'état** | `ecat.ado == 0x0120 && ecat.cmd in {2,5,8} && eth.src.lg == 0` |
| **Appareil en erreur** | `ecat.reg.alstatus.err == 1 && eth.src.lg == 1` |
| Motif d'un refus d'état ° | `ecat.reg.alstatuscode > 0 && eth.src.lg == 1` |
| **Données machine non traitées** ° | `ecat.cmd in {10,11,12} && ecat.cnt == 0 && eth.src.lg == 1` |
| Écritures vers la machine | `ecat.cmd in {11,12}` |
| Compteurs d'erreurs de câble | `ecat.reg.crc0` |
| Attribution d'adresses | `ecat.ado == 0x0010` |
| Boîte aux lettres | `ecat_mailbox` |
| Paramétrage (CoE) | `ecat_mailbox.type == 3` |
| **Transfert de fichier (FoE)** ° | `ecat_mailbox.type == 4` |
| **Tunnel Ethernet (EoE)** ° | `ecat_mailbox.type == 2` |
| **Un autre maître** ° | `ecat && eth.src.lg == 0 && !(eth.src == 00:14:4f:23:98:cf)` |

*° : filtre accepté par TShark, mais aucune trame correspondante dans la capture publique étudiée.*

### Lire le compteur de travail
| Observation au retour | Lecture |
|---|---|
| Égal à la valeur habituelle | Tout le monde a répondu |
| **0** | Personne n'a traité : appareil absent, éteint, ou pas dans le bon état |
| Plus faible que d'habitude | **Un ou plusieurs** appareils manquent |
| Plus élevé | Un appareil de plus : ajout légitime, ou intrus dans la ligne |

La valeur attendue dépend de la machine. La relever **quand tout va bien** ; seule la variation a un sens. Et toujours exclure l'aller, où le compteur vaut 0 par construction : sans `eth.src.lg == 1`, le filtre « compteur à zéro » signale **toutes** les demandes.

### Commandes prêtes à l'emploi
```bash
# combien d'appareils ont répondu à la lecture d'état générale ?
# (la boucle garde le compteur du datagramme BRD, pas celui de ses voisins)
tshark -n -r f.pcap -Y "ecat.cmd==7 && eth.src.lg==1" -T fields -e ecat.cmd -e ecat.cnt | awk '{n=split($1,c,","); split($2,w,","); for(i=1;i<=n;i++) if(c[i]=="0x07") print w[i]}' | sort | uniq -c

# répartition des commandes (toutes, pas seulement la première)
tshark -n -r f.pcap -Y "ecat && eth.src.lg==0" -T fields -e ecat.cmd | tr ',' '\n' | sort | uniq -c | sort -rn

# qui émet, et dans quel sens ?
tshark -n -r f.pcap -Y ecat -T fields -e eth.src | sort | uniq -c

# échanges de la boîte aux lettres
tshark -n -r f.pcap -Y "ecat_mailbox && eth.src.lg==0" -T fields -e frame.time_relative -e _ws.col.info
```

**Volume :** le bus tourne souvent à un cycle de l'ordre de la milliseconde. Capturer **court**, ou ne garder que l'utile après coup : `-Y "ecat.ado == 0x0120 || ecat_mailbox" -w ordres.pcapng`.

## Cas d'usage commentés
### 1. Le démarrage normal d'une ligne
`ethercat.pcap` [S5], aussi proposée par le wiki de Wireshark [S4] : 986 trames en 4,7 secondes, cinq appareils Beckhoff.

| Instant | Trames | Ce qui se passe |
|---|---|---|
| 0 | 1 et 2 | Lecture d'état à **tous** : compteur 0 à l'aller, **5** au retour. Cinq appareils |
| 0 | 3 à 8 | Ordre à tous de revenir en INIT |
| 0 | 23 à 32 | Attribution des adresses `0x1000` à `0x1004`, par position |
| 0 à 1,1 s | — | Lecture des mémoires de configuration : l'essentiel du volume |
| 1,1 à 3 s | 511 à 870 | Chaque appareil monte : INIT, PRE-OP, SAFE-OP, OP |
| Dès 3 s | — | Échange cyclique des données |

**À retenir :** au début de la capture, les cinq appareils étaient **déjà en OP**. Le maître vient donc de redémarrer : l'ordre INIT à tous coupe les sorties pendant trois secondes. Normal à la mise en service, **grave** en pleine production.

### 2. Trois appareils « en erreur », sans gravité
Juste après l'ordre INIT, les appareils n° 1, 2 et 3 affichent `INIT en erreur`. Ils ont perdu leur maître en plein fonctionnement et le signalent. L'ordre suivant efface l'erreur, puis tout démarre.

Une erreur isolée au démarrage n'est pas un incident. La même erreur **pendant la production** en est un : lire alors le motif dans `ecat.reg.alstatuscode`.

### 3. Dix fausses alertes de Wireshark
```bash
tshark -n -r ethercat.pcap -q -z expert
```
Wireshark signale dix fois `Sdo Res - invalid length` dans la boîte aux lettres. Ce sont les réponses au paramétrage des objets `0x1c12` et `0x1c13`, qui affectent les données cycliques. Les appareils passent pourtant tous en OP : c'est le **décodeur** qui juge ces réponses trop courtes, pas l'appareil qui refuse.

Règle générale : une alerte d'expert est une **piste**. La confirmer par l'effet observé.

### 4. Des données cycliques saines
| Adresse logique | Commande | Compteur au retour |
|---|---|---|
| `0x00011000` | LRD (lecture) | 1, à chaque fois (31 trames) |
| `0x00012000` | LWR (écriture) | 1, à chaque fois (31 trames) |

Un compteur **constant** : aucun appareil n'a décroché. C'est cette ligne qu'il faut garder comme référence pour les captures suivantes.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Prendre l'adresse `02:…` pour un second maître | Fausse alerte d'intrusion | Comparer le reste de l'adresse |
| Chercher les réponses dans la trame aller | Valeurs toutes à zéro | `eth.src.lg == 1` |
| Lire la seule colonne *Info* | Commandes 2 à n ignorées | Détail de la trame, ou script |
| Alerter sur « compteur à 0 » sans le sens | Une alerte par trame | Ajouter `eth.src.lg == 1` |
| Capturer avec un commutateur ordinaire au milieu de la ligne | Cycle perturbé | TAP prévu pour cela, ou capture sur le maître |
| Chercher une adresse IP | Aucun résultat | EtherCAT n'en a pas |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| Écriture de `0x0120` hors démarrage | Changement de mode [S6] |
| LWR ou LRW d'une source inconnue | Commande non autorisée [S7] |
| BWR de l'état INIT en production | Déni de service [S8] |
| Transfert FoE hors maintenance | Chargement de programme ou de micrologiciel [S9] |

**Ce que la capture ne dit pas :** la signification des données cycliques. L'adresse logique `0x00012000` n'a de sens qu'avec le **projet** du maître. Et une capture faite sur le maître ne voit pas un appareil inséré plus loin, sauf si les compteurs changent.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Segment EtherCAT physiquement séparé, armoire fermée | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S10] |
| Valeurs de référence du compteur de travail relevées et conservées | Renforcé | Avis | — |
| Alerte du maître sur compteur inattendu et changement d'état | Renforcé | Avis | — |
| Détection d'intrusion (R211) sur le réseau **amont** du maître | Renforcé | Recommandation | [S11] |
| Corrélation avec les journaux d'exploitation (R210) | Élevé | Recommandation | [S11] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** une carte réseau ordinaire horodate mal des écarts de quelques microsecondes. Pour mesurer la régularité du cycle, il faut un matériel de capture dédié.

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit un fichier : aucune trame n'est émise.

Objectif : reconstituer le démarrage de la ligne, **appareil par appareil**.

**Préparation** (Internet nécessaire, capture publique [S5]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
curl -sLO https://github.com/automayt/ICS-pcap/raw/master/ETHERCAT/ethercat/ethercat.pcap
```

**`ecat_journal.py`**, qui s'appuie sur `tshark` [S3]
```python
import collections, subprocess, sys
ETAT = {1: "INIT", 2: "PRE-OP", 3: "BOOT", 4: "SAFE-OP", 8: "OP"}; LOG = {10: "LRD", 11: "LWR", 12: "LRW"}
c = ["frame.number", "frame.time_relative", "eth.src", "ecat.cmd", "ecat.adp", "ecat.ado", "ecat.lad", "ecat.cnt", "ecat.reg.alctrl", "ecat.reg.alstatus"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "ecat", "-T", "fields"] + [x for y in c for x in ("-e", y)]
    src, etat, cpt, total = collections.Counter(), {}, collections.defaultdict(list), 0; print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        n, t, mac, *r = l.split("\t"); src[mac] += 1; retour = bool(int(mac[:2], 16) & 2)          # bit « adresse locale » posé par le premier appareil
        cmd, adp, ado, lad, cnt, ctl, sta = [[int(v, 0) for v in x.split(",")] if x else [] for x in r]
        for k, cm in enumerate(cmd):
            if cm in LOG: ad = lad.pop(0); cpt[(LOG[cm], ad)].append((cnt[k], n)) if retour else None; continue
            p, o = adp.pop(0), ado.pop(0)
            if o == 0x120 and cm in (2, 5, 8) and ctl:
                v = ctl.pop(0)
                if not retour: print(f"{float(t):6.2f} s  trame {n:>3}  ordre à {'TOUS' if cm == 8 else hex(p)} : passer en {ETAT.get(v & 15, v)}" + (" (acquitte une erreur)" if v & 16 else ""))
            if o == 0x130 and sta:
                v = sta.pop(0)
                if retour and cm == 1 and cnt[k] and etat.get(total - p) != v:                          # APRD : lecture par position
                    pos, av = total - p, etat.get(total - p); nom = lambda x: "?" if x is None else ETAT.get(x & 15, hex(x)) + (" en erreur" if x & 16 else "")
                    print(f"{float(t):6.2f} s  trame {n:>3}     appareil n° {pos + 1} : {nom(av)} -> {nom(v)}"); etat[pos] = v
                if retour and cm == 7: total = cnt[k]                                                   # BRD : tous les appareils ont répondu
    print(f"appareils sur la ligne : {total}")
    print("adresses :", ", ".join(f"{m} ({k} trames)" for m, k in src.items()))
    for (nom, ad), v in cpt.items():
        d = collections.Counter(x for x, _ in v); print(f"{nom} {ad:#010x} : compteur de travail " + ", ".join(f"{k} ({q} fois)" for k, q in sorted(d.items())))
```

```bash
python3 ecat_journal.py ethercat.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== ethercat.pcap
  0.00 s  trame   3  ordre à TOUS : passer en INIT (acquitte une erreur)
  0.00 s  trame   4     appareil n° 1 : ? -> OP
  0.00 s  trame   4     appareil n° 2 : ? -> OP
  0.00 s  trame   4     appareil n° 3 : ? -> OP
  0.00 s  trame   4     appareil n° 4 : ? -> OP
  0.00 s  trame   4     appareil n° 5 : ? -> OP
  0.00 s  trame   6     appareil n° 1 : OP -> INIT en erreur
  0.00 s  trame   6     appareil n° 2 : OP -> INIT en erreur
  0.00 s  trame   6     appareil n° 3 : OP -> INIT en erreur
  0.00 s  trame   8     appareil n° 4 : OP -> INIT
  0.00 s  trame   8     appareil n° 5 : OP -> INIT
  1.09 s  trame 511  ordre à 0x1000 : passer en INIT
  1.10 s  trame 514     appareil n° 1 : INIT en erreur -> INIT
  1.34 s  trame 587  ordre à 0x1000 : passer en PRE-OP
  1.34 s  trame 590     appareil n° 1 : INIT -> PRE-OP
  1.69 s  trame 699  ordre à 0x1000 : passer en SAFE-OP
  1.70 s  trame 702     appareil n° 1 : PRE-OP -> SAFE-OP
  1.73 s  trame 707  ordre à 0x1001 : passer en INIT
  1.73 s  trame 710     appareil n° 2 : INIT en erreur -> INIT
  1.82 s  trame 727  ordre à 0x1004 : passer en PRE-OP
  1.83 s  trame 730     appareil n° 5 : INIT -> PRE-OP
  1.91 s  trame 735  ordre à 0x1002 : passer en INIT
  1.92 s  trame 737  ordre à 0x1000 : passer en OP
  1.92 s  trame 738     appareil n° 3 : INIT en erreur -> INIT
  1.93 s  trame 740     appareil n° 1 : SAFE-OP -> OP
  2.00 s  trame 749  ordre à 0x1001 : passer en PRE-OP
  2.01 s  trame 752     appareil n° 2 : INIT -> PRE-OP
  2.05 s  trame 759  ordre à 0x1003 : passer en PRE-OP
  2.06 s  trame 762     appareil n° 4 : INIT -> PRE-OP
  2.19 s  trame 771  ordre à 0x1002 : passer en PRE-OP
  2.20 s  trame 774     appareil n° 3 : INIT -> PRE-OP
  2.38 s  trame 793  ordre à 0x1001 : passer en SAFE-OP
  2.39 s  trame 796     appareil n° 2 : PRE-OP -> SAFE-OP
  2.51 s  trame 813  ordre à 0x1004 : passer en SAFE-OP
  2.52 s  trame 816     appareil n° 5 : PRE-OP -> SAFE-OP
  2.57 s  trame 823  ordre à 0x1002 : passer en SAFE-OP
  2.58 s  trame 826     appareil n° 3 : PRE-OP -> SAFE-OP
  2.63 s  trame 831  ordre à 0x1001 : passer en OP
  2.64 s  trame 834     appareil n° 2 : SAFE-OP -> OP
  2.75 s  trame 847  ordre à 0x1003 : passer en SAFE-OP
  2.75 s  trame 847  ordre à 0x1004 : passer en OP
  2.76 s  trame 850     appareil n° 4 : PRE-OP -> SAFE-OP
  2.76 s  trame 850     appareil n° 5 : SAFE-OP -> OP
  2.82 s  trame 853  ordre à 0x1002 : passer en OP
  2.83 s  trame 856     appareil n° 3 : SAFE-OP -> OP
  3.00 s  trame 867  ordre à 0x1003 : passer en OP
  3.01 s  trame 870     appareil n° 4 : SAFE-OP -> OP
appareils sur la ligne : 5
adresses : 00:14:4f:23:98:cf (493 trames), 02:14:4f:23:98:cf (493 trames)
LRD 0x00011000 : compteur de travail 1 (31 fois)
LWR 0x00012000 : compteur de travail 1 (31 fois)
```

**Questions**
1. Combien d'appareils y a-t-il sur la ligne, et quelle trame suffit à le savoir ?
2. Dans quel état étaient-ils avant la première commande ? Qu'en déduire ?
3. Quel appareil atteint OP le premier, et lequel le dernier ?
4. Faut-il s'inquiéter de la seconde adresse MAC ?

*Réponses :* 1. Cinq ; la trame 2, retour d'une lecture adressée à tous, avec un compteur à 5. 2. En OP : la ligne fonctionnait, le maître vient de redémarrer. 3. Le n° 1 à 1,93 s, le n° 4 à 3,01 s. 4. Non : même adresse à un bit près, même nombre de trames, c'est le retour.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[EtherCAT]]
- [[Wireshark_PROFINET]]
- [[CAN_et_CANopen]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - EtherCAT datagram(s)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/e/ecat.html
- [S2] *Display Filter Reference - EtherCAT Mailbox Protocol*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/e/ecat_mailbox.html
- [S3] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S4] *SampleCaptures*, Wireshark Wiki, version page consultée, 2026-12-29 — https://wiki.wireshark.org/SampleCaptures
- [S5] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S6] *Change Operating Mode (T0858)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0858/
- [S7] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S8] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S9] *Program Download (T0843)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0843/
- [S10] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S11] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
