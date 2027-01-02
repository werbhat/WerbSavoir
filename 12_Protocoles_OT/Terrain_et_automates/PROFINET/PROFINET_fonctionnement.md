---
id: SAV-12-008
titre: PROFINET - fonctionnement et trames
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/PROFINET
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "PROFINET - The Easy Way to PROFINET"
    organisme: PROFIBUS & PROFINET International
    version: "brochure"
    date: 2024-11
    url: https://www.profibus.com/fileadmin/user_upload/PROFINET_Technology_The_Easy_Way_engl_Nov2024.pdf
  - titre: "Display Filter Reference - PROFINET Real-Time"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/p/pn_rt.html
  - titre: "Display Filter Reference - PROFINET DCP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/p/pn_dcp.html
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PROFINET : fonctionnement et trames

## L'essentiel en 3 lignes
- PROFINET relie un automate à ses entrées-sorties, variateurs et robots, sur Ethernet, avec des échanges **cycliques** de l'ordre de la milliseconde.
- Les données temps réel circulent **directement dans Ethernet** (type `0x8892`), sans IP : un pare-feu IP ne les voit pas.
- Chaque appareil est reconnu par son **nom**, attribué par le protocole **DCP** : un nom faux ou en double arrête la machine.

## Fonctionnement
### Les rôles
| Rôle | Fonction | Exemple |
|---|---|---|
| **Contrôleur** (*IO-Controller*) | Exécute le programme, échange avec les appareils | Automate |
| **Appareil** (*IO-Device*) | Fournit entrées et sorties | Îlot d'E/S, variateur |
| **Superviseur** (*IO-Supervisor*) | Met en service et diagnostique | Console d'ingénierie |

Chaque appareil est décrit par un fichier **GSD**, au format XML, fourni par le fabricant [S1].

### Trois canaux sur le même câble
| Canal | Contenu | Transport | Délai |
|---|---|---|---|
| **Temps réel (RT)** | Entrées-sorties cycliques, alarmes | Ethernet `0x8892` | Quelques ms |
| **Isochrone (IRT)** | Mouvement synchronisé | Ethernet, matériel spécial | Cycle < 1 ms, gigue < 1 µs [S1] |
| **Standard** | Paramétrage, diagnostic | UDP et IP | Non critique |

L'IRT exige un matériel dédié ; le RT fonctionne sur des composants Ethernet ordinaires [S1].

### Classes de conformité
| Classe | Apport [S1] | Usage |
|---|---|---|
| CC-A | Fonctions de base, RT | Bâtiment, réseau simple |
| CC-B | A + diagnostic réseau (SNMP), topologie | Machines et lignes |
| CC-C | B + IRT | Mouvement de précision |

À ne pas confondre avec les **classes de sécurité** 1 à 3, voir [[PROFINET_securite]].

### Le démarrage
```text
Contrôleur                                        Appareil « four-1 »
  │ ── DCP Identify (diffusion) : qui est four-1 ? ──▶ │
  │ ◀─ DCP Identify Ok : c'est moi ─────────────────── │
  │ ── DCP Set : ton adresse IP est 192.168.20.10 ───▶ │   si nécessaire
  │ ── Connect (UDP) : relation, modules attendus ───▶ │
  │ ── paramètres, puis « fin du paramétrage » ──────▶ │
  │ ◀─ « application prête » ───────────────────────── │
  │ ◀═════════ données cycliques RT ═════════════════▶ │
```
**Le nom est la clé.** Après un remplacement, l'appareil neuf n'a pas de nom : l'automate ne le trouve pas. On le nomme avec l'outil d'ingénierie, ou l'automate le fait seul s'il connaît la **topologie** (quel appareil sur quel port).

### DCP, le protocole des noms

**Légende** : ✅ lecture seule · ⚠️ modifie l'appareil

| Service | Rôle | Agit sur l'appareil ? |
|---|---|---|
| Identify | Chercher un appareil, en diffusion | ✅ Non |
| Get | Lire nom, adresse, fabricant | ✅ Non |
| **Set** | **Donner un nom, une adresse, faire clignoter, remettre à zéro** | ⚠️ **Oui** |
| Hello | S'annoncer au démarrage | ✅ Non |

