---
id: SAV-13-093
titre: "Wireshark - IEC 61850"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - MMS"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/m/mms.html
  - titre: "Display Filter Reference - GOOSE"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/g/goose.html
  - titre: "Display Filter Reference - IEC61850 Sampled Values"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/s/sv.html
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
  - titre: "libIEC61850"
    organisme: GitHub, MZ Automation
    version: "révision 852d5ec, 2026-12-14"
    date: 2026-12-29
    url: https://github.com/mz-automation/libiec61850
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Unauthorized Message - Reporting Message (T1692.002)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/002/
  - titre: "Modify Parameter (T0836)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0836/
  - titre: "Adversary-in-the-Middle (T0830)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0830/
  - titre: "Program Download (T0843)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0843/
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0814/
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
  - titre: "Sampled_Values"
    organisme: GitHub, mgadelha
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/mgadelha/Sampled_Values
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wireshark : IEC 61850

## L'essentiel en 3 lignes
- Trois trafics à lire séparément : **MMS** (`mms`, conduite sur TCP 102), **GOOSE** (`goose`, déclenchements) et **Sampled Values** (`sv`, mesures).
- En GOOSE, tout se joue sur **deux compteurs** : `stNum` augmente quand une valeur change, `sqNum` à chaque répétition. Un `stNum` qui **recule** est une alerte.
- En MMS, un ordre est une **écriture** dont le nom finit par `$Oper`. Wireshark n'affiche **pas** le refus dans la colonne *Info* : il faut filtrer `mms.failure`.

> Le protocole est décrit dans [[IEC_61850_fonctionnement]] et [[IEC_61850_securite]]. Ici, on apprend à le **lire**.

## Fonctionnement
### GOOSE : ce qu'il faut lire
| Champ [S2] | Sens | Alerte |
|---|---|---|
| `goose.gocbRef` | Nom de l'émetteur logique | Même nom depuis **deux adresses MAC** |
| `goose.stNum` | Numéro d'**état** | Recul, ou saut |
| `goose.sqNum` | Numéro de **répétition** | Trou : trames perdues |
| `goose.timeAllowedtoLive` | Validité, en ms | Silence plus long que cette durée |
| `goose.simulation` | Message d'**essai** | Vrai hors d'une recette |
| `goose.reserve1.s_bit` | Même indication, dans l'en-tête | Doit concorder avec le précédent |
| `goose.confRev` | Révision de configuration | Changement non prévu |
| `goose.ndsCom` | Configuration à revoir | Vrai |
| `goose.t` | Heure du dernier changement | Date absurde : horloge non réglée |

Au repos, un GOOSE est répété lentement ; au changement, `stNum` augmente, `sqNum` revient à 0 et les répétitions se resserrent.

### MMS : les noms disent tout
Un objet se lit `Appareil/Nœud$Contrainte$Objet$Attribut`. La **contrainte fonctionnelle**, au milieu, donne la nature :

| Contrainte | Contenu | Une écriture veut dire |
|---|---|---|
| `$ST$`, `$MX$` | États, mesures | Anormal : cela se lit |
| **`$CO$`** | **Commandes** | **Un ordre** |
| `$SP$`, `$SG$`, `$SE$` | Consignes, groupes de réglages | **Réglage** modifié |
| `$CF$` | Configuration | Modification de configuration |
| `$BR$`, `$RP$` | Rapports | Abonnement : normal |

Et la fin du nom donne l'étape :

| Fin | Étape |
|---|---|
| `$ctlModel` | Lecture du **modèle** de commande |
| `$SBO` | Sélection simple : c'est une **lecture** |
| `$SBOw` | Sélection avec valeur : une écriture |
| **`$Oper`** | **Exécution** |
| `$Cancel` ° | Annulation |

### Les quatre modèles de commande
| `mms.iec61850.ctlmodel` [S1] | Modèle | Suite de messages observée |
|---|---|---|
| 1 | Directe | `Oper` |
| 2 | Sélection simple | Lecture `SBO`, puis `Oper` |
| 3 | Directe, sécurité renforcée | `Oper`, puis **fin d'exécution** |
| 4 | Sélection, sécurité renforcée | `SBOw`, `Oper`, puis **fin d'exécution** |

