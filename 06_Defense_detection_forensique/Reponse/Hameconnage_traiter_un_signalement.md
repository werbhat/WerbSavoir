---
id: SAV-06-013
titre: Hameçonnage : traiter un signalement
domaine: 06_Defense_detection_forensique
sous_domaine: Reponse
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Phishing investigation playbook"
    organisme: Microsoft
    version: "page du 2026-11-04"
    date: 2026-11-04
    url: https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-phishing
  - titre: "RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)"
    organisme: IETF
    version: "RFC 9989"
    date: 2026-05
    url: https://www.rfc-editor.org/rfc/rfc9989.txt
  - titre: "Phishing (T1566)"
    organisme: MITRE ATT&CK
    version: "2.8"
    date: 2026-09-18
    url: https://attack.mitre.org/techniques/T1566/
  - titre: "App consent grant investigation"
    organisme: Microsoft
    version: "page du 2026-11-04"
    date: 2026-11-04
    url: https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-app-consent
  - titre: "L'hameçonnage ou phishing"
    organisme: Cybermalveillance.gouv.fr
    version: "mise à jour du 2026-10-26"
    date: 2026-10-26
    url: https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing
  - titre: "RFC 8601 - Message Header Field for Indicating Message Authentication Status"
    organisme: IETF
    version: "RFC 8601"
    date: 2019-05
    url: https://www.rfc-editor.org/rfc/rfc8601.txt
  - titre: "Remediate malicious email delivered in Office 365"
    organisme: Microsoft
    version: "page du 2025-09-16"
    date: 2025-09-16
    url: https://learn.microsoft.com/en-us/defender-office-365/remediate-malicious-email-delivered-office-365
  - titre: "Traffic Light Protocol (TLP)"
    organisme: FIRST
    version: "2.0"
    date: 2022-08
    url: https://www.first.org/tlp/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Hameçonnage : traiter un signalement

## L'essentiel en 3 lignes
- Un signalement n'est pas « un message à supprimer » : c'est le début d'une recherche des **autres destinataires** et de ceux qui ont **cliqué** ou **saisi** leur mot de passe [S1].
- Un message peut passer SPF et DKIM et rester frauduleux : ce qui compte est l'**alignement** avec le domaine affiché, vérifié par DMARC [S2].
- Remercier la personne qui signale, même si elle a cliqué : sans elle, l'équipe ne saurait rien.

## Fonctionnement
### Les formes à reconnaître
MITRE ATT&CK regroupe l'hameçonnage sous la technique T1566 : pièce jointe, lien, service tiers (réseau social, messagerie instantanée), voix. Il peut viser une personne précise ou être envoyé en masse [S3].

| Forme | Particularité pour l'analyse |
|---|---|
| Lien vers une fausse page de connexion | Chercher qui a **envoyé** un formulaire, pas seulement qui a ouvert la page |
| Pièce jointe | Examiner le poste, pas seulement la boîte |
| Demande de consentement à une application | Aucun mot de passe n'est volé ; chercher les consentements [S4] |
| Code QR | Le clic se fait sur un téléphone, souvent hors des journaux de l'entreprise |
| Fraude au virement | Souvent sans lien ni pièce jointe : la détection repose sur la procédure de paiement |
| SMS | Signaler au 33700 [S5] |

### Étape 1, recevoir le signalement
Demander l'envoi du message **en pièce jointe** (`.eml` ou `.msg`). Un transfert ordinaire remplace les en-têtes d'origine, et l'analyse devient impossible.

Trois questions à poser aussitôt, au téléphone : avez-vous cliqué ? avez-vous saisi quelque chose ? avez-vous ouvert la pièce jointe ? Une réponse positive déclenche l'étape 5 **sans attendre** la fin de l'analyse.

### Étape 2, lire les en-têtes
| En-tête | Ce qu'il dit | Fiabilité |
|---|---|---|
| `From` | Adresse affichée à l'utilisateur | Écrite par l'expéditeur |
| `Return-Path` | Adresse de retour, celle que vérifie SPF | Écrite par l'expéditeur, contrôlée par SPF |
| `Reply-To` | Destination de la réponse | Écrite par l'expéditeur ; une différence avec `From` est un indice |
| `Received` | Trajet du message, **à lire de bas en haut** | Seules les lignes ajoutées par vos propres serveurs sont sûres |
| `Authentication-Results` | Résultats SPF, DKIM, DMARC constatés à l'arrivée | Fiable si l'identifiant du serveur est **le vôtre** : un attaquant peut en ajouter une fausse [S6] |
| `Message-ID` | Identifiant unique, utile pour la recherche | Écrit par l'expéditeur |

