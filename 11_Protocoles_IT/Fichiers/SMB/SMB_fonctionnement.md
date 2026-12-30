---
id: SAV-11-021
titre: SMB - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Fichiers/SMB
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "[MS-SMB2] Server Message Block Protocol Versions 2 and 3"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/5606ad47-5ee0-437a-817e-70c366052962
  - titre: "Overview of file sharing using the SMB 3 protocol"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/file-server-smb-overview
  - titre: "SMBv1 is not installed by default in Windows"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/smbv1-not-installed-by-default-in-windows
  - titre: "SMB over QUIC"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-over-quic
  - titre: "Secure SMB Traffic in Windows Server"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-secure-traffic
  - titre: "Microsoft Security Bulletin MS17-010 - Critical"
    organisme: Microsoft
    version: "page consultée"
    date: 2017-03-14
    url: https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
  - titre: "Display Filter Reference - SMB2"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/s/smb2.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SMB : fonctionnement

## L'essentiel en 3 lignes
- SMB est le **partage de fichiers et d'imprimantes** de Windows, sur TCP 445. Samba le fournit sous Linux.
- Deux barrières se cumulent : les droits du **partage** et ceux du **dossier** (NTFS) ; le plus strict gagne.
- SMB sert aussi à administrer à distance : c'est pourquoi il intéresse autant les attaquants.

## Fonctionnement
### Chemin et ports
`\\serveur\partage\dossier\fichier.txt`

