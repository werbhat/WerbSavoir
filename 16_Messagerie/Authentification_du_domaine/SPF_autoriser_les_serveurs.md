---
id: SAV-16-001
titre: SPF - autoriser les serveurs d'envoi
domaine: 16_Messagerie
sous_domaine: Authentification_du_domaine
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "RFC 7208 - Sender Policy Framework (SPF)"
    organisme: IETF
    version: "RFC 7208"
    date: 2014-04
    url: https://www.rfc-editor.org/rfc/rfc7208.txt
  - titre: "Set up SPF to identify valid email sources for your Microsoft 365 domain"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/email-authentication-spf-configure
  - titre: "RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)"
    organisme: IETF
    version: "RFC 9989"
    date: 2026-05
    url: https://www.rfc-editor.org/rfc/rfc9989.txt
  - titre: "Introducing more control over Direct Send in Exchange Online"
    organisme: Microsoft
    version: "billet du 2025-04-28, mis à jour le 2026-11-16"
    date: 2025-04-28
    url: https://techcommunity.microsoft.com/blog/exchange/introducing-more-control-over-direct-send-in-exchange-online/4408790
  - titre: "M365 Secure Configuration Baseline for Exchange Online (SCuBA)"
    organisme: CISA
    version: "branche main, consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "SP 800-177 Rev. 1 - Trustworthy Email"
    organisme: NIST
    version: "Rev. 1"
    date: 2019-02
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
  - titre: "Email sender guidelines"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/a/answer/81126?hl=en
  - titre: "Sender Best Practices"
    organisme: Yahoo
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://senders.yahooinc.com/best-practices/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SPF : autoriser les serveurs d'envoi

## L'essentiel en 3 lignes
- **SPF** (*Sender Policy Framework*) publie dans le DNS la liste des serveurs autorisés à envoyer au nom d'un domaine.
- Il contrôle l'**enveloppe** (`MAIL FROM`), jamais l'adresse affichée : seul, il n'empêche pas une usurpation visible. Il faut [[DMARC_deployer_jusqu_au_rejet|DMARC]] pour relier les deux.
- Pièges principaux : plus de **10 recherches DNS**, deux enregistrements pour le même nom, `+all`, et les transferts de messages qui font échouer SPF.

