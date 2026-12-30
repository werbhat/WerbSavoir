---
id: SAV-11-030
titre: SIP et RTP - téléphonie sur IP
domaine: 11_Protocoles_IT
sous_domaine: Web_messagerie_voix/SIP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 3261 - SIP - Session Initiation Protocol"
    organisme: IETF
    version: "RFC 3261"
    date: 2002-06
    url: https://www.rfc-editor.org/rfc/rfc3261.txt
  - titre: "RFC 3550 - RTP - A Transport Protocol for Real-Time Applications"
    organisme: IETF
    version: "RFC 3550"
    date: 2003-07
    url: https://www.rfc-editor.org/rfc/rfc3550.txt
  - titre: "RFC 3551 - RTP Profile for Audio and Video Conferences with Minimal Control"
    organisme: IETF
    version: "RFC 3551"
    date: 2003-07
    url: https://www.rfc-editor.org/rfc/rfc3551.txt
  - titre: "RFC 3711 - The Secure Real-time Transport Protocol (SRTP)"
    organisme: IETF
    version: "RFC 3711"
    date: 2004-03
    url: https://www.rfc-editor.org/rfc/rfc3711.txt
  - titre: "RFC 4568 - SDP Security Descriptions for Media Streams"
    organisme: IETF
    version: "RFC 4568"
    date: 2006-07
    url: https://www.rfc-editor.org/rfc/rfc4568.txt
  - titre: "RFC 5764 - DTLS Extension to Establish Keys for SRTP"
    organisme: IETF
    version: "RFC 5764"
    date: 2010-05
    url: https://www.rfc-editor.org/rfc/rfc5764.txt
  - titre: "RFC 8760 - The SIP Digest Access Authentication Scheme"
    organisme: IETF
    version: "RFC 8760"
    date: 2020-03
    url: https://www.rfc-editor.org/rfc/rfc8760.txt
  - titre: "RFC 8224 - Authenticated Identity Management in SIP"
    organisme: IETF
    version: "RFC 8224"
    date: 2018-02
    url: https://www.rfc-editor.org/rfc/rfc8224.txt
  - titre: "SP 800-58, Security Considerations for Voice Over IP Systems"
    organisme: NIST
    version: "SP 800-58"
    date: 2005-01
    url: https://csrc.nist.gov/pubs/sp/800/58/final
  - titre: "Display Filter Reference - SIP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/s/sip.html
  - titre: "Display Filter Reference - RTP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/r/rtp.html
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SIP et RTP : téléphonie sur IP

## L'essentiel en 3 lignes
- **SIP** établit l'appel (qui, où, comment) ; **RTP** transporte la voix, par un chemin différent.
- Sans réglage, les deux sont **en clair** : une capture suffit pour réécouter une conversation.
- Protection : SIP sur **TLS**, voix en **SRTP**, VLAN dédié, et blocage des appels surtaxés, première cause de perte d'argent.

## Fonctionnement
### Les briques
| Élément | Rôle |
|---|---|
| Téléphone, logiciel (UA) | Appelle et reçoit |
| **PBX / IPBX** | Enregistre les postes, route les appels |
| Mandataire (*proxy*) | Relaie la signalisation |
| **SBC** | Frontière avec l'opérateur ou Internet |
| Lien opérateur (*trunk SIP*) | Appels vers l'extérieur |

| Port | Usage |
|---|---|
| **5060** UDP, TCP [S12] | SIP en clair |
| **5061** TCP [S12] | SIP sur TLS (`sips`) |
| Plage UDP du PBX, à réduire | RTP ou SRTP ; un port par flux et par sens |

### Un appel
```text
101                    PBX                    102
 │── INVITE (SDP) ─────►│── INVITE ───────────►│   « voici mon adresse et mes codecs »
 │◄──────────── 180 Ringing ───────────────────│
 │◄──────────── 200 OK (SDP) ──────────────────│   « voici les miens »
 │── ACK ──────────────►│─────────────────────►│
 │◄═══════════════ RTP, la voix ══════════════►│   parfois en direct, sans le PBX
 │── BYE ──────────────►│─────────────────────►│
```
| Message [S1] | Rôle | | Réponse | Sens |
|---|---|---|---|---|
| `REGISTER` | « Le poste 101 est ici » | | 100, 180 | En cours, sonne |
| `INVITE` | Proposer un appel | | 200 | Accepté |
| `ACK` | Confirmer | | **401, 407** | Authentification demandée : **normal** une fois |
| `BYE` | Raccrocher | | 403 | Refusé |
| `CANCEL` | Annuler avant réponse | | 404, 486 | Inconnu, occupé |
| `OPTIONS` | Capacités, test de vie | | 488 | Codecs incompatibles |
| `REFER` | Transférer | | 503 | Indisponible |

