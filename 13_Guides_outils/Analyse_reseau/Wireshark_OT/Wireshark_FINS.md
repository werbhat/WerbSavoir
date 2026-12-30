---
id: SAV-13-098
titre: "Wireshark - FINS (Omron)"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - OMRON FINS Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/o/omron.html
  - titre: "OMRON-FINS"
    organisme: Wireshark Wiki
    version: "page consultée"
    date: 2026-12-29
    url: https://wiki.wireshark.org/OMRON-FINS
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
  - titre: "omron-info - script NSE"
    organisme: Nmap
    version: "page consultée"
    date: 2026-12-29
    url: https://nmap.org/nsedoc/scripts/omron-info.html
  - titre: "omron-info.nse - code source"
    organisme: GitHub, Nmap
    version: "page consultée"
    date: 2026-12-29
    url: https://raw.githubusercontent.com/nmap/nmap/master/scripts/omron-info.nse
  - titre: "Remote System Information Discovery (T0888)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0888/
  - titre: "Program Upload (T0845)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0845/
  - titre: "Program Download (T0843)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0843/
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
  - titre: "Modify Parameter (T0836)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0836/
  - titre: "Data Destruction (T0809)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0809/
  - titre: "Indicator Removal on Host (T0872)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0872/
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
# Wireshark : FINS (Omron)

## L'essentiel en 3 lignes
- FINS est le protocole des automates **Omron**, sur UDP ou TCP **9600**. Filtre Wireshark : **`omron`**.
- Une réponse porte le **même code** que sa commande : `omron.icf.dtb` les distingue (0 commande, 1 réponse).
- Les ordres : écriture mémoire **`0102`**, programme **`0307`**, marche et arrêt **`0401`** et **`0402`**, forçage **`2301`**.

