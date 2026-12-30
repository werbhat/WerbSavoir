---
id: SAV-11-015
titre: TACACS+
domaine: 11_Protocoles_IT
sous_domaine: Annuaire_authentification/TACACS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 8907 - The TACACS+ Protocol"
    organisme: IETF
    version: "RFC 8907"
    date: 2020-09
    url: https://www.rfc-editor.org/rfc/rfc8907.txt
  - titre: "RFC 9887 - TACACS+ over TLS 1.3"
    organisme: IETF
    version: "RFC 9887"
    date: 2025-12
    url: https://www.rfc-editor.org/rfc/rfc9887.txt
  - titre: "Display Filter Reference - TACACS+"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/t/tacplus.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# TACACS+

## L'essentiel en 3 lignes
- TACACS+ contrôle les **administrateurs des équipements réseau** : qui se connecte, et **quelle commande** est permise.
- Son atout sur RADIUS : autorisation **commande par commande**, et journal de chacune.
- Son masquage est à base de **MD5** : l'exercice relit un mot de passe. La RFC 9887 (décembre 2025) ajoute **TLS 1.3**.

## Fonctionnement
### RADIUS ou TACACS+ ?
| | RADIUS | TACACS+ |
|---|---|---|
| Pour | Utilisateurs qui accèdent **au réseau** | Administrateurs qui gèrent **les équipements** |
| Transport | UDP 1812, 1813 | **TCP 49** [S1] |
| Masque | Le mot de passe | Tout le contenu [S1] |
| Authentification et autorisation | Liées | **Séparées** |
| Contrôle par commande | Non | **Oui** |
| Origine | IETF | Cisco, décrit ensuite par une RFC *Informational* [S1] |

On emploie souvent **les deux**, chacun pour son usage.

### Trois échanges indépendants
```text
Équipement                                             Serveur TACACS+
   │ 1. Authentification : « alice se connecte » ───────►│
   │◄──────────────────────── « demander le mot de passe »│
   │ mot de passe ──────────────────────────────────────►│
   │◄───────────────────────────────────────── réussi    │
   │ 2. Autorisation : « show running-config » ? ───────►│
   │◄───────────────────────────────── accepté ou refusé │
   │ 3. Traçabilité : commande exécutée ────────────────►│  journal
```
| Type [S1] | Code |
|---|---|
| *Authentication* | 1 |
| *Authorization* | 2 |
| *Accounting* | 3 |

### Des profils utiles
| Profil | Commandes permises |
|---|---|
| Lecture | `show`, `ping`, `traceroute` ; refuser `show running-config`, qui contient des secrets |
| Exploitation | Lecture, plus `interface`, `shutdown`, description |
| Expert | Tout |
| Automate de sauvegarde | Une seule commande |

### Équipement (type IOS) : principe
```cisco
aaa new-model
tacacs server T1
 address ipv4 10.0.0.49
 key <secret long>
aaa authentication login default group tacacs+ local
aaa authorization exec default group tacacs+ local
aaa authorization commands 15 default group tacacs+ local
aaa accounting commands 15 default start-stop group tacacs+
username secours privilege 15 secret <mot de passe au coffre>
```
| Point | Pourquoi |
|---|---|
| `local` en **second** | N'est employé que si le serveur **ne répond pas** |
| Compte `secours` | Un par équipement, mot de passe au coffre, chaque emploi alerté |
| Session de secours ouverte pendant l'essai | Une erreur d'AAA **enferme dehors** |

### Le « chiffrement » n'en est pas un
La RFC parle elle-même d'**obfuscation** [S1] : le contenu est combiné avec une suite de MD5 calculée depuis le secret partagé.

| Conséquence | |
|---|---|
| Aucun contrôle d'intégrité | Un message peut être **modifié** en route |
| Secret court | Deviné hors ligne |
| En-tête en clair | On voit qui demande quoi, et quand |
| Drapeau « non masqué » | Interdit en production [S1] |

### TACACS+ sur TLS 1.3
| Point [S2] | Valeur |
|---|---|
| Port | **TCP 300**, distinct de 49 |
| Version de TLS | 1.3 |
| Masquage MD5 | **Remplacé** par TLS |
| Démarrage en clair puis TLS | **Interdit** |

La RFC est très récente : demander au fabricant une date de disponibilité.