Comment lire SPF, DKIM et DMARC ensemble :

```text
From affiché         : banque.example.com
SPF  validé pour     : envoi.example.net     -> vrai, mais pour un autre domaine
DKIM validé pour     : envoi.example.net     -> vrai, mais pour un autre domaine
Alignement avec From : aucun                 -> DMARC échoue
```

L'attaquant a simplement configuré correctement **son propre** domaine. DMARC exige que le domaine authentifié corresponde au domaine affiché, soit à l'identique (strict), soit par le domaine d'organisation (souple) [S2]. À l'inverse, un `dmarc=pass` ne prouve pas l'honnêteté : un domaine ressemblant acheté la veille, ou un compte compromis chez un partenaire, passe tous les contrôles. Le détail des trois mécanismes est dans [[SMTP_securite]].

### Étape 3, examiner liens et pièces jointes sans risque
- **Ne pas ouvrir** le lien depuis son poste, ni depuis l'adresse IP de l'entreprise : l'attaquant voit la visite, et l'adresse contient souvent un identifiant propre au destinataire.
- Lire l'hôte **de droite à gauche** : dans `banque.example.com.verif.example.net`, le domaine réel est `example.net`.
- Comparer le **texte affiché** et la **cible** du lien.
- Calculer l'empreinte SHA-256 de la pièce jointe et chercher l'**empreinte**. Déposer le fichier lui-même sur un service public d'analyse peut divulguer un document interne et prévenir l'attaquant (avis).
- Se méfier des doubles extensions : `releve.pdf.html` est une page web.
- Noter les indicateurs sous forme **neutralisée** (`hxxps://exemple[.]net`) pour que personne ne clique dessus dans le ticket.

### Étape 4, trouver tous les destinataires
Le guide de Microsoft procède ainsi : extraire le `Message-ID`, suivre le message, savoir s'il a été remis, bloqué ou mis en quarantaine, puis chercher les **variantes** de la même campagne [S1].

Le `Message-ID` ne suffit pas : il est en général différent pour chaque envoi. Élargir avec, dans l'ordre :

1. l'expéditeur technique (`Return-Path`) et l'adresse IP d'envoi ;
2. l'objet, exact puis approché ;
3. l'**hôte du lien** ou l'empreinte de la pièce jointe, plus difficiles à changer ;
4. la même période, sur tous les destinataires.

Croiser ensuite avec le proxy, le DNS et l'EDR :

| Trace | Interprétation | Suite |
|---|---|---|
| Message remis, aucune visite | Pas d'interaction connue | Supprimer de la boîte |
| Requête `GET` vers le site | A ouvert la page | Interroger la personne, examiner le poste |
| Requête `POST` vers le site | A probablement envoyé un formulaire | [[Compte_compromis]], tout de suite |
| Processus lancé depuis la messagerie ou le navigateur | Pièce jointe exécutée | Isoler le poste, enquêter |

Deux limites. En HTTPS, le proxy ne voit la méthode et la page que s'il déchiffre le trafic ; sinon il ne reste que l'hôte et les volumes. Et certaines passerelles de sécurité **visitent les liens elles-mêmes** : une visite quelques secondes après la remise, depuis l'adresse de la passerelle, n'est pas un clic humain.

### Étape 5, contenir
1. **Retirer le message** de toutes les boîtes. Dans Microsoft Defender pour Office 365, l'action exige le rôle *Search and Purge* pour être approuvée [S7].
2. **Bloquer** l'hôte du lien (proxy, DNS), l'expéditeur technique et l'empreinte.
3. **Comptes** : pour toute saisie probable, bloquer, révoquer les sessions, vérifier les persistances.
4. **Postes** : isoler ceux où la pièce jointe a été ouverte.
5. **Paiement** : si des données bancaires ont été données, faire opposition immédiatement [S5] ; si un virement est parti, appeler la banque sans attendre.

Bloquer le **domaine** entier d'un hébergeur partagé peut couper des sites légitimes : bloquer l'hôte précis.

