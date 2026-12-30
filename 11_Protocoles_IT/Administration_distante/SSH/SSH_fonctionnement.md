---
id: SAV-11-016
titre: SSH - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Administration_distante/SSH
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 4251 - The Secure Shell (SSH) Protocol Architecture"
    organisme: IETF
    version: "RFC 4251"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4251.txt
  - titre: "RFC 4252 - SSH Authentication Protocol"
    organisme: IETF
    version: "RFC 4252"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4252.txt
  - titre: "RFC 4253 - SSH Transport Layer Protocol"
    organisme: IETF
    version: "RFC 4253"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4253.txt
  - titre: "RFC 4254 - SSH Connection Protocol"
    organisme: IETF
    version: "RFC 4254"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4254.txt
  - titre: "RFC 4255 - Using DNS to Securely Publish SSH Key Fingerprints"
    organisme: IETF
    version: "RFC 4255"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4255.txt
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SSH : fonctionnement

## L'essentiel en 3 lignes
- SSH ouvre une ligne de commande distante **chiffrée**, sur TCP 22. Il transporte aussi des fichiers et des tunnels.
- Deux identités se vérifient : **le serveur** (son empreinte) puis **l'utilisateur** (sa clé).
- La question « voulez-vous continuer ? » du premier contact est **la** protection contre un faux serveur.

## Fonctionnement
### Trois couches
| Couche | Rôle | Norme |
|---|---|---|
| Transport | Chiffrer, prouver l'identité du serveur | [S3] |
| Authentification | Prouver l'identité de l'utilisateur | [S2] |
| Connexion | Ouvrir des **canaux** : terminal, fichiers, tunnels | [S4] |

### Une connexion, pas à pas
```text
Client                                                    Serveur
  │ SSH-2.0-OpenSSH_10.0        ◄── versions, en clair ──►   │
  │ KEXINIT : mes algorithmes   ◄──── listes, en clair ──►   │
  │ échange de clés             ◄───────────────────────►    │
  │        le serveur SIGNE l'échange avec sa clé d'hôte     │
  │ client : cette clé est-elle dans known_hosts ?           │
  │ ═══════════════════ tout est chiffré ═══════════════════ │
  │ « je suis alice, voici ma clé publique et ma signature » │
  │ ouverture d'un canal : terminal                          │
```
L'algorithme retenu est **le premier du client** que le serveur connaît [S3].

### Les clés : ne pas les confondre
| Clé | Où | Rôle |
|---|---|---|
| **Clé d'hôte** | `/etc/ssh/ssh_host_*` | Identité du **serveur** |
| `known_hosts` | Poste | Serveurs déjà vérifiés |
| **Clé privée** de l'utilisateur | Poste, **jamais ailleurs** | Prouver qui je suis |
| `authorized_keys` | Serveur | Clés publiques acceptées |
| Clés de session | Mémoire | Chiffrer, renouvelées |

> 🔒 Le client envoie sa clé **publique** et une **signature**, jamais la clé privée : c'est pourquoi personne n'a à vous la demander. Seul le fichier `.pub` se partage. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

La RFC conseille de renouveler les clés de session après 1 Go ou une heure [S3] ; OpenSSH le fait seul.

### Vérifier l'empreinte au premier contact
| Moyen | Pratique |
|---|---|
| Empreinte publiée par l'administrateur | Comparer les caractères |
| `known_hosts` distribué par l'outil de gestion | **Le plus simple à grande échelle** |
| Certificat d'hôte SSH | Une seule autorité à connaître |
| Enregistrement DNS `SSHFP` [S5] | Seulement avec **DNSSEC** |

### Méthodes d'authentification
| Méthode | Avis |
|---|---|
| `publickey` | **À employer** |
| Clé matérielle (`ed25519-sk`) | Encore mieux : la clé ne sort pas |
| Certificat SSH | Pour un parc : durée limitée |
| `password` | À désactiver |
| `gssapi-with-mic` | Kerberos, en domaine |

