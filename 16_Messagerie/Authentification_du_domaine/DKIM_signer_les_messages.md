---
id: SAV-16-002
titre: DKIM - signer les messages
domaine: 16_Messagerie
sous_domaine: Authentification_du_domaine
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "RFC 8301 - Cryptographic Algorithm and Key Usage Update to DKIM"
    organisme: IETF
    version: "RFC 8301"
    date: 2018-01
    url: https://www.rfc-editor.org/rfc/rfc8301.txt
  - titre: "How to use DKIM for email in your custom domain"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dkim-configure
  - titre: "RFC 8463 - A New Cryptographic Signature Method for DKIM"
    organisme: IETF
    version: "RFC 8463"
    date: 2018-09
    url: https://www.rfc-editor.org/rfc/rfc8463.txt
  - titre: "Email sender guidelines"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/a/answer/81126?hl=en
  - titre: "RFC 6376 - DomainKeys Identified Mail (DKIM) Signatures"
    organisme: IETF
    version: "RFC 6376"
    date: 2011-09
    url: https://www.rfc-editor.org/rfc/rfc6376.txt
  - titre: "SP 800-177 Rev. 1 - Trustworthy Email"
    organisme: NIST
    version: "Rev. 1"
    date: 2019-02
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
  - titre: "RFC 8617 - The Authenticated Received Chain (ARC) Protocol"
    organisme: IETF
    version: "RFC 8617"
    date: 2019-07
    url: https://www.rfc-editor.org/rfc/rfc8617.txt
  - titre: "Sender Best Practices"
    organisme: Yahoo
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://senders.yahooinc.com/best-practices/
  - titre: "RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)"
    organisme: IETF
    version: "RFC 9989"
    date: 2026-05
    url: https://www.rfc-editor.org/rfc/rfc9989.txt
  - titre: "M365 Secure Configuration Baseline for Exchange Online (SCuBA)"
    organisme: CISA
    version: "branche main, consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DKIM : signer les messages

## L'essentiel en 3 lignes
- **DKIM** (*DomainKeys Identified Mail*) ajoute au message une signature ; la clé publique est dans le DNS du domaine qui signe.
- Il prouve deux choses : ce domaine **répond du message**, et les parties signées n'ont **pas changé**. Il ne chiffre rien et ne dit pas si le message est honnête.
- Il survit aux transferts, au contraire de SPF : c'est la base solide d'un [[DMARC_deployer_jusqu_au_rejet|DMARC en rejet]]. Clé RSA de **2048 bits**, une clé par service d'envoi, rotation régulière.

## Fonctionnement
### De la signature à la vérification
```text
 Serveur d'envoi                                        Serveur du destinataire
 ───────────────                                        ───────────────────────
 1. normalise en-têtes et corps                         4. lit d= et s= dans la signature
 2. calcule l'empreinte du corps (bh=)                  5. demande au DNS :
 3. signe en-têtes + bh= avec la clé PRIVÉE                s2026._domainkey.bon.test
    └─► ajoute DKIM-Signature: ─────────────────►       6. recalcule, vérifie avec la clé PUBLIQUE
                                                           └─► pass ou fail
```
La signature porte sur les octets du message, pas sur la connexion : peu importe par quels serveurs il est passé.

### L'en-tête `DKIM-Signature`
| Balise | Contenu | À retenir |
|---|---|---|
| `d=` | Domaine qui signe | C'est lui que DMARC compare au `From` |
| `s=` | Sélecteur | Choisit la clé parmi plusieurs |
| `a=` | Algorithme | `rsa-sha256` ou `ed25519-sha256` ; `rsa-sha1` interdit [S1] |
| `h=` | En-têtes signés, dans l'ordre | `from` obligatoire |
| `bh=` | Empreinte du corps | |
| `b=` | La signature | |
| `c=` | Normalisation en-têtes/corps | `simple/simple` si absent |
| `t=`, `x=` | Date de signature, d'expiration | |
| `i=` | Identité plus précise, facultative | Même domaine ou sous-domaine de `d=` |
| **`l=`** | Longueur du corps signé | **À ne pas utiliser**, voir plus bas |

Rien n'oblige `d=` à être le domaine de l'expéditeur affiché. Un message peut d'ailleurs porter plusieurs signatures, par exemple celle de l'hébergeur et la vôtre [S2]. DKIM peut donc réussir pour un domaine sans rapport avec le `From` : c'est DMARC qui exige la correspondance.

