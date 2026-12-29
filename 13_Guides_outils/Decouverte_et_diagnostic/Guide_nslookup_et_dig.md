---
id: SAV-13-005
titre: "nslookup, dig et Resolve-DnsName - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Decouverte_et_diagnostic
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "BIND 9 - Manual Pages (dig, nslookup, host, delv)"
    organisme: ISC
    version: "page consultée"
    date: 2026-12-26
    url: https://bind9.readthedocs.io/en/latest/manpages.html
  - titre: "nslookup"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup
  - titre: "Resolve-DnsName"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname
  - titre: "RFC 1035 - Domain Names - Implementation and Specification"
    organisme: IETF
    version: "STD 13"
    date: 1987-11
    url: https://www.rfc-editor.org/rfc/rfc1035.txt
  - titre: "RFC 8482 - Providing Minimal-Sized Responses to DNS Queries That Have QTYPE=ANY"
    organisme: IETF
    version: "Proposed Standard"
    date: 2019-01
    url: https://www.rfc-editor.org/rfc/rfc8482.txt
  - titre: "RFC 6761 - Special-Use Domain Names"
    organisme: IETF
    version: "Proposed Standard"
    date: 2013-02
    url: https://www.rfc-editor.org/rfc/rfc6761.txt
  - titre: "RFC 2308 - Negative Caching of DNS Queries (DNS NCACHE)"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc2308.txt
  - titre: "RFC 9520 - Negative Caching of DNS Resolution Failures"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc9520.txt
  - titre: "RFC 9715 - IP Fragmentation Avoidance in DNS over UDP"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc9715.txt
  - titre: "RFC 4035 - Protocol Modifications for the DNS Security Extensions"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc4035.txt
  - titre: "BIND 9 - DNSSEC Guide"
    organisme: ISC
    version: "page consultée"
    date: 2026-12-27
    url: https://bind9.readthedocs.io/en/latest/dnssec-guide.html
  - titre: "RFC 8914 - Extended DNS Errors"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc8914.txt
  - titre: "RFC 9460 - Service Binding and Parameter Specification via the DNS (SVCB and HTTPS Resource Records)"
    organisme: IETF
    version: "page consultée"
    date: 2026-12-27
    url: https://www.rfc-editor.org/rfc/rfc9460.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# nslookup, dig et Resolve-DnsName : guide et aide-mémoire

## L'essentiel en 3 lignes
- Ces outils posent une question à un serveur DNS et montrent la réponse : premier réflexe quand « Internet ne marche pas ».
- **nslookup** est présent sous Windows ; **dig** (Linux, macOS) est plus précis ; **Resolve-DnsName** est l'équivalent PowerShell.
- Le plus utile est le **code de réponse** : `NOERROR`, `NXDOMAIN`, `SERVFAIL` et `REFUSED` mènent à des pannes différentes.

## Fonctionnement
### Quel outil choisir ?
| Outil | Atout | Limite |
|---|---|---|
| `nslookup` | Déjà installé sous Windows | Peu de détails ; interroge le DNS **sans** lire le fichier `hosts` |
| `Resolve-DnsName` | Résultat exploitable en script | Windows seulement ; utilise par défaut le cache et `hosts` [S3] |
| `dig` | Montre tout : code, drapeaux, durée de vie, serveur | À installer sous Windows |
| `host` | Réponse en une ligne | Peu d'options |
| `ping nom` | Utilise la **même résolution que les applications** | Ne montre pas le DNS |

Installation : `apt install bind9-dnsutils`. Essais faits avec la version 9.20.30.

### Lire une réponse de `dig`
```text
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 34890     ① code de réponse
;; flags: qr aa rd; QUERY: 1, ANSWER: 2, AUTHORITY: 0          ② drapeaux et nombre de réponses
;; ANSWER SECTION:
www.labo.test.   300  IN  CNAME  web.labo.test.                ③ nom, durée de vie, type, valeur
web.labo.test.   300  IN  A      192.0.2.80
;; Query time: 4 msec                                          ④ temps de réponse
;; SERVER: 127.0.0.1#53(127.0.0.1) (UDP)                       ⑤ qui a répondu : à toujours vérifier
```
| Drapeau | Sens |
|---|---|
| `qr` | C'est une réponse |
| `aa` | Le serveur **fait autorité** : il détient la zone |
| `rd` / `ra` | Récursion demandée / offerte |
| `ad` | Réponse validée par DNSSEC |
| `tc` | Réponse coupée : à refaire en TCP |