## Fonctionnement
### Ce que vérifie le serveur qui reçoit
```text
Serveur 203.0.113.9 ── MAIL FROM:<x@bon.test> ──► serveur du destinataire
                                                     │ TXT de bon.test ?
                                                     ▼
                               "v=spf1 mx include:_spf.presta.test -all"
                                                     │ 203.0.113.9 est-elle dans la liste ?
                                                     ▼
                                                 pass / fail / ...
```
Trois informations entrent dans le calcul : l'**adresse IP** du serveur qui se connecte, le **domaine** de l'enveloppe, et l'expéditeur complet. Si l'enveloppe est vide (`MAIL FROM:<>`, cas des messages d'erreur), le nom annoncé dans `HELO` sert de domaine [S1]. D'où l'intérêt de publier aussi un SPF pour le nom du serveur lui-même.

L'adresse IP est difficile à falsifier, car une connexion TCP doit s'établir dans les deux sens. C'est ce qui donne sa valeur au contrôle.

### Lire un enregistrement
Un enregistrement est une suite de termes lue **de gauche à droite** ; le premier qui correspond décide.

**Légende** : ✅ non · ⚠️ oui, à compter

| Mécanisme | Correspond si l'adresse… | Coûte une recherche DNS |
|---|---|---|
| `ip4:192.0.2.32/28`, `ip6:` | est dans la plage | ✅ Non |
| `a`, `a:nom` | est celle du nom (A ou AAAA) | ⚠️ **Oui** |
| `mx`, `mx:nom` | est celle d'un serveur de réception du domaine | ⚠️ **Oui** |
| `include:nom` | obtient `pass` avec le SPF de ce nom | ⚠️ **Oui**, plus celles qu'il contient |
| `exists:nom` | fait exister ce nom (avec macros) | ⚠️ **Oui** |
| `ptr` | a un nom inverse dans le domaine | ⚠️ **Oui** ; inutile et peu fiable d'après la norme [S1] |
| `all` | toujours | ✅ Non |

| Préfixe | Résultat | Sens |
|---|---|---|
| `+` (par défaut) | `pass` | Autorisé |
| `-` | `fail` | Non autorisé, affirmation nette |
| `~` | `softfail` | Probablement non autorisé, affirmation faible |
| `?` | `neutral` | Le domaine ne se prononce pas |

Deux autres termes, dits modificateurs, s'écrivent avec `=` :
- `redirect=nom` : utilise la politique d'un autre domaine **si rien n'a correspondu**. Il est ignoré dès qu'un `all` figure dans l'enregistrement [S1]. Pratique pour gérer plusieurs domaines depuis un seul endroit.
- `exp=nom` : texte d'explication renvoyé en cas de refus.

### `include` ne recopie pas
Malgré son nom, `include:` ne copie pas l'enregistrement d'un prestataire. Il pose une question : « ce serveur obtient-il `pass` chez lui ? ». Si oui, le terme correspond. Si la réponse est `fail`, `softfail` ou `neutral`, on continue simplement avec le terme suivant. Le `~all` du prestataire n'a donc aucun effet chez vous ; c'est **votre** `all` qui conclut.

En revanche, si le nom inclus n'a pas de SPF du tout, le résultat est une **erreur permanente** pour l'ensemble [S1]. Un prestataire qui disparaît peut ainsi casser votre SPF.

### Les sept résultats
| Résultat | Cause | Que faire |
|---|---|---|
| `pass` | Adresse autorisée | |
| `fail` | `-all` atteint | Voir si la source est légitime |
| `softfail` | `~all` atteint | Idem |
| `neutral` | `?all`, ou aucun `all` | Terminer l'enregistrement |
| `none` | Aucun enregistrement | Publier |
| `temperror` | Panne DNS passagère | Réessayer |
| **`permerror`** | Enregistrement invalide | **Corriger le DNS**, SPF ne protège plus rien |

### La limite des 10 recherches
Pour ménager le DNS, la norme limite à **10** le nombre total de termes provoquant une recherche, en comptant ceux qui se trouvent dans les `include`. Au-delà : `permerror`. Deux autres limites existent : 10 adresses au plus par terme `mx`, et 2 recherches sans réponse au plus, valeur conseillée [S1].

Le piège est que chaque outil semble innocent : un `include` de messagerie, un pour la gestion commerciale, un pour les lettres d'information, un pour la paie. Chacun en cache plusieurs autres.

Autre surprise, montrée dans l'exercice : l'évaluation s'arrête au premier terme qui correspond. Le même enregistrement donne donc `pass` pour le serveur cité en premier et `permerror` pour celui cité en dernier. **Le défaut n'apparaît que pour certains envois.**

Pour redescendre sous 10, dans cet ordre :
1. **Retirer** les services qui ne sont plus utilisés.
2. Retirer les `a` et `mx` inutiles : un serveur de réception n'envoie pas forcément.
3. Donner un **sous-domaine** à chaque service d'envoi (`lettres.bon.test`), avec son propre SPF et ses 10 recherches. Microsoft le conseille aussi pour les services que l'on ne maîtrise pas [S2].
4. Remplacer un `include` par des plages `ip4:` seulement si le prestataire garantit qu'elles sont fixes. Le faire automatiquement (« aplatissement ») crée une dépendance de plus : une liste périmée refuse des messages légitimes.

### `-all` ou `~all` ? Les positions divergent
| Source | Position |
|---|---|
| RFC 9989 (DMARC) | `-all` peut faire rejeter un message **avant** l'examen de DKIM et DMARC ; ce rejet n'apparaît dans aucun rapport. À savoir avant de choisir [S3] |
| Microsoft, documentation | `-all` recommandé, avec DKIM et DMARC [S2] |
| Microsoft, équipe Exchange | `~all` recommandé, car certains acheminements légitimes échouent [S4] |
| CISA (administration américaine) | L'un ou l'autre convient [S5] |

*Avis* : `~all` pendant l'inventaire et pour un domaine utilisé par des personnes, dès lors que DMARC applique une politique ; `-all` pour un domaine qui n'envoie rien ou dont tous les envois sont connus. Pour DMARC, les deux comptent de la même façon : ce n'est pas un `pass`.

### Pourquoi SPF casse lors d'un transfert
Une adresse d'ancien élève ou d'association renvoie souvent les messages vers une autre boîte. Le serveur qui transfère se connecte avec **sa** propre adresse IP, absente de votre SPF : le résultat est `fail`, alors que le message est honnête. Certains relais réécrivent l'enveloppe à leur nom : SPF réussit alors, mais pour **leur** domaine, ce qui ne sert plus à DMARC. C'est pour cela qu'il faut aussi [[DKIM_signer_les_messages|signer avec DKIM]].

### Domaines et sous-domaines
SPF ne s'hérite **pas**. Le SPF de `bon.test` ne dit rien de `www.bon.test` ou de `compta.bon.test`, qui obtiennent `none`. Pour ces noms, c'est la politique `sp` ou `np` de DMARC qui protège.

### Mettre en place, étape par étape
1. **Lister tout ce qui envoie** : messagerie, site web, facturation, paie, lettres d'information, copieurs, supervision, billetterie. Les rapports DMARC révéleront les oublis.
2. Demander à chaque prestataire son `include` **et** s'il permet d'utiliser votre domaine dans l'enveloppe.
3. Écrire l'enregistrement, les sources les plus utilisées en premier.
4. Compter les recherches (script ci-dessous).
5. Vérifier qu'il n'existe **aucun autre** enregistrement `v=spf1` pour le même nom : ajouter un second enregistrement est l'erreur la plus courante.
6. Publier avec une durée de vie courte (300 s), tester, puis l'allonger.
7. Traiter les domaines sans courriel : `v=spf1 -all`.
8. Relire l'enregistrement une fois par an et à chaque fin de contrat.

### Diagnostiquer
```bash
dig +short TXT bon.test | grep spf1          # un seul résultat attendu
dig +short TXT _spf.presta.test              # suivre chaque include
```
Dans un message reçu, chercher la ligne écrite par **votre** serveur :
```text
Authentication-Results: mx.client.test; spf=fail smtp.mailfrom=bon.test
Received-SPF: Fail (client-ip=203.0.113.200; envelope-from=x@bon.test)
```

| Symptôme | Cause probable |
|---|---|
| `permerror` pour certains envois seulement | Plus de 10 recherches |
| `permerror` pour tous | Deux enregistrements, faute de frappe, `include` disparu |
| `none` alors que le SPF existe | Il est publié sur le domaine, l'enveloppe utilise un sous-domaine |
| `pass`, mais DMARC échoue | L'enveloppe est au nom du prestataire |
| `fail` chez un seul destinataire | Transfert de messages |

## Risques et attaques
| Attaque ou erreur | Mécanisme | Parade |
|---|---|---|
| Usurper l'adresse affichée | L'enveloppe utilise le domaine de l'attaquant : SPF réussit | DMARC |
| `+all` ou plage immense | Tout serveur est autorisé | Plages exactes |
| **Prestataire partagé** | Un autre client du même service envoie depuis les mêmes adresses | Service qui vérifie la propriété des domaines ; préfixe `?` ; DKIM |
| `include` abandonné | Le domaine du prestataire expire et quelqu'un le rachète : il décide qui peut envoyer pour vous | Revue annuelle |
| Adresse en nuage rendue | L'adresse `ip4:` est réattribuée à un inconnu | La retirer avant de rendre la machine |
| Compte DNS volé | L'attaquant s'ajoute à la liste | Second facteur, alerte de modification |
| Réponse DNS falsifiée | Politique remplacée | DNSSEC |

Pour un service partagé dont on ne peut pas se passer, la RFC 9989 propose le préfixe `?` devant son `include` : le résultat devient `neutral`, et cette source ne peut plus faire réussir DMARC par SPF [S3]. Elle doit alors signer avec DKIM.

Une adresse abandonnée est un risque discret : voir [[Moindre_privilege_et_separation_des_taches]]. Un SPF est une liste de droits, et comme toute liste de droits, elle se périme.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentifier les messages envoyés avec SPF, DKIM et DMARC | Essentiel | Recommandation | [S6] [S7] |
| Un seul enregistrement `v=spf1` par nom | Essentiel | Norme | [S1] |
| 10 recherches DNS au plus, `include` compris | Essentiel | Norme | [S1] |
| Terminer par `-all` ou `~all` | Essentiel | Recommandation | [S5] [S2] |
| Ne pas utiliser `ptr` | Essentiel | Norme | [S1] |
| `v=spf1 -all` pour les domaines sans courriel | Essentiel | Recommandation | [S2] |
| SPF ou DKIM exigé par Gmail et Yahoo ; les deux pour les envois en nombre | Essentiel | Norme | [S8] [S9] |
| Un sous-domaine par service d'envoi externe | Renforcé | Recommandation | [S2] |
| Ne pas compter sur SPF seul avec `p=reject` | Essentiel | Norme | [S3] |
| DNSSEC sur la zone | Renforcé | Recommandation | [S7] |
| Revue annuelle des sources autorisées | Essentiel | Recommandation | [S3] |

« Norme » désigne aussi ici les conditions imposées par un grand hébergeur de messagerie à ceux qui lui écrivent.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux jetable (root), sans donnée réelle. Tous les domaines en `.test` et toutes les adresses sont réservés à la documentation.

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

**`zone_spf.txt`**
```text
$TTL 300
@ IN SOA ns.test. admin.test. 1 3600 600 86400 300
@ IN NS ns.test.
ns.test. IN A 127.0.0.1
; --- le domaine qui envoie, et son prestataire
bon.test.            IN MX 10 mx.bon.test.
mx.bon.test.         IN A 192.0.2.25
bon.test.            IN TXT "v=spf1 mx ip4:192.0.2.32/28 include:_spf.presta.test -all"
_spf.presta.test.    IN TXT "v=spf1 ip4:198.51.100.0/24 ~all"
mou.test.            IN TXT "v=spf1 ip4:192.0.2.25 ~all"
; --- politique commune à plusieurs domaines
filiale.test.        IN TXT "v=spf1 redirect=bon.test"
piege.test.          IN TXT "v=spf1 ?all redirect=bon.test"
; --- erreurs classiques
double.test.         IN TXT "v=spf1 mx -all"
double.test.         IN TXT "v=spf1 include:_spf.presta.test -all"
include-seul.test.   IN TXT "v=spf1 include:absent.test -all"
; --- trop de recherches DNS : chaque outil semble innocent
gros.test.           IN TXT "v=spf1 mx a include:_spf.crm.test include:_spf.lettres.test include:_spf.paie.test -all"
gros.test.           IN MX 10 mx.bon.test.
gros.test.           IN A 192.0.2.80
_spf.crm.test.       IN TXT "v=spf1 include:_a.crm.test include:_b.crm.test ~all"
_a.crm.test.         IN TXT "v=spf1 ip4:203.0.113.0/28 ~all"
_b.crm.test.         IN TXT "v=spf1 ip4:203.0.113.16/28 ~all"
_spf.lettres.test.   IN TXT "v=spf1 include:_a.lettres.test include:_b.lettres.test ~all"
_a.lettres.test.     IN TXT "v=spf1 ip4:203.0.113.32/28 ~all"
_b.lettres.test.     IN TXT "v=spf1 a:envoi.lettres.test ~all"
envoi.lettres.test.  IN A 203.0.113.50
_spf.paie.test.      IN TXT "v=spf1 a:paie.test mx:paie.test ip4:203.0.113.99 ~all"
paie.test.           IN A 203.0.113.64
paie.test.           IN MX 10 envoi.lettres.test.
; --- plus rien n'est envoyé depuis ce domaine
parking.test.        IN TXT "v=spf1 -all"
```

**`essais_spf.py`**
```python
# essais_spf.py : résultat SPF pour des couples (adresse IP, domaine d'enveloppe)
import spf
ESSAIS = [
    ("192.0.2.25",   "bon.test",          "serveur du domaine (mx)"),
    ("198.51.100.7", "bon.test",          "prestataire autorisé (include)"),
    ("203.0.113.200", "bon.test",         "inconnu, politique -all"),
    ("203.0.113.200", "mou.test",         "inconnu, politique ~all"),
    ("192.0.2.25",   "www.bon.test",      "sous-domaine sans enregistrement"),
    ("192.0.2.25",   "filiale.test",      "redirect vers bon.test"),
    ("203.0.113.200", "piege.test",       "redirect placé avec un all"),
    ("192.0.2.25",   "double.test",       "deux enregistrements"),
    ("192.0.2.25",   "include-seul.test", "include d'un domaine sans SPF"),
    ("192.0.2.80",   "gros.test",         "autorisé dès le mécanisme a"),
    ("203.0.113.99", "gros.test",         "autorisé, mais tout au bout"),
    ("192.0.2.25",   "parking.test",      "domaine sans courriel"),
]
for ip, dom, note in ESSAIS:
    res, msg = spf.check2(i=ip, s="x@" + dom, h="mail." + dom)
    print(f"{ip:14} {dom:18} {res:9} {note}")
    if res == "permerror": print(" " * 34 + "-> " + msg)
```

**`compte_spf.py`**
```python
# compte_spf.py domaine ... : déplie un SPF et compte les termes qui provoquent une recherche DNS (10 au plus)
import re, sys
import dns.resolver
def txt(nom):
    try: r = dns.resolver.resolve(nom, "TXT")
    except (dns.resolver.NXDOMAIN, dns.resolver.NoAnswer): return []
    t = ["".join(s.decode() for s in x.strings) for x in r]
    return [x for x in t if x.lower().split(" ")[0] == "v=spf1"]
def deplier(dom, prof=0, vus=()):
    recs, n = txt(dom), 0
    print("  " * prof + dom + " : " + (" || ".join(recs) or "AUCUN SPF"))
    if len(recs) != 1 or dom in vus: return 0
    tout = re.search(r"[ +?~-]all\b", recs[0])
    for t in recs[0].split()[1:]:
        m = re.match(r"[+?~-]?(include|a|mx|ptr|exists)(?:[:/](.*))?$", t) or re.match(r"(redirect)=(.*)$", t)
        if not m or (m[1] == "redirect" and tout): continue
        n += 1
        if m[1] in ("include", "redirect"): n += deplier(m[2], prof + 1, (*vus, dom))
    return n
for d in sys.argv[1:]:
    n = deplier(d)
    print(f"=> {d} : {n} recherches sur 10" + (" : DÉPASSÉ, erreur permanente" if n > 10 else "") + "\n")
```

```bash
sh dns.sh zone_spf.txt
python3 essais_spf.py
python3 compte_spf.py bon.test gros.test
```

Résultat obtenu :
```text
192.0.2.25     bon.test           pass      serveur du domaine (mx)
198.51.100.7   bon.test           pass      prestataire autorisé (include)
203.0.113.200  bon.test           fail      inconnu, politique -all
203.0.113.200  mou.test           softfail  inconnu, politique ~all
192.0.2.25     www.bon.test       none      sous-domaine sans enregistrement
192.0.2.25     filiale.test       pass      redirect vers bon.test
203.0.113.200  piege.test         neutral   redirect placé avec un all
192.0.2.25     double.test        permerror deux enregistrements
                                  -> SPF Permanent Error: Two or more type TXT spf records found.
192.0.2.25     include-seul.test  permerror include d'un domaine sans SPF
                                  -> SPF Permanent Error: No valid SPF record for included domain: absent.test: include:absent.test
192.0.2.80     gros.test          pass      autorisé dès le mécanisme a
203.0.113.99   gros.test          permerror autorisé, mais tout au bout
                                  -> SPF Permanent Error: Too many DNS lookups
192.0.2.25     parking.test       fail      domaine sans courriel

bon.test : v=spf1 mx ip4:192.0.2.32/28 include:_spf.presta.test -all
  _spf.presta.test : v=spf1 ip4:198.51.100.0/24 ~all
=> bon.test : 2 recherches sur 10

gros.test : v=spf1 mx a include:_spf.crm.test include:_spf.lettres.test include:_spf.paie.test -all
  _spf.crm.test : v=spf1 include:_a.crm.test include:_b.crm.test ~all
    _a.crm.test : v=spf1 ip4:203.0.113.0/28 ~all
    _b.crm.test : v=spf1 ip4:203.0.113.16/28 ~all
  _spf.lettres.test : v=spf1 include:_a.lettres.test include:_b.lettres.test ~all
    _a.lettres.test : v=spf1 ip4:203.0.113.32/28 ~all
    _b.lettres.test : v=spf1 a:envoi.lettres.test ~all
  _spf.paie.test : v=spf1 a:paie.test mx:paie.test ip4:203.0.113.99 ~all
=> gros.test : 12 recherches sur 10 : DÉPASSÉ, erreur permanente
```

Les deux lignes de `gros.test` sont à comparer : même enregistrement, deux adresses autorisées, un `pass` et un `permerror`.

Le compteur additionne **tous** les termes, donc le pire cas. Sur un domaine réel, il s'utilise tel quel, avec le DNS habituel de la machine.

**Questions**
1. Pourquoi `piege.test` donne-t-il `neutral` et non le résultat de `bon.test` ?
2. Le prestataire de `bon.test` termine son SPF par `~all`. Un inconnu obtient pourtant `fail`. Pourquoi ?
3. Comment ramener `gros.test` sous la limite sans perdre de service ?

*Réponses :* 1. Un `all` est présent : `redirect` est ignoré. 2. `include` ne retient que le `pass` ; c'est le `-all` de `bon.test` qui conclut. 3. Déplacer les lettres d'information et la paie sur des sous-domaines, chacun avec son SPF.

## Fiches liées
- [[DKIM_signer_les_messages]]
- [[DMARC_deployer_jusqu_au_rejet]]
- [[SMTP_fonctionnement]]
- [[SMTP_securite]]
- [[DNS_fonctionnement]]
- [[Durcir_Postfix]]
- [[Durcir_Exchange_Online]]

## Sources
- [S1] *RFC 7208 - Sender Policy Framework (SPF)*, IETF, version RFC 7208, 2014-04 — https://www.rfc-editor.org/rfc/rfc7208.txt
- [S2] *Set up SPF to identify valid email sources for your Microsoft 365 domain*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/email-authentication-spf-configure
- [S3] *RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)*, IETF, version RFC 9989, 2026-05 — https://www.rfc-editor.org/rfc/rfc9989.txt
- [S4] *Introducing more control over Direct Send in Exchange Online*, Microsoft, version billet du 2025-04-28, mis à jour le 2026-11-16, 2025-04-28 — https://techcommunity.microsoft.com/blog/exchange/introducing-more-control-over-direct-send-in-exchange-online/4408790
- [S5] *M365 Secure Configuration Baseline for Exchange Online (SCuBA)*, CISA, version branche main, consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S7] *SP 800-177 Rev. 1 - Trustworthy Email*, NIST, version Rev. 1, 2019-02 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
- [S8] *Email sender guidelines*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/a/answer/81126?hl=en
- [S9] *Sender Best Practices*, Yahoo, version consultée le 2026-12-27, 2026-12-27 — https://senders.yahooinc.com/best-practices/