> Le protocole est présenté dans [[Autres_protocoles_constructeurs]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Deux transports
| Transport | Particularité |
|---|---|
| **UDP** 9600 [S2] | Une commande par datagramme, sans connexion |
| **TCP** 9600 | Un en-tête de plus, qui commence par les lettres `FINS`, et un échange de numéros de **nœud** avant la première commande |

En TCP, l'ouverture se lit ainsi dans `omron_test.pcap` [S4] :

| Trame | Sens | Contenu |
|---|---|---|
| 6 | Client → automate | « Quel est mon numéro de nœud ? » |
| 7 | Automate → client | Client : 251, automate : 200 |
| 8 | Client → automate | Première commande |

### L'en-tête
| Champ [S1] | Contenu |
|---|---|
| **`omron.icf.dtb`** | **0 : commande, 1 : réponse** |
| `omron.sna`, `omron.sa1`, `omron.sa2` | Réseau, nœud, unité de l'**émetteur** |
| `omron.dna`, `omron.da1`, `omron.da2` | Réseau, nœud, unité du **destinataire** |
| `omron.sid` | Numéro qui associe commande et réponse |
| **`omron.command`** | Code de la commande |
| `omron.response.code` | 0 : accepté ; sinon, motif du refus |

Ces adresses sont **déclarées** par l'émetteur. Elles servent à router, pas à prouver une identité. Elles permettent aussi d'atteindre un automate situé **derrière** un autre : l'adresse IP visée n'est pas toujours celle de la machine commandée. Comparer `omron.dna` et `omron.da1`.

### Les commandes
Codes affichés par Wireshark [S1] :

| Code | Commande | Vigilance |
|---|---|---|
| `0101`, `0104` | Lecture mémoire | Normal : la supervision |
| **`0102`** | **Écriture mémoire** | Ordre ; normal **depuis la supervision** seulement |
| **`0103`**, `0105` | Remplissage, copie de mémoire | Rare |
| `0201` / **`0202`** / **`0203`** | Paramètres : lecture / **écriture** / **effacement** | Configuration |
| `0304`, **`0305`** | Protection du programme : pose, **levée** | Mot de passe **en clair** |
| `0306` / **`0307`** / **`0308`** | Programme : lecture / **écriture** / **effacement** | **Critique** |
| **`0401`** / **`0402`** / **`0403`** | **Marche** / **arrêt** / **remise à zéro** | **Critique** |
| `0501`, `0502` | Modèle, configuration | Inventaire |
| `0601` | État de l'automate | Normal |
| `0701` / **`0702`** | Horloge : lecture / **réglage** | Fausse les journaux |
| **`0c01`**, **`0c02`**, `0c03` | Droit d'accès : prise, **prise forcée**, libération | Évince un autre poste |
| `2101`, `2102`, **`2103`** | Erreurs : effacement, lecture, **effacement du journal** | Disparition de traces |
| `2201` à `220a` | Fichiers de la carte mémoire, dont **`2204`** formatage | Suivant le cas |
| **`2301`**, `2302` | **Forçage** d'un bit, fin de forçage | Passe outre le programme |

`omron.mode_code` précise la commande `0401` : 1 débogage, **2 moniteur** (modification en ligne possible), **4 marche**.

### Les codes de réponse utiles
| `omron.response.code` | Sens |
|---|---|
| `0x0000` | Accepté |
| `0x0401` | Commande inconnue |
| `0x1101` à `0x1104` | Adresse ou zone inexistante |
| **`0x2002`**, **`0x2102`** | Donnée **protégée** |
| `0x2101` | Lecture seule |
| `0x2201` à `0x2208` | Mode incorrect pour cette commande |
| **`0x2602`** | **Mauvais mot de passe** |
| `0x2604` | Zone protégée |

Des refus `2002`, `2102` ou `2602` répétés depuis un même poste : quelqu'un **essaie**.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout FINS | `omron` |
| Commandes seulement | `omron.icf.dtb == 0` |
| **Écriture mémoire** | `omron.icf.dtb == 0 && omron.command in {0x0102,0x0103,0x0105}` |
| **Marche, arrêt, remise à zéro** | `omron.icf.dtb == 0 && omron.command in {0x0401,0x0402,0x0403}` |
| **Programme écrit ou effacé** | `omron.icf.dtb == 0 && omron.command in {0x0307,0x0308}` |
| Programme lu | `omron.icf.dtb == 0 && omron.command == 0x0306` |
| Paramètres modifiés | `omron.icf.dtb == 0 && omron.command in {0x0202,0x0203,0x0221}` |
| **Protection levée** | `omron.icf.dtb == 0 && omron.command == 0x0305` |
| **Mot de passe visible** | `omron.password` |
| **Forçage** | `omron.icf.dtb == 0 && omron.command in {0x2301,0x2302}` |
| Droit d'accès pris de force | `omron.icf.dtb == 0 && omron.command == 0x0c02` |
| Horloge réglée | `omron.icf.dtb == 0 && omron.command == 0x0702` |
| Traces effacées | `omron.icf.dtb == 0 && omron.command in {0x2101,0x2103}` |
| Inventaire | `omron.icf.dtb == 0 && omron.command == 0x0501` |
| **Refus** | `omron.icf.dtb == 1 && omron.response.code != 0` |
| Mauvais mot de passe | `omron.response.code == 0x2602` |
| Ouverture en TCP | `tcp.payload[0:4] == 46:49:4e:53` |
| FINS hors du port usuel ° | `omron && !(udp.port == 9600 \|\| tcp.port == 9600)` |

*Les filtres d'ordres sont vérifiés sur `omron.pcap`, une capture publique **fabriquée** : voir le cas n° 2. ° : filtre accepté par TShark, aucune trame correspondante. La remise à zéro `0403` n'apparaît dans aucune capture étudiée.*

### Lire une écriture
Trame 20 de `omron.pcap` [S5] :

| Champ | Valeur | Lecture |
|---|---|---|
| `omron.memory.area.read` | `0x00` | Zone visée ; le champ s'appelle `read` même pour une écriture |
| `omron.memory.address` | `0xcccc` | Adresse du mot |
| `omron.memory.address.bits` | `0xcc` | Bit dans le mot |
| `omron.memory.numitems` | 1 | Quantité |
| `omron.command.data` | `414243444546` | Valeur écrite |

Les données ne correspondent pas à la quantité annoncée : signe d'une trame fabriquée. Sur une vraie écriture, comparer ces deux valeurs est un bon réflexe.

### Commandes prêtes à l'emploi
```bash
# qui envoie quelles commandes à qui ?
tshark -n -r f.pcap -Y "omron.icf.dtb==0" -T fields -e ip.src -e ip.dst -e omron.da1 -e omron.command | sort | uniq -c | sort -rn

# journal des écritures mémoire : zone, adresse, quantité, valeur
tshark -n -r f.pcap -Y "omron.icf.dtb==0 && omron.command==0x0102" -T fields -e frame.time -e ip.src -e ip.dst -e omron.memory.area.read -e omron.memory.address -e omron.memory.numitems -e omron.command.data

# refus, regroupés par motif
tshark -n -r f.pcap -Y "omron.icf.dtb==1 && omron.response.code!=0" -T fields -e ip.src -e omron.command -e omron.response.code | sort | uniq -c | sort -rn

# modèles annoncés
tshark -n -r f.pcap -Y "omron.controller.model" -T fields -e ip.src -e omron.controller.model | sort -u
```

## Cas d'usage commentés
### 1. La signature d'un outil public
`omron_test.pcap` [S4], 18 trames, un poste `10.1.1.173` et un automate `10.1.1.164` :

| Instant | Trames | Lecture |
|---|---|---|
| 0 s | 1, 2 | Ouverture TCP jamais terminée : essai de port |
| 0,15 à 0,73 s | 3 à 12 | Connexion, numéros de nœud, lecture `0501`, fermeture |
| 20,7 s | 15, 16 | Deux datagrammes UDP **vides** |
| 20,9 s | 17, 18 | La même lecture, en UDP |

L'automate a répondu `CP1L-EL20DR-D` : son **modèle**, sans aucun mot de passe [S8].

Deux valeurs trahissent l'outil : le nœud émetteur `0x63` en UDP et le numéro `0xef`. Ce sont celles que le script `omron-info` de Nmap [S6] écrit **en dur** dans son code [S7]. Filtre :

`omron.sa1 == 0x63 && omron.sid == 0xef`

**Prudence :** une telle signature **suggère** un outil, elle ne prouve pas qui l'utilise. Un inventaire autorisé produit les mêmes trames. Demander d'abord s'il y en avait un ce jour-là.

### 2. Le catalogue impossible
`omron.pcap` [S5] contient 245 trames : lecture du programme, effacement, arrêt, formatage, forçage… On croirait une attaque dévastatrice. Quatre indices disent le contraire :

| Indice | Ce qu'il montre |
|---|---|
| 245 trames en **5 millisecondes** | Aucun automate ne répond à ce rythme |
| Commandes **et** réponses dans le **même sens**, de `10.4.14.102` | Personne ne dialogue |
| Le même `omron.sid` partout | Rien ne relie une réponse à une commande |
| Des valeurs comme `ABCDEF`, `PASS`, `0xcccc` | Du remplissage |

C'est un jeu d'essai pour le décodeur, qui passe en revue chaque commande. Utile pour **tester ses filtres**, trompeur pour s'entraîner à l'analyse. Avant de conclure à une attaque, vérifier que la capture est **vraisemblable** : durée, sens, réponses.

Elle montre aussi pourquoi le port ne suffit pas à séparer commandes et réponses : ici, tout va vers 9600. Seul `omron.icf.dtb` est juste.

### 3. Le mot de passe qui protège… et se lit
Trames 34 et 35 : la protection du programme (`0304`) et sa levée (`0305`) transportent le mot de passe en clair, dans `omron.password`. Quiconque écoute au moment d'une intervention légitime l'obtient. Cette protection évite l'**erreur** ; elle n'arrête pas un attaquant présent sur le réseau.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Filtrer `fins` | `"fins" is not a valid protocol or protocol field` | Le nom est `omron` |
| Oublier `omron.icf.dtb == 0` | Réponses comptées comme des ordres : 7 au lieu de 5 pour marche et arrêt | Toujours l'ajouter |
| Écrire `omron.command == 0102` | Aucune trame : ce n'est pas lu en hexadécimal | Préfixe : `0x0102` |
| Se fier au numéro de nœud pour identifier un poste | Valeur déclarée, donc falsifiable | Adresses IP et MAC, puis journal du commutateur |
| Croire que l'automate visé est celui de l'adresse IP | Mauvaise machine | Lire `omron.dna` et `omron.da1` |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| `0501` d'un poste inconnu | Recherche d'informations [S8] |
| `0306` | Copie du programme [S9] |
| `0307` | Programme remplacé [S10] |
| `0401`, `0402`, `0403` | Changement de mode [S11] |
| `0102` hors supervision, `2301` | Commande non autorisée [S12] |
| `0202`, `0221` | Modification de paramètres [S13] |
| `0308`, `2204`, `2205` | Destruction de données [S14] |
| `2103` | Effacement de traces [S15] |

**Ce que la capture ne dit pas :** ce que commande le mot écrit. Il faut la **table des variables** du projet de l'automate. Sans elle, une écriture est un fait, pas encore une conséquence.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Port 9600 ouvert seulement à la supervision et au poste d'ingénierie, en UDP **et** en TCP | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S16] |
| Protection en écriture réglée sur l'automate, si le modèle la propose | Renforcé | Avis | — |
| Alerte sur `0307`, `0308`, `0401` à `0403` et `2301` | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S17] |
| Corrélation avec les journaux d'exploitation (R210) | Élevé | Recommandation | [S17] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les captures publiques étudiées sont une reconnaissance et un jeu d'essai. Aucune ne montre une production normale : la **référence** est à construire sur ses propres équipements.

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : séparer lectures et ordres, et juger de la **vraisemblance** d'une capture.

