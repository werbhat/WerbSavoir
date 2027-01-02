---
id: SAV-13-042
titre: "WinSCP - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-30
sources:
  - titre: "WinSCP - Supported protocols"
    organisme: Projet WinSCP
    version: "6.7"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/protocols
  - titre: "WinSCP - Scripting and Task Automation"
    organisme: Projet WinSCP
    version: "6.7"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/scripting
  - titre: "WinSCP - Command-line Parameters"
    organisme: Projet WinSCP
    version: "6.7"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/commandline
  - titre: "WinSCP - SSH host key fingerprint"
    organisme: Projet WinSCP
    version: "6.7"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/faq_hostkey
  - titre: "WinSCP - Security of Credentials"
    organisme: Projet WinSCP
    version: "6.7"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/security_credentials
  - titre: "WinSCP - synchronize"
    organisme: Projet WinSCP
    version: "6.7"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/scriptcommand_synchronize
  - titre: "WinSCP - Master password"
    organisme: Projet WinSCP
    version: "6.7"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/master_password
  - titre: "WinSCP - Version history"
    organisme: Projet WinSCP
    version: "6.7.2"
    date: 2026-12-27
    url: https://winscp.net/eng/docs/history
---
<!-- WerbSavoir – Développé par @WerbHat -->
# WinSCP : guide et aide-mémoire

## L'essentiel en 3 lignes
- WinSCP transfère des fichiers depuis Windows, à la souris ou par script, en SFTP, SCP, FTP(S), WebDAV et S3.
- Script à connaître : `winscp.com /ini=nul /script=depot.txt`, avec l'empreinte du serveur écrite dans `open … -hostkey=`.
- **Un mot de passe enregistré sans mot de passe principal se retrouve facilement** [S5] : préférer une clé et un agent.

## Fonctionnement
### Choisir le protocole [S1]

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Protocole | Chiffré | Quand |
|---|---|---|
| **SFTP** | ✅ Oui (SSH) | Par défaut |
| SCP | ✅ Oui (SSH) | Équipement qui ne connaît pas SFTP ; un transfert interrompu ne reprend pas |
| FTP | ❌ **Non** | À éviter ; choisir FTPS (*TLS explicite*) |
| WebDAV | ⚠️ Avec HTTPS seulement | Partage web |
| S3 | ✅ Oui (HTTPS) | Stockage objet |

Dans une session SFTP, WinSCP se rabat sur SCP si le serveur ne propose pas SFTP.

### Deux programmes
| Fichier | Usage |
|---|---|
| `WinSCP.exe` | Fenêtre |
| `WinSCP.com` | Console et scripts : affiche les messages et rend un code |

Pour des scripts plus complexes, le projet conseille son **assemblage .NET**, utilisable depuis PowerShell [S2].

### Où sont les réglages ?
Dans le registre après une installation ; dans `WinSCP.ini` avec la version portable. Une tâche planifiée lancée sous un **autre compte** ne voit donc pas les sites enregistrés [S2].

La version des essais est la **6.7.2**.

## Aide-mémoire
### Raccourcis utiles
| Touche | Effet |
|---|---|
| F5 | Copier vers l'autre côté |
| F6 | Déplacer |
| F4 | Modifier un fichier distant : il est renvoyé à chaque enregistrement |
| F7, F8 | Créer un dossier, supprimer |
| F9 | Propriétés et droits |
| Ctrl + S | Synchroniser |
| Ctrl + P | Ouvrir la session dans PuTTY |

### Ligne de commande [S3]
| Paramètre | Effet |
|---|---|
| `/script=f.txt` | Lire les commandes d'un fichier |
| `/command "…" "…"` | Les donner directement |
| `/ini=nul` | **Ignorer** les réglages du poste : script reproductible |
| `/log=f.log`, `/loglevel=0…2` | Journal |
| `/xmllog=f.xml` | Journal lisible par un programme |
| `/hostkey=` | Empreinte attendue |
| `/privatekey=` | Clé |
| `/passwordsfromfiles` | Les mots de passe donnés sont des **noms de fichiers** à lire |
| `/keygen cle /output=cle.ppk` | Convertir une clé OpenSSH |

