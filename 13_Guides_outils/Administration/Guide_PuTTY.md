---
id: SAV-13-041
titre: "PuTTY - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-30
sources:
  - titre: "PuTTY - Getting started (ch. 2)"
    organisme: Simon Tatham
    version: "0.85"
    date: 2026-12-27
    url: https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter2.html
  - titre: "PuTTY - Configuring PuTTY (ch. 4)"
    organisme: Simon Tatham
    version: "0.85"
    date: 2026-12-27
    url: https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter4.html
  - titre: "PuTTY - PSFTP (ch. 6)"
    organisme: Simon Tatham
    version: "0.85"
    date: 2026-12-27
    url: https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter6.html
  - titre: "PuTTY - Plink (ch. 7)"
    organisme: Simon Tatham
    version: "0.85"
    date: 2026-12-27
    url: https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter7.html
  - titre: "PuTTY - Public keys (ch. 8)"
    organisme: Simon Tatham
    version: "0.85"
    date: 2026-12-27
    url: https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter8.html
  - titre: "PuTTY - Pageant (ch. 9)"
    organisme: Simon Tatham
    version: "0.85"
    date: 2026-12-27
    url: https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter9.html
  - titre: "PuTTY Change Log"
    organisme: Simon Tatham
    version: "0.85"
    date: 2026-12-27
    url: https://www.chiark.greenend.org.uk/~sgtatham/putty/changes.html
  - titre: "PuTTY vulnerability vuln-p521-bias"
    organisme: Simon Tatham
    version: "CVE-2024-31497"
    date: 2026-12-27
    url: https://www.chiark.greenend.org.uk/~sgtatham/putty/wishlist/vuln-p521-bias.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PuTTY : guide et aide-mémoire

## L'essentiel en 3 lignes
- PuTTY est un client SSH, Telnet et **série** pour Windows, avec ses outils : clés, agent, commandes, transferts.
- Avant d'accepter un serveur inconnu, **comparer l'empreinte** affichée avec celle donnée par son administrateur.
- **Mettre à jour en 0.85** : elle corrige plusieurs failles déclenchables par un serveur piégé, et toute clé P-521 utilisée avec une version 0.68 à 0.80 est à **remplacer**.

## Fonctionnement
### La famille
| Programme | Rôle | Équivalent OpenSSH |
|---|---|---|
| `putty.exe` | Terminal | `ssh` |
| `puttygen.exe` | Créer et convertir des clés | `ssh-keygen` |
| `pageant.exe` | Garder les clés en mémoire | `ssh-agent` |
| `plink.exe` | Commandes et scripts | `ssh` |
| `pscp.exe` | Copie simple | `scp` |
| `psftp.exe` | Transferts | `sftp` |

Windows 10 et 11 ont aussi le client OpenSSH ([[Guide_OpenSSH]]). PuTTY garde deux avantages : la **liaison série** et les sessions enregistrées dans une fenêtre. Pour des scripts, OpenSSH est souvent plus simple.

### Où PuTTY range ses réglages
Tout est dans le registre, sous `HKEY_CURRENT_USER\Software\SimonTatham\PuTTY` [S2] :

| Clé | Contenu |
|---|---|
| `Sessions` | Sessions enregistrées |
| `SshHostKeys` | Empreintes des serveurs acceptés |

Ce n'est **pas** un fichier : à exporter pour changer de poste (`reg export`). Les mots de passe ne sont pas enregistrés dans une session.

### Deux formats de clé
| Format | Utilisé par | Reconnaissable à |
|---|---|---|
| `.ppk` | PuTTY, WinSCP | `PuTTY-User-Key-File-3:` |
| OpenSSH | `ssh`, Git, Ansible | `-----BEGIN OPENSSH PRIVATE KEY-----` |

Le format 3 protège la clé avec **Argon2id**, lent à deviner. Les versions antérieures à la 0.75 ne le lisent pas : mettre à jour le poste plutôt que d'affaiblir la clé.

## Aide-mémoire
### Se connecter à un équipement
| Besoin | Réglage |
|---|---|
| Serveur SSH | *Host Name*, port 22, *SSH* |
| Console série d'un commutateur | *Serial*, `COM3`, 9600 bauds, 8 bits, sans parité, 1 bit d'arrêt, sans contrôle de flux |
| Compte par défaut | *Connection › Data › Auto-login username* |
| Garder la liaison | *Connection › Seconds between keepalives* : 30 |
| Clé | *Connection › SSH › Auth › Credentials* |
| Journal de session | *Session › Logging* : fichier daté `&H-&Y&M&D-&T.log` |
| Historique plus long | *Window › Lines of scrollback* |

Enregistrer d'abord ses préférences dans **Default Settings** : toute nouvelle session en hérite.

