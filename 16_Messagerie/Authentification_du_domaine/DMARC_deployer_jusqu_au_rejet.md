---
id: SAV-16-003
titre: DMARC - déployer jusqu'au rejet
domaine: 16_Messagerie
sous_domaine: Authentification_du_domaine
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)"
    organisme: IETF
    version: "RFC 9989"
    date: 2026-05
    url: https://www.rfc-editor.org/rfc/rfc9989.txt
  - titre: "RFC 9990 - DMARC Aggregate Reporting"
    organisme: IETF
    version: "RFC 9990"
    date: 2026-05
    url: https://www.rfc-editor.org/rfc/rfc9990.txt
  - titre: "Set up DMARC to validate email in Microsoft 365"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure
  - titre: "M365 Secure Configuration Baseline for Exchange Online (SCuBA)"
    organisme: CISA
    version: "branche main, consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
  - titre: "Recommendations for Microsoft 365 security settings"
    organisme: Microsoft
    version: "page du 2026-08-10"
    date: 2026-08-10
    url: https://learn.microsoft.com/en-us/defender-office-365/recommended-settings-for-eop-and-office365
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
  - titre: "SP 800-177 Rev. 1 - Trustworthy Email"
    organisme: NIST
    version: "Rev. 1"
    date: 2019-02
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DMARC : déployer jusqu'au rejet