### Les codes de réponse
| Code | Sens [S4] | Cause fréquente | Où chercher |
|---|---|---|---|
| `NOERROR` avec réponse | Tout va bien | — | Le problème est ailleurs |
| `NOERROR` **sans** réponse | Le nom existe, pas ce type | Pas d'adresse IPv6, par exemple | Zone |
| `NXDOMAIN` | Le nom n'existe pas | Faute de frappe, suffixe, zone interne demandée à un serveur public | Nom exact, serveur interrogé |
| `SERVFAIL` | Le serveur a échoué | Zone en erreur, DNSSEC cassé, serveur amont muet | Journal du serveur |
| `REFUSED` | Refus | Récursion interdite, client hors liste | Configuration du serveur |
| Délai dépassé | Aucune réponse | Pare-feu, mauvaise adresse | Port 53, UDP **et** TCP |

## Aide-mémoire
### La même question dans les trois outils
| Besoin | nslookup | dig | PowerShell |
|---|---|---|---|
| Adresse | `nslookup www.labo.test` | `dig +short www.labo.test` | `Resolve-DnsName www.labo.test` |
| Serveur précis | `nslookup www.labo.test 10.10.0.2` | `dig @10.10.0.2 www.labo.test` | `… -Server 10.10.0.2` |
| Messagerie | `nslookup -type=MX labo.test` | `dig labo.test MX` | `… -Type MX` |
| Texte (SPF) | `nslookup -type=TXT labo.test` | `dig labo.test TXT` | `… -Type TXT` |
| Nom d'après l'adresse | `nslookup 192.0.2.80` | `dig -x 192.0.2.80` | `Resolve-DnsName 192.0.2.80` |
| Serveurs de la zone | `nslookup -type=NS labo.test` | `dig labo.test NS` | `… -Type NS` |
| Tout le détail | `nslookup -debug …` | `dig …` | `… \| Format-List` |
| Sans cache ni `hosts` | toujours | toujours | `-DnsOnly` [S3] |

### Types d'enregistrements
| Type | Contenu | Exemple |
|---|---|---|
| `A` / `AAAA` | Adresse IPv4 / IPv6 | `192.0.2.80` |
| `CNAME` | Alias vers un autre nom | `web.labo.test.` |
| `MX` | Serveurs de messagerie, le plus petit nombre d'abord | `10 mail.labo.test.` |
| `TXT` | Texte : SPF, DKIM, DMARC, preuves de propriété | `"v=spf1 mx -all"` |
| `NS` / `SOA` | Serveurs de la zone / fiche d'identité de la zone | numéro de série, durées |
| `PTR` | Adresse vers nom | `web.labo.test.` |
| `SRV` | Machine et port d'un service | `0 100 389 dc1.labo.test.` |
| `CAA` | Autorités autorisées à émettre des certificats | `0 issue "…"` |

### Options de dig
| Option | Effet |
|---|---|
| `+short` | La valeur seule |
| `+noall +answer` | La section réponse seule, avec la durée de vie |
| `+tcp` | Forcer TCP : tester l'ouverture du port 53/TCP |
| `+trace` | Suivre la délégation depuis la racine ; demande un accès à Internet |
| `+dnssec` | Afficher les signatures |
| `+cd` | Ne pas vérifier DNSSEC |
| `+norecurse` | Ne demander que ce que le serveur sait déjà |
| `+time=2 +tries=1` | Échouer vite, dans un script |
| `-f noms.txt` | Une question par ligne |

### Vider le cache avant de conclure
| Système | Commande |
|---|---|
| Windows | `ipconfig /flushdns` |
| Linux avec systemd-resolved | `resolvectl flush-caches` |
| Navigateur | Il a son propre cache : le relancer |

## Exemples commentés
**« Le site interne ne s'ouvre pas »**
```bash
dig +noall +comments +answer intranet.labo.test                 # 1. avec le serveur habituel
dig +noall +comments +answer @10.10.0.2 intranet.labo.test      # 2. avec le serveur interne
```
Deuxième réponse bonne, première `NXDOMAIN` : le poste n'interroge **pas le bon serveur**. Vérifier DHCP ou le VPN.

**« dig répond, mais pas l'application »** : fichier `hosts`, cache local, ou DNS chiffré dans le navigateur. Comparer avec `ping nom` ou, sous Linux, `getent hosts nom`.

