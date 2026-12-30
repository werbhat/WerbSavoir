---
id: SAV-13-088
titre: "Wireshark - Siemens S7comm"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - S7 Communication"
    organisme: Wireshark
    version: "champs jusqu'à 5.0.1"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/s/s7comm.html
  - titre: "Display Filter Reference - ISO 8073/X.224 COTP"
    organisme: Wireshark
    version: "champs jusqu'à 5.0.1"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/c/cotp.html
  - titre: "RFC 1006 - ISO Transport Service on top of the TCP"
    organisme: IETF
    version: "STD 35"
    date: 2026-12-29
    url: https://www.rfc-editor.org/rfc/rfc1006.txt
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
  - titre: "Program Upload (T0845)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0845/
  - titre: "Detect Operating Mode (T0868)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0868/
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
# Wireshark : Siemens S7comm

## L'essentiel en 3 lignes
- S7comm classique se lit très bien : lecture, écriture, **chargement de programme**, **arrêt**, mise à l'heure, envoi de mot de passe.
- Le port 102 est **partagé**, et les automates récents parlent **S7comm-plus**, que Wireshark ne décode pas : l'absence de S7comm ne signifie pas l'absence d'échange.
- Lors d'un chargement, c'est **l'automate qui réclame** les blocs : filtrer le seul sens « poste vers automate » fait perdre la moitié de l'histoire.

> Le protocole est décrit dans [[S7comm_fonctionnement]], sa sécurité dans [[S7comm_securite]].

## Fonctionnement
### L'empilement
```text
Ethernet / IP / TCP port 102
   TPKT                       03 00 + longueur
      COTP                    connexion, puis données
         S7comm               0x32 …     → décodé
         S7comm-plus          0x72 …     → « COTP » seulement
```
Le port 102 est celui du transport ISO sur TCP, défini par la RFC 1006 [S3]. D'autres protocoles l'utilisent, dont MMS, employé par l'IEC 61850. Le filtre `tcp.port == 102` ne suffit donc pas à conclure « Siemens ».

### Les trois étapes d'une session
| Étape | Filtre | À relever |
|---|---|---|
| 1. Connexion COTP | `cotp.type == 0x0e` | Les **TSAP** source et destination [S2] |
| 2. Ouverture S7 | `s7comm.param.func == 0xf0` | La taille négociée des messages |
| 3. Échanges | `s7comm` | Lectures, écritures, gestion |

| TSAP de destination observé | Capture | Lecture |
|---|---|---|
| `0102` | Bibliothèque libnodave | Deux octets : type de liaison, puis châssis et emplacement |
| `0103` | Chargement avec mot de passe | Idem |
| `SIMATIC-ROOT-HMI` | Pupitre et S7-1200 | Du **texte** : automate récent, donc S7comm-plus probable |

### Le type de message (ROSCTR)
| Valeur | Nom | Sens |
|---|---|---|
| 1 | *Job* | Demande |
| 2 | *Ack* | Accusé sans données |
| 3 | *Ack_Data* | Réponse avec données |
| 7 | *Userdata* | Fonctions système : état, blocs, heure, sécurité |

### Les fonctions, dans les messages *Job*
| Code | Nom affiché | Vigilance |
|---|---|---|
| `0x04` | *Read Var* | Normale depuis la supervision |
| **`0x05`** | *Write Var* | **Ordre** |
| **`0x1a`, `0x1b`, `0x1c`** | *Request download*, *Download block*, *Download ended* | **Chargement de programme** |
| **`0x1d`, `0x1e`, `0x1f`** | *Start upload*, *Upload*, *End upload* | **Lecture** du programme : vol possible |
| **`0x28`** | *PI-Service* | Dépend du nom : activation d'un bloc (`_INSE`), démarrage… |
| **`0x29`** | *PLC Stop* | **Arrêt** |
| `0xf0` | *Setup communication* | Début de session |

### Les fonctions système, dans les messages *Userdata*
Elles **n'apparaissent pas** dans `s7comm.param.func`, qui vaut `0x00` : il faut lire le groupe et la sous-fonction.

