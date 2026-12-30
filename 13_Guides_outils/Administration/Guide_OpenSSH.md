---
id: SAV-13-012
titre: "OpenSSH - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-30
sources:
  - titre: "ssh(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/ssh.1
  - titre: "ssh_config(5)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/ssh_config.5
  - titre: "sshd_config(5)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/sshd_config.5
  - titre: "ssh-keygen(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/ssh-keygen.1
  - titre: "scp(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/scp.1
  - titre: "OpenSSH Release Notes"
    organisme: OpenSSH
    version: "10.6"
    date: 2026-10-06
    url: https://www.openssh.com/releasenotes.html
  - titre: "Recommandations pour un usage sécurisé d'(Open)SSH (DAT-NT-007)"
    organisme: ANSSI
    version: "1.3"
    date: 2015-08-17
    url: https://messervices.cyber.gouv.fr/documents-guides/NT_OpenSSH.pdf
  - titre: "sshd(8)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-27
    url: https://man.openbsd.org/sshd.8
  - titre: "ssh-add(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-27
    url: https://man.openbsd.org/ssh-add.1
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OpenSSH : guide et aide-mémoire

## L'essentiel en 3 lignes
- SSH ouvre une session chiffrée à distance, copie des fichiers et transporte d'autres protocoles dans des **tunnels**.
- Le fichier `~/.ssh/config` évite de retenir des commandes : `ssh interne` suffit, bastion compris.
- Pour un parc, les **certificats SSH** remplacent les clés copiées sur chaque serveur : ils expirent seuls.

## Fonctionnement
### Les programmes
| Programme | Rôle |
|---|---|
| `ssh` | Client |
| `sshd` | Serveur |
| `ssh-keygen` | Clés et certificats |
| `ssh-agent`, `ssh-add` | Garder la clé déverrouillée en mémoire |
| `scp`, `sftp` | Copier des fichiers |
| `ssh-copy-id` | Installer sa clé publique sur un serveur |

Version actuelle : **10.6**, du 06/10/2026 [S6]. Essais faits en 10.0. Windows 10 et 11 et Windows Server récents fournissent un client OpenSSH.

### Ce qui se passe à la connexion
```text
1. Négociation     algorithmes communs
2. Échange de clés clé de session ; le serveur prouve son identité avec sa clé d'hôte
3. Vérification    l'empreinte est-elle dans known_hosts ?      ← ne pas répondre « yes » sans vérifier
4. Authentification clé, certificat ou mot de passe
5. Session         commande, terminal ou tunnel
```

