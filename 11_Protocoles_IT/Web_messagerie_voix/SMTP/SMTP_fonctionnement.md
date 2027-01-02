---
id: SAV-11-027
titre: SMTP - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Web_messagerie_voix/SMTP
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 5321 - Simple Mail Transfer Protocol"
    organisme: IETF
    version: "RFC 5321"
    date: 2008-10
    url: https://www.rfc-editor.org/rfc/rfc5321.txt
  - titre: "RFC 5322 - Internet Message Format"
    organisme: IETF
    version: "RFC 5322"
    date: 2008-10
    url: https://www.rfc-editor.org/rfc/rfc5322.txt
  - titre: "RFC 3207 - SMTP Service Extension for Secure SMTP over TLS"
    organisme: IETF
    version: "RFC 3207"
    date: 2002-02
    url: https://www.rfc-editor.org/rfc/rfc3207.txt
  - titre: "RFC 6409 - Message Submission for Mail"
    organisme: IETF
    version: "RFC 6409"
    date: 2011-11
    url: https://www.rfc-editor.org/rfc/rfc6409.txt
  - titre: "RFC 8314 - Cleartext Considered Obsolete - Use of TLS for Email Submission and Access"
    organisme: IETF
    version: "RFC 8314"
    date: 2018-01
    url: https://www.rfc-editor.org/rfc/rfc8314.txt
  - titre: "Email sender guidelines"
    organisme: Google
    version: "page consultée"
    date: 2026-12-26
    url: https://support.google.com/a/answer/81126?hl=en
  - titre: "Display Filter Reference - SMTP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/s/smtp.html
  - titre: "Phishing (T1566)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1566/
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
# SMTP : fonctionnement

## L'essentiel en 3 lignes
- SMTP **transporte** le courriel : du poste au serveur, puis de serveur en serveur. La lecture se fait par IMAP ou POP3.
- Deux rôles, deux ports : **25** entre serveurs, **465 ou 587** pour les utilisateurs, avec authentification et TLS.
- L'adresse affichée et l'adresse réelle d'envoi sont **deux champs sans lien** : toute l'usurpation part de là.

## Fonctionnement
### Le trajet d'un message
```text
Poste ──465/587──► serveur d'envoi ──25──► serveur du destinataire ──► boîte ◄──993── Poste
 (MUA)  TLS+compte     (MSA, MTA)    TLS si possible   (MX, MTA)       (MDA)   IMAPS   (MUA)
                           │
                           └─ DNS : « quel est le MX de lab.test ? »
```

**Légende** : ✅ oui · ❌ non

| Port [S9] | Usage | Chiffrement | Compte |
|---|---|---|---|
| **25** | Serveur à serveur | `STARTTLS`, facultatif par défaut | ❌ Non |
| **465** | Envoi par un utilisateur | TLS immédiat | ✅ **Oui** |
| **587** | Envoi par un utilisateur [S4] | `STARTTLS` | ✅ **Oui** |

La RFC 8314 préfère le TLS immédiat et demande de garder 465 **et** 587 pendant une transition ; bien configurés, les deux se valent [S5]. Un poste n'a aucune raison de sortir sur le port 25 : le bloquer.

### Le dialogue [S1]
| Commande | Rôle | Réponse attendue |
|---|---|---|
| `EHLO nom` | Se présenter, lire les capacités | 250 |
| `STARTTLS` [S3] | Passer en TLS, puis refaire `EHLO` | 220 |
| `AUTH` | S'authentifier | 235 |
| `MAIL FROM:<…>` | Expéditeur d'**enveloppe** | 250 |
| `RCPT TO:<…>` | Destinataire d'enveloppe, répétable | 250 |
| `DATA` | Le message, terminé par un point seul | 354 puis 250 |
| `RSET`, `QUIT` | Annuler, finir | 250, 221 |

### Enveloppe et lettre
| | Enveloppe [S1] | En-têtes [S2] |
|---|---|---|
| Champs | `MAIL FROM`, `RCPT TO` | `From`, `To`, `Subject`, `Date`, `Message-ID` |
| Sert à | Acheminer, renvoyer les erreurs | **Être affiché** |
| Visible | Dans `Return-Path` | Oui |
| Contrôlé par | SPF | DKIM et DMARC |

