---
id: SAV-13-090
titre: "Wireshark - DNP3"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - Distributed Network Protocol 3.0"
    organisme: Wireshark
    version: "champs jusqu'à 5.0.1"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/d/dnp3.html
  - titre: "A DNP3 Protocol Primer"
    organisme: DNP Users Group
    version: "Rev. A"
    date: 2026-12-29
    url: https://www.dnp.org/Portals/0/AboutUs/DNP3%20Primer%20Rev%20A.pdf
  - titre: "tshark(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "ICS-pcap - A collection of ICS/SCADA PCAPs"
    organisme: GitHub, automayt
    version: "2020-01-03"
    date: 2026-12-29
    url: https://github.com/automayt/ICS-pcap
  - titre: "Capture files from 4SICS Geek Lounge"
    organisme: Netresec
    version: "page consultée"
    date: 2026-12-29
    url: https://www.netresec.com/?page=PCAP4SICS
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Device Restart/Shutdown (T0816)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0816/
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0814/
  - titre: "Remote System Information Discovery (T0888)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0888/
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
# Wireshark : DNP3

## L'essentiel en 3 lignes
- DNP3 raconte beaucoup : l'ordre demandé, le point visé, et surtout l'**état du poste distant**, joint à **chaque** réponse (les indications internes, *IIN*).
- Quatre alertes simples : **redémarrage**, **arrêt d'application**, **spontanés désactivés**, message adressé à **toutes les stations**.
- Un poste distant peut parler **sans être interrogé** : ne pas prendre un envoi spontané pour une intrusion.

