---
id: SAV-11-024
titre: FTP, FTPS et SFTP
domaine: 11_Protocoles_IT
sous_domaine: Fichiers/FTP
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 959 - File Transfer Protocol (FTP)"
    organisme: IETF
    version: "RFC 959"
    date: 1985-10
    url: https://www.rfc-editor.org/rfc/rfc959.txt
  - titre: "RFC 4217 - Securing FTP with TLS"
    organisme: IETF
    version: "RFC 4217"
    date: 2005-10
    url: https://www.rfc-editor.org/rfc/rfc4217.txt
  - titre: "RFC 2577 - FTP Security Considerations"
    organisme: IETF
    version: "RFC 2577"
    date: 1999-05
    url: https://www.rfc-editor.org/rfc/rfc2577.txt
  - titre: "vsftpd.conf - manuel"
    organisme: vsftpd
    version: "page consultée"
    date: 2026-12-26
    url: https://security.appspot.com/vsftpd/vsftpd_conf.html
  - titre: "Display Filter Reference - FTP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/f/ftp.html
  - titre: "Exfiltration Over Alternative Protocol (T1048)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1048/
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
# FTP, FTPS et SFTP

## L'essentiel en 3 lignes
- **FTP** (1985) transfère des fichiers **en clair**, mot de passe compris : à remplacer.
- **FTPS** est FTP dans TLS ; **SFTP** est un tout autre protocole, porté par **SSH**. Les noms se ressemblent, pas les réglages.
- Choix courant : **SFTP**, un seul port, avec clé et compte enfermé dans son dossier.

## Fonctionnement
### Trois protocoles à ne pas confondre
| | FTP [S1] | FTPS [S2] | SFTP |
|---|---|---|---|
| Base | TCP | FTP + TLS | SSH |
| Ports [S7] | 21, plus un port par transfert | 21 (explicite) ou 990 (implicite), plus un par transfert | **22 seul** |
| Chiffrement | Aucun | TLS | SSH |
| Serveur reconnu par | Rien | Certificat | Clé d'hôte |
| Client reconnu par | Mot de passe | Mot de passe, certificat | Mot de passe, **clé** |
| Pare-feu, NAT | Pénible | **Très pénible** | Simple |

`scp` passe aussi par SSH. **TFTP** (UDP 69) n'a ni compte ni chiffrement : réservé au démarrage réseau, sur un VLAN dédié.

### Deux connexions : la particularité de FTP
```text
Client ──── commandes ────► serveur :21      USER, PASS, LIST, RETR, STOR
Client ──── données ──────► serveur :50003   une connexion par fichier ou liste
```
| Mode | Qui ouvre la connexion de données ? | Conséquence |
|---|---|---|
| Actif (`PORT`) | Le **serveur**, vers le client | Bloqué par tout pare-feu de poste |
| **Passif** (`PASV`, `EPSV`) | Le **client**, vers un port annoncé | Plage de ports à ouvrir côté serveur |

Un pare-feu peut lire les commandes FTP pour ouvrir le bon port au bon moment. **Avec FTPS il ne les voit plus** : il faut fixer une petite plage passive et l'ouvrir.

### FTPS : deux réglages, pas un
TLS se négocie par `AUTH TLS` (réponse 234), puis `PROT P` protège les **données** [S2]. Un serveur qui n'exige que le premier laisse passer les fichiers en clair.

| Forme | Port | Avis |
|---|---|---|
| Explicite | 21, puis `AUTH TLS` | Forme normalisée |
| Implicite | 990, TLS dès le départ | Ancienne, encore demandée par des partenaires |

### Commandes et réponses
| Commande | Rôle | | Réponse | Sens |
|---|---|---|---|---|
| `USER`, `PASS` | Connexion | | 220 | Prêt |
| `LIST`, `CWD` | Lister, se déplacer | | 230 | Connecté |
| `RETR`, `STOR` | Lire, déposer | | 227, 229 | Port passif annoncé |
| `DELE`, `RNFR` | Supprimer, renommer | | 226 | Transfert terminé |
| `AUTH TLS`, `PROT P` | Chiffrer | | 425 | **Connexion de données impossible** |
| `QUIT` | Fin | | 530 | Connexion refusée |

### Aide-mémoire SFTP
| Besoin | Commande |
|---|---|
| Ouvrir | `sftp -i cle -P 22 depot@srv` |
| Déposer, récupérer | `put fichier dossier/`, `get fichier` |
| Reprendre un transfert | `reput`, `reget` |
| Sans interaction (tâche planifiée) | `sftp -b ordres.txt depot@srv` |
| Synchroniser un dossier | `rsync -av -e ssh source/ depot@srv:dest/` |

