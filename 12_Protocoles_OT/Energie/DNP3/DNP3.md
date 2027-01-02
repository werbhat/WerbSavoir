---
id: SAV-12-021
titre: DNP3
domaine: 12_Protocoles_OT
sous_domaine: Energie/DNP3
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "A DNP3 Protocol Primer"
    organisme: DNP Users Group
    version: "Rev. A"
    date: 2005-03-20
    url: https://www.dnp.org/Portals/0/AboutUs/DNP3%20Primer%20Rev%20A.pdf
  - titre: "The DNP Secure Session Layer - DNP3 Secure Authentication version 6"
    organisme: DNP Users Group
    version: "page consultée"
    date: 2026-12-26
    url: https://www.dnp.org/LinkClick.aspx?fileticket=U6xKMy8ojYQ%3d&tabid=66&portalid=0&mid=447
  - titre: "IEEE 1815-2012 (page de présentation)"
    organisme: IEEE Standards Association
    version: "2012"
    date: 2026-12-26
    url: https://standards.ieee.org/ieee/1815/5414/
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Display Filter Reference - Distributed Network Protocol 3.0"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/d/dnp3.html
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
# DNP3

## L'essentiel en 3 lignes
- DNP3 relie un centre à des postes distants, surtout en Amérique du Nord : électricité, eau [S1].
- Sa force : le poste garde des **événements horodatés** et les transmet après une coupure.
- Sans l'option *Secure Authentication*, **un numéro déclaré suffit** pour se faire passer pour le maître.

## Fonctionnement
### Rôles et transport
| Rôle | Nom [S1] | Réseau |
|---|---|---|
| Centre de conduite | *Master* | Client TCP en général |
| Poste distant | *Outstation* | Écoute sur TCP ou UDP 20000 [S4] |
| Version protégée par TLS | – | TCP 19999 [S4] |

DNP3 existe aussi sur liaison série : voir [[Liaisons_serie_RS232_RS422_RS485_UART]].

### Structure d'une trame
```text
05 64 │ 0E │ C4 │ 0A 00 │ 01 00 │ CRC │ C1 C1 │ 03 │ 0C 01 28 … │ CRC
début │ lg │ctl │ dest. │source │     │trans.,│fonc-│ objets
      │    │    │  10   │   1   │     │applic.│tion │
```
| Point [S1] | Valeur |
|---|---|
| Taille maximale d'une trame | 292 octets |
| Contrôle d'erreur | Un CRC de 2 octets tous les **16 octets** |
| Message long | Découpé en plusieurs trames par la couche transport |

Le CRC détecte le **bruit**. Il se recalcule en une ligne : ce n'est pas une signature.

### Données : groupes, variations, points
| Groupe | Contenu |
|---|---|
| 1 | Entrées binaires, état actuel |
| 2 | Entrées binaires, **événements** |
| 12 | Commande d'une sortie binaire (CROB) |
| 20 / 22 | Compteurs / événements |
| 30 / 32 | Mesures / événements [S1] |
| 41 | Consigne analogique |
| 60 | Classes 0 à 3 |

La *variation* dit le format (16 bits, 32 bits, avec heure). Les points sont numérotés **à partir de 0** [S1] : une erreur d'un rang est la panne classique à la mise en service.

### État et événements
| Classe | Contenu |
|---|---|
| **0** | L'état complet, à l'instant |
| **1, 2, 3** | Les événements, rangés par priorité ou par usage [S1] |

| Façon de faire | Principe | Pour |
|---|---|---|
| Interrogation des événements | Souvent, peu de données | Le cas courant |
| Lecture de classe 0 | De temps en temps, contrôle d'intégrité | Rattraper un écart |
| **Envoi spontané** (*unsolicited*) | Le poste parle le premier | Beaucoup de postes, réaction rapide [S1] |

### Fonctions à connaître
| Code | Nom | Vigilance |
|---|---|---|
| 1 | *Read* | – |
| 2 | *Write* | Réglages, heure |
| 3 / 4 | *Select* / *Operate* | **Ordre en deux temps** |
| 5 / 6 | *Direct Operate* / sans accusé | **Ordre** |
| **13 / 14** | *Cold* / *Warm Restart* | Redémarrage |
| **18** | *Stop Application* | Arrêt |
| 20 / **21** | Activer / **couper** l'envoi spontané | Rend le centre aveugle |
| 32, 33 | Authentification | Bon signe |
| 129 / 130 | Réponse / réponse spontanée | – |

