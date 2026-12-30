---
id: SAV-11-017
titre: SSH - sécurité du protocole
domaine: 11_Protocoles_IT
sous_domaine: Administration_distante/SSH
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 9142 - Key Exchange (KEX) Method Updates and Recommendations for SSH"
    organisme: IETF
    version: "RFC 9142"
    date: 2022-01
    url: https://www.rfc-editor.org/rfc/rfc9142.txt
  - titre: "OpenSSH - Post-Quantum Cryptography"
    organisme: OpenSSH
    version: "page consultée"
    date: 2026-12-26
    url: https://www.openssh.com/pq.html
  - titre: "Terrapin Attack"
    organisme: Bäumer, Brinkmann, Schwenk (Ruhr-Universität Bochum)
    version: "page consultée"
    date: 2026-12-26
    url: https://terrapin-attack.com/
  - titre: "RFC 4253 - SSH Transport Layer Protocol"
    organisme: IETF
    version: "RFC 4253"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4253.txt
  - titre: "Display Filter Reference - SSH Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/s/ssh.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SSH : sécurité du protocole

## L'essentiel en 3 lignes
- SSH est solide **si** on retire ce qui est ancien : SHA-1, CBC, mots de passe.
- Trois sujets actuels : l'échange de clés **post-quantique**, l'attaque **Terrapin**, et la gestion des **clés oubliées**.
- Cette fiche traite du protocole ; les réglages généraux d'un serveur sont dans [[SSH_securise]].

## Fonctionnement
### Quels algorithmes ?
| Rôle | À employer | Tolérer | Retirer |
|---|---|---|---|
| Échange de clés | `mlkem768x25519-sha256`, `sntrup761x25519-sha512` | `curve25519-sha256`, `diffie-hellman-group16-sha512` | Tout ce qui finit en **`-sha1`** |
| Clé d'hôte, clé d'utilisateur | `ssh-ed25519`, ECDSA | `rsa-sha2-512`, RSA 3072 bits ou plus | `ssh-rsa` (SHA-1), `ssh-dss` |
| Chiffrement | `aes256-gcm`, `aes128-gcm` | `aes256-ctr` ; `chacha20-poly1305` si *strict kex* | `*-cbc`, `3des`, `arcfour` |
| Intégrité (sans GCM) | `hmac-sha2-512-etm`, `hmac-sha2-256-etm` | `hmac-sha2-256` | `hmac-md5`, `hmac-sha1` |

| Ce que dit la RFC 9142 [S1] | |
|---|---|
| `diffie-hellman-group1-sha1`, `diffie-hellman-group-exchange-sha1` | *SHOULD NOT* : à ne plus employer |
| `diffie-hellman-group14-sha256` | *MUST* : le minimum commun |
| `curve25519-sha256`, `diffie-hellman-group16-sha512` | *SHOULD* |
| `rsa1024-sha1` | *MUST NOT* |

Les tailles de clés attendues en France sont dans [[Tailles_de_cles_et_algorithmes]] : le vérifier **avant** de fixer une politique, car les courbes de 256 bits y sont discutées.

### Post-quantique
| Version d'OpenSSH [S2] | Comportement |
|---|---|
| 9.0 (avril 2022) | `sntrup761x25519-sha512` par défaut |
| 9.9 | Ajout de `mlkem768x25519-sha256` |
| 10.0 (avril 2025) | ML-KEM par défaut |
| **10.1** | **Avertit** si la connexion n'est pas post-quantique |

**Pourquoi maintenant ?** Une session enregistrée aujourd'hui pourrait être déchiffrée plus tard [S2]. Seul l'échange de clés presse ; les signatures peuvent attendre.

### Terrapin
| Point [S3] | Détail |
|---|---|
| Quoi | Un intercepteur **supprime** des messages au début de la session, sans être vu |
| Condition | `chacha20-poly1305`, ou un chiffrement CBC avec un MAC `-etm` |
| Effet | Des options de sécurité peuvent être désactivées |
| Correction | *Strict kex*, présent **des deux côtés** |
| À défaut | Retirer ces deux familles d'algorithmes |

L'exercice contrôle la présence du *strict kex* : `kex-strict-c-v00` et `kex-strict-s-v00`.

