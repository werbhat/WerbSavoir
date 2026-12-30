---
id: SAV-11-018
titre: RDP - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Administration_distante/RDP
niveau: Renforcé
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
  - titre: "[MS-RDPBCGR] RDP Negotiation Request (RDP_NEG_REQ)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpbcgr/902b090b-9cb3-4efc-92bf-ee13373371e3
  - titre: "[MS-RDPBCGR] RDP Negotiation Failure (RDP_NEG_FAILURE)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpbcgr/1b3920e7-0116-4345-bc45-f2c4ad012761
  - titre: "[MS-RDPBCGR] Remote Desktop Protocol - Basic Connectivity and Graphics Remoting"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpbcgr/5073f4ed-1e93-45e1-b039-6e30c385867c
  - titre: "Remote Desktop Services roles"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-roles
  - titre: "Change the Remote Desktop listening port on your computer"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/clients/change-listening-port
  - titre: "Enable Remote Desktop on your PC"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/clients/remote-desktop-allow-access
  - titre: "Display Filter Reference - Remote Desktop Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/r/rdp.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# RDP : fonctionnement

## L'essentiel en 3 lignes
- RDP affiche le **bureau d'une machine Windows** à distance, sur TCP et UDP 3389 [S1].
- La **NLA** exige l'identité **avant** d'ouvrir l'écran de connexion : à garder toujours active.
- RDP peut partager disques, presse-papiers et imprimantes : pratique, et risqué dans les deux sens.

## Fonctionnement
### Une connexion, pas à pas
```text
Client                                         Serveur (3389)
  │ « je sais faire TLS et NLA » (en clair) ────►│
  │◄───────────────────────── « alors NLA »      │
  │ ═══════════ tunnel TLS, certificat ═════════ │
  │ CredSSP : Kerberos ou NTLM ─────────────────►│   identité vérifiée
  │◄══════════ écran, clavier, canaux ══════════►│
```
### Les modes de sécurité
| Valeur demandée [S2] | Mode | Avis |
|---|---|---|
| `0x0` | Sécurité RDP d'origine | **À refuser** |
| `0x1` | TLS seul | L'écran de connexion s'ouvre à tous |
| `0x2` | **CredSSP (NLA)**, avec TLS | **À exiger** |
| `0x8` | CredSSP avec réponse anticipée | Oui |

Si le serveur refuse, il dit pourquoi : le code 5 signifie « NLA obligatoire » [S3].

### Les composants
| Élément | Rôle |
|---|---|
| **Bureau à distance** (administration) | Deux sessions d'administration sur un serveur |
| **Hôte de session** | Bureaux partagés pour de nombreux utilisateurs [S5] |
| **Service Broker** | Répartit, retrouve une session [S5] |
| **Passerelle** | RDP dans **HTTPS 443** : l'accès extérieur [S5] |
| **Serveur de licences** | Licences d'accès client [S5] |

### Les canaux partagés
| Canal | Usage | Risque |
|---|---|---|
| Presse-papiers | Copier, coller | Fuite, virus copié |
| **Disques** | Vos fichiers vus du serveur | Vol si le serveur est compromis |
| Imprimantes | Impression locale | Faible |
| Carte à puce | S'authentifier à distance | Emploi abusif |
| Clés de sécurité (WebAuthn) | Idem | Idem |

### Réglages Windows
| Besoin | Commande ou stratégie |
|---|---|
| État | `Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server' fDenyTSConnections` : 1 = fermé |
| NLA exigée ? | `…\WinStations\RDP-Tcp`, `UserAuthentication` : 1 = oui |
| Port | Même clé, `PortNumber` [S6] |
| Qui peut entrer | Groupe local « Utilisateurs du Bureau à distance » |
| Sessions ouvertes | `quser` |
| Fermer une session | `logoff <id>` |
| Certificat | Autorité interne : [[Certificats_RDP_et_802_1X_avec_AD_CS]] |

### Client `mstsc`
| Commande | Effet |
|---|---|
| `mstsc /v:srv01` | Connexion |
| `mstsc /v:srv01 /restrictedAdmin` | N'envoie pas l'identité réutilisable |
| `mstsc /v:srv01 /remoteGuard` | Idem, garde l'accès aux autres serveurs |
| `mstsc /edit fichier.rdp` | **Lire** un fichier `.rdp` avant de l'ouvrir |

Détail des deux modes dans [[RDP_securite]].

### Avertissement de certificat
| Message | Cause |
|---|---|
| Autorité non approuvée | Certificat auto-signé par défaut : installer celui de l'autorité interne |
| Nom différent | Connexion par adresse IP au lieu du nom |
| Expiré | Renouvellement |

Habituer les utilisateurs à cliquer « Oui » prépare le terrain à un faux serveur.

### Diagnostic
| Symptôme | Piste |
|---|---|
| Impossible de se connecter | Service, pare-feu, `Test-NetConnection srv01 -Port 3389` |
| « Une erreur d'authentification s'est produite » | NLA, heure décalée, correctif manquant d'un côté |
| Écran noir | Pilote, réseau UDP : essayer en TCP seul |
| « Nombre maximal de connexions » | Sessions déconnectées oubliées : `quser` |
| Lent | Résolution, UDP bloqué |