### Les canaux et les tunnels
| Option | Sens | Exemple |
|---|---|---|
| `-L 9000:127.0.0.1:8000` | **Local** : mon port 9000 → un service vu du serveur | Console web interne |
| `-R 8080:127.0.0.1:80` | **Distant** : un port du serveur → chez moi | À interdire en général |
| `-D 1080` | **Dynamique** : mandataire SOCKS | Navigation par le serveur |
| `-J bastion` | **Rebond** | Passer par un bastion **sans lui confier sa clé** |

`-J` remplace le transfert d'agent (`-A`), qui prête votre clé à la machine intermédiaire.

### Autour de SSH
| Outil | Usage |
|---|---|
| `scp`, `sftp` | Fichiers : [[FTP_FTPS_et_SFTP]] |
| `rsync -e ssh` | Synchronisation |
| `ssh-agent` | Garder la clé déverrouillée |
| `git` par SSH | Dépôts |

Toutes les options courantes sont dans [[Guide_OpenSSH]].

### Diagnostic
| Message | Sens |
|---|---|
| `Connection refused` | Rien n'écoute : service arrêté, mauvais port |
| `Connection timed out` | Pare-feu, route |
| `Host key verification failed` | Empreinte inconnue ou **changée** : comprendre avant d'effacer |
| `Permission denied (publickey)` | Clé non acceptée ; droits de `~/.ssh` trop larges |
| `no matching key exchange method` | Serveur ou client trop ancien |
| `Too many authentication failures` | L'agent propose trop de clés : `-o IdentitiesOnly=yes` |

`ssh -v` côté client, journal côté serveur : la réponse est presque toujours dans **le second**.

## Risques et attaques
| Risque | Parade |
|---|---|
| Empreinte acceptée sans regarder | Distribution des clés d'hôte |
| Clé privée sans phrase, copiée partout | Une clé par poste, phrase, clé matérielle |
| Clés oubliées dans `authorized_keys` | Inventaire, certificats à durée limitée |
| Tunnel contournant le pare-feu | `AllowTcpForwarding no` sauf besoin |
| Essais de mots de passe | Pas de mot de passe, filtrage |

Le durcissement est détaillé dans [[SSH_securite]] et [[SSH_securise]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S6] |
| Telnet et `rsh` supprimés au profit de SSH (mesure 21) | Essentiel | Recommandation | [S6] |
| Authentification par clé, mots de passe désactivés | Essentiel | Avis | — |
| Empreintes des serveurs distribuées, non acceptées à l'aveugle | Renforcé | Avis | [S1] |
| Rebond par bastion avec `-J`, sans transfert d'agent | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y openssh-server tshark tcpdump curl python3
mkdir -p ~/lab && cd ~/lab
```

```bash
mkdir -p /run/sshd ~/.ssh; ssh-keygen -A >/dev/null
printf 'Port 2222\nListenAddress 127.0.0.1\nHostKey /etc/ssh/ssh_host_ed25519_key\nPasswordAuthentication no\nPidFile %s/sshd.pid\nLogLevel VERBOSE\n' $PWD > sshd.conf
/usr/sbin/sshd -f $PWD/sshd.conf -E $PWD/sshd.log
ssh-keygen -q -t ed25519 -N "" -C "alice@poste" -f cle; cat cle.pub >> ~/.ssh/authorized_keys
tcpdump -i lo -w ssh.pcap -U port 2222 2>/dev/null & sleep 1
O="-p 2222 -i cle -o UserKnownHostsFile=connus"
echo "== 1. Première connexion : l'empreinte à comparer"
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
ssh $O -o StrictHostKeyChecking=yes root@127.0.0.1 id 2>&1 | grep -E "fingerprint|failed"
ssh-keyscan -p 2222 -t ed25519 127.0.0.1 2>/dev/null > connus      # en vrai : comparer AVANT d'accepter
echo "== 2. Ce qui a été négocié"
ssh -v $O root@127.0.0.1 true 2>&1 | grep -E "kex: algorithm|kex: host key|server->client|Server accepts key|Authenticated to|Remote protocol"
echo "== 3. Tunnel : joindre un service qui n'écoute qu'en local sur le serveur"
echo "tableau de bord interne" > index.html; python3 -m http.server 8000 --bind 127.0.0.1 >/dev/null 2>&1 & sleep 1
ssh $O -f -N -L 9000:127.0.0.1:8000 root@127.0.0.1; curl -s http://127.0.0.1:9000/
echo "== 4. Ce que voit un écouteur"; sleep 1
tshark -n -r ssh.pcap -d tcp.port==2222,ssh -Y ssh.protocol -T fields -e tcp.srcport -e ssh.protocol 2>/dev/null | head -2
tshark -n -r ssh.pcap -d tcp.port==2222,ssh -Y ssh -T fields -e _ws.col.info 2>/dev/null | grep -E 'Exchange|New Keys' | sort | uniq -c
echo "== 5. Le journal du serveur"; grep -E "Accepted" sshd.log | head -1 | sed 's/port [0-9]*/port …/'
```

Résultat obtenu :
```text
== 1. Première connexion : l'empreinte à comparer
256 SHA256:tPCoTsgvHTK7tyYho/JDpEOUpkv2o95STGXN+YquJPk root@buildkitsandbox (ED25519)
Host key verification failed.
== 2. Ce qui a été négocié
debug1: Remote protocol version 2.0, remote software version OpenSSH_10.0p2 Debian-7+deb13u4
debug1: kex: algorithm: mlkem768x25519-sha256
debug1: kex: host key algorithm: ssh-ed25519
debug1: kex: server->client cipher: chacha20-poly1305@openssh.com MAC: <implicit> compression: none
debug1: Server accepts key: cle ED25519 SHA256:pq+uU7TczbTB6GYrM+91RCZ861SYdXiLtx0Vj2GyhR8 explicit
Authenticated to 127.0.0.1 ([127.0.0.1]:2222) using "publickey".
== 3. Tunnel : joindre un service qui n'écoute qu'en local sur le serveur
tableau de bord interne
== 4. Ce que voit un écouteur
56828	SSH-2.0-OpenSSH_10.0p2 Debian-7+deb13u4
2222	SSH-2.0-OpenSSH_10.0p2 Debian-7+deb13u4
      4 Client: Diffie-Hellman Key Exchange Init
      4 Client: Key Exchange Init
      2 Client: New Keys, Encrypted packet (len=68)
      1 Server: Diffie-Hellman Key Exchange Reply, New Keys
      3 Server: Diffie-Hellman Key Exchange Reply, New Keys, Encrypted packet (len=284)
      4 Server: Key Exchange Init
