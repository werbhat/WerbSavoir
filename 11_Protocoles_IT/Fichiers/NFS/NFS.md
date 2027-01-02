---
id: SAV-11-023
titre: NFS
domaine: 11_Protocoles_IT
sous_domaine: Fichiers/NFS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 8881 - NFS Version 4 Minor Version 1 Protocol"
    organisme: IETF
    version: "RFC 8881"
    date: 2020-08
    url: https://www.rfc-editor.org/rfc/rfc8881.txt
  - titre: "RFC 1813 - NFS Version 3 Protocol Specification"
    organisme: IETF
    version: "RFC 1813"
    date: 1995-06
    url: https://www.rfc-editor.org/rfc/rfc1813.txt
  - titre: "RFC 9289 - Towards Remote Procedure Call Encryption by Default"
    organisme: IETF
    version: "RFC 9289"
    date: 2022-09
    url: https://www.rfc-editor.org/rfc/rfc9289.txt
  - titre: "exports(5) - manuel Linux"
    organisme: nfs-utils
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man5/exports.5.html
  - titre: "nfs(5) - manuel Linux"
    organisme: nfs-utils
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man5/nfs.5.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# NFS

## L'essentiel en 3 lignes
- NFS partage des dossiers entre machines **Linux et Unix**, sur TCP 2049.
- Par défaut, il **croit** le numéro d'utilisateur annoncé par le client : root sur un poste peut se dire n'importe qui.
- Protection : clients précisément listés, `root_squash`, et **Kerberos** (`krb5p`) ou **TLS**.

## Fonctionnement
### Versions
| | NFSv3 [S2] | NFSv4.1 [S1] |
|---|---|---|
| Ports | 2049, 111, et plusieurs ports variables | **2049 seul** [S1] |
| État, verrous | Protocoles annexes | Intégrés |
| Identités | Numéros UID | Noms `alice@domaine` |
| Kerberos | Possible | **Prise en charge obligatoire** dans le logiciel [S1] |

Choisir la 4.1 ou 4.2 : une seule règle de pare-feu.

### Qui vérifie l'identité ?

**Légende** : ✅ oui · ❌ non

| `sec=` [S4] | Identité | Intégrité | Chiffrement |
|---|---|---|---|
| `sys` (défaut) | **Déclarée par le client** | ❌ Non | ❌ Non |
| `krb5` | Kerberos | ❌ Non | ❌ Non |
| `krb5i` | Kerberos | ✅ Oui | ❌ Non |
| **`krb5p`** | Kerberos | ✅ Oui | ✅ **Oui** |

| `xprtsec=` [S4] | Transport |
|---|---|
| `none` | Rien |
| `tls` | Chiffré, serveur authentifié |
| **`mtls`** | Chiffré, **les deux** machines authentifiées |

TLS [S3] protège le **transport** et identifie la **machine** ; l'utilisateur reste déclaré par elle. Kerberos identifie l'**utilisateur**. TLS convient quand Kerberos est trop lourd ; il exige un noyau et `nfs-utils` récents.

### Le fichier `/etc/exports`
```text
/srv/donnees   10.20.0.0/28(rw,sync,no_subtree_check,root_squash,sec=krb5p)
│              │            └ options, COLLÉES à la parenthèse
│              └ clients autorisés
└ dossier
```

**Légende** : ✅ autorisé ou conseillé · ⛔ interdit ou à éviter

| Option [S4] | Effet | Avis |
|---|---|---|
| `ro` / `rw` | Lecture / écriture | ✅ `ro` si possible |
| **`root_squash`** | root du client devient un compte sans droit | ✅ **Toujours**, c'est le défaut |
| `no_root_squash` | root du client = root du serveur | ⛔ **Jamais**, ou presque |
| `all_squash`, `anonuid` | Tout le monde devient un compte donné | Dépôt de sauvegarde |
| `sync` | Réponse après écriture réelle | ✅ Oui |
| `insecure` | Accepte un port source non réservé | ⛔ Non |
| `no_subtree_check` | Évite des erreurs | ✅ Oui |

**Le piège de l'espace** : `10.20.0.5 (rw)` donne la lecture à 10.20.0.5, et l'**écriture à tout le monde**. L'exercice le détecte.

### Commandes
| Besoin | Commande |
|---|---|
| Appliquer | `exportfs -ra` |
| Voir ce qui est **vraiment** exporté | `exportfs -v` |
| Monter | `mount -t nfs4 -o sec=krb5p srv:/donnees /mnt` |
| Monter avec TLS [S5] | `mount -o xprtsec=mtls …` |
| Montages en cours | `nfsstat -m` |
| Partages d'un serveur v3 | `showmount -e srv` |

