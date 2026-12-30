---
id: SAV-16-005
titre: Durcir un serveur Postfix
domaine: 16_Messagerie
sous_domaine: Serveurs
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "postconf(5), paramètres de configuration"
    organisme: Postfix (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.postfix.org/postconf.5.html
  - titre: "SMTP Smuggling"
    organisme: Postfix (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.postfix.org/smtp-smuggling.html
  - titre: "TLS Support"
    organisme: Postfix (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.postfix.org/TLS_README.html
  - titre: "RFC 8314 - Cleartext Considered Obsolete - Use of TLS for Email Submission and Access"
    organisme: IETF
    version: "RFC 8314"
    date: 2018-01
    url: https://www.rfc-editor.org/rfc/rfc8314.txt
  - titre: "SASL Howto"
    organisme: Postfix (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.postfix.org/SASL_README.html
  - titre: "Postscreen Howto"
    organisme: Postfix (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.postfix.org/POSTSCREEN_README.html
  - titre: "Announcements"
    organisme: Postfix (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.postfix.org/announcements.html
  - titre: "SMTP relay and access control"
    organisme: Postfix (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.postfix.org/SMTPD_ACCESS_README.html
  - titre: "SP 800-177 Rev. 1 - Trustworthy Email"
    organisme: NIST
    version: "Rev. 1"
    date: 2019-02
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "RFC 8461 - SMTP MTA Strict Transport Security (MTA-STS)"
    organisme: IETF
    version: "RFC 8461"
    date: 2018-09
    url: https://www.rfc-editor.org/rfc/rfc8461.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcir un serveur Postfix

## L'essentiel en 3 lignes
- **Postfix** est sûr de conception, mais une ligne mal réglée en fait un **relais ouvert** ou laisse passer des mots de passe en clair.
- Deux rôles à séparer : le **port 25** reçoit le courrier du monde, sans compte ; les ports **465 et 587** servent à vos utilisateurs, avec TLS et compte **obligatoires**.
- Tester de l'extérieur après chaque changement : le script de cette fiche trouve 11 défauts sur un serveur négligé et 1 sur le même serveur durci.

## Fonctionnement
### Les pièces de Postfix
```text
 Internet ──25──► postscreen ► smtpd ─┐                    ┌─► local, lmtp ─► boîtes
 (facultatif)                         ├─► cleanup ► qmgr ──┤
 Utilisateurs ─465/587─► smtpd ───────┘      ▲             └─► smtp ──25──► autres serveurs
                      (TLS + compte)         │
                                     milters : OpenDKIM, antivirus…
```
Chaque tâche est un petit programme avec peu de droits, lancé par `master`. Deux fichiers règlent l'ensemble : `main.cf` pour les paramètres, `master.cf` pour la liste des services et leurs exceptions (`-o`).

| Commande | Usage |
|---|---|
| `postconf -n` | Réglages différents des valeurs par défaut : **le premier réflexe** |
| `postconf -M`, `postconf -P` | Services de `master.cf`, et leurs exceptions |
| `postconf -e 'nom=valeur'` | Modifier `main.cf` |
| `postfix check` | Droits et erreurs de base |
| `postqueue -p`, `postcat -q ID` | File d'attente, message en attente |
| `postfix reload` | Recharger |

### Le contrôle qui compte le plus : le relais
Relayer, c'est accepter un message destiné à un **autre** domaine. Un serveur qui le fait pour n'importe qui est utilisé par les fraudeurs en quelques heures, puis bloqué partout.

`smtpd_relay_restrictions` décide, dans l'ordre, qui y a droit [S1] :
```ini
smtpd_relay_restrictions = permit_mynetworks, reject_unauth_destination
```
| Terme | Sens |
|---|---|
| `permit_mynetworks` | Machines de `mynetworks` : **aucune authentification demandée** |
| `permit_sasl_authenticated` | Utilisateurs connectés |
| `reject_unauth_destination` | Refuse tout destinataire qui n'est pas chez nous. **Indispensable en fin de liste** |

L'erreur classique est `mynetworks` trop large. Un `/8` ou un réseau de bureaux entier donne à chaque poste infecté le droit d'envoyer. Y mettre `127.0.0.1/32` et, au besoin, l'adresse exacte de quelques serveurs. Attention aux conteneurs et répartiteurs de charge : s'ils masquent l'adresse du client, **tout Internet** semble venir d'une adresse interne.

### Réception, port 25
```ini
# main.cf
myhostname = mx.bon.test
mydestination = bon.test
mynetworks = 127.0.0.1/32
smtpd_banner = $myhostname ESMTP
disable_vrfy_command = yes
smtpd_helo_required = yes
strict_rfc821_envelopes = yes
smtpd_sasl_auth_enable = no
smtpd_sender_restrictions = reject_non_fqdn_sender, reject_unknown_sender_domain
smtpd_forbid_bare_newline = normalize
smtpd_forbid_unauth_pipelining = yes
```
| Réglage | Pourquoi |
|---|---|
| `smtpd_sasl_auth_enable = no` | Le port 25 n'a pas à recevoir de mots de passe : on supprime les essais en masse |
| `disable_vrfy_command` | Évite de confirmer quelles adresses existent [S1] |
| `reject_unknown_sender_domain` | Refuse un domaine inexistant |
| `smtpd_forbid_bare_newline` | Refuse la fin de message ambiguë utilisée par le *SMTP smuggling* [S2] ; valeur par défaut depuis Postfix 3.9 [S1] |
| `smtpd_forbid_unauth_pipelining` | Coupe les clients qui parlent sans attendre leur tour ; par défaut depuis 3.9 [S1] |

`disable_vrfy_command` ne cache pas tout : Postfix refuse aussi les destinataires inconnus au moment de `RCPT TO`, et il **doit** le faire. Sinon il accepterait le message, puis renverrait une erreur à une adresse souvent usurpée. La limite de fréquence réduit l'énumération.

### TLS : facultatif d'un côté, obligatoire de l'autre
| | Port 25 | Ports 465 et 587 |
|---|---|---|
| Niveau | `may` : proposé | `encrypt` : exigé |
| Raison | Un autre serveur peut ne pas savoir chiffrer | Un mot de passe circule |
| Versions | Tolérer plus large : sinon le message part **en clair** | TLS 1.2 au minimum |
| Certificat | Autosigné accepté par la plupart | Reconnu par les postes, nom exact |

```ini
smtpd_tls_security_level = may
smtpd_tls_cert_file = /etc/postfix/mx.crt
smtpd_tls_key_file = /etc/postfix/mx.key
smtpd_tls_mandatory_protocols = >=TLSv1.2
smtp_tls_security_level = may
smtpd_tls_loglevel = 1
```
Avec `may`, un intercepteur peut supprimer le chiffrement. Pour l'éviter entre serveurs : MTA-STS ou DANE, voir [[SMTP_securite]]. Postfix sait vérifier DANE à l'envoi avec `smtp_tls_security_level = dane`, si le résolveur local valide DNSSEC [S3].

`smtp_…` règle Postfix quand il **envoie**, `smtpd_…` quand il **reçoit**. Les confondre est une erreur fréquente. L'envoi en TLS n'est proposé par défaut que depuis Postfix 3.11 : l'écrire explicitement avant [S1].

### Dépôt par les utilisateurs, ports 465 et 587
```ini
# master.cf
submissions inet n - n - - smtpd
  -o smtpd_tls_wrappermode=yes
  -o smtpd_tls_security_level=encrypt
  -o smtpd_sasl_auth_enable=yes
  -o smtpd_client_restrictions=permit_sasl_authenticated,reject
  -o smtpd_relay_restrictions=permit_sasl_authenticated,reject
  -o smtpd_sender_login_maps=hash:/etc/postfix/proprietaires
  -o smtpd_sender_restrictions=reject_sender_login_mismatch
  -o smtpd_client_auth_rate_limit=10
  -o smtpd_client_message_rate_limit=30
```
Le service `submission` (587) reçoit les mêmes options, sauf `wrappermode`. La RFC 8314 préfère le TLS immédiat du port 465 [S4].

- **Chacun son adresse.** `smtpd_sender_login_maps` relie adresse et compte. Sans lui, tout utilisateur connecté peut écrire au nom d'un autre.
- **Limites de fréquence.** Sans limite par défaut [S1]. Elles se comptent par adresse et par minute, sauf réglage contraire. Elles ralentissent les essais de mots de passe et limitent les dégâts d'un compte volé. Plusieurs personnes derrière une même adresse la partagent : ajuster.
- **Mots de passe.** Postfix ne les vérifie pas ; il interroge Dovecot ou Cyrus SASL [S5]. Le blocage de comptes et le second facteur se règlent là.

**Ce qui reste ouvert.** Postfix compare le compte et l'**enveloppe**, pas la ligne `From` affichée. Alice peut encore écrire « From: bob ». Sa documentation renvoie vers un filtre externe (*milter*) pour ce contrôle [S1]. À prévoir dès que les utilisateurs ne se font pas tous confiance.

### Signer et vérifier
- **À l'envoi** : OpenDKIM branché en *milter*. Voir [[DKIM_signer_les_messages]].
- **À la réception** : contrôle SPF (`policyd-spf`), DKIM (OpenDKIM), puis DMARC (OpenDMARC ou Rspamd). Vérifier que l'outil retenu suit la RFC 9989 de mai 2026 : les versions antérieures appliquent l'ancienne norme.
- `milter_default_action = tempfail` : si le filtre tombe, le message est remis à plus tard, ni perdu ni envoyé sans signature. Revers : une panne du filtre arrête la messagerie. Superviser.

### Filtrer les robots avant le dialogue
`postscreen` se place devant `smtpd` sur le port 25. Il écarte les robots avec des tests simples, par exemple ceux qui parlent avant d'y être invités, et consulte des listes de réputation. Il ne convient **pas** aux ports des utilisateurs [S6].

Commencer par ses tests « avant le message d'accueil ». Les tests plus poussés obligent un serveur honnête à se reconnecter, donc retardent le premier message.

### Protéger la machine
| Point | Réglage |
|---|---|
| Version | Suivre les correctifs : 3.11.8 et versions maintenues 3.5 à 3.10 lors de la consultation [S7] ; les distributions reportent les correctifs dans leur propre paquet |
| Clés | `/etc/postfix/mx.key` et clé DKIM en `600` |
| Pare-feu | 25 entrant et sortant pour ce serveur **seulement** ; 465 et 587 selon le besoin |
| Autres postes | Sortie vers le port 25 bloquée |
| Taille | `message_size_limit` : 10 Mo environ par défaut [S1] |
| Alias | `root` et `postmaster` lus par quelqu'un ; aucun alias vers une commande sans nécessité |
| Isolement | Options systemd, SELinux ou AppArmor : [[Systemd_durcissement_des_services]] |

### Lire les journaux
| Ligne | Sens |
|---|---|
| `NOQUEUE: reject: ... Relay access denied` | Essai de relais refusé : bruit normal |
| `SASL LOGIN authentication failed` répété | Essais de mots de passe |
| `sasl_username=alice` sur des centaines de messages | **Compte volé** |
| File d'attente qui grossit | Envoi massif, ou serveur mis sur liste noire |
| `warning: ... milter ... connect to` | Filtre en panne |

```bash
postqueue -p | tail -1
grep -o 'sasl_username=[^,]*' /var/log/mail.log | sort | uniq -c | sort -rn | head
```

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Relais ouvert** | `mynetworks` trop large, `reject_unauth_destination` absent | Restrictions, test externe |
| Vol de mots de passe en clair | AUTH sans TLS | `encrypt`, pas d'AUTH sur 25 |
| Essais en masse | Aucune limite | Limites, blocage, second facteur |
| Compte volé qui envoie | Aucune limite d'envoi | Limite par compte, alerte |
| Usurpation entre collègues | Pas de `sender_login_maps` | Table des propriétaires, milter pour `From` |
| **Message caché** (*smuggling*) | Fin de ligne non conforme acceptée | `smtpd_forbid_bare_newline` |
| Retours d'erreur vers des innocents | Destinataire inconnu accepté puis renvoyé | Refuser pendant la connexion |
| Suppression de STARTTLS | TLS facultatif | MTA-STS, DANE |
| Pièce jointe piégée | Aucun filtrage | Antivirus, types refusés : [[Hameconnage_traiter_un_signalement]] |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Relais refusé à tout inconnu (`reject_unauth_destination`) | Essentiel | Recommandation | [S8] |
| `mynetworks` limité aux machines exactes | Essentiel | Avis | — |
| TLS exigé pour tout dépôt d'utilisateur | Essentiel | Norme | [S4] |
| Aucune authentification proposée sans TLS | Essentiel | Recommandation | [S5] |
| Dépôt séparé du port 25 | Essentiel | Recommandation | [S6] |
| Fins de ligne non conformes refusées | Essentiel | Recommandation | [S2] |
| Chaque compte limité à ses adresses | Renforcé | Avis | — |
| Limites de fréquence pour AUTH et envois | Renforcé | Avis | — |
| Signature DKIM, clé lisible par le seul service | Essentiel | Recommandation | [S9] |
| Contrôle SPF, DKIM et DMARC en réception | Essentiel | Recommandation | [S9] |
| Protection de la messagerie, antivirus et TLS | Essentiel | Recommandation | [S10] |
| MTA-STS ou DANE | Renforcé | Norme | [S11] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux jetable (root), sans donnée réelle ni accès à Internet : la première configuration est volontairement un relais ouvert.

Essayé sur Debian 13 avec Postfix 3.10.13, dans un conteneur sans réseau. Préparation, avec Internet, **puis couper le réseau** :
```bash
DEBIAN_FRONTEND=noninteractive apt-get install -y postfix opendkim opendkim-tools bind9 bind9-dnsutils openssl python3 python3-dkim python3-dnspython sasl2-bin libsasl2-modules
mkdir -p ~/lab && cd ~/lab
```
Reprendre aussi `dns.sh` de la fiche [[SPF_autoriser_les_serveurs]].

**`zone_mta.txt`**
```text
$TTL 300
@ IN SOA ns.test. admin.test. 1 3600 600 86400 300
@ IN NS ns.test.
ns.test. IN A 127.0.0.1
bon.test. IN MX 10 mx.bon.test.
bon.test. IN A 127.0.0.1
mx.bon.test. IN A 127.0.0.1
client.test. IN MX 10 mx.client.test.
mx.client.test. IN A 127.0.0.1
@CLE@
```

**`base.sh`**
```bash
# base.sh : comptes, certificat, clé DKIM et DNS communs aux deux configurations
useradd -m alice 2>/dev/null; useradd -m bob 2>/dev/null
for u in alice bob; do echo "mdp-$u" | saslpasswd2 -p -c -u bon.test $u; done
chown root:postfix /etc/sasldb2; chmod 640 /etc/sasldb2
printf 'pwcheck_method: auxprop\nauxprop_plugin: sasldb\nmech_list: PLAIN LOGIN\n' > /etc/postfix/sasl/smtpd.conf
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj /CN=mx.bon.test -keyout /etc/postfix/mx.key -out /etc/postfix/mx.crt 2>/dev/null
chmod 600 /etc/postfix/mx.key
mkdir -p /etc/dkim && opendkim-genkey -b 2048 -s s2026 -d bon.test -D /etc/dkim && chown -R opendkim /etc/dkim
sed -e "/@CLE@/{r /etc/dkim/s2026.txt" -e "d}" zone_mta.txt | sed 's/^s2026._domainkey/s2026._domainkey.bon.test./' > zone_active.txt
sh dns.sh zone_active.txt
```

**`negligee.sh`**
```bash
# negligee.sh : erreurs réellement rencontrées, à ne pas reproduire
postconf -e myhostname=mx.bon.test mydestination=bon.test inet_interfaces=all inet_protocols=ipv4 maillog_file=/var/log/maillog \
  mynetworks=127.0.0.0/8 smtpd_tls_security_level=none smtpd_sasl_auth_enable=yes smtpd_sasl_local_domain=bon.test \
  smtpd_forbid_bare_newline=no smtpd_forbid_unauth_pipelining=no 'smtpd_banner=$myhostname ESMTP $mail_name ($mail_version)' home_mailbox=Maildir/
postconf -M 'submission/inet=submission inet n - n - - smtpd'
postconf -F 'smtp/inet/chroot=n'
postfix start 2>/dev/null; sleep 2
```

**`durcie.sh`**
```bash
# durcie.sh : même serveur, réglages corrigés
postconf -e mynetworks=127.0.0.1/32 'smtpd_banner=$myhostname ESMTP' disable_vrfy_command=yes smtpd_helo_required=yes strict_rfc821_envelopes=yes \
  smtpd_forbid_bare_newline=normalize smtpd_forbid_unauth_pipelining=yes smtpd_sasl_auth_enable=no \
  'smtpd_relay_restrictions=permit_mynetworks, reject_unauth_destination' \
  'smtpd_sender_restrictions=reject_non_fqdn_sender, reject_unknown_sender_domain' \
  smtpd_tls_cert_file=/etc/postfix/mx.crt smtpd_tls_key_file=/etc/postfix/mx.key smtpd_tls_security_level=may smtpd_tls_loglevel=1 \
  smtp_tls_security_level=may 'smtpd_tls_mandatory_protocols=>=TLSv1.2' 'smtpd_tls_received_header=yes'
# dépôt par les utilisateurs : ports séparés, TLS et compte obligatoires, chacun sous sa propre adresse
printf 'alice@bon.test alice@bon.test\nbob@bon.test bob@bon.test\n' > /etc/postfix/proprietaires; postmap /etc/postfix/proprietaires
for p in submission submissions; do
  postconf -M "$p/inet=$p inet n - n - - smtpd"
  postconf -P "$p/inet/smtpd_tls_security_level=encrypt" "$p/inet/smtpd_sasl_auth_enable=yes" "$p/inet/smtpd_sasl_local_domain=bon.test" \
    "$p/inet/smtpd_client_restrictions=permit_sasl_authenticated,reject" "$p/inet/smtpd_relay_restrictions=permit_sasl_authenticated,reject" \
    "$p/inet/smtpd_sender_login_maps=hash:/etc/postfix/proprietaires" "$p/inet/smtpd_sender_restrictions=reject_sender_login_mismatch" \
    "$p/inet/smtpd_client_auth_rate_limit=10" "$p/inet/smtpd_client_message_rate_limit=30"
done
postconf -P 'submissions/inet/smtpd_tls_wrappermode=yes'
# signature DKIM des messages déposés
printf 'Domain bon.test\nSelector s2026\nKeyFile /etc/dkim/s2026.private\nSocket inet:8891@127.0.0.1\nMode sv\nCanonicalization relaxed/relaxed\nOversignHeaders From,Subject\nUserID opendkim\nInternalHosts 127.0.0.1\n' > /etc/opendkim.conf
opendkim -x /etc/opendkim.conf
postconf -e smtpd_milters=inet:127.0.0.1:8891 non_smtpd_milters=inet:127.0.0.1:8891 milter_default_action=tempfail
postfix stop 2>/dev/null; postfix start 2>/dev/null; sleep 2
```

**`test_mta.py`** ; l'inconnu se connecte depuis `127.0.0.9`
```python
# test_mta.py : le serveur vu par un inconnu (127.0.0.9), puis par alice, utilisatrice légitime
import smtplib, socket, ssl
INCONNU, S = ("127.0.0.9", 0), "127.0.0.1"
ctx = ssl.create_default_context(); ctx.check_hostname = False; ctx.verify_mode = ssl.CERT_NONE   # certificat de lab
def dire(nom, bon, detail=""): print(f"{'ok   ' if bon else 'ECHEC'} {nom:52} {detail}")
def cx(port=25):
    c = smtplib.SMTP(S, port, source_address=INCONNU, timeout=8); c.ehlo("poste.client.test"); return c
def brut(octets):                                     # envoi sans attendre les réponses
    s = socket.create_connection((S, 25), 8, INCONNU); s.recv(500)
    for o in octets: s.sendall(o); r = s.recv(4000)
    s.close(); return r.decode(errors="replace")
b = socket.create_connection((S, 25), 8, INCONNU); v = b.recv(500).decode().strip(); b.close()
dire("bannière sans version", "(" not in v, v)
c = cx(); c.mail("x@client.test"); r = c.rcpt("y@client.test"); dire("relais refusé à un inconnu", r[0] >= 400, r[1].decode()[:50]); c.rset()
r = c.verify("alice"); dire("VRFY muet", r[0] != 252, r[1].decode()[:40])
dire("STARTTLS annoncé", c.has_extn("starttls"))
dire("AUTH jamais annoncé en clair sur le port 25", not c.has_extn("auth")); c.quit()
r = brut([b"MAIL FROM:<x@client.test>\r\n"]); dire("HELO exigé", r[0] == "5", r[:30].strip())
r = brut([b"EHLO a.client.test\r\n", b"MAIL FROM:<x@client.test>\r\n", b"RCPT TO:<bob@bon.test>\r\n", b"DATA\r\n",
          b"Subject: un\r\n\r\ntexte\n.\r\nMAIL FROM:<pdg@bon.test>\r\nRCPT TO:<bob@bon.test>\r\nDATA\r\nSubject: cache\r\n\r\nfaux\r\n.\r\n"])
n = r.count("queued"); dire("message caché dans un message", "354" not in r and n <= 1, f"{n} accepté(s), réponse : {r.splitlines()[0][:32]}")
c = cx(587); clair = c.has_extn("auth")
dire("587 : AUTH refusé avant TLS", not clair)
if c.has_extn("starttls"): c.starttls(context=ctx); c.ehlo("poste.client.test"); print("      587 :", c.sock.version(), c.sock.cipher()[0])
c.mail("alice@bon.test"); r = c.rcpt("y@client.test"); dire("587 : envoi sans compte refusé", r[0] >= 400, r[1].decode()[:60]); c.rset()
c.login("alice@bon.test", "mdp-alice")
def envoyer(env, de):
    try: c.sendmail(env, ["bob@bon.test"], f"From: {de}\r\nTo: bob@bon.test\r\nSubject: essai\r\n\r\ntexte\r\n"); return "accepté"
    except smtplib.SMTPException as e: c.rset(); return "refusé : " + list(e.recipients.values())[0][1].decode()[:50]
r = envoyer("alice@bon.test", "alice@bon.test"); dire("alice écrit en son nom", r == "accepté", r)
r = envoyer("bob@bon.test", "bob@bon.test"); dire("alice ne peut pas prendre l'enveloppe de bob", r != "accepté", r)
r = envoyer("alice@bon.test", "bob@bon.test"); dire("alice ne peut pas afficher bob dans From", r != "accepté", r); c.quit()
```

### 1. Le serveur négligé
```bash
sh base.sh
sh negligee.sh
python3 test_mta.py
```
Résultat obtenu :
```text
ECHEC bannière sans version                                220 mx.bon.test ESMTP Postfix (3.10.13)
ECHEC relais refusé à un inconnu                           2.1.5 Ok
ECHEC VRFY muet                                            2.0.0 alice
ECHEC STARTTLS annoncé
ECHEC AUTH jamais annoncé en clair sur le port 25
ECHEC HELO exigé                                           250 2.1.0 Ok
ECHEC message caché dans un message                        2 accepté(s), réponse : 250 2.0.0 Ok: queued as D531527E
ECHEC 587 : AUTH refusé avant TLS
ECHEC 587 : envoi sans compte refusé                       2.1.5 Ok
ok    alice écrit en son nom                               accepté
ECHEC alice ne peut pas prendre l'enveloppe de bob         accepté
ECHEC alice ne peut pas afficher bob dans From             accepté
```
Le « message caché » : un seul envoi, **deux** messages acceptés. Le second prétend venir de la direction.

### 2. Le serveur durci
```bash
rm -rf /home/*/Maildir          # repartir de boîtes vides
sh durcie.sh
python3 test_mta.py
for f in /home/bob/Maildir/new/*; do grep -c '^DKIM-Signature' "$f"; python3 -m dkim.dkimverify < "$f"; done
```
Résultat obtenu pour le test :
```text
ok    bannière sans version                                220 mx.bon.test ESMTP
ok    relais refusé à un inconnu                           5.7.1 <y@client.test>: Relay access denied
ok    VRFY muet                                            5.5.1 VRFY command is disabled
ok    STARTTLS annoncé
ok    AUTH jamais annoncé en clair sur le port 25
ok    HELO exigé                                           503 5.5.1 Error: send HELO/EHL
ok    message caché dans un message                        1 accepté(s), réponse : 250 2.0.0 Ok: queued as A47DC27E
ok    587 : AUTH refusé avant TLS
      587 : TLSv1.3 TLS_AES_256_GCM_SHA384
ok    587 : envoi sans compte refusé                       5.7.1 <unknown[127.0.0.9]>: Client host rejected: Access den
ok    alice écrit en son nom                               accepté
ok    alice ne peut pas prendre l'enveloppe de bob         refusé : 5.7.1 <bob@bon.test>: Sender address rejected: not
ECHEC alice ne peut pas afficher bob dans From             accepté
```
Les messages d'Alice reçus après le durcissement portent une signature DKIM vérifiée (`signature ok`). Ceux de l'inconnu n'en ont pas.

Le dernier `ECHEC` est la limite expliquée plus haut : Bob reçoit un message « de lui-même », écrit par Alice, et **correctement signé**.

**Questions**
1. Pourquoi l'inconnu pouvait-il relayer, alors que `reject_unauth_destination` est présent par défaut ?
2. Pourquoi ne pas exiger TLS sur le port 25 ?
3. Dans le message falsifié d'Alice, DKIM et DMARC réussissent. Où trouver le vrai auteur ?

*Réponses :* 1. `mynetworks=127.0.0.0/8` contient `127.0.0.9` : `permit_mynetworks` a répondu oui avant. 2. Les serveurs qui ne savent pas chiffrer ne pourraient plus vous écrire. 3. Dans les journaux, au champ `sasl_username`, ou dans l'enveloppe (`Return-Path`).

## Fiches liées
- [[SMTP_fonctionnement]]
- [[SMTP_securite]]
- [[SPF_autoriser_les_serveurs]]
- [[DKIM_signer_les_messages]]
- [[DMARC_deployer_jusqu_au_rejet]]
- [[IMAP_et_POP3]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Systemd_durcissement_des_services]]
- [[Journalisation_et_centralisation]]

## Sources
- [S1] *postconf(5), paramètres de configuration*, Postfix (projet), version consultée le 2026-12-27, 2026-12-27 — https://www.postfix.org/postconf.5.html
- [S2] *SMTP Smuggling*, Postfix (projet), version consultée le 2026-12-27, 2026-12-27 — https://www.postfix.org/smtp-smuggling.html
- [S3] *TLS Support*, Postfix (projet), version consultée le 2026-12-27, 2026-12-27 — https://www.postfix.org/TLS_README.html
- [S4] *RFC 8314 - Cleartext Considered Obsolete: Use of TLS for Email Submission and Access*, IETF, version RFC 8314, 2018-01 — https://www.rfc-editor.org/rfc/rfc8314.txt
- [S5] *SASL Howto*, Postfix (projet), version consultée le 2026-12-27, 2026-12-27 — https://www.postfix.org/SASL_README.html
- [S6] *Postscreen Howto*, Postfix (projet), version consultée le 2026-12-27, 2026-12-27 — https://www.postfix.org/POSTSCREEN_README.html
- [S7] *Announcements*, Postfix (projet), version consultée le 2026-12-27, 2026-12-27 — https://www.postfix.org/announcements.html
- [S8] *SMTP relay and access control*, Postfix (projet), version consultée le 2026-12-27, 2026-12-27 — https://www.postfix.org/SMTPD_ACCESS_README.html
- [S9] *SP 800-177 Rev. 1 - Trustworthy Email*, NIST, version Rev. 1, 2019-02 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
- [S10] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S11] *RFC 8461 - SMTP MTA Strict Transport Security (MTA-STS)*, IETF, version RFC 8461, 2018-09 — https://www.rfc-editor.org/rfc/rfc8461.txt
