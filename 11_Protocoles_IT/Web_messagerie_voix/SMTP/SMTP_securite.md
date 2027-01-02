---
id: SAV-11-028
titre: SMTP - sécurité
domaine: 11_Protocoles_IT
sous_domaine: Web_messagerie_voix/SMTP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)"
    organisme: IETF
    version: "RFC 9989"
    date: 2026-05
    url: https://www.rfc-editor.org/rfc/rfc9989.txt
  - titre: "RFC 7208 - Sender Policy Framework (SPF)"
    organisme: IETF
    version: "RFC 7208"
    date: 2014-04
    url: https://www.rfc-editor.org/rfc/rfc7208.txt
  - titre: "RFC 6376 - DomainKeys Identified Mail (DKIM) Signatures"
    organisme: IETF
    version: "RFC 6376"
    date: 2011-09
    url: https://www.rfc-editor.org/rfc/rfc6376.txt
  - titre: "RFC 8301 - Cryptographic Algorithm and Key Usage Update to DKIM"
    organisme: IETF
    version: "RFC 8301"
    date: 2018-01
    url: https://www.rfc-editor.org/rfc/rfc8301.txt
  - titre: "RFC 3207 - SMTP Service Extension for Secure SMTP over TLS"
    organisme: IETF
    version: "RFC 3207"
    date: 2002-02
    url: https://www.rfc-editor.org/rfc/rfc3207.txt
  - titre: "RFC 8461 - SMTP MTA Strict Transport Security (MTA-STS)"
    organisme: IETF
    version: "RFC 8461"
    date: 2018-09
    url: https://www.rfc-editor.org/rfc/rfc8461.txt
  - titre: "RFC 7672 - SMTP Security via Opportunistic DANE TLS"
    organisme: IETF
    version: "RFC 7672"
    date: 2015-10
    url: https://www.rfc-editor.org/rfc/rfc7672.txt
  - titre: "RFC 8460 - SMTP TLS Reporting"
    organisme: IETF
    version: "RFC 8460"
    date: 2018-09
    url: https://www.rfc-editor.org/rfc/rfc8460.txt
  - titre: "Email sender guidelines"
    organisme: Google
    version: "page consultée"
    date: 2026-12-26
    url: https://support.google.com/a/answer/81126?hl=en
  - titre: "SMTP Smuggling - Spoofing E-Mails Worldwide"
    organisme: SEC Consult
    version: "page consultée"
    date: 2023-12-18
    url: https://sec-consult.com/blog/detail/smtp-smuggling-spoofing-e-mails-worldwide/
  - titre: "SMTP Smuggling"
    organisme: Postfix
    version: "page consultée"
    date: 2026-12-26
    url: https://www.postfix.org/smtp-smuggling.html
  - titre: "Phishing (T1566)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1566/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SMTP : sécurité

## L'essentiel en 3 lignes
- Trois enregistrements DNS disent qui peut écrire en votre nom : **SPF** (adresses), **DKIM** (signature), **DMARC** (décision et rapports).
- DMARC a une **nouvelle norme depuis mai 2026**, la RFC 9989 : la balise `pct` disparaît, `np` et `t` arrivent [S1].
- Pour le trajet, **MTA-STS** ou **DANE** rendent TLS obligatoire entre serveurs.

## Fonctionnement
### Qui contrôle quoi ?

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| | SPF [S2] | DKIM [S3] | DMARC [S1] |
|---|---|---|---|
| Question | Cette adresse IP peut-elle envoyer ? | Le message est-il signé et intact ? | Le domaine **affiché** est-il celui qui a été validé ? |
| Domaine examiné | Enveloppe | Champ `d=` de la signature | **`From`** |
| Survit à un transfert | ❌ Non | ⚠️ En général oui | ⚠️ Si DKIM survit |
| Seul, protège l'affichage ? | ❌ **Non** | ❌ **Non** | ✅ Oui, avec l'un des deux |

DMARC réussit si SPF **ou** DKIM réussit **et** que le domaine validé correspond au `From` : c'est l'*alignement*.