**SERVFAIL : DNSSEC est-il en cause ?**
```bash
dig www.exemple.test          # SERVFAIL
dig +cd www.exemple.test      # répond : la validation DNSSEC échoue
```

**Une modification n'est pas visible**
```bash
dig +noall +answer @ns1.labo.test web.labo.test     # valeur à la source
dig +noall +answer web.labo.test                    # valeur en cache : la durée décroît à chaque appel
```
Attendre la fin de la durée de vie. Avant une migration, la réduire la veille.

**Trouver les contrôleurs de domaine Active Directory**
```powershell
Resolve-DnsName -Type SRV _ldap._tcp.dc._msdcs.labo.test
```

**Contrôler la messagerie d'un domaine**
```bash
dig +short labo.test MX; dig +short labo.test TXT; dig +short _dmarc.labo.test TXT
```

**La zone est-elle recopiable par n'importe qui ?**
```bash
dig @10.10.0.2 labo.test AXFR        # attendu : « Transfer failed. »
```
À ne tester que sur ses propres serveurs.

### nslookup interactif
```text
> server 10.10.0.2
> set type=MX
> labo.test
> exit
```

### Pièges
| Piège | Explication |
|---|---|
| Point final | `www.labo.test.` est complet ; sans point, Windows peut ajouter un suffixe |
| « Réponse ne faisant pas autorité » | Normal : elle vient d'un cache |
| `ANY` pour « tout voir » | Un serveur peut répondre au minimum [S5] : demander chaque type |
| Un serveur différent répond | Regarder la ligne `SERVER` |
| Tester avec `.local` ou un domaine inventé | Utiliser `.test`, réservé aux essais [S6] |

### Le chemin d'une question
```text
Application ─> système (hosts, cache local) ─> résolveur (cache) ─> racine ─> « test » ─> serveur de la zone
                                                     └ récursion : il pose lui-même les questions suivantes
```
| Acteur | Rôle | Drapeau visible |
|---|---|---|
| Résolveur | Cherche pour vous, garde en mémoire | `ra`, et `ad` s'il a validé |
| Serveur faisant autorité | Détient la zone | `aa` |

`dig` interroge directement le serveur ; l'application passe par le système. **Les deux peuvent donc diverger.**

| Système | Ordre suivi | Voir |
|---|---|---|
| Linux | `/etc/nsswitch.conf`, ligne `hosts:` | `getent hosts nom` |
| Linux, systemd-resolved | Un DNS **par interface** ou par domaine (VPN) | `resolvectl status`, `resolvectl query nom` |
| Windows | Cache, `hosts`, DNS ; règles NRPT pour certains domaines | `Get-DnsClientCache`, `Get-DnsClientNrptPolicy` |
| Windows | Serveurs par carte | `Get-DnsClientServerAddress` |

### Durées de vie, y compris pour « rien »
| Durée | Où la lire | Effet |
|---|---|---|
| TTL de l'enregistrement | 2ᵉ colonne de la réponse | Temps de garde dans le cache ; elle décroît |
| **Réponse négative** | Dernier nombre du `SOA`, ou TTL du `SOA` s'il est plus petit [S7] | Un nom demandé **avant** sa création reste « inexistant » tout ce temps |
| Échec (`SERVFAIL`) | — | Gardé de 1 s à 5 min au plus [S8] |

**Conséquence pratique :** créer l'enregistrement **avant** d'annoncer le nom. Un test trop précoce provoque lui-même la panne.

**Changer une adresse sans coupure**
1. La veille : TTL à 300 s, attendre l'ancienne durée.
2. Modifier l'adresse, augmenter le numéro de série.
3. Garder l'ancien serveur actif au moins une ancienne durée.
4. Remettre le TTL habituel.

### Taille des réponses : UDP, TCP et EDNS
| Situation | Ce que montre `dig` |
|---|---|
| Réponse trop grande en UDP | Drapeau `tc` ; `dig` recommence en TCP, sauf avec `+ignore` |
| Taille annoncée | `; EDNS: … udp: 1232` ; modifiable par `+bufsize=` |
| TCP 53 bloqué | Petites réponses correctes, grandes en échec : **panne partielle** typique |

La RFC 9715 recommande de ne pas dépasser **1 400 octets** en UDP ; 1 232 est la valeur issue de la MTU minimale d'IPv6, retenue par défaut dans plusieurs logiciels, dont BIND [S9]. Tester :
```bash
dig +bufsize=1232 labo.test DNSKEY        # et : dig +tcp labo.test DNSKEY
```