La « sécurité renforcée » protège des **erreurs** de manœuvre : ce n'est pas une authentification.

### Sampled Values
| Champ [S3] | Sens | Alerte |
|---|---|---|
| `sv.svID` | Nom du flux | Même nom depuis deux sources |
| `sv.smpCnt` | Compteur d'échantillons | Trou : mesures perdues |
| `sv.smpSynch` | Synchronisation : 0 aucune, 1 locale, 2 globale | Passage à 0 : protections dégradées |
| `sv.confRev` | Révision | Changement non prévu |

## Aide-mémoire
### Filtres GOOSE et Sampled Values
| Question | Filtre |
|---|---|
| Tout GOOSE | `goose` |
| **Changement d'état** | `goose.sqNum == 0` |
| Un émetteur | `goose.gocbRef contains "AA1C1Q01"` |
| **Émetteur usurpé** | `goose.gocbRef contains "AA1C1Q01" && !(eth.src == 0a:bb:fe:10:c9:02)` |
| Messages d'essai † | `goose.simulation == 1` |
| Configuration à revoir ° | `goose.ndsCom == 1` |
| Incohérence d'essai ° | `goose.invalid_sim` |
| Sampled Values | `sv` |
| Mesures non synchronisées | `sv.smpSynch == 0` |

### Filtres MMS
| Question | Filtre |
|---|---|
| Tout MMS | `mms` |
| **Ordres** † | `mms.confirmedServiceRequest == 5 && mms.itemId contains "$Oper"` |
| Sélections † | `mms.itemId contains "$SBO"` |
| **Demande refusée** | `mms.failure` |
| Fin d'exécution † | `_ws.col.info contains "CommandTermination"` |
| Toute écriture | `mms.confirmedServiceRequest == 5` |
| Écriture d'un réglage ° | `mms.confirmedServiceRequest == 5 && mms.itemId matches "[$](SP\|SG\|SE)[$]"` |
| Démarrage, arrêt de programme | `mms.confirmedServiceRequest in {40,41}` |
| Chargement de domaine | `mms.confirmedServiceRequest in {26,27,28}` |
| Fichiers : ouvrir, renommer, effacer ° | `mms.confirmedServiceRequest in {72,75,76}` |
| Exploration du modèle | `mms.confirmedServiceRequest == 1` |

*° : filtre accepté par TShark, mais aucune trame correspondante dans les captures étudiées. † : vérifié sur des trames fabriquées ou sur le programme d'exemple de libIEC61850, pas sur un équipement de poste.*

**Dans un terminal**, le `$` doit être protégé : entourer le filtre d'apostrophes simples, `'mms.itemId contains "$Oper"'`. Avec des guillemets doubles, le shell le remplace par une variable vide et le filtre trouve **tout autre chose**.

### Commandes prêtes à l'emploi
```bash
# émetteurs GOOSE : adresse, nom, identifiant, validité
tshark -n -r f.pcap -Y goose -T fields -e eth.src -e goose.gocbRef -e goose.appid -e goose.timeAllowedtoLive -e goose.confRev | sort | uniq -c

# journal des ordres MMS
tshark -n -r f.pcap -Y 'mms.confirmedServiceRequest==5 && mms.itemId contains "$Oper"' -T fields -e frame.time -e ip.src -e mms.domainId -e mms.itemId

# refus, avec leur code
tshark -n -r f.pcap -Y mms.failure -T fields -e frame.number -e ip.src -e mms.failure

# flux de mesures et état de synchronisation
tshark -n -r f.pcap -Y sv -T fields -e eth.src -e sv.svID -e sv.smpSynch | sort | uniq -c

# trous dans les mesures ; « tour » : nombre de mesures par seconde du flux
tshark -n -r f.pcap -Y sv -T fields -E occurrence=f -e frame.number -e frame.time_relative -e sv.svID -e sv.smpCnt | awk -v tour=4800 '($3 in p) && $4!=(p[$3]+1)%tour {print "trame "$1", "$2" s, flux "$3" : "p[$3]" -> "$4", "($4-p[$3]-1+tour)%tour" mesures perdues"} {p[$3]=$4}'
```