### SPF
```dns
v=spf1 mx ip4:192.0.2.10 include:_spf.prestataire.test -all
```
| Élément | Effet |
|---|---|
| `mx`, `a`, `ip4`, `ip6` | Sources permises |
| `include:` | Reprend la liste d'un prestataire |
| `-all` | Tout le reste échoue |
| `~all` | Échec « mou » : simple indice |
| `+all` | **Autorise le monde entier** |
| `ptr` | Ne pas utiliser [S2] |

Limites : **un seul** enregistrement SPF, **10** termes provoquant une recherche DNS au plus [S2]. Au-delà, erreur permanente : chaque prestataire ajouté rapproche de la limite.

### DKIM
Le serveur signe des en-têtes et le corps ; la clé publique est dans le DNS : `<sélecteur>._domainkey.<domaine>`.

| Point | Règle |
|---|---|
| Algorithme | `rsa-sha1` **interdit** [S4] |
| Clé RSA | 1024 bits au minimum, **2048 conseillés** [S4] |
| Rotation | Nouveau sélecteur, puis retrait de l'ancien quelques jours après |
| Prestataires | **Une clé par prestataire**, chacun son sélecteur |

2048 bits est la valeur de la norme DKIM. Elle est inférieure à la recommandation générale de l'ANSSI pour RSA (voir [[Tailles_de_cles_et_algorithmes]]) ; une clé plus longue tient mal dans le DNS et n'est pas acceptée partout. La signature n'a besoin de tenir que le temps de la livraison, d'où l'intérêt de la rotation.

### DMARC, version RFC 9989
```dns
_dmarc.lab.test.  TXT  "v=DMARC1; p=quarantine; sp=reject; np=reject; rua=mailto:dmarc@lab.test"
```
| Balise [S1] | Rôle | |
|---|---|---|
| `p` | Politique du domaine : `none`, `quarantine`, `reject` | |
| `sp` | Politique des sous-domaines | |
| **`np`** | Sous-domaines **inexistants** | Nouveau |
| **`t=y`** | Mode essai : politique appliquée un cran plus bas | Nouveau |
| `psd` | Suffixe public | Nouveau |
| `rua`, `ruf` | Rapports quotidiens ; rapports d'échec | |
| `adkim`, `aspf` | Alignement souple (`r`) ou strict (`s`) | |
| ~~`pct`~~ | Pourcentage | **Retiré** |

Nouveau par rapport à la RFC 7489, qu'elle remplace : le domaine organisationnel se trouve en **remontant le DNS**, et non plus avec une liste de suffixes.

### Jusqu'à `p=reject` ? Deux positions
| Source | Position |
|---|---|
| RFC 9989 | Un domaine dont les utilisateurs écrivent à des **listes de diffusion** ne devrait pas publier `reject` ; sinon, au moins un mois en `none`, puis autant en `quarantine`. Il doit **signer en DKIM**, pas compter sur SPF seul [S1] |
| Google (envoi vers Gmail) | DMARC exigé au-delà de 5 000 messages par jour ; `none` suffit [S9] |

La norme demande aussi au serveur qui **reçoit** de ne pas rejeter un message sur le seul motif `p=reject` [S1]. *Avis* : viser `reject` pour les domaines qui n'envoient que des messages automatiques ou rien du tout ; décider au vu des rapports pour ceux des utilisateurs.

### Déployer sans rien casser
1. Inventorier tout ce qui envoie : messagerie, facturation, lettres d'information, copieurs, supervision.
2. Publier SPF et DKIM pour chacun.
3. `p=none` avec `rua` ; lire les rapports au moins un mois.
4. Corriger les sources légitimes en échec.
5. `quarantine` (au besoin avec `t=y`), puis `reject`.
6. **Domaines sans courriel** : `MX 0 .`, `v=spf1 -all`, `p=reject`, tout de suite.

### Chiffrer entre serveurs
Par défaut, `STARTTLS` sur le port 25 est **facultatif** : un intercepteur efface l'annonce et le message part en clair [S5].