### Commandes d'un script
| Commande | Effet |
|---|---|
| `option batch abort` | S'arrêter à la première erreur |
| `option confirm off` | Ne pas demander confirmation |
| `open sftp://compte@serveur/ -hostkey="…"` | Se connecter |
| `cd`, `lcd` | Dossier distant, local |
| `put fichier /dossier/` | Envoyer |
| `get /dossier/*.log C:\journaux\` | Recevoir |
| `get -delete …`, `put -delete …` | Déplacer |
| `synchronize remote local distant` | Le **distant** devient comme le local |
| `synchronize local local distant` | Le **local** devient comme le distant |
| `-preview` | Montrer sans rien faire |
| `-delete` | Effacer ce qui est en trop |
| `-criteria=checksum` | Comparer le contenu |
| `exit` | Fin ; code `0` si tout va bien, `1` sinon [S2] |

`%TIMESTAMP#yyyy-mm-dd%` insère la date ; `%NOM%` une variable d'environnement.

### Modèle : récupérer une sauvegarde
```text
option batch abort
option confirm off
open sftp://robot@srv1.exemple.test/ -hostkey="ssh-ed25519 255 EMPREINTE" -privatekey="C:\cles\robot.ppk"
get /sauvegardes/base.dump "D:\Sauvegardes\base-%TIMESTAMP#yyyy-mm-dd%.dump"
exit
```
```powershell
& 'C:\Program Files (x86)\WinSCP\WinSCP.com' /ini=nul /script=C:\taches\sauvegarde.txt /log=C:\taches\sauvegarde.log
if ($LASTEXITCODE -ne 0) { Write-EventLog -LogName Application -Source 'Sauvegarde' -EventId 100 -EntryType Error -Message 'Transfert en échec' }
```
La source `Sauvegarde` doit avoir été créée une fois avec `New-EventLog`.

## Cas d'usage commentés
### L'empreinte dans un script
La première connexion à un serveur demande une vérification ; un script ne peut pas répondre. On écrit donc l'empreinte attendue. Elle se lit sur le serveur (`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`) ou, une fois connecté, dans *Informations sur le serveur et le protocole* [S2].

`-hostkey=*` accepte n'importe quel serveur : à **proscrire**. Le projet ne l'admet que si la sécurité n'est pas requise [S4].