## Cas d'usage commentés
### 1. Un même nom, deux adresses
Deux captures de la même collection [S5] montrent l'émetteur `AA1C1Q01A1LD0/LLN0$GO$gcb_A` :

| | `Sample_File_MMS_and_GOOSE` (18 juillet 2008) | `Sample_File_GOOSE` (24 juillet 2008) |
|---|---|---|
| Adresse MAC | `00:00:23:06:30:fe` | `0a:bb:fe:10:c9:02` |
| `stNum` | 5867 à 5874 | 36705 à 36768 |
| Validité annoncée | 11 s | 15 s |

Sur un même réseau, le même jour, ce serait le signe d'un **émetteur usurpé** : rien dans GOOSE n'authentifie l'expéditeur. À six jours d'écart, dans un laboratoire, c'est plus simplement un appareil remplacé ou simulé. Le constat est identique ; c'est le **contexte** qui tranche.

### 2. Un état qui change trop souvent
`Sample_File_GOOSE.pcap` : 451 messages en 16 secondes, et **250 changements d'état** pour trois émetteurs. Un disjoncteur ne change pas d'état quatre fois par seconde. Explications possibles : une **mesure** a été placée dans un GOOSE prévu pour des états, un contact oscille, ou un banc d'essai pilote l'ensemble. Autre défaut visible : les trois émetteurs partagent le même `goose.appid`, `0x3001`, et la même adresse de groupe ; le tri par les récepteurs en est plus difficile.

### 3. Une horloge jamais réglée
`GOOSE.pcap` : huit messages d'un relais, `goose.t` au **2 janvier 2000**, alors que la capture date de 2008. L'heure de l'événement est inutilisable pour une enquête. Entre les trames 3 et 4, `sqNum` passe de 12 à 1 **sans** changement de `stNum`, et la validité tombe de 40 s à 1 s : l'émetteur a vraisemblablement **redémarré**.

### 4. Un refus invisible
Essai mené avec le serveur d'exemple de libIEC61850 [S6], en envoyant une exécution **sans** la sélection exigée :

| | Ordre accepté | Ordre refusé |
|---|---|---|
| Colonne *Info* | `SetDataValueResponse` | `SetDataValueResponse` |
| Détail de la trame | `success` | `failure: object-access-denied (3)` |

**Les deux lignes sont identiques à l'écran.** Un analyste qui lit la liste des trames croira la commande passée. Le filtre `mms.failure` fait la différence. Un programme peut s'y tromper aussi : la première version du script de l'exercice annonçait « acceptée ».

### 5. Le champ de valeur qui manque
Même essai : `mms.iec61850.ctlval`, qui semble fait pour repérer les ordres, ne trouve **que** la sélection `SBOw`. Les écritures `Oper`, elles, sont décodées sans nom : la valeur est un simple `boolean`. Constaté avec TShark 4.4.19. **Filtrer sur le nom** (`$Oper`), jamais sur `ctlval`.

### 6. Du MMS qui n'est pas de l'IEC 61850
- La capture `8d7c7db0-….pcap` [S5] s'affiche « MMS/IEC61850 », mais contient `Bilateral_Table_ID` et `Next_DSTransfer_Set` : c'est de l'**ICCP** (TASE.2), le protocole d'échange **entre centres de conduite**, bâti lui aussi sur MMS.
- `m-send-req.mms.pcap`, dans le même dossier, est un message **multimédia de téléphone**. Même sigle, aucun rapport.
- Le port 102 sert aussi à S7comm : voir [[Wireshark_S7comm]].

Le nom du protocole affiché par Wireshark est une **interprétation**. Les noms d'objets sont la preuve.

### 7. Des mesures qui manquent, des mesures sans horloge
Trois captures publiques d'un même flux [S15], `svID` 4001, `sv.smpCnt` de 0 à 4799 : **4 800 mesures par seconde**.

| Capture | Ce qu'elle montre |
|---|---|
| `SV_Normal_Traffic.cap` | 10 161 trames, aucun trou, synchronisation globale (2) |
| `SV_packet_Loss.cap` | Trame 18734 : le compteur saute de **564 à 703** |
| `SV_loss_Sync.cap` | `sv.smpSynch` passe de **2 à 0** à 5,38 s, puis revient à 2 à 8,38 s |

