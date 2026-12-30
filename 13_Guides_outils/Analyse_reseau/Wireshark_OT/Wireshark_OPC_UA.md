---
id: SAV-13-095
titre: "Wireshark - OPC UA"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - OpcUa Binary Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/o/opcua.html
  - titre: "OPC 10000-4 - 7.40.4 UserNameIdentityToken"
    organisme: OPC Foundation
    version: "page consultée"
    date: 2026-12-29
    url: https://reference.opcfoundation.org/specs/OPC-10000-4/7.40.4
  - titre: "OPC 10000-4 - 7.41 UserTokenPolicy"
    organisme: OPC Foundation
    version: "page consultée"
    date: 2026-12-29
    url: https://reference.opcfoundation.org/specs/OPC-10000-4/7.41
  - titre: "tshark(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "ICS-Security-Tools - pcaps"
    organisme: GitHub, ITI
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/ITI/ICS-Security-Tools
  - titre: "opcua-asyncio (asyncua)"
    organisme: GitHub, FreeOpcUa
    version: "3.0.1"
    date: 2026-12-29
    url: https://github.com/FreeOpcUa/opcua-asyncio
  - titre: "Valid Accounts (T0859)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0859/
  - titre: "Point & Tag Identification (T0861)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0861/
  - titre: "Remote System Information Discovery (T0888)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0888/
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
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0814/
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
# Wireshark : OPC UA

## L'essentiel en 3 lignes
- La première question n'est pas « que fait-il ? » mais « **est-ce protégé ?** ». La réponse est dans l'ouverture du canal : `opcua.security.spu`.
- Politique `None` : tout se lit, valeurs, noms, comptes. Mode *Sign* : tout se lit aussi, mais rien ne se modifie. Mode *SignAndEncrypt* : seuls restent les certificats et les tailles.
- Le mot de passe est un cas **à part** : il peut être chiffré sur un canal qui ne l'est pas. `opcua.EncryptionAlgorithm` tranche.