### Souris et clavier
| Geste | Effet |
|---|---|
| Sélectionner | **Copie** aussitôt |
| Clic droit | **Colle** — et exécute si le texte finit par un retour à la ligne |
| Ctrl + clic droit | Menu |
| Alt + F4 | Fermer |

### Tunnels (*Connection › SSH › Tunnels*)
| Type | Sens | Exemple |
|---|---|---|
| *Local* | Un port de mon PC mène à une machine derrière le serveur | `8443` → `10.0.0.5:443`, puis `https://localhost:8443` |
| *Remote* | Un port du serveur mène à mon PC | À éviter : ouvre une entrée |
| *Dynamic* | Proxy SOCKS | Port `1080` |

### Ligne de commande
| Commande | Effet |
|---|---|
| `putty -load "srv1"` | Ouvrir une session enregistrée |
| `putty -ssh alice@srv1 -P 2222` | Connexion directe |
| `putty -serial COM3 -sercfg 9600,8,n,1,N` | Série |
| `plink -batch -hostkey "SHA256:…" -i robot.ppk alice@srv1 uptime` | Commande dans un script |
| `pscp -P 2222 a.txt alice@srv1:/tmp/` | Copier |
| `psftp -b lot.txt alice@srv1` | Suite de transferts |
| `puttygen cle.ppk -L` (Linux) | Clé publique au format OpenSSH |
| `pageant cle.ppk --encrypted` | Charger la clé ; phrase demandée à la première utilisation [S6] |

- `-batch` : **aucune question** ; plink échoue au lieu d'attendre [S4].
- `-pwfile fichier` plutôt que `-pw motdepasse` : l'argument d'une commande est visible des autres programmes.

### Convertir une clé
| De → vers | Sous Windows |
|---|---|
| OpenSSH → `.ppk` | PuTTYgen : *Conversions › Import key*, puis *Save private key* |
| `.ppk` → OpenSSH | *Conversions › Export OpenSSH key* |
| Clé publique pour le serveur | Copier le cadre du haut dans `~/.ssh/authorized_keys`, **sur une seule ligne** |

> 🔒 **Le `.ppk` contient la clé privée** : on ne l'envoie à personne. L'administrateur du serveur reçoit seulement le **texte du cadre** de PuTTYgen (`ssh-ed25519 AAAA…`). Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

*Save public key* produit un **autre** format, refusé par OpenSSH : c'est l'erreur la plus fréquente.

## Cas d'usage commentés
### Créer et installer une clé
1. PuTTYgen : type **EdDSA, Ed25519**, puis *Generate* et bouger la souris.
2. Commentaire : `prenom@poste-2026`.
3. **Phrase de passe** longue, gardée dans [[Guide_KeePassXC]].
4. *Save private key* → `.ppk`, à garder sur ce poste.
5. Copier la clé publique du cadre sur le serveur.
6. Charger la clé dans Pageant ; vérifier la connexion **avant** de couper les mots de passe sur le serveur.

Si une politique impose RSA, choisir au moins 3072 bits (voir [[Tailles_de_cles_et_algorithmes]]).

### Vérifier l'empreinte
Sur le serveur, par la console :
```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```
Trois boutons dans PuTTY [S1] : *Accept* (garder), *Connect Once* (cette fois), *Cancel*. Si PuTTY annonce que l'empreinte **a changé**, s'arrêter : serveur réinstallé, ou interception. Demander avant de continuer.

### La faille P-521 (CVE-2024-31497)
De la version 0.68 à la 0.80, les signatures faites avec une clé **ECDSA P-521** laissent deviner la clé privée : quelques dizaines suffisent, par exemple à un serveur piraté [S8].
1. Chercher ces clés : l'identifiant commence par `ecdsa-sha2-nistp521`.
2. Les **retirer** de tous les `authorized_keys`, et de Git ou d'autres services.
3. Créer une clé Ed25519.

La mise à jour seule ne suffit pas : la clé a peut-être déjà fui. Peu importe qui l'a créée ; ce qui compte est de l'avoir **utilisée** avec PuTTY ou Pageant.