| Groupe | Sous-fonction | Contenu |
|---|---|---|
| 2 | 1, 4 | Lecture **cyclique** : l'automate envoie sans être redemandé |
| 3 | 1, 2, 3 | Liste des blocs, informations sur un bloc |
| 4 | 1 | Lecture d'une liste d'état système (SZL) : modèle, version, mode |
| **5** | **1** | Envoi d'un **mot de passe** |
| 7 | 1 | Lecture de l'heure |
| **7** | **2** | **Mise à l'heure** |

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout S7comm classique | `s7comm` |
| Demandes seules | `s7comm.header.rosctr == 1` |
| **Écritures** | `s7comm.param.func == 0x05 && s7comm.header.rosctr == 1` |
| **Chargement et activation de programme** | `s7comm.param.func in {0x1a,0x1b,0x1c,0x28}` |
| Lecture du programme | `s7comm.param.func in {0x1d,0x1e,0x1f}` |
| **Arrêt** | `s7comm.param.func == 0x29` |
| Nom du service de programme | `s7comm.param.pistart.servicename` |
| **Mise à l'heure** | `s7comm.param.userdata.funcgroup == 7 && s7comm.param.userdata.subfunc == 2` |
| **Envoi de mot de passe** | `s7comm.param.userdata.funcgroup == 5` |
| Inventaire des blocs | `s7comm.param.userdata.funcgroup == 3` |
| Lecture d'état et d'identité | `s7comm.data.userdata.szl_id` |
| Modèle de l'automate | `s7comm.data.userdata.szl_id == 0x0011 \|\| s7comm.data.userdata.szl_id == 0x001c` |
| Mode RUN ou STOP | `s7comm.data.userdata.szl_id == 0x0424` |
| Accès à un bloc de données | `s7comm.param.item.db == 1` |
| Accès aux **sorties** | `s7comm.param.item.area == 0x82` |
| Réponse en erreur | `s7comm.header.errcls != 0` |
| Nouvelle connexion | `cotp.type == 0x0e` |
| Trafic du port 102 **non** décodé en S7comm | `cotp.type == 0x0f && tcp.len > 7 && !s7comm` |
| **S7comm-plus** | `cotp && tcp.payload[7] == 0x72` |

Les noms de champs viennent de la référence officielle [S1].

**Le piège du décimal :** `tcp.payload[7] == 72` renvoie **zéro** trame, car `72` est lu en base 10. Sur la même capture, `== 0x72` en trouve **24**.

### Zones mémoire
| Code | Zone |
|---|---|
| `0x81` | Entrées (I) |
| **`0x82`** | **Sorties (Q)** |
| `0x83` | Mémentos (M) |
| `0x84` | Blocs de données (DB) |
| `0x1c`, `0x1d` | Compteurs, temporisations |

### Adressage symbolique des S7-1200 et S7-1500
Un accès peut être décrit de deux façons :

| `s7comm.param.item.syntaxid` | Contenu | Ce que l'on voit |
|---|---|---|
| `0x10` (*S7ANY*) | Zone, bloc, adresse | `M 0.0 BYTE 4` : tout est clair |
| `0xb2` (*1200SYM*) | Zone et identifiant interne | `1200 symbolic address - Accessing Flags (M)` : **pas d'adresse** |

Dans le second cas, les champs `item.db`, `item.area` et `item.address` sont **vides**. Un filtre `s7comm.param.item.db == 1` ne trouvera donc rien, sans avertir. Seul le projet TIA Portal permet de relier l'identifiant à une variable.

### Commandes prêtes à l'emploi
```bash
# qui fait quoi, et combien de fois
tshark -n -r f.pcap -Y "s7comm.header.rosctr==1" -T fields -e ip.src -e ip.dst -e s7comm.param.func | sort | uniq -c | sort -rn

# journal des écritures : heure, source, valeur
tshark -n -r f.pcap -Y "s7comm.param.func==0x05 && s7comm.header.rosctr==1" -T fields -e frame.time -e ip.src -e s7comm.param.item.db -e s7comm.param.item.address.byte -e s7comm.resp.data

# identité de l'automate, telle qu'il la déclare
tshark -n -r f.pcap -Y "s7comm.data.userdata.szl_id==0x001c" -V -O s7comm | grep -iE "name|MlfB"

# y a-t-il du S7comm-plus ?
tshark -n -r f.pcap -Y "cotp && tcp.payload[7] == 0x72" | wc -l
```