> Le protocole est décrit dans [[DNP3]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Trois couches dans une trame
| Couche | Champs utiles [S1] | Rôle |
|---|---|---|
| Liaison | `dnp3.src`, `dnp3.dst`, `dnp3.ctl.dir`, `dnp3.ctl.prm` | Adresses DNP3, **distinctes** des adresses IP |
| Transport | `dnp3.tr.fir`, `dnp3.tr.fin` | Découpage des longs messages |
| Application | `dnp3.al.func`, `dnp3.al.obj`, `dnp3.al.iin` | L'ordre et l'état |

Les messages de **liaison** seuls (état du lien) n'ont pas de code de fonction applicatif : `dnp3 && !dnp3.al.func` les isole.

**Deux adresses à surveiller :** le même poste IP qui change d'adresse DNP3, ou une même adresse DNP3 utilisée depuis deux adresses IP, doit intriguer.

### Les fonctions
| Code | Nom affiché | Sens | Vigilance |
|---|---|---|---|
| 0 | *Confirm* | Accusé de réception | Normal |
| 1 | *Read* | Lecture | Normal |
| 2 | *Write* | Écriture : heure, remise à zéro d'un indicateur | À qualifier |
| **3**, **4** | *Select*, *Operate* | Commande en **deux temps** | **Ordre** |
| **5**, **6** | *Direct Operate*, *Direct Operate No Ack* | Commande **directe**, avec ou sans réponse | **Ordre** |
| 7 à 12 | *Freeze*… | Gel de compteurs | Comptage, facturation |
| **13**, **14** | *Cold Restart*, *Warm Restart* | **Redémarrage** | **Critique** |
| **18** | *Stop Application* | **Arrêt** d'une application | **Critique** |
| 20 | *Enable Spontaneous Messages* | Autorise les envois spontanés | Normal au démarrage |
| **21** | *Disable Spontaneous Messages* | Les **coupe** : le centre devient aveugle aux événements | **Suspect** hors démarrage |
| 25 à 30 | Fichiers | Ouverture, effacement… | Rare |
| 32, 33, 131 | Authentification | *Secure Authentication* en service | Bon signe |
| 129 | *Response* | Réponse | Porte les IIN |
| 130 | *Unsolicited Response* | Envoi **spontané** | Normal si configuré |

**La commande en deux temps** : *Select* prépare, *Operate* exécute. DNP3 accepte cette séquence comme la commande directe [S2]. Un *Operate* envoyé seul est refusé avec le statut 2, « aucun SELECT reçu ». Cela protège d'une **erreur**, pas d'un attaquant : rien ne l'empêche d'envoyer les deux.

**Diffusion :** 65 520 adresses sont attribuables, de 0 à 65519. Au-delà, elles sont réservées ; trois désignent **toutes** les stations à la fois [S2]. D'où le filtre `dnp3.dst > 65519`. L'adresse 65535 est celle que l'on observe dans les captures.

### Les indications internes (IIN)
Seize témoins, dans **chaque** réponse. Wireshark les nomme un par un :

| Champ | Sens | À faire |
|---|---|---|
| `dnp3.al.iin.rst` | L'équipement **a redémarré** | Était-ce prévu ? |
| `dnp3.al.iin.dt` | Équipement en défaut | Maintenance |
| `dnp3.al.iin.dol` | Sorties en mode **local** | Quelqu'un est sur place ? |
| `dnp3.al.iin.tsr` | Demande la mise à l'heure | Horloge perdue |
| `dnp3.al.iin.bmsg` | A reçu un message **diffusé** | Par qui ? |
| `dnp3.al.iin.cc` | Configuration corrompue | **Urgent** |
| `dnp3.al.iin.ebo` | Mémoire d'événements débordée | Événements **perdus** |
| `dnp3.al.iin.pioor` | Paramètre hors plage | Mauvaise table, ou exploration |
| `dnp3.al.iin.obju` | Objet inconnu | Idem |
| `dnp3.al.iin.fcni` | Fonction non prise en charge | Idem |

C'est la grande force de DNP3 pour l'analyse : l'équipement **signale lui-même** ce qui ne va pas, y compris dans une réponse à une simple lecture.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout DNP3 | `dnp3` |
| Demandes seules | `dnp3 && tcp.dstport == 20000` |
| **Commandes** | `dnp3.al.func in {3,4,5,6}` |
| Commande binaire (CROB) | `dnp3.al.obj == 0x0c01` |
| Commande sur un point précis | `dnp3.al.obj == 0x0c01 && dnp3.al.index == 1` |
| Commande **refusée** | `dnp3.al.ctrlstatus > 0` |
| **Redémarrage, arrêt** | `dnp3.al.func in {13,14,18}` |
| **Spontanés désactivés** | `dnp3.al.func == 21` |
| **Diffusion à toutes les stations** | `dnp3.dst > 65519` |
| Écritures | `dnp3.al.func == 2` |
| Envois spontanés | `dnp3.al.func == 130` |
| Équipement qui a redémarré | `dnp3.al.iin.rst == 1` |
| Demandes incorrectes | `dnp3.al.iin.fcni == 1 \|\| dnp3.al.iin.obju == 1 \|\| dnp3.al.iin.pioor == 1` |
| Trames mal formées | `dnp3 && _ws.malformed` |
| Émetteur DNP3 non prévu | `dnp3 && tcp.dstport == 20000 && !(dnp3.src == 3)` |

**`dnp3.al.func in {2,3,4,5}`**, souvent cité, oublie la commande directe **sans réponse** (6), la plus discrète, ainsi que les redémarrages.

### Les statuts de commande
| `dnp3.al.ctrlstatus` | Sens |
|---|---|
| 0 | Acceptée |
| 1 | Délai entre *Select* et *Operate* dépassé |
| 2 | *Operate* sans *Select* |
| 4 | Non prise en charge pour ce point |
| 5 | File pleine, ou point déjà actif |
| 6 | Défaut matériel |
| **7** | Commutateur en position **local** |
| 9 | Autorisation insuffisante |

Le champ vaut aussi 0 dans la **demande** : seule la valeur de la **réponse** compte.

### L'index d'un point
| Champ | Dans quel cas |
|---|---|
| `dnp3.al.index` | Le numéro est écrit devant l'objet : cas des **commandes** |
| `dnp3.al.point_index` | Le numéro est déduit d'une plage : cas des **lectures** |

Dans les captures étudiées, `dnp3.al.point_index` ne trouve **aucune** commande. Pour savoir quel disjoncteur est visé, c'est `dnp3.al.index`.

### Commandes prêtes à l'emploi
```bash
# répartition des fonctions par couple d'adresses
tshark -n -r f.pcap -Y dnp3.al.func -T fields -e ip.src -e ip.dst -e dnp3.src -e dnp3.dst -e dnp3.al.func | sort | uniq -c | sort -rn

# journal des commandes : point, statut
tshark -n -r f.pcap -Y "dnp3.al.obj==0x0c01" -T fields -e frame.time -e ip.src -e dnp3.al.func -e dnp3.al.index -e dnp3.al.ctrlstatus

# équipements ayant redémarré, avec l'heure
tshark -n -r f.pcap -Y "dnp3.al.iin.rst==1" -T fields -e frame.time -e ip.src -e dnp3.al.iin

# anomalies relevées par Wireshark
tshark -n -r f.pcap -q -z expert
```

## Cas d'usage commentés
### 1. Une séquence de neutralisation
`DNP3-TestDataPart1.pcap` [S4] s'étend sur trois heures. En ne gardant que les ordres rares :

| Instant | Source | Ordre | Suite observée |
|---|---|---|---|
| 123 s | `10.0.0.8` | Spontanés désactivés | |
| 2 285 s | `10.0.0.8` | Redémarrage **à froid** | |
| 3 781 s | `10.0.0.9` | Redémarrage à froid | À 3 816 s : `rst`, « j'ai redémarré » |
| 5 896 et 5 918 s | `10.0.0.8` | Redémarrage **à chaud** | |
| 9 012 et 9 021 s | `10.0.0.8` | Spontanés désactivés, **à toutes les stations** | |
| 10 326 et 10 329 s | `10.0.0.8` | **Arrêt d'application** | Refus : `fcni`, fonction non prise en charge |
| 11 243 et 11 244 s | `10.0.0.9` | Arrêt d'application, **à toutes les stations** | |

C'est une capture d'**essai**, mais l'enchaînement est exactement ce qu'il faut savoir reconnaître : rendre le centre de conduite aveugle, puis perturber les postes. À noter :
- le refus `fcni` montre une protection involontaire : l'équipement **ne sait pas** faire ;
- une diffusion n'obtient **pas de réponse** ; l'équipement la signale ensuite par le témoin `bmsg`. Sans lui, rien n'indiquerait qu'elle a été reçue.

### 2. Une commande vers un point qui n'existe pas
`DNP3-TestDataPart2.pcap` : cinq *Select* de suite, sur le point **34463**.

| Observation | Lecture |
|---|---|
| Cinq essais en quatre secondes | Insistance, ou outil mal réglé |
| `ctrlstatus` 4 | « Opération non prise en charge pour ce point » |
| `pioor` levé | Paramètre hors plage |
| Aucun *Operate* ensuite | Rien n'a été exécuté |

La même capture montre ensuite cinq lectures d'un type d'objet inconnu, refusées avec `obju`. Même émetteur, demandes inadaptées : soit la table de points est fausse, soit quelqu'un **tâtonne**.

### 3. Une commande complète
`DNP3-SelectOperate.pcap` : *Select* puis *Operate*, point 1, *Latch On*, 100 ms. Les deux trames portent la même commande ; seuls changent le code de fonction et le numéro de séquence. Aucune réponse n'est présente : la capture a été fabriquée.

### 4. Le tir de barrage de trames mal formées
`DNP3-Malformed.pcap` : 197 trames DNP3 d'un seul émetteur, toutes de fonction 4 (*Operate*), presque toutes invalides. `-z expert` compte **186** trames mal formées et 9 « nombre d'éléments négatif ». Aucun équipement sain ne produit cela : c'est un **test de robustesse**, ou une tentative de faire tomber le décodeur du poste distant [S8].

### 5. DNP3 là où on ne l'attend pas
- `EIP-ViewDeviceStatus.pcap`, censée montrer de l'EtherNet/IP, ne contient que deux trames… DNP3. La réponse porte les IIN `0x9002` : redémarré, heure à remettre, objet inconnu.
- La capture 4SICS du 22 octobre 2015 [S5] contient 38 trames DNP3 vers `192.168.88.95`, toutes de `192.168.2.166`, l'auteur du balayage Modbus décrit dans [[Wireshark_Modbus]]. Certaines vont vers l'adresse DNP3 **1024**, d'autres empilent des dizaines d'en-têtes vides dans une seule trame. **Aucune réponse** ne figure dans la capture.

Un même poste qui parle Modbus **et** DNP3 au même équipement est rarement une supervision.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Croire qu'une réponse 130 est une intrusion | Fausse alerte | C'est un envoi spontané |
| Oublier la fonction 6 | Commande sans réponse invisible | `{3,4,5,6}` |
| Utiliser `point_index` pour une commande | Zéro résultat | `dnp3.al.index` |
| Ignorer les IIN | On passe à côté du redémarrage signalé | Filtrer `iin.rst`, `iin.cc`, `iin.ebo` |
| Confondre adresse IP et adresse DNP3 | Mauvais équipement accusé | Relever les deux |
| Prendre `dnp3.al.func == 2` pour une commande | C'est souvent la mise à l'heure | Lire l'objet concerné |
| Conclure d'un *Select* qu'un organe a bougé | Faux | Chercher l'*Operate* et sa réponse |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| 3, 4, 5, 6 depuis une source nouvelle | Commande non autorisée [S6] |
| 13, 14 | Redémarrage [S7] |
| 18, 21, diffusion, trames mal formées | Déni de service [S8] |
| Lectures d'objets variés, refusées | Recherche d'informations [S9] |

**Ce que la capture ne dit pas :** l'effet réel sur le terrain. Une réponse « acceptée » confirme que l'équipement a pris l'ordre, pas que le disjoncteur a bougé. Le contrôle passe par la mesure ou le retour de position.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Port 20000 ouvert au seul centre de conduite | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S10] |
| Alerte sur 13, 14, 18, 21 et sur toute diffusion | Renforcé | Avis | — |
| Suivi des témoins `rst`, `cc`, `ebo` dans la supervision | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S11] |
| Corrélation avec les journaux d'exploitation (R210) | Élevé | Recommandation | [S11] |
| Authentification ou tunnel chiffré vers les postes distants | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : obtenir une **chronologie** des ordres et des états, lisible par un exploitant.