## Erreurs fréquentes
| Message | Cause | Remède |
|---|---|---|
| `Server refused our key` | Clé publique mal copiée, mauvais compte, droits du dossier | Une ligne ; `.ssh` en 700, `authorized_keys` en 600 |
| `No supported authentication methods available` | Aucune clé proposée, mots de passe refusés | Charger la clé dans Pageant |
| `Couldn't agree a key exchange algorithm` | PuTTY ou serveur trop ancien | Mettre à jour |
| `Cannot confirm a host key in batch mode` | Serveur inconnu, mode script | `-hostkey` avec l'empreinte vérifiée |
| `Unable to use key file (OpenSSH SSH-2 private key)` | Mauvais format | Convertir en `.ppk` |
| Écran noir en série | Vitesse, câble | 9600 ou 115200 ; touche Entrée |
| `Network error: Software caused connection abort` | Coupure par inactivité | *Keepalives* |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Faux site de téléchargement** | PuTTY piégé, en tête des publicités d'un moteur de recherche | Adresse officielle seulement ; signature du programme vérifiée |
| Version ancienne | Avant la 0.85 : débordements déclenchés par un serveur, faille dans Pageant [S7] | Inventaire et mise à jour |
| Clé P-521 utilisée jusqu'à la 0.80 | Clé privée retrouvée | La révoquer |
| Empreinte acceptée sans regarder | Mot de passe livré à un intercepteur | Comparer |
| Clé sans phrase de passe | Copie du fichier = accès | Phrase, Pageant |
| Transfert d'agent (*agent forwarding*) | L'administrateur du serveur distant **utilise** vos clés tant que vous êtes connecté | Ne pas l'activer ; passer par un rebond |
| Telnet, Rlogin | Tout passe en clair | SSH |
| Collage par clic droit | Commande exécutée par erreur ou piégée | Coller d'abord dans un éditeur |
| Journal de session | Mots de passe tapés, configurations | Dossier protégé |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Version 0.85 ou plus récente | Essentiel | Recommandation | [S7] |
| Clés P-521 utilisées avec 0.68 à 0.80 révoquées | Essentiel | Recommandation | [S8] |
| Empreinte vérifiée à la première connexion | Essentiel | Recommandation | [S1] |
| Clé protégée par une phrase de passe, chargée dans Pageant | Essentiel | Recommandation | [S5] |
| Téléchargement depuis le site officiel ou le dépôt interne | Essentiel | Avis | — |
| Scripts : `-batch`, `-hostkey`, clé réservée à la tâche | Renforcé | Recommandation | [S4] |
| Transfert d'agent désactivé | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** `puttygen`, `plink` et `psftp` exécutés en 0.83 sous Linux ; les fenêtres de Windows et la liaison série sont décrites d'après la documentation et l'usage, sans essai.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (root), sans réseau : les outils PuTTY existent aussi sous Linux, avec les mêmes options.