| | MTA-STS [S6] | DANE [S7] |
|---|---|---|
| Repose sur | HTTPS et une autorité de certification | **DNSSEC** |
| Publication | `_mta-sts` en TXT et `https://mta-sts.<domaine>/.well-known/mta-sts.txt` | Enregistrement `TLSA` |
| Première connexion | Non protégée | Protégée |
| Étapes | `testing`, puis `enforce` | Directe |

**TLS-RPT** [S8] : `_smtp._tls` indique où recevoir les rapports d'échec. Le publier avant d'imposer.

### Le message caché dans un message (*SMTP smuggling*, fin 2023)
La fin d'un message est la suite `<CR><LF>.<CR><LF>`. Certains serveurs acceptaient d'autres fins de ligne : un message pouvait en contenir un **second**, qui profitait de la validation SPF du premier [S10]. Parade Postfix : `smtpd_forbid_bare_newline = normalize` [S11]. C'est la même famille d'erreur que les requêtes ambiguës de [[HTTP_securite]].

## Risques et attaques
| Attaque | Ce que font SPF, DKIM, DMARC | Complément |
|---|---|---|
| Votre domaine exact dans `From` | **Bloqué**, si politique appliquée | |
| Domaine ressemblant (`1ab.test`) | Rien | Surveillance des noms, bannière « externe » |
| Nom affiché trompeur, autre adresse | Rien | Filtrage, sensibilisation |
| **Compte réel volé** | Rien : le message est authentique | Second facteur, détection |
| Détournement de facture | Rien | **Rappel téléphonique** sur un numéro connu |
| Pièce jointe, lien [S12] | Rien | Analyse, blocage de formats |
| Prestataire compromis | Rien : il est autorisé | Sous-domaine séparé par prestataire |

DMARC réussi signifie « ce domaine a bien envoyé », **pas** « ce message est honnête ».

### À surveiller
| Signal | Source |
|---|---|
| Nouvelle source d'envoi en échec | Rapports `rua` |
| Règle de transfert automatique vers l'extérieur | Journal de messagerie |
| Volume d'envoi inhabituel d'un compte | Serveur d'envoi |
| Changement d'un enregistrement TXT | Suivi du DNS |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protéger la messagerie : analyse des pièces jointes, chiffrement des échanges, authentification (mesure 24) | Essentiel | Recommandation | [S13] |
| SPF unique, terminé par `-all` ou `~all` | Essentiel | Norme | [S2] |
| DKIM en RSA 2048 bits ou plus, une clé par prestataire | Essentiel | Norme | [S4] |
| DMARC avec rapports, puis politique appliquée | Essentiel | Norme | [S1] |
| Domaines sans courriel verrouillés | Essentiel | Avis | — |
| MTA-STS ou DANE | Renforcé | Norme | [S6] [S7] |
| Rapports TLS-RPT | Renforcé | Norme | [S8] |
| Fins de ligne non conformes refusées ou normalisées | Essentiel | Recommandation | [S11] |
| Second facteur sur toutes les boîtes | Essentiel | Avis | — |
| Retrait de `pct` des enregistrements existants | Renforcé | Norme | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y bind9 bind9-dnsutils openssl
mkdir -p ~/lab && cd ~/lab
```

**`zone_mail.txt`**
```text
$TTL 300
@ IN SOA ns.test. admin.test. 1 3600 600 86400 300
@ IN NS ns.test.
ns.test. IN A 127.0.0.1
; --- domaine soigné
bon.test. IN MX 10 mx.bon.test.
bon.test. IN TXT "v=spf1 mx ip4:192.0.2.10 -all"
s2026._domainkey.bon.test. IN TXT "v=DKIM1; k=rsa; p=@CLE2048@"
_dmarc.bon.test. IN TXT "v=DMARC1; p=reject; sp=reject; np=reject; rua=mailto:dmarc@bon.test"
_mta-sts.bon.test. IN TXT "v=STSv1; id=20260101"
_smtp._tls.bon.test. IN TXT "v=TLSRPTv1; rua=mailto:tls@bon.test"
; --- domaine négligé
faible.test. IN MX 10 mx.faible.test.
faible.test. IN TXT "v=spf1 include:a.faible.test ptr +all"
faible.test. IN TXT "v=spf1 mx ~all"
s1._domainkey.faible.test. IN TXT "v=DKIM1; k=rsa; p=@CLE1024@"
_dmarc.faible.test. IN TXT "v=DMARC1; p=none; pct=50"
; --- domaine qui n'envoie jamais de courriel
parking.test. IN MX 0 .
parking.test. IN TXT "v=spf1 -all"
_dmarc.parking.test. IN TXT "v=DMARC1; p=reject"
```

**`audit_mail.py`**
```python
# audit_mail.py serveur_dns domaine[:selecteur] ... : enregistrements de messagerie publiés
import base64, re, subprocess, sys
def dns(nom, typ):
    o = subprocess.run(["dig", "@" + sys.argv[1], "+short", nom, typ], capture_output=True, text=True).stdout
    return [re.sub(r'"\s*"', "", l).strip('"') for l in o.splitlines()]