### SDP : la négociation
```sdp
c=IN IP4 10.50.0.11                 adresse où envoyer la voix
m=audio 40000 RTP/AVP 0             port, profil, codecs proposés
a=rtpmap:0 PCMU/8000
```
| Profil | Voix |
|---|---|
| `RTP/AVP` | **En clair** |
| `RTP/SAVP` avec `a=crypto` | SRTP, **clé écrite dans le SDP** [S5] |
| `UDP/TLS/RTP/SAVP` avec `a=fingerprint` | SRTP, clé négociée par **DTLS** [S6] |

La RFC 4568 exige que la signalisation qui porte la clé soit elle-même protégée. **SRTP par `a=crypto` sur SIP en clair ne protège donc rien** : c'est une erreur fréquente, que l'exercice repère.

### RTP [S2]
| Champ | Sert à |
|---|---|
| Numéro de séquence | Voir pertes et désordre |
| Horodatage | Restituer au bon rythme |
| SSRC | Identifier la source |
| Type de charge [S3] | Codec : 0 = G.711 µ, 8 = G.711 A, 9 = G.722, 18 = G.729 |

RTCP, son compagnon, transporte les statistiques. SRTP [S4] chiffre la voix en AES et l'authentifie ; les en-têtes restent lisibles, donc la **qualité se mesure toujours**.

### Qualité de la voix
Repères usuels d'exploitation (*avis*, à confronter aux exigences de votre opérateur) :

| Mesure | Bon | Mauvais |
|---|---|---|
| Délai dans un sens | < 150 ms | > 300 ms |
| Gigue | < 30 ms | > 50 ms |
| Pertes | < 1 % | > 3 % |
| Débit G.711, en-têtes compris | Environ 80 à 90 kbit/s par sens | |

Marquer la voix (DSCP EF) **et** lui réserver de la bande passante : le marquage seul ne garantit rien.

### NAT : la cause de la plupart des pannes
SIP écrit des adresses **dans** ses messages. Derrière un NAT, elles sont privées et la voix se perd.

| Symptôme | Piste |
|---|---|
| **Son dans un seul sens** | Adresse privée dans le SDP, plage RTP filtrée |
| Coupure à 30 secondes environ | `ACK` perdu |
| Coupure à durée fixe, plus longue | Minuteur de session, délai UDP du pare-feu |
| Sonne, puis silence | Pare-feu, codec |
| Appels entrants perdus au repos | Entrée NAT expirée : réduire l'intervalle de `REGISTER` |
| Comportement étrange derrière une box | Fonction *SIP ALG* : la désactiver |

### Filtres et outils
| Besoin | Commande ou filtre [S10] [S11] |
|---|---|
| Un appel | `sip.Call-ID == "…"` |
| Échecs d'enregistrement | `sip.Status-Code == 403` |
| Clés exposées | `sdp.media_attr contains "crypto"` |
| Schéma d'un appel | Wireshark, *Téléphonie › Appels VoIP* |
| Pertes et gigue | `tshark -r f.pcap -q -z rtp,streams` |

> Une capture RTP contient des **conversations**. La faire seulement avec un motif, un accord et une durée courts ; l'effacer ensuite. L'interception sans droit est un délit.

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Fraude aux appels surtaxés** | Compte SIP deviné ou PBX exposé | Destinations bloquées, plafond, alerte |
| Essais de comptes | 5060 ouvert à Internet | Fermer, SBC, limite d'essais |
| Écoute | RTP en clair | SRTP |
| Cassage du mot de passe | Digest **MD5** capturé | TLS, SHA-256 [S7], mots de passe longs et aléatoires |
| Numéro affiché falsifié | `From` libre | Signature d'identité entre opérateurs [S8] |
| Saturation du PBX | Rafale d'`INVITE`, d'`OPTIONS` | SBC, limitation |
| Interface web du téléphone | Mot de passe d'usine | Changer, filtrer |
| Passage du VLAN voix au reste du réseau | Prise d'un téléphone | 802.1X, filtrage entre VLAN |
| Messagerie vocale | Code `0000` | Codes imposés, rappel externe interdit |