### Où ranger le secret ?
Du meilleur au moins bon, d'après [S5] :
1. Clé chargée dans un agent (Pageant ou celui d'OpenSSH).
2. Mot de passe enregistré, protégé par un **mot de passe principal** (AES) ; perdu, il ne se récupère pas [S7].
3. Mot de passe gardé en mémoire pour la session.
4. Mot de passe enregistré sans protection : lisible par tout programme du poste.

Pour une tâche automatique : une **clé réservée**, un compte distant limité à SFTP et à un dossier, un fichier de clé lisible par le seul compte de la tâche.

> 🔒 **Le `.ppk` contient la clé privée** : ne le joignez pas au script que vous transmettez, ni au ticket de support. Le serveur distant ne reçoit que la clé publique. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

### Limiter le compte côté serveur
```text
# /etc/ssh/sshd_config.d/20-depot.conf
Match User robot
    ForceCommand internal-sftp
    ChrootDirectory /srv/depot
    AllowTcpForwarding no
    X11Forwarding no
```
`/srv/depot` doit appartenir à root et n'être modifiable par personne d'autre ; le dépôt se fait dans un sous-dossier.

### Synchroniser n'est pas sauvegarder
Un fichier effacé ou chiffré par un rançongiciel est effacé ou chiffré de l'autre côté au passage suivant. Voir [[Regle_3_2_1_et_sauvegardes_hors_ligne]].

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `Expected host key was not configured` | Pas de `-hostkey` | L'ajouter, après vérification |
| `Host key does not match` | Serveur réinstallé, **ou interception** | Se renseigner avant de changer le script |
| Le script marche à la main, pas en tâche planifiée | Réglages ou chemins liés au compte | `/ini=nul`, chemins complets |
| `Permission denied` | Droits du dossier distant | Vérifier avec `ls -ld` |
| Fichier envoyé mais erreur sur la date ou les droits | Le compte n'est pas propriétaire | `-nopreservetime -nopermissions` |
| Fins de ligne cassées | Transfert en mode texte | `-transfer=binary` |
| Mot de passe avec `@` ou `:` refusé | Caractère réservé dans l'adresse | Le coder (`%40`, `%3A`), ou `-password=` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Voleur d'identifiants sur le poste | Tous les sites enregistrés sont récupérés | Clés et agent ; mot de passe principal |
| Faux site de téléchargement | Programme piégé | Site officiel, empreinte vérifiée |
| `-hostkey=*` | Interception invisible | Empreinte réelle |
| Mot de passe dans le script | Lu par tous ceux qui lisent le dossier | Clé réservée |
| `synchronize -delete` dans le mauvais sens | Données effacées | `-preview` d'abord |
| FTP simple | Mot de passe en clair | SFTP |
| Journal détaillé | Noms, chemins, parfois secrets | Dossier protégé, niveau 0 |
| Fuite de données | WinSCP est un outil légitime, apprécié des intrus | Alerter sur son usage hors des postes prévus |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Empreinte du serveur vérifiée, inscrite dans les scripts | Essentiel | Recommandation | [S2] [S4] |
| Aucun mot de passe enregistré sans mot de passe principal | Essentiel | Recommandation | [S5] [S7] |
| SFTP plutôt que FTP | Essentiel | Avis | [S1] |
| `-preview` avant toute synchronisation avec `-delete` | Essentiel | Avis | [S6] |
| `/ini=nul` et code de sortie contrôlé dans les tâches | Renforcé | Recommandation | [S2] |
| Compte distant limité à SFTP et à un dossier | Renforcé | Avis | — |
| Version à jour | Essentiel | Avis | [S8] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** scripts exécutés avec WinSCP 6.7.2 sous **Wine**, dans un conteneur Linux ; la fenêtre et les raccourcis sont décrits d'après l'usage, sans essai.

## Exercice pratique en lab isolé
> Lab isolé uniquement : un conteneur sans réseau, avec un serveur SFTP local. Sur un vrai Windows, seul `depot.txt` est utile.

Télécharger `WinSCP-6.7.2-Portable.zip` depuis le site officiel, comparer son empreinte SHA-256 à celle de la page, le renommer `w.zip`, puis :
```dockerfile
FROM debian:13-slim
RUN dpkg --add-architecture i386 && apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends wine wine32:i386 openssh-server openssh-client unzip xvfb xauth >/dev/null 2>&1; mkdir -p /run/sshd /winscp; wine --version
COPY w.zip /tmp/
RUN cd /winscp && unzip -q /tmp/w.zip && ls
```
```bash
docker build -t werbsavoir-wine .
docker run --rm --network none -v "$PWD:/src:ro" werbsavoir-wine bash -c 'cp /src/winscp.sh /root; cd /root; bash winscp.sh'
```
**`winscp.sh`** : il écrit lui-même le script `depot.txt`.
```bash
# winscp.sh : serveur SFTP local, et WinSCP sous Wine (conteneur sans réseau)
mkdir -p /run/sshd; id alice >/dev/null 2>&1 || useradd -m -s /bin/bash alice; echo 'alice:essai-labo' | chpasswd; /usr/sbin/sshd -p 2222; sleep 1
export WINEDEBUG=-all DISPLAY= ; W="wine /winscp/WinSCP.com /ini=nul"; E="ssh-ed25519 255 $(ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub | cut -d' ' -f2 | cut -d: -f2)"
ssh-keygen -q -t ed25519 -N '' -C robot -f robot; wine /winscp/WinSCP.com /keygen robot /output=robot.ppk; head -2 robot.ppk
install -d -m 700 -o alice -g alice /home/alice/.ssh; install -m 600 -o alice -g alice robot.pub /home/alice/.ssh/authorized_keys
mkdir -p site; echo v1 > site/index.html; echo v1 > site/a.css
cat > depot.txt <<'F'
option batch abort
option confirm off
open sftp://alice@127.0.0.1:2222/ -hostkey="%EMPREINTE%" -privatekey=robot.ppk
synchronize remote -delete -criteria=checksum %MODE% site /home/alice/site
exit
F
echo "== 1. serveur inconnu"; $W /command "option batch abort" "open sftp://alice@127.0.0.1:2222/ -privatekey=robot.ppk" "exit" 2>&1 | tr -d '\r' | tail -6; echo "code ${PIPESTATUS[0]}"
mkdir -p /home/alice/site; echo vieux > /home/alice/site/vieux.html; chown -R alice /home/alice/site
echo "== 2. aperçu"; EMPREINTE="$E" MODE=-preview $W /script=depot.txt 2>&1 | tr -d '\r' | tail -5; ls /home/alice/site
echo "== 3. dépôt"; EMPREINTE="$E" MODE= $W /script=depot.txt /log=depot.log /loglevel=0 2>&1 | tr -d '\r' | tail -5; echo "code ${PIPESTATUS[0]}"; ls /home/alice/site
echo "== 4. deuxième passage"; EMPREINTE="$E" MODE= $W /script=depot.txt 2>&1 | tr -d '\r' | tail -2
echo "== 5. mauvaise empreinte"; EMPREINTE="ssh-ed25519 255 AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" MODE= $W /script=depot.txt 2>&1 | tr -d '\r' | tail -4; echo "code ${PIPESTATUS[0]}"
```
**Résultat obtenu lors de l'essai** (l'empreinte change à chaque essai)
```text
Key saved to "robot.ppk".
PuTTY-User-Key-File-3: ssh-ed25519
Encryption: none
== 1. serveur inconnu
Searching for host...
Connecting to host...
Authenticating...
Expected host key was not configured, use -hostkey switch.
Host key fingerprint is ssh-ed25519 255 +MOcgooTm6Pb2+B2Tslb0EwvoB1EZPBdrfXyQpJxF4o.
Authentication failed.
code 1
== 2. aperçu
Local 'site' => Remote '/home/alice/site'
Differences found:
New local file .\a.css [3, Dec 27 16:06:22 2026]
New local file .\index.html [3, Dec 27 16:06:22 2026]
Orphan remote file ./vieux.html [6, Dec 27 16:06:27 2026]
vieux.html
== 3. dépôt
Synchronizing...
Local 'site' => Remote '/home/alice/site'
site\a.css                |            3 B |    0.0 KB/s | binary | 100%
site\index.html           |            3 B |    0.5 KB/s | binary | 100%
'/home/alice/site/vieux.html' deleted
code 0
a.css
index.html
== 4. deuxième passage
Local 'site' => Remote '/home/alice/site'
Nothing to synchronize.
== 5. mauvaise empreinte
Authenticating...
Host key does not match configured key fingerprint "ssh-ed25519 255 AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"!
Host key fingerprint is ssh-ed25519 255 +MOcgooTm6Pb2+B2Tslb0EwvoB1EZPBdrfXyQpJxF4o.
Authentication failed.
code 1
```
**Questions**
1. Pourquoi l'étape 1 échoue-t-elle alors que la clé est bonne ?
2. Que serait devenu `vieux.html` sans l'étape 2 ?
3. Que prouve l'étape 4 ?
4. Le code vaut 1 à l'étape 5. Que doit faire la tâche planifiée ?