### Créer sa clé
```bash
ssh-keygen -t ecdsa -b 384 -C "alice@poste1"      # phrase de passe demandée : la mettre
ssh-copy-id -i ~/.ssh/id_ecdsa.pub alice@serveur
```
Le choix de l'algorithme est discuté dans [[SSH_securise]] et [[Tailles_de_cles_et_algorithmes]] : Ed25519 est le plus répandu, mais sa courbe est de 256 bits. **Post-quantique :** la 10.0 négocie déjà `mlkem768x25519-sha256` pour l'échange de clés (vu dans l'exercice) ; les clés de signature `mldsa44-ed25519` sont apparues à titre expérimental, puis officiellement, dans les versions de 2026 [S6].

| Fichier | Contenu | Droits |
|---|---|---|
| `~/.ssh/` | Dossier | `700` |
| `~/.ssh/id_ecdsa` | Clé **privée** : ne quitte jamais le poste | `600` |
| `~/.ssh/id_ecdsa.pub` | Clé publique | sans importance |
| `~/.ssh/authorized_keys` | Clés admises, côté serveur | `600` |
| `~/.ssh/known_hosts` | Serveurs déjà vus | `600` |

### Que partager, et avec qui ?
> 🔒 **La règle** : on donne le fichier qui finit par **`.pub`**. L'autre, **sans extension**, est la clé privée : il ne quitte jamais le poste, même pour un administrateur, un prestataire ou le support.

Les deux fichiers sont créés ensemble et portent presque le même nom : c'est l'origine de l'erreur.

| | `id_ecdsa` | `id_ecdsa.pub` |
|---|---|---|
| Nature | Clé **privée** | Clé **publique** |
| Commence par | `-----BEGIN OPENSSH PRIVATE KEY-----` | `ecdsa-sha2-nistp384 AAAA…` |
| Longueur | Plusieurs lignes | **Une seule** ligne, avec le commentaire à la fin |
| Celui qui la possède | Se connecte **à votre place** | Peut seulement vous **autoriser** |
| À envoyer | **Jamais** | Oui, à l'administrateur du serveur |

| Situation | Bonne pratique | Erreur courante |
|---|---|---|
| Un administrateur doit m'ouvrir un accès | Je crée ma paire et je lui envoie le `.pub` | Il crée la paire et m'envoie la clé privée |
| Un prestataire doit se connecter | Il envoie **son** `.pub` ; on l'ajoute avec une date de fin (`expiry-time`) | On lui transmet la clé de l'équipe |
| Plusieurs administrateurs, un même serveur | Une ligne par personne dans `authorized_keys` | Une clé commune : impossible de savoir qui s'est connecté, ni d'en retirer un seul |
| J'ai deux ordinateurs | Une paire **par poste** | Copier la clé privée sur une clé USB |
| Rebondir par un serveur | `ssh -J bastion interne` : la clé reste sur le poste | Déposer sa clé privée sur le bastion |
| Un script doit se connecter | Une clé **réservée**, limitée par `restrict` et `command="…"` | La clé personnelle d'un administrateur |

**Contrôler avant d'envoyer** : le nom ne prouve rien, un fichier privé peut avoir été renommé.
```bash
for f in "$@"; do
  if grep -q "PRIVATE KEY\|^Private-Lines" "$f"; then echo "$f : STOP, clé privée"
  elif ssh-keygen -lf "$f" >/dev/null 2>&1; then echo "$f : clé publique, partageable"
  else echo "$f : STOP, contenu inconnu"; fi
done
```
*Exécuté le 2026-12-30 avec OpenSSH 10.2 : une clé privée renommée en `.pub` est bien refusée.*

**La clé privée est déjà partie** (courriel, ticket, dépôt Git, clé USB perdue) :
1. **Retirer** sa ligne de tous les `authorized_keys`, et des services comme Git. Si elle a un certificat, la révoquer par une KRL.
2. Créer une **nouvelle** paire et distribuer le nouveau `.pub`.
3. Chercher dans les journaux les connexions faites avec cette clé : l'empreinte figure sur la ligne `Accepted publickey`.

Changer la phrase de passe ne répare rien : la copie envoyée garde l'ancienne. La même règle pour les certificats : [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

## Aide-mémoire
### Connexion
| Commande | Usage |
|---|---|
| `ssh alice@10.10.0.2` | Session |
| `ssh -p 2222 …` | Autre port |
| `ssh -i ~/.ssh/id_lab …` | Clé précise |
| `ssh serveur 'df -h; uptime'` | Commande unique |
| `ssh -J bastion interne` | Passer par un bastion [S1] |
| `ssh -v`, `-vvv` | Comprendre un échec |
| `ssh -G interne` | Afficher la configuration réellement appliquée |
| `~.` | Couper une session bloquée (après un retour à la ligne) |

### Copier
| Commande | Usage |
|---|---|
| `scp fichier interne:/tmp/` | Envoyer |
| `scp -r interne:/var/log/appli .` | Recevoir un dossier |
| `rsync -av --progress dossier/ interne:/srv/` | Ne copier que les différences |
| `sftp interne` | Mode interactif |

`scp` utilise désormais le protocole SFTP ; `-O` rétablit l'ancien pour un vieux serveur [S5].

### Tunnels
| Besoin | Commande | Lecture |
|---|---|---|
| Atteindre un service **du côté du serveur** | `ssh -N -L 9000:127.0.0.1:8080 interne` | Mon port 9000 mène au 8080 du serveur |
| Offrir un service local **au serveur** | `ssh -N -R 9000:127.0.0.1:3000 interne` | Le port 9000 du serveur mène à mon 3000 |
| Proxy à la demande | `ssh -N -D 1080 bastion` | Proxy SOCKS local |

`-N` : pas de commande ; `-f` : en arrière-plan. **Un tunnel contourne le pare-feu** : le serveur doit l'autoriser au cas par cas.

### Un fichier `~/.ssh/config` utile
```sshconfig
Host bastion
    HostName 10.10.0.2
Host interne
    HostName 10.20.0.2
    ProxyJump bastion
Host *
    User alice
    IdentityFile ~/.ssh/id_lab
    IdentitiesOnly yes
    ServerAliveInterval 30
```
La **première** valeur trouvée gagne [S2] : mettre les cas particuliers en haut et `Host *` en bas. `IdentitiesOnly` évite de présenter toutes ses clés et d'être rejeté après trop d'essais.

`ProxyJump` vaut mieux que l'option `-A` (transfert de l'agent) : avec `-A`, l'administrateur du bastion peut se servir de votre clé pendant la session.

### Clés et empreintes
| Commande | Usage |
|---|---|
| `ssh-keygen -lf cle.pub` | Empreinte d'une clé |
| `ssh-keygen -p -f ~/.ssh/id_ecdsa` | Changer la phrase de passe |
| `ssh-keygen -R serveur` | Oublier un serveur réinstallé |
| `ssh-keygen -y -f cle` | Retrouver la clé publique |
| `ssh-keygen -L -f cle-cert.pub` | Lire un certificat |
| `ssh-add -t 1h ~/.ssh/id_ecdsa` | Garder la clé une heure |