**La fraude se joue la nuit et le week-end** : quelques heures suffisent. Un **plafond chez l'opérateur** est la seule mesure qui tienne si toutes les autres échouent.

**Continuité** : les numéros d'urgence doivent rester joignables si le réseau, le PBX ou l'électricité tombe. Prévoir et **tester** un secours.

Le guide du NIST SP 800-58 [S9] reste une bonne vue d'ensemble, mais date de 2005 : ses protocoles et algorithmes ne sont plus une référence.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Découper le réseau en zones et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S13] |
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S13] |
| SIP jamais ouvert à tout Internet : opérateur seul, SBC ou VPN | Essentiel | Avis | — |
| Destinations surtaxées et internationales bloquées par défaut, plafond | Essentiel | Avis | — |
| Mots de passe SIP aléatoires, un par poste | Essentiel | Avis | — |
| SIP sur TLS | Renforcé | Norme | [S1] |
| SRTP, clé par DTLS, ou `a=crypto` **sous TLS uniquement** | Renforcé | Norme | [S6] [S5] |
| Digest SHA-256 au lieu de MD5 | Renforcé | Norme | [S7] |
| VLAN voix filtré, 802.1X | Renforcé | Avis | — |
| Alerte sur appels hors horaires et volume | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`sip.py`**
```python
# sip.py : fabrique appels.pcap (aucun trafic émis)
from scapy.all import IP, UDP, RTP, Raw, wrpcap
T, P, X = "10.50.0.11", "10.50.0.1", "10.50.0.66"      # téléphone, serveur (PBX), poste inconnu
t, trames = [1000.0], []
def udp(s, d, sp, dp, charge, pas=0.02):
    t[0] += pas; q = IP(src=s, dst=d) / UDP(sport=sp, dport=dp) / charge; q.time = t[0]; trames.append(q)
def sip(s, d, debut, cid, cseq, extra="", sdp=""):
    corps = sdp.replace("\n", "\r\n")
    udp(s, d, 5060, 5060, Raw((f"{debut}\r\nVia: SIP/2.0/UDP {s}:5060;branch=z9hG4bK{cid}{cseq[0]}\r\nFrom: <sip:101@lab.test>;tag=a{cid}\r\n"
        f"To: <sip:102@lab.test>\r\nCall-ID: {cid}@lab\r\nCSeq: {cseq}\r\n{extra}Content-Length: {len(corps)}\r\n\r\n{corps}").encode()))
DEFI = 'WWW-Authenticate: Digest realm="lab.test", nonce="n1", algorithm=MD5\r\n'
def rep(u, h="0" * 32): return f'Authorization: Digest username="{u}", realm="lab.test", nonce="n1", uri="sip:lab.test", response="{h}"\r\n'
SDP = "v=0\no=- 1 1 IN IP4 {ip}\ns=-\nc=IN IP4 {ip}\nt=0 0\nm=audio {port} RTP/{prof} 0\na=rtpmap:0 PCMU/8000\n{plus}"
# 1. enregistrement normal
sip(T, P, "REGISTER sip:lab.test SIP/2.0", "r1", "1 REGISTER"); sip(P, T, "SIP/2.0 401 Unauthorized", "r1", "1 REGISTER", DEFI)
sip(T, P, "REGISTER sip:lab.test SIP/2.0", "r1", "2 REGISTER", rep("101")); sip(P, T, "SIP/2.0 200 OK", "r1", "2 REGISTER")
# 2. appel, puis voix : 100 paquets de 20 ms, dont 3 perdus
def appel(cid, prof, plus=""):
    sip(T, P, "INVITE sip:102@lab.test SIP/2.0", cid, "1 INVITE", "Content-Type: application/sdp\r\n", SDP.format(ip=T, port=40000, prof=prof, plus=plus))
    sip(P, T, "SIP/2.0 180 Ringing", cid, "1 INVITE")
    sip(P, T, "SIP/2.0 200 OK", cid, "1 INVITE", "Content-Type: application/sdp\r\n", SDP.format(ip=P, port=42000, prof=prof, plus=plus))
    sip(T, P, "ACK sip:102@lab.test SIP/2.0", cid, "1 ACK")
appel("c1", "AVP")
for i in range(100):
    if i in (40, 41, 70): t[0] += 0.02; continue
    udp(T, P, 40000, 42000, RTP(version=2, payload_type=0, sequence=i, timestamp=160 * i, sourcesync=0x1234) / Raw(b"\xff" * 160))
sip(T, P, "BYE sip:102@lab.test SIP/2.0", "c1", "2 BYE"); sip(P, T, "SIP/2.0 200 OK", "c1", "2 BYE")
# 3. appel « chiffré » dont la clé circule en clair ; 4. appel négocié par DTLS
appel("c2", "SAVP", "a=crypto:1 AES_CM_128_HMAC_SHA1_80 inline:" + "A" * 40 + "\n")
appel("c3", "UDP/TLS/RTP/SAVP", "a=fingerprint:sha-256 " + ":".join(["AB"] * 32) + "\na=setup:actpass\n")
# 5. mots de passe essayés sur plusieurs comptes
for n in range(200, 212):
    sip(X, P, "REGISTER sip:lab.test SIP/2.0", f"x{n}", "1 REGISTER", rep(str(n))); sip(P, X, "SIP/2.0 403 Forbidden", f"x{n}", "1 REGISTER")
wrpcap("appels.pcap", trames)
```