> Le protocole est décrit dans [[OPC_UA_fonctionnement]] et [[OPC_UA_securite]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Les étapes d'une session
| Étape | `opcua.transport.type` [S1] | Ce qu'on y apprend |
|---|---|---|
| Bonjour | `HEL`, `ACK` | L'adresse demandée, `opcua.transport.endpoint` |
| Ouverture du canal | `OPN` | **La politique de sécurité**, et le certificat des deux côtés |
| Échanges | `MSG` | Les services, si le canal n'est pas chiffré |
| Fermeture | `CLO` | |
| Erreur | `ERR` | Code dans `opcua.transport.error` |

**Le nom du certificat reste visible**, même avec un canal chiffré : il voyage dans l'ouverture. On sait donc toujours **quelle application** se connecte.

### Politique et mode
| Champ | Où | Valeurs |
|---|---|---|
| `opcua.security.spu` | Chaque `OPN` | Fin de l'adresse : `#None`, `#Basic256Sha256`… |
| `opcua.MessageSecurityMode` | `OPN` lisible, liste des points d'accès | 1 `None`, 2 `Sign`, 3 `SignAndEncrypt` |
| `opcua.UserTokenType` | Liste des points d'accès | 0 anonyme, 1 nom et mot de passe, 2 certificat, 3 jeton |

> Le champ `opcua.security.mode`, que l'on rencontre dans des aide-mémoire, **n'existe pas** : TShark 4.4.19 le refuse. Le bon nom est `opcua.MessageSecurityMode`.

### Les services
| `opcua.servicenodeid.numeric` | Service | Vigilance |
|---|---|---|
| 428 / 431 | *GetEndpoints*, demande / réponse | Première étape de tout client, et de tout curieux |
| 461 | *CreateSession* | Ouverture de session |
| 467 | *ActivateSession* | **Identité** présentée |
| 527 | *Browse* | Parcours de l'arbre |
| 631 | *Read* | Lecture |
| 664 | *HistoryRead* | Extraction d'historique |
| **673** | ***Write*** | **Écriture** |
| **712** | ***Call*** | **Appel de méthode** : une action |
| 787 | *CreateSubscription* | Abonnement : normal |
| 397 | *ServiceFault* | **Refus** |

La réponse d'un service porte le numéro de la demande plus 3 : 631 et 634, 673 et 676.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout OPC UA | `opcua` |
| **Canal sans sécurité** | `opcua.transport.type == "OPN" && opcua.security.spu contains "#None"` |
| Politiques anciennes proposées | `opcua.SecurityPolicyUri contains "Basic128Rsa15" \|\| opcua.SecurityPolicyUri matches "Basic256$"` |
| Point d'accès sans sécurité proposé | `opcua.MessageSecurityMode == 1` |
| Accès anonyme proposé | `opcua.UserTokenType == 0` |
| Compte visible † | `opcua.UserName` |
| **Mot de passe en clair** † | `opcua.Password && !(opcua.EncryptionAlgorithm contains "http")` |
| **Écritures** † | `opcua.servicenodeid.numeric == 673` |
| **Appels de méthode** | `opcua.servicenodeid.numeric == 712` |
| Parcours, historique ° | `opcua.servicenodeid.numeric in {527,664}` |
| Écriture d'une variable précise † | `opcua.servicenodeid.numeric == 673 && opcua.nodeid.string == "Consigne"` |
| **Refus** † | `opcua.servicenodeid.numeric == 397` |
| Code d'échec † | `opcua.ServiceResult >= 0x80000000` |
| Erreur fermant la liaison | `opcua.transport.type == "ERR"` |
| Trame mal formée | `opcua && _ws.malformed` |

*° : filtre accepté par TShark, mais aucune trame correspondante dans les captures étudiées. † : vérifié sur le laboratoire de l'exercice, pas sur une capture publique.*

### Quelques codes
| Code | Nom | Lecture |
|---|---|---|
| `0x801f0000` | `BadUserAccessDenied` | Mauvais compte ou droits insuffisants |
| `0x80020000` | `BadInternalError` | Le serveur a rencontré un problème |
| `0x80070000` | `BadDecodingError` | Message illisible pour lui |

### Commandes prêtes à l'emploi
```bash
# politique de chaque connexion
tshark -n -r f.pcap -Y 'opcua.transport.type=="OPN"' -T fields -e ip.src -e ip.dst -e opcua.security.spu | sort | uniq -c

# qui se présente ? nom inscrit dans le certificat
tshark -n -r f.pcap -Y opcua.security.scert -T fields -e ip.src -e x509sat.uTF8String | sort -u

# points d'accès offerts par un serveur
tshark -n -r f.pcap -Y "opcua.servicenodeid.numeric==431" -T fields -e opcua.SecurityPolicyUri -e opcua.MessageSecurityMode -e opcua.UserTokenType

# port inhabituel
tshark -n -r f.pcap -d tcp.port==12001,opcua -Y opcua
```

## Cas d'usage commentés
### 1. Cinq sessions, cinq niveaux d'exposition
Le laboratoire de l'exercice ouvre cinq sessions sur un même programme. Ce que voit un observateur du réseau :

| Session | Canal | Valeur écrite | Compte | Mot de passe |
|---|---|---|---|---|
| Anonyme | `None` | **Lisible** : 75 | — | — |
| Compte valide | `None` | **Lisible** | **Lisible** | Chiffré |
| Mauvais mot de passe | `None` | — | **Lisible**, refus visible | Chiffré |
| Compte valide | Signé et chiffré | Cachée | Caché | Caché |
| Serveur sans certificat | `None` | **Lisible** | **Lisible** | **EN CLAIR** |

La deuxième ligne surprend : le client a chiffré le mot de passe avec le certificat du serveur, bien que le canal ne protège rien. La norme le prévoit : le jeton d'identité a sa **propre** politique [S3]. La dernière ligne montre le piège : sans certificat, plus de chiffrement possible, et le mot de passe part tel quel. La norme indique qu'il est alors transmis en texte UTF-8 [S2] ; `7365637265742d6c61626f` se lit `secret-labo`.

**Ne pas crier trop vite au mot de passe en clair :** `opcua.Password` est rempli dans les deux cas. Seul `opcua.EncryptionAlgorithm`, vide ou non, permet de conclure.

### 2. Un port que Wireshark ne reconnaît pas
`opc-ua-ap-method-wireshark-freeze.pcap` [S5] : 90 trames, toutes affichées en simple **TCP**. Le serveur écoute sur **12001** et non 4840. Avec `-d tcp.port==12001,opcua`, on découvre 24 messages.

Indice à connaître sans outil : les données commencent par `HEL`, `OPN` ou `MSG` en toutes lettres. Filtre : `tcp.payload[0:3] == 48:45:4c`.

### 3. Deux appels qui coupent la liaison
Dans cette même capture, chaque session se déroule normalement, puis un appel de méthode (712) reçoit une **erreur** et la connexion tombe :

| Session | Appel | Wireshark | Réponse du serveur |
|---|---|---|---|
| 1 | 5 224 octets | Trame mal formée | `BadInternalError` |
| 2 | Petit message | Tableau de 32 767 éléments annoncé | `BadDecodingError` |

Une taille annoncée sans rapport avec la taille reçue est une technique classique pour épuiser ou faire planter un décodeur [S12]. Le nom du fichier le confirme : il a servi à **bloquer Wireshark**. L'outil d'analyse doit être à jour, et isolé.

### 4. Un serveur trop accueillant
La réponse 431 de la capture précédente liste cinq points d'accès, tous ouverts à l'utilisateur **anonyme** :

| Mode | Politique | Avis |
|---|---|---|
| `None` | `None` | À supprimer |
| `SignAndEncrypt` | `Basic128Rsa15` | Politique ancienne |
| `Sign` | `Basic128Rsa15` | Politique ancienne |
| `SignAndEncrypt` | `Basic256` | Politique ancienne |
| `Sign` | `Basic256` | Politique ancienne |

En **une** trame, on connaît la surface d'attaque du serveur. C'est la première chose à demander à une capture OPC UA. Le client, lui, a choisi `None`.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Croire OPC UA sûr par nature | Canal `None` ignoré | Lire `opcua.security.spu` |
| Conclure « en clair » dès que `opcua.Password` existe | Fausse alerte | Vérifier `EncryptionAlgorithm` |
| Oublier `-d` sur un autre port | Rien trouvé | Chercher `HEL` dans les données |
| Prendre *Sign* pour du chiffrement | Données exposées | Seul `SignAndEncrypt` cache |
| Lire 676 comme une écriture | C'est la réponse | 673 |
| Croire le contenu chiffré muet | Indices perdus | Certificat, tailles, horaires |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| *GetEndpoints* répétés depuis un inconnu | Recherche d'informations [S9] |
| *Browse* de tout l'arbre | Relevé des points [S8] |
| *Write* sur une consigne | Modification de paramètres [S10] |
| *Call* depuis une source nouvelle | Commande non autorisée [S11] |
| Refus en série, puis une session acceptée | Compte valide obtenu [S7] |

**Ce que la capture ne dit pas :** si le serveur a **vérifié** le certificat du client. Un canal chiffré avec un certificat accepté automatiquement protège mal. Cela se contrôle dans la configuration du serveur : voir [[OPC_UA_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun point d'accès `None` en exploitation | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S13] |
| Alerte sur toute ouverture de canal `#None` | Renforcé | Avis | — |
| Journaux du serveur OPC UA collectés, car le réseau est chiffré | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S14] |
| Corrélation avec les journaux d'exploitation (R210) | Élevé | Recommandation | [S14] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Le paradoxe :** plus OPC UA est bien protégé, moins la capture en dit. La surveillance se déplace alors vers les **journaux du serveur**. Wireshark propose une préférence (`opcua.debug_file` °) pour déchiffrer à partir des clés de session ; elle suppose que l'application les exporte, et n'a pas été essayée ici.

## Exercice pratique en lab isolé
> Lab isolé uniquement. Le client et le serveur sont sur la **même machine** (`127.0.0.1`) : rien ne sort vers le réseau. Le compte `labo` n'existe que dans ce programme.

Objectif : **voir** ce que chaque niveau de sécurité cache, ou non.

**Préparation** (Internet nécessaire ; bibliothèque libre [S6], version 3.0.1 lors de l'essai) :
```bash
apt-get install -y tshark python3-venv openssl curl
mkdir -p ~/lab && cd ~/lab
python3 -m venv ua && ua/bin/pip install asyncua==3.0.1
for x in serveur client; do
  openssl req -x509 -newkey rsa:2048 -nodes -days 30 -keyout $x.key.pem -out $x.crt.pem -subj "/CN=$x.labo" -addext "subjectAltName=URI:urn:labo:$x,DNS:localhost"
done
curl -sLO https://github.com/ITI/ICS-Security-Tools/raw/master/pcaps/OPC/opc-ua-ap-method-wireshark-freeze.pcap
```
*RSA 2048 et 30 jours : des certificats jetables, pour cet essai seulement.*

**`ua_labo.py`** : un serveur et ses clients
```python
import asyncio, logging
from asyncua import Client, Server, ua
from asyncua.crypto.permission_rules import SimpleRoleRuleset, User, UserRole
logging.disable(logging.CRITICAL)
U = "opc.tcp://127.0.0.1:4840/labo"; P = ua.SecurityPolicyType; NOEUD = ua.NodeId("Consigne", 2); BON = ("labo", "secret-labo")

class Comptes:
    def get_user(self, iserver, username=None, password=None, certificate=None):
        if username is None: return User(role=UserRole.User)               # anonyme : accepté, exprès
        return User(role=UserRole.Admin) if (username, password) == BON else None

async def seance(titre, chiffre=False, compte=None):
    c = Client(U); print("--", titre)
    if chiffre: await c.set_security_string("Basic256Sha256,SignAndEncrypt,client.crt.pem,client.key.pem")
    if compte: c.set_user(compte[0]); c.set_password(compte[1])
    try:
        async with c:
            n = c.get_node(NOEUD); print("   lecture  :", await n.read_value())
            await n.write_value(75.0); print("   écriture : acceptée")
    except Exception as e: print("   refus    :", type(e).__name__)

async def serveur(avec_certificat):
    s = Server(user_manager=Comptes()); await s.init(); s.set_endpoint(U)
    if avec_certificat:
        s.set_security_policy([P.NoSecurity, P.Basic256Sha256_SignAndEncrypt], permission_ruleset=SimpleRoleRuleset())
        await s.load_certificate("serveur.crt.pem"); await s.load_private_key("serveur.key.pem")
    else: s.set_security_policy([P.NoSecurity], permission_ruleset=SimpleRoleRuleset())
    await s.register_namespace("labo")
    v = await s.nodes.objects.add_variable_with_id(NOEUD, ua.QualifiedName("Consigne", 2), ua.Variant.from_python(60.0)); await v.set_writable()
    return s

async def main():
    async with await serveur(True):
        await seance("anonyme, sans sécurité")
        await seance("compte valide, canal sans sécurité", compte=BON)
        await seance("mauvais mot de passe", compte=("labo", "essai"))
        await seance("compte valide, canal signé et chiffré", chiffre=True, compte=BON)
    async with await serveur(False):
        await seance("compte valide, serveur sans certificat", compte=BON)
asyncio.run(main())
```

**`opcua_bilan.py`**, qui s'appuie sur `tshark` [S4]
```python
import collections, subprocess, sys
S = {"428": "GetEndpoints", "461": "CreateSession", "467": "ActivateSession", "527": "Browse", "631": "Read", "673": "ÉCRITURE", "712": "APPEL DE MÉTHODE", "787": "CreateSubscription"}
c = ["tcp.stream", "ip.src", "opcua.transport.type", "opcua.security.spu", "opcua.servicenodeid.numeric", "opcua.UserName", "opcua.EncryptionAlgorithm", "opcua.ServiceResult",
     "opcua.transport.error", "opcua.nodeid.string"]
port, fichiers = sys.argv[1], sys.argv[2:]
for f in fichiers:
    a = ["tshark", "-n", "-r", f, "-d", f"tcp.port=={port},opcua", "-Y", "opcua", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    flux = collections.defaultdict(lambda: {"client": "", "pol": "", "msg": [], "note": []})
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        n, src, typ, pol, svc, user, algo, res, err, noeud = l.split("\t"); x = flux[n]
        if typ == "HEL": x["client"] = src
        if pol and not x["pol"]: x["pol"] = pol.split("#")[-1]
        if svc in S: x["msg"].append(S[svc] + (f" de « {noeud} »" if svc == "673" else ""))
        if user: x["note"].append(f"compte « {user} » visible, mot de passe " + ("chiffré" if algo.startswith("http") else "EN CLAIR"))
        if svc == "397": x["note"].append(f"refus {res}")
        if err: x["note"].append(f"erreur {err}")
    print("==", f)
    for n, x in flux.items():
        print(f"flux {n} de {x['client']} | politique {x['pol']}")
        print("   vu   : " + (", ".join(f"{k} ({v})" for k, v in collections.Counter(x["msg"]).items()) or "rien, le contenu est chiffré"))
        for t in x["note"]: print("   note : " + t)
```

Capturer sur l'interface locale, en `root`, puis analyser :
```bash
tshark -q -i lo -f "tcp port 4840" -w /tmp/labo.pcapng & sleep 2
ua/bin/python ua_labo.py; sleep 1
kill -INT %1; wait; cp /tmp/labo.pcapng .
python3 opcua_bilan.py 4840 labo.pcapng
python3 opcua_bilan.py 12001 opc-ua-ap-method-wireshark-freeze.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== labo.pcapng
flux 0 de 127.0.0.1 | politique None
   vu   : CreateSession (1), ActivateSession (1), Read (1), ÉCRITURE de « Consigne » (1)
flux 1 de 127.0.0.1 | politique None
   vu   : CreateSession (1), ActivateSession (1), Read (1), ÉCRITURE de « Consigne » (1)
   note : compte « labo » visible, mot de passe chiffré
flux 2 de 127.0.0.1 | politique None
   vu   : CreateSession (1), ActivateSession (1)
   note : compte « labo » visible, mot de passe chiffré
   note : refus 0x801f0000
flux 3 de 127.0.0.1 | politique None
   vu   : GetEndpoints (1)
flux 4 de 127.0.0.1 | politique Basic256Sha256
   vu   : rien, le contenu est chiffré
flux 5 de 127.0.0.1 | politique None
   vu   : CreateSession (1), ActivateSession (1), Read (1), ÉCRITURE de « Consigne » (1)
   note : compte « labo » visible, mot de passe EN CLAIR
== opc-ua-ap-method-wireshark-freeze.pcap
flux 0 de 192.168.41.176 | politique None
   vu   : GetEndpoints (1), CreateSession (1), ActivateSession (1), APPEL DE MÉTHODE (1)
   note : erreur 0x80020000
flux 1 de 192.168.41.176 | politique None
   vu   : GetEndpoints (1), CreateSession (1), ActivateSession (1), APPEL DE MÉTHODE (1)
   note : erreur 0x80070000
```

**Questions**
1. Le flux 3 n'ouvre aucune session : à quoi sert-il ?
2. Quels flux révèlent le nom du compte ?
3. Que sait-on malgré tout du flux 4 ?

*Réponses :* 1. Le client demande la liste des points d'accès pour récupérer le **certificat** du serveur avant de chiffrer. 2. Les flux 1, 2 et 5. 3. Les adresses, la politique `Basic256Sha256`, le nom des deux certificats (`client.labo`, `serveur.labo`), l'heure et la taille des messages.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[OPC_UA_fonctionnement]]
- [[OPC_UA_securite]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Guide_Wireshark]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - OpcUa Binary Protocol*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/o/opcua.html
- [S2] *OPC 10000-4 - 7.40.4 UserNameIdentityToken*, OPC Foundation, version page consultée, 2026-12-29 — https://reference.opcfoundation.org/specs/OPC-10000-4/7.40.4
- [S3] *OPC 10000-4 - 7.41 UserTokenPolicy*, OPC Foundation, version page consultée, 2026-12-29 — https://reference.opcfoundation.org/specs/OPC-10000-4/7.41
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-Security-Tools - pcaps*, GitHub, ITI, version page consultée, 2026-12-29 — https://github.com/ITI/ICS-Security-Tools
- [S6] *opcua-asyncio (asyncua)*, GitHub, FreeOpcUa, version 3.0.1, 2026-12-29 — https://github.com/FreeOpcUa/opcua-asyncio
- [S7] *Valid Accounts (T0859)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0859/
- [S8] *Point & Tag Identification (T0861)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0861/
- [S9] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S10] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S11] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S12] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S13] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S14] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