Options côté client : `nosuid,nodev,noexec` pour un partage de données.

### Diagnostic
| Symptôme | Piste |
|---|---|
| `access denied by server` | Client absent de la liste, résolution inverse |
| Fichiers à `nobody` | Domaine d'identité différent (`idmapd`) |
| `Permission denied` pour root | `root_squash` : normal |
| Blocage total du poste | Serveur arrêté, montage `hard` : normal, il attend |
| `Stale file handle` | Dossier recréé : remonter |
| Kerberos refusé | Horloge, `keytab`, nom DNS |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Se dire un autre utilisateur** | `sec=sys` et root sur un poste | Kerberos |
| Fichier `setuid` déposé puis exécuté | `no_root_squash` | `root_squash`, `nosuid` |
| Lecture sur le réseau | Pas de chiffrement | `krb5p`, TLS |
| Adresse usurpée | Filtrage par IP seul | TLS mutuel, Kerberos |
| Retrait de TLS par un intercepteur | Client qui accepte de s'en passer | `xprtsec` **exigé** des deux côtés [S3] |
| Partage offert à tous | `*`, espace en trop | Audit du fichier |

La RFC 9289 rappelle que l'emploi du mode `AUTH_SYS` reste courant malgré ses faiblesses connues [S3].

**Conteneurs et VM** : un volume NFS en `sec=sys` partagé à un nœud Kubernetes donne à tout root de ce nœud l'accès aux données des autres.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Découper le réseau en zones et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S6] |
| Clients listés un par un ou par petit réseau | Essentiel | Avis | [S4] |
| `root_squash` partout | Essentiel | Avis | [S4] |
| NFSv4.1 ou plus, versions 2 et 3 désactivées | Renforcé | Avis | [S1] |
| `sec=krb5p` pour les données sensibles | Renforcé | Avis | [S4] |
| TLS mutuel si Kerberos est impossible | Renforcé | Norme | [S3] |
| `nosuid,nodev` au montage | Essentiel | Avis | — |
| Contrôle automatique de `/etc/exports` | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`exports_ouvert`**
```text
/srv/donnees   *(rw,no_root_squash)
/srv/sauve     10.0.0.0/8(rw,async,insecure,no_subtree_check)
/srv/projets   10.20.0.5 (rw,sync,no_subtree_check)
```

**`exports_durci`**
```text
/srv/donnees   10.20.0.0/28(rw,sync,no_subtree_check,root_squash,sec=krb5p)
/srv/sauve     10.20.0.5(rw,sync,no_subtree_check,all_squash,anonuid=1500,anongid=1500,sec=krb5p)
/srv/public    10.20.0.0/24(ro,sync,no_subtree_check,all_squash,xprtsec=mtls)
```

**`audit_exports.py`**
```python
# Relit un fichier /etc/exports et signale les réglages dangereux
import ipaddress, re, sys
def large(c):
    if c in ("*", ""): return "ouvert à TOUTES les machines"
    try: r = ipaddress.ip_network(c, strict=False)
    except ValueError: return None
    return f"réseau très large ({r.num_addresses} adresses)" if r.num_addresses > 256 else None
for l in open(sys.argv[1], encoding="utf-8"):
    l = l.split("#")[0].strip()
    if not l: continue
    chemin, *reste = l.split()
    for x in reste:
        client, o = re.match(r"([^(]*)(?:\((.*)\))?$", x).groups(); o = set((o or "").split(",")) - {""}; a = []
        if client == "" and o: a.append("ESPACE avant la parenthèse : ces options valent pour TOUT LE MONDE")
        if large(client): a.append(large(client))
        if "no_root_squash" in o: a.append("no_root_squash : root du client = root du serveur")
        if "insecure" in o: a.append("insecure : port source supérieur à 1023 accepté")
        if "async" in o: a.append("async : perte de données possible à l'arrêt")
        if not o: a.append("aucune option : réglages par défaut, lecture seule")
        if o and not any(k.startswith(("sec=krb5", "xprtsec=")) for k in o): a.append("ni Kerberos, ni TLS : identité déclarée par le client")
        if "sec=krb5" in o: a.append("krb5 sans chiffrement : préférer krb5p")
        print(f"{chemin:<14} {client or '(tous)':<15} {'ok' if not a else ''}"); [print("     -", y) for y in a]
```