| Journal | Événement | Sens |
|---|---|---|
| Sécurité | 4624, type **10** | Ouverture de session à distance |
| Sécurité | 4625 | Échec |
| *TerminalServices-LocalSessionManager* | 21, 24, 25 | Ouverture, déconnexion, **reconnexion** |
| *RemoteConnectionManager* | 1149 | Authentification réseau réussie |

## Risques et attaques
| Risque | Parade |
|---|---|
| Port 3389 sur Internet | VPN ou passerelle, avec second facteur |
| NLA désactivée « pour dépanner » | Stratégie de groupe qui la réimpose |
| Sessions déconnectées qui restent ouvertes | Durée maximale |
| Administrateur du domaine sur un poste ordinaire | Modèle en niveaux |
| Fichier `.rdp` reçu par courriel | Bloquer la pièce jointe |

Voir [[RDP_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S9] |
| NLA exigée partout | Essentiel | Recommandation | [S7] |
| Jamais exposé directement à Internet | Essentiel | Avis | — |
| Certificat de l'autorité interne | Renforcé | Avis | — |
| Déconnexion et fermeture automatiques des sessions inactives | Essentiel | Avis | — |
| Partage de disques désactivé par défaut | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`rdp.py`**
```python
# Fabrique le début de deux connexions RDP : rien n'est envoyé sur un réseau
import struct
from scapy.all import Ether, IP, TCP, Raw, wrpcap
PC, SRV = "10.0.0.5", "10.0.0.20"; seq = {}
def p(src, dst, port, d, drap="PA"):
    k = (src, port); s = seq.get(k, 1000); seq[k] = s + len(d) + (drap == "S"); a, b = (port, 3389) if src == PC else (3389, port)
    return Ether(src="02:00:00:00:00:01", dst="02:00:00:00:00:02") / IP(src=src, dst=dst) / TCP(sport=a, dport=b, flags=drap, seq=s) / Raw(d)
def tpkt(d): return struct.pack(">BBH", 3, 0, 4 + len(d)) + d
def demande(protocoles, nom):
    c = b"Cookie: mstshash=" + nom + b"\r\n" + struct.pack("<BBHI", 1, 0, 8, protocoles); return tpkt(bytes([6 + len(c), 0xE0, 0, 0, 0, 0, 0]) + c)
def reponse(typ, valeur): return tpkt(bytes([14, 0xD0, 0, 0, 0x12, 0x34, 0]) + struct.pack("<BBHI", typ, 0, 8, valeur))
wrpcap("rdp.pcap", [
    p(PC, SRV, 50001, demande(3, b"alice")), p(SRV, PC, 50001, reponse(2, 2)),        # client récent : TLS ou NLA ; le serveur choisit NLA
    p(PC, SRV, 50002, demande(0, b"scanner")), p(SRV, PC, 50002, reponse(3, 5))])     # ancien mode demandé ; refus : NLA obligatoire
```

```bash
python3 rdp.py
tshark -n -r rdp.pcap -T fields -e frame.number -e ip.src -e _ws.col.info 2>/dev/null
echo "== Détail : demandé, choisi, refusé"
tshark -n -r rdp.pcap -T fields -e rdp.rt_cookie -e rdp.negReq.requestedProtocols -e rdp.negReq.selectedProtocol -e rdp.negFailure.failureCode 2>/dev/null
```

Résultat obtenu :
```text
1	10.0.0.5	Cookie: mstshash=alice, Negotiate Request
2	10.0.0.20	Negotiate Response
3	10.0.0.5	Cookie: mstshash=scanner, Negotiate Request
4	10.0.0.20	Negotiate Failure, failureCode Server requires Enhanced RDP Security with CredSSP
== Détail : demandé, choisi, refusé
Cookie: mstshash=alice	0x00000003		
		0x00000002	
Cookie: mstshash=scanner	0x00000000		
			0x00000005
```

**Questions**
1. Quel renseignement personnel circule en clair dès le premier message ?
2. Le second client reçoit le code 5. Est-ce une panne ?
3. Comment repérer dans une capture tous les clients qui ne savent pas faire NLA ?

*Réponses :* 1. Le nom d'utilisateur, dans le *cookie* `mstshash`. 2. Non : le serveur refuse l'ancien mode, c'est voulu. 3. `rdp.negReq.requestedProtocols == 0` [S8].

## Fiches liées
- [[RDP_securite]]
- [[WinRM]]
- [[Bastion_d_administration]]
- [[Certificats_RDP_et_802_1X_avec_AD_CS]]

## Sources
- [S1] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S2] *[MS-RDPBCGR] RDP Negotiation Request (RDP_NEG_REQ)*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpbcgr/902b090b-9cb3-4efc-92bf-ee13373371e3
- [S3] *[MS-RDPBCGR] RDP Negotiation Failure (RDP_NEG_FAILURE)*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpbcgr/1b3920e7-0116-4345-bc45-f2c4ad012761
- [S4] *[MS-RDPBCGR] Remote Desktop Protocol: Basic Connectivity and Graphics Remoting*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-rdpbcgr/5073f4ed-1e93-45e1-b039-6e30c385867c
- [S5] *Remote Desktop Services roles*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-roles
- [S6] *Change the Remote Desktop listening port on your computer*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/clients/change-listening-port
- [S7] *Enable Remote Desktop on your PC*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/clients/remote-desktop-allow-access
- [S8] *Display Filter Reference: Remote Desktop Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/r/rdp.html
- [S9] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
