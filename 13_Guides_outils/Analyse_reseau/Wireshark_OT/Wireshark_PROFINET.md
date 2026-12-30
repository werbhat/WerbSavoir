---
id: SAV-13-091
titre: "Wireshark - PROFINET"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - PROFINET Real-Time Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/p/pn_rt.html
  - titre: "Display Filter Reference - PROFINET DCP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/p/pn_dcp.html
  - titre: "Display Filter Reference - PROFINET IO"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/p/pn_io.html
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
  - titre: "Remote System Discovery (T0846)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0846/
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
  - titre: "Remote System Information Discovery (T0888)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0888/
  - titre: "Adversary-in-the-Middle (T0830)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0830/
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
# Wireshark : PROFINET

## L'essentiel en 3 lignes
- PROFINET circule surtout **sous IP** : un filtre sur `ip.addr` ne montre ni les échanges cycliques, ni la découverte. On raisonne en adresses **MAC**.
- La surveillance tient en un filtre : `pn_dcp.service_id == 4 && pn_dcp.service_type == 0`. C'est l'ordre **Set**, qui change le nom ou l'adresse d'un appareil, **sans mot de passe**.
- Pour le cyclique, un seul octet à lire : l'**état des données**, qui dit si l'émetteur est en marche ou à l'arrêt.