### Étape 6, informer et signaler
- **Aux destinataires** : un message court, avec l'objet exact, ce qu'il faut faire et qui appeler. Ne pas y recopier le lien.
- **À l'organisme usurpé** : par ses coordonnées officielles, pas celles du message.
- **Aux services de signalement** : Signal Spam pour les courriels, 33700 pour les SMS, Phishing Initiative pour les adresses de sites [S5].
- **Aux autorités** : plainte en cas d'usurpation d'identité ou de débit frauduleux, en gardant le message comme preuve [S5].
- **À des partenaires** : préciser avec le protocole TLP jusqu'où l'information peut circuler [S8].

### Étape 7, clore et améliorer
Mesurer ce qui sert à progresser : délai entre la réception et le **premier signalement**, délai jusqu'au retrait, nombre de personnes ayant signalé. Le taux de clic seul pousse à cacher ses erreurs (avis). Transformer enfin les indicateurs durables en détection : voir [[Regles_Sigma]].

## Risques et attaques
| Erreur | Conséquence |
|---|---|
| Supprimer le message signalé sans chercher les autres | La victime silencieuse reste compromise |
| Se fier à `spf=pass` | Fraude jugée légitime [S2] |
| Lire une ligne `Authentication-Results` ajoutée par l'attaquant | Même erreur ; vérifier le nom du serveur [S6] |
| Chercher uniquement par `Message-ID` | Campagne vue comme un message isolé |
| Attendre la fin de l'analyse pour bloquer un compte | L'attaquant a le temps d'ajouter ses accès |
| Sanctionner la personne qui a cliqué | Les suivantes ne signaleront plus |
| Traiter l'expéditeur comme coupable | C'est souvent un compte compromis : prévenir son organisation par un autre canal |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Offrir un moyen de signalement simple et connu | Essentiel | Avis | WerbSavoir |
| Conserver le message d'origine comme preuve | Essentiel | Recommandation | [S5] |
| Identifier tous les destinataires et l'état de remise | Essentiel | Recommandation | [S1] |
| Rechercher clics, ouvertures et saisies pour chaque destinataire | Essentiel | Recommandation | [S1] |
| Changer un mot de passe saisi, sur tous les services où il sert | Essentiel | Recommandation | [S5] |
| Faire opposition si des données bancaires ont été communiquées | Essentiel | Recommandation | [S5] |
| Chercher les variantes de la campagne | Renforcé | Recommandation | [S1] |
| Supprimer les faux `Authentication-Results` à l'entrée du domaine | Renforcé | Norme | [S6] |
| Publier et faire respecter DMARC sur ses propres domaines | Renforcé | Avis | WerbSavoir |
| Limiter le droit de purge à quelques comptes, avec approbation | Renforcé | Avis | WerbSavoir |
| Confirmer tout changement de RIB par un appel à un numéro déjà connu | Essentiel | Avis | WerbSavoir |
| Analyser les pièces jointes dans un bac à sable interne, sans lien avec le réseau | Élevé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Message fabriqué, domaines `example.*` et adresses réservés à la documentation, pièce jointe inoffensive.

Objectif : analyser un message sans l'ouvrir, puis trouver qui est concerné.

1. Créez `message.eml` :

```text
Return-Path: <rebond@envoi.example.net>
Received: from mx.example.org (mx.example.org [192.0.2.25]) by boites.example.org; Mon, 14 Dec 2026 08:12:09 +0100
Received: from envoi.example.net (envoi.example.net [203.0.113.77]) by mx.example.org; Mon, 14 Dec 2026 08:12:07 +0100
Received: from banque.example.com (localhost [127.0.0.1]) by envoi.example.net; Mon, 14 Dec 2026 08:12:01 +0100
Authentication-Results: mx.example.org; spf=pass smtp.mailfrom=envoi.example.net; dkim=pass header.d=envoi.example.net; dmarc=fail header.from=banque.example.com
From: "Service client" <contact@banque.example.com>
Reply-To: dossier@reponse.example.net
To: alice@example.org
Subject: =?utf-8?q?Votre_compte_sera_suspendu_aujourd=27hui?=
Message-ID: <20261214.0812.7f3a@envoi.example.net>
Date: Mon, 14 Dec 2026 08:12:00 +0100
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="B1"

--B1
Content-Type: text/html; charset="utf-8"

<p>Bonjour, <a href="https://banque.example.com.verif.example.net/id?u=alice">https://banque.example.com/connexion</a></p>
<p><a href="https://banque.example.com/aide">Aide</a></p>
--B1
Content-Type: application/octet-stream
Content-Disposition: attachment; filename="releve.pdf.html"
Content-Transfer-Encoding: base64

PGh0bWw+RmljaGllciBmaWN0aWYgZGUgbCdleGVyY2ljZTwvaHRtbD4=
--B1--
```

