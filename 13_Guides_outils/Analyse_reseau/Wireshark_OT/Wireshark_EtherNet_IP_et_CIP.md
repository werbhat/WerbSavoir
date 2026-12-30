---
id: SAV-13-089
titre: "Wireshark - EtherNet/IP et CIP"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - Common Industrial Protocol"
    organisme: Wireshark
    version: "champs jusqu'à 5.0.1"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/c/cip.html
  - titre: "Display Filter Reference - EtherNet/IP (Industrial Protocol)"
    organisme: Wireshark
    version: "champs jusqu'à 5.0.1"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/e/enip.html
  - titre: "The Common Industrial Protocol and the Family of CIP Networks (PUB00123R1)"
    organisme: ODVA
    version: "R1"
    date: 2026-12-29
    url: https://www.odva.org/wp-content/uploads/2020/06/PUB00123R1_Common-Industrial_Protocol_and_Family_of_CIP_Networks.pdf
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
  - titre: "Change Operating Mode (T0858)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0858/
  - titre: "Device Restart/Shutdown (T0816)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0816/
  - titre: "Modify Firmware - System Firmware (T1693.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1693/001/
  - titre: "Program Download (T0843)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0843/
  - titre: "Modify Parameter (T0836)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0836/
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/001/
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
# Wireshark : EtherNet/IP et CIP

## L'essentiel en 3 lignes
- `enip` montre l'**enveloppe** (session, découverte), `cip` montre l'**ordre**. On lit toujours **le service et la classe ensemble**.
- Beaucoup d'actions sensibles passent par des classes **propres au constructeur**, affichées `Unknown (0x8e)` : Wireshark voit l'ordre, sans en donner le nom.
- Une réponse a son propre code : `0x07` devient `0x87`. Le champ `cip.sc` évite ce piège.