*Réponses :* 1. Le serveur n'a pas été identifié : WinSCP s'arrête **avant** d'envoyer quoi que ce soit de secret. 2. Effacé sans avertissement : `-delete` et `confirm off`. L'aperçu l'annonce (« Orphan remote file »). 3. Les deux côtés sont identiques, contenu compris (`checksum`). 4. Alerter, et ne surtout pas remplacer l'empreinte toute seule.

## Fiches liées
- [[Guide_PuTTY]]
- [[Guide_OpenSSH]]
- [[SSH_securise]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]

## Sources
- [S1] *WinSCP - Supported protocols*, Projet WinSCP, version 6.7, 2026-12-27 — https://winscp.net/eng/docs/protocols
- [S2] *WinSCP - Scripting and Task Automation*, Projet WinSCP, version 6.7, 2026-12-27 — https://winscp.net/eng/docs/scripting
- [S3] *WinSCP - Command-line Parameters*, Projet WinSCP, version 6.7, 2026-12-27 — https://winscp.net/eng/docs/commandline
- [S4] *WinSCP - SSH host key fingerprint*, Projet WinSCP, version 6.7, 2026-12-27 — https://winscp.net/eng/docs/faq_hostkey
- [S5] *WinSCP - Security of Credentials*, Projet WinSCP, version 6.7, 2026-12-27 — https://winscp.net/eng/docs/security_credentials
- [S6] *WinSCP - synchronize*, Projet WinSCP, version 6.7, 2026-12-27 — https://winscp.net/eng/docs/scriptcommand_synchronize
- [S7] *WinSCP - Master password*, Projet WinSCP, version 6.7, 2026-12-27 — https://winscp.net/eng/docs/master_password
- [S8] *WinSCP - Version history*, Projet WinSCP, version 6.7.2, 2026-12-27 — https://winscp.net/eng/docs/history