def cle(b64): # taille du module RSA, lue dans la structure DER
    d = base64.b64decode(b64); i = d.index(b"\x02\x82") if b"\x02\x82" in d else d.index(b"\x02\x81")
    if d[i + 1] == 0x82: n = int.from_bytes(d[i + 2:i + 4], "big"); v = d[i + 4:i + 4 + n]
    else: n = d[i + 2]; v = d[i + 3:i + 3 + n]
    return int.from_bytes(v, "big").bit_length()
for arg in sys.argv[2:]:
    dom, _, sel = arg.partition(":"); a = []; muet = dns(dom, "MX") == ["0 ."]
    spf = [t for t in dns(dom, "TXT") if t.startswith("v=spf1")]
    if len(spf) != 1: a.append(f"SPF : {len(spf)} enregistrements, il en faut un seul")
    for s in spf:
        if "+all" in s or s.endswith(" all"): a.append("SPF : +all autorise le monde entier")
        if " ptr" in s: a.append("SPF : mécanisme ptr déconseillé")
        n = len(re.findall(r"\b(include|a|mx|ptr|exists|redirect)\b(?=[:=/ ]|$)", s))
        if n > 10: a.append(f"SPF : {n} recherches DNS, maximum 10")
    if not muet:
        d = " ".join(dns(f"{sel}._domainkey.{dom}", "TXT")); p = re.search(r"p=([A-Za-z0-9+/=]+)", d)
        if not p: a.append(f"DKIM : clé absente pour {sel}")
        elif cle(p[1]) < 2048: a.append(f"DKIM : clé de {cle(p[1])} bits")
        if not dns(f"_mta-sts.{dom}", "TXT"): a.append("MTA-STS absent")
        if not dns(f"_smtp._tls.{dom}", "TXT"): a.append("TLS-RPT absent")
    m = dict(x.strip().split("=", 1) for x in " ".join(dns(f"_dmarc.{dom}", "TXT")).split(";") if "=" in x)
    if not m: a.append("DMARC absent")
    else:
        if m.get("p") == "none": a.append("DMARC : p=none, simple observation")
        if "pct" in m: a.append("DMARC : pct retiré par la RFC 9989")
        if "rua" not in m and not muet: a.append("DMARC : aucun rapport demandé (rua)")
    print(f"{dom}{' (sans courriel)' if muet else ''}"); print("\n".join("  - " + x for x in a) or "  - rien à signaler")
```

```bash
for n in 1024 2048; do openssl genrsa -out d$n.key $n 2>/dev/null; k=$(openssl rsa -in d$n.key -pubout -outform DER 2>/dev/null | base64 -w0); sed -i "s|@CLE$n@|${k:0:200}\" \"${k:200}|" zone_mail.txt; done
printf 'options { directory "%s"; listen-on { 127.0.0.1; }; listen-on-v6 { none; }; recursion no; pid-file none; session-keyfile none; };\ncontrols { };\nzone "test" { type primary; file "zone_mail.txt"; };\n' $PWD > named.conf
named-checkzone -q test zone_mail.txt && named -c $PWD/named.conf -u root; sleep 1
python3 audit_mail.py 127.0.0.1 bon.test:s2026 faible.test:s1 parking.test
```

Résultat obtenu :
```text
bon.test
  - rien à signaler