> Le protocole est décrit dans [[EtherNet_IP_et_CIP]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Deux couches, deux filtres
```text
TCP 44818
   enip   commande 0x70, session 0x11020100      → l'enveloppe
      cip   service 0x07, classe 0x8e, instance 1  → l'ordre
```

| Commande `enip.command` [S2] | Nom | Usage |
|---|---|---|
| `0x0004` | *List Services* | Découverte |
| **`0x0063`** | *List Identity* | **Découverte** : modèle, version, numéro de série |
| `0x0064` | *List Interfaces* | Découverte |
| `0x0065`, `0x0066` | *Register*, *Unregister Session* | Ouverture, fermeture |
| `0x006f` | *Send RR Data* | Message isolé, demande et réponse |
| `0x0070` | *Send Unit Data* | Message dans une connexion ouverte |
| `0x00c8` | *StartDTLS* | Passage en version protégée |

### Service, classe, instance, attribut
Une demande CIP se lit comme une phrase :

| Élément | Champ | Exemple |
|---|---|---|
| **Quoi faire** | `cip.sc` | `0x07`, *Stop* |
| **Sur quel type d'objet** | `cip.class` | `0x8e` |
| Lequel | `cip.instance` | `1` |
| Quel réglage | `cip.attribute` | `6` |
| Sens | `cip.rr` | `0` demande, `1` réponse |
| Résultat | `cip.genstat` | `0` réussite |

### `cip.service` ou `cip.sc` ?
Le bit de poids fort du code de service indique une réponse. Essai sur `EIP-RemoteModeChangeAttempt.pcap`, qui contient **un** ordre d'arrêt :

| Filtre | Trames | Contenu |
|---|---|---|
| `cip.service == 0x07` | 1 | La demande |
| `cip.service == 0x87` | 1 | La réponse |
| `cip.sc == 0x07` | 2 | Les deux |
| `cip.sc == 0x07 && cip.rr == 0` | 1 | La demande |

Retenir **`cip.sc` avec `cip.rr`** : c'est le plus explicite.

### Services communs
| Code | Nom affiché | Vigilance |
|---|---|---|
| `0x01`, `0x03`, `0x0e` | *Get Attributes All*, *Get Attribute List*, *Get Attribute Single* | Lecture |
| **`0x02`, `0x04`, `0x10`** | *Set Attributes All*, *Set Attribute List*, *Set Attribute Single* | **Réglage** |
| **`0x05`** | *Reset* | **Redémarrage** |
| **`0x06`, `0x07`** | *Start*, *Stop* | **Changement de mode** |
| `0x08`, `0x09` | *Create*, *Delete* | Structure modifiée : programme en cours de chargement |
| `0x0a` | *Multiple Service Packet* | Un **lot** : plusieurs services dans la même trame |
| `0x4b` et au-delà | Dépend de la **classe** | Sens variable |

### Classes normalisées et classes constructeur
| Plage | Statut |
|---|---|
| `0x01` *Identity*, `0x02` *Message Router*, `0x06` *Connection Manager*, `0xf5` *TCP/IP Interface*, `0xf6` *Ethernet Link* | Normalisées, nommées par Wireshark |
| **`0x64` à `0xC7`**, `0x300` à `0x4FF` | **Réservées aux constructeurs** [S3] : affichées `Unknown` |

Les classes `0x8b`, `0x8e` et `0xa1` des exemples suivants appartiennent à la plage constructeur. Leur rôle est **déduit** du nom de la capture et de l'effet observé, pas d'un document officiel ouvert pour cette fiche.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Toute l'enveloppe | `enip` |
| Tous les ordres | `cip` |
| **Découverte** | `enip.command in {0x0004, 0x0063, 0x0064}` |
| Identité renvoyée par un équipement | `cip.id.product_name \|\| enip.lir.name` |
| Nouvelles sessions | `enip.command == 0x0065` |
| Ouverture de connexion | `cip.sc == 0x54 && cip.class == 0x06 && cip.rr == 0` |
| **Réglages** | `cip.sc in {0x02,0x04,0x10} && cip.rr == 0` |
| **Démarrage, arrêt, redémarrage** | `cip.sc in {0x05,0x06,0x07} && cip.rr == 0` |
| Création, suppression d'objets | `cip.sc in {0x08,0x09} && cip.rr == 0` |
| Réglage de la carte réseau | `cip.class in {0xf5,0xf6} && cip.sc in {0x02,0x04,0x10}` |
| Refus | `cip.genstat > 0` |
| Service non pris en charge | `cip.genstat == 8` |
| Accès par **nom** de variable ou de programme | `cip.symbol` |
| Demande restée sans réponse | `_ws.expert.message contains "without a response"`, **avec l'option `-2`** |
| Données cycliques | `cipio` ou `udp.port == 2222` ° |
| Sécurité fonctionnelle | `cipsafety` ° |

*° : aucune trame de ce type dans les captures étudiées ; filtre accepté, mais non vérifié sur des données réelles.*

**L'option `-2` change tout.** En ligne de commande, `tshark` lit le fichier une seule fois : quand il traite une question, il ne connaît pas encore la réponse. Sur `EIP-ChangeDateAttempt.pcap`, il annonce **134** demandes sans réponse, soit toutes. Avec `-2` (deux lectures), il n'en reste qu'**une**, la dernière de la capture. Même remarque pour l'information « demande sans réponse » affichée dans le détail d'une trame.

**`etherip` n'est pas EtherNet/IP** : c'est un autre protocole. Le filtre est accepté et ne trouve rien.

### Codes de refus utiles
| `cip.genstat` | Sens | Interprétation fréquente |
|---|---|---|
| 1 | Échec de connexion | Communication interrompue |
| 5 | Destination inconnue | Mauvais emplacement dans le châssis, ou **exploration** |
| 8 | Service non pris en charge | Mauvais modèle, ou **exploration** |
| 11 | Déjà dans le mode demandé | Ordre redondant |
| 14 | Attribut non modifiable | Tentative de réglage refusée |
| **15** | Droits insuffisants | Protection **efficace** |
| **16** | État incompatible | Commutateur à clé ou mode qui interdit l'action |
| 20 | Attribut non pris en charge | Mauvais modèle |

### Commandes prêtes à l'emploi
```bash
# inventaire passif : modèle, version
tshark -n -r f.pcap -Y "cip.id.product_name" -T fields -e ip.src -e cip.id.product_name -e cip.id.major_rev -e cip.id.minor_rev | sort -u

# tous les services demandés, avec leur classe
tshark -n -r f.pcap -Y "cip.rr==0" -T fields -E occurrence=f -e ip.src -e ip.dst -e cip.sc -e cip.class | sort | uniq -c | sort -rn

# qui a changé un réglage ou un mode
tshark -n -r f.pcap -Y "cip.sc in {0x02,0x04,0x05,0x06,0x07,0x10} && cip.rr==0"

# le débit d'un transfert, par tranche de 10 s
tshark -n -r f.pcap -q -z "io,stat,10,cip.sc==0x4d && cip.rr==0"
```

## Cas d'usage commentés
Les captures viennent de la collection ICS-pcap [S5]. Le poste est `192.168.10.105`, les équipements sont `192.168.10.120` et `.121`.

### 1. Arrêt à distance
`EIP-RemoteModeChangeAttempt.pcap` : le poste interroge l'automate en continu. Au milieu de 300 trames CIP banales :
```text
417  27.235701  Class (0x8e) - Class (0x74) - Service (0x4b)
419  27.239584  Class (0xac) - Service (0x4b)
421  27.244957  Class (0x8e) - Stop
430  27.759303  Class (0x8e) - Class (0x74) - Service (0x4c)
```
L'arrêt est **encadré** par deux services symétriques, `0x4b` avant et `0x4c` après, sur la classe `0x74`. Cela ressemble à une prise puis une libération de contrôle : **hypothèse**, à confirmer dans la documentation du constructeur. La réponse à l'arrêt porte `genstat` 0 : l'ordre a été **accepté**.

La règle de détection tient en une ligne : `cip.sc == 0x07 && cip.rr == 0`.

### 2. Changement de date
`EIP-ChangeDateAttempt.pcap` : 267 trames CIP, une seule est une écriture.
```text
Service: Set Attribute List (Request)   0x04
Request Path: Class: 0x8B, Instance: 0x01
Attribute: 6
Data: c0587222085a0400
```
Le filtre `cip.sc in {0x02,0x04,0x10} && cip.rr == 0` isole la trame d'un coup. Sans lui, elle est noyée dans des centaines de *Get Attribute List*.

### 3. Mise à jour du micrologiciel d'une carte de communication
`EIP-FirmwareChange.pcap`, vu par ses horaires :

| Instant | Événement | Filtre |
|---|---|---|
| 27,70 s | Service `0x51` refusé (code 8), puis `0x4b` accepté, classe `0xa1` | `cip.class == 0xa1` |
| 27,76 à 45,34 s | **5 243** demandes `0x4d`, classe `0xa1` | `cip.sc == 0x4d && cip.rr == 0` |
| 61,68 s | *Identity - Reset* : **redémarrage** | `cip.sc == 0x05` |
| 61,7 à 119,2 s | **Silence** : l'équipement est absent près d'une minute | – |
| 119,2 s | L'équipement réapparaît et teste sa propre adresse par ARP | `arp.isprobe` |
| 143,6 s | Le poste relit l'identité : `1756-ENBT/A`, version 4.3 | `cip.id.product_name` |

Signature à retenir, valable au-delà de cette marque : **transfert massif vers une seule cible, puis Reset, puis silence, puis ARP**. En exploitation, une minute sans réponse d'une carte de communication se remarque aussi côté supervision.

L'essai raté, `EIP-FirmwareChangeFailure.pcap`, envoie presque autant de données, puis reçoit six réponses `genstat == 1`, et **aucun Reset** ne suit.

### 4. Chargement d'un programme
`EIP-SoftwareDownload.pcap` montre une séquence nette :

| Instant | Service | Classe |
|---|---|---|
| 15,80 s | **STOP** | `0x8e` |
| 16,65 s | **RESET** | `0x72` |
| 17,30 à 17,97 s | Une rafale de **Create** (`0x08`) et de **Set Attribute List** (`0x04`) | Une douzaine de classes |
| 24,14 s | **START** | `0x8e` |

Soit **8,3 secondes** d'arrêt du procédé. La même capture existe sous le nom `EIP-RebootorRestart.pcap`, avec une empreinte identique : le contenu correspond bien à un **chargement**, pas à un simple redémarrage. On se fie au trafic, pas au nom du fichier.

### 5. Découverte du réseau
`EIP-IPAddressChangeAttempt.pcap` : le poste diffuse *List Identity* vers `255.255.255.255`. Chaque carte répond avec son modèle (`1756-ENBT/A`), sa version, son numéro de série et son adresse. C'est la méthode normale d'un outil d'ingénierie, et celle d'un attaquant [S12] [S13]. Le même poste explore ensuite les emplacements du châssis : 129 réponses *Path destination unknown* en témoignent.

### 6. Noms de programmes en clair
`talabor1_1.pcap` : `cip.symbol` affiche `Program:MainProgram`. Les noms choisis par l'automaticien circulent **en clair** : ils décrivent le procédé à qui écoute.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Chercher les demandes sans réponse sans `-2` | Toutes les demandes semblent perdues | `tshark -2 -n -r …` |
| Lire le service sans la classe | `0x4d` écrit une variable sur une classe, transfère un micrologiciel sur une autre | Toujours les deux |
| `cip.service == 0x04` pour compter les réponses | Seules les demandes sont comptées | `cip.sc` et `cip.rr` |
| `-E occurrence=f` sur les lots `0x0a` | Seul le premier service est visible | Supprimer l'option pour ces trames |
| Attendre un nom devant `Unknown (0x8e)` | On croit la trame corrompue | Classe constructeur : normal |
| Filtrer `etherip` | Zéro résultat | `enip` |
| Chercher les entrées-sorties sur TCP | Rien | UDP 2222, et capturer **dans** la cellule |
| Croire la colonne *Protocole* homogène | `CIP`, `CIP CM`, `ENIP` sont distincts | Filtrer sur `cip` ou `enip` |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| *List Identity* en diffusion depuis un poste inconnu | Découverte [S12] [S13] |
| `0x06`, `0x07` | Changement de mode [S6] |
| `0x05` | Redémarrage [S7] |
| Transfert massif, puis *Reset* | Micrologiciel modifié [S8] |
| *Stop*, rafale de *Create* et *Set*, *Start* | Chargement de programme [S9] |
| `0x04`, `0x10` sur la date, l'adresse ou un seuil | Modification de paramètre [S10], commande non autorisée [S11] |

**Session n'est pas authentification :** `enip.session` n'est qu'un numéro distribué à qui le demande. Il aide à **regrouper** les trames d'un même client, rien de plus.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ports 44818 et 2222 bloqués aux limites de zone | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S14] |
| Commutateur à clé hors de la position « distant » en exploitation | Essentiel | Avis | — |
| Alerte sur `0x05`, `0x06`, `0x07` hors maintenance | Renforcé | Avis | — |
| Équipements d'intervention dédiés (R189) | Renforcé | Recommandation | [S15] |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S15] |
| Version protégée du protocole (CIP Security) quand le matériel l'accepte | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les champs CIP disponibles varient selon la version de Wireshark [S1]. Vérifier un filtre sur une trame connue avant de l'intégrer à une procédure.

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : écarter les lectures et ne garder que les **actions**, avec leur durée.