### Côté serveur
| Réglage de `sshd_config` | Valeur conseillée |
|---|---|
| `PermitRootLogin` | `no` |
| `PasswordAuthentication` | `no` une fois les clés en place |
| `AllowGroups ssh-users` | Liste fermée |
| `AllowTcpForwarding` | `no`, sauf bastion |
| `X11Forwarding` | `no` |
| `LogLevel` | `VERBOSE` : empreinte de la clé utilisée |

**Modifier sans se bloquer dehors :** ① garder une session ouverte ; ② `sshd -t` ; ③ `systemctl reload ssh` ; ④ ouvrir une **seconde** session ; ⑤ seulement alors, fermer la première. `sshd -T` affiche la configuration effective.

**Restreindre une clé d'automate** dans `authorized_keys` :
```text
restrict,command="/usr/local/bin/sauvegarde",from="10.10.0.5" ecdsa-sha2-nistp384 AAAA…
```

## Certificats SSH
1. Une autorité signe la clé publique de l'utilisateur, pour une durée courte :
```bash
ssh-keygen -s ca -I "alice@poste1" -n alice -V +8h ~/.ssh/id_lab.pub
```
2. Chaque serveur ne connaît que l'autorité : `TrustedUserCAKeys /etc/ssh/ca.pub` [S3].
3. À l'expiration, l'accès s'arrête **sans rien retirer** nulle part.

Le nom donné par `-I` figure dans le journal du serveur : on sait qui, et depuis quelle clé. La clé de l'autorité est aussi sensible qu'une clé de PKI : hors ligne ou dans un coffre.

### Diagnostiquer
| Message | Cause habituelle | Vérifier |
|---|---|---|
| `Permission denied (publickey)` | Clé non installée, mauvais compte, droits trop larges | `ssh -v`, journal du serveur, `ls -ld ~ ~/.ssh` |
| `Too many authentication failures` | Trop de clés présentées | `IdentitiesOnly yes` |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | Serveur réinstallé **ou interception** | Demander l'empreinte par un autre canal, **avant** `ssh-keygen -R` |
| `Connection refused` | `sshd` arrêté ou autre port | `ss -ltnp` |
| Délai dépassé | Filtrage | [[Guide_commandes_reseau]] |
| `no matching key exchange method` | Vieux serveur | Le mettre à jour ; exception limitée à cet hôte |
| Session coupée après inactivité | Pare-feu | `ServerAliveInterval 30` |

### `Match` : des règles selon la personne ou l'origine
```sshconfig
Match Group depot
    ChrootDirectory /srv/depot/%u
    ForceCommand internal-sftp
Match Address 10.99.0.0/24 User sauvegarde
    AllowTcpForwarding no
```
| Point | Règle [S3] |
|---|---|
| Critères | `User`, `Group`, `Host`, `Address`, `LocalAddress`, `LocalPort`, `Invalid-User`, `Version` |
| Portée | Jusqu'au prochain `Match` ou à la **fin du fichier** : les mettre en dernier |
| Priorité | Le premier `Match` qui correspond gagne |
| Vérifier | `sshd -T -C user=client1,host=x,addr=10.10.0.1` affiche le réglage **réel** |

Une ligne ajoutée tout en bas du fichier, « pour faire vite », tombe souvent dans le dernier `Match` et ne s'applique pas aux autres : `sshd -T` le révèle.

### Déposer des fichiers sans donner de terminal
| Réglage | Rôle |
|---|---|
| `ForceCommand internal-sftp` | Pas de terminal, quoi que demande le client |
| `ChrootDirectory /srv/depot/%u` | Enfermé dans son dossier |
| `AllowTcpForwarding no`, `X11Forwarding no` | Pas de rebond |
| `internal-sftp -l INFO` | Journal des fichiers déposés et lus |

**Piège :** chaque dossier du chemin d'enfermement doit appartenir à `root` et ne pas être modifiable par d'autres [S3]. L'utilisateur ne peut donc pas écrire à la racine : lui créer un sous-dossier, par exemple `entrant/`.

### Certificats : aller plus loin
| Usage | Mise en œuvre |
|---|---|
| **Certificat de serveur** | `ssh-keygen -s ca_serveurs -h -n srv.labo.test …` + `HostCertificate` ; côté client, une ligne `@cert-authority *.labo.test` : **plus jamais** de question « yes/no » |
| Rôles plutôt que noms | `-n admin-web` dans le certificat, et `AuthorizedPrincipalsFile` sur le serveur |
| Origine imposée | `-O source-address=10.10.0.0/24` |
| Droits minimaux | `-O clear`, puis `-O permit-pty` au besoin |
| Numéro de série | `-z 1042` : indispensable pour révoquer |
| Révocation | Liste KRL : `ssh-keygen -k -u -f revoques -s ca.pub liste.txt`, puis `RevokedKeys` |