### L'enregistrement de clé
```dns
s2026._domainkey.bon.test.  TXT  "v=DKIM1; k=rsa; p=MIIBIjANBgkq..." "...IDAQAB"
```
| Balise | Rôle |
|---|---|
| `v=DKIM1` | En premier s'il est présent |
| `k=` | `rsa` (par défaut) ou `ed25519` |
| `p=` | Clé publique ; **vide = clé révoquée** |
| `t=y` | Domaine en test : le message doit être traité comme s'il n'était pas signé. **À retirer** en production |
| `t=s` | `i=` doit avoir exactement le domaine de `d=` ; conseillé si les sous-domaines ne signent pas |
| `h=`, `s=` | Empreintes et services acceptés |

Une chaîne TXT ne dépasse pas 255 octets : une clé RSA de 2048 bits s'écrit en **deux chaînes** entre guillemets, recollées sans espace. C'est la cause la plus fréquente d'une clé « invalide ».

### Quelle clé ?
| | RSA 1024 | **RSA 2048** | RSA 3072 et 4096 | Ed25519 |
|---|---|---|---|---|
| Norme | Minimum exigé [S1] | **Conseillé** [S1] | Lecture obligatoire jusqu'à 4096 [S1] | Ajouté en 2018 [S3] |
| Taille dans le DNS | Une chaîne | Deux | Trois ou plus | 44 caractères |
| Emploi | À remplacer | **Choix normal** | Compatible en principe ; réponse DNS volumineuse | En **seconde** signature, à côté de RSA |

Gmail exige au moins 1024 bits et conseille 2048 [S4]. Attention aux valeurs par défaut : la commande de Microsoft 365 crée une clé de **1024 bits** si on ne précise rien [S2]. L'avis général de l'ANSSI demande davantage pour RSA, voir [[Tailles_de_cles_et_algorithmes]] ; ici la signature ne sert que le temps de la livraison, et la rotation compense en partie.

### `relaxed` ou `simple`
Avant de calculer, on normalise le texte pour tolérer de petites retouches en route.

| | `simple` | `relaxed` |
|---|---|---|
| En-têtes | Aucune tolérance | Casse des noms, espaces répétés, lignes repliées |
| Corps | Lignes vides finales ignorées | Espaces répétés et en fin de ligne en plus |
| Emploi | Messages automatiques vers des destinataires directs | **Messagerie entre personnes** [S5] |

En pratique : `relaxed/relaxed`. Aucun des deux n'accepte un mot changé ou un pied de page ajouté.

### Que signer ?
La norme oblige à signer `From` et conseille tout ce qui est affiché ou qui agit sur la réponse : `Subject`, `Date`, `To`, `Cc`, `Reply-To`, `In-Reply-To`, `References`, les champs `List-*` et les en-têtes MIME. Ne pas signer ce qui change en route : `Return-Path`, `Received` [S5].

**Sur-signer.** Si un en-tête signé apparaît deux fois, c'est la **dernière** occurrence qui est vérifiée. Un relais malveillant peut donc ajouter un second `Subject` en haut du message : la signature reste valide, et la messagerie affiche peut-être le faux. La parade est d'écrire le nom **une fois de plus** dans `h=` qu'il n'existe dans le message : tout ajout casse alors la signature [S5]. Même méthode pour un `Reply-To` absent.

### Gérer les clés
| Étape | Règle |
|---|---|
| Nommer | Sélecteur daté (`s2026a`), jamais réutilisé pour une autre clé : on ne saurait plus distinguer une vieille signature d'une fausse [S5] |
| Répartir | **Une clé par service d'envoi** et par prestataire [S6] |
| Ranger | Clé privée lisible par le seul programme de signature [S6] |
| Tourner | Publier la nouvelle, attendre la durée de vie DNS, signer avec elle, garder l'ancienne quelques jours, la retirer |
| Révoquer | `p=` vide, tout de suite, en cas de vol ou de fin de contrat |

Chez un prestataire, préférer un **CNAME** vers son enregistrement : il change ses clés sans vous solliciter. Microsoft 365 fonctionne ainsi, avec deux sélecteurs, un actif et un en attente [S2]. En contrepartie, un CNAME oublié après la fin du contrat laisse au prestataire le droit de signer pour vous.

### Ce qui casse une signature
| Cause | Exemple |
|---|---|
| Liste de diffusion | Pied de page, préfixe `[liste]` dans l'objet |
| Passerelle de sécurité à la **sortie**, après la signature | Mention légale, liens réécrits |
| Antivirus à la réception, avant la vérification | Bannière « message externe » |
| Conversion de caractères | Accents réencodés |
| Clé mal recopiée | Guillemets, espace, chaîne coupée |