Comme pour le courrier papier : rien n'oblige le nom écrit dans la lettre à être celui du dos de l'enveloppe. La copie cachée fonctionne ainsi : le destinataire n'est que dans l'enveloppe.

### Lire les en-têtes d'un message reçu
Lire les lignes `Received` **de bas en haut** : la plus basse est la plus ancienne. Seules celles ajoutées par **vos** serveurs sont fiables ; les précédentes peuvent être inventées.

| En-tête | À regarder |
|---|---|
| `Authentication-Results` | Résultat SPF, DKIM, DMARC, écrit par votre serveur |
| `Return-Path` | Adresse d'enveloppe : même domaine que `From` ? |
| `Reply-To` | Réponse détournée ailleurs ? |
| `Received` | Première adresse inconnue |
| `Message-ID` | Domaine cohérent ? |

### Codes de réponse
| Code | Sens | Suite |
|---|---|---|
| 2xx | Accepté | |
| **4xx** | Refus **provisoire** | L'expéditeur réessaie plusieurs jours |
| **5xx** | Refus **définitif** | Message de non-remise |
| 421 | Service indisponible | Trop de connexions |
| 450, 451 | Réessayer | Liste grise, saturation |
| 452, 552 | Plus de place, trop gros | Quota |
| 530, 535 | Authentification requise, échouée | Compte, jeton |
| 550 | Boîte absente ou refus | Adresse, réputation |
| 554 | Refus | Contenu ou politique |

### Le DNS du courriel
| Enregistrement | Rôle |
|---|---|
| `MX` | Serveurs de réception ; le plus petit nombre d'abord |
| `MX 0 .` | « Ce domaine ne reçoit rien » |
| `PTR` | Nom inverse de l'adresse d'envoi ; son absence fait refuser |
| `TXT` | SPF, DKIM, DMARC : [[SMTP_securite]] |

### Diagnostic
| Besoin | Commande |
|---|---|
| Serveurs d'un domaine | `dig +short lab.test MX` |
| TLS du port 25 | `openssl s_client -starttls smtp -connect mx:25` |
| TLS du port 465 | `openssl s_client -connect srv:465` |
| Envoi d'essai | `swaks --to alice@lab.test --server mx` |
| File d'attente Postfix | `postqueue -p` |
| Suivre un message | Chercher son identifiant de file dans `mail.log` |

| Symptôme | Piste |
|---|---|
| Rien ne part | Port 25 sortant bloqué par l'hébergeur |
| « Relay access denied » | Envoi sans authentification |
| Reçu en indésirable | `PTR`, SPF, DKIM, réputation |
| Retard de quelques minutes | Liste grise (4xx) |
| Refus chez un seul destinataire | Lire **son** message d'erreur, complet |

### Filtres Wireshark
| Besoin | Filtre [S7] |
|---|---|
| Expéditeurs d'enveloppe | `smtp.req.command == "MAIL"` |
| Refus | `smtp.response.code >= 500` |
| Mot de passe en clair | `smtp.auth.password` |

## Risques et attaques
| Risque | Cause | Suite |
|---|---|---|
| **Usurpation de l'expéditeur** | `From` libre | SPF, DKIM, DMARC |
| **Relais ouvert** | Serveur qui accepte tout destinataire | Refuser hors de ses domaines |
| Lecture en route | TLS facultatif sur le port 25 | MTA-STS, DANE |
| Compte volé qui envoie en masse | Mot de passe seul | Second facteur, quota d'envoi |
| Hameçonnage [S8] | Messages crédibles | Filtrage, sensibilisation |