**Deux autorités séparées**, l'une pour les serveurs, l'autre pour les personnes : une fuite de la première ne donne aucun accès.

Le fichier de révocation est relu à chaque connexion, sans redémarrage. S'il devient **illisible, toutes les clés sont refusées** [S3] : garder un autre moyen d'accès, comme la console.

### Clés matérielles (FIDO2)
```bash
ssh-keygen -t ecdsa-sk -O verify-required -C "alice@cle1"
```
| Option | Effet [S4] |
|---|---|
| `-t ecdsa-sk`, `ed25519-sk` | La clé privée reste dans l'objet ; le fichier local seul ne sert à rien |
| `-O resident` | Stockée dans l'objet : récupérable sur un autre poste avec `ssh-keygen -K` |
| `-O verify-required` | Code PIN ou empreinte à **chaque** signature |
| `PubkeyAuthOptions verify-required` | Le serveur l'**exige** |

Prévoir deux clés par personne : une perte ne doit pas couper l'accès.

### Demander deux preuves
```sshconfig
AuthenticationMethods publickey,keyboard-interactive
```
La virgule signifie **et**, l'espace signifie **ou** [S3]. La clé est présentée d'abord ; le code à usage unique vient ensuite, par PAM. Ne pas l'imposer aux comptes automatiques : un `Match` à part, avec une clé restreinte.

### Limiter les tunnels au lieu de tout couper
| Réglage | Effet |
|---|---|
| `AllowTcpForwarding local` | `-L` permis, `-R` interdit |
| `PermitOpen 127.0.0.1:8080` | `-L` vers cette seule destination |
| `PermitListen 9000` | `-R` sur ce seul port |
| `DisableForwarding yes` | Tout couper, y compris l'agent et X11 |
| `GatewayPorts no` | Un `-R` n'écoute que sur la machine elle-même |

Dans `authorized_keys`, par clé [S8] : `restrict,port-forwarding,permitopen="127.0.0.1:8080"`, et `expiry-time="20270131"` pour un accès temporaire.

### Résister aux essais répétés
| Réglage | Défaut [S3] | Rôle |
|---|---|---|
| `PerSourcePenalties` | **Actif** | Refuse un temps une adresse qui échoue ; les peines s'additionnent |
| … `authfail` | 5 s | Par échec d'authentification |
| … `min` / `max` | 15 s / 10 min | Seuil de déclenchement / plafond |
| `PerSourcePenaltyExemptList` | — | Adresses jamais punies : supervision, bastion |
| `MaxStartups` | `10:30:100` | Connexions non authentifiées simultanées |
| `LoginGraceTime` | 120 s | Délai pour s'authentifier ; 30 s suffisent |
| `MaxAuthTries` | 6 | Essais par connexion |

Conséquence peu connue : derrière un **bastion ou un NAT**, un seul utilisateur maladroit peut faire refuser tout le monde. Symptôme : connexion fermée sans message ; au journal, `drop connection … penalty: failed authentication`. Utiliser la liste d'exemption.

### Sessions inactives
| Réglage serveur | Effet |
|---|---|
| `ClientAliveInterval 60` + `ClientAliveCountMax 3` | Ferme si le **client ne répond plus**, pas s'il est inactif |
| `ChannelTimeout session=30m` | Ferme un terminal réellement **inactif** |
| `UnusedConnectionTimeout 5m` | Ferme une connexion sans aucun canal ouvert |

Confusion fréquente : `ClientAliveInterval` n'est pas une déconnexion pour inactivité, tant que le poste répond.

### Confort et vitesse côté client
```sshconfig
Host *.labo.test
    ControlMaster auto
    ControlPath ~/.ssh/s-%C
    ControlPersist 10m
```
Les connexions suivantes réutilisent la première : ouverture immédiate, utile pour Ansible ou `rsync` en série. **Contrepartie :** pendant 10 minutes, quiconque agit sous votre compte local peut entrer sans nouvelle preuve. À éviter vers des serveurs sensibles.

| Option | Usage |
|---|---|
| `Match host *.labo.test exec "test -d /chemin"` | Réglage conditionnel |
| `ExitOnForwardFailure yes` | Échouer si le tunnel ne s'ouvre pas : indispensable dans un script |
| `HashKnownHosts yes` | Masquer les noms : un voleur ne lit pas la liste des serveurs |
| `UpdateHostKeys yes` | Accepter les nouvelles clés d'un serveur **déjà** reconnu |
| `ssh-add -c` | Demander confirmation à chaque usage de la clé |
| `ssh-add -h serveur cle` | Clé utilisable vers ce serveur seulement, même par un agent transféré [S9] |