**`audit_sip.py`**
```python
# audit_sip.py capture.pcap : faiblesses visibles dans la signalisation
import collections, subprocess, sys
CH = ["ip.src", "ip.dst", "sip.Method", "sip.Status-Code", "sip.CSeq.method", "sip.Call-ID", "sip.auth.username", "sip.auth.algorithm", "sdp.media.proto", "sdp.media_attr"]
o = subprocess.run(["tshark", "-n", "-r", sys.argv[1], "-Y", "sip", "-T", "fields", "-E", "separator=|"] + [x for c in CH for x in ("-e", c)], capture_output=True, text=True).stdout
refus, comptes, vu = collections.Counter(), collections.defaultdict(set), []
def dire(m):
    if m not in vu: vu.append(m)
for l in o.splitlines():
    src, dst, meth, code, cseq, cid, user, algo, proto, attr = (l.split("|") + [""] * 10)[:10]
    if "MD5" in algo: dire("authentification Digest en MD5 (RFC 8760 : SHA-256)")
    if user: comptes[src].add(user)
    if code == "403" and cseq == "REGISTER": refus[dst] += 1
    if meth == "INVITE":
        if proto == "RTP/AVP": dire(f"appel {cid} : voix sans chiffrement (RTP/AVP)")
        elif "crypto" in attr: dire(f"appel {cid} : SRTP, mais clé lisible dans la signalisation (a=crypto)")
        elif "fingerprint" in attr: dire(f"appel {cid} : SRTP, clé négociée par DTLS : correct")
dire("signalisation SIP en clair (UDP 5060)")
for ip, n in refus.items():
    if n >= 5: dire(f"{ip} : {n} enregistrements refusés sur {len(comptes[ip])} comptes")
print("\n".join("- " + v for v in vu))
```

```bash
python3 sip.py
echo "== 1. Un appel, message par message"; tshark -n -r appels.pcap -Y 'sip.Call-ID == "c1@lab"' -T fields -e ip.src -e sip.Method -e sip.Status-Code -e sdp.media 2>/dev/null
echo "== 2. Qualité de la voix"; tshark -n -r appels.pcap -q -z rtp,streams 2>/dev/null | tail -n +2 | head -4
echo "== 3. Audit"; python3 audit_sip.py appels.pcap
echo "== 4. Codes de réponse"; tshark -n -r appels.pcap -Y sip.Status-Code -T fields -e sip.Status-Code 2>/dev/null | sort | uniq -c
```

