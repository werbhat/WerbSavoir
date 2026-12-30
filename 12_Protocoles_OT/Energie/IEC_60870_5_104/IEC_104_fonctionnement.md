---
id: SAV-12-019
titre: IEC 60870-5-104 - fonctionnement
domaine: 12_Protocoles_OT
sous_domaine: Energie/IEC_60870_5_104
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "IEC 60870-5-104:2006+AMD1:2016 (page de présentation)"
    organisme: IEC
    version: "2006+A1:2016"
    date: 2026-12-26
    url: https://webstore.iec.ch/en/publication/25035
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "lib60870 - User Guide"
    organisme: MZ Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/mz-automation/lib60870/blob/master/user_guide.adoc
  - titre: "lib60870, cs104_connection.c - paramètres par défaut"
    organisme: MZ Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/mz-automation/lib60870/blob/master/lib60870-C/src/iec60870/cs104/cs104_connection.c
  - titre: "Display Filter Reference - IEC 60870-5-101/104 ASDU"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/i/iec60870_asdu.html
  - titre: "iec104-python (c104)"
    organisme: Fraunhofer FIT
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/Fraunhofer-FIT-DIEN/iec104-python
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# IEC 60870-5-104 : fonctionnement

## L'essentiel en 3 lignes
- IEC 104 relie un **centre de conduite** à des postes distants : électricité, eau, gaz, transport.
- Le poste envoie ses changements d'état de lui-même ; le centre envoie des **commandes**, adressées par un numéro d'objet.
- C'est l'ancien IEC 101, prévu pour liaison série, transporté sur TCP 2404 [S1] [S2].

## Fonctionnement
### Les deux rôles
| Rôle | Exemples | Côté TCP |
|---|---|---|
| **Station de contrôle** | Centre de conduite, supervision | **Client** |
| **Station contrôlée** | Automate de poste, concentrateur | **Serveur**, écoute sur 2404 |

### Trois sortes de messages
| Type | Usage | Exemple |
|---|---|---|
| **I** | Données, numérotées | Mesure, commande |
| **S** | Accusé de réception seul | « Reçu jusqu'au n° 7 » |
| **U** | Gestion | `STARTDT`, `STOPDT`, `TESTFR` |

Après la connexion TCP, **rien ne circule** avant `STARTDT act` puis `STARTDT con`. C'est l'oubli classique dans un essai.

### Lire un message
```text
68 0E 00 00 00 00  64 01 06 00  01 00  00 00 00  14
│  │  └ numéros    │  │  │      │      │         └ 0x14 = 20 : toutes les données
│  └ longueur      │  │  │      │      └ IOA : adresse d'objet, 3 octets
└ début            │  │  │      └ CA : adresse commune de la station
                   │  │  └ COT 6 : activation
                   │  └ un objet
                   └ type 100 : interrogation générale
```
| Champ | Nom complet | À retenir |
|---|---|---|
| Type | *Type Identification* | Ce que contient le message |
| COT | *Cause of Transmission* | **Pourquoi** il est envoyé |
| CA | *Common Address* | Quelle station |
| IOA | *Information Object Address* | Quel point |

### Types à connaître
| N° | Nom [S5] | Contenu |
|---|---|---|
| 1 / 30 | `M_SP_NA_1` / `M_SP_TB_1` | Information simple / avec heure |
| 3 / 31 | `M_DP_NA_1` / `M_DP_TB_1` | Information double : disjoncteur |
| 13 / 36 | `M_ME_NC_1` / `M_ME_TF_1` | Mesure en virgule flottante / avec heure |
| **45** | `C_SC_NA_1` | **Commande simple** |
| **46** | `C_DC_NA_1` | **Commande double** |
| **48 à 50** | `C_SE_…` | **Consigne** |
| 100 | `C_IC_NA_1` | Interrogation générale |
| 103 | `C_CS_NA_1` | Mise à l'heure |
| **105** | `C_RP_NA_1` | **Réinitialisation** du processus |

Lecture des noms : `M_` = vers le centre, `C_` = commande ; `TB`, `TF`… = avec horodatage.

### Causes à connaître
| COT | Sens |
|---|---|
| 1 | Cyclique |
| **3** | Spontané : quelque chose a changé |
| 6 / 7 | Activation / confirmation |
| 8 / 9 | Annulation / confirmation |
| 10 | Fin d'exécution |
| 20 | Réponse à l'interrogation générale |
| 44 à 47 | Refus : type, cause, station ou objet **inconnu** |