> Le protocole est décrit dans [[PROFINET_fonctionnement]] et [[PROFINET_securite]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Trois familles de trames
| Famille | Dans Wireshark | Transport | Ce qu'on y cherche |
|---|---|---|---|
| Découverte et nommage | `pn_dcp` | Ethernet `0x8892` | Qui cherche, qui **modifie** |
| Données cycliques, alarmes | `pn_rt`, `pn_io` | Ethernet `0x8892` | Marche, arrêt, qualité |
| Connexion, paramétrage, lecture d'identité | `pn_io` sur DCE/RPC | UDP **34964** | Qui prend la main |

**Conséquence :** une capture prise à travers un routeur ne contient **que** la troisième famille. Il faut capturer sur le segment lui-même, avec un port miroir. Voir [[Wireshark_OT_profil_et_methode]].

### Le numéro de trame (*FrameID*)
Les deux premiers octets disent tout du rôle de la trame. Libellés relevés dans TShark, en lui soumettant une trame de chaque plage :

| `pn_rt.frame_id` | Rôle |
|---|---|
| `0x0020`, `0x0080` | Synchronisation d'horloge |
| `0x0100` à `0x0FFF` | Temps réel classe 3 (IRT) |
| `0x8000` à `0xBBFF` | Cyclique classe 1, vers un seul destinataire |
| `0xBC00` à `0xBFFF` | Cyclique classe 1, vers un groupe |
| `0xC000` à `0xFBFF` | Cyclique, autres plages |
| `0xFC01` | **Alarme haute** priorité |
| `0xFE01` | **Alarme basse** priorité |
| `0xFEFC` | DCP : annonce (*Hello*) |
| `0xFEFD` | DCP : **lecture ou modification** (*Get*, *Set*) |
| `0xFEFE` | DCP : recherche, en diffusion |
| `0xFEFF` | DCP : réponse à une recherche |

### L'état des données
Dernier octet utile de chaque trame cyclique. Valeur courante : `0x35`.

| Champ [S1] | 1 | 0 |
|---|---|---|
| `pn_rt.ds_operate` | L'émetteur est **en marche** | Il est **à l'arrêt** |
| `pn_rt.ds_valid` | Données valables | Données à **ignorer** |
| `pn_rt.ds_ok` | Pas de défaut signalé | **Problème** sur la station |
| `pn_rt.ds_primary` | Liaison principale | Liaison de secours |

Un automate mis à l'arrêt **continue d'émettre** : le réseau paraît normal, seul ce bit change. `0x35` devient `0x25`.

### Les services DCP
| `pn_dcp.service_id` | Service | Vigilance |
|---|---|---|
| 3 | *Get* | Lecture |
| **4** | ***Set*** | **Modification** |
| 5 | *Identify* | Recherche ; en rafale : inventaire |
| 6 | *Hello* | Annonce au démarrage |

`pn_dcp.service_type` vaut **0** pour une demande, **1** pour une réponse, 5 pour « non pris en charge » [S2].

**Dans un *Set***, ce que l'on modifie se lit dans l'option :

| Champ présent | Ce qui change |
|---|---|
| `pn_dcp.suboption_ip_ip` | L'**adresse IP** |
| `pn_dcp.suboption_device_nameofstation` | Le **nom** |
| `pn_dcp.suboption_control == 3` | Clignotement, pour repérer l'appareil |
| `pn_dcp.suboption_control == 5` ou `6` | **Retour aux réglages d'usine** |

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout PROFINET | `pn_rt \|\| pn_dcp \|\| pn_io` |
| **Modification d'un appareil** | `pn_dcp.service_id == 4 && pn_dcp.service_type == 0` |
| Changement d'adresse | `pn_dcp.service_id == 4 && pn_dcp.suboption_ip_ip` |
| Changement de nom | `pn_dcp.service_id == 4 && pn_dcp.suboption_device_nameofstation` |
| **Retour usine** ° | `pn_dcp.service_id == 4 && pn_dcp.suboption_control in {5,6}` |
| *Set* venant d'un poste non prévu | `pn_dcp.service_id == 4 && pn_dcp.service_type == 0 && !(eth.src == 00:0c:29:ba:09:ea)` |
| Recherche en diffusion | `pn_rt.frame_id == 0xfefe` |
| Un appareil précis | `pn_dcp.suboption_device_nameofstation == "X208-BORD"` |
| Cyclique † | `pn_rt.frame_id >= 0x8000 && pn_rt.frame_id <= 0xfbff` |
| **Émetteur à l'arrêt** † | `pn_rt.ds_operate == 0` |
| Données non valables ° | `pn_rt.ds_valid == 0` |
| Défaut de station ° | `pn_rt.ds_ok == 0` |
| **Alarmes** † | `pn_rt.frame_id in {0xfc01, 0xfe01}` |
| Connexion à un appareil ° | `pn_io.opnum == 0` |
| **Écriture de paramètres** ° | `pn_io.opnum == 3` |
| Lecture d'identité (I&M) | `pn_io.index >= 0xaff0 && pn_io.index <= 0xafff \|\| pn_io.index == 0xf840` |
| Erreur de paramétrage ° | `pn_io.error_code != 0` |

*° : filtre accepté par TShark, mais aucune trame correspondante dans les captures publiques étudiées. † : vérifié seulement sur des trames fabriquées pour l'essai.*

### Les opérations de `pn_io`
| `pn_io.opnum` | Opération [S3] |
|---|---|
| 0 | *Connect* : prise en main de l'appareil |
| 1 | *Release* : libération |
| 2 | *Read* : lecture |
| **3** | ***Write*** : écriture de paramètres |
| 4 | *Control* : fin de paramétrage, « prêt » |
| 5 | *Read Implicit* : lecture **sans connexion** préalable |

### Commandes prêtes à l'emploi
```bash
# qui parle PROFINET ? (adresses MAC, pas IP)
tshark -n -r f.pcap -Y "pn_rt || pn_dcp" -T fields -e eth.src -e eth.dst | sort | uniq -c | sort -rn

# inventaire : nom, adresse, fabricant, modèle
tshark -n -r f.pcap -Y "pn_dcp.service_type==1" -T fields -e eth.src -e pn_dcp.suboption_device_nameofstation -e pn_dcp.suboption_ip_ip -e pn_dcp.suboption_vendor_id -e pn_dcp.suboption_device_id | sort -u

# noms recherchés en diffusion
tshark -n -r f.pcap -Y "pn_rt.frame_id==0xfefe" -T fields -e pn_dcp.suboption_device_nameofstation | sort | uniq -c

# passages à l'arrêt
tshark -n -r f.pcap -Y "pn_rt.ds_operate==0" -T fields -e frame.time -e eth.src
```

**Volume :** à un cycle de 2 ms, un seul appareil produit **500 trames par seconde** dans chaque sens. Pour une surveillance longue, ne capturer que le reste, avec le filtre de **capture** `ether proto 0x8892 and not (ether[14:2] >= 0x8000 and ether[14:2] < 0xfc00)` °. Attention : si les trames portent une étiquette de VLAN, le décalage change de 4 octets.

## Cas d'usage commentés
### 1. Une adresse IP changée en deux trames
`ChangeIPUsingDCP.pcap` [S5] contient toute la manœuvre :

| Instant | Trame | Lecture |
|---|---|---|
| 0,00 s | *Identify* | Le poste interroge l'appareil |
| 0,04 s | Réponse | « Je suis `X208-BORD`, en `192.168.0.6`, fabricant `0x002a` » |
| **1,42 s** | ***Set*** | « Votre adresse est maintenant `192.168.0.10` » |
| 1,45 s | Réponse | **Accepté** |
| Ensuite | ARP | L'appareil annonce sa **nouvelle** adresse |

Aucune authentification à aucun moment. Pour l'automate qui l'appelait en `192.168.0.6`, l'appareil a **disparu**. Un changement d'adresse légitime se fait depuis la console d'ingénierie, pendant une intervention prévue : hors de ce cadre, c'est une alerte.

**Indice secondaire :** une annonce ARP spontanée depuis un appareil industriel qui n'a pas redémarré. Filtre : `arp.isgratuitous`.

### 2. Des appareils que l'on cherche sans fin
`PROFINET-RT.pcap` [S5] : malgré son nom, la capture ne contient **aucune** donnée temps réel, seulement 14 recherches DCP. Onze équipements demandent `switch1` à `switch7`, `swln3`, `swln4` et `pn-io`, et les premiers recommencent **60 s** plus tard.

| Observation | Lecture |
|---|---|
| Aucune réponse visible | L'appareil est absent, **ou** la réponse, adressée au seul demandeur, n'est pas passée par le point de capture |
| `pn-io` cherché par **deux** équipements | Nom générique, probablement laissé par défaut : risque de **doublon** |

Leçon : la **diffusion** se voit partout, la **réponse** non. Ne pas conclure à une panne sans port miroir.

### 3. Un nom d'appareil qui n'en est pas un
`profinet-wireshark-bug.pcap` [S5] : un appareil s'appelle `%n%n%n`, et ce nom lui est **réécrit** par un *Set*. `%n` est une séquence de format du langage C : placée dans un nom, elle cherche à faire planter le logiciel qui l'affiche. Un nom de station normal contient des lettres, des chiffres, des points et des tirets.

```bash
tshark -n -r f.pcap -Y 'pn_dcp.suboption_device_nameofstation matches "[^A-Za-z0-9.\\-]"' -T fields -e eth.src -e pn_dcp.suboption_device_nameofstation
```
L'outil d'analyse est lui aussi une **cible** : tenir Wireshark à jour, et ouvrir les captures inconnues sur un poste isolé.

### 4. Lire l'identité d'un appareil sans s'y connecter
`profinet.pcap` [S5] : deux trames sur UDP 34964, une *Read Implicit* (`opnum` 5) sur l'index `0xf840`, et sa réponse. L'appareil fournit ses données d'identification à qui les demande, **sans connexion préalable**. Un outil d'inventaire le fait ; un curieux aussi [S9].

### 5. Une capture « PROFINET » qui n'en contient pas
`Profinet_Failed.pcap`, dans la même collection, ne contient **aucune** trame PROFINET. Premier réflexe devant tout fichier : `tshark -n -r f.pcap -q -z io,phs`.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Filtrer sur `ip.addr` | Tout le cyclique et DCP disparaissent | `eth.addr` |
| Capturer derrière un routeur | Rien à voir | Port miroir sur le segment |
| Oublier `service_type == 0` | Demande **et** réponse comptées | Ajouter le critère |
| Croire qu'un trafic cyclique régulier signifie « tout va bien » | Arrêt manqué | Lire `pn_rt.ds_operate` |
| Prendre une recherche sans réponse pour une panne | Fausse alerte | Vérifier le point de capture |
| Prendre le nom de fichier pour son contenu | Analyse hors sujet | `-z io,phs` d'abord |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| Nombreux *Identify* d'un poste nouveau | Découverte de systèmes [S6] |
| *Set* d'adresse, de nom, écriture de paramètres | Modification de paramètres [S7] |
| Appareil renommé ou réadressé, communication coupée | Déni de service [S8] |
| Deux adresses MAC pour un même nom | Interposition possible [S10] |

**Ce que la capture ne dit pas :** le sens des octets cycliques. Wireshark affiche « 40 octets » ; savoir lequel commande la vanne exige le **projet d'automatisme** ou les fichiers GSD.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Segment PROFINET sans prise libre ni poste bureautique | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S11] |
| Alerte sur tout *Set* DCP hors intervention | Renforcé | Avis | — |
| Liste de référence des appareils : MAC, nom, adresse | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S12] |
| Corrélation avec les journaux d'exploitation (R210) | Élevé | Recommandation | [S12] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** aucune capture publique de trafic **cyclique** n'a été trouvée dans les collections consultées. Les filtres marqués † ont été vérifiés sur des trames construites d'après le décodage de Wireshark, pas sur un automate réel.

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : tenir le **journal** des recherches et des modifications DCP.