## Cas d'usage commentés
### 1. Un chargement de bloc, étape par étape
`4-S7comm-Download-DB1-with-password-request.pcap` [S5] :

| Instant | Émetteur | Événement |
|---|---|---|
| 0,015 s | Poste | Ouverture de session, lecture de l'état et de la liste des blocs |
| 0,163 s | Poste | Informations sur le bloc `DB 1` : l'automate répond par l'erreur `0xd209` |
| *6 secondes* | – | **Un humain** saisit un mot de passe |
| 6,213 s | Poste | Envoi du **mot de passe** |
| 6,225 s | Poste | Demande de chargement de `DB1` |
| 6,236 s | **Automate** | « Envoie-moi le bloc » |
| 6,245 s | **Automate** | « Chargement terminé » |
| 6,245 s | Poste | *PI-Service* `_INSE` : le bloc devient **actif** |

Trois enseignements :
- Entre la demande et l'activation, il s'écoule **20 millisecondes**. Aucune réaction humaine n'est possible : la protection doit être **en amont**.
- C'est l'automate qui envoie les messages `0x1b` et `0x1c`. `tcp.dstport == 102 && s7comm.param.func == 0x1b` ne montre que les données renvoyées par le poste, sans la demande.
- `_INSE` signe la modification effective. Un chargement sans `_INSE` n'est pas encore actif.

### 2. Un mot de passe dans la capture
Le message de la trame 57 contient le mot de passe sur 8 octets, visibles dans le champ *Data*. Ils sont **transformés, pas chiffrés** : aucune clé n'intervient dans l'échange. Considérer ce mot de passe comme **divulgué** dès que la capture sort d'un cercle restreint : protéger le fichier, et changer le mot de passe si le fichier a circulé.

### 3. Une mise à l'heure
`s7comm_reading_setting_plc_time.pcap` : le poste lit l'heure trois fois, puis la modifie à 5,868 s. La nouvelle valeur est lisible, `Aug 20, 2014 11:59:33.040`.

Changer l'heure d'un automate semble anodin. Cela **fausse les journaux**, et peut déclencher ou empêcher une action programmée. Cette commande passe sous un filtre limité à `s7comm.param.func`, puisque c'est un message *Userdata*.

### 4. Deux façons d'écrire, deux profils
Dans la capture 4SICS du 22 octobre 2015 [S6] :

| Source | Comportement | Lecture |
|---|---|---|
| `10.10.10.20` | 53 189 lectures, une par seconde, aucune écriture | Supervision |
| `10.10.10.30` | 8 écritures d'**un bit**, à intervalles irréguliers | Action **humaine**, sur un pupitre |
| `192.168.1.10` | 6 connexions. Chacune envoie d'un bloc ouverture de session, lecture **et** écriture | Action **scriptée**, depuis un **autre réseau** |

Le dernier profil est le plus suspect : adresse étrangère à la zone, et aucun temps d'attente entre les étapes. Un logiciel de supervision attend la réponse à l'ouverture de session avant de demander quoi que ce soit ; ici, les trois messages partent dans **la même trame**. Cette interprétation reste une **hypothèse** : seul l'exploitant peut confirmer ce que faisait ce poste.

Dans la capture du 20 octobre, les écritures existent aussi depuis `10.10.10.20`, cinq en deux secondes, alternant 1 et 0 : quelqu'un essaie un bouton.

### 5. Un automate récent : on ne voit rien, et c'est une information
`s7-1200-hmi.pcap` : le filtre `s7comm` renvoie **zéro**. Pourtant 24 trames commencent par l'octet `0x72`.

| Capture (S7-1200, S7-1500) | Trames en version 1 | Trames en version 2 |
|---|---|---|
| `s7-1200-hmi` | 2 | 22 |
| `S7-1200-Uploading-OB1-TIAV12` | 2 | 86 |
| `S7-1511_db2_var1_HMI` | 2 | 16 |

Ces nombres comptent l'octet qui suit `0x72`, avec `cotp && tcp.payload[7:2] == 72:01` puis `72:02`. Ici, pas de préfixe `0x` : la notation avec deux-points est toujours hexadécimale.

Sans décodeur, il reste utile : **qui** se connecte, **quand**, quel **volume**. Un volume inhabituel depuis un poste d'ingénierie, hors intervention, vaut une vérification. Des décodeurs tiers existent ; ils ne font pas partie de Wireshark et n'ont pas été essayés ici.