### DNSSEC pas à pas
```text
Ancre de confiance (racine) ─> DS de la zone fille ─> DNSKEY de la zone ─> RRSIG de l'enregistrement
```
| Enregistrement | Rôle |
|---|---|
| `DNSKEY` | Clés publiques de la zone : 257 = clé qui signe les clés (KSK), 256 = clé de zone (ZSK) |
| `RRSIG` | Signature d'un groupe d'enregistrements, avec **dates de début et de fin** |
| `DS` | Empreinte de la KSK, publiée **chez le parent** |
| `NSEC`, `NSEC3` | Preuve qu'un nom n'existe pas |

| Résultat | Interprétation |
|---|---|
| `NOERROR` et `ad` | Signé et validé |
| `NOERROR` sans `ad` | Zone non signée, ou résolveur qui ne valide pas |
| `SERVFAIL`, mais réponse avec `+cd` | **Validation en échec** : signature expirée, `DS` faux |
| `SERVFAIL`, même avec `+cd` | Ce n'est pas DNSSEC : serveur injoignable ou zone en panne |

`+cd` demande au serveur de ne pas valider [S10]. `ad` ne vaut que si l'on fait confiance au résolveur **et** au chemin jusqu'à lui.

| Outil | Usage |
|---|---|
| `delv www.labo.test` | Refait la validation lui-même : `fully validated`, `unsigned answer` |
| `delv +vtrace …` | Chaque étape de la validation |
| `dig +multiline labo.test DNSKEY` | Clés avec leur identifiant |
| `dig labo.test DS` | Empreinte chez le parent : à comparer |
| `dnssec-dsfromkey -2 Klabo….key` | Recalculer le `DS` attendu |
| `dnssec-verify -o labo.test zone.signed` | Contrôler une zone avant publication |
| `named-checkzone labo.test fichier` | Vérifier la syntaxe |

**Causes habituelles de casse :** signatures non renouvelées, changement de clé sans mise à jour du `DS`, changement d'hébergeur en laissant l'ancien `DS`, horloge du résolveur fausse. Avec `dnssec-policy default;`, BIND renouvelle signatures et clés automatiquement [S11].

### Erreurs détaillées (EDE)
Un résolveur récent joint un code précis à l'échec : ligne `EDE:` de `dig` [S12].

| Code | Sens | Action |
|---|---|---|
| 3, 19 | Réponse périmée servie en secours | Le serveur d'origine ne répond plus |
| 6 | DNSSEC : données fausses | Comparer `DS` et `DNSKEY` |
| 7 / 8 | Signature expirée / pas encore valable | Renouveler ; vérifier l'heure |
| 9 / 10 | `DNSKEY` / `RRSIG` absents | Zone mal signée |
| 15, 16, 17 | Bloqué, censuré, filtré | **Filtrage volontaire**, pas une panne |
| 18 | Interdit | Client hors de la liste autorisée |
| 22 / 23 | Aucun serveur joignable / erreur réseau | Pare-feu, délégation |

### Vérifier une délégation
| Contrôle | Commande |
|---|---|
| Suivre depuis la racine | `dig +trace www.labo.test` |
| Serveurs annoncés par le parent | `dig @serveur-parent labo.test NS +norecurse` |
| Serveurs annoncés par la zone | `dig @ns1.labo.test labo.test NS` : **les deux listes doivent être égales** |
| Chaque serveur fait-il autorité ? | `aa` attendu ; sinon délégation « boiteuse » |
| Copies à jour | Même numéro de série partout : `dig +nssearch labo.test` |
| Quel serveur a répondu ? | `+nsid`, si le serveur l'annonce |

### Options avancées de `dig`
| Option | Effet |
|---|---|
| `+tls`, `+https` | Interroger en DNS chiffré (DoT port 853, DoH port 443) |
| `+subnet=0` | Demander à ne pas transmettre votre réseau au serveur final |
| `+identify +short` | Valeur et serveur qui a répondu |
| `+multiline`, `+rrcomments` | `SOA` et clés lisibles |
| `+ttlunits` | Durées en heures et minutes |
| `+yaml` | Pour un script |
| `+search` | Appliquer les suffixes de `resolv.conf`, **ignorés par défaut** |
| `+noedns`, `+nocookie` | Isoler un pare-feu qui rejette ces extensions |
| `-b 10.10.0.5` | Adresse source : tester depuis un autre réseau de la machine |

