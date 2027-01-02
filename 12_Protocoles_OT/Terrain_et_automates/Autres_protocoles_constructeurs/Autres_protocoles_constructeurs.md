---
id: SAV-12-016
titre: Autres protocoles constructeurs - HART-IP, FINS, MELSEC, CODESYS, GE-SRTP, Niagara Fox
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/Autres_protocoles_constructeurs
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "HART-IP Developer Kit et présentation"
    organisme: FieldComm Group
    version: "page consultée"
    date: 2026-12-26
    url: https://www.fieldcommgroup.org/technologies/hart-ip
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Display Filter Reference - HART_IP Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/h/hart_ip.html
  - titre: "Display Filter Reference - OMRON FINS Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/o/omron.html
  - titre: "omron-info - script NSE"
    organisme: Nmap
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/nsedoc/scripts/omron-info.html
  - titre: "fox-info - script NSE"
    organisme: Nmap
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/nsedoc/scripts/fox-info.html
  - titre: "SLMP Reference Manual (SH-080956ENG)"
    organisme: Mitsubishi Electric
    version: "M"
    date: 2026-12-26
    url: https://dl.mitsubishielectric.com/dl/fa/document/manual/plc/sh080956eng/sh080956engm.pdf
  - titre: "INCONTROLLER (S1045)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1045/
  - titre: "APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "PACSystems RX3i and RSTi-EP Controllers, Secure Deployment Guide (GFK-2830AD)"
    organisme: Emerson
    version: "AD"
    date: 2025-01-01
    url: https://download.astor.com.pl/dokumentacja/EMERSON/Kontrolery%20PAC/PACSystems%20CPL410%20__%20CPE400/Podr%C4%99czniki/GFK-2830AD-Secure-Deployment-Guide.pdf
  - titre: "CODESYS Control, ports utilisés"
    organisme: CODESYS
    version: "aide en ligne"
    date: 2026-12-27
    url: https://content.helpme-codesys.com/en/CODESYS%20Control/_rtsl_start_page.html
  - titre: "CODESYS Security Whitepaper"
    organisme: CODESYS
    version: "10.0"
    date: 2026-12-27
    url: https://api-de.codesys.com/fileadmin/user_upload/CODESYS_Group/Ecosystem/Up-to-Date/Security/CODESYS-Security-Whitepaper.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Autres protocoles constructeurs : HART-IP, FINS, MELSEC, CODESYS, GE-SRTP, Niagara Fox

## L'essentiel en 3 lignes
- Chaque fabricant a son protocole d'automate. Les noms changent, **le défaut est le même** : l'ordre est obéi sans preuve d'identité, ou avec une preuve faible.
- La méthode de défense est donc commune : **savoir ce que l'on a**, cloisonner, puis surveiller les ordres dangereux.
- Les ports ci-dessous servent à **reconnaître** ces flux dans vos journaux, pas à parcourir un réseau de production.

## Fonctionnement
### Tableau de reconnaissance

**Légende** : ✅ oui · ❌ non

| Protocole | Fabricant, usage | Port habituel | Décodé par Wireshark |
|---|---|---|---|
| **HART-IP** | Instruments de mesure, procédés [S1] | TCP et UDP 5094 [S2] | ✅ Oui, `hart_ip` [S3] |
| **FINS** | Automates Omron | UDP et TCP 9600 [S5] | ✅ Oui, `omron` [S4] |
| **MELSEC / SLMP** | Automates Mitsubishi [S7] | **Choisi dans la configuration** | ❌ Non, dans la version 4.4 contrôlée |
| **CODESYS** | Environnement repris par de nombreux fabricants | **UDP 1740 à 1743** et **TCP 11740 à 11743** pour l'automate, **TCP 1217** pour la passerelle [S12]. Le livre blanc ne donne que 11740 en TCP [S13] | ❌ Non |
| **GE-SRTP** | Automates GE, aujourd'hui Emerson | **TCP 18245** [S11] | ❌ Non |
| **Niagara Fox** | Supervision de bâtiment Tridium | TCP 1911 [S6] | ❌ Non |

**Un numéro de port n'est pas une preuve.** Au registre IANA, 9600 et 1911 sont attribués à d'autres usages [S2] : confirmer par l'inventaire ou par le contenu.

### HART et HART-IP
HART superpose un signal numérique au courant **4–20 mA** d'un capteur. HART-IP porte les mêmes commandes sur Ethernet.

| Message | Code | Rôle |
|---|---|---|
| *Session Initiate* | 0 | Ouvrir |
| *Session Close* | 1 | Fermer |
| *Keep Alive* | 2 | Maintenir |
| *Pass Through* | 3 | Transporter une commande HART |

