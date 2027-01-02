---
id: SAV-11-029
titre: IMAP et POP3
domaine: 11_Protocoles_IT
sous_domaine: Web_messagerie_voix/IMAP
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 9051 - Internet Message Access Protocol (IMAP) - Version 4rev2"
    organisme: IETF
    version: "RFC 9051"
    date: 2021-08
    url: https://www.rfc-editor.org/rfc/rfc9051.txt
  - titre: "RFC 1939 - Post Office Protocol - Version 3"
    organisme: IETF
    version: "RFC 1939"
    date: 1996-05
    url: https://www.rfc-editor.org/rfc/rfc1939.txt
  - titre: "RFC 2595 - Using TLS with IMAP, POP3 and ACAP"
    organisme: IETF
    version: "RFC 2595"
    date: 1999-06
    url: https://www.rfc-editor.org/rfc/rfc2595.txt
  - titre: "RFC 8314 - Cleartext Considered Obsolete - Use of TLS for Email Submission and Access"
    organisme: IETF
    version: "RFC 8314"
    date: 2018-01
    url: https://www.rfc-editor.org/rfc/rfc8314.txt
  - titre: "Deprecation of Basic authentication in Exchange Online"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online
  - titre: "SSL/TLS Encryption, Dovecot 2.4.1"
    organisme: Dovecot
    version: "2.4.1"
    date: 2026-12-26
    url: https://doc.dovecot.org/2.4.1/core/config/ssl.html
  - titre: "Email Collection (T1114)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1114/
  - titre: "Display Filter Reference - IMAP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/i/imap.html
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
# IMAP et POP3

## L'essentiel en 3 lignes
- **IMAP** consulte la boîte en la laissant sur le serveur ; **POP3** la retire vers un seul poste.
- À n'utiliser qu'en TLS immédiat : **993** (IMAPS) et **995** (POP3S). Fermer 143 et 110.
- Le vrai risque n'est plus l'écoute mais le **mot de passe seul** : ces protocoles servent à contourner le second facteur.

## Fonctionnement
### Choisir

**Légende** : ✅ oui · ❌ non

| | IMAP [S1] | POP3 [S2] |
|---|---|---|
| Messages | Restent sur le serveur | Téléchargés, souvent effacés |
| Plusieurs appareils | ✅ Oui, synchronisés | ❌ Non |
| Dossiers, recherche | ✅ Oui | ❌ Non |
| Sauvegarde | Côté serveur | À la charge du poste |
| Ports [S9] | 143, **993** | 110, **995** |
| Usage restant | Clients de messagerie | Applications qui relèvent une boîte |

La version actuelle d'IMAP est la **4rev2** (2021) [S1] ; beaucoup de serveurs annoncent encore la 4rev1. Exchange et Microsoft 365 utilisent surtout leurs propres protocoles, au-dessus de HTTPS.

### TLS : immédiat ou négocié
| | 993, 995 | 143, 110 avec `STARTTLS`, `STLS` [S3] |
|---|---|---|
| Chiffrement | Dès le premier octet | Après un début en clair |
| Risque | | Annonce effacée par un intercepteur ; client qui parle trop tôt |
| Avis | **À utiliser** [S4] | À fermer |

Un serveur IMAP doit annoncer `LOGINDISABLED` tant que TLS n'est pas établi. **Cela ne suffit pas** : l'exercice montre un client qui envoie quand même son mot de passe. Le serveur le refuse, mais il a déjà traversé le réseau. Seule la **fermeture du port** l'empêche.

### IMAP
Chaque commande porte une étiquette, reprise dans la réponse : plusieurs peuvent être en cours.
```text
a1 LOGIN alice …            → a1 OK
a2 SELECT INBOX             → * 12 EXISTS … a2 OK
a3 SEARCH UNSEEN            → * SEARCH 4 9
a4 FETCH 4 BODY.PEEK[HEADER]
a5 STORE 4 +FLAGS (\Seen)
a6 IDLE                     → le serveur prévient à l'arrivée d'un message
```
| Point | Détail |
|---|---|
| États | Non authentifié, authentifié, dossier ouvert, déconnexion |
| Numéro et UID | Le numéro change après une suppression, pas l'UID |
| Drapeaux | `\Seen`, `\Answered`, `\Flagged`, `\Deleted`, `\Draft` |
| Suppression | Marquer `\Deleted`, **puis** `EXPUNGE` |
| `BODY[]` ou `BODY.PEEK[]` | Le second ne marque pas comme lu |