**Touches d'échappement**, après un retour à la ligne : `~.` couper, `~#` lister les tunnels, `~?` l'aide [S1]. `~C`, qui ajoute un tunnel en cours de session, est **désactivé par défaut** ; `EnableEscapeCommandline yes` le rétablit [S2].

### Durcir la cryptographie
```bash
ssh -Q kex                                       # ce que le programme connaît
sshd -T | grep -E '^(kexalgorithms|ciphers|macs|hostkeyalgorithms|requiredrsasize)'     # ce qu'il propose
nmap -p 22 --script ssh2-enum-algos 10.10.0.2     # ce que voit un tiers
```
| Réglage | Conseil |
|---|---|
| `RequiredRSASize 3072` | Le défaut accepte 1 024 bits [S3] ; voir [[Tailles_de_cles_et_algorithmes]] |
| `KexAlgorithms` | Garder un échange **hybride post-quantique** en tête (`mlkem768x25519-sha256`) |
| `-` devant une liste | Retirer des algorithmes sans figer le reste : `KexAlgorithms -diffie-hellman-*` |
| `WarnWeakCrypto` | Signale un échange sans protection post-quantique ; versions récentes, **absent de la 10.0** |

Figer une liste complète a un coût : elle vieillit, et prive des algorithmes ajoutés par les mises à jour. Préférer le **retrait** ciblé.

### Signer un fichier avec sa clé SSH
| Étape | Commande |
|---|---|
| Signer | `ssh-keygen -Y sign -f ~/.ssh/id_ecdsa -n file script.sh` |
| Vérifier | `ssh-keygen -Y verify -f signataires -I alice@labo.test -n file -s script.sh.sig < script.sh` |

Le fichier `signataires` contient une ligne par personne : identité, usage, clé publique. Git utilise le même mécanisme (`gpg.format ssh`) : voir [[Guide_Git]].

### Inventorier les accès d'un parc
```bash
for f in /root/.ssh/authorized_keys /home/*/.ssh/authorized_keys; do [ -f "$f" ] && ssh-keygen -lf "$f" | sed "s|^|$f |"; done
grep -h "Accepted publickey" /var/log/auth.log* | grep -o 'SHA256:[^ ]*' | sort | uniq -c        # clés réellement utilisées
```
Rapprocher les deux listes : une clé autorisée mais **jamais utilisée** depuis six mois est à retirer.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Clé privée sans phrase de passe | Un vol de poste ouvre tous les serveurs | Phrase de passe, clé matérielle |
| Clés oubliées dans `authorized_keys` | Accès d'anciens employés | Inventaire, certificats à durée courte |
| Empreinte acceptée sans contrôle | Interception | Empreintes publiées, certificats d'hôte |
| Agent transféré (`-A`) | Rebond avec votre identité | `ProxyJump` |
| Tunnel inversé non déclaré | Porte ouverte vers l'intérieur | `AllowTcpForwarding no` |
| Mots de passe admis | Essais automatisés permanents | Clés seulement |

**À surveiller :** `Accepted` depuis une adresse inhabituelle, à une heure inhabituelle ; ajout d'une ligne dans un `authorized_keys`.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentification par clé, compte nominatif, pas de `root` direct | Essentiel | Recommandation | [S7] |
| Empreinte du serveur vérifiée à la première connexion | Essentiel | Recommandation | [S7] |
| Redirections désactivées sauf besoin justifié | Renforcé | Recommandation | [S7] |
| Accès aux serveurs internes par un bastion et `ProxyJump` | Renforcé | Avis | [S2] |
| Certificats de durée courte pour un parc | Élevé | Avis | [S4] |
| OpenSSH tenu à jour | Essentiel | Avis | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y openssh-server openssh-client iproute2 curl python3
mkdir -p ~/lab && cd ~/lab
```

Trois machines : le client n'a **aucune route** vers le serveur interne.

**`ssh.sh`**
```bash
# client (cli) -> bastion (bas) -> serveur interne (srv), sans route directe cli -> srv
for n in cli bas srv; do ip netns add $n; ip -n $n link set lo up; done
ip link add c0 netns cli type veth peer name b0 netns bas; ip link add b1 netns bas type veth peer name s0 netns srv
ip -n cli addr add 10.10.0.1/24 dev c0; ip -n bas addr add 10.10.0.2/24 dev b0; ip -n bas addr add 10.20.0.1/24 dev b1; ip -n srv addr add 10.20.0.2/24 dev s0
for x in "cli c0" "bas b0" "bas b1" "srv s0"; do set -- $x; ip -n $1 link set $2 up; done
useradd -m -s /bin/bash alice 2>/dev/null; passwd -d alice >/dev/null; mkdir -p /run/sshd ~/.ssh; chmod 700 ~/.ssh
# une autorité signe les clés des utilisateurs : plus aucun authorized_keys à distribuer
ssh-keygen -q -t ecdsa -b 384 -N '' -f ca
ssh-keygen -q -t ecdsa -b 384 -N '' -f ~/.ssh/id_lab
ssh-keygen -q -s ca -I "alice@poste1" -n alice -V +1h ~/.ssh/id_lab.pub
cat > sshd_lab <<'F'
HostKey /etc/ssh/ssh_host_ecdsa_key
TrustedUserCAKeys /root/lab/ca.pub
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
AllowUsers alice
X11Forwarding no
LogLevel VERBOSE
F
sshd -t -f sshd_lab && echo "configuration valide"
for n in bas srv; do ip netns exec $n /usr/sbin/sshd -f /root/lab/sshd_lab -E /root/lab/$n.log; done
ip netns exec srv python3 -m http.server 8080 --bind 127.0.0.1 >/dev/null 2>&1 &
cat > ~/.ssh/config <<'F'
Host bastion
    HostName 10.10.0.2