Une passerelle HART-IP donne accès à **tous** les capteurs qui sont derrière. Changer l'échelle d'un capteur fausse la mesure sans rien arrêter : c'est discret, donc grave. Beaucoup d'instruments ont un **cavalier matériel** de protection en écriture : l'employer.

### FINS (Omron)
| Commande | Code | Vigilance |
|---|---|---|
| Lire le modèle | `0501` | Inventaire |
| Lire la mémoire | `0101` | Supervision |
| **Écrire la mémoire** | `0102` | Ordre |
| **Marche** / **arrêt** / **remise à zéro** | `0401` / `0402` / `0403` | Critique |
| Écrire le programme | `0307` | Critique |
| Forcer un bit | `2301` | Critique |

Codes contrôlés dans les tables du décodeur Wireshark. L'en-tête FINS contient des adresses de réseau, de nœud et d'unité, **déclarées par l'émetteur** : elles n'authentifient rien.

### MELSEC et SLMP (Mitsubishi)
SLMP est le nom public du dialogue avec ces automates. Une requête de type 3E commence par `50 00` [S7]. Le manuel prévoit un **mot de passe distant** : commandes `1630` (ouvrir) et `1631` (fermer) [S7]. C'est une barrière utile, mais envoyée par le même réseau : la compléter par un filtrage.

### CODESYS
Un même moteur d'exécution se trouve dans des automates de **marques différentes** : une faille touche donc plusieurs fabricants à la fois. Conséquence : inventorier le **moteur et sa version**, pas seulement la marque inscrite sur le boîtier.

### GE-SRTP et Niagara Fox
GE-SRTP sert à la lecture, à l'écriture et à la programmation d'automates GE. Fox relie les stations et la supervision Niagara ; un simple échange peut révéler version et nom de la station, comme le montre l'existence d'un script d'inventaire public [S6]. Préférer les versions chiffrées de ces échanges et couper l'ancienne.

### Méthode d'inventaire, sans risque
1. **Écouter** : port miroir, capture de 24 h, voir [[Analyser_le_trafic_OT_avec_Wireshark]].
2. Lister les ports vus **et les couples** poste-automate.
3. Comparer à la liste des équipements de la maintenance.
4. Pour chaque inconnu : demander, ouvrir l'armoire, lire l'étiquette.
5. Consigner : protocole, version, usage, propriétaire.

```bash
# Couples et ports les plus fréquents dans une capture existante
tshark -n -r capture.pcap -T fields -e ip.src -e ip.dst -e udp.dstport -e tcp.dstport \
  | sort | uniq -c | sort -rn | head -30
```

### Que demander au fournisseur
| Question | Bonne réponse |
|---|---|
| Quels ports l'équipement écoute-t-il ? | Une liste écrite |
| Peut-on désactiver l'ancien protocole ? | Oui, et comment |
| Existe-t-il une version authentifiée et chiffrée ? | Depuis quelle version |
| Peut-on limiter les adresses autorisées ? | Oui |
| L'écriture peut-elle être bloquée par une clé ou un cavalier ? | Oui |

## Risques et attaques
**INCONTROLLER**, analysé en 2022, montre que ces protocoles sont des cibles réelles [S8] [S9] :

| Capacité décrite par le MITRE [S8] | Leçon |
|---|---|
| Emploie CODESYS, Modbus et OPC UA | Un seul outil parle plusieurs protocoles |
| Télécharge un programme dans un automate par CODESYS | Protéger la fonction de programmation |
| Se connecte à des automates Omron avec des identifiants **codés en dur** (CVE-2022-34151) | Corriger, filtrer |
| Change des réglages de variateurs EtherCAT à travers l'automate | L'automate est la porte du bus |
| Passe par un automate pour atteindre un autre réseau | Un automate à deux cartes est un **routeur** |