Codes contrôlés dans les tables du décodeur Wireshark.

### Les générations de sécurité
| Version | Principe |
|---|---|
| DNP3 seul | Aucune authentification |
| **SAv5** | Défi et réponse sur les fonctions critiques |
| **SAv6**, *Secure Session Layer* [S2] | **Tous** les messages authentifiés, chiffrement possible, certificats X.509, fondé sur l'IEC 62351-5, peut cohabiter avec SAv5 |
| **AMP** [S2] | Autorité centrale : inscrire, autoriser, révoquer |

La page de l'IEEE classe la norme 1815-2012 comme *inactive-reserved* et mentionne un projet de révision [S3]. **Demander au fabricant quelle version est réellement livrée** : « compatible DNP3 » ne dit rien de la sécurité.

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| | TLS (port 19999) | Secure Authentication |
|---|---|---|
| Protège | La connexion TCP | Le message, même à travers un concentrateur |
| Liaison série | ❌ Non | ✅ **Oui** |
| Chiffre | ✅ Oui | ⚠️ En SAv6 seulement |

Les deux se complètent.

### Filtres Wireshark
| Besoin | Filtre [S5] |
|---|---|
| Commandes | `dnp3.al.func in {3, 4, 5, 6}` |
| Redémarrage, arrêt | `dnp3.al.func in {13, 14, 18}` |
| Envoi spontané coupé | `dnp3.al.func == 21` |
| Fonction refusée | `dnp3.al.iin.fcni == 1` |
| Adresse d'un maître | `dnp3.src == 1` |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Aucune réponse | Adresses DNP3 source et destination, puis port |
| Valeurs décalées d'un point | Numérotation à partir de 0 ou de 1 |
| Événements perdus | Mémoire du poste pleine, indicateur de débordement |
| Heures fausses | Qui règle l'heure ? Une seule source |
| Ordre refusé | Délai entre sélection et exécution dépassé |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Faux maître [S6] | Accès réseau, pas de *Secure Authentication* | Filtrage, SAv5 ou SAv6, TLS |
| Redémarrages en boucle | Idem | Interdire 13 et 14 au pare-feu industriel |
| Couper l'envoi spontané | Idem | Alerte sur 21, lecture d'intégrité |
| Remplir la mémoire d'événements | Poste compromis | Alerte de débordement |
| Fausse réponse vers le centre | Homme du milieu | TLS |
| Liaison radio ou série non protégée | Proximité | Chiffrement de liaison, SA |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) ; zone dédiée, refus par défaut (R101, R102) | Essentiel | Recommandation | [S7] |
| Flux protégés en intégrité et authenticité hors réseau maîtrisé (R134) | Essentiel | Recommandation | [S7] |
| Protocole sécurisé quand il existe (R155) : SAv6 et TLS, SAv5 à défaut | Renforcé | Recommandation | [S7] [S2] |
| Tunnel entre sites sinon (R154) | Renforcé | Recommandation | [S7] |
| Fonctions de redémarrage et d'arrêt bloquées par le pare-feu industriel | Renforcé | Avis | — |
| Adresses de maîtres autorisées limitées dans le poste (R162) | Renforcé | Recommandation | [S7] |
| Contrôle de plage et verrouillages dans le poste (R196) | Renforcé | Recommandation | [S7] |
| Autorité centrale et révocation (AMP) | Élevé | Avis | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`dnp3.py`**
```python
# Fabrique des trames DNP3 pour les décoder : rien n'est envoyé sur un réseau
import struct
from scapy.all import Ether, IP, TCP, Raw, wrpcap
MAITRE, INCONNU, POSTE = "10.20.0.5", "10.20.0.66", "10.30.1.10"
def crc(o):
    c = 0
    for b in o:
        c ^= b
        for _ in range(8): c = c >> 1 ^ 0xA6BC if c & 1 else c >> 1
    return struct.pack("<H", ~c & 0xFFFF)
def trame(ctrl, dst, src, hexa):
    d = bytes.fromhex(hexa); t = struct.pack("<HBBHH", 0x6405, 5 + len(d), ctrl, dst, src)
    r = t + crc(t)                                    # un CRC pour l'en-tête...
    for i in range(0, len(d), 16): r += d[i:i+16] + crc(d[i:i+16])   # ...puis un tous les 16 octets
    return r
seq = {}
def p(src, dst, sp, dp, d):
    n = seq.get(src, 1); seq[src] = n + len(d)
    return Ether(src="02:00:00:00:00:%02x" % int(src.split(".")[3]), dst="02:00:00:00:00:fe") / IP(src=src, dst=dst) / TCP(sport=sp, dport=dp, flags="PA", seq=n) / Raw(d)
M = lambda h, ip=MAITRE: p(ip, POSTE, 40000, 20000, trame(0xC4, 10, 1, h))      # du maître 1 au poste 10
R = lambda h: p(POSTE, MAITRE, 20000, 40000, trame(0x44, 1, 10, h))             # réponse
croix = "0c0128010005000301" + "64000000" + "00000000" + "00"                   # groupe 12, point 5, fermer 100 ms
wrpcap("dnp3.pcap", [
    M("c0c0013c02063c03063c04063c0106"),   # 1 lire les événements (classes 1, 2, 3) et l'état complet (classe 0)
    R("c0c08100000101000003" + "05"),      # 2 réponse : 4 entrées binaires
    M("c1c103" + croix),                   # 3 sélectionner
    M("c2c204" + croix),                   # 4 exécuter
    M("c3c305" + croix, INCONNU),          # 5 commande directe, par une machine inconnue qui se dit « maître 1 »
    M("c4c40d", INCONNU),                   # 6 redémarrage à froid
    M("c5c5153c02063c03063c0406", INCONNU)])  # 7 couper les envois spontanés
```