Host interne
    HostName 10.20.0.2
    ProxyJump bastion
Host *
    User alice
    IdentityFile ~/.ssh/id_lab
    IdentitiesOnly yes
    StrictHostKeyChecking accept-new
    ServerAliveInterval 30
F
sleep 1; C="ip netns exec cli"
echo "== direct :";    $C ssh -o ConnectTimeout=2 -o ProxyJump=none interne true 2>&1 | tail -1
echo "== par le bastion :"; $C ssh interne 'echo "$USER sur $(ip -4 -o addr show s0 2>/dev/null | grep -o "10[0-9.]*" | head -1)"' 2>/dev/null
echo "== tunnel vers un service local du serveur :"; $C ssh -f -N -L 9000:127.0.0.1:8080 interne 2>/dev/null; $C curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:9000/
echo "== certificat :"; ssh-keygen -L -f ~/.ssh/id_lab-cert.pub | grep -E "Key ID|Valid|alice$" 
echo "== root refusé :"; $C ssh -l root bastion true 2>&1 | tail -1
echo "== journal du serveur :"; grep -h "Accepted" srv.log | head -1 | sed 's/ECDSA-CERT.*ID/… ID/'
echo "== négociation :"; $C ssh -v bastion true 2>&1 | grep -E "kex: (algorithm|host key algorithm)|server->client"
```
```bash
bash ssh.sh
```
**Résultat obtenu lors de l'essai** (empreintes et heures varient)
```text
configuration valide
== direct :
ssh: connect to host 10.20.0.2 port 22: Network is unreachable
== par le bastion :
alice sur 10.20.0.2
== tunnel vers un service local du serveur :
200
== certificat :
        Key ID: "alice@poste1"
        Valid: from 2026-12-26T15:02:00 to 2026-12-26T16:03:56
                alice