| Défaut commun | Effet |
|---|---|
| Pas d'authentification, ou mot de passe unique | Ordre obéi |
| Version et modèle donnés à tous | Attaque préparée |
| Pare-feu réglé « tout depuis la supervision » | Un poste compromis suffit |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) ; zone dédiée, refus par défaut (R101, R102) | Essentiel | Recommandation | [S10] |
| Protocoles non sécurisés désactivés s'ils ne servent pas (R153) | Essentiel | Recommandation | [S10] |
| Mesures compensatoires sinon : filtrage, tunnel (R154) | Renforcé | Recommandation | [S10] |
| Adresses autorisées limitées sur l'équipement (R162) | Renforcé | Recommandation | [S10] |
| Protection matérielle en écriture employée quand elle existe | Essentiel | Avis | — |
| Fonction de programmation encadrée (R190) | Essentiel | Recommandation | [S10] |
| Alerte sur arrêt, écriture de programme, forçage | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`constructeurs.py`**
```python
# constructeurs.py : trames FINS (Omron) et HART-IP fabriquées, écrites dans ctr.pcap
import struct
from scapy.all import Ether, IP, UDP, Raw, wrpcap
PC, API = "192.168.20.21", "192.168.20.30"; x = bytes.fromhex
def u(src, dst, port, d, sp=40000): return Ether(src="02:00:00:00:00:15", dst="02:00:00:00:00:1e") / IP(src=src, dst=dst) / UDP(sport=sp, dport=port) / Raw(d)
def fins(cmd, d=b"", sid=1): return x("80000200 1e00 0015 00".replace(" ", "")) + bytes([sid]) + cmd + d
def hart(msg, seq, d=b""): return struct.pack(">BBBBHH", 1, 0, msg, 0, seq, 8 + len(d)) + d
wrpcap("ctr.pcap", [
    u(PC, API, 9600, fins(x("0501"), b"\0")),                                   # lire le modèle
    u(PC, API, 9600, fins(x("0101"), x("820064000001"), 2)),                    # lire un mot mémoire
    u(PC, API, 9600, fins(x("0102"), x("8200640000010258"), 3)),                # écrire un mot mémoire
    u(PC, API, 9600, fins(x("0402"), b"", 4)),                                  # arrêter l'automate
    u(PC, API, 5094, hart(0, 1, x("0100007530")), 40001),                       # ouvrir une session
    u(PC, API, 5094, hart(3, 2, x("0280000082")), 40001)])                      # commande HART 0 : identité
```

```bash
python3 constructeurs.py
echo "== Reconnaître"
tshark -n -r ctr.pcap -T fields -e frame.number -e _ws.col.protocol -e _ws.col.info 2>/dev/null
echo "== Ordres FINS critiques"
tshark -n -r ctr.pcap -Y "omron.command in {0x0102, 0x0307, 0x0401, 0x0402, 0x0403, 0x2301}" \
  -T fields -e frame.number -e ip.src -e omron.command 2>/dev/null
```

Résultat obtenu :
```text
== Reconnaître
1	OMRON	Command  : Controller Data Read
2	OMRON	Command  : Memory Area Read (D100)
3	OMRON	Command  : Memory Area Write
4	OMRON	Command  : Stop
5	HART_IP	Session Initiate Request, Sequence Number 1
6	HART_IP	Pass Through Request, Sequence Number 2
== Ordres FINS critiques
3	192.168.20.21	0x0102
4	192.168.20.21	0x0402
```

**Questions**
1. Comment écrire une règle qui alerte sur la trame 4 sans déranger l'exploitation ?
2. Le filtre par port 9600 suffit-il à dire « c'est du FINS » ?

*Réponses :* 1. Alerter sur les codes `0401` à `0403` hors des plages de maintenance annoncées. 2. Non : le décodeur suppose ; l'inventaire confirme.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[EtherCAT]]
- [[BACnet]]
- [[Modbus_securite]]
- [[Wireshark_FINS]]
- [[Wireshark_HART_IP]]
- [[Ports_des_systemes_industriels]]

## Sources
- [S1] *HART-IP Developer Kit et présentation*, FieldComm Group, version page consultée, 2026-12-26 — https://www.fieldcommgroup.org/technologies/hart-ip
- [S2] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S3] *Display Filter Reference: HART_IP Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/h/hart_ip.html
- [S4] *Display Filter Reference: OMRON FINS Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/o/omron.html
- [S5] *omron-info - script NSE*, Nmap, version page consultée, 2026-12-26 — https://nmap.org/nsedoc/scripts/omron-info.html
- [S6] *fox-info - script NSE*, Nmap, version page consultée, 2026-12-26 — https://nmap.org/nsedoc/scripts/fox-info.html
- [S7] *SLMP Reference Manual (SH-080956ENG)*, Mitsubishi Electric, version M, 2026-12-26 — https://dl.mitsubishielectric.com/dl/fa/document/manual/plc/sh080956eng/sh080956engm.pdf
- [S8] *INCONTROLLER (S1045)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S1045/
- [S9] *APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
- [S10] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S11] *PACSystems RX3i and RSTi-EP Controllers, Secure Deployment Guide (GFK-2830AD)*, Emerson, version AD, 2025-01-01 — https://download.astor.com.pl/dokumentacja/EMERSON/Kontrolery%20PAC/PACSystems%20CPL410%20__%20CPE400/Podr%C4%99czniki/GFK-2830AD-Secure-Deployment-Guide.pdf
- [S12] *CODESYS Control, ports utilisés*, CODESYS, version aide en ligne, 2026-12-27 — https://content.helpme-codesys.com/en/CODESYS%20Control/_rtsl_start_page.html
- [S13] *CODESYS Security Whitepaper*, CODESYS, version 10.0, 2026-12-27 — https://api-de.codesys.com/fileadmin/user_upload/CODESYS_Group/Ecosystem/Up-to-Date/Security/CODESYS-Security-Whitepaper.pdf