2. Créez `analyse.py`, puis lancez `python analyse.py message.eml` :

```python
import email, hashlib, html.parser, sys
from email import policy
from email.utils import parseaddr
from urllib.parse import urlsplit
m = email.message_from_binary_file(open(sys.argv[1], "rb"), policy=policy.default)
neutre = lambda s: s.replace("http", "hxxp").replace(".", "[.]").replace("@", "[@]")
domaine = lambda a: parseaddr(str(a))[1].rpartition("@")[2]
print("Objet      :", m["Subject"]); print("Message-ID :", neutre(m["Message-ID"]))
for c in ("From", "Return-Path", "Reply-To"): print(f"{c:<11}:", neutre(domaine(m[c])))
print("Trajet (du plus ancien au plus récent) :")
for r in reversed(m.get_all("Received")): print("  ", neutre(" ".join(str(r).split())))
print("Résultats  :", neutre(" ".join(str(m["Authentication-Results"]).split())))
class Liens(html.parser.HTMLParser):
    def __init__(s): super().__init__(); s.liens, s.cible = [], None
    def handle_starttag(s, t, a):
        if t == "a": s.cible, s.texte = dict(a).get("href", ""), ""
    def handle_data(s, d):
        if s.cible is not None: s.texte += d
    def handle_endtag(s, t):
        if t == "a": s.liens.append((s.texte.strip(), s.cible)); s.cible = None
for p in m.walk():
    if p.get_content_type() == "text/html" and not p.get_filename():
        l = Liens(); l.feed(p.get_content())
        for texte, cible in l.liens:
            vu = urlsplit(texte).hostname; reel = urlsplit(cible).hostname
            print("Lien       :", neutre(cible), "| TROMPEUR, affiché :" if vu and vu != reel else "| affiché :", neutre(texte))
    if p.get_filename():
        b = p.get_payload(decode=True); print("Pièce      :", p.get_filename(), len(b), "octets, SHA-256", hashlib.sha256(b).hexdigest())
```

3. Résultat obtenu :

```text
Objet      : Votre compte sera suspendu aujourd'hui
Message-ID : <20261214[.]0812[.]7f3a[@]envoi[.]example[.]net>
From       : banque[.]example[.]com
Return-Path: envoi[.]example[.]net
Reply-To   : reponse[.]example[.]net
Trajet (du plus ancien au plus récent) :
   from banque[.]example[.]com (localhost [127[.]0[.]0[.]1]) by envoi[.]example[.]net; Mon, 14 Dec 2026 08:12:01 +0100
   from envoi[.]example[.]net (envoi[.]example[.]net [203[.]0[.]113[.]77]) by mx[.]example[.]org; Mon, 14 Dec 2026 08:12:07 +0100
   from mx[.]example[.]org (mx[.]example[.]org [192[.]0[.]2[.]25]) by boites[.]example[.]org; Mon, 14 Dec 2026 08:12:09 +0100
Résultats  : mx[.]example[.]org; spf=pass smtp[.]mailfrom=envoi[.]example[.]net; dkim=pass header[.]d=envoi[.]example[.]net; dmarc=fail header[.]from=banque[.]example[.]com
Lien       : hxxps://banque[.]example[.]com[.]verif[.]example[.]net/id?u=alice | TROMPEUR, affiché : hxxps://banque[.]example[.]com/connexion
Lien       : hxxps://banque[.]example[.]com/aide | affiché : Aide
Pièce      : releve.pdf.html 41 octets, SHA-256 a926529293a649203a3b127e98926d6f5548f235a754448a20457443cd5cd0cb
```

4. Interprétez :
   - Trois domaines différents pour `From`, `Return-Path` et `Reply-To`.
   - La ligne `Received` la plus ancienne prétend venir de `banque.example.com`, mais depuis `127.0.0.1` : l'expéditeur l'a écrite lui-même. La première ligne digne de confiance est celle de votre serveur, `mx.example.org`.
   - SPF et DKIM réussissent, DMARC échoue : c'est le cas décrit plus haut.
   - Le second lien est légitime. Les fraudeurs mélangent volontiers vrais et faux liens.