Règle : **signer en dernier à l'envoi, vérifier en premier à la réception**.

### ARC, pour les intermédiaires
**ARC** (RFC 8617, statut expérimental) permet à un relais de noter ce qu'il a constaté avant de modifier le message, et de signer cette note [S7]. Le destinataire peut en tenir compte s'il fait confiance au relais. Yahoo le demande à ceux qui transfèrent des messages [S8] ; la RFC 9989 constate en 2026 qu'aucune méthode de ce type ne s'est imposée [S9].

### Diagnostiquer
```bash
dig +short TXT s2026._domainkey.bon.test           # la clé publiée
opendkim-testkey -d bon.test -s s2026 -vvv         # publiée = privée ?
python3 -m dkim.dkimverify < message.eml           # vérifier un message enregistré
```
Enregistrer le message **brut** depuis la messagerie (« afficher l'original ») : un copier-coller ou un transfert le modifie et l'invalide.

| Symptôme | Piste |
|---|---|
| `dkim=none` | Service non configuré, ou message envoyé par un autre chemin |
| `body hash did not verify` | Corps modifié après la signature |
| `bad signature`, corps correct | En-tête modifié ou mauvaise clé |
| `no key`, `key not found` | Sélecteur absent du DNS |
| `dkim=pass` et `dmarc=fail` | `d=` est le domaine du prestataire |

## Risques et attaques
| Attaque | Mécanisme | Parade |
|---|---|---|
| **Vol de la clé privée** | Messages parfaitement signés à votre nom | Droits, une clé par service, révocation |
| **Rejeu** | Un message publicitaire obtenu signé une fois est renvoyé à des milliers de gens | Filtrer les envois, sur-signer, `x=` court, surveiller les volumes |
| Ajout à un message en `l=` | Tout ce qui suit la longueur indiquée est libre | **Jamais de `l=`** ; la norme conseille une extrême prudence [S5] |
| En-tête en double | Faux `Subject` ou `Reply-To` ajouté | Sur-signer |
| Clé RSA courte | Factorisation, puis signature | 2048 bits |
| CNAME ou clé d'un ancien prestataire | Il peut encore signer | Retrait à la fin du contrat |
| `t=y` oublié | La signature ne compte pas | Le retirer |
| Réponse DNS falsifiée | Clé de l'attaquant | DNSSEC |

Un compte volé reste le cas le plus simple pour un attaquant : le serveur signe ses messages comme les autres. DKIM ne remplace ni le second facteur, ni l'analyse décrite dans [[Hameconnage_traiter_un_signalement]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Signer tous les messages sortants | Essentiel | Recommandation | [S6] [S10] |
| `rsa-sha256` ; `rsa-sha1` interdit | Essentiel | Norme | [S1] |
| RSA 1024 bits au minimum, 2048 conseillés | Essentiel | Norme | [S1] |
| `d=` aligné sur le domaine du `From` | Essentiel | Norme | [S9] |
| Signature DKIM valide avant tout `p=reject` | Essentiel | Norme | [S9] |
| Pas de `l=` | Essentiel | Norme | [S5] |
| Signer `From`, `Subject`, `Date`, `To`, `Reply-To` et les en-têtes MIME | Essentiel | Norme | [S5] |
| Sur-signer `From`, `Subject` et `Reply-To` | Renforcé | Norme | [S5] |
| Une paire de clés par service et par tiers | Essentiel | Recommandation | [S6] |
| Clé privée lisible par le seul serveur d'envoi | Essentiel | Recommandation | [S6] |
| Rotation prévue et essayée | Renforcé | Recommandation | [S2] |
| Seconde signature Ed25519 | Élevé | Avis | — |
| DNSSEC sur la zone | Renforcé | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux jetable (root), sans donnée réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y bind9 bind9-dnsutils openssl python3 python3-dnspython python3-spf python3-dkim
mkdir -p ~/lab && cd ~/lab
```

**`dns.sh`**, petit serveur DNS local. Attention : il remplace `/etc/resolv.conf`, d'où la machine jetable.
```bash
# dns.sh fichier_de_zone : petit serveur DNS local pour la zone « test »
printf 'options { directory "%s"; listen-on { 127.0.0.1; }; listen-on-v6 { none; }; recursion no; pid-file none; session-keyfile none; };\ncontrols { };\nzone "test" { type primary; file "%s"; };\n' "$PWD" "$1" > named.conf
pkill named; named-checkzone -q test "$1" && named -c "$PWD/named.conf" -u root
echo "nameserver 127.0.0.1" > /etc/resolv.conf; sleep 1
```

**`zone_dkim.txt`** ; `@CLES@` sera remplacé par les clés produites
```text
$TTL 300
@ IN SOA ns.test. admin.test. 1 3600 600 86400 300
@ IN NS ns.test.
ns.test. IN A 127.0.0.1
@CLES@
; clé retirée volontairement : p= vide = révoquée
ancien._domainkey.bon.test. IN TXT "v=DKIM1; k=rsa; p="
```

**`cles.sh`**
```bash
# cles.sh : deux clés RSA et une clé Ed25519, publiées dans la zone DNS
pub() { base64 -w0 | sed -E 's/(.{200})/\1" "/g'; }
: > cles.txt
for n in 1024 2048; do
  openssl genrsa -traditional -out rsa$n.key $n 2>/dev/null
  echo "rsa$n._domainkey.bon.test. IN TXT \"v=DKIM1; k=rsa; p=$(openssl rsa -in rsa$n.key -pubout -outform DER 2>/dev/null | pub)\"" >> cles.txt
done
openssl genpkey -algorithm ed25519 -out ed.pem
openssl pkey -in ed.pem -outform DER | tail -c 32 | base64 -w0 > ed.key
echo "ed2026._domainkey.bon.test. IN TXT \"v=DKIM1; k=ed25519; p=$(openssl pkey -in ed.pem -pubout -outform DER | tail -c 32 | pub)\"" >> cles.txt
chmod 600 *.key ed.pem
sed -i -e '/@CLES@/{r cles.txt' -e 'd}' zone_dkim.txt
awk '{print $1}' cles.txt; wc -c rsa2048.key ed.key | head -2
```

**`essais_dkim.py`**
```python
# essais_dkim.py : signer un message, l'abîmer de plusieurs façons, vérifier
import dkim, re
MSG = (b"From: Compta <compta@bon.test>\r\nTo: achat@client.test\r\nSubject: Facture 118\r\n"
       b"Date: Mon, 07 Dec 2026 09:00:00 +0100\r\nMessage-ID: <118@bon.test>\r\n\r\n"
       b"Bonjour,\r\nLe compte a crediter reste FR76 0000.\r\n")
CLES = {s: open(f, "rb").read().strip() for s, f in {"rsa2048": "rsa2048.key", "rsa1024": "rsa1024.key", "ancien": "rsa2048.key", "ed2026": "ed.key"}.items()}
def signer(sel="rsa2048", canon=(b"relaxed", b"relaxed"), champs=(b"from", b"to", b"subject", b"date"), **k):
    algo = b"ed25519-sha256" if sel == "ed2026" else b"rsa-sha256"
    return dkim.sign(MSG, sel.encode(), b"bon.test", CLES[sel], canonicalize=canon, include_headers=list(champs), signature_algorithm=algo, **k) + MSG
def essai(nom, m):
    try: ok = dkim.verify(m)
    except dkim.DKIMException as e: ok = f"refusé ({e})"
    print(f"{nom:58} {ok if isinstance(ok, str) else 'VALIDE' if ok else 'invalide'}")
s = signer(); simple = signer(canon=(b"simple", b"simple"))
essai("1. message intact, RSA 2048", s)
essai("2. message intact, Ed25519", signer("ed2026"))
essai("3. un chiffre du compte bancaire change", s.replace(b"0000.", b"0001."))
essai("4. objet modifié", s.replace(b"Facture 118", b"Facture 119"))
essai("5. en-tête Received ajouté en route", b"Received: from relais.test\r\n" + s)
essai("6. pied de page ajouté par une liste", s + b"--\r\nListe achats\r\n")
essai("7. espaces en plus, relaxed", s.replace(b"Subject: Facture", b"Subject:   Facture").replace(b"Bonjour,", b"Bonjour,  "))
essai("8. les mêmes espaces, simple", simple.replace(b"Subject: Facture", b"Subject:   Facture").replace(b"Bonjour,", b"Bonjour,  "))
essai("9. signé avec une clé révoquée (p= vide)", signer("ancien"))
l = signer(length=True)
essai("10. texte ajouté à la fin, signature avec l=", l + b"\r\nNOUVEAU COMPTE : XX99 6666\r\n")
objet = b"Subject: URGENT nouveau compte bancaire\r\n"
essai("11. second Subject en tête, Subject signé une fois", objet + s)
sur = signer(champs=(b"from", b"from", b"to", b"subject", b"subject", b"date"))
essai("12. second Subject en tête, Subject sur-signé", objet + sur)
essai("13. message intact, sur-signé", sur)
h = re.sub(rb"\r\n\s+", b" ", s.split(b"\r\nFrom:")[0]).decode()
print("\n" + re.sub(r"(bh?=)(\S{12})\S+( \S+)*", r"\1\2...", h.replace("; ", ";\n  ")))
```

```bash
sh cles.sh
sh dns.sh zone_dkim.txt
python3 essais_dkim.py
```

Résultat obtenu (dates et empreintes varient) :
```text
1. message intact, RSA 2048                                VALIDE
2. message intact, Ed25519                                 VALIDE
3. un chiffre du compte bancaire change                    invalide
4. objet modifié                                           invalide
5. en-tête Received ajouté en route                        VALIDE
6. pied de page ajouté par une liste                       invalide
7. espaces en plus, relaxed                                VALIDE
8. les mêmes espaces, simple                               invalide
9. signé avec une clé révoquée (p= vide)                   invalide
10. texte ajouté à la fin, signature avec l=               VALIDE
11. second Subject en tête, Subject signé une fois         VALIDE
12. second Subject en tête, Subject sur-signé              invalide
13. message intact, sur-signé                              VALIDE

DKIM-Signature: v=1;
  a=rsa-sha256;
  c=relaxed/relaxed;
  d=bon.test;
  i=@bon.test;
  q=dns/txt;
  s=rsa2048;
  t=1798364091;
  h=from : to : subject : date;
  bh=UP+Xd+VMA8w7...
  b=jxxyLs9+GFd+...
```

| Lignes | Leçon |
|---|---|
| 3 et 4 | Le moindre caractère changé se voit |
| 5 et 6 | Un transfert simple passe, une liste de diffusion non |
| 7 et 8 | `relaxed` tolère les espaces, `simple` non |
| **10** | Avec `l=`, un faux compte bancaire est ajouté et la signature reste **valide** |
| **11 et 12** | Un second objet passe inaperçu, sauf si l'en-tête est sur-signé |

**Questions**
1. Un message frauduleux arrive avec `dkim=pass`. Quelle est la première balise à lire ?
2. Pourquoi publier la nouvelle clé avant de signer avec elle ?
3. Votre passerelle ajoute une mention légale en bas des messages. Où placer la signature ?

*Réponses :* 1. `d=` : la signature est peut-être celle du domaine du fraudeur. 2. Sinon les premiers messages cherchent une clé absente, ou une réponse négative gardée en cache. 3. Après la passerelle, sur le dernier serveur qui touche au message.

## Fiches liées
- [[SPF_autoriser_les_serveurs]]
- [[DMARC_deployer_jusqu_au_rejet]]
- [[SMTP_securite]]
- [[Durcir_Postfix]]
- [[Durcir_Exchange_Online]]
- [[Tailles_de_cles_et_algorithmes]]
- [[Hameconnage_traiter_un_signalement]]

## Sources
- [S1] *RFC 8301 - Cryptographic Algorithm and Key Usage Update to DKIM*, IETF, version RFC 8301, 2018-01 — https://www.rfc-editor.org/rfc/rfc8301.txt
- [S2] *How to use DKIM for email in your custom domain*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dkim-configure
- [S3] *RFC 8463 - A New Cryptographic Signature Method for DKIM*, IETF, version RFC 8463, 2018-09 — https://www.rfc-editor.org/rfc/rfc8463.txt
- [S4] *Email sender guidelines*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/a/answer/81126?hl=en
- [S5] *RFC 6376 - DomainKeys Identified Mail (DKIM) Signatures*, IETF, version RFC 6376, 2011-09 — https://www.rfc-editor.org/rfc/rfc6376.txt
- [S6] *SP 800-177 Rev. 1 - Trustworthy Email*, NIST, version Rev. 1, 2019-02 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
- [S7] *RFC 8617 - The Authenticated Received Chain (ARC) Protocol*, IETF, version RFC 8617, 2019-07 — https://www.rfc-editor.org/rfc/rfc8617.txt
- [S8] *Sender Best Practices*, Yahoo, version consultée le 2026-12-27, 2026-12-27 — https://senders.yahooinc.com/best-practices/
- [S9] *RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)*, IETF, version RFC 9989, 2026-05 — https://www.rfc-editor.org/rfc/rfc9989.txt
- [S10] *M365 Secure Configuration Baseline for Exchange Online (SCuBA)*, CISA, version branche main, consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