**`dig nom` échoue, l'application fonctionne :** l'application ajoute le suffixe de domaine, pas `dig`. Essayer `+search` ou le nom complet.

### Deux réponses pour un même nom
Le DNS à **deux vues** (« split-horizon ») donne une adresse interne aux postes, une adresse publique au monde. Pannes classiques :

| Symptôme | Cause |
|---|---|
| Fonctionne au bureau, pas en télétravail | Le VPN n'impose pas le DNS interne |
| Fonctionne dans `nslookup`, pas dans le navigateur | DNS chiffré du navigateur, qui contourne le DNS interne |
| Nouveau service visible dehors, pas dedans | Zone publique modifiée, zone interne oubliée |

### Enregistrements récents ou méconnus
| Type | Usage |
|---|---|
| `HTTPS`, `SVCB` | Paramètres de connexion : protocoles, port, alias possible au sommet de la zone [S13] |
| `TLSA` | Certificat attendu (DANE), avec DNSSEC |
| `SSHFP` | Empreinte de clé SSH ; à produire avec `ssh-keygen -r` ; voir [[Guide_OpenSSH]] |
| `CDS`, `CDNSKEY` | La zone annonce au parent son nouveau `DS` |

Un `CNAME` ne peut pas cohabiter avec un autre type sous le même nom : impossible donc au sommet de la zone, où se trouvent `SOA` et `NS`.

### Petit contrôle quotidien
```bash
for z in labo.test exemple.test; do for s in $(dig +short NS $z); do
  printf '%-14s %-22s série %-12s fin des signatures %s\n' $z $s "$(dig @$s +short $z SOA | cut -d' ' -f3)" "$(dig @$s +dnssec +short $z SOA | awk 'NF>7 && $1=="SOA" {print $5}')"; done; done
```
Une signature qui expire dans moins de sept jours, sans renouvellement, annonce une panne générale de la zone.

## Risques et attaques
| Risque | Effet | Détection ou parade |
|---|---|---|
| Serveur DNS falsifié sur le poste | Faux sites | Comparer `SERVER` à la valeur attendue |
| Transfert de zone ouvert | Plan du réseau lisible | Test `AXFR`, `allow-transfer` limité |
| Récursion ouverte à Internet | Serveur complice d'attaques par amplification | Test depuis l'extérieur : `REFUSED` attendu |
| Fuite de données par DNS | Longs noms étranges, nombreux `TXT` | Journal DNS, noms de plus de 50 caractères |
| Question à un serveur public | Noms internes révélés | Utiliser les serveurs de l'entreprise |

Une enquête sur un domaine malveillant : l'interroger **directement** peut prévenir l'attaquant s'il gère le serveur. Passer par un service de réputation.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Transfert de zone limité aux serveurs secondaires, testé avec `dig AXFR` | Essentiel | Avis | [S1] |
| Récursion réservée aux clients internes | Essentiel | Avis | [S1] |
| Port 53 ouvert en UDP **et** en TCP là où il est nécessaire | Essentiel | Avis | — |
| Noms d'essai en `.test` | Essentiel | Norme | [S6] |
| Journal des requêtes DNS conservé et surveillé | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** `dig`, `host` et `nslookup` (version ISC) ont été essayés sous Linux ; les commandes PowerShell et la version Windows de `nslookup` sont décrites d'après la documentation Microsoft.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y bind9 bind9-dnsutils iproute2
mkdir -p ~/lab && cd ~/lab
```

**`labo.sh`**
```bash
mkdir -p /etc/bind/lab /run/named; cat > /etc/bind/lab/labo.zone <<'F'
$TTL 300
@       IN SOA ns1.labo.test. admin.labo.test. ( 2026122601 3600 900 604800 60 )
@       IN NS  ns1
@       IN MX  10 mail
@       IN TXT "v=spf1 mx -all"
_dmarc  IN TXT "v=DMARC1; p=reject"
ns1     IN A   127.0.0.1
mail    IN A   192.0.2.25
www     IN CNAME web
web     IN A   192.0.2.80
web     IN AAAA 2001:db8::80
_ldap._tcp IN SRV 0 100 389 dc1
dc1     IN A   192.0.2.10
F
cat > /etc/bind/lab/inverse.zone <<'F'
$TTL 300
@   IN SOA ns1.labo.test. admin.labo.test. ( 1 3600 900 604800 60 )
@   IN NS  ns1.labo.test.
80  IN PTR web.labo.test.
F
cat > /etc/bind/lab/named.conf <<'F'
options { directory "/tmp"; listen-on { 127.0.0.1; }; listen-on-v6 { none; }; recursion no; allow-transfer { none; }; };
zone "labo.test" { type primary; file "/etc/bind/lab/labo.zone"; };
zone "2.0.192.in-addr.arpa" { type primary; file "/etc/bind/lab/inverse.zone"; };
zone "panne.test" { type primary; file "/etc/bind/lab/fichier_absent.zone"; };
F
ip link set lo up; named -c /etc/bind/lab/named.conf; sleep 2; echo "nameserver 127.0.0.1" > /etc/resolv.conf
```
```bash
bash labo.sh
for q in "www.labo.test" "rien.labo.test" "mail.labo.test AAAA" "panne.test" "exemple.invalid"; do
  printf '%-22s ' "$q"; dig +noall +comments $q | grep -o 'status: [A-Z]*\|ANSWER: [0-9]*' | tr '\n' ' '; echo; done
