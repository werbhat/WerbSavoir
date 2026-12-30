---
id: SAV-13-092
titre: "Wireshark - IEC 60870-5-104"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - IEC 60870-5-104"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/i/iec60870_104.html
  - titre: "Display Filter Reference - IEC 60870-5-101/104 ASDU"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/i/iec60870_asdu.html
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
  - titre: "Device Restart/Shutdown (T0816)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0816/
  - titre: "Point & Tag Identification (T0861)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0861/
  - titre: "Remote System Information Discovery (T0888)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0888/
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
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wireshark : IEC 60870-5-104

## L'essentiel en 3 lignes
- Trois champs suffisent à comprendre un message : le **type** (quoi), la **cause** (pourquoi), l'**adresse du point** (où).
- Les ordres sont les types **45 à 64** ; ajouter **100** (interrogation), **103** (mise à l'heure) et **105** (réinitialisation).
- « Accepté » ne se lit pas dans la cause seule : une réponse de cause 7 peut porter le bit **négatif**, qui veut dire **refusé**.

> Le protocole est décrit dans [[IEC_104_fonctionnement]] et [[IEC_104_securite]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Deux couches dans Wireshark
| Couche | Filtre | Contenu |
|---|---|---|
| Transport (APCI) [S1] | `iec60870_104` | Numérotation, démarrage, test de liaison |
| Message (ASDU) [S2] | `iec60870_asdu` | Type, cause, station, points |

Dans la colonne *Info*, la flèche donne le sens : `<-` vers la station contrôlée (port 2404), `->` depuis elle.

### Les trames de service
| `iec60870_104.type` | Nature | Rôle |
|---|---|---|
| 0 | **I** | Transporte les données |
| 1 | **S** | Accuse réception |
| 3 | **U** | Gère la liaison |

| `iec60870_104.utype` | Message | Lecture |
|---|---|---|
| `0x01` / `0x02` | `STARTDT` demande / confirmation | **Début** des échanges : un centre prend la main |
| `0x04` / `0x08` | `STOPDT` | Arrêt des échanges |
| `0x10` / `0x20` | `TESTFR` | « Êtes-vous là ? » |

Un `STARTDT` venu d'une adresse nouvelle est l'événement le plus simple à surveiller : **personne ne peut commander sans lui**.

### Les ordres
| Type | Nom | Champ de la valeur | Champ sélection / exécution |
|---|---|---|---|
| 45, 58 | Commande simple | `iec60870_asdu.sco.on` | `iec60870_asdu.sco.se` |
| 46, 59 | Commande double | `iec60870_asdu.dco.on` : 1 ouvert, 2 fermé | `iec60870_asdu.dco.se` |
| 47, 60 | Réglage pas à pas | `iec60870_asdu.rco.up` | `iec60870_asdu.rco.se` |
| 48, 61 | Consigne normalisée | `iec60870_asdu.normval` | `iec60870_asdu.qos.se` |
| 49, 62 | Consigne ajustée | `iec60870_asdu.scalval` | `iec60870_asdu.qos.se` |
| 50, 63 | Consigne à virgule | `iec60870_asdu.float` | `iec60870_asdu.qos.se` |
| 51, 64 | Mot de 32 bits | `iec60870_asdu.bitstring` | — |

Le second numéro est la version **horodatée**. Wireshark affiche *OFF* pour 1 et *ON* pour 2 sur une commande double.

**Sélection puis exécution :** le champ `se` vaut 1 pour la **sélection**, 0 pour l'**exécution**. Une surveillance qui alerte sur les deux compte chaque ordre deux fois ; une surveillance qui ne garde que la sélection **rate** les ordres directs.

### Les causes
| `iec60870_asdu.causetx` | Affichage | Sens |
|---|---|---|
| 1 | *Per/Cyc* | Envoi périodique |
| 3 | *Spont* | Un état a changé |
| 4 | *Init* | La station vient de (re)démarrer |
| 6 / 7 | *Act* / *ActCon* | Demande / réponse |
| 10 | *ActTerm* | Exécution terminée |
| 20 | *Inrogen* | Réponse à l'interrogation générale |
| 44 à 47 | *Uk…* | Type, cause, station ou point **inconnu** |

Le bit `iec60870_asdu.nega` change le sens de la réponse : `ActCon_NEGA` dans la colonne *Info*, soit « **demande refusée** ». Le bit `iec60870_asdu.test` marque un message d'**essai**.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout le protocole | `iec60870_104` |
| **Tous les ordres** | `iec60870_asdu.typeid >= 45 && iec60870_asdu.typeid <= 64 && iec60870_asdu.causetx == 6` |
| Ordres **exécutés**, sélections exclues | `iec60870_asdu.causetx == 6 && (iec60870_asdu.sco.se == 0 \|\| iec60870_asdu.dco.se == 0 \|\| iec60870_asdu.rco.se == 0 \|\| iec60870_asdu.qos.se == 0)` |
| Commande d'un disjoncteur | `iec60870_asdu.typeid in {46,59}` |
| **Ordre refusé** | `iec60870_asdu.causetx == 7 && iec60870_asdu.nega == 1` |
| Point ou station inconnus ° | `iec60870_asdu.causetx >= 44 && iec60870_asdu.causetx <= 47` |
| Interrogation générale | `iec60870_asdu.typeid == 100 && iec60870_asdu.causetx == 6` |
| Mise à l'heure | `iec60870_asdu.typeid == 103` |
| **Réinitialisation** ° | `iec60870_asdu.typeid == 105` |
| Fichiers ° | `iec60870_asdu.typeid >= 120 && iec60870_asdu.typeid <= 127` |
| **Prise de main** | `iec60870_104.utype == 0x01` |
| Prise de main par un inconnu | `iec60870_104.utype == 0x01 && !(ip.src == 10.20.102.1)` |
| Station redémarrée | `iec60870_asdu.typeid == 70` |
| Un point précis | `iec60870_asdu.addr == 10 && iec60870_asdu.ioa == 13` |
| Mesures **non valables** | `iec60870_asdu.siq.iv == 1 \|\| iec60870_asdu.diq.iv == 1 \|\| iec60870_asdu.qds.iv == 1` |
| Messages d'essai | `iec60870_asdu.test == 1` |
| Trames mal formées | `iec60870_104 && _ws.malformed` |
| Authentification (IEC 62351-5) ° | `iec60870_asdu.typeid >= 81 && iec60870_asdu.typeid <= 87` |

*° : filtre accepté par TShark, mais aucune trame correspondante dans les captures étudiées.*

### Commandes prêtes à l'emploi
```bash
# quels types, quelles causes, de qui ?
tshark -n -r f.pcap -Y iec60870_asdu -T fields -E occurrence=f -e ip.src -e iec60870_asdu.typeid -e iec60870_asdu.causetx | sort | uniq -c | sort -rn

# qui prend la main, et quand ?
tshark -n -r f.pcap -Y "iec60870_104.utype==1" -T fields -e frame.time -e ip.src -e ip.dst

# liste des points connus d'une station
tshark -n -r f.pcap -Y "iec60870_asdu.causetx==20" -T fields -e iec60870_asdu.addr -e iec60870_asdu.typeid -e iec60870_asdu.ioa

# protocole sur un autre port
tshark -n -r f.pcap -d tcp.port==12404,iec60870_104
```

### Plusieurs messages par trame
TCP regroupe : une trame peut porter trois messages, avec trois types et trois causes. `-T fields` donne alors `51,51,33` et `7,10,3`. Avec `-E occurrence=f`, on ne voit que le **premier**. Le script de l'exercice les sépare tous.

**Piège des filtres combinés :** `iec60870_asdu.typeid == 45 && iec60870_asdu.causetx == 3` accepte une trame où un message est de type 45 et **un autre** de cause 3. Le filtre porte sur la trame, pas sur le message.

## Cas d'usage commentés
### 1. Une séance de conduite complète
`iec104.pcap` [S5], 145 secondes, le centre `10.20.102.1` et la station `10.20.100.108` :

| Instant | Échange | Lecture |
|---|---|---|
| Début | `TESTFR`, puis `STARTDT` | Le centre prend la main |
| 0,53 s | Type 100, station 10 | Interrogation générale : « donnez-moi tous les états » |
| 4,30 s | Type 45, point 2 | Commande simple, *ON* |
| 4,51 s | Cause 7, puis 10 | Acceptée, puis terminée |
| 12 à 57 s | Types 46 à 51 | Un essai de **chaque** type d'ordre, deux fois |

Quatorze ordres de sept natures en moins d'une minute : aucun opérateur ne travaille ainsi. C'est une **recette** ou un test, et c'est aussi la forme qu'aurait un outil automatique.

### 2. Sélection puis exécution
`090813_diverse.pcap` [S4] montre le même point 4500 visé deux fois en 0,1 s : `se` vaut *True*, puis *False*. Dans la même capture, la commande double du point 4600 est **directe**, sans sélection. Les deux styles coexistent sur une même station : le filtre doit accepter les deux.

Autre particularité : source et destination portent la **même** adresse IP, `10.0.0.10`. Tout filtre sur `ip.src` est inutile ; on se fie au port : `tcp.dstport == 2404` pour les ordres.

### 3. Trois refus, dont un silencieux
`TestDissectIec104.pcap` [S4], station 37133 :

| Point | Demande | Réponse |
|---|---|---|
| 15000 | Commande double | **Négative** |
| 10010 | Commande simple, sélection puis exécution | Acceptée ; un changement d'état suit |
| 22222 | Sélection, avec le bit d'**essai** | **Négative** |
| 33333 | Demande portant elle-même le bit négatif | **Aucune** |

Des numéros de points « ronds » ou répétitifs, refusés l'un après l'autre : quelqu'un **cherche** les points existants. Ici, c'est un test volontaire du décodeur.

### 4. Des trames illisibles
Même capture : Wireshark affiche `<ERR prefix 7 bytes>`, puis `[Malformed Packet]`. La donnée ne commence pas par l'octet de départ attendu, `0x68`. Neuf trames sont mal formées. Causes possibles : essai de robustesse, équipement défaillant, ou autre protocole sur le port 2404. Après plusieurs de ces envois, un nouveau `STARTDT` apparaît : la liaison a dû être **rétablie** [S11].

### 5. Un port source trompeur
`JavaRMI_and_IEC_Misc.pcap` [S4] : le centre se connecte depuis le port **1099**, habituellement celui de Java RMI, vers le 2404. Le nom du fichier vient de là, mais c'est bien de l'IEC 104 : 20 interrogations générales en 30 minutes. Un numéro de port **source** est choisi par le client et ne prouve rien.

Deuxième indice dans ce fichier : `192.168.1.113` ouvre **aussi** une liaison vers la même station. Deux centres pour une station : est-ce la redondance prévue ?

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Lire « cause 7 » comme « accepté » | Refus manqués | Vérifier `iec60870_asdu.nega` |
| Filtrer sur 45 et 46 seulement | Consignes et versions horodatées oubliées | 45 à 64 |
| Compter sélection et exécution | Ordres en double | Champ `se` |
| Afficher la première occurrence | Messages cachés dans la même trame | Traiter toutes les valeurs |
| Confondre type 103 et attaque | Mise à l'heure normale | Vérifier l'émetteur et la fréquence |
| Croire que `ActTerm` prouve la manœuvre | Le retour de position peut manquer | Chercher le changement d'état, cause 3 |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| Types 45 à 47 depuis une source nouvelle | Commande non autorisée [S6] |
| Types 48 à 51, consignes | Modification de paramètres [S7] |
| Type 105 | Redémarrage [S8] |
| Interrogation générale d'un inconnu | Relevé des points [S9] |
| Points essayés l'un après l'autre, refusés | Recherche d'informations [S10] |

Industroyer et Industroyer2 employaient ce protocole : voir [[Attaque_Industroyer]] et [[Attaque_Industroyer2]].

**Ce que la capture ne dit pas :** le nom du point. « Point 13 » n'a de sens qu'avec la **table des points** du poste. La demander avant l'analyse.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Port 2404 ouvert aux seules adresses des centres de conduite | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S12] |
| Alerte sur tout `STARTDT` d'une adresse non prévue | Renforcé | Avis | — |
| Alerte sur les types 105 et sur les refus en série | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S13] |
| Corrélation des ordres avec le journal des opérateurs (R210) | Élevé | Recommandation | [S13] |
| Tunnel chiffré ou TLS vers les postes distants | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** avec TLS (IEC 62351), Wireshark n'affiche plus que la session chiffrée. L'analyse se fait alors sur la station ou au point de déchiffrement.

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : reconstituer la suite **sélection, exécution, réponse**, refus compris.

**Préparation** (Internet nécessaire, captures publiques [S4]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
B=https://github.com/ITI/ICS-Security-Tools/raw/master/pcaps/IEC60870-5-104
for f in TestDissectIec104 090813_diverse; do curl -sLO "$B/$f.pcap"; done
```

**`iec104_journal.py`**, qui s'appuie sur `tshark` [S3]
```python
import subprocess, sys
T = {45: "commande simple", 46: "commande double", 47: "commande de réglage", 48: "consigne normalisée", 49: "consigne ajustée", 50: "consigne flottante", 51: "mot de 32 bits",
     100: "interrogation générale", 101: "interrogation des compteurs", 102: "lecture", 103: "MISE À L'HEURE", 105: "RÉINITIALISATION", 107: "essai"}
T.update({n + 13: T[n] + " horodatée" for n in range(45, 52)})
C = {6: "DEMANDE", 7: "acceptée", 8: "annulation", 9: "annulation acceptée", 10: "terminée", 44: "TYPE INCONNU", 45: "CAUSE INCONNUE", 46: "STATION INCONNUE", 47: "POINT INCONNU"}
c = ["frame.time_relative", "ip.src", "iec60870_asdu.typeid", "iec60870_asdu.causetx", "iec60870_asdu.nega", "iec60870_asdu.addr", "iec60870_asdu.numix", "iec60870_asdu.ioa",
     "iec60870_asdu.sco.se", "iec60870_asdu.dco.se", "iec60870_asdu.rco.se", "iec60870_asdu.qos.se"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "iec60870_asdu.typeid >= 45 && !_ws.malformed", "-T", "fields"] + [x for y in c for x in ("-e", y)]
    print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        t, src, *r = l.split("\t"); ty, ca, ne, ad, nb, io = [x.split(",") for x in r[:6]]; p = 0
        sel = next((x for x in r[6:] if x), "")                             # S/E : sélection ou exécution
        for k in range(len(ty)):                                            # une trame peut porter plusieurs messages
            points = ",".join(io[p:p + int(nb[k])]); p += int(nb[k]); n, cause = int(ty[k]), int(ca[k])
            quoi = "RÉPONSE NÉGATIVE" if cause == 7 and ne[k] == "True" else C.get(cause, cause)
            if cause == 6 and len(ty) == 1 and sel: quoi = "SÉLECTION" if sel == "True" else "EXÉCUTION"
            if n in T: print(f"{float(t):8.2f} s  {src:15} station {ad[k]:>5} point {points:6} {T[n]:29} {quoi}")
```

```bash
python3 iec104_journal.py TestDissectIec104.pcap 090813_diverse.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== TestDissectIec104.pcap
  638.65 s  172.27.248.109  station 37133 point 0      interrogation générale        DEMANDE
  638.66 s  172.27.248.79   station 37133 point 0      interrogation générale        acceptée
  658.69 s  172.27.248.79   station 37133 point 0      interrogation générale        terminée
  704.13 s  172.27.248.109  station 37133 point 15000  commande double               SÉLECTION
  704.16 s  172.27.248.79   station 37133 point 15000  commande double               RÉPONSE NÉGATIVE
  740.38 s  172.27.248.109  station 37133 point 10010  commande simple               SÉLECTION
  740.39 s  172.27.248.79   station 37133 point 10010  commande simple               acceptée
  740.40 s  172.27.248.109  station 37133 point 10010  commande simple               EXÉCUTION
  740.41 s  172.27.248.79   station 37133 point 10010  commande simple               acceptée
  768.49 s  172.27.248.109  station 37133 point 22222  commande simple               SÉLECTION
  768.50 s  172.27.248.79   station 37133 point 22222  commande simple               RÉPONSE NÉGATIVE
  781.49 s  172.27.248.109  station 37133 point 33333  commande simple               SÉLECTION
  802.29 s  172.27.248.109  station 37133 point 0      MISE À L'HEURE                DEMANDE
  802.30 s  172.27.248.79   station 37133 point 0      MISE À L'HEURE                acceptée
== 090813_diverse.pcap
    5.11 s  10.0.0.10       station     3 point 4501   commande simple horodatée     SÉLECTION
    5.16 s  10.0.0.10       station     3 point 4501   commande simple horodatée     acceptée
    5.21 s  10.0.0.10       station     3 point 4501   commande simple horodatée     EXÉCUTION
    5.26 s  10.0.0.10       station     3 point 4501   commande simple horodatée     acceptée
    5.26 s  10.0.0.10       station     3 point 4501   commande simple horodatée     terminée
   43.56 s  10.0.0.10       station     3 point 4500   commande simple               SÉLECTION
   43.60 s  10.0.0.10       station     3 point 4500   commande simple               acceptée
   43.66 s  10.0.0.10       station     3 point 4500   commande simple               EXÉCUTION
   43.70 s  10.0.0.10       station     3 point 4500   commande simple               acceptée
   43.70 s  10.0.0.10       station     3 point 4500   commande simple               terminée
   64.93 s  10.0.0.10       station     3 point 5021   consigne flottante horodatée  SÉLECTION
   64.94 s  10.0.0.10       station     3 point 5021   consigne flottante horodatée  acceptée
   65.03 s  10.0.0.10       station     3 point 5021   consigne flottante horodatée  EXÉCUTION
   65.04 s  10.0.0.10       station     3 point 5021   consigne flottante horodatée  acceptée
   65.04 s  10.0.0.10       station     3 point 5021   consigne flottante horodatée  terminée
   81.46 s  10.0.0.10       station     3 point 5020   consigne flottante            SÉLECTION
   81.46 s  10.0.0.10       station     3 point 5020   consigne flottante            acceptée
   81.56 s  10.0.0.10       station     3 point 5020   consigne flottante            EXÉCUTION
   81.56 s  10.0.0.10       station     3 point 5020   consigne flottante            acceptée
   81.56 s  10.0.0.10       station     3 point 5020   consigne flottante            terminée
   92.27 s  10.0.0.10       station     3 point 5020   consigne flottante            SÉLECTION
   92.27 s  10.0.0.10       station     3 point 5020   consigne flottante            acceptée
   92.37 s  10.0.0.10       station     3 point 5020   consigne flottante            EXÉCUTION
   92.37 s  10.0.0.10       station     3 point 5020   consigne flottante            acceptée
   92.38 s  10.0.0.10       station     3 point 5020   consigne flottante            terminée
   95.49 s  10.0.0.10       station     3 point 0      interrogation générale        DEMANDE
   95.58 s  10.0.0.10       station     3 point 0      interrogation générale        acceptée
   95.58 s  10.0.0.10       station     3 point 0      interrogation générale        terminée
  116.22 s  10.0.0.10       station     3 point 4600   commande double               EXÉCUTION
  116.26 s  10.0.0.10       station     3 point 4600   commande double               acceptée
  116.26 s  10.0.0.10       station     3 point 4600   commande double               terminée
  122.02 s  10.0.0.10       station     3 point 4600   commande double               EXÉCUTION
  122.07 s  10.0.0.10       station     3 point 4600   commande double               acceptée
  122.07 s  10.0.0.10       station     3 point 4600   commande double               terminée
  126.55 s  10.0.0.10       station     3 point 4601   commande double horodatée     SÉLECTION
  126.57 s  10.0.0.10       station     3 point 4601   commande double horodatée     acceptée
  126.65 s  10.0.0.10       station     3 point 4601   commande double horodatée     EXÉCUTION
  126.67 s  10.0.0.10       station     3 point 4601   commande double horodatée     acceptée
  126.67 s  10.0.0.10       station     3 point 4601   commande double horodatée     terminée
  130.46 s  10.0.0.10       station     3 point 4601   commande double horodatée     SÉLECTION
  130.48 s  10.0.0.10       station     3 point 4601   commande double horodatée     acceptée
  130.56 s  10.0.0.10       station     3 point 4601   commande double horodatée     EXÉCUTION
  130.58 s  10.0.0.10       station     3 point 4601   commande double horodatée     acceptée
  130.58 s  10.0.0.10       station     3 point 4601   commande double horodatée     terminée
  144.94 s  10.0.0.10       station     3 point 4821   consigne normalisée horodatée SÉLECTION
  145.01 s  10.0.0.10       station     3 point 4821   consigne normalisée horodatée acceptée
  145.05 s  10.0.0.10       station     3 point 4821   consigne normalisée horodatée EXÉCUTION
  145.10 s  10.0.0.10       station     3 point 4821   consigne normalisée horodatée acceptée
  145.10 s  10.0.0.10       station     3 point 4821   consigne normalisée horodatée terminée
```

**Questions**
1. Dans la première capture, quel point a réellement reçu un ordre d'exécution ?
2. Quels points de la seconde capture sont commandés **sans** sélection préalable ?
3. Pourquoi l'adresse ne permet-elle pas de distinguer le centre de la station dans la seconde ?

*Réponses :* 1. Le point 10010, seul à passer de la sélection à l'exécution. 2. Le point 4600, deux fois. 3. Les deux extrémités portent `10.0.0.10` ; il faut regarder le port 2404.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[IEC_104_fonctionnement]]
- [[IEC_104_securite]]
- [[Wireshark_DNP3]]
- [[Attaque_Industroyer]]
- [[Attaque_Industroyer2]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - IEC 60870-5-104*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/i/iec60870_104.html
- [S2] *Display Filter Reference - IEC 60870-5-101/104 ASDU*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/i/iec60870_asdu.html
- [S3] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S4] *ICS-Security-Tools - pcaps*, GitHub, ITI, version page consultée, 2026-12-29 — https://github.com/ITI/ICS-Security-Tools
- [S5] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S6] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S7] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S8] *Device Restart/Shutdown (T0816)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0816/
- [S9] *Point & Tag Identification (T0861)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0861/
- [S10] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S11] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S12] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S13] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