### 6. L'inventaire gratuit
`s7comm_reading_plc_status.pcap` : quelques lectures d'état (SZL `0x0011` et `0x001c`) donnent la **référence exacte** du module, son nom, son numéro de série et celui de sa carte mémoire. Tout cela **sans mot de passe**, en quelques secondes. C'est précieux pour un inventaire passif, et tout autant pour un attaquant [S13].

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Surveiller `s7comm.param.func` seulement | Mise à l'heure et mot de passe invisibles | Ajouter les groupes *Userdata* 5 et 7 |
| Conclure « pas de Siemens » faute de `s7comm` | Automates récents oubliés | Chercher `0x72`, et regarder les TSAP |
| Écrire `== 72` | Zéro résultat, sans erreur | `== 0x72` |
| Utiliser `s7comm_plus` ou `s7comm-plus` | Filtre refusé : ces champs n'existent pas dans Wireshark | `cotp && tcp.payload[7] == 0x72` |
| Ne regarder qu'un sens | Chargement incomplet | Garder les deux ports |
| Confondre MMS et S7comm | Fausse piste | Vérifier `mms` sur le port 102 |
| Filtrer par numéro de DB un adressage symbolique | Zéro résultat | Lire `syntaxid` d'abord |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| `0x1a`, `0x1b`, `0x1c`, puis `_INSE` | Chargement de programme [S7] |
| `0x29`, ou service de démarrage | Changement de mode [S8] |
| `0x05` depuis une source nouvelle | Commande non autorisée [S10], modification de paramètre [S9] |
| `0x1d`, `0x1e`, `0x1f` | Vol du programme [S11] |
| Lectures SZL en rafale | Mode [S12] et informations [S13] |

Voir aussi [[Attaque_Stuxnet]] et [[Attaque_Siemens_S7_AA26_231A]].

**Ce que Wireshark ne verra pas :** la manipulation faite **dans** l'automate une fois le programme modifié. Un programme piégé peut renvoyer des valeurs rassurantes, parfaitement normales sur le réseau.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Port 102 ouvert aux seuls postes de supervision et d'ingénierie | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S14] |
| Alerte sur chargement, arrêt et mise à l'heure hors maintenance | Renforcé | Avis | — |
| Captures contenant un mot de passe traitées comme un secret | Renforcé | Avis | — |
| Équipements d'intervention dédiés (R189) | Renforcé | Recommandation | [S15] |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S15] |
| Comparaison régulière du programme en place avec la référence | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise.

Objectif : transformer une capture S7comm en **journal lisible**, puis repérer le moment où un automate est modifié.