**Préparation** (Internet nécessaire, captures publiques [S5]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
B=https://github.com/automayt/ICS-pcap/raw/master/EIP
for f in EIP-RemoteModeChangeAttempt EIP-ChangeDateAttempt EIP-FirmwareChange; do curl -sLO "$B/$f/$f.pcap"; done
```

**`cip_journal.py`**, qui s'appuie sur `tshark` [S4]
```python
import subprocess, sys, collections
LIT = {0x01, 0x03, 0x0E, 0x4C, 0x4E, 0x52, 0x54, 0x55}     # lectures, enveloppes, ouverture et fermeture de connexion
NOM = {0x02: "Set Attributes All", 0x04: "Set Attribute List", 0x05: "RESET", 0x06: "START", 0x07: "STOP", 0x08: "Create", 0x10: "Set Attribute Single"}
c = ["frame.time_relative", "ip.src", "ip.dst", "cip.sc", "cip.class", "cip.instance"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "cip && cip.rr==0", "-T", "fields", "-E", "occurrence=a"] + [x for y in c for x in ("-e", y)]
    print("==", f); g = collections.OrderedDict()
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        t, s, d, sc, cl, ins = l.split("\t")
        for x in dict.fromkeys(sc.split(",")):
            n = int(x, 0)
            if n in LIT or "0x0a" in sc.split(","): continue     # 0x0a : lot de services, à examiner à part
            k = (s, d, n, cl.split(",")[-1]); g.setdefault(k, []).append(float(t))
    for (s, d, n, cl), q in g.items():
        print(f"{q[0]:8.3f} à {q[-1]:8.3f} s  {s} -> {d}  service 0x{n:02x} {NOM.get(n, 'propre à la classe'):22} classe {cl}  × {len(q)}")
```

```bash
python3 cip_journal.py EIP-RemoteModeChangeAttempt.pcap EIP-ChangeDateAttempt.pcap EIP-FirmwareChange.pcap
tshark -n -r EIP-FirmwareChange.pcap -Y "cip.id.product_name || cip.sc==5 || arp.isannouncement || arp.isprobe" -T fields -e frame.number -e frame.time_relative -e ip.src -e cip.id.product_name -e cip.id.major_rev -e cip.id.minor_rev -e _ws.col.info
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== EIP-RemoteModeChangeAttempt.pcap
  27.236 à   27.236 s  192.168.10.105 -> 192.168.10.121  service 0x4b propre à la classe     classe 0x74  × 1
  27.240 à   27.240 s  192.168.10.105 -> 192.168.10.121  service 0x4b propre à la classe     classe 0xac  × 1
  27.245 à   27.245 s  192.168.10.105 -> 192.168.10.121  service 0x07 STOP                   classe 0x8e  × 1
== EIP-ChangeDateAttempt.pcap
   7.623 à    7.623 s  192.168.10.105 -> 192.168.10.120  service 0x04 Set Attribute List     classe 0x8b  × 1
== EIP-FirmwareChange.pcap
  27.700 à   27.700 s  192.168.10.105 -> 192.168.10.120  service 0x51 propre à la classe     classe 0xa1  × 1
  27.703 à   27.703 s  192.168.10.105 -> 192.168.10.120  service 0x4b propre à la classe     classe 0xa1  × 1
  27.759 à   45.335 s  192.168.10.105 -> 192.168.10.120  service 0x4d propre à la classe     classe 0xa1  × 5243
  61.685 à   61.685 s  192.168.10.105 -> 192.168.10.120  service 0x05 RESET                  classe 0x01  × 1
10592	61.684999000	192.168.10.105				Identity - Reset
10593	61.687492000	192.168.10.120				Success: Identity - Reset
10645	119.224906000					Who has 192.168.10.120? (ARP Probe)
10646	119.416268000					Who has 192.168.10.120? (ARP Probe)
10647	119.616266000					Who has 192.168.10.120? (ARP Probe)
10648	119.816257000					Who has 192.168.10.120? (ARP Probe)
10649	120.016253000					ARP Announcement for 192.168.10.120
10651	122.099604000					ARP Announcement for 192.168.10.120
10654	124.185536000					ARP Announcement for 192.168.10.120
10683	143.562436000	192.168.10.120	1756-ENBT/A	4	3	Success: Identity - Get Attributes All
10687	144.565018000	192.168.10.120	1756-ENBT/A	4	3	Success: Identity - Get Attributes All
10689	144.569428000	192.168.10.120	1756-ENBT/A	4	3	Success: Identity - Get Attributes All
```
Le script **écarte les lots** (`0x0a`) : dans ces captures, ils servent surtout à lire, mais un lot peut contenir une écriture. Pour les examiner : `cip.sc == 0x0a && cip.sc == 0x04 && cip.rr == 0`.

**Questions**
1. Combien de temps la carte de communication a-t-elle été injoignable pendant la mise à jour ?
2. Pourquoi une alerte sur le seul service `0x4d` serait-elle mauvaise ?
3. Le script n'affiche qu'une ligne pour la capture du changement de date. Est-ce suffisant pour alerter ?

*Réponses :* 1. Environ 57 secondes, de 61,7 s à 119,2 s ; le poste ne la retrouve qu'à 143,6 s. 2. Le sens dépend de la classe : ce code peut être une écriture ordinaire de variable. 3. Oui : une écriture unique hors maintenance est précisément ce que l'on cherche. C'est la rareté qui compte, pas le volume.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[EtherNet_IP_et_CIP]]
- [[Wireshark_Modbus]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - Common Industrial Protocol*, Wireshark, version champs jusqu'à 5.0.1, 2026-12-29 — https://www.wireshark.org/docs/dfref/c/cip.html
- [S2] *Display Filter Reference - EtherNet/IP (Industrial Protocol)*, Wireshark, version champs jusqu'à 5.0.1, 2026-12-29 — https://www.wireshark.org/docs/dfref/e/enip.html
- [S3] *The Common Industrial Protocol and the Family of CIP Networks (PUB00123R1)*, ODVA, version R1, 2026-12-29 — https://www.odva.org/wp-content/uploads/2020/06/PUB00123R1_Common-Industrial_Protocol_and_Family_of_CIP_Networks.pdf
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S6] *Change Operating Mode (T0858)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0858/
- [S7] *Device Restart/Shutdown (T0816)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0816/
- [S8] *Modify Firmware - System Firmware (T1693.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1693/001/
- [S9] *Program Download (T0843)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0843/
- [S10] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S11] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S12] *Remote System Discovery (T0846)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0846/
- [S13] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S14] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S15] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
