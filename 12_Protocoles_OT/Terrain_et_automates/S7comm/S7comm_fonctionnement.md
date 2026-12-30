---
id: SAV-12-004
titre: S7comm - fonctionnement et trames
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/S7comm
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Snap7 - Siemens communications overview"
    organisme: Projet Snap7
    version: "page consultée"
    date: 2026-12-26
    url: https://snap7.sourceforge.net/siemens_comm.html
  - titre: "Snap7 - Snap7Client"
    organisme: Projet Snap7
    version: "page consultée"
    date: 2026-12-26
    url: https://snap7.sourceforge.net/snap7_client.html
  - titre: "Code source du décodeur S7comm (packet-s7comm.c)"
    organisme: Wireshark
    version: "branche master"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/wireshark/wireshark/master/epan/dissectors/packet-s7comm.c
  - titre: "Display Filter Reference - S7 Communication"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/s/s7comm.html
  - titre: "RFC 1006 - ISO Transport Service on top of the TCP"
    organisme: IETF
    version: "STD 35"
    date: 1987-05
    url: https://www.rfc-editor.org/rfc/rfc1006.txt
  - titre: "SSB-898115 - Remarks Regarding SSA-568427"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssb-898115.html
  - titre: "PLC-Blaster (S1006)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1006/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# S7comm : fonctionnement et trames

## L'essentiel en 3 lignes
- S7comm est le protocole **propriétaire** de Siemens pour lire, écrire et administrer ses automates SIMATIC, sur le **port TCP 102**.
- Il empile trois enveloppes : **TPKT**, **COTP**, puis le message S7 qui commence par l'octet `32` [S3].
- Au-delà des données, il transporte le **programme** et les ordres **marche et arrêt** : le port 102 donne accès à tout. Voir [[S7comm_securite]].

## Fonctionnement
### D'où viennent ces informations
Siemens ne publie pas la spécification interne du protocole [S1]. Cette fiche s'appuie donc sur le **décodeur de Wireshark** [S3] et sur la documentation du projet libre **Snap7** [S1][S2], issus de l'observation des échanges. Les détails peuvent varier selon la CPU et son micrologiciel.

### Quelle génération, quel protocole ?
| Automate | Protocole | À savoir |
|---|---|---|
| S7-300, S7-400 | S7comm « de base » | Objet de cette fiche |
| S7-1200, S7-1500 | Protocole S7 **étendu** ; le S7 de base reste possible en mode compatibilité, avec des fonctions limitées [S2] | Le mode compatibilité demande d'ouvrir l'automate : voir plus bas |
| S7-1200 V4.5, S7-1500 V2.9.2 et plus, avec TIA Portal V17 | Communication PG/PC et HMI protégée par **TLS** [S6] | Le choix à viser |

### Les rôles
| Rôle | Comportement [S1] | Exemple |
|---|---|---|
| Client | Interroge | Supervision, pupitre, console de programmation |
| Serveur | Répond ; service géré par le micrologiciel, sans configuration | L'automate |
| Partenaire | Chacun peut émettre spontanément | Deux automates (blocs BSend et BRecv) |

Un automate peut aussi être **client** d'un autre, avec les blocs GET et PUT [S1].

### Les couches
```text
┌───────────────────────────────┐
│ S7comm   lire DB1, écrire…    │  commence par 32
├───────────────────────────────┤
│ COTP     connexion, données   │  transport ISO
├───────────────────────────────┤
│ TPKT     03 00 + longueur     │  RFC 1006
├───────────────────────────────┤
│ TCP      port 102             │
└───────────────────────────────┘
```
**Pourquoi TPKT ?** TCP livre un flux d'octets sans séparation. TPKT ajoute la longueur de chaque message et recrée des blocs [S5]. Le port 102 est réservé à ce transport, pas à Siemens : **IEC 61850 (MMS) l'utilise aussi**.

### Ouverture d'une session
```text
Client                                   Automate (102)
  │ ── TCP : SYN, SYN-ACK, ACK ───────────▶ │
  │ ── COTP CR (demande de connexion) ────▶ │   désigne le châssis et l'emplacement de la CPU
  │ ◀─ COTP CC (connexion confirmée) ────── │
  │ ── S7 : Setup communication (0xF0) ───▶ │   propose une taille de PDU
  │ ◀─ S7 : taille acceptée ─────────────── │
  │ ── S7 : Read Var (0x04) ──────────────▶ │
```
- **Châssis et emplacement** (*rack*, *slot*) : usuellement 0 et 2 sur S7-300, 0 et 1 sur S7-1200 et S7-1500 (usage courant, à confirmer dans la configuration matérielle).
- **Taille de PDU** : 240 à 960 octets selon l'automate ; au-delà, l'échange est découpé [S2].