| Port [S1] | Usage |
|---|---|
| **445/TCP** | SMB actuel |
| 139/TCP | Ancien, avec NetBIOS : à fermer |
| 443/**UDP** | SMB sur QUIC, chiffré par TLS 1.3 [S5] |

### Les versions
| Dialecte | Apparu avec | État |
|---|---|---|
| **1.0** | Très ancien | **À supprimer** ; absent par défaut des Windows récents [S4] |
| 2.0.2, 2.1 | Vista, 7 | Dépassés |
| 3.0, 3.0.2 | 8, 8.1 | Chiffrement possible |
| **3.1.1** | 10 et serveur 2016 | **Cible** |

Client et serveur choisissent **le plus récent en commun**. Sur le réseau, 3.1.1 s'écrit `0x0311`.

### Une session, pas à pas
```text
Client                                        Serveur
  │ NEGOTIATE : dialectes, signature, chiffrement │
  │ SESSION_SETUP : Kerberos ou NTLM              │   qui êtes-vous ?
  │ TREE_CONNECT  \\srv\compta                    │   droits du PARTAGE
  │ CREATE        budget.txt                      │   droits du DOSSIER
  │ READ / WRITE                                  │
  │ CLOSE, TREE_DISCONNECT, LOGOFF                │
```
### Droits : la règle
| Partage | NTFS | Résultat par le réseau |
|---|---|---|
| Lecture | Modification | **Lecture** |
| Contrôle total | Lecture | **Lecture** |
| Modification | Modification | Modification |

Pratique habituelle : partage à « Utilisateurs authentifiés : Modifier », et le **vrai réglage dans NTFS**, par **groupes**. Activer l'énumération basée sur l'accès : chacun ne voit que ce qu'il peut ouvrir.

### Partages spéciaux
| Nom | Rôle |
|---|---|
| `C$`, `ADMIN$` | Administration, réservés aux administrateurs |
| `IPC$` | Communication entre programmes |
| `SYSVOL`, `NETLOGON` | Contrôleurs de domaine : stratégies, scripts |
| `partage$` | Le `$` **cache** le nom, il ne protège rien |

### Commandes
| Besoin | PowerShell |
|---|---|
| Partages de la machine | `Get-SmbShare` |
| Droits d'un partage | `Get-SmbShareAccess compta` |
| Sessions ouvertes | `Get-SmbSession` |
| Fichiers ouverts | `Get-SmbOpenFile` |
| **Dialecte et chiffrement en cours** | `Get-SmbConnection \| ft ServerName, Dialect, Encrypted, Signed` |
| Réglages | `Get-SmbServerConfiguration` |

| Besoin | Linux |
|---|---|
| Lister | `smbclient -L //srv -U alice` |
| Ouvrir | `smbclient //srv/compta -U alice` |
| Monter | `mount -t cifs //srv/compta /mnt -o credentials=/root/.cred,vers=3.1.1,seal` |
| Serveur : contrôler | `testparm -s` |
| Serveur : sessions | `smbstatus` |

### Filtres Wireshark
| Besoin | Filtre [S8] |
|---|---|
| Dialecte retenu | `smb2.cmd == 0 && smb2.flags.response == 1` |
| Fichiers ouverts | `smb2.filename` |
| Refus | `smb2.nt_status != 0` |
| **SMB 1** | `smb` |
| Contenu chiffré | `smb2.header.transform.signature` |

### Lire une erreur
| Code | Sens |
|---|---|
| `STATUS_LOGON_FAILURE` | Nom ou mot de passe |
| `STATUS_ACCESS_DENIED` | Identité reconnue, **droit** absent |
| `STATUS_BAD_NETWORK_NAME` | Partage inexistant |
| `STATUS_OBJECT_NAME_NOT_FOUND` | Fichier inexistant |
| `STATUS_ACCOUNT_LOCKED_OUT` | Compte verrouillé |
| Erreur Windows 53 | Nom ou port injoignable |
| Erreur Windows 1219 | Déjà connecté à ce serveur avec un autre compte |

## Risques et attaques
| Risque | Exemple |
|---|---|
| Droits « Tout le monde » | Un poste infecté chiffre tout le partage |
| SMB 1 | Failles exploitées en 2017 [S7] |
| 445 ouvert entre postes | Propagation |
| Mots de passe dans des scripts de `SYSVOL` | Lisibles par tout le domaine |
| Anciens partages oubliés | Données sans propriétaire |

La réponse est dans [[SMB_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| SMB 1 désinstallé | Essentiel | Recommandation | [S4] |
| Découper le réseau en zones et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S9] |
| Droits par groupes, revus chaque année | Essentiel | Avis | — |
| 445 fermé entre postes et vers Internet | Essentiel | Recommandation | [S6] |
| Partages inventoriés, avec un propriétaire | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y samba smbclient tshark tcpdump
mkdir -p ~/lab && cd ~/lab
```

**`samba.sh`**
```bash
# Démarre un serveur de fichiers de lab. Argument : « ouvert » ou « durci »
L=$PWD; pkill -x smbd; sleep .5; mkdir -p partage/compta partage/public; echo "budget 2027" > partage/compta/budget.txt; echo "bonjour" > partage/public/note.txt
for u in alice bao; do id $u >/dev/null 2>&1 || useradd -M $u; printf 'Mdp-lab-%s\nMdp-lab-%s\n' $u $u | smbpasswd -s -a $u >/dev/null; done
getent group compta >/dev/null || groupadd compta; usermod -aG compta alice; chgrp -R compta partage/compta; chmod 2770 partage/compta; chmod 777 partage/public; chmod 755 /root $L partage
{ cat <<EOF
[global]
  server role = standalone server
  interfaces = 127.0.0.1
  bind interfaces only = yes
  log file = $L/smbd.log
  log level = 1 auth_audit:3
EOF
[ "$1" = ouvert ] && cat <<EOF
  server min protocol = NT1
  map to guest = Bad User
  server signing = auto
EOF
[ "$1" = durci ] && cat <<EOF
  # Pas d'ancien dialecte, pas d'invité, tout est signé et chiffré
  server min protocol = SMB3_11
  map to guest = Never
  restrict anonymous = 2
  server signing = mandatory
  server smb encrypt = required
  disable netbios = yes
EOF
cat <<EOF
[compta]
  path = $L/partage/compta
  read only = no
EOF
[ "$1" = durci ] && printf '  valid users = @compta\n  hide unreadable = yes\n'
cat <<EOF
[public]
  path = $L/partage/public
  read only = yes
EOF
[ "$1" = ouvert ] && echo "  guest ok = yes"; true; } > smb.conf
smbd -D -s $L/smb.conf 2>/dev/null; sleep 1
```

```bash
bash samba.sh ouvert; S="-s smb.conf"
tcpdump -i lo -w s.pcap -U port 445 2>/dev/null & sleep 1
echo "== 1. Les partages, sans compte"; smbclient $S -N -L 127.0.0.1 2>/dev/null | grep -E "Disk|IPC"
echo "== 2. Lire un fichier"; smbclient $S -U alice%Mdp-lab-alice //127.0.0.1/compta -c 'ls; get budget.txt -' 2>/dev/null | grep -vE "^$|blocks|  \.+ "
echo "== 3. Le droit du partage ne suffit pas : bao n'a pas le droit sur le dossier"; smbclient $S -U bao%Mdp-lab-bao //127.0.0.1/compta -c ls 2>&1 | grep NT_
echo "== 4. Trois refus à ne pas confondre"
smbclient $S -U alice%faux //127.0.0.1/compta -c ls 2>&1 | grep -oE "NT_\w+"; smbclient $S -U alice%Mdp-lab-alice //127.0.0.1/absent -c ls 2>&1 | grep -oE "NT_\w+"; smbclient $S -U alice%Mdp-lab-alice //127.0.0.1/compta -c 'get rien.txt' 2>&1 | grep -oE "NT_\w+"
sleep 1; kill %1; echo "== 5. Sur le réseau"
tshark -n -r s.pcap -Y "smb2.cmd == 0 && smb2.flags.response == 1" -T fields -e smb2.dialect 2>/dev/null | sort | uniq -c
tshark -n -r s.pcap -Y "smb2.filename contains budget" -T fields -e _ws.col.info 2>/dev/null | head -2
```

Résultat obtenu :
```text
== 1. Les partages, sans compte
	compta          Disk      
	public          Disk      
	IPC$            IPC       IPC Service (Samba 4.22.11-Debian-4.22.11+dfsg-0+deb13u3)
== 2. Lire un fichier
budget 2027
  budget.txt                          N       12  Sat Dec 26 16:12:57 2026
== 3. Le droit du partage ne suffit pas : bao n'a pas le droit sur le dossier
NT_STATUS_ACCESS_DENIED listing \*
== 4. Trois refus à ne pas confondre
NT_STATUS_LOGON_FAILURE
NT_STATUS_BAD_NETWORK_NAME
NT_STATUS_OBJECT_NAME_NOT_FOUND
== 5. Sur le réseau
      6 0x0311
Find Response SMB2_FIND_ID_BOTH_DIRECTORY_INFO Pattern: *
Create Request File: budget.txt
```

**Questions**
1. Quel renseignement l'essai 1 donne-t-il sans compte ?
2. À l'essai 3, le mot de passe de bao est bon. Qui refuse ?
3. Le nom du fichier est lisible dans la capture. Que manque-t-il ?

*Réponses :* 1. La liste des partages et la version du serveur. 2. Les droits du dossier, pas ceux du partage. 3. Le chiffrement.

## Fiches liées
- [[SMB_securite]]
- [[NFS]]
- [[Kerberos_et_NTLM]]
- [[Guide_PowerShell]]

## Sources
- [S1] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S2] *[MS-SMB2] Server Message Block Protocol Versions 2 and 3*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/5606ad47-5ee0-437a-817e-70c366052962
- [S3] *Overview of file sharing using the SMB 3 protocol*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/file-server-smb-overview
- [S4] *SMBv1 is not installed by default in Windows*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/smbv1-not-installed-by-default-in-windows
- [S5] *SMB over QUIC*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-over-quic
- [S6] *Secure SMB Traffic in Windows Server*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-secure-traffic
- [S7] *Microsoft Security Bulletin MS17-010 - Critical*, Microsoft, version page consultée, 2017-03-14 — https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
- [S8] *Display Filter Reference: SMB2*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/s/smb2.html
- [S9] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