- **Perte :** 138 mesures, soit environ 29 ms. Une protection qui calcule sur ces mesures est aveugle pendant ce temps.
- **Synchronisation perdue :** 14 428 trames sur 58 037 portent la valeur 0, et **aucune** ne manque. Le compteur seul ne dit donc rien : il faut surveiller les **deux** champs.

Une perte d'horloge a le plus souvent une cause banale : antenne, câble, serveur de temps. Une horloge **falsifiée** produirait le même effet, ou pire, aucun signe.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Lire « Response » comme « accepté » | Refus manqués | `mms.failure` |
| Filtrer sur `ctlval` | La plupart des ordres invisibles | `mms.itemId contains "$Oper"` |
| Guillemets doubles autour d'un `$` | Filtre vidé par le shell | Apostrophes simples |
| Chercher GOOSE avec `ip.addr` | Rien | `eth.addr` : pas d'IP |
| Alerter sur chaque GOOSE | Des milliers d'alertes | Alerter sur `stNum`, MAC, essai |
| Fier l'enquête à `goose.t` | Date fausse | Comparer à l'heure de capture |
| Croire tout « MMS/IEC61850 » | ICCP pris pour un poste | Lire les noms d'objets |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| `$Oper` depuis une source nouvelle | Commande non autorisée [S7] |
| GOOSE du même nom depuis une autre adresse, `stNum` qui recule | Faux message d'état [S8], interposition [S10] |
| Écriture sur `$SP$`, `$SG$`, `$SE$` | Modification de paramètres [S9] |
| Services 26 à 28 | Téléchargement [S11] |
| Silence plus long que la validité | Déni de service possible [S12] |

Industroyer comportait un module IEC 61850 : voir [[Attaque_Industroyer]].

**Ce que la capture ne dit pas :** le rôle de chaque booléen d'un GOOSE. Il faut le fichier **SCD** du poste.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau de poste séparé, port 102 réservé aux postes de conduite | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S13] |
| Table de référence : `gocbRef`, adresse MAC, `confRev` | Renforcé | Avis | — |
| Alerte sur `$Oper`, `mms.failure` et `goose.simulation` | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S14] |
| Corrélation avec le journal du poste (R210) | Élevé | Recommandation | [S14] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** capturer des Sampled Values demande une carte et un horodatage à la hauteur : plusieurs milliers de trames par seconde et par flux. Un ordinateur portable en perd, et ces pertes ressemblent à des trous de `sv.smpCnt`.

## Exercice pratique en lab isolé
> Lab isolé uniquement. La partie A lit des fichiers. La partie B fait dialoguer deux programmes d'essai **sur la même machine** (`127.0.0.1`) : rien ne sort vers le réseau.

**Préparation** (Internet nécessaire, captures publiques [S5] et code libre [S6]) :
```bash
apt-get install -y tshark python3 curl git make gcc libc6-dev
mkdir -p ~/lab && cd ~/lab
B=https://github.com/ITI/ICS-Security-Tools/raw/master/pcaps/IEC61850
for f in Sample_File_MMS_and_GOOSE GOOSE/Sample_File_GOOSE GOOSE/GOOSE; do curl -sLO "$B/$f.pcap"; done
git clone --depth 1 https://github.com/mz-automation/libiec61850
make -C libiec61850 lib
make -C libiec61850/examples/server_example_control
make -C libiec61850/examples/iec61850_client_example_control
```