TLS protège **le trajet**, pas le message : chaque serveur traversé le lit en clair. Pour la confidentialité de bout en bout, il faut S/MIME ou OpenPGP. Les protections détaillées sont dans [[SMTP_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protéger la messagerie : analyse des pièces jointes, chiffrement des échanges, authentification (mesure 24) | Essentiel | Recommandation | [S10] |
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S10] |
| Envoi des utilisateurs sur 465 ou 587, authentifié, TLS exigé | Essentiel | Norme | [S5] |
| Aucun relais pour un domaine extérieur sans authentification | Essentiel | Avis | [S1] |
| Port 25 sortant réservé au serveur de messagerie | Essentiel | Avis | — |
| Quota d'envoi par compte et alerte | Renforcé | Avis | — |
| `PTR` cohérent pour l'adresse d'envoi | Essentiel | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv swaks curl openssl tcpdump tshark
python3 -m venv /opt/ot && /opt/ot/bin/pip install aiosmtpd
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

**`serveur_smtp.py`**
```python
# serveur_smtp.py : 2525 = réception (MX), 5870 = envoi authentifié (STARTTLS exigé)
import ssl, time, logging
from aiosmtpd.controller import Controller
from aiosmtpd.smtp import AuthResult
logging.disable(logging.CRITICAL)
class Boite:
    def __init__(s, relais): s.relais = relais
    async def handle_RCPT(s, srv, ses, env, adr, opt):
        if not adr.endswith("@lab.test") and not s.relais: return "550 5.7.1 relais refuse"
        env.rcpt_tos.append(adr); return "250 OK"
    async def handle_DATA(s, srv, ses, env):
        open(f"recu-{'envoi' if s.relais else 'mx'}.eml", "wb").write(env.content)
        return "250 2.0.0 accepte"
def verifier(srv, ses, env, meca, d):
    return AuthResult(success=(d.login, d.password) == (b"alice", b"Mdp-lab-alice"), handled=False)
ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH); ctx.load_cert_chain("m.crt", "m.key")
Controller(Boite(False), "127.0.0.1", 2525, tls_context=ctx, server_hostname="mx.lab.test", ident="serveur").start()
Controller(Boite(True), "127.0.0.1", 5870, tls_context=ctx, require_starttls=True,
           authenticator=verifier, auth_required=True, server_hostname="mx.lab.test", ident="serveur").start()
time.sleep(60)
```

```bash
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=mx.lab.test" -addext subjectAltName=DNS:mx.lab.test,IP:127.0.0.1 -keyout m.key -out m.crt 2>/dev/null
python3 serveur_smtp.py & sleep 2; tcpdump -i lo -U -w s.pcap tcp 2>/dev/null & sleep 1
echo "== 1. Dialogue de réception, en clair"
swaks --server 127.0.0.1 --port 2525 --helo poste.lab.test --from bob@ailleurs.test --to alice@lab.test --h-Subject Devis --h-From '"Direction" <pdg@lab.test>' --body "Bonjour" --hide-informational 2>&1 | grep -vE "^ -> (Date|Message-Id|X-Mailer)"
echo "== 2. Enveloppe et en-tête ne sont pas liés"; grep -E "^(From|To):" recu-mx.eml; sleep 2; tshark -n -r s.pcap -Y 'smtp.req.command == "MAIL"' -T fields -e smtp.req.parameter 2>/dev/null
echo "== 3. Relais vers un autre domaine"; swaks --server 127.0.0.1 --port 2525 --from bob@ailleurs.test --to eve@tiers.test --hide-informational 2>&1 | grep -E "^<\*\*"
echo "== 4. Port d'envoi"; S="swaks --server 127.0.0.1 --port 5870 --from alice@lab.test --to eve@tiers.test --hide-informational"
$S 2>&1 | grep -E "^<\*\* " | head -1
printf 'From: alice@lab.test\r\nTo: eve@tiers.test\r\nSubject: Devis\r\n\r\nBonjour\r\n' > m.eml
C="curl -sS --ssl-reqd --cacert m.crt --mail-from alice@lab.test --mail-rcpt eve@tiers.test -T m.eml smtp://127.0.0.1:5870"
$C -u alice:mauvais 2>&1 | grep curl
$C -v -u alice:Mdp-lab-alice 2>&1 | tr -d '\r' | grep -E "^< (220|235|250) .*(TLS|Auth|accepte)"
echo "== 5. Ce que voit le réseau"; sleep 2; echo "commandes avant TLS sur 5870 : $(tshark -n -r s.pcap -d tcp.port==5870,smtp -Y 'smtp.req.command' -T fields -e smtp.req.command 2>/dev/null | sort | uniq -c | tr '\n' ' ')"
```

Résultat obtenu :
```text
== 1. Dialogue de réception, en clair
<-  220 mx.lab.test serveur
 -> EHLO poste.lab.test
<-  250-mx.lab.test
<-  250-SIZE 33554432
<-  250-8BITMIME
<-  250-SMTPUTF8
<-  250-STARTTLS
<-  250 HELP
 -> MAIL FROM:<bob@ailleurs.test>
<-  250 OK
 -> RCPT TO:<alice@lab.test>
<-  250 OK
 -> DATA
<-  354 End data with <CR><LF>.<CR><LF>
 -> To: alice@lab.test
 -> From: "Direction" <pdg@lab.test>
 -> Subject: Devis
 -> 
 -> Bonjour
 -> 
 -> 
 -> .
<-  250 2.0.0 accepte
 -> QUIT
<-  221 Bye
== 2. Enveloppe et en-tête ne sont pas liés
To: alice@lab.test
From: "Direction" <pdg@lab.test>
== 3. Relais vers un autre domaine
<** 550 5.7.1 relais refuse
== 4. Port d'envoi
<** 530 Must issue a STARTTLS command first
curl: (67) Login denied
< 220 Ready to start TLS
< 235 2.7.0 Authentication successful
< 250 2.0.0 accepte
== 5. Ce que voit le réseau
commandes avant TLS sur 5870 :       3 EHLO       1 MAIL       1 QUIT       2 STAR
```

**Questions**
1. Qui a vraiment envoyé le message que Alice voit venir de la direction ?
2. Pourquoi le port 2525 refuse-t-il `eve@tiers.test`, et le port 5870 l'accepte-t-il ?
3. Quelle commande n'apparaît jamais avant TLS sur 5870 ?

*Réponses :* 1. `bob@ailleurs.test`, dans l'enveloppe seulement. 2. Le premier ne reçoit que pour son domaine ; le second relaie pour un utilisateur authentifié. 3. `AUTH` : le mot de passe n'a pas circulé en clair.

## Fiches liées
- [[SMTP_securite]]
- [[IMAP_et_POP3]]
- [[DNS_fonctionnement]]
- [[TLS_configuration_et_versions]]
- [[Comparatif_des_protocoles_IT]]
- [[SPF_autoriser_les_serveurs]]
- [[DKIM_signer_les_messages]]
- [[DMARC_deployer_jusqu_au_rejet]]
- [[Durcir_Postfix]]

## Sources
- [S1] *RFC 5321 - Simple Mail Transfer Protocol*, IETF, version RFC 5321, 2008-10 — https://www.rfc-editor.org/rfc/rfc5321.txt
- [S2] *RFC 5322 - Internet Message Format*, IETF, version RFC 5322, 2008-10 — https://www.rfc-editor.org/rfc/rfc5322.txt
- [S3] *RFC 3207 - SMTP Service Extension for Secure SMTP over TLS*, IETF, version RFC 3207, 2002-02 — https://www.rfc-editor.org/rfc/rfc3207.txt
- [S4] *RFC 6409 - Message Submission for Mail*, IETF, version RFC 6409, 2011-11 — https://www.rfc-editor.org/rfc/rfc6409.txt
- [S5] *RFC 8314 - Cleartext Considered Obsolete: Use of TLS for Email Submission and Access*, IETF, version RFC 8314, 2018-01 — https://www.rfc-editor.org/rfc/rfc8314.txt
- [S6] *Email sender guidelines*, Google, version page consultée, 2026-12-26 — https://support.google.com/a/answer/81126?hl=en
- [S7] *Display Filter Reference: SMTP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/s/smtp.html
- [S8] *Phishing (T1566)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1566/
- [S9] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S10] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
