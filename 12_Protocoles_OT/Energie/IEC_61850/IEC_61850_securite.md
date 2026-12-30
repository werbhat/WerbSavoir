---
id: SAV-12-023
titre: IEC 61850 - sécurité
domaine: 12_Protocoles_OT
sous_domaine: Energie/IEC_61850
niveau: Élevé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "IEC 62351-6:2020 (page de présentation)"
    organisme: IEC
    version: "2020"
    date: 2026-12-26
    url: https://webstore.iec.ch/en/publication/63742
  - titre: "IEC 62351-9:2023 (page de présentation)"
    organisme: IEC
    version: "2023"
    date: 2026-12-26
    url: https://webstore.iec.ch/en/publication/66864
  - titre: "RFC 8052 - Group Domain of Interpretation (GDOI) Protocol Support for IEC 62351 Security Services"
    organisme: IETF
    version: "RFC 8052"
    date: 2017-06
    url: https://www.rfc-editor.org/rfc/rfc8052
  - titre: "libIEC61850 - README"
    organisme: MZ Automation
    version: "1.6.3"
    date: 2026-12-26
    url: https://github.com/mz-automation/libiec61850/blob/v1.6/README.md
  - titre: "Industroyer2 - Industroyer reloaded"
    organisme: ESET Research
    version: "page consultée"
    date: 2022-04-12
    url: https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
  - titre: "Industroyer (S0604)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0604/
  - titre: "Display Filter Reference - GOOSE"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/g/goose.html
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# IEC 61850 : sécurité

## L'essentiel en 3 lignes
- Le message le plus critique, **GOOSE**, n'a ni adresse IP, ni session, ni mot de passe : les protections habituelles ne le voient pas.
- La norme **IEC 62351** ajoute l'authentification : partie 4 pour MMS, partie 6 pour GOOSE et SV [S1].
- En attendant les équipements compatibles : commutateurs verrouillés, ports fermés, et **détection sur `stNum`**.

## Fonctionnement
### Quelle partie de l'IEC 62351 pour quoi
| Partie | Couvre |
|---|---|
| **-3** | TLS pour les liaisons TCP |
| **-4** | MMS, sécurité de bout en bout [S2] |
| **-6** | GOOSE, SV et autres protocoles issus de l'IEC 61850 [S1] |
| **-8** | Rôles et droits |
| **-9** | Gestion des clés [S2] |

### Comment GOOSE est protégé
| Question | Réponse |
|---|---|
| Faut-il chiffrer ? | L'**authenticité** passe d'abord ; le chiffrement est possible [S3] |
| Par quel moyen ? | Un code d'authentification (MAC) ajouté au message [S3] |
| Avec quelle clé ? | Une clé **de groupe**, car il y a plusieurs abonnés |
| Qui la distribue ? | Un serveur de clés, par le protocole GDOI [S3] [S2] |

**Limite d'une clé de groupe** : tout membre peut fabriquer un message valide. Un IED compromis reste dangereux.

### Ce qui change pour l'exploitant
| Sujet | À prévoir |
|---|---|
| Serveur de clés | Redondé ; que se passe-t-il s'il tombe ? |
| Horloge | Indispensable à la validité |
| Remplacement d'un IED en urgence | Inscription rapide, procédure répétée |
| Mélange ancien et nouveau | Tous les abonnés doivent comprendre la protection |
| Essais | Vérifier les **temps de déclenchement** avec la protection active |

**La sûreté d'abord** : une protection électrique qui ne déclenche plus à cause d'un certificat périmé est plus dangereuse que l'absence de chiffrement. Écrire et tester le comportement en cas d'échec.

### Protéger dès maintenant, sans changer les IED
| Mesure sur le commutateur | Effet |
|---|---|
| Ports libres désactivés | Pas de branchement discret |
| Adresse MAC attendue par port | Freine l'appareil étranger |
| 802.1X pour les postes de maintenance | Identité avant accès |
| Listes de filtrage sur EtherType et MAC multicast | GOOSE accepté seulement des ports prévus |
| VLAN dédiés, jamais le VLAN 1 | Portée réduite |
| Administration séparée | Pas de détournement du commutateur |

Principe d'une liste, à adapter à la syntaxe du fabricant :
```text
Port du relais PROT1      : autoriser EtherType 0x88B8 vers 01-0C-CD-01-00-01, source = MAC de PROT1
Tous les autres ports     : refuser   EtherType 0x88B8 et 0x88BA en entrée
Port de maintenance       : refuser   EtherType 0x88B8 et 0x88BA
```