### Partie A : contrôler les GOOSE
**`goose_controle.py`**, qui s'appuie sur `tshark` [S4]
```python
import collections, subprocess, sys
c = ["frame.number", "frame.time_relative", "eth.src", "goose.gocbRef", "goose.timeAllowedtoLive", "goose.stNum", "goose.sqNum", "goose.simulation", "goose.confRev"]
emetteurs = collections.defaultdict(dict)                                   # partagé entre les fichiers
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "goose.gocbRef", "-T", "fields"] + [x for y in c for x in ("-e", y)]
    vu, bilan = {}, {}; print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        n, t, mac, ref, ttl, st, sq, sim, rev = l.split("\t"); t, ttl, st, sq = float(t), int(ttl) / 1000, int(st), int(sq)
        emetteurs[ref].setdefault(mac, f"{f} trame {n}"); b = bilan.setdefault((ref, mac), dict(nb=0, chg=0, ecart=0, st=[st, st], ttl=set(), rev=set())); b["nb"] += 1; b["ttl"].add(ttl); b["rev"].add(rev)
        if sim in ("1", "True"): print(f"   trame {n} : message de SIMULATION pour {ref}")
        if ref in vu:
            t0, st0, sq0, ttl0 = vu[ref]; b["ecart"] = max(b["ecart"], t - t0); b["chg"] += st != st0
            if st < st0: print(f"   trame {n} : stNum RECULE de {st0} à {st} ({ref})")
            elif st == st0 and sq <= sq0: print(f"   trame {n} : sqNum recule ou se répète, {sq0} puis {sq} ({ref})")
            elif st == st0 and sq > sq0 + 1: print(f"   trame {n} : {sq - sq0 - 1} répétition(s) manquante(s) ({ref})")
            if t - t0 > ttl0: print(f"   trame {n} : SILENCE de {t - t0:.1f} s, plus que les {ttl0:.0f} s annoncées ({ref})")
        vu[ref] = (t, st, sq, ttl); b["st"][1] = st
    for (ref, mac), b in bilan.items():
        print(f"{ref} | {mac} | {b['nb']} messages, {b['chg']} changements, stNum {b['st'][0]} -> {b['st'][1]} | silence max {b['ecart']:.1f} s, validité {sorted(b['ttl'])} s | confRev {','.join(sorted(b['rev']))}")
print("== Un même nom, plusieurs émetteurs"); d = {r: m for r, m in emetteurs.items() if len(m) > 1}
for r, m in d.items(): print(r, *[f"\n   {k} (vu d'abord : {v})" for k, v in m.items()])
if not d: print("aucun")
```

```bash
python3 goose_controle.py Sample_File_MMS_and_GOOSE.pcap Sample_File_GOOSE.pcap GOOSE.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== Sample_File_MMS_and_GOOSE.pcap
AA1C1Q05A1LD0/LLN0$GO$gcb_A | 0a:bb:fe:10:c9:06 | 1 messages, 0 changements, stNum 115 -> 115 | silence max 0.0 s, validité [15.0] s | confRev 5
AA1C1Q07A1LD0/LLN0$GO$gcb_A | 0a:bb:fe:10:c9:08 | 1 messages, 0 changements, stNum 59 -> 59 | silence max 0.0 s, validité [15.0] s | confRev 2
AA1C1Q01A1LD0/LLN0$GO$gcb_A | 00:00:23:06:30:fe | 32 messages, 7 changements, stNum 5867 -> 5874 | silence max 2.0 s, validité [11.0] s | confRev 1
== Sample_File_GOOSE.pcap
AA1C1Q01A1LD0/LLN0$GO$gcb_A | 0a:bb:fe:10:c9:02 | 120 messages, 63 changements, stNum 36705 -> 36768 | silence max 4.3 s, validité [15.0] s | confRev 1
AA1C1Q05A1LD0/LLN0$GO$gcb_A | 0a:bb:fe:10:c9:06 | 167 messages, 99 changements, stNum 35855 -> 35954 | silence max 5.2 s, validité [15.0] s | confRev 5
AA1C1Q07A1LD0/LLN0$GO$gcb_A | 0a:bb:fe:10:c9:08 | 164 messages, 88 changements, stNum 35799 -> 35887 | silence max 3.6 s, validité [15.0] s | confRev 2
== GOOSE.pcap
   trame 4 : sqNum recule ou se répète, 12 puis 1 (GEDeviceF650/LLN0$GO$gcb01)
GEDeviceF650/LLN0$GO$gcb01 | 00:a0:f4:08:2f:77 | 8 messages, 0 changements, stNum 1 -> 1 | silence max 10.0 s, validité [1.0, 2.0, 40.0] s | confRev 1
== Un même nom, plusieurs émetteurs
AA1C1Q01A1LD0/LLN0$GO$gcb_A 
   00:00:23:06:30:fe (vu d'abord : Sample_File_MMS_and_GOOSE.pcap trame 119) 
   0a:bb:fe:10:c9:02 (vu d'abord : Sample_File_GOOSE.pcap trame 1)
```