### Les trames, octet par octet
Recherche de « four-1 » :
```text
01 0e cf 00 00 00   02 00 00 00 00 01   88 92     diffusion, source, PROFINET
fe fe                                             type : DCP Identify
05 00  00 00 00 01  00 01  00 0a                  service 5, demande, n° 1, délai, longueur
02 02  00 06  66 6f 75 72 2d 31                   option « nom de station » : f o u r - 1
```
Donnée cyclique :
```text
88 92  80 01   80 02 58 …00…   00 00   35   00
       │       │               │       │    └ état du transfert
       │       │               │       └ état : valide, en marche
       │       │               └ compteur de cycle
       │       └ données du procédé
       └ identifiant de l'échange
```
**Le compteur de cycle** montre les pertes : il avance régulièrement ; un trou signale des trames perdues.

### Quand l'échange s'arrête : le chien de garde
Si l'appareil ne reçoit plus de données pendant un certain nombre de cycles, il passe ses sorties en **position de repli**. Avec un cycle de 4 ms et 3 cycles tolérés, 12 ms de perturbation suffisent à arrêter la machine. Ces valeurs dépendent de la configuration.

### Concevoir le réseau (avis)
- Un **VLAN et un sous-réseau par machine** ou par cellule.
- Commutateurs industriels qui respectent la priorité des trames temps réel.
- Pas de caméra ni de poste bureautique sur le même segment.
- Anneau redondant : vérifier que le temps de reprise est **inférieur** au chien de garde.
- Topologie enregistrée dans le projet : remplacement plus simple et contrôle de ce qui est branché.

### Dépannage
| Symptôme | À vérifier |
|---|---|
| Appareil introuvable | Nom absent, faute de frappe, **doublon de nom** |
| Trouvé, mais pas d'échange | Modules réels différents du projet, mauvaise version de GSD |
| Coupures brèves et aléatoires | Câble, connecteur, charge réseau, boucle : voir [[Spanning_Tree_risques]] |
| Arrêt quand on branche un portable | Diffusions, ou outil qui parcourt le réseau |
| L'appareil répond au `ping` mais ne marche pas | Le `ping` prouve IP, pas le temps réel |

### Lire une capture
| But | Filtre |
|---|---|
| Données cycliques | `pn_rt` [S2] |
| Recherche et nommage | `pn_dcp` [S3] |
| Changement de nom ou d'adresse | `pn_dcp.service_id == 4` [S3] |
| Connexion et paramétrage | `pn_io` |

## Risques et attaques
- **Aucune authentification** dans la version d'origine : une demande DCP `Set` d'un inconnu ressemble à celle de l'automate.
- **Un nom changé suffit** à empêcher le redémarrage d'une machine.
- **Couche 2** : aucune barrière à l'intérieur du VLAN, et rien dans les journaux du pare-feu.
- **Sensibilité au retard** : une surcharge réseau, même involontaire, déclenche le chien de garde.

