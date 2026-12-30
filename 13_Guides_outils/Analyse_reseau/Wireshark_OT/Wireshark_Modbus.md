---
id: SAV-13-087
titre: "Wireshark - Modbus TCP"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - Modbus"
    organisme: Wireshark
    version: "champs jusqu'à 5.0.1"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/m/modbus.html
  - titre: "Display Filter Reference - Modbus/TCP"
    organisme: Wireshark
    version: "champs jusqu'à 5.0.1"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/m/mbtcp.html
  - titre: "MODBUS Application Protocol Specification"
    organisme: Modbus Organization
    version: "V1.1b3"
    date: 2026-12-29
    url: https://www.modbus.org/file/secure/modbusprotocolspecification.pdf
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
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0814/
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
# Wireshark : Modbus TCP

## L'essentiel en 3 lignes
- Modbus est **entièrement lisible** : qui demande, quelle fonction, quel registre, quelle valeur, quelle réponse.
- Trois signaux suffisent à repérer l'essentiel : un **client nouveau**, une **écriture** inattendue, une **salve de refus**.
- Attention à trois angles morts : la fonction `23` écrit aussi, les réponses en erreur n'ont pas de temps de réponse, et l'affichage des réels est trompeur.

> Le protocole est décrit dans [[Modbus_fonctionnement]], sa sécurité dans [[Modbus_securite]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Ce que Wireshark décode
| Couche | Champs | Contenu |
|---|---|---|
| `mbtcp` [S2] | `mbtcp.trans_id`, `mbtcp.prot_id`, `mbtcp.len`, `mbtcp.unit_id` | En-tête : numéro de transaction, protocole (toujours 0), longueur, unité |
| `modbus` [S1] | `modbus.func_code`, `modbus.reference_num`, `modbus.word_cnt`… | La demande ou la réponse |

Une demande et sa réponse se reconnaissent au **port**, pas au contenu :
- `tcp.dstport == 502` : demande, du client vers l'équipement ;
- `tcp.srcport == 502` : réponse.

Sans cette précision, chaque écriture est comptée **deux fois** : l'équipement répète la fonction dans sa réponse.

### Lire une écriture
```text
Modbus
    .000 0110 = Function Code: Write Single Register (6)
    [Request Frame: 66]
    [Time from request: 0.002238000 seconds]
    Reference Number: 5
    Register 5 (UINT16): 11
```
Se lit : « le registre 5 reçoit la valeur 11 ; l'équipement a confirmé en 2,2 ms ». Les lignes entre crochets sont **calculées** par Wireshark : elles ne figurent pas dans la trame.

**Numérotation :** `Reference Number` est l'adresse **transmise**, qui part de 0. Dans la documentation d'un automate, le même registre est souvent noté 6 ou 40006. Vérifier avant d'accuser quelqu'un d'avoir écrit au mauvais endroit.

### Les fonctions
| Code | Nom affiché | Sens | Vigilance |
|---|---|---|---|
| 1, 2, 3, 4 | *Read Coils*, *Discrete Inputs*, *Holding Registers*, *Input Registers* | Lecture | Normale depuis la supervision |
| **5, 6** | *Write Single Coil*, *Single Register* | Écriture d'une valeur | **Ordre** |
| **15, 16** | *Write Multiple Coils*, *Registers* | Écriture de plusieurs valeurs | **Ordre** |
| **21** | *Write File Record* | Écriture dans un fichier | **Ordre**, rare |
| **22** | *Mask Write Register* | Modifie certains bits | **Ordre**, rare |
| **23** | *Read Write Register* | Écrit **et** lit | **Ordre**, souvent oublié dans les filtres |
| 7, 11, 12 | *Read Exception Status*, compteurs | État | Diagnostic |
| **8** | *Diagnostics* | Dépend du sous-code | Voir ci-dessous |
| 17 | *Report Slave ID* | Identité de l'équipement | **Reconnaissance** |
| 43 | *Encapsulated Interface Transport* | Identification, si le type MEI vaut 14 | **Reconnaissance** |
| 90 | *Unity (Schneider)* | Programmation, propre au constructeur | **Critique** hors maintenance |

### Le diagnostic (code 8)
| Sous-code | Nom | Effet [S3] |
|---|---|---|
| 0 | *Return Query Data* | Écho, sans effet |
| **1** | *Restart Communications Option* | Redémarre les communications et remet les compteurs à zéro |
| **4** | *Force Listen Only Mode* | L'équipement n'exécute plus rien et ne répond plus |
| 10 | *Clear Counters* | Efface les compteurs, donc des **indices** |

Selon la spécification, seul le sous-code 1 fait sortir un équipement du mode « écoute seule » [S3]. Ces fonctions visent d'abord les équipements **série**, souvent derrière une passerelle.

### Les refus
Le bit de poids fort du code est à 1 dans la réponse ; Wireshark l'isole dans `modbus.exception_code`.

| Code | Sens | Interprétation fréquente |
|---|---|---|
| 1 | Fonction non prise en charge | Mauvais réglage du client, ou **balayage de fonctions** |
| 2 | Adresse inexistante | Erreur de table, ou **balayage d'adresses** |
| 3 | Valeur ou structure invalide | Requête mal construite |
| 4 | Défaut de l'équipement | Panne à examiner |
| 6 | Équipement occupé | Trop de demandes |
| **10** | Passerelle : chemin indisponible | L'équipement interrogé est une **passerelle** |
| **11** | Passerelle : la cible ne répond pas | Équipement série éteint, ou mauvais numéro d'unité |

Les codes 10 et 11 apprennent aussi quelque chose sur l'architecture : il y a du série derrière.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout Modbus | `modbus` |
| Demandes seules | `modbus && tcp.dstport == 502` |
| **Toutes les écritures** | `modbus.func_code in {5,6,15,16,21,22,23} && tcp.dstport == 502` |
| Écritures venant d'un poste non prévu | `modbus.func_code in {5,6,15,16,21,22,23} && tcp.dstport == 502 && !(ip.src == 10.0.0.9)` |
| Accès à un registre précis, simple | `modbus.reference_num == 5` |
| Valeur d'un registre dans une réponse ou une écriture | `modbus.regnum16 == 5 && modbus.regval_uint16 > 10` |
| Unité précise derrière une passerelle | `mbtcp.unit_id == 10` |
| Refus | `modbus.exception_code` |
| Refus de type « balayage » | `modbus.exception_code in {1,2}` |
| Identification | `modbus.func_code in {17,43}` |
| Mise en écoute seule, redémarrage | `modbus.diagnostic_code in {1,4}` |
| Programmation Schneider | `modbus.func_code == 90` |
| Réponse lente | `modbus.response_time > 0.1` |
| Demande **sans** réponse | Voir le script de l'exercice : comparer demandes et réponses |
| Trafic sur le port 502 qui n'est **pas** du Modbus | `tcp.port == 502 && tcp.len > 0 && !modbus` |
| Modbus sur un autre port, déjà décodé | `modbus && tcp.port != 502` |

**`regnum16` et `regval_uint16` combinés :** les deux conditions portent sur la trame, pas forcément sur le **même** registre. Une réponse de dix registres peut satisfaire l'une avec le registre 5, l'autre avec le registre 9.

### Afficher correctement les valeurs
Un réel occupe **deux registres**. Par défaut, Wireshark montre des entiers de 16 bits. Réglage : Preferences → Protocols → Modbus, *Register Format*, ou en ligne de commande. Même réponse, lue de quatre façons :

| Réglage | Affichage obtenu |
|---|---|
| `UINT16` (défaut) | 16812 et 0 |
| `UINT32` | 1101791232 |
| `IEEE FLT` | **21.5** |
| `MODICON FLT` | 2.35586e-41 : ordre des mots inversé |

```bash
tshark -n -r f.pcap -o "modbus.mbus_register_format:IEEE FLT   " -Y "modbus && tcp.srcport==502" -V -O modbus
```
**Piège vérifié :** dans la version 4.4.19, la valeur doit être complétée par des **espaces jusqu'à 11 caractères**. Sinon, l'option est ignorée **sans message** et l'affichage reste en `UINT16`. Avec l'interface graphique, le problème ne se pose pas. Un nombre absurde comme 2,3 × 10⁻⁴¹ signale un ordre de mots inversé, pas une panne.

### Commandes prêtes à l'emploi
```bash
# qui demande quoi, et combien de fois
tshark -n -r f.pcap -Y "modbus && tcp.dstport==502" -T fields -e ip.src -e ip.dst -e modbus.func_code | sort | uniq -c | sort -rn

# journal des écritures
tshark -n -r f.pcap -Y "modbus.func_code in {5,6,15,16,21,22,23} && tcp.dstport==502" -T fields -e frame.time -e ip.src -e ip.dst -e mbtcp.unit_id -e modbus.func_code -e modbus.reference_num -e modbus.regval_uint16

# les refus, par couple et par motif
tshark -n -r f.pcap -Y modbus.exception_code -T fields -e ip.src -e ip.dst -e modbus.func_code -e modbus.exception_code | sort | uniq -c | sort -rn

# Modbus sur un port inhabituel
tshark -n -r f.pcap -d tcp.port==10502,mbtcp -Y modbus
```

## Cas d'usage commentés
### 1. Un balayage de fonctions
`MODBUS-TestDataPart2.pcap` [S5] : un seul client, une seule cible.

| Observation | Valeur |
|---|---|
| Demandes | 141 |
| Fonctions **différentes** | **128**, soit toutes les valeurs de 0 à 127 |
| Refus | 130 : 104 « fonction », 18 « valeur », 8 « adresse » |
| Taux de refus | **92 %** |

Un client normal utilise deux à cinq fonctions et n'essuie presque aucun refus. Ici, quelqu'un **cherche ce que l'équipement accepte**. Attention : ce balayage contient aussi les fonctions 5, 6, 15 et 16. Un « simple » balayage peut donc **modifier** une valeur si la demande est bien formée.

### 2. Un diagnostic qui fait taire l'équipement
`MODBUS-TestDataPart1.pcap` montre `10.0.0.57` envoyer trois fois « écoute seule » (8/4), trois fois « redémarrage » (8/1) et deux fois « remise à zéro des compteurs » (8/10). Les trois premières demandes sont refusées avec le code **11** : la passerelle n'a pas pu joindre la cible.

Un technicien peut faire cela lors d'un dépannage. Sans intervention prévue, c'est une tentative de **déni de service** [S9], suivie d'un effacement d'indices.

### 3. Une salve réelle, lors d'un salon
Dans la capture 4SICS du 22 octobre 2015 [S6], `192.168.2.166` envoie en quelques minutes près de 50 000 demandes vers trois équipements :

| Équipement | Demandes par fonction | Réponse |
|---|---|---|
| `192.168.88.60` et `.61` | ≈ 8 554 × fonction 1 ; 3 432 × fonction 15 ; 3 432 × fonction 23 | Refus **1** (fonction), sauf quelques lectures |
| `192.168.88.95` | Mêmes volumes | Refus **10** : c'est une **passerelle** |

Les adresses demandées sont révélatrices : 0, 1, 2, puis 65533, 65534, 65535. Personne n'exploite un procédé avec les **valeurs limites** : c'est la signature d'un outil de **test de robustesse** (*fuzzing*).

Dans la même capture, `192.168.2.44` puis `192.168.2.133` envoient à chaque équipement la fonction **17** puis la fonction **43**, à un dixième de seconde d'intervalle. C'est une **découverte** automatisée [S10] [S11]. Filtre : `modbus.func_code in {17,43}`.

### 4. Des réponses « Modbus » qui n'en sont pas
Toujours dans cette capture, `192.168.88.50` renvoie des réponses de fonction **0**, unité **0**, avec des numéros de transaction étranges : `1603`, `544e`, `3a00`. Ces octets ne sont pas aléatoires : l'équipement **recopie** le début de ce qu'il a reçu. `16 03` ouvre un message TLS. Un outil a donc envoyé **d'autres protocoles** sur le port 502 pour identifier le service. La question n'est pas décodée comme Modbus, seule la réponse apparaît : le filtre `modbus` ne montre donc pas tout.

**Filtre à retenir :** `tcp.port == 502 && tcp.len > 0 && !modbus`. Il liste ce qui circule sur le port 502 **sans être** du Modbus reconnu. Dans `MODBUS-TestDataPart1.pcap`, il trouve 16 trames, dont deux de 451 octets : plus que ce qu'un message Modbus TCP peut contenir.

### 5. Le temps de réponse disparaît
Sur les 99 472 trames Modbus de cette capture, **489** seulement portent `modbus.response_time`. Wireshark ne le calcule pas pour les réponses **en exception**. Un graphique de temps de réponse peut donc sembler parfait alors que l'équipement refuse presque tout. Toujours tracer aussi `modbus.exception_code`.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Filtrer `{5,6,15,16}` seulement | La fonction 23, qui écrit, passe inaperçue | Ajouter 21, 22 et 23 |
| Oublier `tcp.dstport == 502` | Écritures comptées deux fois | Préciser le sens |
| `modbus.func_code in {5 6 15 16}` | Filtre refusé | Virgules |
| Confondre adresse transmise et numéro de registre | On accuse le mauvais réglage | Décalage de 1 : comparer à une valeur connue |
| Conclure d'un refus isolé à une attaque | Fausse alerte | Regarder le **taux** et la **variété** des fonctions |
| Surveiller uniquement le temps de réponse | Refus invisibles | Suivre aussi les exceptions |
| Croire l'adresse IP source | Elle peut être usurpée, ou être celle d'une passerelle | Comparer l'adresse MAC, `eth.src`, dans le même réseau |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| Fonctions 17 et 43 sur plusieurs équipements | Découverte de systèmes [S10] et de leurs informations [S11] |
| Écriture depuis un poste non prévu | Message de commande non autorisé [S8] |
| Consigne modifiée, hors plage habituelle | Modification de paramètre [S7] |
| Écoute seule, redémarrages répétés, salve de demandes | Déni de service [S9] |

Le protocole n'ayant **ni authentification ni chiffrement**, une écriture malveillante ressemble trait pour trait à une écriture légitime. Ce qui la trahit est le **contexte** : la source, l'heure, la valeur, la fréquence. Exemple réel : [[Attaque_FrostyGoop]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Liste des clients autorisés, par équipement | Essentiel | Avis | — |
| Port 502 filtré aux limites de zone | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S12] |
| Alerte sur toute écriture venant d'une source nouvelle | Renforcé | Avis | — |
| Alerte sur les fonctions 8, 17, 43 et 90 hors maintenance | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S13] |
| Filtrage par fonction, lecture seule quand c'est possible | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : dire en une commande si une capture Modbus contient un balayage, des écritures ou des diagnostics dangereux.