**Préparation** (Internet nécessaire, captures publiques [S4] [S5]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
curl -sLO https://github.com/ITI/ICS-Security-Tools/raw/master/pcaps/omron/omron_test.pcap
curl -sLO "https://github.com/automayt/ICS-pcap/raw/master/FINS%20(OMRON)/omron/omron.pcap"
```

**`fins_journal.py`**, qui s'appuie sur `tshark` [S3]
```python
import collections, subprocess, sys
CRIT = {0x0102: "ÉCRITURE mémoire", 0x0103: "REMPLISSAGE mémoire", 0x0105: "copie de mémoire", 0x0202: "ÉCRITURE paramètres", 0x0203: "EFFACEMENT paramètres", 0x0221: "écriture table de liaison",
        0x0304: "protection du programme", 0x0305: "PROTECTION LEVÉE", 0x0307: "ÉCRITURE programme", 0x0308: "EFFACEMENT programme", 0x0401: "MISE EN MARCHE", 0x0402: "ARRÊT", 0x0403: "REMISE À ZÉRO",
        0x0702: "réglage de l'horloge", 0x0c01: "prise du droit d'accès", 0x0c02: "PRISE FORCÉE du droit d'accès", 0x2101: "effacement des erreurs", 0x2103: "EFFACEMENT du journal", 0x2203: "écriture de fichier",
        0x2204: "FORMATAGE carte mémoire", 0x2205: "effacement de fichier", 0x2301: "FORÇAGE", 0x2302: "fin de forçage"}
MODE = {0x01: " en mode débogage", 0x02: " en mode moniteur", 0x04: " en mode marche"}
c = ["frame.number", "ip.src", "ip.dst", "omron.icf.dtb", "omron.command", "omron.response.code", "omron.sa1", "omron.da1", "omron.mode_code", "omron.password", "omron.controller.model"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "omron.command", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    par, nb, rep, mod, ech = collections.OrderedDict(), 0, 0, set(), []; print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        n, s, d, dtb, cmd, code, sa, da, mode, mdp, modele = l.split("\t"); cmd = int(cmd, 0)
        if int(dtb, 0):
            rep += 1
            if code and int(code, 0): ech.append(f"trame {n} : commande {cmd:04x} refusée, code {code}")
            if modele: mod.add(f"{s} : {modele.strip()}")
            continue
        nb += 1; txt = CRIT.get(cmd)
        if txt: par.setdefault((s, d, int(sa, 0), int(da, 0), f"{cmd:04x} {txt}" + (MODE.get(int(mode, 0), "") if mode and cmd == 0x401 else "") + (f", mot de passe « {mdp} » visible" if mdp else "")), []).append(n)
    print(f"{nb} commandes, {rep} réponses, {sum(map(len, par.values()))} commandes sensibles")
    for (s, d, sa, da, t), tr in par.items(): print(f"   {s} (noeud {sa}) -> {d} (noeud {da})  {t}  [trame {', '.join(tr)}]")
    for x in sorted(mod): print("   modèle annoncé par", x)
    for x in ech[:3]: print("  ", x)
    if len(ech) > 3: print(f"   ... et {len(ech) - 3} autres refus")
```

```bash
python3 fins_journal.py omron_test.pcap omron.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== omron_test.pcap
2 commandes, 2 réponses, 0 commandes sensibles
   modèle annoncé par 10.1.1.164 : CP1L-EL20DR-D
== omron.pcap
93 commandes, 152 réponses, 30 commandes sensibles
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0102 ÉCRITURE mémoire  [trame 20]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0103 REMPLISSAGE mémoire  [trame 21]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0105 copie de mémoire  [trame 24]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0202 ÉCRITURE paramètres  [trame 30]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0221 écriture table de liaison  [trame 32]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0203 EFFACEMENT paramètres  [trame 33]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0304 protection du programme, mot de passe « PASS » visible  [trame 34]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0305 PROTECTION LEVÉE, mot de passe « PASS » visible  [trame 35]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0307 ÉCRITURE programme  [trame 37]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0308 EFFACEMENT programme  [trame 38]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0401 MISE EN MARCHE en mode débogage  [trame 39]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0401 MISE EN MARCHE en mode moniteur  [trame 40]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0401 MISE EN MARCHE en mode marche  [trame 41]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0401 MISE EN MARCHE  [trame 42]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0402 ARRÊT  [trame 43]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0702 réglage de l'horloge  [trame 54, 55]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0c01 prise du droit d'accès  [trame 62]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  0c02 PRISE FORCÉE du droit d'accès  [trame 63]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  2101 effacement des erreurs  [trame 65, 66, 67]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  2103 EFFACEMENT du journal  [trame 69]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  2203 écriture de fichier  [trame 72]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  2204 FORMATAGE carte mémoire  [trame 73]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  2205 effacement de fichier  [trame 74, 75]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  2301 FORÇAGE  [trame 87, 88]
   10.4.14.102 (noeud 0) -> 10.130.130.130 (noeud 0)  2302 fin de forçage  [trame 89]
   modèle annoncé par 10.4.14.102 : AAAAAAAAAAAAAAAAAAAA
   trame 95 : commande 0101 refusée, code 0x0001
   trame 96 : commande 0101 refusée, code 0x0101
   trame 97 : commande 0101 refusée, code 0x0102
   ... et 81 autres refus
```

**Questions**
1. La première capture ne contient aucune commande sensible. Est-elle pour autant sans intérêt ?
2. Dans la seconde, quel poste annonce le modèle, et pourquoi est-ce anormal ?
3. Le bilan montre plus de réponses que de commandes : est-ce possible dans un vrai dialogue ?

*Réponses :* 1. Non : c'est une reconnaissance, l'automate a livré son modèle. 2. `10.4.14.102`, celui qui envoie aussi les commandes : un même poste ne peut pas être client et automate de lui-même. 3. Non : une commande reçoit au plus une réponse ; la capture est fabriquée.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[Autres_protocoles_constructeurs]]
- [[Wireshark_S7comm]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - OMRON FINS Protocol*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/o/omron.html
- [S2] *OMRON-FINS*, Wireshark Wiki, version page consultée, 2026-12-29 — https://wiki.wireshark.org/OMRON-FINS
- [S3] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S4] *ICS-Security-Tools - pcaps*, GitHub, ITI, version page consultée, 2026-12-29 — https://github.com/ITI/ICS-Security-Tools
- [S5] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S6] *omron-info - script NSE*, Nmap, version page consultée, 2026-12-29 — https://nmap.org/nsedoc/scripts/omron-info.html
- [S7] *omron-info.nse - code source*, GitHub, Nmap, version page consultée, 2026-12-29 — https://raw.githubusercontent.com/nmap/nmap/master/scripts/omron-info.nse
- [S8] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S9] *Program Upload (T0845)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0845/
- [S10] *Program Download (T0843)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0843/
- [S11] *Change Operating Mode (T0858)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0858/
- [S12] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S13] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S14] *Data Destruction (T0809)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0809/
- [S15] *Indicator Removal on Host (T0872)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0872/
- [S16] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S17] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