**`nfs.py`**
```python
# Fabrique un appel NFSv3 : l'identité (UID) est un simple nombre écrit par le client. Rien n'est envoyé
import struct
from scapy.all import Ether, IP, TCP, Raw, wrpcap
def ch(b): return struct.pack(">I", len(b)) + b + b"\0" * (-len(b) % 4)
def appel(xid, uid, gid, machine, proc, corps):
    cred = struct.pack(">I", 0) + ch(machine) + struct.pack(">III", uid, gid, 0)            # AUTH_SYS
    m = struct.pack(">IIIIII", xid, 0, 2, 100003, 3, proc) + struct.pack(">I", 1) + ch(cred) + struct.pack(">II", 0, 0) + corps
    return struct.pack(">I", 0x80000000 | len(m)) + m
FH = bytes(range(32)); s = 1; l = []
for xid, uid, machine, proc, corps in [(1, 1001, b"poste-alice", 3, ch(FH) + ch(b"salaires.ods")), (2, 0, b"poste-inconnu", 3, ch(FH) + ch(b"salaires.ods")), (3, 1001, b"poste-inconnu", 6, ch(FH) + struct.pack(">QI", 0, 4096))]:
    d = appel(xid, uid, uid, machine, proc, corps)
    l.append(Ether(src="02:00:00:00:00:01", dst="02:00:00:00:00:02") / IP(src="10.20.0.5" if xid == 1 else "10.20.0.66", dst="10.20.0.10") / TCP(sport=700 + xid, dport=2049, flags="PA") / Raw(d))
wrpcap("nfs.pcap", l)
```

```bash
echo "== Avant"; python3 audit_exports.py exports_ouvert
echo "== Après"; python3 audit_exports.py exports_durci
echo "== L'identité dans un appel NFSv3"; python3 nfs.py
tshark -n -r nfs.pcap -T fields -e ip.src -e rpc.auth.machinename -e rpc.auth.uid -e _ws.col.info 2>/dev/null
```

Résultat obtenu :
```text
== Avant
/srv/donnees   *               
     - ouvert à TOUTES les machines
     - no_root_squash : root du client = root du serveur
     - ni Kerberos, ni TLS : identité déclarée par le client
/srv/sauve     10.0.0.0/8      
     - réseau très large (16777216 adresses)
     - insecure : port source supérieur à 1023 accepté
     - async : perte de données possible à l'arrêt
     - ni Kerberos, ni TLS : identité déclarée par le client
/srv/projets   10.20.0.5       
     - aucune option : réglages par défaut, lecture seule
/srv/projets   (tous)          
     - ESPACE avant la parenthèse : ces options valent pour TOUT LE MONDE
     - ouvert à TOUTES les machines
     - ni Kerberos, ni TLS : identité déclarée par le client
== Après
/srv/donnees   10.20.0.0/28    ok
/srv/sauve     10.20.0.5       ok
/srv/public    10.20.0.0/24    ok
== L'identité dans un appel NFSv3
10.20.0.5	poste-alice	1001	V3 LOOKUP Call, DH: 0x91267e8a/salaires.ods
10.20.0.66	poste-inconnu	0	V3 LOOKUP Call, DH: 0x91267e8a/salaires.ods
10.20.0.66	poste-inconnu	1001	V3 READ Call, FH: 0x91267e8a Offset: 0 Len: 4096
```

**Ce que l'exercice ne couvre pas** : aucun serveur NFS n'a été démarré (il demande un module du noyau de l'hôte) ; les appels sont fabriqués.

**Questions**
1. Pourquoi `/srv/projets` apparaît-il deux fois ?
2. La troisième trame vient d'une machine inconnue et annonce l'UID 1001. Que fera un serveur en `sec=sys` ?
3. Quelle option aurait limité les dégâts de la deuxième ?

*Réponses :* 1. L'espace a créé deux clients : la machine, et tout le monde. 2. Il la servira comme alice, si l'adresse est autorisée. 3. `root_squash`.

## Fiches liées
- [[SMB_fonctionnement]]
- [[FTP_FTPS_et_SFTP]]
- [[Kerberos_et_NTLM]]
- [[Segmentation_et_zones]]

## Sources
- [S1] *RFC 8881 - NFS Version 4 Minor Version 1 Protocol*, IETF, version RFC 8881, 2020-08 — https://www.rfc-editor.org/rfc/rfc8881.txt
- [S2] *RFC 1813 - NFS Version 3 Protocol Specification*, IETF, version RFC 1813, 1995-06 — https://www.rfc-editor.org/rfc/rfc1813.txt
- [S3] *RFC 9289 - Towards Remote Procedure Call Encryption by Default*, IETF, version RFC 9289, 2022-09 — https://www.rfc-editor.org/rfc/rfc9289.txt
- [S4] *exports(5) - manuel Linux*, nfs-utils, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man5/exports.5.html
- [S5] *nfs(5) - manuel Linux*, nfs-utils, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man5/nfs.5.html
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