**Préparation** (Internet nécessaire, captures publiques [S5]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
B=https://github.com/automayt/ICS-pcap/raw/master/MODBUS
for f in MODBUS-TestDataPart1 MODBUS-TestDataPart2; do curl -sLO "$B/$f/$f.pcap"; done
```

**`mb_bilan.py`**, réutilisable sur vos propres captures
```python
import subprocess, sys, collections
def champs(f, filtre, *c):
    a = ["tshark", "-n", "-r", f, "-Y", filtre, "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    return [l.split("\t") for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines()]
ECRIT = {"5", "6", "15", "16", "21", "22", "23"}
for f in sys.argv[1:]:
    dem = champs(f, "modbus && tcp.dstport==502", "ip.src", "ip.dst", "modbus.func_code", "modbus.diagnostic_code")
    rep = champs(f, "modbus && tcp.srcport==502", "ip.dst", "ip.src", "modbus.func_code", "modbus.exception_code")
    print(f"== {f} : {len(dem)} demandes, {len(rep)} réponses")
    par = collections.defaultdict(list); refus = collections.defaultdict(list)
    for s, d, fc, diag in dem: par[s, d].append((fc, diag))
    for s, d, fc, exc in rep: refus[s, d].append(exc)
    for k, v in sorted(par.items()):
        codes = {fc for fc, _ in v}; e = [x for x in refus[k] if x]; taux = 100 * len(e) // max(1, len(refus[k]))
        print(f"{k[0]} -> {k[1]} : {len(v)} demandes, codes différents : {len(codes)}, refus : {taux} %", dict(collections.Counter(e)))
        if len(codes) > 10: print("   BALAYAGE de codes probable")
        elif codes & ECRIT: print("   ÉCRITURES :", dict(collections.Counter(fc for fc, _ in v if fc in ECRIT)))
        for diag, nom in (("4", "MISE EN ÉCOUTE SEULE"), ("1", "REDÉMARRAGE des communications"), ("10", "REMISE À ZÉRO des compteurs")):
            n = sum(x == ("8", diag) for x in v)
            if n and len(codes) <= 10: print(f"   {nom} : {n} fois")
```

```bash
python3 mb_bilan.py MODBUS-TestDataPart1.pcap MODBUS-TestDataPart2.pcap
tshark -n -r MODBUS-TestDataPart1.pcap -Y "modbus.func_code in {5,6,15,16,21,22,23} && tcp.dstport==502"
tshark -n -r MODBUS-TestDataPart1.pcap -Y "modbus.func_code==6" -T fields -e frame.number -e ip.src -e modbus.regnum16 -e modbus.regval_uint16 -e modbus.response_time
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== MODBUS-TestDataPart1.pcap : 18 demandes, 16 réponses
10.0.0.57 -> 10.0.0.3 : 10 demandes, codes différents : 2, refus : 40 % {'11': 4}
   MISE EN ÉCOUTE SEULE : 3 fois
   REDÉMARRAGE des communications : 3 fois
   REMISE À ZÉRO des compteurs : 2 fois
10.0.0.57 -> 10.0.0.8 : 2 demandes, codes différents : 1, refus : 0 % {}
10.0.0.9 -> 10.0.0.3 : 6 demandes, codes différents : 4, refus : 0 % {}
   ÉCRITURES : {'5': 2, '6': 1}
== MODBUS-TestDataPart2.pcap : 141 demandes, 140 réponses
192.168.66.235 -> 166.161.16.230 : 141 demandes, codes différents : 128, refus : 92 % {'1': 104, '3': 18, '2': 8}
   BALAYAGE de codes probable
   60 753.313641     10.0.0.9 → 10.0.0.3     Modbus/TCP 66    Query: Trans:     1; Unit:  10, Func:   5: Write Single Coil
   63 763.126680     10.0.0.9 → 10.0.0.3     Modbus/TCP 66    Query: Trans:     1; Unit:  10, Func:   5: Write Single Coil
   66 801.052545     10.0.0.9 → 10.0.0.3     Modbus/TCP 66    Query: Trans:     1; Unit:  10, Func:   6: Write Single Register
66	10.0.0.9	5	11	
67	10.0.0.3	5	11	0.002238000
```
Le script lit les champs avec `tshark` [S4] et n'a besoin d'aucune bibliothèque.

**Questions**
1. `MODBUS-TestDataPart1` compte 18 demandes pour 16 réponses. Que manque-t-il, et comment le trouver ?
2. Qui écrit dans cette capture, et quoi ?
3. Pourquoi le script compare-t-il le **nombre de fonctions différentes** plutôt que le nombre de demandes ?

*Réponses :* 1. Les deux demandes vers `10.0.0.8` (fonction 43) sont reçues, avec un accusé TCP, mais n'ont **aucune** réponse Modbus : `ip.addr == 10.0.0.8` montre l'échange complet. 2. `10.0.0.9` : deux bobines mises à 0 (n° 2, puis n° 1), puis le registre 5 mis à 11. 3. Une supervision envoie des milliers de demandes, toujours les mêmes ; un balayage se reconnaît à la **variété**.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[Modbus_fonctionnement]]
- [[Modbus_securite]]
- [[Attaque_FrostyGoop]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Guide_TShark]]
- [[Guide_Suricata]]

## Sources
- [S1] *Display Filter Reference - Modbus*, Wireshark, version champs jusqu'à 5.0.1, 2026-12-29 — https://www.wireshark.org/docs/dfref/m/modbus.html
- [S2] *Display Filter Reference - Modbus/TCP*, Wireshark, version champs jusqu'à 5.0.1, 2026-12-29 — https://www.wireshark.org/docs/dfref/m/mbtcp.html
- [S3] *MODBUS Application Protocol Specification*, Modbus Organization, version V1.1b3, 2026-12-29 — https://www.modbus.org/file/secure/modbusprotocolspecification.pdf
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S6] *Capture files from 4SICS Geek Lounge*, Netresec, version page consultée, 2026-12-29 — https://www.netresec.com/?page=PCAP4SICS
- [S7] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S8] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S9] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S10] *Remote System Discovery (T0846)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0846/
- [S11] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S12] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S13] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