== root refusé :
root@10.10.0.2: Permission denied (publickey).
== journal du serveur :
Accepted certificate ID "alice@poste1" (serial 0) signed by ECDSA CA SHA256:fKiS7dGOjcS74vMLTwnCKq515TseySJfGmsYtZn14vk via /root/lab/ca.pub
== négociation :
debug1: kex: algorithm: mlkem768x25519-sha256
debug1: kex: host key algorithm: ecdsa-sha2-nistp256
debug1: kex: server->client cipher: chacha20-poly1305@openssh.com MAC: <implicit> compression: none
```
**Questions**
1. Où est installée la clé publique d'Alice sur les serveurs ?
2. Que devient l'accès d'Alice dans une heure ?
3. Le service du port 8080 est-il exposé sur le réseau ?

*Réponses :* 1. Nulle part : les serveurs font confiance à l'autorité `ca.pub`. 2. Il cesse, le certificat ayant expiré. 3. Non, il n'écoute que sur `127.0.0.1` ; seul le tunnel l'atteint.

### Exercice 2 : un petit parc géré par certificats
Deux autorités, des rôles, un dépôt de fichiers enfermé, un tunnel limité, une révocation et une signature de fichier : tout ce qui remplace la copie de clés à la main.

**`parc.sh`**
```bash
# client (cli) et serveur (srv) ; deux autorités : une pour les serveurs, une pour les personnes
for n in cli srv; do ip netns add $n; ip -n $n link set lo up; done; ip link add c0 netns cli type veth peer name s0 netns srv
ip -n cli addr add 10.10.0.1/24 dev c0; ip -n srv addr add 10.10.0.2/24 dev s0; ip -n cli link set c0 up; ip -n srv link set s0 up
groupadd depot; useradd -m -s /bin/bash alice; useradd -m -s /bin/bash bob; useradd -M -g depot -s /usr/sbin/nologin client1; for u in alice bob client1; do passwd -d $u >/dev/null 2>&1; done
mkdir -p /run/sshd /srv/depot/client1/entrant ~/.ssh /etc/ssh/roles; chmod 755 /srv/depot /srv/depot/client1; chown client1 /srv/depot/client1/entrant; chmod 700 ~/.ssh
K="ssh-keygen -q -t ecdsa -b 384 -N"; for f in ca_personnes ca_serveurs; do $K '' -f $f; done; for u in alice bob client1; do $K '' -f ~/.ssh/$u; done
ssh-keygen -q -s ca_serveurs -h -I srv.labo.test -n srv.labo.test -V +52w /etc/ssh/ssh_host_ecdsa_key.pub                  # certificat du SERVEUR
ssh-keygen -q -s ca_personnes -I alice@poste1 -z 1 -n admin-web -V +8h -O source-address=10.10.0.0/24 ~/.ssh/alice.pub     # rôle, durée, origine
ssh-keygen -q -s ca_personnes -I bob@poste2 -z 2 -n admin-web -V +8h ~/.ssh/bob.pub
ssh-keygen -q -s ca_personnes -I client1 -z 3 -n depot -V +8h -O clear ~/.ssh/client1.pub
echo admin-web > /etc/ssh/roles/alice; echo admin-web > /etc/ssh/roles/bob; echo depot > /etc/ssh/roles/client1
ssh-keygen -q -k -f /etc/ssh/revoques                                                                                      # liste de révocation vide
cp ca_personnes.pub /etc/ssh/; cat > /etc/ssh/sshd_parc <<'F'
HostKey /etc/ssh/ssh_host_ecdsa_key
HostCertificate /etc/ssh/ssh_host_ecdsa_key-cert.pub
TrustedUserCAKeys /etc/ssh/ca_personnes.pub
AuthorizedPrincipalsFile /etc/ssh/roles/%u
RevokedKeys /etc/ssh/revoques
AuthenticationMethods publickey
PermitRootLogin no
AllowTcpForwarding local
PermitOpen 127.0.0.1:8080
PerSourcePenalties authfail:10s min:15s
LogLevel VERBOSE
Subsystem sftp internal-sftp
Match Group depot
    ChrootDirectory /srv/depot/%u
    ForceCommand internal-sftp -l INFO
    AllowTcpForwarding no