### Gérer les clés d'utilisateurs
| Question | Bonne pratique |
|---|---|
| Combien de clés sont acceptées, et par qui ? | Inventaire de tous les `authorized_keys` |
| Une clé par personne **et** par poste ? | Oui : on retire celle d'un poste perdu |
| Clé d'automate ? | `command="…"`, `from="10.0.0.5"`, `restrict` |
| Départ d'une personne ? | Retrait le jour même |
| Que demander à un nouvel utilisateur ou à un prestataire ? | Son fichier **`.pub`**, créé par lui. Ne jamais lui envoyer une clé privée |
| Clé commune à une équipe ? | Non : aucune trace nominative, et retrait impossible pour une seule personne |
| Plus de 20 serveurs ? | **Certificats SSH** d'une durée de quelques heures |

```text
# authorized_keys d'un compte de sauvegarde : une seule commande, une seule origine
restrict,from="10.0.0.5",command="/usr/local/bin/envoyer-sauvegarde" ssh-ed25519 AAAA… sauvegarde
```

> 🔒 Une clé privée envoyée par erreur doit être retirée de tous les serveurs et remplacée. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

### Changer sans s'enfermer dehors
1. Garder **une session ouverte**.
2. `sshd -t` contrôle la syntaxe ; `sshd -T` affiche les valeurs **réelles**.
3. Recharger (`systemctl reload ssh`), puis tester depuis **un autre** terminal.
4. Seulement ensuite, fermer la première session.

La **première** valeur lue l'emporte : un fichier de `/etc/ssh/sshd_config.d/` peut annuler votre réglage. D'où l'intérêt de `sshd -T`.

### Détecter
| Signal | Où |
|---|---|
| Connexion réussie hors du bastion | Journal, adresse source |
| `Accepted password` alors que c'est interdit | **Alerte haute** |
| Nouvelle ligne dans `authorized_keys` | Contrôle d'intégrité : [[Guide_Wazuh]] |
| Session très longue, très volumineuse | Pare-feu |
| Client inattendu | `ssh.protocol` [S5] |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Essais de mots de passe | Mot de passe permis | Clés, filtrage |
| Faux serveur | Empreinte acceptée à l'aveugle | Clés d'hôte distribuées |
| Vol d'agent | Transfert d'agent activé | `-J`, `AllowAgentForwarding no` |
| Terrapin | Versions anciennes | *Strict kex*, GCM |
| Clé ajoutée pour revenir | Compte compromis | Contrôle d'intégrité |
| Enregistrer pour déchiffrer plus tard | Échange classique | ML-KEM |
| Même clé d'hôte sur des machines clonées | Modèle de VM mal préparé | Supprimer les clés du modèle |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S6] |
| Aucun algorithme à base de SHA-1 pour l'échange de clés | Essentiel | Norme | [S1] |
| Correctif Terrapin des deux côtés, ou algorithmes concernés retirés | Essentiel | Recommandation | [S3] |
| Échange de clés post-quantique activé | Renforcé | Recommandation | [S2] |
| Mots de passe désactivés | Essentiel | Avis | — |
| Transferts (ports, agent, X11) désactivés sauf besoin | Renforcé | Avis | — |
| Inventaire et renouvellement des clés | Renforcé | Avis | — |
| Certificats SSH de courte durée | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y openssh-server
mkdir -p ~/lab && cd ~/lab
```

**`durci.conf`**
```ini
Port 2222
ListenAddress 127.0.0.1
HostKey /etc/ssh/ssh_host_ed25519_key
PidFile /root/lab/sshd.pid
# Qui entre, et comment
PermitRootLogin prohibit-password
PasswordAuthentication no
KbdInteractiveAuthentication no
AllowUsers root
MaxAuthTries 3
LoginGraceTime 20
# Ce qu'une session permet
AllowTcpForwarding no
AllowAgentForwarding no
X11Forwarding no
PermitTunnel no
ClientAliveInterval 300
ClientAliveCountMax 2
# Algorithmes : post-quantique d'abord, ni SHA-1, ni CBC, ni ChaCha20 (Terrapin)
KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512,curve25519-sha256
Ciphers aes256-gcm@openssh.com,aes128-gcm@openssh.com
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com
```

`AllowUsers root` ne vaut que pour ce conteneur ; sur un vrai serveur, y mettre un groupe d'administrateurs et `PermitRootLogin no`.
```bash
mkdir -p /run/sshd ~/.ssh; ssh-keygen -A >/dev/null; ssh-keygen -q -t ed25519 -N "" -f cle; cat cle.pub > ~/.ssh/authorized_keys
/usr/sbin/sshd -f $PWD/durci.conf
O="-p 2222 -i cle -o UserKnownHostsFile=connus -o StrictHostKeyChecking=accept-new -o BatchMode=yes"
echo "== 1. Réglages réellement appliqués"; /usr/sbin/sshd -T -f durci.conf | grep -E "^(permitrootlogin|passwordauthentication|kbdinteractive|allowtcpforwarding|maxauthtries|x11forwarding|allowagent)"
echo "== 2. Clé acceptée, compte autorisé";        ssh $O root@127.0.0.1 echo connecté 2>/dev/null
echo "== 3. Échange de clés ancien";               ssh $O -o KexAlgorithms=diffie-hellman-group14-sha1 root@127.0.0.1 true 2>&1 | cut -d. -f5-
echo "== 4. Chiffrement visé par Terrapin";        ssh $O -o Ciphers=chacha20-poly1305@openssh.com root@127.0.0.1 true 2>&1 | cut -d. -f5-
echo "== 5. Mot de passe";                         ssh $O -o PreferredAuthentications=password root@127.0.0.1 true
echo "== 6. Le serveur change d'identité"
kill $(cat sshd.pid); sleep .5; rm /etc/ssh/ssh_host_ed25519_key*; ssh-keygen -A >/dev/null; /usr/sbin/sshd -f $PWD/durci.conf
ssh $O root@127.0.0.1 true 2>&1 | grep -E "WARNING|failed"
echo "== 7. Protection stricte contre Terrapin annoncée ?"
ssh -vv $O -o StrictHostKeyChecking=no root@127.0.0.1 true 2>&1 | grep -oE "kex-strict-[cs]-v00@openssh.com" | sort -u
```

Résultat obtenu :
```text
== 1. Réglages réellement appliqués
maxauthtries 3
permitrootlogin without-password
passwordauthentication no
kbdinteractiveauthentication no
x11forwarding no
allowtcpforwarding no
allowagentforwarding no
== 2. Clé acceptée, compte autorisé
connecté
== 3. Échange de clés ancien
 Their offer: mlkem768x25519-sha256,sntrup761x25519-sha512,curve25519-sha256,ext-info-s,kex-strict-s-v00@openssh.com