### Partie B : suivre des ordres MMS
**`refus.c`**, pour provoquer deux refus sur le serveur d'essai
```c
#include "iec61850_client.h"
int main(void) {                          /* deux ordres SANS sélection préalable, sur un serveur d'essai local */
    IedClientError e;
    IedConnection c = IedConnection_create();
    IedConnection_connect(c, &e, "localhost", 102);
    const char *objets[] = {"simpleIOGenericIO/GGIO1.SPCSO2", "simpleIOGenericIO/GGIO1.SPCSO4"};
    for (int i = 0; i < 2; i++)
        ControlObjectClient_operate(ControlObjectClient_create(objets[i], c), MmsValue_newBoolean(true), 0);
    IedConnection_close(c);
}
```

**`labo61850.sh`**, à lancer en `root` (capture, et port 102)
```bash
cd ~/lab/libiec61850
gcc -o refus ~/lab/refus.c -Iconfig -Ihal/inc -Isrc/common/inc -Isrc/mms/inc -Isrc/iec61850/inc -Isrc/logging build/libiec61850.a -lpthread
tshark -q -i lo -f "tcp port 102" -w /tmp/mms_labo.pcapng & sleep 2
examples/server_example_control/server_example_control > /dev/null & sleep 1
examples/iec61850_client_example_control/client_example_control localhost 102
./refus; sleep 1
kill -INT %2 %1; wait; cp /tmp/mms_labo.pcapng ~/lab/
```

**`mms_ordres.py`**
```python
import subprocess, sys
M = {"0": "état seul, pas de commande", "1": "directe", "2": "sélection puis exécution", "3": "directe, sécurité renforcée", "4": "sélection puis exécution, sécurité renforcée"}
F = {"72": "OUVERTURE DE FICHIER", "75": "FICHIER RENOMMÉ", "76": "FICHIER SUPPRIMÉ", "40": "DÉMARRAGE de programme", "41": "ARRÊT de programme", "26": "TÉLÉCHARGEMENT"}
def sens(svc, item):
    if svc == "5":
        for fin, txt in (("$Oper", "ORDRE"), ("$SBOw", "SÉLECTION"), ("$Cancel", "ANNULATION")):
            if item.endswith(fin): return txt
        return "RÉGLAGE" if any(x in item for x in ("$SP$", "$SG$", "$SE$")) else "ÉCRITURE"
    if svc == "4" and item.endswith("$SBO"): return "SÉLECTION"
    return F.get(svc)
c = ["frame.number", "ip.src", "mms.confirmedServiceRequest", "mms.confirmedServiceResponse", "mms.unconfirmedService", "mms.invokeID", "mms.domainId", "mms.itemId",
     "mms.iec61850.ctlmodel", "mms.failure", "_ws.col.Info"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "mms", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    attente, lu = {}, {}; print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        n, src, req, rep, non, inv, dom, item, modele, echec, info = l.split("\t"); nom = f"{dom}/{item}"; t = f"trame {n:>4}  {src:12}"
        if req:
            if item.endswith("$ctlModel"): lu[inv] = nom
            s = sens(req, item)
            if s: attente[inv] = s; print(t, s, nom)
        elif rep:
            if modele and inv in lu: print(t, f"modèle de commande de {lu[inv].split('$')[-2]} : {M[modele]}")
            if inv in attente: print(t, "   réponse à", attente.pop(inv), ": " + (f"REFUS (code {echec})" if echec else "acceptée"))
        elif "CommandTermination" in info: print(t, "   exécution terminée", nom)
```