**Préparation** (Internet nécessaire, captures publiques [S5]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
B=https://github.com/automayt/ICS-pcap/raw/master/S7
for f in 4-S7comm-Download-DB1-with-password-request s7comm_reading_setting_plc_time s7-1200-hmi; do curl -sLO "$B/$f/$f.pcap"; done
```

**`s7_journal.py`**, qui s'appuie sur `tshark` [S4]
```python
import subprocess, sys
F = {"0xf0": "ouverture de session", "0x05": "ÉCRITURE de variable", "0x1a": "CHARGEMENT demandé", "0x1b": "bloc transmis",
     "0x1c": "chargement terminé", "0x1d": "LECTURE DU PROGRAMME demandée", "0x28": "service de programme (PI)", "0x29": "ARRÊT de l'automate"}
U = {("5", "1"): "envoi d'un MOT DE PASSE", ("7", "2"): "MISE À L'HEURE", ("7", "1"): "lecture de l'heure",
     ("3", "1"): "liste des blocs", ("3", "2"): "liste des blocs d'un type", ("3", "3"): "informations d'un bloc", ("4", "1"): "lecture d'une liste d'état (SZL)"}
c = ["frame.time_relative", "ip.src", "s7comm.header.rosctr", "s7comm.param.func", "s7comm.param.userdata.funcgroup",
     "s7comm.param.userdata.subfunc", "s7comm.param.userdata.type", "s7comm.param.pistart.servicename"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "s7comm", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    r = subprocess.run(a, capture_output=True, text=True); print("==", f); avant = None
    for l in r.stdout.splitlines():
        t, src, ros, fn, g, s, ty, pi = l.split("\t")
        if ros == "1": quoi = F.get(fn, "fonction " + fn) + (f" {pi}" if pi else "")
        elif ros == "7" and ty == "1": quoi = U.get((g, s), f"groupe {g}, fonction {s}")
        else: continue
        if quoi != avant: print(f"{float(t):8.3f} s  {src:16} {quoi}")
        avant = quoi
    n = subprocess.run(["tshark", "-n", "-r", f, "-Y", "cotp && tcp.payload[7] == 0x72"], capture_output=True, text=True).stdout.count("\n")
    if n: print(f"   {n} trames S7comm-plus (octet 0x72) : non décodées, à examiner autrement")
```

```bash
python3 s7_journal.py 4-S7comm-Download-DB1-with-password-request.pcap s7comm_reading_setting_plc_time.pcap s7-1200-hmi.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== 4-S7comm-Download-DB1-with-password-request.pcap
   0.015 s  192.168.178.32   ouverture de session
   0.022 s  192.168.178.32   lecture d'une liste d'état (SZL)
   0.059 s  192.168.178.32   liste des blocs
   0.144 s  192.168.178.32   liste des blocs d'un type
   0.162 s  192.168.178.32   informations d'un bloc
   0.171 s  192.168.178.32   lecture d'une liste d'état (SZL)
   6.213 s  192.168.178.32   envoi d'un MOT DE PASSE
   6.225 s  192.168.178.32   CHARGEMENT demandé
   6.236 s  192.168.178.230  bloc transmis
   6.245 s  192.168.178.230  chargement terminé
   6.245 s  192.168.178.32   service de programme (PI) _INSE
== s7comm_reading_setting_plc_time.pcap
   3.470 s  192.168.1.10     ouverture de session
   3.474 s  192.168.1.10     lecture d'une liste d'état (SZL)
   3.499 s  192.168.1.10     lecture de l'heure
   3.554 s  192.168.1.10     lecture d'une liste d'état (SZL)
   4.545 s  192.168.1.10     lecture de l'heure
   5.868 s  192.168.1.10     MISE À L'HEURE
   5.871 s  192.168.1.10     lecture de l'heure
== s7-1200-hmi.pcap
   24 trames S7comm-plus (octet 0x72) : non décodées, à examiner autrement
```
Le script regroupe les événements identiques qui se suivent.

**Questions**
1. À quel instant exact le programme de l'automate change-t-il ?
2. Pourquoi les lignes « bloc transmis » viennent-elles de `192.168.178.230` ?
3. La troisième capture ne donne aucun événement. Que faire ?

*Réponses :* 1. À 6,245 s, avec `_INSE` : avant cela, le bloc est copié mais inactif. 2. C'est l'automate : il réclame lui-même les blocs. 3. Relever les adresses, les horaires et les volumes, puis consulter les journaux de l'automate et du poste d'ingénierie.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[S7comm_fonctionnement]]
- [[S7comm_securite]]
- [[Attaque_Stuxnet]]
- [[Attaque_Siemens_S7_AA26_231A]]
- [[Siemens_S7_300]]
- [[Siemens_S7_1200]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Wireshark_IEC_61850]]

## Sources
- [S1] *Display Filter Reference - S7 Communication*, Wireshark, version champs jusqu'à 5.0.1, 2026-12-29 — https://www.wireshark.org/docs/dfref/s/s7comm.html
- [S2] *Display Filter Reference - ISO 8073/X.224 COTP*, Wireshark, version champs jusqu'à 5.0.1, 2026-12-29 — https://www.wireshark.org/docs/dfref/c/cotp.html
- [S3] *RFC 1006 - ISO Transport Service on top of the TCP*, IETF, version STD 35, 2026-12-29 — https://www.rfc-editor.org/rfc/rfc1006.txt
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S6] *Capture files from 4SICS Geek Lounge*, Netresec, version page consultée, 2026-12-29 — https://www.netresec.com/?page=PCAP4SICS
- [S7] *Program Download (T0843)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0843/
- [S8] *Change Operating Mode (T0858)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0858/
- [S9] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S10] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S11] *Program Upload (T0845)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0845/
- [S12] *Detect Operating Mode (T0868)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0868/
- [S13] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S14] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S15] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