### L'adressage
| Zone | Code [S3] | Notation Siemens | Contenu |
|---|---|---|---|
| Entrées | `0x81` | `I0.0`, `IW0` (`E` en allemand) | Image des capteurs |
| Sorties | `0x82` | `Q0.0`, `QW0` (`A` en allemand) | Image des actionneurs |
| Mémentos | `0x83` | `M10.0`, `MW10` | Mémoire de travail |
| **Blocs de données** | `0x84` | `DB1.DBW0`, `DB1.DBX4.0` | Consignes, mesures, recettes |

`X` désigne un bit, `B` un octet, `W` un mot de 16 bits, `D` un double mot de 32 bits. `DB1.DBW2` est donc le mot qui commence à l'**octet 2** du bloc 1 : le mot suivant est `DBW4`, pas `DBW3`. Les nombres sont en gros-boutiste.

### Une trame, octet par octet
Demande capturée en laboratoire : « lis 4 octets de DB1 à partir de l'octet 0 ».
```text
03 00 00 1f                       TPKT : version 3, longueur 31
02 f0 80                          COTP : données, dernier morceau
32 01 00 00 00 02 00 0e 00 00     en-tête S7
│  │        │     │     └ longueur des données : 0
│  │        │     └ longueur des paramètres : 14
│  │        └ numéro de la demande : 2
│  └ type : 1 = demande
└ identifiant S7comm
04 01                             fonction 4 (lecture), 1 élément
12 0a 10                          description d'adresse, 10 octets, syntaxe « S7ANY »
02 00 04                          type octet, quantité 4
00 01                             bloc de données n° 1
84 00 00 00                       zone DB, adresse 0 (exprimée en BITS)
```
**L'adresse est en bits :** l'octet 2 s'écrit `00 00 10` (2 × 8 = 16).

Le type de message [S3] : `1` demande, `2` acquittement, `3` réponse avec données, `7` données utilisateur (diagnostic, listes de blocs, mot de passe, heure).

### Les fonctions
| Code [S3] | Fonction | Portée |
|---|---|---|
| `0xF0` | Ouverture de la communication | Neutre |
| `0x04` | Lire des variables | Lecture |
| **`0x05`** | **Écrire des variables** | **Agit sur le procédé** |
| **`0x1A` à `0x1C`** | **Téléchargement vers l'automate** | **Remplace du programme** |
| `0x1D` à `0x1F` | Lecture du programme depuis l'automate | Fuite du savoir-faire |
| **`0x28`** | **Service de commande** : démarrage, activation ou suppression d'un bloc | **Agit sur l'automate** |
| **`0x29`** | **Arrêt de l'automate** | **Arrête le programme** |

Contrairement à Modbus, **le même port sert à l'exploitation et à la programmation**. C'est ce qui rend le filtrage par port insuffisant.

### Lire un S7-1200 ou S7-1500 avec le S7 de base
Un outil tiers en S7 de base n'y accède que si l'on règle [S2] :
1. un bloc de données **global**, avec l'**accès optimisé désactivé** ;
2. un niveau d'accès **complet** ;
3. l'autorisation des accès **PUT/GET**.

Ces réglages **abaissent la sécurité** de l'automate. Avant de les activer, chercher une autre voie : serveur OPC UA de la CPU, ou pilote compatible avec la communication sécurisée (avis).

### Dépannage
| Symptôme | Cause probable |
|---|---|
| TCP s'établit, puis coupure à l'étape COTP | Mauvais châssis ou emplacement |
| `Object does not exist` (`0x0A`) | Bloc absent, ou adresse au-delà de sa taille |
| `Accessing the object not allowed` | Accès optimisé, PUT/GET non autorisé |
| `Function not permitted in current protection level` | Niveau de protection de la CPU |
| Valeur décalée | Adresse en mots au lieu d'octets, ou alignement |
| Refus de connexion quand tout fonctionnait | Nombre maximal de connexions atteint |

Les libellés viennent du décodeur de Wireshark [S3] ; les causes sont un avis.

### Lire une capture
| But | Filtre Wireshark [S4] |
|---|---|
| Tout S7comm | `s7comm` |
| Les demandes seulement | `s7comm.header.rosctr == 1` |
| Les écritures | `s7comm.param.func == 0x05` |
| Un bloc précis | `s7comm.param.item.db == 1` |
| Arrêt ou commande | `s7comm.param.func in {0x28, 0x29}` |
| Téléchargement de programme | `s7comm.param.func in {0x1a, 0x1b, 0x1c}` |

## Risques et attaques
- **Pas de chiffrement** dans le S7 de base : valeurs et programme circulent en clair.
- **Protection par mot de passe de la CPU**, sans preuve d'identité du poste : elle dépend du niveau réglé, souvent laissé en accès complet (avis).
- **Port unique** pour lire une température et pour remplacer le programme.
- **Découverte facile** : une simple recherche du port 102 trouve les automates ; c'est ainsi que procède la maquette de ver PLC-Blaster [S7].