```bash
bash labo61850.sh
python3 mms_ordres.py mms_labo.pcapng
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19, libIEC61850 852d5ec ; les numéros de trame peuvent varier)
```text
== mms_labo.pcapng
trame   11  127.0.0.1    modèle de commande de SPCSO1 : directe
trame   14  127.0.0.1    ORDRE simpleIOGenericIO/GGIO1$CO$SPCSO1$Oper
trame   15  127.0.0.1       réponse à ORDRE : acceptée
trame   19  127.0.0.1    modèle de commande de SPCSO2 : sélection puis exécution
trame   22  127.0.0.1    SÉLECTION simpleIOGenericIO/GGIO1$CO$SPCSO2$SBO
trame   23  127.0.0.1       réponse à SÉLECTION : acceptée
trame   24  127.0.0.1    ORDRE simpleIOGenericIO/GGIO1$CO$SPCSO2$Oper
trame   25  127.0.0.1       réponse à ORDRE : acceptée
trame   27  127.0.0.1    modèle de commande de SPCSO3 : directe, sécurité renforcée
trame   30  127.0.0.1    ORDRE simpleIOGenericIO/GGIO1$CO$SPCSO3$Oper
trame   31  127.0.0.1       réponse à ORDRE : acceptée
trame   32  127.0.0.1       exécution terminée simpleIOGenericIO/GGIO1$CO$SPCSO3$Oper
trame   37  127.0.0.1    modèle de commande de SPCSO4 : sélection puis exécution, sécurité renforcée
trame   40  127.0.0.1    SÉLECTION simpleIOGenericIO/GGIO1$CO$SPCSO4$SBOw
trame   41  127.0.0.1       réponse à SÉLECTION : acceptée
trame   42  127.0.0.1    ORDRE simpleIOGenericIO/GGIO1$CO$SPCSO4$Oper
trame   43  127.0.0.1       réponse à ORDRE : acceptée
trame   44  127.0.0.1       exécution terminée simpleIOGenericIO/GGIO1$CO$SPCSO4$Oper
trame   47  127.0.0.1    modèle de commande de SPCSO9 : directe, sécurité renforcée
trame   50  127.0.0.1    ORDRE simpleIOGenericIO/GGIO1$CO$SPCSO9$Oper
trame   51  127.0.0.1       réponse à ORDRE : acceptée
trame   52  127.0.0.1       exécution terminée simpleIOGenericIO/GGIO1$CO$SPCSO9$Oper
trame   67  127.0.0.1    modèle de commande de SPCSO2 : sélection puis exécution
trame   70  127.0.0.1    ORDRE simpleIOGenericIO/GGIO1$CO$SPCSO2$Oper
trame   72  127.0.0.1       réponse à ORDRE : REFUS (code 3)
trame   75  127.0.0.1    modèle de commande de SPCSO4 : sélection puis exécution, sécurité renforcée
trame   78  127.0.0.1    ORDRE simpleIOGenericIO/GGIO1$CO$SPCSO4$Oper
trame   80  127.0.0.1       réponse à ORDRE : REFUS (code 3)
```

**Questions**
1. Pourquoi le même ordre sur `SPCSO2` passe-t-il à la trame 24 et échoue-t-il à la trame 70 ?
2. Quels modèles de commande annoncent la **fin** de l'exécution ?
3. Dans la partie A, quel indice laisse penser que le relais `GEDeviceF650` a redémarré ?

*Réponses :* 1. À la trame 22, il avait été **sélectionné** ; à la 70, non. 2. Les modèles à sécurité renforcée, 3 et 4. 3. `sqNum` retombe de 12 à 1 sans changement de `stNum`.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[IEC_61850_fonctionnement]]
- [[IEC_61850_securite]]
- [[Wireshark_S7comm]]
- [[Wireshark_IEC_104]]
- [[Attaque_Industroyer]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - MMS*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/m/mms.html
- [S2] *Display Filter Reference - GOOSE*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/g/goose.html
- [S3] *Display Filter Reference - IEC61850 Sampled Values*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/s/sv.html
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-Security-Tools - pcaps*, GitHub, ITI, version page consultée, 2026-12-29 — https://github.com/ITI/ICS-Security-Tools
- [S6] *libIEC61850*, GitHub, MZ Automation, version révision 852d5ec, 2026-12-14, 2026-12-29 — https://github.com/mz-automation/libiec61850
- [S7] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S8] *Unauthorized Message - Reporting Message (T1692.002)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/002/
- [S9] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S10] *Adversary-in-the-Middle (T0830)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0830/
- [S11] *Program Download (T0843)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0843/
- [S12] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S13] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S14] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S15] *Sampled_Values*, GitHub, mgadelha, version page consultée, 2026-12-29 — https://github.com/mgadelha/Sampled_Values