```bash
python3 dnp3.py
echo "== Le dialogue"
tshark -n -r dnp3.pcap -T fields -e frame.number -e ip.src -e dnp3.src -e _ws.col.info 2>/dev/null
echo "== Fonctions critiques"
tshark -n -r dnp3.pcap -Y 'dnp3.al.func in {3, 4, 5, 6, 13, 14, 18, 21}' \
  -T fields -e frame.number -e ip.src -e dnp3.al.func 2>/dev/null
echo "== Même adresse DNP3, deux machines ?"
tshark -n -r dnp3.pcap -Y 'dnp3.src == 1' -T fields -e ip.src 2>/dev/null | sort | uniq -c
```

Résultat obtenu :
```text
== Le dialogue
1	10.20.0.5	1	Read, Class 0123
2	10.30.1.10	10	Response
3	10.20.0.5	1	Select
4	10.20.0.5	1	Operate
5	10.20.0.66	1	Direct Operate
6	10.20.0.66	1	Cold Restart
7	10.20.0.66	1	Disable Spontaneous Messages
== Fonctions critiques
3	10.20.0.5	3
4	10.20.0.5	4
5	10.20.0.66	5
6	10.20.0.66	13
7	10.20.0.66	21
== Même adresse DNP3, deux machines ?
      3 10.20.0.5
      3 10.20.0.66
```

**Questions**
1. Comment le poste pourrait-il voir que les trames 5 à 7 ne viennent pas du vrai maître ?
2. Pourquoi la trame 7 est-elle une bonne préparation à une attaque ?
3. Quelle règle simple tirer du dernier tableau ?

*Réponses :* 1. Il ne le peut pas : l'adresse DNP3 annoncée est la bonne. 2. Le poste n'enverra plus de lui-même ses changements. 3. Une adresse DNP3 de maître doit toujours venir de la même adresse IP.

## Fiches liées
- [[IEC_104_fonctionnement]]
- [[IEC_104_securite]]
- [[Comparatif_des_protocoles_OT]]
- [[Liaisons_serie_RS232_RS422_RS485_UART]]
- [[Wireshark_DNP3]]

## Sources
- [S1] *A DNP3 Protocol Primer*, DNP Users Group, version Rev. A, 2005-03-20 — https://www.dnp.org/Portals/0/AboutUs/DNP3%20Primer%20Rev%20A.pdf
- [S2] *The DNP Secure Session Layer - DNP3 Secure Authentication version 6*, DNP Users Group, version page consultée, 2026-12-26 — https://www.dnp.org/LinkClick.aspx?fileticket=U6xKMy8ojYQ%3d&tabid=66&portalid=0&mid=447
- [S3] *IEEE 1815-2012 (page de présentation)*, IEEE Standards Association, version 2012, 2026-12-26 — https://standards.ieee.org/ieee/1815/5414/
- [S4] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S5] *Display Filter Reference: Distributed Network Protocol 3.0*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/d/dnp3.html
- [S6] *Unauthorized Message: Command Message (T1692.001)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T1692/001/
- [S7] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