== 4. Chiffrement visé par Terrapin
 Their offer: aes256-gcm@openssh.com,aes128-gcm@openssh.com
== 5. Mot de passe
root@127.0.0.1: Permission denied (publickey).
== 6. Le serveur change d'identité
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
Host key verification failed.
== 7. Protection stricte contre Terrapin annoncée ?
kex-strict-c-v00@openssh.com
kex-strict-s-v00@openssh.com
```

**Questions**
1. Que répond le serveur à un client trop ancien ?
2. L'essai 6 imite deux situations très différentes. Lesquelles ?
3. Pourquoi `sshd -T` plutôt que relire le fichier ?

*Réponses :* 1. La liste de ce qu'il accepte, utile au diagnostic. 2. Une réinstallation du serveur, ou une interception. 3. Il montre le résultat après fusion de tous les fichiers.

## Fiches liées
- [[SSH_fonctionnement]]
- [[SSH_securise]]
- [[Guide_OpenSSH]]
- [[Tailles_de_cles_et_algorithmes]]

## Sources
- [S1] *RFC 9142 - Key Exchange (KEX) Method Updates and Recommendations for SSH*, IETF, version RFC 9142, 2022-01 — https://www.rfc-editor.org/rfc/rfc9142.txt
- [S2] *OpenSSH: Post-Quantum Cryptography*, OpenSSH, version page consultée, 2026-12-26 — https://www.openssh.com/pq.html
- [S3] *Terrapin Attack*, Bäumer, Brinkmann, Schwenk (Ruhr-Universität Bochum), version page consultée, 2026-12-26 — https://terrapin-attack.com/
- [S4] *RFC 4253 - SSH Transport Layer Protocol*, IETF, version RFC 4253, 2006-01 — https://www.rfc-editor.org/rfc/rfc4253.txt
- [S5] *Display Filter Reference: SSH Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/s/ssh.html
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