`rsync` exige un compte avec exécution de commandes : il ne marche pas sur un compte SFTP enfermé.

### Diagnostic
| Symptôme | Piste |
|---|---|
| Connexion bonne, `LIST` bloque | Port de données filtré : plage passive |
| Serveur derrière un NAT annonce une adresse privée | Adresse passive publique à déclarer |
| 522 ou échec TLS sur les données | Le client ne réutilise pas la session TLS |
| SFTP : coupure juste après la connexion | Dossier d'enfermement non possédé par root |
| SFTP : `Permission denied` à la racine | Normal : déposer dans le sous-dossier prévu |
| Fichier image corrompu | Transfert FTP en mode texte : passer en binaire |

### Filtres Wireshark
| Besoin | Filtre [S5] |
|---|---|
| Identifiants en clair | `ftp.request.command in {"USER", "PASS"}` |
| Fichiers déposés | `ftp.request.command == "STOR"` |
| Refus | `ftp.response.code == 530` |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Lecture du mot de passe et des fichiers** | FTP simple | SFTP, FTPS exigé |
| Rebond : faire ouvrir au serveur une connexion vers un tiers | Commande `PORT` acceptée vers toute adresse [S3] | Refuser les adresses tierces (défaut de vsftpd [S4]) |
| Vol de la connexion de données | Port passif deviné | Vérifier l'adresse, réutilisation de session TLS |
| Essais de mots de passe | Service exposé | Clés, limite d'essais |
| Dépôt anonyme | `anonymous_enable` | Désactiver |
| Sortie de données | FTP ou SFTP ouvert vers Internet | Filtrage sortant [S6] |

**L'oubli classique** : les identifiants FTP d'un site web ou d'un copieur, jamais changés, réutilisés ailleurs. L'inventaire commence par chercher le port 21 en écoute **et** dans les tâches planifiées.

**Transferts entre entreprises** : le serveur d'échange est une cible de choix, car il concentre les fichiers de tous les partenaires. Il ne doit pas être un lieu de stockage : purge automatique après quelques jours, chiffrement des fichiers sensibles avant dépôt.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S8] |
| Découper le réseau en zones et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S8] |
| Arrêt de FTP sans TLS | Essentiel | Recommandation | [S8] |
| SFTP avec clé, compte enfermé et sans terminal | Essentiel | Avis | — |
| FTPS : TLS exigé pour les commandes **et** les données | Essentiel | Avis | [S4] |
| Pas de connexion de données vers un tiers | Essentiel | Recommandation | [S3] |
| Purge automatique des fichiers déposés | Renforcé | Avis | — |
| Journal des dépôts et lectures envoyé au SIEM | Renforcé | Avis | — |
| Flux sortants FTP, SFTP limités aux partenaires connus | Renforcé | Avis | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y vsftpd openssh-server openssl curl tcpdump tshark
mkdir -p ~/lab && cd ~/lab
```

```bash
mkdir -p /srv/depot/arrivee /var/run/vsftpd/empty; id depot >/dev/null 2>&1 || useradd -M -d /srv/depot -s /bin/sh depot; echo depot:Mdp-lab-depot | chpasswd; chown depot /srv/depot/arrivee; echo "facture 42" > facture.txt
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=ftp.lab.test" -addext subjectAltName=IP:127.0.0.1 -keyout ftp.key -out ftp.crt 2>/dev/null
base="listen=YES\nlisten_address=127.0.0.1\nanonymous_enable=NO\nlocal_enable=YES\nwrite_enable=YES\nchroot_local_user=YES\npasv_min_port=50000\npasv_max_port=50010\nseccomp_sandbox=NO\npam_service_name=login\ncheck_shell=NO\n"
printf "$base" > clair.conf
printf "$base"'ssl_enable=YES\nforce_local_logins_ssl=YES\nforce_local_data_ssl=YES\nssl_ciphers=HIGH\nrequire_ssl_reuse=YES\nrsa_cert_file=%s\nrsa_private_key_file=%s\n' $PWD/ftp.crt $PWD/ftp.key > ftps.conf
tcpdump -i lo -w f.pcap -U tcp and not port 2222 2>/dev/null & sleep 1
echo "== 1. FTP"; vsftpd clair.conf & sleep 1; curl -s -T facture.txt -u depot:Mdp-lab-depot ftp://127.0.0.1/arrivee/ && echo envoyé
sleep 2; tshark -n -r f.pcap -Y "ftp.request or ftp.response.code in {227, 229}" -T fields -e _ws.col.info 2>/dev/null | grep -E "USER|PASS|227|229|STOR"
echo "contenu visible : $(tshark -n -r f.pcap -Y 'frame contains "facture 42"' 2>/dev/null | wc -l) trame(s)"
pkill -x vsftpd; sleep .5
echo "== 2. FTPS exigé"; vsftpd ftps.conf & sleep 1; curl -sS -u depot:Mdp-lab-depot ftp://127.0.0.1/ 2>&1 | head -1
curl -sS --ssl-reqd --cacert ftp.crt -u depot:Mdp-lab-depot ftp://127.0.0.1/arrivee/facture.txt
echo "== 3. SFTP, compte enfermé"
mkdir -p /run/sshd; ssh-keygen -A >/dev/null; ssh-keygen -q -t ed25519 -N "" -f cle; mkdir -p /etc/ssh/cles; cp cle.pub /etc/ssh/cles/depot
cat > sftp.conf <<EOF
Port 2222
ListenAddress 127.0.0.1
HostKey /etc/ssh/ssh_host_ed25519_key
AuthorizedKeysFile /etc/ssh/cles/%u
PasswordAuthentication no
Subsystem sftp internal-sftp -l INFO
Match User depot
  ChrootDirectory /srv/depot
  ForceCommand internal-sftp
  AllowTcpForwarding no
  X11Forwarding no