### POP3
| Commande | Rôle |
|---|---|
| `USER`, `PASS` | Connexion |
| `STAT`, `LIST` | Nombre et tailles |
| `RETR n`, `TOP n 10` | Message entier, ou dix premières lignes |
| `UIDL` | Identifiants stables, pour ne pas tout relire |
| `DELE n` | Marquer ; **effectif au `QUIT`** |
| `APOP` | Ancien défi en MD5 : ne pas utiliser |

### Authentification
| Méthode | Avis |
|---|---|
| `PLAIN`, `LOGIN` dans TLS | Acceptable en interne, avec limite d'essais |
| Jeton OAuth 2.0 (`XOAUTH2`, `OAUTHBEARER`) | **À préférer** : second facteur possible |
| Certificat client | Applications internes |
| Mot de passe d'application | Contourne le second facteur : à éviter |

Exchange Online a **supprimé** le mot de passe simple pour IMAP et POP, sans retour possible ; il faut OAuth 2.0 [S5]. Une application qui relève une boîte doit donc être adaptée.

### Dovecot : réglages utiles (version 2.4)
| Réglage [S6] | Effet |
|---|---|
| `ssl = required` | Aucune authentification sans TLS |
| `auth_allow_cleartext = no` | Pas de mot de passe lisible hors TLS |
| `ssl_min_protocol = TLSv1.2` | Vieilles versions refusées |
| `protocols = imap` | POP3 retiré s'il ne sert pas |

La version 2.4 a renommé beaucoup de réglages : un fichier de la 2.3 ne fonctionne pas tel quel.

### Diagnostic
| Besoin | Commande |
|---|---|
| Certificat et version de TLS | `openssl s_client -connect srv:993` |
| Dossiers | `curl -u alice imaps://srv/` |
| Non lus | `curl -u alice "imaps://srv/INBOX?UNSEEN"` |
| Configuration effective | `doveconf -n` |

| Symptôme | Piste |
|---|---|
| `PRIVACYREQUIRED`, `LOGINDISABLED` | Client réglé sans TLS |
| Messages disparus d'un poste à l'autre | Un appareil relève en POP3 |
| Mot de passe juste, connexion refusée | Mot de passe simple désactivé : OAuth |
| « Trop de connexions » | IMAP en ouvre plusieurs par appareil |

### Filtres Wireshark
| Besoin | Filtre [S8] |
|---|---|
| Connexions en clair | `imap.request.command == "LOGIN"` |
| Tout trafic non chiffré | `tcp.port in {110, 143}` |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Essais de mots de passe** | Port 993 exposé, mot de passe seul | OAuth, second facteur, limite d'essais |
| Contournement du second facteur | IMAP ou POP resté actif | Désactiver par compte |
| **Copie silencieuse de la boîte** [S7] | Compte volé | Détection, ci-dessous |
| Règle de transfert cachée | Compte volé | Interdire le transfert externe |
| Écoute | 143, 110 | Fermer |
| Vol d'un poste | Messages téléchargés | Disque chiffré |

### Détection
| Signal | Piste |
|---|---|
| Première connexion IMAP d'un compte qui n'en fait jamais | Compte volé |
| Un même compte depuis deux pays | Idem |
| Une adresse, beaucoup de comptes, un essai chacun | Pulvérisation de mots de passe |
| Volume lu inhabituel | Copie de la boîte |

La copie d'une boîte ne laisse **aucune trace pour l'utilisateur** : `BODY.PEEK` ne marque même pas les messages comme lus. Seul le journal du serveur le montre.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protéger la messagerie (mesure 24) | Essentiel | Recommandation | [S10] |
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S10] |
| 993 et 995 seulement ; 143 et 110 fermés | Essentiel | Norme | [S4] |
| TLS exigé avant toute authentification | Essentiel | Recommandation | [S6] |
| POP3 désactivé s'il n'a pas d'usage recensé | Essentiel | Avis | — |
| OAuth 2.0 au lieu du mot de passe | Renforcé | Recommandation | [S5] |
| IMAP et POP désactivés par défaut sur chaque compte | Renforcé | Avis | — |
| Journal des connexions au SIEM, alerte sur première utilisation | Renforcé | Avis | [S7] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y dovecot-imapd dovecot-pop3d openssl curl tcpdump tshark
mkdir -p ~/lab && cd ~/lab
```

**`dovecot.conf`**
```text
dovecot_config_version = 2.4.1
dovecot_storage_version = 2.4.1
protocols = imap pop3
listen = 127.0.0.1
log_path = /root/lab/dovecot.log
auth_allow_cleartext = no
ssl = required
ssl_min_protocol = TLSv1.2
ssl_server_cert_file = /root/lab/i.crt
ssl_server_key_file = /root/lab/i.key
mail_driver = maildir
mail_path = /srv/boites/%{user}/Maildir
passdb passwd-file {
  passwd_file_path = /etc/dovecot/comptes
}
userdb static {
  fields {
    uid = courrier
    gid = courrier
    home = /srv/boites/%{user}
  }
}
```

**`brut.py`**
```python
# brut.py port : envoie l'entrée standard ligne par ligne, affiche le dialogue
import socket, sys, time
s = socket.create_connection(("127.0.0.1", int(sys.argv[1])), 3, ("127.0.0.2", 0))
s.settimeout(0.6)
def lire():
    try:
        while d := s.recv(4096): print("S:", d.decode().rstrip().replace("\r\n", "\nS: "))
    except TimeoutError: pass