Parades et classes de sécurité : [[PROFINET_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau dédié par cellule, séparé de la bureautique (R101) | Essentiel | Recommandation | [S4] |
| Désactiver les ports de commutateur inutilisés (R182) | Essentiel | Recommandation | [S4] |
| Sauvegarder projet, noms, topologie et fichiers GSD | Essentiel | Avis | — |
| Aucun scan actif sur une cellule en production | Essentiel | Avis | — |
| Filtrer par adresse MAC les flux non IP (R113) | Renforcé | Recommandation | [S4] |
| Exiger des appareils de classe de sécurité 1 au moins dans les nouveaux projets | Renforcé | Avis | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

**Limite :** la norme PROFINET complète (IEC 61158 et 61784) est payante et n'a pas été lue. Le format des trames a été contrôlé avec le décodeur de Wireshark ; aucun appareil réel n'a été utilisé.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark
python3 -m venv /opt/ot && /opt/ot/bin/pip install scapy
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

Objectif : **fabriquer** un démarrage PROFINET dans un fichier de capture, puis le lire. Aucune trame n'est émise sur un réseau.

**`profinet.py`**
```python
from scapy.all import Ether, Raw, wrpcap
from struct import pack
MULTI, API, IO = "01:0e:cf:00:00:00", "02:00:00:00:00:01", "02:00:00:00:00:10"
def dcp(service, sens, xid, *blocs):
    corps = b"".join(pack(">BBH", o, s, len(d)) + d + b"\0" * (len(d) % 2) for o, s, d in blocs)
    trame = {5: 0xFEFE if sens == 0 else 0xFEFF, 4: 0xFEFD}[service]
    return Raw(pack(">HBBIHH", trame, service, sens, xid, 1 if service == 5 and sens == 0 else 0, len(corps)) + corps)
def rt(frame_id, donnees, cycle): return Raw(pack(">H", frame_id) + donnees.ljust(40, b"\0") + pack(">HBB", cycle, 0x35, 0))
E_ = lambda src, dst: Ether(src=src, dst=dst, type=0x8892)
nom = b"four-1"
t = [E_(API, MULTI) / dcp(5, 0, 1, (2, 2, nom)),
     E_(IO, API) / dcp(5, 1, 1, (2, 2, b"\0\0" + nom), (1, 2, b"\0\1" + bytes([192, 168, 20, 10, 255, 255, 255, 0, 0, 0, 0, 0])))]
for i in range(4):
    t += [E_(API, IO) / rt(0x8001, b"\x80\x02\x58", 64 * i), E_(IO, API) / rt(0x8002, b"\x80\x00\xd7", 64 * i)]
t += [E_("02:00:00:00:00:66", IO) / dcp(4, 0, 9, (2, 2, b"\0\1" + b"autre-nom"), (5, 2, b"\0\0"))]
for i, x in enumerate(t): x.time = 1000 + i * 0.002
wrpcap("pn.pcap", t)
```

```bash
python3 profinet.py
tshark -r pn.pcap 2>/dev/null
tshark -r pn.pcap -Y "frame.number==1" -V 2>/dev/null | tail -13
```
**Résultat obtenu lors de l'essai (extrait)**
```text
 1  PN-DCP Ident Req, Xid:0x1, NameOfStation:"four-1"
 2  PN-DCP Ident Ok , Xid:0x1, NameOfStation:"four-1", IP
 3  PNIO   RTC1, ID:0x8001, Len: 40, Cycle: 0 (Valid,Primary,Ok,Run)
 4  PNIO   RTC1, ID:0x8002, Len: 40, Cycle: 0 (Valid,Primary,Ok,Run)
…
11  PN-DCP Set Req, Xid:0x9, NameOfStation:"autre-nom", End-Trans
```
**Questions**
1. Quelle trame est une diffusion ? Comment le voit-on à l'adresse ?
2. De combien avance le compteur de cycle entre deux trames du même sens ?
3. La trame 11 vient-elle de l'automate ? Que se passera-t-il au prochain démarrage ?

*Réponses :* 1. La première, vers `01:0e:cf:00:00:00`. 2. De 64. 3. Non, sa source est `…:66` ; l'automate cherchera « four-1 », que personne ne portera plus.

## Fiches liées
- [[PROFINET_securite]]
- [[Comparatif_des_protocoles_OT]]
- [[VLAN_et_trunk_802_1Q]]
- [[Spanning_Tree_risques]]
- [[S7comm_fonctionnement]]
- [[Wireshark_PROFINET]]

## Sources
- [S1] *PROFINET - The Easy Way to PROFINET*, PROFIBUS & PROFINET International, version brochure, 2024-11 — https://www.profibus.com/fileadmin/user_upload/PROFINET_Technology_The_Easy_Way_engl_Nov2024.pdf
- [S2] *Display Filter Reference: PROFINET Real-Time*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/p/pn_rt.html
- [S3] *Display Filter Reference: PROFINET DCP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/p/pn_dcp.html
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