5. Créez `portee.py`, puis lancez `python portee.py` :

```python
import csv, io
messages = """heure,destinataire,expediteur,identifiant,etat
08:12,alice,rebond@envoi.example.net,7f3a,remis
08:12,bob,rebond@envoi.example.net,7f3b,remis
08:13,carla,rebond@envoi.example.net,7f3c,quarantaine
08:15,david,infos@envoi2.example.net,81aa,remis
08:20,emma,lettre@example.com,9001,remis"""
web = """heure,compte,methode,hote,octets_envoyes
08:31,alice,GET,banque.example.com.verif.example.net,310
08:32,alice,POST,banque.example.com.verif.example.net,1290
08:40,bob,GET,banque.example.com.verif.example.net,305
09:10,david,GET,banque.example.com.verif.example.net,300
09:15,emma,GET,banque.example.com,280"""
lire = lambda t: list(csv.DictReader(io.StringIO(t)))
HOTE, DOM = "banque.example.com.verif.example.net", "envoi.example.net"
recu = {m["destinataire"]: m for m in lire(messages)}; actions = {}
for w in lire(web):
    if w["hote"] == HOTE: actions.setdefault(w["compte"], []).append(w["methode"])
for c, m in recu.items():
    a = actions.get(c, []); connu = m["expediteur"].endswith("@" + DOM)
    if not a and not connu: continue
    suite = "SAISIE PROBABLE : traiter comme compte compromis" if "POST" in a else "a cliqué : interroger, examiner le poste" if a else "à supprimer de la boîte" if m["etat"] == "remis" else "bloqué, rien à faire"
    print(f"{c:<6} {m['etat']:<12} {suite}{'' if connu else '  <- autre expéditeur, même site : élargir la recherche'}")
```

```text
alice  remis        SAISIE PROBABLE : traiter comme compte compromis
bob    remis        a cliqué : interroger, examiner le poste
carla  quarantaine  bloqué, rien à faire
david  remis        a cliqué : interroger, examiner le poste  <- autre expéditeur, même site : élargir la recherche
```

6. David a reçu un message d'un **autre** expéditeur, mais a visité le même site. Une recherche par expéditeur l'aurait manqué. Emma a visité le vrai site : elle n'apparaît pas, à juste titre.
7. Rédigez le message d'information aux destinataires, en cinq lignes au plus, sans lien.

Les deux scripts ont été exécutés tels quels, sans réseau. La purge dans Microsoft Defender n'a pas été exécutée, faute de locataire de test.

## Fiches liées
- [[Compte_compromis]]
- [[Gestion_d_un_incident]]
- [[Fuite_de_donnees]]
- [[Repondre_a_un_rancongiciel]]
- [[SMTP_securite]]
- [[Regles_Sigma]]
- [[Preservation_des_preuves]]
- [[Injection_d_instructions]]
- [[DMARC_deployer_jusqu_au_rejet]]
- [[Durcir_Exchange_Online]]

## Sources
- [S1] *Phishing investigation playbook*, Microsoft, version page du 2026-11-04, 2026-11-04 — https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-phishing
- [S2] *RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)*, IETF, version RFC 9989, 2026-05 — https://www.rfc-editor.org/rfc/rfc9989.txt
- [S3] *Phishing (T1566)*, MITRE ATT&CK, version 2.8, 2026-09-18 — https://attack.mitre.org/techniques/T1566/
- [S4] *App consent grant investigation*, Microsoft, version page du 2026-11-04, 2026-11-04 — https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-app-consent
- [S5] *L'hameçonnage ou phishing*, Cybermalveillance.gouv.fr, version mise à jour du 2026-10-26, 2026-10-26 — https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing
- [S6] *RFC 8601 - Message Header Field for Indicating Message Authentication Status*, IETF, version RFC 8601, 2019-05 — https://www.rfc-editor.org/rfc/rfc8601.txt
- [S7] *Remediate malicious email delivered in Office 365*, Microsoft, version page du 2025-09-16, 2025-09-16 — https://learn.microsoft.com/en-us/defender-office-365/remediate-malicious-email-delivered-office-365
- [S8] *Traffic Light Protocol (TLP)*, FIRST, version 2.0, 2022-08 — https://www.first.org/tlp/