**Préparation** (Internet nécessaire, captures publiques [S4]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
B=https://github.com/automayt/ICS-pcap/raw/master/DNP3
for f in DNP3-TestDataPart1 DNP3-TestDataPart2 DNP3-SelectOperate; do curl -sLO "$B/$f/$f.pcap"; done
```

**`dnp3_journal.py`**, qui s'appuie sur `tshark` [S3]
```python
import subprocess, sys
F = {1: "lecture", 2: "ÉCRITURE", 3: "SÉLECTION", 4: "EXÉCUTION", 5: "COMMANDE DIRECTE", 6: "COMMANDE DIRECTE sans réponse", 13: "REDÉMARRAGE à froid",
     14: "REDÉMARRAGE à chaud", 18: "ARRÊT d'application", 20: "spontanés activés", 21: "spontanés DÉSACTIVÉS"}
IIN = [(0x8000, "a redémarré"), (0x4000, "en défaut"), (0x2000, "sorties en local"), (0x1000, "demande l'heure"), (0x0100, "a reçu une diffusion"),
       (0x0020, "configuration corrompue"), (0x0008, "événements perdus"), (0x0004, "paramètre hors plage"), (0x0002, "objet inconnu"), (0x0001, "fonction non prise en charge")]
c = ["frame.time_relative", "ip.src", "dnp3.dst", "dnp3.al.func", "dnp3.al.iin", "dnp3.al.index", "dnp3.al.ctrlstatus"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "dnp3.al.func", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        t, s, dst, fc, iin, idx, st = l.split("\t"); fc = int(fc); etat = [n for m, n in IIN if iin and int(iin, 0) & m]
        if fc in F: print(f"{float(t):9.1f} s  {s:14} {F[fc]}" + (f" point {idx}" if idx else "") + ("  <- À TOUTES LES STATIONS" if int(dst) > 65519 else ""))
        elif etat or st not in ("", "0"): print(f"{float(t):9.1f} s  {s:14}    réponse : {', '.join(etat)}" + (f" ; état de commande {st}" if st else ""))
```

```bash
python3 dnp3_journal.py DNP3-TestDataPart1.pcap DNP3-TestDataPart2.pcap DNP3-SelectOperate.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== DNP3-TestDataPart1.pcap
      0.0 s  10.0.0.3          réponse : demande l'heure
      3.0 s  10.0.0.8       ÉCRITURE
    123.4 s  10.0.0.8       spontanés DÉSACTIVÉS
   2163.8 s  10.0.0.3          réponse : demande l'heure
   2164.9 s  10.0.0.8       ÉCRITURE
   2248.1 s  10.0.0.8       spontanés activés
   2285.4 s  10.0.0.8       REDÉMARRAGE à froid
   3780.5 s  10.0.0.9       REDÉMARRAGE à froid
   3816.1 s  10.0.0.9       lecture
   3816.2 s  10.0.0.3          réponse : a redémarré
   3816.2 s  10.0.0.3          réponse : a redémarré
   3816.2 s  10.0.0.9       spontanés DÉSACTIVÉS
   3816.3 s  10.0.0.3          réponse : a redémarré
   3816.3 s  10.0.0.9       ÉCRITURE
   3816.4 s  10.0.0.9       lecture
   4074.7 s  10.0.0.9       spontanés activés
   4082.2 s  10.0.0.9       spontanés activés
   5847.4 s  10.0.0.3          réponse : a redémarré, demande l'heure
   5850.0 s  10.0.0.8       spontanés DÉSACTIVÉS
   5850.1 s  10.0.0.3          réponse : a redémarré, demande l'heure
   5850.3 s  10.0.0.8       ÉCRITURE
   5850.3 s  10.0.0.3          réponse : a redémarré
   5850.4 s  10.0.0.8       spontanés DÉSACTIVÉS
   5850.4 s  10.0.0.3          réponse : a redémarré
   5850.6 s  10.0.0.8       ÉCRITURE
   5850.7 s  10.0.0.3          réponse : a redémarré
   5850.7 s  10.0.0.8       spontanés DÉSACTIVÉS
   5850.8 s  10.0.0.3          réponse : a redémarré
   5850.9 s  10.0.0.8       ÉCRITURE
   5851.2 s  10.0.0.8       lecture
   5896.5 s  10.0.0.8       REDÉMARRAGE à chaud
   5917.6 s  10.0.0.8       REDÉMARRAGE à chaud
   9008.6 s  10.0.0.3          réponse : a reçu une diffusion
   9011.7 s  10.0.0.8       spontanés DÉSACTIVÉS  <- À TOUTES LES STATIONS
   9020.9 s  10.0.0.8       spontanés DÉSACTIVÉS  <- À TOUTES LES STATIONS
  10316.7 s  10.0.0.3          réponse : demande l'heure
  10326.2 s  10.0.0.8       ARRÊT d'application
  10326.2 s  10.0.0.3          réponse : demande l'heure, fonction non prise en charge
  10329.0 s  10.0.0.8       ARRÊT d'application
  10329.0 s  10.0.0.3          réponse : demande l'heure, fonction non prise en charge
  11238.8 s  10.0.0.3          réponse : a redémarré, demande l'heure, a reçu une diffusion, fonction non prise en charge
  11242.6 s  10.0.0.9       ARRÊT d'application  <- À TOUTES LES STATIONS
  11244.3 s  10.0.0.9       ARRÊT d'application  <- À TOUTES LES STATIONS
== DNP3-TestDataPart2.pcap
      0.0 s  192.168.66.33  lecture
     24.3 s  192.168.66.33  SÉLECTION point 34463
     24.3 s  192.168.66.34     réponse : paramètre hors plage ; état de commande 4
     26.4 s  192.168.66.33  SÉLECTION point 34463
     26.4 s  192.168.66.34     réponse : paramètre hors plage ; état de commande 4
     27.2 s  192.168.66.33  SÉLECTION point 34463
     27.2 s  192.168.66.34     réponse : paramètre hors plage ; état de commande 4
     27.9 s  192.168.66.33  SÉLECTION point 34463
     27.9 s  192.168.66.34     réponse : paramètre hors plage ; état de commande 4
     28.4 s  192.168.66.33  SÉLECTION point 34463
     28.5 s  192.168.66.34     réponse : paramètre hors plage ; état de commande 4
     84.8 s  192.168.66.33  lecture
     84.8 s  192.168.66.34     réponse : paramètre hors plage, objet inconnu
     86.4 s  192.168.66.33  lecture
     86.4 s  192.168.66.34     réponse : paramètre hors plage, objet inconnu
     86.9 s  192.168.66.33  lecture
     86.9 s  192.168.66.34     réponse : paramètre hors plage, objet inconnu
     87.4 s  192.168.66.33  lecture
     87.5 s  192.168.66.34     réponse : paramètre hors plage, objet inconnu
     88.0 s  192.168.66.33  lecture
     88.0 s  192.168.66.34     réponse : paramètre hors plage, objet inconnu
== DNP3-SelectOperate.pcap
      0.0 s  127.0.0.1      SÉLECTION point 1
      0.0 s  127.0.0.1      EXÉCUTION point 1
```

**Questions**
1. À 3 816 s, l'équipement annonce « a redémarré ». Quel ordre l'explique, et de quelle adresse ?
2. Pourquoi l'arrêt d'application de 11 243 s n'a-t-il aucune réponse, contrairement à celui de 10 326 s ?
3. Dans la deuxième capture, un organe a-t-il été manœuvré ?

*Réponses :* 1. Le redémarrage à froid envoyé à 3 780,5 s par `10.0.0.9`. 2. Il est **diffusé** à toutes les stations : aucune ne répond à une diffusion. 3. Non : tous les *Select* sont refusés, et aucun *Operate* ne suit.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[DNP3]]
- [[Wireshark_Modbus]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Attaque_Industroyer]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - Distributed Network Protocol 3.0*, Wireshark, version champs jusqu'à 5.0.1, 2026-12-29 — https://www.wireshark.org/docs/dfref/d/dnp3.html
- [S2] *A DNP3 Protocol Primer*, DNP Users Group, version Rev. A, 2026-12-29 — https://www.dnp.org/Portals/0/AboutUs/DNP3%20Primer%20Rev%20A.pdf
- [S3] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S4] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S5] *Capture files from 4SICS Geek Lounge*, Netresec, version page consultée, 2026-12-29 — https://www.netresec.com/?page=PCAP4SICS
- [S6] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S7] *Device Restart/Shutdown (T0816)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0816/
- [S8] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S9] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S10] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S11] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