Les attaques documentées et les réglages de protection sont dans [[S7comm_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Limiter le port 102 aux adresses de la supervision et de la console (R102) | Essentiel | Recommandation | [S8] |
| Aucun port 102 joignable depuis Internet (R123) | Essentiel | Recommandation | [S8] |
| Dédier la console de programmation, sans Internet (R190) | Essentiel | Recommandation | [S8] |
| Protéger l'accès à la CPU et aux blocs de programme (R162) | Renforcé | Recommandation | [S8] |
| Ne pas autoriser PUT/GET sans besoin écrit | Renforcé | Avis | — |
| Communication PG/PC et HMI protégée par TLS sur S7-1200 et S7-1500 | Renforcé | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout tourne sur **une** machine Linux de test (root), avec des automates **simulés**. Ne jamais lancer ces essais vers un automate réel : une simple écriture agit sur une machine physique.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark tcpdump iproute2 nftables openssl
python3 -m venv /opt/ot && /opt/ot/bin/pip install python-snap7
export PATH=/opt/ot/bin:$PATH; mkdir -p ~/lab && cd ~/lab
```

Objectif : lire et écrire un bloc de données d'un automate **simulé**, puis retrouver chaque champ dans la capture.

**`automate_s7.py`**
```python
import time
from snap7.server import Server
from snap7.type import SrvArea
s = Server(); db1 = bytearray(16); db1[0:4] = bytes.fromhex("00d70258")
s.register_area(SrvArea.DB, 1, db1); s.start(tcp_port=102); time.sleep(60)
```

**`client_s7.py`**
```python
import snap7
c = snap7.client.Client(); c.connect("127.0.0.1", 0, 1)
d = c.db_read(1, 0, 4); print("DB1.DBW0 =", int.from_bytes(d[:2], "big"), " DB1.DBW2 =", int.from_bytes(d[2:], "big"))
c.db_write(1, 2, bytearray((650).to_bytes(2, "big")))
print("DB1.DBW2 après écriture =", int.from_bytes(c.db_read(1, 2, 2), "big"))
try: c.db_read(99, 0, 2); print("DB99 lu")
except Exception as e: print("DB99 :", e)
c.disconnect()
```

```bash
python3 automate_s7.py & sleep 2
tcpdump -i lo -w s7.pcap tcp port 102 2>/dev/null & sleep 1
python3 client_s7.py; sleep 1; kill %2; sleep 1
tshark -r s7.pcap -Y s7comm -T fields -e s7comm.header.rosctr -e s7comm.param.func \
  -e s7comm.param.item.db -e s7comm.param.item.address.byte -e s7comm.resp.data -E header=y 2>/dev/null
tshark -r s7.pcap -Y "s7comm.param.func==0x04" -x 2>/dev/null | head -8
kill %1
```
**Résultat obtenu lors de l'essai**
```text
DB1.DBW0 = 215  DB1.DBW2 = 600
DB1.DBW2 après écriture = 650
DB99 : Read operation failed: Object does not exist (0x0a)
```
| Type | Fonction | DB | Octet | Données |
|---|---|---|---|---|
| 1 | `0xf0` | | | |
| 1 | `0x04` | 1 | 0 | |
| 3 | `0x04` | | | `00d70258` |
| 1 | `0x05` | 1 | 2 | `028a` |
| 1 | `0x04` | 99 | 0 | |

**Questions**
1. Dans la dernière commande, retrouvez `03 00`, `02 f0 80` et `32 01`. À quelles couches correspondent-ils ?
2. Convertissez `028a` en décimal.
3. Quelle adresse en bits faut-il pour lire `DB1.DBW10` ?
4. Le client a-t-il donné un mot de passe avant d'écrire ?

*Réponses :* 1. TPKT, COTP, S7comm. 2. 650. 3. 80, soit `00 00 50`. 4. Non.

*Limite : le simulateur ne reproduit pas les protections d'une vraie CPU. Rien n'a été essayé sur un automate Siemens ni dans TIA Portal.*

## Fiches liées
- [[S7comm_securite]]
- [[Comparatif_des_protocoles_OT]]
- [[Modbus_fonctionnement]]
- [[Modele_OSI_et_TCP_IP]]
- [[Ports_et_protocoles_courants]]
- [[Wireshark_S7comm]]

## Sources
- [S1] *Snap7 - Siemens communications overview*, Projet Snap7, version page consultée, 2026-12-26 — https://snap7.sourceforge.net/siemens_comm.html
- [S2] *Snap7 - Snap7Client*, Projet Snap7, version page consultée, 2026-12-26 — https://snap7.sourceforge.net/snap7_client.html
- [S3] *Code source du décodeur S7comm (packet-s7comm.c)*, Wireshark, version branche master, 2026-12-26 — https://raw.githubusercontent.com/wireshark/wireshark/master/epan/dissectors/packet-s7comm.c
- [S4] *Display Filter Reference: S7 Communication*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/s/s7comm.html
- [S5] *RFC 1006 - ISO Transport Service on top of the TCP*, IETF, version STD 35, 1987-05 — https://www.rfc-editor.org/rfc/rfc1006.txt
- [S6] *SSB-898115 - Remarks Regarding SSA-568427*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssb-898115.html
- [S7] *PLC-Blaster (S1006)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S1006/
- [S8] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