Résultat obtenu :
```text
== 1. Un appel, message par message
10.50.0.11	INVITE		audio 40000 RTP/AVP 0
10.50.0.1		180	
10.50.0.1		200	audio 42000 RTP/AVP 0
10.50.0.11	ACK		
10.50.0.11	BYE		
10.50.0.1		200	
== 2. Qualité de la voix
   Start time      End time     Src IP addr  Port    Dest IP addr  Port       SSRC          Payload  Pkts         Lost   Min Delta(ms)  Mean Delta(ms)   Max Delta(ms)  Min Jitter(ms) Mean Jitter(ms)  Max Jitter(ms) Problems?
     0.160000      2.140000      10.50.0.11 40000       10.50.0.1 42000 0x00001234            g711U    97     3 (3.0%)          20.000          20.625          60.000           0.000           0.000           0.000 X
==============================================================
== 3. Audit
- authentification Digest en MD5 (RFC 8760 : SHA-256)
- appel c1@lab : voix sans chiffrement (RTP/AVP)
- appel c2@lab : SRTP, mais clé lisible dans la signalisation (a=crypto)
- appel c3@lab : SRTP, clé négociée par DTLS : correct
- signalisation SIP en clair (UDP 5060)
- 10.50.0.66 : 12 enregistrements refusés sur 12 comptes
== 4. Codes de réponse
      3 180
      5 200
      1 401
     12 403
```

**Ce que l'exercice ne couvre pas** : la capture est **fabriquée** ; aucun PBX n'a été installé, aucun appel réel n'a été passé.

**Questions**
1. Les appels c2 et c3 sont tous deux en SRTP. Pourquoi l'un est-il mauvais ?
2. Un seul 401 pour le poste 101, douze 403 pour l'autre adresse : que conclure ?
3. Trois paquets perdus sur cent : l'appel est-il bon ?

*Réponses :* 1. La clé de c2 est lisible dans la signalisation en clair. 2. Le 401 est le défi normal ; les 403 sur douze comptes différents sont des essais. 3. Non, 3 % s'entend ; chercher un lien saturé ou une prise en semi-duplex.

## Fiches liées
- [[Segmentation_et_zones]]
- [[TLS_configuration_et_versions]]
- [[Guide_Wireshark]]
- [[SMTP_securite]]
- [[Comparatif_des_protocoles_IT]]

## Sources
- [S1] *RFC 3261 - SIP: Session Initiation Protocol*, IETF, version RFC 3261, 2002-06 — https://www.rfc-editor.org/rfc/rfc3261.txt
- [S2] *RFC 3550 - RTP: A Transport Protocol for Real-Time Applications*, IETF, version RFC 3550, 2003-07 — https://www.rfc-editor.org/rfc/rfc3550.txt
- [S3] *RFC 3551 - RTP Profile for Audio and Video Conferences with Minimal Control*, IETF, version RFC 3551, 2003-07 — https://www.rfc-editor.org/rfc/rfc3551.txt
- [S4] *RFC 3711 - The Secure Real-time Transport Protocol (SRTP)*, IETF, version RFC 3711, 2004-03 — https://www.rfc-editor.org/rfc/rfc3711.txt
- [S5] *RFC 4568 - SDP Security Descriptions for Media Streams*, IETF, version RFC 4568, 2006-07 — https://www.rfc-editor.org/rfc/rfc4568.txt
- [S6] *RFC 5764 - DTLS Extension to Establish Keys for SRTP*, IETF, version RFC 5764, 2010-05 — https://www.rfc-editor.org/rfc/rfc5764.txt
- [S7] *RFC 8760 - The SIP Digest Access Authentication Scheme*, IETF, version RFC 8760, 2020-03 — https://www.rfc-editor.org/rfc/rfc8760.txt
- [S8] *RFC 8224 - Authenticated Identity Management in SIP*, IETF, version RFC 8224, 2018-02 — https://www.rfc-editor.org/rfc/rfc8224.txt
- [S9] *SP 800-58, Security Considerations for Voice Over IP Systems*, NIST, version SP 800-58, 2005-01 — https://csrc.nist.gov/pubs/sp/800/58/final
- [S10] *Display Filter Reference: SIP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/s/sip.html
- [S11] *Display Filter Reference: RTP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/r/rtp.html
- [S12] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S13] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