### Diagnostic
| Symptôme | Piste |
|---|---|
| Repli sur le compte local | Port 49 filtré, serveur arrêté |
| Connexion coupée aussitôt | Secret différent, adresse source inattendue |
| Connecté, aucune commande permise | Profil sans autorisation `exec` |
| Lent à chaque commande | Serveur lointain : autorisation demandée à chaque ligne |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Capture sur le trajet | Mots de passe d'administrateurs si le secret est connu | Réseau d'administration, TLS |
| Message modifié | Refus changé en accord | TLS |
| Secret unique | Un commutateur volé ouvre tout | Un secret par équipement ou par site |
| Serveur compromis | **Tous** les équipements réseau | Serveur de niveau 0, double authentification |
| Serveur en panne | Plus d'administration | Deux serveurs, compte de secours |
| Journal non lu | Abus invisible | Envoi au SIEM |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S4] |
| Comptes d'administration nominatifs, aucun compte partagé | Essentiel | Avis | — |
| Autorisation par commande, profils par métier | Renforcé | Avis | [S1] |
| Secret long, renouvelé, différent par équipement | Essentiel | Recommandation | [S1] |
| Drapeau « non masqué » refusé | Essentiel | Norme | [S1] |
| TACACS+ sur TLS 1.3 dès disponibilité | Renforcé | Norme | [S2] |
| Compte local de secours au coffre, emploi alerté | Essentiel | Avis | — |
| Second facteur pour les administrateurs | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`tacacs.py`**
```python
# Fabrique un échange TACACS+ selon la RFC 8907 : rien n'est envoyé sur un réseau
import hashlib, struct
from scapy.all import Ether, IP, TCP, Raw, wrpcap
CLE = b"cle-partagee-lab"; NAS, SRV = "10.0.0.2", "10.0.0.49"; seq = {}
def masque(sid, ver, n, l, cle):                       # suite de MD5, chacun repris dans le suivant
    r = b""
    while len(r) < l: r += hashlib.md5(sid + cle + bytes([ver, n]) + r[-16:]).digest()
    return r[:l]
def paquet(typ, n, corps, sid=b"\x12\x34\x56\x78", ver=0xC0, cle=CLE):
    return bytes([ver, typ, n, 0]) + sid + struct.pack(">I", len(corps)) + bytes(a ^ b for a, b in zip(corps, masque(sid, ver, n, len(corps), cle)))
def p(src, dst, d):
    s = seq.get(src, 1); seq[src] = s + len(d); sp, dp = (40000, 49) if dst == SRV else (49, 40000)
    return Ether(src="02:00:00:00:00:01", dst="02:00:00:00:00:02") / IP(src=src, dst=dst) / TCP(sport=sp, dport=dp, flags="PA", seq=s) / Raw(d)
u, port, ip, mdp = b"alice", b"tty1", b"10.0.0.5", b"Mot-de-passe-lab"
debut = bytes([1, 15, 1, 1, len(u), len(port), len(ip), 0]) + u + port + ip                      # ouverture de session
invite = bytes([5, 1]) + struct.pack(">HH", 10, 0) + b"Password: "                               # GETPASS
suite = struct.pack(">HHB", len(mdp), 0, 0) + mdp
args = [b"service=shell", b"cmd=show", b"cmd-arg=running-config"]
auto = bytes([6, 15, 1, 1, len(u), len(port), len(ip), len(args)]) + bytes(map(len, args)) + u + port + ip + b"".join(args)
refus = bytes([0x10, 0]) + struct.pack(">HH", 0, 0)                                              # commande refusée
S2 = b"\x9a\xbc\xde\xf0"
wrpcap("tac.pcap", [p(NAS, SRV, paquet(1, 1, debut)), p(SRV, NAS, paquet(1, 2, invite)), p(NAS, SRV, paquet(1, 3, suite)),
    p(SRV, NAS, paquet(1, 4, bytes([1, 0]) + struct.pack(">HH", 0, 0))), p(NAS, SRV, paquet(2, 1, auto, S2)), p(SRV, NAS, paquet(2, 2, refus, S2))])
```

```bash
python3 tacacs.py
echo "== 1. Sans la clé"; tshark -n -r tac.pcap -T fields -e frame.number -e _ws.col.info 2>/dev/null
echo "== 2. Avec la clé partagée"
tshark -n -r tac.pcap -o tacplus.key:cle-partagee-lab -V 2>/dev/null \
  | grep -E "^ +(User:|Remote Address|Arg.*value|Status|Server message:)" | sed 's/^ *//' 
echo "== 3. Une clé trop simple est essayée hors ligne"
for c in cisco tacacs cle-partagee-lab; do echo "$c : $(tshark -n -r tac.pcap -o tacplus.key:$c -V 2>/dev/null | grep -c 'User: alice')"; done
```

Résultat obtenu :
```text
== 1. Sans la clé
1	Q: Authentication
2	R: Authentication
3	Q: Authentication
4	R: Authentication
5	Q: Authorization
6	R: Authorization
== 2. Avec la clé partagée
User: alice
Remote Address: 10.0.0.5
Status: Send Password (0x05)
Server message: Password: 
User: Mot-de-passe-lab
Status: Authentication Passed (0x01)
User: alice
Remote Address: 10.0.0.5
Arg[0] value: service=shell
Arg[1] value: cmd=show
Arg[2] value: cmd-arg=running-config
== 3. Une clé trop simple est essayée hors ligne
cisco : 0
tacacs : 0
cle-partagee-lab : 2
```

Le mot de passe apparaît dans un champ `User` : c'est le nom que Wireshark donne à la réponse saisie.

**Questions**
1. Sans la clé, que sait déjà l'écouteur ?
2. La commande a-t-elle été acceptée ?
3. Pourquoi l'essai 3 ne laisse-t-il aucune trace sur le serveur ?

*Réponses :* 1. Qu'une connexion puis une demande d'autorisation ont eu lieu. 2. Non : le script fabrique un statut `0x10`, un refus. 3. Il se fait sur une copie du trafic.

## Fiches liées
- [[RADIUS]]
- [[Bastion_d_administration]]
- [[Modele_d_administration_en_niveaux]]
- [[SNMP_securite]]

## Sources
- [S1] *RFC 8907 - The TACACS+ Protocol*, IETF, version RFC 8907, 2020-09 — https://www.rfc-editor.org/rfc/rfc8907.txt
- [S2] *RFC 9887 - TACACS+ over TLS 1.3*, IETF, version RFC 9887, 2025-12 — https://www.rfc-editor.org/rfc/rfc9887.txt
- [S3] *Display Filter Reference: TACACS+*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/t/tacplus.html
- [S4] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