== 5. Le journal du serveur
Accepted key ED25519 SHA256:pq+uU7TczbTB6GYrM+91RCZ861SYdXiLtx0Vj2GyhR8 found at /root/.ssh/authorized_keys:1
```

**Questions**
1. Pourquoi la première tentative échoue-t-elle, alors que tout est correct ?
2. L'échange de clés affiché est-il post-quantique ?
3. Le service du port 8000 n'écoute qu'en local. Comment l'avons-nous atteint, et quel risque cela montre-t-il ?

*Réponses :* 1. L'empreinte est inconnue et le client a reçu l'ordre d'être strict : c'est le bon comportement. 2. Oui, `mlkem768x25519-sha256`. 3. Par un tunnel ; tout compte SSH peut ainsi contourner un pare-feu.

## Fiches liées
- [[SSH_securite]]
- [[SSH_securise]]
- [[Guide_OpenSSH]]
- [[Bastion_d_administration]]
- [[FTP_FTPS_et_SFTP]]

## Sources
- [S1] *RFC 4251 - The Secure Shell (SSH) Protocol Architecture*, IETF, version RFC 4251, 2006-01 — https://www.rfc-editor.org/rfc/rfc4251.txt
- [S2] *RFC 4252 - SSH Authentication Protocol*, IETF, version RFC 4252, 2006-01 — https://www.rfc-editor.org/rfc/rfc4252.txt
- [S3] *RFC 4253 - SSH Transport Layer Protocol*, IETF, version RFC 4253, 2006-01 — https://www.rfc-editor.org/rfc/rfc4253.txt
- [S4] *RFC 4254 - SSH Connection Protocol*, IETF, version RFC 4254, 2006-01 — https://www.rfc-editor.org/rfc/rfc4254.txt
- [S5] *RFC 4255 - Using DNS to Securely Publish SSH Key Fingerprints*, IETF, version RFC 4255, 2006-01 — https://www.rfc-editor.org/rfc/rfc4255.txt
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