dig +short -x 192.0.2.80; dig +short _ldap._tcp.labo.test SRV
dig labo.test AXFR | tail -1
nslookup -type=MX labo.test
```
**Résultat obtenu lors de l'essai**
```text
www.labo.test          status: NOERROR ANSWER: 2 
rien.labo.test         status: NXDOMAIN ANSWER: 0 
mail.labo.test AAAA    status: NOERROR ANSWER: 0 
panne.test             status: SERVFAIL ANSWER: 0 
exemple.invalid        status: REFUSED ANSWER: 0 
web.labo.test.
0 100 389 dc1.labo.test.
; Transfer failed.
;; Got recursion not available from 127.0.0.1
Server:		127.0.0.1
Address:	127.0.0.1#53

labo.test	mail exchanger = 10 mail.labo.test.
```
**Questions**
1. Deux requêtes ont zéro réponse : `rien` et `mail … AAAA`. Quelle différence ?
2. Pourquoi `panne.test` donne-t-il `SERVFAIL` et `exemple.invalid` `REFUSED` ?
3. Quelle ligne de configuration bloque le transfert de zone ?

*Réponses :* 1. `rien` n'existe pas ; `mail` existe, sans adresse IPv6. 2. Le serveur est chargé de `panne.test`, mais son fichier manque ; il n'est pas chargé de `exemple.invalid` et la récursion est coupée. 3. `allow-transfer { none; };`.

### Exercice 2 : une racine, une chaîne signée et quatre zones en défaut
Une mini-arborescence DNS complète sur une seule machine : racine signée, serveur de zones, résolveur qui valide. Les cinq zones se ressemblent ; une seule est saine **et** signée.

**`chaine.sh`**
```bash
# une racine (127.0.0.2), un serveur de zones (127.0.0.3), un résolveur qui valide (127.0.0.4) : tout est local
mkdir -p /etc/bind/ch /run/named; cd /etc/bind/ch; rm -f *; ip link set lo up; for i in 2 3 4; do ip addr add 127.0.0.$i/32 dev lo; done
zone() { cat > $1.zone <<F
\$TTL 300
@ IN SOA ns.$1. admin.$1. ( 1 3600 900 604800 30 )
@ IN NS ns.$1.
ns IN A 127.0.0.3
www IN A 192.0.2.80
gros IN TXT "$(head -c 250 /dev/zero | tr '\0' x)" "$(head -c 250 /dev/zero | tr '\0' y)" "$(head -c 250 /dev/zero | tr '\0' z)"
F
}
signe() { dnssec-keygen -q -a ECDSAP384SHA384 -f KSK $1 >/dev/null; dnssec-keygen -q -a ECDSAP384SHA384 $1 >/dev/null; dnssec-signzone -P -S -o $1 $2 $1.zone >/dev/null 2>&1; }
for z in labo.test expire.test casse.test clair.test; do zone $z; done
signe labo.test; signe casse.test; signe expire.test "-s 20260101000000 -e 20260201000000"
cat > racine.zone <<F
\$TTL 300
. IN SOA ns.racine. admin.racine. ( 1 3600 900 604800 30 )
. IN NS ns.racine.
ns.racine. IN A 127.0.0.2
$(for z in labo.test expire.test casse.test clair.test; do echo "$z. IN NS ns.$z."; echo "ns.$z. IN A 127.0.0.3"; done)
muet.test. IN NS ns.muet.test.
ns.muet.test. IN A 127.0.0.9
$(cat dsset-labo.test. dsset-expire.test.)
casse.test. IN DS 12345 14 2 $(printf 'A%.0s' $(seq 64))
F
dnssec-keygen -q -a ECDSAP384SHA384 -f KSK . >/dev/null; dnssec-keygen -q -a ECDSAP384SHA384 . >/dev/null; dnssec-signzone -S -o . racine.zone >/dev/null 2>&1
ancre=$(awk '/DNSKEY 257/ {k=""; for (i=7;i<=NF;i++) k=k $i; print ". static-key 257 3 14 \"" k "\";"}' K.+014*.key)
opt() { echo "options { directory \"/etc/bind/ch\"; pid-file none; listen-on { 127.0.0.$1; }; listen-on-v6 { none; }; query-source address 127.0.0.$1; $2 }; controls { };"; }
{ opt 2 "recursion no; dnssec-validation no;"; echo 'zone "." { type primary; file "racine.zone.signed"; };'; } > r.conf
{ opt 3 "recursion no; dnssec-validation no;"; for z in labo.test expire.test casse.test; do echo "zone \"$z\" { type primary; file \"$z.zone.signed\"; };"; done; echo 'zone "clair.test" { type primary; file "clair.test.zone"; };'; } > z.conf
printf '. 300 IN NS ns.racine.\nns.racine. 300 IN A 127.0.0.2\n' > indices
{ opt 4 "recursion yes; dnssec-validation yes; empty-zones-enable no;"; echo "trust-anchors { $ancre }; zone \".\" { type hint; file \"indices\"; };"; } > v.conf
echo "trust-anchors { $ancre };" > ancre.conf
for c in r z v; do named-checkconf $c.conf && named -c /etc/bind/ch/$c.conf; done; sleep 2; echo "nameserver 127.0.0.4" > /etc/resolv.conf
```
**`essais.sh`**
```bash
. ./chaine.sh
q() { dig @127.0.0.4 +time=4 +tries=1 "$@"; }
echo "== une question, cinq zones"
for z in labo clair expire casse muet; do r=$(q www.$z.test); printf '%-12s %-9s ad:%-4s %s\n' $z "$(echo "$r" | grep -o 'status: [A-Z]*' | cut -c9-)" "$(echo "$r" | grep -q 'flags:.* ad[ ;]' && echo oui || echo non)" "$(echo "$r" | grep -o 'EDE:.*' | sort -u | paste -sd' ')"; done
echo "== la même, sans validation (+cd)"; for z in expire casse muet; do printf '%-12s %s\n' $z "$(q +cd +short www.$z.test | head -1)"; done
echo "== delv"; for z in labo clair expire casse; do echo "-- $z"; delv @127.0.0.4 -a ancre.conf +root=. www.$z.test 2>&1 | grep -vE 'RRSIG|^$' | head -4; done
echo "== signature : validité"; dig @127.0.0.3 +dnssec +short www.expire.test | awk 'NF>5 {print "de", $6, "à", $5}'
echo "== durée de vie dans le cache"; for i in 1 2; do q +noall +answer www.labo.test | awk '{print $2, $5}'; sleep 2; done
echo "== nom inexistant : durée gardée en mémoire"; for i in 1 2; do q +noall +authority rien.labo.test | awk '$4=="SOA" {print $2, "s"}'; sleep 2; done
echo "== réponse trop grande"; for o in "+bufsize=512 +ignore" "+bufsize=512" "+bufsize=1232"; do printf '%-22s ' "$o"; q $o gros.clair.test TXT | grep -E 'flags: qr|SERVER|MSG SIZE' | sed 's/;; //; s/; QUERY.*//; s/SERVER.*(/(/; s/MSG SIZE  rcvd://' | paste -sd' '; done
echo "== suivre la délégation"; dig @127.0.0.2 +trace +nodnssec www.labo.test 2>/dev/null | grep -E 'Received|IN.A.192'
echo "== même numéro de série partout ?"; for s in 127.0.0.3 127.0.0.4; do printf '%s ' $s; dig @$s +short labo.test SOA | cut -d' ' -f3; done
```
```bash
bash essais.sh      # en root, dans ~/lab ; remplace /etc/resolv.conf : machine jetable uniquement
```
**Résultat obtenu lors de l'essai**
```text
== une question, cinq zones
labo         NOERROR   ad:oui
clair        NOERROR   ad:non
expire       SERVFAIL  ad:non  EDE: 7 (Signature Expired): (expire.test/DNSKEY)
casse        SERVFAIL  ad:non
muet         SERVFAIL  ad:non
== la même, sans validation (+cd)
expire       192.0.2.80
casse        192.0.2.80
muet
== delv
-- labo
; fully validated
www.labo.test.		300	IN	A	192.0.2.80
-- clair
; unsigned answer
www.clair.test.		299	IN	A	192.0.2.80
-- expire
;; resolution failed: failure
-- casse
;; resolution failed: failure
== signature : validité
de 20260101000000 à 20260201000000
== durée de vie dans le cache
299 192.0.2.80
297 192.0.2.80
== nom inexistant : durée gardée en mémoire
30 s
28 s
== réponse trop grande
+bufsize=512 +ignore   flags: qr tc rd ra (UDP)  72
+bufsize=512           flags: qr rd ra (TCP)  837
+bufsize=1232          flags: qr rd ra (UDP)  837
== suivre la délégation
;; Received 78 bytes from 127.0.0.2#53(127.0.0.2) in 0 ms
;; Received 103 bytes from 127.0.0.2#53(ns.racine) in 0 ms
www.labo.test.		300	IN	A	192.0.2.80
;; Received 119 bytes from 127.0.0.3#53(ns.labo.test) in 0 ms
== même numéro de série partout ?
127.0.0.3 1
127.0.0.4 1
```
**Questions**
1. Trois zones donnent `SERVFAIL`. Quel seul essai sépare DNSSEC d'une panne de serveur ?
2. `clair` répond correctement, sans `ad`. Est-ce une erreur ?
3. Que se passerait-il pour `gros.clair.test` si le port TCP 53 était bloqué et la taille limitée à 512 ?
4. Un nom est demandé 10 s avant sa création. Quand devient-il visible ?

*Réponses :* 1. `+cd` : `expire` et `casse` répondent, donc la validation est en cause ; `muet` reste vide. 2. Non : la zone n'est pas signée, il n'y a rien à valider. 3. Réponse tronquée (`tc`), puis échec en TCP : le nom semblerait en panne, alors que les autres fonctionnent. 4. Au bout des 30 s de garde négative, soit une vingtaine de secondes après sa création.

## Fiches liées
- [[DNS_et_sa_securite]]
- [[DHCP]]
- [[Guide_Wireshark]]
- [[Guide_Nmap]]
- [[Fondamentaux_Active_Directory]]
- [[Bases_de_PowerShell]]
- [[SPF_autoriser_les_serveurs]]
- [[Guide_curl]]

## Sources
- [S1] *BIND 9 - Manual Pages (dig, nslookup, host, delv)*, ISC, version page consultée, 2026-12-26 — https://bind9.readthedocs.io/en/latest/manpages.html
- [S2] *nslookup*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup
- [S3] *Resolve-DnsName*, Microsoft Learn, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname
- [S4] *RFC 1035 - Domain Names - Implementation and Specification*, IETF, version STD 13, 1987-11 — https://www.rfc-editor.org/rfc/rfc1035.txt
- [S5] *RFC 8482 - Providing Minimal-Sized Responses to DNS Queries That Have QTYPE=ANY*, IETF, version Proposed Standard, 2019-01 — https://www.rfc-editor.org/rfc/rfc8482.txt
- [S6] *RFC 6761 - Special-Use Domain Names*, IETF, version Proposed Standard, 2013-02 — https://www.rfc-editor.org/rfc/rfc6761.txt
- [S7] *RFC 2308 - Negative Caching of DNS Queries (DNS NCACHE)*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc2308.txt
- [S8] *RFC 9520 - Negative Caching of DNS Resolution Failures*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc9520.txt
- [S9] *RFC 9715 - IP Fragmentation Avoidance in DNS over UDP*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc9715.txt
- [S10] *RFC 4035 - Protocol Modifications for the DNS Security Extensions*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc4035.txt
- [S11] *BIND 9 - DNSSEC Guide*, ISC, version page consultée, 2026-12-27 — https://bind9.readthedocs.io/en/latest/dnssec-guide.html
- [S12] *RFC 8914 - Extended DNS Errors*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc8914.txt
- [S13] *RFC 9460 - Service Binding and Parameter Specification via the DNS (SVCB and HTTPS Resource Records)*, IETF, version page consultée, 2026-12-27 — https://www.rfc-editor.org/rfc/rfc9460.txt