```bash
apt-get install -y putty-tools openssh-server
```
**`putty.sh`**
```bash
# putty.sh : un serveur SSH local et les outils PuTTY en ligne de commande
mkdir -p /run/sshd; id alice >/dev/null 2>&1 || useradd -m -s /bin/bash alice; echo 'alice:essai-labo' | chpasswd; /usr/sbin/sshd -p 2222; sleep 1
echo "phrase longue du labo" > phrase.txt; echo "essai-labo" > mdp.txt; chmod 600 phrase.txt mdp.txt
echo "== 1. une clé protégée"; puttygen -t ed25519 -C "alice@labo" --new-passphrase phrase.txt -o alice.ppk; grep -vE '^[A-Za-z0-9+/=]{30,}$' alice.ppk
echo "== 2. vers OpenSSH"; puttygen alice.ppk -O public-openssh -o alice.pub; cut -d' ' -f1,3 alice.pub
puttygen alice.ppk --old-passphrase phrase.txt --new-passphrase phrase.txt -O private-openssh-new -o alice.openssh; head -1 alice.openssh
install -d -m 700 -o alice -g alice /home/alice/.ssh; install -m 600 -o alice -g alice alice.pub /home/alice/.ssh/authorized_keys
P="-P 2222 -l alice"; E=$(ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub | cut -d' ' -f2)
echo "== 3. serveur inconnu, sans question"; plink $P -batch -pwfile mdp.txt 127.0.0.1 id 2>&1 | grep -vE '^$' | head -9
echo "== 4. avec l'empreinte attendue"; plink $P -batch -hostkey "$E" -pwfile mdp.txt 127.0.0.1 id -un 2>&1
echo "== 5. avec une autre empreinte"; plink $P -batch -hostkey "SHA256:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" -pwfile mdp.txt 127.0.0.1 id 2>&1 | grep -iE 'match|abort|FATAL'
echo "== 6. avec la clé"; puttygen alice.ppk -P --old-passphrase phrase.txt --new-passphrase /dev/null -o robot.ppk; plink $P -batch -hostkey "$E" -i robot.ppk 127.0.0.1 'echo connecte par cle' 2>&1; plink $P -batch -hostkey "$E" -i alice.ppk 127.0.0.1 true 2>&1 | tail -2
echo "== 7. transfert"; echo contenu > a.txt; printf 'mkdir depot\ncd depot\nput a.txt\nls\n' > lot.txt; psftp -P 2222 -batch -hostkey "$E" -i robot.ppk -b lot.txt alice@127.0.0.1 2>&1 | grep -E 'a.txt'
echo "== 8. clé P-521"; puttygen -t ecdsa -b 521 --new-passphrase phrase.txt -C ancienne -o p521.ppk; puttygen -l p521.ppk | cut -d' ' -f1,2
```
```bash
bash putty.sh
```
**Résultat obtenu lors de l'essai** (PuTTY 0.83 ; empreintes et clés changent à chaque essai)
```text
== 1. une clé protégée
PuTTY-User-Key-File-3: ssh-ed25519
Encryption: aes256-cbc
Comment: alice@labo
Public-Lines: 2
mM3B
Key-Derivation: Argon2id
Argon2-Memory: 8192
Argon2-Passes: 21
Argon2-Parallelism: 1
Argon2-Salt: a2ded9c561344737005d1e9ee8bc9abb
Private-Lines: 1
Private-MAC: 06248195dae53c411e91968a301bd3a915efa0e3c11ade7bc8f37a03ebd15a4d
== 2. vers OpenSSH
ssh-ed25519 alice@labo
-----BEGIN OPENSSH PRIVATE KEY-----
== 3. serveur inconnu, sans question
The host key is not cached for this server:
  127.0.0.1 (port 2222)
You have no guarantee that the server is the computer you
think it is.
The server's ssh-ed25519 key fingerprint is:
  ssh-ed25519 255 SHA256:UVJQ1o3P8hnSji3/KI2m5xbZUa8CED9por1imoW7Pr4
Connection abandoned.
FATAL ERROR: Cannot confirm a host key in batch mode
== 4. avec l'empreinte attendue
alice
== 5. avec une autre empreinte
FATAL ERROR: Host key not in manually configured list
== 6. avec la clé
connecte par cle
FATAL ERROR: Cannot answer interactive prompts in batch mode
== 7. transfert
local:a.txt => remote:/home/alice/depot/a.txt
-rw-r--r--    1 alice    alice           8 Dec 27 16:02 a.txt
== 8. clé P-521
ecdsa-sha2-nistp521 521
```
**Questions**
1. Étape 3 : pourquoi est-ce une bonne chose que `plink` échoue ?
2. Quelle ligne du fichier `.ppk` montre que la clé est chiffrée ? Et comment la phrase est-elle protégée contre les essais ?
3. Étape 6 : pourquoi la deuxième connexion échoue-t-elle ?
4. `robot.ppk` n'a pas de phrase de passe. Comment limiter le risque ?
5. Que faire de la clé de l'étape 8 si elle a servi avec PuTTY 0.78 ?

*Réponses :* 1. Un script ne sait pas juger une empreinte : mieux vaut un échec qu'un mot de passe envoyé au mauvais serveur. 2. `Encryption: aes256-cbc` ; Argon2id rend chaque essai coûteux en mémoire et en temps. 3. `alice.ppk` est protégée : sa phrase est demandée, or `-batch` interdit les questions. 4. Droits du fichier, compte réservé, et `command=`, `from=` devant la clé dans `authorized_keys`. 5. La retirer partout et en créer une autre.

## Fiches liées
- [[Guide_OpenSSH]]
- [[Guide_WinSCP]]
- [[SSH_securise]]
- [[Guide_KeePassXC]]
- [[Bastion_d_administration]]

## Sources
- [S1] *PuTTY - Getting started (ch. 2)*, Simon Tatham, version 0.85, 2026-12-27 — https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter2.html
- [S2] *PuTTY - Configuring PuTTY (ch. 4)*, Simon Tatham, version 0.85, 2026-12-27 — https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter4.html
- [S3] *PuTTY - PSFTP (ch. 6)*, Simon Tatham, version 0.85, 2026-12-27 — https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter6.html
- [S4] *PuTTY - Plink (ch. 7)*, Simon Tatham, version 0.85, 2026-12-27 — https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter7.html
- [S5] *PuTTY - Public keys (ch. 8)*, Simon Tatham, version 0.85, 2026-12-27 — https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter8.html
- [S6] *PuTTY - Pageant (ch. 9)*, Simon Tatham, version 0.85, 2026-12-27 — https://the.earth.li/~sgtatham/putty/0.85/htmldoc/Chapter9.html
- [S7] *PuTTY Change Log*, Simon Tatham, version 0.85, 2026-12-27 — https://www.chiark.greenend.org.uk/~sgtatham/putty/changes.html
- [S8] *PuTTY vulnerability vuln-p521-bias*, Simon Tatham, version CVE-2024-31497, 2026-12-27 — https://www.chiark.greenend.org.uk/~sgtatham/putty/wishlist/vuln-p521-bias.html
