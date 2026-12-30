---
id: SAV-12-024
titre: BACnet
domaine: 12_Protocoles_OT
sous_domaine: Batiment/BACnet
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "BACnet Secure Connect - livre blanc"
    organisme: ASHRAE
    version: "v15"
    date: 2019-05-21
    url: https://www.ashrae.org/file%20library/technical%20resources/bookstore/bacnet-sc-whitepaper-v15_final_20190521.pdf
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Display Filter Reference - Building Automation and Control Network APDU"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/b/bacapp.html
  - titre: "Display Filter Reference - BACnet Virtual Link Control"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/b/bvlc.html
  - titre: "BACpypes3 - README"
    organisme: Joel Bender
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/JoelBender/BACpypes3
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# BACnet

## L'essentiel en 3 lignes
- BACnet est le langage commun de la **gestion technique de bâtiment** : chauffage, ventilation, éclairage, accès [S1].
- Sur IP (UDP 47808), il n'authentifie rien : l'exercice change une consigne de 20 à 45 °C **sans aucun identifiant**.
- La réponse est **BACnet/SC** : TLS 1.3 et certificats [S1]. Sinon, un réseau séparé.

## Fonctionnement
### Où circule BACnet
| Variante | Support | Usage |
|---|---|---|
| **MS/TP** | RS-485 | Régulateurs de terrain |
| **BACnet/IP** | UDP 47808 (`0xBAC0`) [S2] | Supervision, automates de bâtiment |
| **BACnet/SC** | WebSocket sur **TLS 1.3** [S1] | Remplaçant sécurisé |

L'ANSSI cite UDP 47808 pour BACnet/IP et TCP 47808 pour BACnet/SC [S7]. Ce dernier port se configure.

### Les objets
| Objet | Exemple |
|---|---|
| `device` | L'équipement ; son **numéro d'instance** est unique sur tout le réseau |
| `analog-input` | Température mesurée |
| `analog-output` | Ouverture d'une vanne |
| `analog-value` | Consigne |
| `binary-output` | Marche d'un ventilateur |
| `schedule`, `calendar` | Programmes horaires |
| `trend-log` | Historique |

| Propriété | Sens |
|---|---|
| `present-value` | La valeur actuelle |
| `object-name`, `description` | Souvent très parlants : « Salle serveurs, soufflage » |
| `out-of-service` | Vrai : la valeur est **déconnectée** du réel |
| `priority-array` | 16 niveaux de priorité d'écriture |

### Priorités d'écriture
La valeur la plus prioritaire l'emporte ; **1** est la plus forte. Une écriture oubliée en priorité 8 (manuel) bloque le programme horaire pendant des mois : c'est la panne la plus courante. La libérer consiste à écrire `NULL` à la **même** priorité.

### Services
| Code | Service | Vigilance |
|---|---|---|
| 8 / 0, sans accusé | `who-Is` / `i-Am` | Découverte |
| 12 / 14 | `readProperty` / multiple | Lecture |
| **15 / 16** | `writeProperty` / multiple | **Ordre** |
| **17** | `deviceCommunicationControl` | Fait **taire** un équipement |
| **20** | `reinitializeDevice` | Redémarrage |

Les services 17 et 20 peuvent demander un mot de passe : l'activer. Il circule en clair sur BACnet/IP.

### Diffusion et BBMD
`who-Is` est une **diffusion** : elle ne passe pas les routeurs. Un **BBMD** la relaie d'un sous-réseau à l'autre ; un équipement extérieur peut s'y inscrire comme *foreign device*. Un BBMD joignable depuis Internet donne donc accès à **tout** le bâtiment.

### BACnet/SC
```text
[Régulateur SC] ──TLS──►┐
[Supervision SC] ─TLS──►│ CONCENTRATEUR (hub) │ + un second en secours
[Routeur SC ↔ IP] ─TLS─►┘
        └── anciens équipements BACnet/IP et MS/TP, réseau séparé
```
| Point [S1] | Apport |
|---|---|
| Connexions **sortantes** vers un concentrateur | Pas de diffusion, pas de BBMD |
| TLS 1.3, certificats des deux côtés | Seuls les équipements inscrits participent |
| Concentrateur de secours | Panne tolérée |
| Routeur vers l'ancien | Migration par étapes |

**Limite** : derrière le routeur, l'ancien réseau reste sans protection. Et un équipement inscrit garde le droit d'écrire partout, sauf réglage contraire.

### Migration
1. Inventaire : instance, modèle, version, emplacement, adresse.
2. Séparer le réseau de bâtiment du réseau bureautique.
3. Supprimer les BBMD inutiles et tout accès Internet.
4. Installer deux concentrateurs et **une autorité de certification** dédiée.
5. Déplacer la supervision, puis les équipements bâtiment par bâtiment.
6. Suivre les dates d'expiration des certificats.

### Filtres Wireshark
| Besoin | Filtre [S3] [S4] |
|---|---|
| Écritures | `bacapp.type == 0 && bacapp.confirmed_service in {15, 16}` |
| Silence, redémarrage | `bacapp.type == 0 && bacapp.confirmed_service in {17, 20}` |
| Inscription à un BBMD | `bvlc.function == 0x05` |
| Découverte | `bacapp.unconfirmed_service == 8` |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Équipement vu puis perdu | Deux équipements avec la **même instance** |
| Rien d'un autre sous-réseau | BBMD absent ou mal réglé |
| Écriture acceptée sans effet | Priorité plus forte déjà écrite |
| MS/TP lent | Adresses, débit, terminaison |