lire()
for l in sys.stdin.read().splitlines(): print("C:", l); s.sendall(l.encode() + b"\r\n"); lire()
```

```bash
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=mail.lab.test" -addext subjectAltName=IP:127.0.0.1 -keyout i.key -out i.crt 2>/dev/null
id courrier >/dev/null 2>&1 || useradd -M courrier; B=/srv/boites/alice/Maildir; mkdir -p $B/{new,cur,tmp}
for n in 1 2; do printf 'From: bob@lab.test\r\nTo: alice@lab.test\r\nSubject: Devis %s\r\n\r\nBonjour %s\r\n' $n $n > $B/new/$n.lab; done; chown -R courrier /srv/boites
echo "alice:$(doveadm pw -s SHA512-CRYPT -p Mdp-lab-alice):::::" > /etc/dovecot/comptes; chown root:dovecot /etc/dovecot/comptes; chmod 640 /etc/dovecot/comptes
cp dovecot.conf /etc/dovecot/dovecot.conf; dovecot; sleep 2
tcpdump -i lo -U -w i.pcap tcp 2>/dev/null & sleep 1
# 127.0.0.2 : Dovecot considère comme sûre une connexion venant de sa propre adresse
C="curl -s --interface 127.0.0.2 --cacert i.crt -u alice:Mdp-lab-alice"
echo "== 1. Port 143, avant TLS"; printf 'a CAPABILITY\r\nb LOGIN alice Mdp-lab-alice\r\nc LOGOUT\r\n' | timeout 4 python3 brut.py 143
echo "== 2. Port 110, avant TLS"; printf 'CAPA\r\nUSER alice\r\nQUIT\r\n' | timeout 4 python3 brut.py 110
echo "== 3. IMAPS : dossiers, messages non lus, lecture"
$C imaps://127.0.0.1/; $C "imaps://127.0.0.1/INBOX?UNSEEN"; $C "imaps://127.0.0.1/INBOX;MAILINDEX=1;SECTION=HEADER.FIELDS%20(SUBJECT)" | tr -d '\r' | grep .
$C "imaps://127.0.0.1/INBOX?UNSEEN"
echo "== 4. POP3S : liste, puis retrait du message 1"; $C pop3s://127.0.0.1/ ; $C pop3s://127.0.0.1/1 -o m1.eml; $C pop3s://127.0.0.1/1 -X DELE -I >/dev/null; echo "restants : $(ls $B/new $B/cur | grep -c lab)"
echo "== 5. Mauvais mots de passe"; for p in a b c; do curl -s --interface 127.0.0.2 --cacert i.crt -u alice:$p imaps://127.0.0.1/ || echo "refus (curl $?)"; done
echo "== 6. Journal"; grep -E "Login|login" dovecot.log | sed -E 's/^.{15} //; s/session=<[^>]*>//' | sed -E 's/(, )?mpid=[0-9]+//; s/in [0-9]+ secs/in N secs/' | cut -c1-150 | sort | uniq -c
sleep 2; echo "== 7. Mot de passe visible sur le réseau : $(tshark -n -r i.pcap -Y 'frame contains "Mdp-lab-alice"' 2>/dev/null | wc -l) trame(s)"
```

Résultat obtenu :
```text
== 1. Port 143, avant TLS
S: * OK [CAPABILITY IMAP4rev1 LOGIN-REFERRALS ID ENABLE IDLE SASL-IR LITERAL+ STARTTLS LOGINDISABLED] Dovecot ready.
C: a CAPABILITY
S: * CAPABILITY IMAP4rev1 LOGIN-REFERRALS ID ENABLE IDLE SASL-IR LITERAL+ STARTTLS LOGINDISABLED
S: a OK Pre-login capabilities listed, post-login capabilities have more.
C: b LOGIN alice Mdp-lab-alice
S: * BAD [ALERT] cleartext authentication not allowed without SSL/TLS, but your client did it anyway. If anyone was listening, the password was exposed.
S: b NO [PRIVACYREQUIRED] Cleartext authentication disallowed on non-secure (SSL/TLS) connections.
C: c LOGOUT
S: * BYE Logging out
S: c OK Logout completed.
== 2. Port 110, avant TLS
S: +OK Dovecot ready.
C: CAPA
S: +OK
S: CAPA
S: TOP
S: UIDL
S: RESP-CODES
S: PIPELINING
S: AUTH-RESP-CODE
S: STLS
S: SASL
S: .
C: USER alice
S: -ERR [AUTH] Cleartext authentication disallowed on non-secure (SSL/TLS) connections.
C: QUIT
S: +OK Logging out
== 3. IMAPS : dossiers, messages non lus, lecture
* LIST (\HasNoChildren) "." INBOX
* SEARCH 1 2
Subject: Devis 1
* SEARCH 2
== 4. POP3S : liste, puis retrait du message 1
1 71
2 71
restants : 1
== 5. Mauvais mots de passe
refus (curl 67)
refus (curl 67)
refus (curl 67)
== 6. Journal
      4 imap-login: Info: Logged in: user=<alice>, method=PLAIN, rip=127.0.0.2, lip=127.0.0.1, TLS, 
      3 imap-login: Info: Login aborted: Connection closed (auth failed, 1 attempts in N secs) (auth_failed): user=<alice>, method=PLAIN, rip=127.0.0.2, lip=1
      1 imap-login: Info: Login aborted: Logged out (auth failed, 1 attempts in N secs) (auth_failed): user=<alice>, rip=127.0.0.2, lip=127.0.0.1, 
      3 pop3-login: Info: Logged in: user=<alice>, method=PLAIN, rip=127.0.0.2, lip=127.0.0.1, TLS, 
      1 pop3-login: Info: Login aborted: Logged out (auth failed, 1 attempts in N secs) (auth_failed): user=<alice>, rip=127.0.0.2, lip=127.0.0.1, 