F
sshd -t -f /etc/ssh/sshd_parc && echo "configuration valide"
ip netns exec srv /usr/sbin/sshd -f /etc/ssh/sshd_parc -E /root/srv.log
for p in 8080 9090; do ip netns exec srv python3 -m http.server $p --bind 127.0.0.1 >/dev/null 2>&1 & done
echo "@cert-authority *.labo.test $(cat ca_serveurs.pub)" > ~/.ssh/known_hosts
printf 'Host srv\n  HostName 10.10.0.2\n  HostKeyAlias srv.labo.test\nHost *\n  IdentitiesOnly yes\n  StrictHostKeyChecking yes\n  LogLevel ERROR\n' > ~/.ssh/config
sleep 1; C="ip netns exec cli"; s() { u=$1; shift; $C ssh -i ~/.ssh/$u -l $u "$@" 2>&1 | tail -1; }
echo "== serveur reconnu par son certificat, sans question"; s alice srv 'echo "bonjour $USER"'
echo "== réglages réels, selon la personne"; for u in alice client1; do echo "$u : $(sshd -T -f /etc/ssh/sshd_parc -C user=$u,host=x,addr=10.10.0.1 | grep -E '^(chrootdirectory|allowtcpforwarding) ' | paste -sd' ')"; done
echo "== tunnels : 8080 permis, 9090 interdit"; for p in 8080 9090; do $C ssh -i ~/.ssh/alice -l alice -f -N -L 1$p:127.0.0.1:$p srv; echo "$p : $($C curl -s -m 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:1$p/)"; done
echo "== dépôt de fichiers enfermé"; echo essai > f.txt; printf 'put f.txt entrant/\npwd\nls -l entrant\nput f.txt /\n' | $C sftp -q -b - -i ~/.ssh/client1 client1@srv 2>&1 | grep -v '^sftp' | sed 's/  */ /g'; echo "terminal : $(s client1 srv id)"
echo "== vol de la clé de bob : révocation immédiate"; echo "avant : $(s bob srv 'echo entre')"; printf 'serial: 2\n' > r.txt; ssh-keygen -q -k -u -f /etc/ssh/revoques -s ca_personnes.pub r.txt; echo "après : $(s bob srv 'echo entre')"; ssh-keygen -Q -l -f /etc/ssh/revoques | grep serial
echo "== signer un fichier"; echo "alice@labo.test namespaces=\"file\" $(cat ~/.ssh/alice.pub)" > signataires; ssh-keygen -q -Y sign -f ~/.ssh/alice -n file f.txt 2>/dev/null
v() { ssh-keygen -Y verify -f signataires -I alice@labo.test -n file -s f.txt.sig < f.txt 2>&1 | tail -1 | cut -c1-70; }; v; echo ajout >> f.txt; v
echo "== essais répétés"; for i in 1 2 3; do r=$(s bob srv true); echo "${r:-connexion fermée sans un mot}"; sleep 1; done
echo "== journal"; grep -hE 'Accepted publickey for alice|revoked|penalt|not allowed|refused|administratively' /root/srv.log | sed 's/ECDSA-CERT SHA256:[^ ]*/…/; s/SHA256:[^ ]*/…/g; s/port [0-9]*/port …/' | awk '!v[$0]++' | cut -c1-170 | head -8
```
```bash
bash parc.sh      # en root, dans ~/lab, avec curl et iproute2
```
**Résultat obtenu lors de l'essai** (adresses de port et empreintes varient)
```text
configuration valide
== serveur reconnu par son certificat, sans question
bonjour alice
== réglages réels, selon la personne
alice : allowtcpforwarding local chrootdirectory none
client1 : allowtcpforwarding no chrootdirectory /srv/depot/%u
== tunnels : 8080 permis, 9090 interdit
8080 : 200
9090 : 000
== dépôt de fichiers enfermé
Remote working directory: /
-rw-r--r-- ? 1002 1000 6 Dec 27 06:30 entrant/f.txt
dest open "/f.txt": Permission denied
terminal : This service allows sftp connections only.
== vol de la clé de bob : révocation immédiate
avant : entre
après : bob@10.10.0.2: Permission denied (publickey).
serial: 2
== signer un fichier
Good "file" signature for alice@labo.test with ECDSA key SHA256:tRBPNp
Could not verify signature.
== essais répétés
bob@10.10.0.2: Permission denied (publickey).
connexion fermée sans un mot
connexion fermée sans un mot
== journal
Accepted publickey for alice from 10.10.0.1 port … ssh2: … ID alice@poste1 (serial 1) CA ECDSA …
Authentication key … revoked by file /etc/ssh/revoques
srclimit_penalise: ipv4: new 10.10.0.1/32 deferred penalty of 10 seconds for penalty: failed authentication
srclimit_penalise: 10.10.0.1/32: activating ipv4 penalty of 20 seconds for penalty: failed authentication
drop connection #0 from [10.10.0.1]:47668 on [10.10.0.2]:22 penalty: failed authentication
drop connection #0 from [10.10.0.1]:47678 on [10.10.0.2]:22 penalty: failed authentication
```
**Questions**
1. Pourquoi `StrictHostKeyChecking yes` ne pose-t-il aucune question à la première connexion ?
2. Le client du dépôt lit `/` comme dossier courant. Est-ce la racine du serveur ?
3. Combien de fichiers a-t-il fallu modifier pour révoquer la clé de `bob` sur ce serveur ? Fallait-il redémarrer ?
4. Pourquoi les dernières tentatives n'affichent-elles plus « Permission denied » ?

*Réponses :* 1. Le client fait confiance à l'autorité des serveurs, pas à une clé précise. 2. Non : c'est `/srv/depot/client1`, vu de l'intérieur ; l'écriture à cette racine est refusée. 3. Un seul, `revoques`, relu à chaque connexion. 4. L'adresse a accumulé 20 s de pénalité, au-delà du seuil de 15 s : `sshd` ferme avant même l'authentification.

## Fiches liées
- [[SSH_securise]]
- [[Bastion_d_administration]]
- [[Tailles_de_cles_et_algorithmes]]
- [[Guide_commandes_reseau]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Guide_Fail2ban]]
- [[Guide_PuTTY]]
- [[Guide_WinSCP]]
- [[Guide_tmux]]
- [[Guide_Ansible]]
- [[Catalogue_Paquets_et_administration_distante]]

## Sources
- [S1] *ssh(1)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/ssh.1
- [S2] *ssh_config(5)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/ssh_config.5
- [S3] *sshd_config(5)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/sshd_config.5
- [S4] *ssh-keygen(1)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/ssh-keygen.1
- [S5] *scp(1)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/scp.1
- [S6] *OpenSSH Release Notes*, OpenSSH, version 10.6, 2026-10-06 — https://www.openssh.com/releasenotes.html
- [S7] *Recommandations pour un usage sécurisé d'(Open)SSH (DAT-NT-007)*, ANSSI, version 1.3, 2015-08-17 — https://messervices.cyber.gouv.fr/documents-guides/NT_OpenSSH.pdf
- [S8] *sshd(8)*, OpenBSD, version page consultée, 2026-12-27 — https://man.openbsd.org/sshd.8
- [S9] *ssh-add(1)*, OpenBSD, version page consultée, 2026-12-27 — https://man.openbsd.org/ssh-add.1