**Préparation** (Internet nécessaire, captures publiques [S5]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
B=https://github.com/ITI/ICS-Security-Tools/raw/master/pcaps/profinet
for f in PROFINET-RT-DCP/ChangeIPUsingDCP PROFINET-RT-DCP/PROFINET-RT profinet-wireshark-bug; do curl -sLO "$B/$f.pcap"; done
```

**`profinet_journal.py`**, qui s'appuie sur `tshark` [S4]
```python
import subprocess, sys
SV = {"3": "Get", "4": "SET", "5": "Identify", "6": "Hello"}
CT = {"1": "début d'opération", "2": "fin d'opération", "3": "faire clignoter", "4": "réponse", "5": "RETOUR USINE", "6": "RETOUR USINE"}
c = ["frame.time_relative", "eth.src", "eth.dst", "pn_dcp.service_id", "pn_dcp.service_type", "pn_dcp.suboption_device_nameofstation", "pn_dcp.suboption_ip_ip", "pn_dcp.suboption_control", "pn_dcp.suboption_device_id", "pn_dcp.suboption_vendor_id"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "pn_dcp", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    print("==", f); ip = {}
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        t, s, d, sv, ty, nom, adr, ctl, did, vid = l.split("\t"); sv = SV.get(sv, sv); rep = ty != "0"; note = ""
        if nom and not all(x.isalnum() or x in ".-" for x in nom.strip("\x00")): note += "  <- NOM ANORMAL"
        if sv == "SET" and not rep: note += "  <- MODIFICATION" + (f", ancienne adresse {ip[d]}" if adr and d in ip else "")
        if adr: ip[s if rep else d] = adr
        print(f"{float(t):8.2f} s  {s} -> {d}  {sv:8} {'réponse' if rep else 'demande'}" + (f"  nom « {nom} »" if nom else "") + (f"  IP {adr}" if adr else "") + (f"  fabricant {vid} appareil {did}" if vid else "") + (f"  {CT.get(ctl, ctl)}" if ctl and not rep else "") + note)
```

```bash
python3 profinet_journal.py ChangeIPUsingDCP.pcap PROFINET-RT.pcap profinet-wireshark-bug.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== ChangeIPUsingDCP.pcap
    0.00 s  00:0c:29:ba:09:ea -> 08:00:06:93:cf:32  Identify demande
    0.04 s  08:00:06:93:cf:32 -> 00:0c:29:ba:09:ea  Identify réponse  nom « X208-BORD »  IP 192.168.0.6  fabricant 0x002a appareil 0x0a01
    1.42 s  00:0c:29:ba:09:ea -> 08:00:06:93:cf:32  SET      demande  IP 192.168.0.10  <- MODIFICATION, ancienne adresse 192.168.0.6
    1.45 s  08:00:06:93:cf:32 -> 00:0c:29:ba:09:ea  SET      réponse
== PROFINET-RT.pcap
    0.00 s  00:1b:1b:02:9a:c3 -> 01:0e:cf:00:00:00  Identify demande  nom « switch3 »
    1.46 s  00:1b:1b:02:e6:1e -> 01:0e:cf:00:00:00  Identify demande  nom « switch1 »
   10.35 s  00:1b:1b:35:84:10 -> 01:0e:cf:00:00:00  Identify demande  nom « pn-io »
   17.00 s  00:1b:1b:02:e6:0f -> 01:0e:cf:00:00:00  Identify demande  nom « switch4 »
   22.74 s  00:1b:1b:35:84:07 -> 01:0e:cf:00:00:00  Identify demande  nom « pn-io »
   36.76 s  00:1b:1b:02:e6:5a -> 01:0e:cf:00:00:00  Identify demande  nom « switch7 »
   37.42 s  00:1b:1b:47:51:84 -> 01:0e:cf:00:00:00  Identify demande  nom « swln3 »
   39.11 s  00:1b:1b:47:51:6b -> 01:0e:cf:00:00:00  Identify demande  nom « swln4 »
   40.30 s  00:1b:1b:02:e5:2e -> 01:0e:cf:00:00:00  Identify demande  nom « switch6 »
   43.64 s  00:1b:1b:02:e6:d2 -> 01:0e:cf:00:00:00  Identify demande  nom « switch2 »
   47.98 s  00:1b:1b:02:e6:78 -> 01:0e:cf:00:00:00  Identify demande  nom « switch5 »
   60.00 s  00:1b:1b:02:9a:c3 -> 01:0e:cf:00:00:00  Identify demande  nom « switch3 »
   61.46 s  00:1b:1b:02:e6:1e -> 01:0e:cf:00:00:00  Identify demande  nom « switch1 »
   70.35 s  00:1b:1b:35:84:10 -> 01:0e:cf:00:00:00  Identify demande  nom « pn-io »
== profinet-wireshark-bug.pcap
    0.00 s  00:80:c8:38:a4:8b -> 00:02:e3:17:c7:50  Identify demande
    0.00 s  00:02:e3:17:c7:50 -> 00:80:c8:38:a4:8b  Identify réponse  nom « %n%n%n  »  IP 192.168.0.11  fabricant 0x002a appareil 0x0101  <- NOM ANORMAL
    1.08 s  00:80:c8:38:a4:8b -> 00:02:e3:17:c7:50  SET      demande  nom « %n%n%n  »  fin d'opération  <- NOM ANORMAL  <- MODIFICATION
    1.08 s  00:02:e3:17:c7:50 -> 00:80:c8:38:a4:8b  SET      réponse
```

**Questions**
1. Dans la première capture, quelle preuve montre que le changement a été accepté ?
2. Pourquoi les recherches de la deuxième capture partent-elles toutes vers `01:0e:cf:00:00:00` ?
3. Quel réglage du commutateur aurait permis de voir les réponses manquantes ?

*Réponses :* 1. La réponse *Set* de 1,45 s, confirmée par l'annonce ARP de la nouvelle adresse. 2. C'est l'adresse de **groupe** de la recherche DCP : le demandeur ne sait pas encore où est l'appareil. 3. Un **port miroir** : sans lui, on ne reçoit que la diffusion.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[PROFINET_fonctionnement]]
- [[PROFINET_securite]]
- [[Wireshark_S7comm]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - PROFINET Real-Time Protocol*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/p/pn_rt.html
- [S2] *Display Filter Reference - PROFINET DCP*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/p/pn_dcp.html
- [S3] *Display Filter Reference - PROFINET IO*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/p/pn_io.html
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-Security-Tools - pcaps*, GitHub, ITI, version page consultée, 2026-12-29 — https://github.com/ITI/ICS-Security-Tools
- [S6] *Remote System Discovery (T0846)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0846/
- [S7] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S8] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S9] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S10] *Adversary-in-the-Middle (T0830)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0830/
- [S11] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S12] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