== 7. Mot de passe visible sur le réseau : 1 trame(s)
```

**Questions**
1. Le serveur a refusé la connexion en clair. Pourquoi la dernière ligne n'affiche-t-elle pas zéro ?
2. Après la lecture du message 1, pourquoi la recherche ne renvoie-t-elle plus que le 2 ?
3. Pourquoi l'exercice se connecte-t-il depuis 127.0.0.2 ?

*Réponses :* 1. Le client avait déjà envoyé son mot de passe : refuser ne l'efface pas du réseau. 2. La lecture a posé le drapeau `\Seen`. 3. Dovecot tient pour sûre une connexion venant de sa propre adresse, et accepterait le mot de passe en clair.

## Fiches liées
- [[SMTP_fonctionnement]]
- [[SMTP_securite]]
- [[Authentification_multifacteur]]
- [[TLS_configuration_et_versions]]
- [[Comparatif_des_protocoles_IT]]
- [[Durcir_Postfix]]
- [[Durcir_Exchange_Online]]

## Sources
- [S1] *RFC 9051 - Internet Message Access Protocol (IMAP) - Version 4rev2*, IETF, version RFC 9051, 2021-08 — https://www.rfc-editor.org/rfc/rfc9051.txt
- [S2] *RFC 1939 - Post Office Protocol - Version 3*, IETF, version RFC 1939, 1996-05 — https://www.rfc-editor.org/rfc/rfc1939.txt
- [S3] *RFC 2595 - Using TLS with IMAP, POP3 and ACAP*, IETF, version RFC 2595, 1999-06 — https://www.rfc-editor.org/rfc/rfc2595.txt
- [S4] *RFC 8314 - Cleartext Considered Obsolete: Use of TLS for Email Submission and Access*, IETF, version RFC 8314, 2018-01 — https://www.rfc-editor.org/rfc/rfc8314.txt
- [S5] *Deprecation of Basic authentication in Exchange Online*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online
- [S6] *SSL/TLS Encryption, Dovecot 2.4.1*, Dovecot, version 2.4.1, 2026-12-26 — https://doc.dovecot.org/2.4.1/core/config/ssl.html
- [S7] *Email Collection (T1114)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1114/
- [S8] *Display Filter Reference: IMAP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/i/imap.html
- [S9] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S10] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