### MMS
| Mesure | Détail |
|---|---|
| Filtrage | TCP 102 : supervision et passerelle seulement |
| TLS mutuel | Selon l'IEC 62351-3 et -4, si disponible [S4] |
| Comptes et rôles | Lecture, conduite, réglage séparés |
| Fichiers | Suppression et envoi interdits si inutiles |
| Réglages | Changement de groupe de réglages : journalisé et alerté |

### Détecter
| Anomalie | Règle | Explications innocentes |
|---|---|---|
| Émetteur inconnu | Couple `gocbRef` et MAC absent du SCD | Remplacement d'un IED |
| `stNum` **recule** | Nouveau < ancien | Redémarrage de l'IED |
| `stNum` **saute** | Écart supérieur à 1 | Messages perdus |
| Deux sources pour un `gocbRef` | Deux MAC | Aucune : **alerte haute** |
| `simulation` vrai hors essai | Drapeau à 1 | Oubli après essai |
| Commande MMS hors manœuvre | Rapprocher du cahier | – |

## Risques et attaques
### Pourquoi `stNum` est au centre
Un abonné garde le dernier numéro reçu. Si un message étranger annonce un numéro **beaucoup plus grand**, l'abonné peut ensuite tenir les vrais messages pour anciens et les ignorer. L'exercice montre la trace laissée ; c'est aussi elle qui permet de le détecter.

### Cas réel
**Industroyer** (2016) contenait un module IEC 61850 [S5] [S6] : la connaissance de cette norme existe chez les attaquants depuis dix ans.

| Scénario | Effet | Première parade |
|---|---|---|
| GOOSE fabriqué | Déclenchement ou blocage | Filtrage par port |
| Saturation du bus | Messages utiles perdus | Limitation de débit, VLAN |
| Fausses mesures SV | Protection trompée | Bus de procédé isolé |
| Poste de maintenance compromis | Réglages modifiés | Poste dédié (R190) |
| Fichier SCD volé | Attaque préparée | Classement, chiffrement |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ports libres désactivés, locaux et armoires fermés (R182, R184) | Essentiel | Recommandation | [S8] |
| Filtrage MAC et EtherType sur les commutateurs (R113) | Renforcé | Recommandation | [S8] |
| TCP 102 limité à la supervision et à la passerelle (R102) | Essentiel | Recommandation | [S8] |
| Poste de configuration dédié, sans Internet (R190, R122) | Essentiel | Recommandation | [S8] |
| MMS protégé selon l'IEC 62351-4 | Renforcé | Norme | [S2] |
| GOOSE et SV authentifiés selon l'IEC 62351-6 | Élevé | Norme | [S1] |
| Clés de groupe gérées selon l'IEC 62351-9 | Élevé | Norme | [S2] |
| Sonde qui connaît le SCD (R139) | Élevé | Recommandation | [S8] |
| Comportement en cas d'échec de la sécurité défini et testé | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`goose.py`**
```python
# Fabrique une capture GOOSE : rien n'est envoyé sur un réseau
import struct
from scapy.all import Ether, Dot1Q, Raw, wrpcap
def ent(n): return n.to_bytes(n.bit_length() // 8 + 1, "big")
def tlv(t, v): return bytes([t, len(v)]) + v if len(v) < 128 else bytes([t, 0x81, len(v)]) + v
def goose(st, sq, declenche, t, src="02:00:00:00:00:11"):
    pdu = (tlv(0x80, b"PROT1LD0/LLN0$GO$gcb_dec") + tlv(0x81, ent(2000)) + tlv(0x82, b"PROT1LD0/LLN0$ds_dec") + tlv(0x83, b"DEC1")
           + tlv(0x84, bytes(8)) + tlv(0x85, ent(st)) + tlv(0x86, ent(sq)) + tlv(0x87, b"\0") + tlv(0x88, ent(1)) + tlv(0x89, b"\0")
           + tlv(0x8A, ent(1)) + tlv(0xAB, tlv(0x83, b"\1" if declenche else b"\0")))
    a = tlv(0x61, pdu)
    p = Ether(src=src, dst="01:0c:cd:01:00:01") / Dot1Q(vlan=10, prio=4, type=0x88B8) / Raw(struct.pack(">HHHH", 1, len(a) + 8, 0, 0) + a)
    p.time = 1700000000 + t; return p
X = "02:00:00:00:00:66"
wrpcap("goose.pcap", [
    goose(7, 40, 0, 0), goose(7, 41, 0, 1), goose(7, 42, 0, 2),                      # repos : 1 message par seconde
    goose(8, 0, 1, 2.4), goose(8, 1, 1, 2.404), goose(8, 2, 1, 2.412), goose(8, 3, 1, 2.428),   # défaut : rafale
    goose(99, 0, 0, 3, X),                                                           # appareil étranger, numéro plus grand
    goose(8, 4, 1, 3.4)])                                                            # le vrai relais semble maintenant « ancien »
```