EOF
/usr/sbin/sshd -f $PWD/sftp.conf; O="-i cle -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=connus -o LogLevel=ERROR"
printf 'pwd\nls -l arrivee\ncd /etc\nput facture.txt\nput facture.txt arrivee/copie.txt\nls arrivee\n' > ordres; sftp $O -P 2222 -b - depot@127.0.0.1 < <(sed 's/^/-/' ordres) 2>&1 | grep -v "^sftp>"
echo "- terminal : $(ssh $O -p 2222 depot@127.0.0.1 id 2>&1)"
```

Résultat obtenu :
```text
== 1. FTP
envoyé
Request: USER depot
Request: PASS Mdp-lab-depot
Response: 229 Entering Extended Passive Mode (|||50002|)
Request: STOR facture.txt
contenu visible : 1 trame(s)
== 2. FTPS exigé
curl: (67) Access denied: 530
facture 42
== 3. SFTP, compte enfermé
Remote working directory: /
-rw-------    ? 1000     1000           11 Dec 26 16:12 arrivee/facture.txt
stat remote: No such file or directory
dest open "/facture.txt": Permission denied
arrivee/copie.txt         arrivee/facture.txt       
- terminal : This service allows sftp connections only.
```

**Questions**
1. Que voit un observateur dans la première partie ?
2. Pourquoi l'erreur 530 de la deuxième partie est-elle une bonne nouvelle ?
3. Pourquoi le dépôt à la racine échoue-t-il alors que la connexion réussit ?

*Réponses :* 1. Le compte, le mot de passe et le contenu du fichier. 2. Le serveur refuse un client qui n'a pas demandé TLS. 3. La racine de l'enfermement appartient à root ; c'est ce qui empêche le compte d'en sortir. Seul `arrivee` lui appartient.

## Fiches liées
- [[SSH_fonctionnement]]
- [[SSH_securite]]
- [[SMB_fonctionnement]]
- [[TLS_configuration_et_versions]]
- [[Guide_OpenSSH]]

## Sources
- [S1] *RFC 959 - File Transfer Protocol (FTP)*, IETF, version RFC 959, 1985-10 — https://www.rfc-editor.org/rfc/rfc959.txt
- [S2] *RFC 4217 - Securing FTP with TLS*, IETF, version RFC 4217, 2005-10 — https://www.rfc-editor.org/rfc/rfc4217.txt
- [S3] *RFC 2577 - FTP Security Considerations*, IETF, version RFC 2577, 1999-05 — https://www.rfc-editor.org/rfc/rfc2577.txt
- [S4] *vsftpd.conf - manuel*, vsftpd, version page consultée, 2026-12-26 — https://security.appspot.com/vsftpd/vsftpd_conf.html
- [S5] *Display Filter Reference: FTP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/f/ftp.html
- [S6] *Exfiltration Over Alternative Protocol (T1048)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1048/
- [S7] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S8] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