### Commander : direct ou en deux temps
| Mode [S3] | Déroulé |
|---|---|
| **Direct** | Activation, exécution |
| **Sélection avant exécution** | Sélection, confirmation, puis exécution |

La sélection évite les **erreurs** (mauvais objet, trame abîmée). Elle n'arrête pas un attaquant, qui envoie les deux messages.

### Réglages de liaison
| Paramètre [S3] | Rôle | Défaut de lib60870 [S4] |
|---|---|---|
| `t0` | Établir la connexion | 10 s |
| `t1` | Attendre un accusé | 15 s |
| `t2` | Délai pour accuser | 10 s |
| `t3` | Test si silence | 20 s |
| `k` | Messages envoyés sans accusé, au plus | 12 |
| `w` | Accuser au plus tard après | 8 |

Toujours `t2 < t1` et `w < k`. Les deux côtés doivent être **identiques**, y compris la taille des champs CA et IOA. Ces défauts sont ceux d'une bibliothèque connue ; ceux de votre équipement sont dans sa notice.

### Filtres Wireshark
| Besoin | Filtre |
|---|---|
| Tout IEC 104 | `iec60870_104` |
| Commandes | `iec60870_asdu.typeid >= 45 && iec60870_asdu.typeid <= 64` |
| Changements d'état | `iec60870_asdu.causetx == 3` |
| Refus | `iec60870_asdu.nega == 1 \|\| (iec60870_asdu.causetx >= 44 && iec60870_asdu.causetx <= 47)` : la réponse négative **et** l'objet inconnu |
| Un objet | `iec60870_asdu.ioa == 5000` |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Connecté, aucune donnée | `STARTDT` absent |
| Coupure toutes les 15 s | Accusés absents, `t1` |
| COT 46 | Adresse de station fausse |
| COT 47 | Objet inconnu : liste de points différente |
| Heures décalées | Fuseau, heure d'été, NTP : voir [[NTP_synchronisation_horaire]] |

## Risques et attaques
| Propriété du protocole | Conséquence |
|---|---|
| Aucune authentification | Toute machine qui se connecte est « le centre » |
| Aucun chiffrement | Points et valeurs lisibles |
| Interrogation générale | Un message donne **tout** l'état du poste |
| Numéros de séquence simples | Aide contre les pertes, pas contre un attaquant |