**`surveille_goose.py`**
```python
# Règles simples de détection sur un flux GOOSE, lu par tshark
import subprocess, sys
CH = ["frame.time_relative", "eth.src", "goose.gocbRef", "goose.stNum", "goose.sqNum"]
o = subprocess.run(["tshark", "-n", "-r", sys.argv[1], "-Y", "goose", "-T", "fields"] + [x for c in CH for x in ("-e", c)], capture_output=True, text=True).stdout
ATTENDU, etat = {"PROT1LD0/LLN0$GO$gcb_dec": "02:00:00:00:00:11"}, {}
for l in o.splitlines():
    t, mac, ref, st, sq = l.split("\t"); st, sq = int(st), int(sq); a = []
    if ATTENDU.get(ref) != mac: a.append("source inconnue " + mac)
    if ref in etat:
        s, q = etat[ref]
        if st < s: a.append(f"stNum recule ({s} -> {st})")
        elif st > s + 1: a.append(f"stNum saute ({s} -> {st})")
        elif st == s and sq <= q: a.append("sqNum répété")
    etat[ref] = st, sq
    print(f"{float(t):6.3f} s  stNum {st:3} sqNum {sq:3}  {'ALERTE : ' + ' ; '.join(a) if a else 'ok'}")
```

```bash
python3 goose.py
python3 surveille_goose.py goose.pcap
echo "== Combien de sources pour un même émetteur logique ?"
tshark -n -r goose.pcap -T fields -e goose.gocbRef -e eth.src 2>/dev/null | sort | uniq -c
```

Résultat obtenu :
```text
 0.000 s  stNum   7 sqNum  40  ok
 1.000 s  stNum   7 sqNum  41  ok
 2.000 s  stNum   7 sqNum  42  ok
 2.400 s  stNum   8 sqNum   0  ok
 2.404 s  stNum   8 sqNum   1  ok
 2.412 s  stNum   8 sqNum   2  ok
 2.428 s  stNum   8 sqNum   3  ok
 3.000 s  stNum  99 sqNum   0  ALERTE : source inconnue 02:00:00:00:00:66 ; stNum saute (8 -> 99)
 3.400 s  stNum   8 sqNum   4  ALERTE : stNum recule (99 -> 8)
== Combien de sources pour un même émetteur logique ?
      8 PROT1LD0/LLN0$GO$gcb_dec	02:00:00:00:00:11
      1 PROT1LD0/LLN0$GO$gcb_dec	02:00:00:00:00:66
```

**Questions**
1. La dernière ligne vient du **vrai** relais. Pourquoi est-elle signalée ?
2. Un relais redémarre et repart de `stNum` 1. Que dira l'outil, et que faire ?
3. Quelle mesure aurait empêché ce message d'entrer ?

*Réponses :* 1. Son numéro est redevenu inférieur au dernier vu. 2. « stNum recule » : rapprocher d'un redémarrage connu avant de conclure. 3. Le filtrage EtherType et MAC par port.

## Fiches liées
- [[IEC_61850_fonctionnement]]
- [[IEC_104_securite]]
- [[PROFINET_securite]]
- [[Guide_Wireshark]]
- [[Wireshark_IEC_61850]]

## Sources
- [S1] *IEC 62351-6:2020 (page de présentation)*, IEC, version 2020, 2026-12-26 — https://webstore.iec.ch/en/publication/63742
- [S2] *IEC 62351-9:2023 (page de présentation)*, IEC, version 2023, 2026-12-26 — https://webstore.iec.ch/en/publication/66864
- [S3] *RFC 8052 - Group Domain of Interpretation (GDOI) Protocol Support for IEC 62351 Security Services*, IETF, version RFC 8052, 2017-06 — https://www.rfc-editor.org/rfc/rfc8052
- [S4] *libIEC61850 - README*, MZ Automation, version 1.6.3, 2026-12-26 — https://github.com/mz-automation/libiec61850/blob/v1.6/README.md
- [S5] *Industroyer2: Industroyer reloaded*, ESET Research, version page consultée, 2022-04-12 — https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
- [S6] *Industroyer (S0604)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0604/
- [S7] *Display Filter Reference: GOOSE*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/g/goose.html
- [S8] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