## L'essentiel en 3 lignes
- **DMARC** vérifie que le domaine **affiché** dans `From` est bien celui que SPF ou DKIM a validé, dit quoi faire sinon, et demande des rapports.
- La norme a changé en **mai 2026** : RFC 9989 (mécanisme), 9990 (rapports quotidiens) et 9991 (rapports d'échec) remplacent la RFC 7489 [S1].
- La méthode sûre : observer avec `p=none`, corriger chaque source, passer en `quarantine`, puis en `reject`. Sauter l'observation fait perdre de vrais messages.

## Fonctionnement
### Le maillon qui manquait

**Légende** : ✅ oui · ❌ non

| Contrôle | Domaine vérifié | Vu par le lecteur ? |
|---|---|---|
| [[SPF_autoriser_les_serveurs]] | Enveloppe, `MAIL FROM` | ❌ Non |
| [[DKIM_signer_les_messages]] | `d=` de la signature | ❌ Non |
| **DMARC** | **`From`** | ✅ **Oui** |

Un fraudeur peut réussir SPF et DKIM avec **son** domaine tout en affichant le vôtre. DMARC demande que le domaine validé et le domaine affiché soient **alignés**. Il suffit que l'un des deux contrôles réussisse et soit aligné.

### L'alignement
| Mode | Condition | `From` en `bon.test`, signature `d=lettres.bon.test` |
|---|---|---|
| Souple, `r` (par défaut) | Même domaine d'organisation | Aligné |
| Strict, `s` | Domaines identiques | Non aligné |

Le mode souple convient presque toujours. Le strict se justifie si des sous-domaines sont confiés à des tiers en qui vous n'avez pas toute confiance.

### Trouver la politique : la remontée du DNS
Le serveur qui reçoit cherche `_dmarc.<domaine du From>`. S'il ne trouve rien, il **remonte** d'un niveau à la fois. C'est la nouveauté de la RFC 9989 ; avant, on s'appuyait sur une liste publique de suffixes, que chacun tenait plus ou moins à jour.

```text
From: x@a.compta.bon.test
  _dmarc.a.compta.bon.test   rien
  _dmarc.compta.bon.test     rien
  _dmarc.bon.test            "v=DMARC1; p=reject; ..."   ◄── politique retenue (sp ou np)
  _dmarc.test                rien
```
Huit requêtes au plus, pour qu'un nom à rallonge ne serve pas à saturer le DNS. Sur le chemin, une balise `psd=n` arrête la recherche : ce domaine est sa propre organisation. Utile pour une filiale autonome [S1].

Les serveurs mettront du temps à changer. Un rapport récent l'indique dans `discovery_method` : `treewalk` pour la nouvelle méthode, `psl` pour l'ancienne [S2]. Publier un enregistrement au domaine principal et à chaque sous-domaine qui envoie évite toute différence entre les deux.

### Les balises
```dns
_dmarc.bon.test.  TXT  "v=DMARC1; p=quarantine; sp=reject; np=reject; rua=mailto:dmarc@bon.test"
```
| Balise | Valeurs | Rôle | Si absente |
|---|---|---|---|
| `v` | `DMARC1` | **Doit être la première** | Enregistrement ignoré |
| `p` | `none`, `quarantine`, `reject` | Politique du domaine | `none` |
| `sp` | Idem | Sous-domaines **existants** | `p` |
| `np` | Idem | Sous-domaines **inexistants** | `sp`, puis `p` |
| `t` | `y`, `n` | Essai : politique appliquée **un cran plus bas** | `n` |
| `rua` | `mailto:` | Rapports quotidiens | **Aucun rapport** |
| `ruf`, `fo` | `mailto:`, options | Rapports d'échec, un par message | Aucun |
| `adkim`, `aspf` | `r`, `s` | Mode d'alignement | `r` |
| `psd` | `y`, `n`, `u` | Suffixe public, ou organisation autonome | `u` |

Trois détails qui comptent :
- **`pct` a disparu.** Les serveurs l'appliquaient de façon trop inégale. Le mode essai `t=y` prend le relais [S1]. Une balise inconnue est ignorée : `p=reject; pct=10` devient donc un **rejet complet** chez un serveur à jour. La documentation de Microsoft propose encore `pct` au moment de la consultation [S3] : ne plus s'en servir pour une montée progressive.
- **Deux enregistrements** au même nom sont tous deux écartés : plus aucune protection.
- `np=reject` se publie **dès le premier jour** : personne n'envoie honnêtement depuis un sous-domaine qui n'existe pas. Vérifier seulement que chaque sous-domaine d'envoi existe bien dans le DNS.

### Les rapports quotidiens (`rua`)
Chaque grand destinataire envoie un fichier XML compressé, par exemple `client.test!bon.test!1796598000!1796684399.xml.gz`. Il **ne contient pas** les messages : seulement des adresses IP, des volumes et des résultats.

| Élément | Se lit ainsi |
|---|---|
| `source_ip`, `count` | Qui envoie, combien |
| `policy_evaluated/dkim`, `/spf` | Résultat **après alignement** : c'est lui qui compte |
| `auth_results` | Résultat brut, avec le domaine validé : il **identifie** le service |
| `disposition` | Ce que le destinataire a fait |
| `reason` | Pourquoi il s'est écarté de votre politique : `mailing_list`, `trusted_forwarder`, `local_policy`, `policy_test_mode`… |

| Cas | Interprétation | Action |
|---|---|---|
| dkim et spf réussis | Source saine | |
| dkim réussi, spf échoué | Transfert de messages | Aucune |
| dkim échoué, spf réussi | Service sans signature | **Activer DKIM** avant tout `reject` |
| Les deux échoués, mais `auth_results` montre un `pass` | Prestataire non aligné | Domaine personnalisé chez lui |
| Tout échoue | Fraude, ou serveur oublié | Chercher l'adresse dans l'inventaire |

**Recevoir ailleurs.** Si l'adresse `rua` est dans un autre domaine, celui-ci doit donner son accord, sinon les rapports ne partent pas. Sans cela, n'importe qui pourrait inonder une victime de rapports [S2] :
```dns
bon.test._report._dmarc.analyse.test.  TXT  "v=DMARC1"
```

**Rapports d'échec (`ruf`).** Ils peuvent contenir des éléments du message, donc des données personnelles. La plupart des destinataires refusent d'en envoyer [S1]. S'en passer, sauf besoin précis et cadré.

### Aligner un prestataire
| Réglage chez lui | Effet |
|---|---|
| **Signature DKIM avec votre domaine**, par CNAME ou TXT | Aligne DKIM : la bonne solution |
| Adresse de retour en `rebond.bon.test` | Aligne SPF, en plus |
| Envoi depuis `lettres.bon.test` | Sépare aussi la réputation |
| Rien de possible | Changer l'adresse d'expédition pour une à lui, avec `Reply-To` chez vous, ou changer de prestataire |

### Déployer jusqu'au rejet
| Étape | Enregistrement | Durée | Passer à la suite si… |
|---|---|---|---|
| 0. Domaines sans courriel | `p=reject`, SPF `-all` | Tout de suite | |
| 1. Observer | `p=none; np=reject; rua=…` | **1 mois au moins** [S1] | Toutes les sources sont identifiées |
| 2. Corriger | Inchangé | Selon les prestataires | Sources légitimes alignées, **DKIM compris** |
| 3. Essai | `p=quarantine; t=y` | 2 semaines | Rien de nouveau dans les rapports |
| 4. Quarantaine | `p=quarantine` | **1 mois au moins** [S1] | Aucune plainte |
| 5. Essai du rejet | `p=reject; t=y` | 2 semaines | Idem ; un serveur à jour applique `quarantine` |
| 6. Rejet | `p=reject` | Permanent | Continuer à lire les rapports |

Les durées des essais sont un *avis* ; les deux « un mois » viennent de la norme. Couvrir au moins une fin de mois et, si possible, les envois rares : paie, relances, vœux, campagne annuelle.

À l'étape 1, `np=reject` ne gêne pas l'observation du domaine principal. Pour une observation totalement neutre, l'ajouter à l'étape 3.

### Faut-il aller jusqu'à `reject` ? Les positions divergent
| Source | Position |
|---|---|
| RFC 9989, pour l'émetteur | Un domaine dont les utilisateurs écrivent à des **listes de diffusion** ne devrait pas publier `reject`, ou seulement après les deux mois d'observation et en prévenant ses utilisateurs [S1] |
| RFC 9989, pour le destinataire | Ne **pas** rejeter sur ce seul motif ; à défaut d'autre indice, traiter comme `quarantine` [S1] |
| CISA, administrations américaines | `p=reject` **obligatoire** [S4] |
| Microsoft 365, en réception | Rejette par défaut les messages en échec quand l'émetteur publie `reject` [S5] |
| Gmail et Yahoo | DMARC obligatoire pour les envois en nombre, `none` accepté [S6] [S7] |

La RFC reconnaît elle-même que son conseil est peu suivi, et que les logiciels de listes ont appris à réécrire le `From` [S1].

*Avis* : `reject` pour les domaines sans courriel, ceux des messages automatiques, et ceux de petites organisations où peu de gens utilisent des listes. Pour les autres, `quarantine` protège déjà bien ; ne passer à `reject` qu'au vu des rapports.

### Diagnostiquer
```bash
dig +short TXT _dmarc.bon.test
dig +short TXT bon.test._report._dmarc.analyse.test
```
| Symptôme | Cause |
|---|---|
| Aucun rapport après 3 jours | `rua` absent, accord externe manquant, boîte pleine, ou volume trop faible |
| `dmarc=fail` alors que `spf=pass` et `dkim=pass` | Alignement : lire `smtp.mailfrom` et `header.d` |
| Échec pour les listes seulement | Attendu ; voir `reason` |
| `dmarc=none` | Pas d'enregistrement, deux enregistrements, ou `v=` mal placé |

## Risques et attaques
DMARC ferme **une** porte : l'usage de votre domaine exact. Les autres restent ouvertes.

**Légende** : ✅ protégé · ⚠️ protection incertaine · ❌ non protégé

| Attaque | DMARC protège ? | Complément |
|---|---|---|
| Domaine exact | ✅ **Oui** | |
| Sous-domaine inventé | ✅ **Oui**, avec `np` ou `sp` | |
| Domaine ressemblant, `b0n.test` | ❌ Non | Surveillance des noms, vigilance |
| **Nom affiché** : « Direction `<x@pirate.test>` » | ❌ Non, explicitement hors sujet [S1] | Bannière externe, protection contre l'imitation |
| Compte volé | ❌ Non | Second facteur, voir [[Durcir_Exchange_Online]] |
| Prestataire mal cloisonné | ❌ Non : le message est aligné | `?` devant son `include`, clé dédiée |
| Message à **plusieurs `From`** | ⚠️ Peut échapper au contrôle [S1] | Le refuser en réception |
| Faux rapports, rapports piégés | — | Analyseur robuste, sans entités XML, boîte dédiée |

La réussite de DMARC veut dire « ce domaine a bien envoyé », pas « ce message est sûr ». Une fraude envoyée depuis un domaine bien configuré a tous ses contrôles au vert.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Publier DMARC pour chaque domaine et son domaine d'organisation | Essentiel | Norme | [S1] |
| Recevoir et **analyser** les rapports `rua` | Essentiel | Norme | [S1] |
| Corriger les sources légitimes avant d'appliquer une politique | Essentiel | Norme | [S1] |
| Produire SPF **et** DKIM alignés | Essentiel | Norme | [S1] |
| Ne pas s'appuyer sur SPF seul en `p=reject` | Essentiel | Norme | [S1] |
| Un mois en `none`, puis un mois en `quarantine`, avant `reject` | Essentiel | Norme | [S1] |
| DMARC, `none` au minimum, au-delà de 5 000 messages par jour vers Gmail | Essentiel | Norme | [S6] |
| Domaines sans courriel : politique de rejet | Essentiel | Recommandation | [S3] |
| `np=reject` | Essentiel | Avis | — |
| `p=reject` sur le domaine principal | Renforcé | Recommandation | [S4] ; la RFC pose des conditions [S1] |
| Retirer `pct`, utiliser `t=y` | Essentiel | Norme | [S1] |
| Accord DNS pour des rapports envoyés à un tiers | Essentiel | Norme | [S2] |
| En réception, écrire `Authentication-Results` | Essentiel | Norme | [S1] |
| DNSSEC sur la zone | Renforcé | Recommandation | [S8] |

Un prestataire d'analyse des rapports apprend qui vous écrit pour vous, et en quel volume : le choisir comme un sous-traitant.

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

**`zone_dmarc.txt`**
```text
$TTL 300
@ IN SOA ns.test. admin.test. 1 3600 600 86400 300
@ IN NS ns.test.
ns.test. IN A 127.0.0.1
; --- politique complète
_dmarc.bon.test.          IN TXT "v=DMARC1; p=quarantine; sp=reject; np=reject; rua=mailto:dmarc@bon.test"
bon.test.                 IN A 192.0.2.1
boutique.bon.test.        IN A 192.0.2.2
; --- une filiale qui décide pour elle-même
_dmarc.filiale.bon.test.  IN TXT "v=DMARC1; p=none; psd=n; rua=mailto:dmarc@filiale.bon.test"
filiale.bon.test.         IN A 192.0.2.3
; --- alignement strict
_dmarc.strict.test.       IN TXT "v=DMARC1; p=reject; adkim=s; aspf=s"
strict.test.              IN A 192.0.2.4
; --- essai : la politique demandée est appliquée un cran plus bas
_dmarc.essai.test.        IN TXT "v=DMARC1; p=reject; t=y; rua=mailto:dmarc@essai.test"
essai.test.               IN A 192.0.2.5
; --- erreurs : deux enregistrements, balise v mal placée
_dmarc.double.test.       IN TXT "v=DMARC1; p=reject"
_dmarc.double.test.       IN TXT "v=DMARC1; p=none"
double.test.              IN A 192.0.2.6
_dmarc.ordre.test.        IN TXT "p=reject; v=DMARC1"
ordre.test.               IN A 192.0.2.7
; --- rapports reçus par un prestataire : il doit donner son accord
_dmarc.delegue.test.      IN TXT "v=DMARC1; p=reject; rua=mailto:r@analyse.test"
delegue.test._report._dmarc.analyse.test. IN TXT "v=DMARC1"
_dmarc.oublie.test.       IN TXT "v=DMARC1; p=reject; rua=mailto:r@analyse.test"
```

### 1. Rejouer la décision du destinataire
**`dmarc.py`** applique la RFC 9989 : remontée du DNS, alignement, `sp`, `np`, `t` et `psd`. SPF et DKIM sont supposés déjà vérifiés.
```python
# dmarc.py : décision DMARC selon la RFC 9989 (remontée du DNS, alignement, sp, np, t)
import dns.resolver
def dns_(nom, typ):
    try: return list(dns.resolver.resolve(nom, typ))
    except dns.resolver.NoAnswer: return []
    except dns.resolver.NXDOMAIN: return None              # le nom n'existe pas
def fiche(dom):
    r = ["".join(s.decode() for s in x.strings) for x in dns_("_dmarc." + dom, "TXT") or []]
    r = [x for x in r if x.replace(" ", "").split(";")[0] == "v=DMARC1"]
    if len(r) != 1: return None                            # aucun, ou plusieurs : tous écartés
    return dict(p.strip().split("=", 1) for p in r[0].split(";") if "=" in p)
def remonter(dom):                                         # 8 requêtes au plus
    e, trouve = dom.split("."), []
    while e:
        f = fiche(".".join(e))
        if f: trouve.append((".".join(e), f))
        if f and f.get("psd") in ("y", "n"): break
        e = e[-7:] if len(e) > 8 else e[1:]
    return trouve
def organisation(dom):
    t = remonter(dom)
    for d, f in t:
        if f.get("psd") == "n": return d
        if f.get("psd") == "y" and d != dom: return ".".join(dom.split(".")[-len(d.split(".")) - 1:])
    return t[-1][0] if t else dom
def aligne(a, auteur, mode): return a == auteur if mode == "s" else organisation(a) == organisation(auteur)
def decider(auteur, spf=None, dkim=()):                    # spf et dkim : domaines DÉJÀ validés
    f, source = fiche(auteur), auteur
    if not f:
        source = organisation(auteur); f = fiche(source)
        if not f: return "aucune politique DMARC", "-"
        existe = dns_(auteur, "A") is not None
        pol = f.get("sp", f.get("p", "none")) if existe else f.get("np", f.get("sp", f.get("p", "none")))
    else: pol = f.get("p", "none")
    if spf and aligne(spf, auteur, f.get("aspf", "r")): return "pass (SPF aligné)", source
    if any(aligne(d, auteur, f.get("adkim", "r")) for d in dkim): return "pass (DKIM aligné)", source
    if f.get("t") == "y": pol = {"reject": "quarantine", "quarantine": "none"}.get(pol, pol)
    return "ÉCHEC -> " + pol, source
if __name__ == "__main__":
    for note, a, s, d in [
        ("envoi normal", "bon.test", "bon.test", ["bon.test"]),
        ("transfert : SPF perdu, DKIM intact", "bon.test", "relais.test", ["bon.test"]),
        ("prestataire signant avec SON domaine", "bon.test", "presta.test", ["presta.test"]),
        ("le même, retour en rebond.bon.test", "bon.test", "rebond.bon.test", ["presta.test"]),
        ("usurpation du domaine exact", "bon.test", "pirate.test", []),
        ("usurpation d'un sous-domaine existant", "boutique.bon.test", "pirate.test", []),
        ("usurpation d'un sous-domaine inventé", "paie.bon.test", "pirate.test", []),
        ("filiale autonome (psd=n)", "filiale.bon.test", "pirate.test", []),
        ("la filiale avec la signature du siège", "filiale.bon.test", None, ["bon.test"]),
        ("alignement strict, sous-domaine", "strict.test", "mail.strict.test", []),
        ("p=reject avec t=y", "essai.test", "pirate.test", []),
        ("deux enregistrements DMARC", "double.test", "pirate.test", []),
        ("balise v= mal placée", "ordre.test", "pirate.test", []),
        ("domaine ressemblant du fraudeur", "b0n.test", "b0n.test", ["b0n.test"])]:
        r, src = decider(a, s, d); print(f"{note:40} {a:19} {r:24} {src}")
    print()
    for dom in ("bon.test", "delegue.test", "oublie.test"):  # rapports vers un autre domaine : accord exigé
        dest = fiche(dom)["rua"].split("@")[1]
        ok = organisation(dest) == organisation(dom) or dns_(f"{dom}._report._dmarc.{dest}", "TXT")
        print(f"rapports de {dom:13} vers {dest:13} {'envoyés' if ok else 'JAMAIS ENVOYÉS (accord absent)'}")
```

```bash
sh dns.sh zone_dmarc.txt
python3 dmarc.py
```

Résultat obtenu : cas, domaine affiché, décision, domaine dont vient la politique.
```text
envoi normal                             bon.test            pass (SPF aligné)        bon.test
transfert : SPF perdu, DKIM intact       bon.test            pass (DKIM aligné)       bon.test
prestataire signant avec SON domaine     bon.test            ÉCHEC -> quarantine      bon.test
le même, retour en rebond.bon.test       bon.test            pass (SPF aligné)        bon.test
usurpation du domaine exact              bon.test            ÉCHEC -> quarantine      bon.test
usurpation d'un sous-domaine existant    boutique.bon.test   ÉCHEC -> reject          bon.test
usurpation d'un sous-domaine inventé     paie.bon.test       ÉCHEC -> reject          bon.test
filiale autonome (psd=n)                 filiale.bon.test    ÉCHEC -> none            filiale.bon.test
la filiale avec la signature du siège    filiale.bon.test    ÉCHEC -> none            filiale.bon.test
alignement strict, sous-domaine          strict.test         ÉCHEC -> reject          strict.test
p=reject avec t=y                        essai.test          ÉCHEC -> quarantine      essai.test
deux enregistrements DMARC               double.test         aucune politique DMARC   -
balise v= mal placée                     ordre.test          aucune politique DMARC   -
domaine ressemblant du fraudeur          b0n.test            aucune politique DMARC   -

rapports de bon.test      vers bon.test      envoyés
rapports de delegue.test  vers analyse.test  envoyés
rapports de oublie.test   vers analyse.test  JAMAIS ENVOYÉS (accord absent)
```

### 2. Lire un rapport
**`rapport.xml`**, fabriqué pour l'exercice, avec une situation par ligne :
```xml
<feedback xmlns="urn:ietf:params:xml:ns:dmarc-2.0">
 <report_metadata><org_name>client.test</org_name><report_id>a1</report_id><date_range><begin>1796598000</begin><end>1796684399</end></date_range></report_metadata>
 <policy_published><domain>bon.test</domain><p>none</p><testing>n</testing><discovery_method>treewalk</discovery_method></policy_published>
 <record><row><source_ip>192.0.2.25</source_ip><count>1840</count><policy_evaluated><disposition>none</disposition><dkim>pass</dkim><spf>pass</spf></policy_evaluated></row><identifiers><header_from>bon.test</header_from></identifiers><auth_results><dkim><domain>bon.test</domain><selector>s2026</selector><result>pass</result></dkim><spf><domain>bon.test</domain><result>pass</result></spf></auth_results></record>
 <record><row><source_ip>198.51.100.7</source_ip><count>620</count><policy_evaluated><disposition>none</disposition><dkim>fail</dkim><spf>fail</spf></policy_evaluated></row><identifiers><header_from>bon.test</header_from></identifiers><auth_results><dkim><domain>lettres.test</domain><selector>k1</selector><result>pass</result></dkim><spf><domain>rebond.lettres.test</domain><result>pass</result></spf></auth_results></record>
 <record><row><source_ip>203.0.113.9</source_ip><count>37</count><policy_evaluated><disposition>none</disposition><dkim>pass</dkim><spf>fail</spf></policy_evaluated></row><identifiers><header_from>bon.test</header_from></identifiers><auth_results><dkim><domain>bon.test</domain><selector>s2026</selector><result>pass</result></dkim><spf><domain>ecole.test</domain><result>pass</result></spf></auth_results></record>
 <record><row><source_ip>192.0.2.60</source_ip><count>12</count><policy_evaluated><disposition>none</disposition><dkim>fail</dkim><spf>pass</spf></policy_evaluated></row><identifiers><header_from>bon.test</header_from></identifiers><auth_results><spf><domain>bon.test</domain><result>pass</result></spf></auth_results></record>
 <record><row><source_ip>203.0.113.200</source_ip><count>455</count><policy_evaluated><disposition>none</disposition><dkim>fail</dkim><spf>fail</spf></policy_evaluated></row><identifiers><header_from>bon.test</header_from></identifiers><auth_results><spf><domain>bon.test</domain><result>fail</result></spf></auth_results></record>
</feedback>
```

**`rapport.py`**
```python
# rapport.py fichier.xml ... : une ligne par source, avec l'action probable
import sys, xml.etree.ElementTree as ET
for f in sys.argv[1:]:
    brut = open(f, "rb").read()
    if b"<!DOCTYPE" in brut or b"<!ENTITY" in brut: print(f, ": refusé (entités XML)"); continue
    r = ET.fromstring(brut)
    for e in r.iter(): e.tag = e.tag.split("}")[-1]            # avec ou sans espace de noms
    t = lambda n, c: (n.findtext(c) or "").strip()
    print(f"{t(r, 'report_metadata/org_name')} | {t(r, 'policy_published/domain')} | p={t(r, 'policy_published/p')}")
    tot = bon = 0
    for x in r.iter("record"):
        n, d, s = int(t(x, "row/count")), t(x, "row/policy_evaluated/dkim"), t(x, "row/policy_evaluated/spf")
        valides = [f"dkim {t(a, 'domain')}" for a in x.iter("dkim") if t(a, "result") == "pass"]
        valides += [f"spf {t(a, 'domain')}" for a in x.findall("auth_results/spf") if t(a, "result") == "pass"]
        if "pass" in (d, s): avis = "OK" if d == s else "OK, transfert probable" if d == "pass" else "FRAGILE : pas de signature DKIM"
        elif valides: avis = "service authentifié mais NON ALIGNÉ : à identifier"
        else: avis = "aucune authentification : fraude ou serveur oublié"
        tot += n; bon += n * ("pass" in (d, s))
        print(f"  {t(x, 'row/source_ip'):15} {n:5}  dkim={d:4} spf={s:4}  {avis}" + (f" [{', '.join(valides)}]" if "NON" in avis else ""))
    print(f"  conformes : {bon} sur {tot} ({100 * bon // tot} %)")
```

```bash
python3 rapport.py rapport.xml
```

Résultat obtenu :
```text
client.test | bon.test | p=none
  192.0.2.25       1840  dkim=pass spf=pass  OK
  198.51.100.7      620  dkim=fail spf=fail  service authentifié mais NON ALIGNÉ : à identifier [dkim lettres.test, spf rebond.lettres.test]
  203.0.113.9        37  dkim=pass spf=fail  OK, transfert probable
  192.0.2.60         12  dkim=fail spf=pass  FRAGILE : pas de signature DKIM
  203.0.113.200     455  dkim=fail spf=fail  aucune authentification : fraude ou serveur oublié
  conformes : 1889 sur 2964 (63 %)
```

Le script refuse un fichier qui déclare des entités XML : un rapport vient d'un inconnu, et ces entités servent à saturer un analyseur. Pour vos vrais rapports, décompresser d'abord (`gunzip fichier.xml.gz`).

**Questions**
1. Peut-on passer `bon.test` en `quarantine` au vu de ce rapport ?
2. Pourquoi la source `192.0.2.60`, conforme aujourd'hui, est-elle « fragile » ?
3. `b0n.test` n'a pas de politique DMARC. Que changerait-elle ?

*Réponses :* 1. Non : `lettres.test` semble être un vrai prestataire, avec 620 messages non alignés. 2. Elle ne tient que par SPF, qui casse au premier transfert. 3. Rien pour vous : ce domaine appartient au fraudeur, qui peut le configurer parfaitement.

## Fiches liées
- [[SPF_autoriser_les_serveurs]]
- [[DKIM_signer_les_messages]]
- [[SMTP_securite]]
- [[Durcir_Exchange_Online]]
- [[Durcir_Postfix]]
- [[Hameconnage_traiter_un_signalement]]
- [[Sensibilisation_des_utilisateurs]]
- [[Gestion_des_fournisseurs]]

## Sources
- [S1] *RFC 9989 - Domain-Based Message Authentication, Reporting, and Conformance (DMARC)*, IETF, version RFC 9989, 2026-05 — https://www.rfc-editor.org/rfc/rfc9989.txt
- [S2] *RFC 9990 - DMARC Aggregate Reporting*, IETF, version RFC 9990, 2026-05 — https://www.rfc-editor.org/rfc/rfc9990.txt
- [S3] *Set up DMARC to validate email in Microsoft 365*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure
- [S4] *M365 Secure Configuration Baseline for Exchange Online (SCuBA)*, CISA, version branche main, consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
- [S5] *Recommendations for Microsoft 365 security settings*, Microsoft, version page du 2026-08-10, 2026-08-10 — https://learn.microsoft.com/en-us/defender-office-365/recommended-settings-for-eop-and-office365
- [S6] *Email sender guidelines*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/a/answer/81126?hl=en
- [S7] *Sender Best Practices*, Yahoo, version consultée le 2026-12-27, 2026-12-27 — https://senders.yahooinc.com/best-practices/
- [S8] *SP 800-177 Rev. 1 - Trustworthy Email*, NIST, version Rev. 1, 2019-02 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-177r1.pdf