faible.test
  - SPF : 2 enregistrements, il en faut un seul
  - SPF : +all autorise le monde entier
  - SPF : mécanisme ptr déconseillé
  - DKIM : clé de 1024 bits
  - MTA-STS absent
  - TLS-RPT absent
  - DMARC : p=none, simple observation
  - DMARC : pct retiré par la RFC 9989
  - DMARC : aucun rapport demandé (rua)
parking.test (sans courriel)
  - rien à signaler
```

`audit_mail.py` ne suit pas les `include` : pour les 10 recherches de SPF, il compte le premier niveau seulement.

Sur **votre** domaine : `python3 audit_mail.py <votre-resolveur> votre-domaine:selecteur`. Le sélecteur se lit dans l'en-tête `DKIM-Signature` (`s=`) d'un message envoyé.

**Questions**
1. `faible.test` a deux enregistrements SPF. Lequel compte ?
2. Pourquoi verrouiller `parking.test`, qui n'envoie rien ?
3. Un message frauduleux passe DMARC. Est-ce une panne ?

*Réponses :* 1. Aucun : le résultat est une erreur permanente. 2. Un domaine oublié est idéal pour usurper votre nom. 3. Non : il vient d'un domaine qui s'authentifie correctement, celui du fraudeur ou d'un compte volé.

## Fiches liées
- [[Hameconnage_traiter_un_signalement]]
- [[SMTP_fonctionnement]]
- [[IMAP_et_POP3]]
- [[DNS_fonctionnement]]
- [[HTTP_securite]]
- [[Tailles_de_cles_et_algorithmes]]
- [[SPF_autoriser_les_serveurs]]
- [[DKIM_signer_les_messages]]
- [[DMARC_deployer_jusqu_au_rejet]]
- [[Durcir_Postfix]]
- [[Durcir_Exchange_Online]]

## Sources
- [S1] *RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)*, IETF, version RFC 9989, 2026-05 — https://www.rfc-editor.org/rfc/rfc9989.txt
- [S2] *RFC 7208 - Sender Policy Framework (SPF)*, IETF, version RFC 7208, 2014-04 — https://www.rfc-editor.org/rfc/rfc7208.txt
- [S3] *RFC 6376 - DomainKeys Identified Mail (DKIM) Signatures*, IETF, version RFC 6376, 2011-09 — https://www.rfc-editor.org/rfc/rfc6376.txt
- [S4] *RFC 8301 - Cryptographic Algorithm and Key Usage Update to DKIM*, IETF, version RFC 8301, 2018-01 — https://www.rfc-editor.org/rfc/rfc8301.txt
- [S5] *RFC 3207 - SMTP Service Extension for Secure SMTP over TLS*, IETF, version RFC 3207, 2002-02 — https://www.rfc-editor.org/rfc/rfc3207.txt
- [S6] *RFC 8461 - SMTP MTA Strict Transport Security (MTA-STS)*, IETF, version RFC 8461, 2018-09 — https://www.rfc-editor.org/rfc/rfc8461.txt
- [S7] *RFC 7672 - SMTP Security via Opportunistic DANE TLS*, IETF, version RFC 7672, 2015-10 — https://www.rfc-editor.org/rfc/rfc7672.txt
- [S8] *RFC 8460 - SMTP TLS Reporting*, IETF, version RFC 8460, 2018-09 — https://www.rfc-editor.org/rfc/rfc8460.txt
- [S9] *Email sender guidelines*, Google, version page consultée, 2026-12-26 — https://support.google.com/a/answer/81126?hl=en
- [S10] *SMTP Smuggling - Spoofing E-Mails Worldwide*, SEC Consult, version page consultée, 2023-12-18 — https://sec-consult.com/blog/detail/smtp-smuggling-spoofing-e-mails-worldwide/
- [S11] *SMTP Smuggling*, Postfix, version page consultée, 2026-12-26 — https://www.postfix.org/smtp-smuggling.html
- [S12] *Phishing (T1566)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1566/
- [S13] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