Le détail des attaques et des protections est dans [[IEC_104_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) ; zone dédiée, refus par défaut (R101, R102) | Essentiel | Recommandation | [S7] |
| Liste des points (IOA) tenue à jour et protégée comme un document sensible | Renforcé | Avis | — |
| Paramètres identiques des deux côtés, consignés | Essentiel | Avis | [S3] |
| Horloge commune et surveillée | Essentiel | Avis | — |
| Commandes avec sélection quand l'équipement le permet | Renforcé | Avis | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark tcpdump
python3 -m venv /opt/ot && /opt/ot/bin/pip install c104
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

**`poste104.py`**
```python
# poste104.py [tls] : poste électrique simulé, IEC 60870-5-104, adresse commune 1
import sys, time, c104
tls = None
if "tls" in sys.argv:
    tls = c104.TransportSecurity(validate=True, only_known=True)
    tls.set_certificate(cert="serveur.crt", key="serveur.key"); tls.set_ca_certificate(cert="ca.crt"); tls.add_allowed_remote_certificate(cert="conduite.crt")
srv = c104.Server(ip="0.0.0.0", port=19998 if tls else 2404, transport_security=tls)
st = srv.add_station(common_address=1)
tension = st.add_point(io_address=100, type=c104.Type.M_ME_NC_1); tension.value = 63.2
etat = st.add_point(io_address=200, type=c104.Type.M_SP_NA_1); etat.value = True
cmd = st.add_point(io_address=5000, type=c104.Type.C_SC_NA_1)
def ordre(point: c104.Point, previous_info: c104.Information, message: c104.IncomingMessage) -> c104.ResponseState:
    print("POSTE  disjoncteur", "fermé" if point.value else "OUVERT", flush=True); etat.value = point.value
    return c104.ResponseState.SUCCESS
cmd.on_receive(callable=ordre); srv.start(); print("POSTE  en écoute", flush=True)
time.sleep(int(sys.argv[1])); srv.stop()
```

**`conduite.py`**
```python
# conduite.py <fermer|ouvrir|lire> [certificat] : centre de conduite simulé
import sys, time, c104
tls = None
if len(sys.argv) > 2:
    n = sys.argv[2]; tls = c104.TransportSecurity(validate=True, only_known=False)
    tls.set_certificate(cert=f"{n}.crt", key=f"{n}.key"); tls.set_ca_certificate(cert="ca.crt")
cli = c104.Client(transport_security=tls)
con = cli.add_connection(ip="127.0.0.1", port=19998 if tls else 2404, init=c104.Init.INTERROGATION)
st = con.add_station(common_address=1)
u = st.add_point(io_address=100, type=c104.Type.M_ME_NC_1); e = st.add_point(io_address=200, type=c104.Type.M_SP_NA_1)
d = st.add_point(io_address=5000, type=c104.Type.C_SC_NA_1)
cli.start()
for _ in range(40):
    if con.is_connected: break
    time.sleep(.1)
if not con.is_connected: print("CLIENT connexion refusée"); sys.exit(1)
time.sleep(.7); print(f"CLIENT tension {u.value:.1f} kV, disjoncteur", "fermé" if e.value else "ouvert")
if sys.argv[1] != "lire":
    d.value = sys.argv[1] == "fermer"; print("CLIENT ordre", sys.argv[1], "accepté" if d.transmit(cause=c104.Cot.ACTIVATION) else "refusé")
time.sleep(.3); cli.stop()
```

```bash
export PYTHONWARNINGS=ignore PYTHONUNBUFFERED=1
tcpdump -i lo -w e104.pcap -U port 2404 2>/dev/null & sleep 1
python poste104.py 5 & sleep 1.5
python conduite.py ouvrir; sleep 1; kill %1; wait %2
echo "== Le dialogue"
tshark -n -r e104.pcap -Y iec60870_104 -T fields -e ip.src -e tcp.dstport -e _ws.col.info 2>/dev/null | cut -f2-
```

Résultat obtenu :
```text
POSTE  en écoute
CLIENT tension 63.2 kV, disjoncteur fermé
POSTE  disjoncteur OUVERT
CLIENT ordre ouvrir accepté
== Le dialogue
2404	<- U (STARTDT act) 
59794	-> U (STARTDT con) 
59794	-> I (0,0) ASDU=1 M_EI_NA_1 Init    IOA=0
2404	<- I (0,1) ASDU=65535 C_IC_NA_1 Act     IOA=0
59794	-> I (1,1) ASDU=1 C_IC_NA_1 ActCon  IOA=0
59794	-> I (2,1) ASDU=1 M_SP_NA_1 Inrogen IOA=200
59794	-> I (3,1) ASDU=1 M_ME_NC_1 Inrogen IOA=100
59794	-> I (4,1) ASDU=1 C_IC_NA_1 ActTerm IOA=0
2404	<- I (1,5) ASDU=1 C_SC_NA_1 Act     IOA=5000
59794	-> I (5,2) ASDU=1 C_SC_NA_1 ActCon  IOA=5000
59794	-> I (6,2) ASDU=1 C_SC_NA_1 ActTerm IOA=5000
2404	<- S (7)
```

Dans la colonne d'information, `<-` va vers le poste et `->` vient du poste.

**Questions**
1. Quel message lance la remontée de toutes les données ?
2. Combien de messages compte la commande, de l'ordre à la fin d'exécution ?
3. À quoi sert le dernier message, de type S ?

*Réponses :* 1. `C_IC_NA_1 Act`. 2. Trois : `Act`, `ActCon`, `ActTerm`. 3. À accuser réception sans envoyer de donnée.

## Fiches liées
- [[IEC_104_securite]]
- [[DNP3]]
- [[Comparatif_des_protocoles_OT]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Wireshark_IEC_104]]

## Sources
- [S1] *IEC 60870-5-104:2006+AMD1:2016 (page de présentation)*, IEC, version 2006+A1:2016, 2026-12-26 — https://webstore.iec.ch/en/publication/25035
- [S2] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S3] *lib60870 - User Guide*, MZ Automation, version page consultée, 2026-12-26 — https://github.com/mz-automation/lib60870/blob/master/user_guide.adoc
- [S4] *lib60870, cs104_connection.c - paramètres par défaut*, MZ Automation, version page consultée, 2026-12-26 — https://github.com/mz-automation/lib60870/blob/master/lib60870-C/src/iec60870/cs104/cs104_connection.c
- [S5] *Display Filter Reference: IEC 60870-5-101/104 ASDU*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/i/iec60870_asdu.html
- [S6] *iec104-python (c104)*, Fraunhofer FIT, version page consultée, 2026-12-26 — https://github.com/Fraunhofer-FIT-DIEN/iec104-python
- [S7] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