## Risques et attaques
| Attaque | Conséquence concrète |
|---|---|
| Écriture d'une consigne [S6] | Salle serveurs en surchauffe, laboratoire hors norme |
| Service 17 | Équipement muet, alarme jamais reçue |
| Lecture des plannings et des accès | Heures d'absence connues |
| BBMD exposé | Entrée dans le bâtiment depuis Internet |
| Passage du réseau de bâtiment vers la bureautique | Porte dérobée : souvent posée par un prestataire |

**Le réseau du bâtiment est souvent oublié** : installé par le chauffagiste, sans l'informatique, avec un accès distant permanent. Commencer par le trouver.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) ; zone dédiée, refus par défaut (R101, R102) | Essentiel | Recommandation | [S7] |
| Réseau de bâtiment séparé de la bureautique (R101) | Essentiel | Recommandation | [S7] |
| Accès des prestataires par télémaintenance maîtrisée (R129) | Essentiel | Recommandation | [S7] |
| BACnet/SC pour le neuf (R155) | Renforcé | Recommandation | [S7] [S1] |
| Tunnel ou réseau dédié pour l'ancien (R154) | Renforcé | Recommandation | [S7] |
| Mot de passe sur les services 17 et 20 | Essentiel | Avis | — |
| Limites matérielles : thermostat de sécurité indépendant du réseau | Essentiel | Avis | — |
| Alerte sur les écritures hors supervision | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark tcpdump iproute2
python3 -m venv /opt/ot && /opt/ot/bin/pip install bacpypes3
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

**`regulateur.py`**
```python
# Faux régulateur de chauffage BACnet/IP, sur une adresse de laboratoire
import asyncio, sys
from bacpypes3.argparse import SimpleArgumentParser
from bacpypes3.app import Application
from bacpypes3.local.analog import AnalogValueObject, AnalogInputObject
async def main():
    a = SimpleArgumentParser().parse_args(["--name", "CTA-1", "--instance", "1001", "--address", "10.40.0.10/24"])
    app = Application.from_args(a)
    app.add_object(AnalogInputObject(objectIdentifier=("analog-input", 1), objectName="Température soufflage", presentValue=19.5))
    app.add_object(AnalogValueObject(objectIdentifier=("analog-value", 1), objectName="Consigne", presentValue=20.0))
    await asyncio.sleep(float(sys.argv[1]))
asyncio.run(main())
```

**`supervision.py`**
```python
# Client BACnet : lit les objets du régulateur puis change la consigne, sans aucun identifiant
import asyncio
from bacpypes3.argparse import SimpleArgumentParser
from bacpypes3.app import Application
from bacpypes3.pdu import Address
from bacpypes3.primitivedata import ObjectIdentifier
async def main():
    app = Application.from_args(SimpleArgumentParser().parse_args(["--name", "poste", "--instance", "999", "--address", "10.40.0.5/24"]))
    R = Address("10.40.0.10")
    for o in await app.read_property(R, ObjectIdentifier("device,1001"), "object-list"):
        print(o, "|", await app.read_property(R, o, "object-name"), end="")
        print(" |", await app.read_property(R, o, "present-value") if str(o).startswith("analog") else "")
    C = ObjectIdentifier("analog-value,1")
    await app.write_property(R, C, "present-value", 45.0)
    print("Consigne après écriture :", await app.read_property(R, C, "present-value"))
asyncio.run(main())
```

```bash
export PYTHONWARNINGS=ignore PYTHONUNBUFFERED=1
ip addr add 10.40.0.10/24 dev lo; ip addr add 10.40.0.5/24 dev lo      # deux adresses dans le conteneur
tcpdump -i lo -w b.pcap -U udp port 47808 2>/dev/null & sleep 1
python regulateur.py 7 & sleep 2.5
python supervision.py; sleep 1; kill %1
echo "== L'écriture, vue sur le réseau"
tshark -n -r b.pcap -Y "bacapp.type == 0 && bacapp.confirmed_service in {15, 16, 17, 20}" \
  -T fields -e frame.number -e ip.src -e _ws.col.info -e bacapp.present_value.real 2>/dev/null
```

Résultat obtenu :
```text
device,1001 | CTA-1 | 
network-port,1 | NetworkPort-1 | 
analog-input,1 | Température soufflage | 19.5
analog-value,1 | Consigne | 20.0
Consigne après écriture : 45.0
== L'écriture, vue sur le réseau
15	10.40.0.5	Confirmed-REQ   writeProperty[  7] analog-value,1 present-value 	45
```

**Questions**
1. Quel identifiant le client a-t-il fourni ?
2. Quelle protection **physique** limite l'effet d'une consigne à 45 °C ?
3. Écrire en français la règle de pare-feu utile.

*Réponses :* 1. Aucun. 2. Un thermostat de sécurité câblé. 3. « UDP 47808 vers les régulateurs : seulement depuis la supervision. »

## Fiches liées
- [[KNX]]
- [[Comparatif_des_protocoles_OT]]
- [[TLS_configuration_et_versions]]
- [[Guide_Zabbix]]
- [[Wireshark_BACnet]]

## Sources
- [S1] *BACnet Secure Connect - livre blanc*, ASHRAE, version v15, 2019-05-21 — https://www.ashrae.org/file%20library/technical%20resources/bookstore/bacnet-sc-whitepaper-v15_final_20190521.pdf
- [S2] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S3] *Display Filter Reference: Building Automation and Control Network APDU*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/b/bacapp.html
- [S4] *Display Filter Reference: BACnet Virtual Link Control*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/b/bvlc.html
- [S5] *BACpypes3 - README*, Joel Bender, version page consultée, 2026-12-26 — https://github.com/JoelBender/BACpypes3
- [S6] *Unauthorized Message: Command Message (T1692.001)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T1692/001/
- [S7] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
