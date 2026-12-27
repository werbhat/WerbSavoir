---
id: SAV-11-008
titre: DNS : fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Infrastructure/DNS
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 1034 - Domain Names - Concepts and Facilities"
    organisme: IETF
    version: "STD 13"
    date: 1987-11
    url: https://www.rfc-editor.org/rfc/rfc1034.txt
  - titre: "RFC 1035 - Domain Names - Implementation and Specification"
    organisme: IETF
    version: "STD 13"
    date: 1987-11
    url: https://www.rfc-editor.org/rfc/rfc1035.txt
  - titre: "RFC 2308 - Negative Caching of DNS Queries"
    organisme: IETF
    version: "RFC 2308"
    date: 1998-03
    url: https://www.rfc-editor.org/rfc/rfc2308.txt
  - titre: "RFC 6891 - Extension Mechanisms for DNS (EDNS(0))"
    organisme: IETF
    version: "STD 75"
    date: 2013-04
    url: https://www.rfc-editor.org/rfc/rfc6891.txt
  - titre: "RFC 9156 - DNS Query Name Minimisation to Improve Privacy"
    organisme: IETF
    version: "RFC 9156"
    date: 2021-11
    url: https://www.rfc-editor.org/rfc/rfc9156.txt
  - titre: "RFC 9460 - Service Binding and Parameter Specification via the DNS (SVCB and HTTPS)"
    organisme: IETF
    version: "RFC 9460"
    date: 2023-11
    url: https://www.rfc-editor.org/rfc/rfc9460.txt
  - titre: "RFC 9499 - DNS Terminology"
    organisme: IETF
    version: "BCP 219"
    date: 2024-03
    url: https://www.rfc-editor.org/rfc/rfc9499.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DNS : fonctionnement

## L'essentiel en 3 lignes
- DNS traduit un nom en adresse en suivant une **chaîne de délégations** : racine, `.fr`, votre domaine.
- Deux rôles à ne pas mélanger : le **résolveur** cherche pour les clients, le serveur **faisant autorité** publie une zone.
- « C'est le DNS » est souvent vrai : l'exercice monte une **mini-hiérarchie complète** pour voir chaque étape.

## Fonctionnement
### Qui répond à qui
```text
Poste ──► Résolveur ──► Racine            « .test ? voyez 10.53.0.2 »
              │  ─────► Serveur de .test   « entreprise.test ? voyez 10.53.0.3 »
              │  ─────► Serveur de entreprise.test   « www = 10.0.0.80 »  (réponse avec autorité)
Poste ◄── 10.0.0.80, gardé en mémoire pendant la durée TTL
```
| Rôle | Fait | Ne doit pas |
|---|---|---|
| **Résolveur** (récursif) | Cherche, met en cache | Répondre à Internet |
| **Faisant autorité** | Publie **ses** zones | Faire de la recherche pour autrui |
| **Relais** (*forwarder*) | Transmet à un résolveur | – |

### Les enregistrements
| Type | Contenu | Exemple |
|---|---|---|
| `A` / `AAAA` | Adresse IPv4 / IPv6 | `www IN A 10.0.0.80` |
| `CNAME` | Alias vers un autre nom | `portail → www` |
| `MX` | Serveur de courriel, avec priorité (la plus **basse** d'abord) | `10 mail` |
| `NS` | Serveur de la zone | `ns` |
| `SOA` | Fiche d'identité de la zone, numéro de série | – |
| `TXT` | Texte : SPF, DKIM, DMARC, preuves de propriété | – |
| `SRV` | Service : priorité, poids, **port**, machine | `10 5 5061 voix` |
| `PTR` | Adresse → nom | `80.0.0.10.in-addr.arpa` |
| `CAA` | Autorités de certification permises | Voir [[Certificats_cote_serveur]] |
| `HTTPS`, `SVCB` | Paramètres de connexion [S6] | HTTP/3 |

| Règle | Détail |
|---|---|
| `CNAME` seul | Pas d'autre type au même nom, donc **pas au sommet** de la zone |
| `MX` et `NS` | Vers un nom, jamais une adresse ni un `CNAME` |
| Point final | `mail.exemple.test.` est complet ; sans point, la zone est **ajoutée** |

### Le SOA
```text
@ IN SOA ns admin ( 2026122601 3600 900 604800 60 )
                     série     │    │    │     └ durée du cache négatif
                               │    │    └ abandon : le secondaire cesse de répondre
                               │    └ nouvel essai
                               └ rafraîchissement du secondaire
```
Oublier d'augmenter la **série** : les serveurs secondaires gardent l'ancienne zone. Convention : date puis compteur.

### Le cache et le TTL
| Situation | Durée |
|---|---|
| Réponse trouvée | TTL de l'enregistrement |
| **Nom inexistant** | Le plus petit entre TTL et dernier champ du SOA [S3] |

**Préparer une bascule** : baisser le TTL à 300 s **au moins un ancien TTL à l'avance**, changer, vérifier, remonter. « Propagation DNS » veut dire : attendre l'expiration des caches.

### Lire une réponse
| Code | Sens |
|---|---|
| `NOERROR` avec réponse | Trouvé |
| `NOERROR` **sans** réponse | Le nom existe, pas ce type |
| `NXDOMAIN` | Le nom n'existe pas |
| `SERVFAIL` | Échec : DNSSEC, serveur injoignable |
| `REFUSED` | Le serveur ne veut pas répondre à vous, ou à cette zone |

| Drapeau | Sens |
|---|---|
| `aa` | Réponse faisant autorité |
| `rd` / `ra` | Recherche demandée / disponible |
| `ad` | Validé par DNSSEC |
| `tc` | Tronqué : recommencer en TCP |

### Transport
| Point | Valeur |
|---|---|
| Port | 53, **UDP et TCP** : ouvrir les deux |
| Taille UDP sans extension | 512 octets [S4] |
| Avec EDNS | Annoncée par le client ; BIND annonce ici 1232 |
| Chiffré | DoT 853, DoH 443 : voir [[DNS_et_sa_securite]] |

Un résolveur récent n'envoie à chaque serveur que la partie utile du nom : c'est la **minimisation** [S5].

### Interne et externe
| Vue | Contenu |
|---|---|
| Externe | Web, courriel : le strict nécessaire |
| Interne | Serveurs, imprimantes, contrôleurs de domaine |

Ne pas publier de noms internes. Éviter un domaine interne que l'on ne possède pas ; prendre un sous-domaine du sien, par exemple `interne.exemple.fr`.

### Diagnostic, dans l'ordre
| Question | Commande |
|---|---|
| Le poste interroge-t-il le bon serveur ? | `resolvectl status`, `Get-DnsClientServerAddress` |
| Le résolveur sait-il ? | `dig @<résolveur> nom` |
| La source dit-elle autre chose ? | `dig @<autorité> nom +norec` |
| Où la chaîne casse-t-elle ? | `dig +trace nom` |
| Est-ce DNSSEC ? | `dig nom +cd` : si cela marche, oui |
| Le fichier `hosts` ? | À regarder **avant** de s'énerver |

Détails des commandes : [[Guide_nslookup_et_dig]].

## Risques et attaques
| Erreur courante | Conséquence |
|---|---|
| Résolveur ouvert à Internet | Sert à attaquer des tiers par amplification |
| Même serveur pour les deux rôles | Cache exposé, panne commune |
| Transfert de zone libre | Tout le plan du réseau livré |
| `CNAME` vers un service résilié | Un tiers le reprend : **sous-domaine détourné** |
| Domaine non renouvelé | Perte du site et du courriel |
| Un seul serveur | Arrêt général |

Attaques et protections : [[DNS_et_sa_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Résolveur réservé aux clients internes | Essentiel | Avis | — |
| Rôles résolveur et autorité séparés | Renforcé | Avis | — |
| Au moins deux serveurs par zone, sur deux réseaux | Essentiel | Avis | [S1] |
| Transferts de zone limités aux secondaires, avec clé TSIG | Essentiel | Avis | — |
| Revue des `CNAME` à chaque arrêt de service | Essentiel | Avis | — |
| Compte du registre protégé par double authentification, renouvellement automatique | Essentiel | Avis | — |
| Minimisation des requêtes activée | Renforcé | Norme | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y bind9 dnsutils iproute2
mkdir -p ~/lab && cd ~/lab
```

**`hierarchie.sh`**
```bash
# Une mini-hiérarchie DNS : fausse racine, zone « test », zone « entreprise.test », chacune sur sa propre adresse
mkdir -p ~/dns && cd ~/dns
for i in 1 2 3; do ip addr add 10.53.0.$i/24 dev lo; done
soa='$TTL 300
@ IN SOA ns.lab. admin.lab. 2026122601 3600 900 604800 60'
printf '%s\n' "$soa" '@ IN NS a.racine.' 'a.racine. IN A 10.53.0.1' 'test. IN NS ns.test.' 'ns.test. IN A 10.53.0.2' > racine
printf '%s\n' "$soa" '@ IN NS ns.test.' 'ns IN A 10.53.0.2' 'entreprise IN NS ns.entreprise.test.' 'ns.entreprise IN A 10.53.0.3' > test
printf '%s\n' "$soa" '@ IN NS ns' 'ns IN A 10.53.0.3' '@ IN MX 10 mail' 'mail IN A 10.0.0.25' 'www 20 IN A 10.0.0.80' 'portail IN CNAME www' '_sip._tcp IN SRV 10 5 5061 voix' 'voix IN A 10.0.0.50' '*.demo IN A 10.0.0.99' > entreprise
lance() { cat > $1.conf <<EOF
options { directory "$PWD"; listen-on { 10.53.0.$2; }; listen-on-v6 { none; }; recursion no; pid-file none; session-keyfile none; dnssec-validation no; };
controls { };
zone "$3" { type primary; file "$1"; };
EOF
named -c $1.conf -u root 2>/dev/null; }
lance racine 1 .; lance test 2 test; lance entreprise 3 entreprise.test
printf '. 300 IN NS a.racine.\na.racine. 300 IN A 10.53.0.1\n' > indices
cat > resolveur.conf <<EOF
options { directory "$PWD"; listen-on { 127.0.0.1; }; listen-on-v6 { none; }; recursion yes; allow-recursion { 127.0.0.1; }; dnssec-validation no; pid-file none; session-keyfile none; qname-minimization relaxed; empty-zones-enable no; };
controls { };
zone "." { type hint; file "indices"; };
EOF
named -c resolveur.conf -u root 2>/dev/null; sleep 1
```

```bash
. ./hierarchie.sh
echo "nameserver 127.0.0.1" > /etc/resolv.conf          # machine jetable uniquement
echo "== 1. Suivre la chaîne"
dig +trace +nodnssec @10.53.0.1 www.entreprise.test | grep -vE "^$|^; |^;; global"
echo "== 2. Le cache : même question à 2 secondes d'écart"
for i in 1 2; do dig +noall +answer @127.0.0.1 portail.entreprise.test; sleep 2; done
echo "== 3. Nom absent, puis type absent"
dig +noall +comments +authority @127.0.0.1 absent.entreprise.test | grep -E "status|SOA"
dig +noall +comments @127.0.0.1 www.entreprise.test AAAA | grep -E "status|QUERY:"
echo "== 4. Service et joker"
dig +short @127.0.0.1 _sip._tcp.entreprise.test SRV; dig +short @127.0.0.1 nimporte.demo.entreprise.test
echo "== 5. Le serveur d'autorité refuse le reste"
dig @10.53.0.3 +noall +comments example.com | grep -E "status|WARN"
echo "== 6. Autorité ou cache ?"
for s in 10.53.0.3 127.0.0.1; do echo "$s $(dig +noall +comments @$s www.entreprise.test | grep 'flags: qr')"; done
```

Résultat obtenu :
```text
== 1. Suivre la chaîne
.			300	IN	NS	a.racine.
;; Received 77 bytes from 10.53.0.1#53(10.53.0.1) in 0 ms
test.			300	IN	NS	ns.test.
;; Received 109 bytes from 10.53.0.1#53(a.racine) in 0 ms
entreprise.test.	300	IN	NS	ns.entreprise.test.
;; Received 109 bytes from 10.53.0.2#53(ns.test) in 0 ms
www.entreprise.test.	20	IN	A	10.0.0.80
entreprise.test.	300	IN	NS	ns.entreprise.test.
;; Received 125 bytes from 10.53.0.3#53(ns.entreprise.test) in 0 ms
== 2. Le cache : même question à 2 secondes d'écart
portail.entreprise.test. 300	IN	CNAME	www.entreprise.test.
www.entreprise.test.	20	IN	A	10.0.0.80
portail.entreprise.test. 298	IN	CNAME	www.entreprise.test.
www.entreprise.test.	18	IN	A	10.0.0.80
== 3. Nom absent, puis type absent
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 36242
entreprise.test.	60	IN	SOA	ns.lab. admin.lab. 2026122601 3600 900 604800 60
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 23343
;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1
== 4. Service et joker
10 5 5061 voix.entreprise.test.
10.0.0.99
== 5. Le serveur d'autorité refuse le reste
;; ->>HEADER<<- opcode: QUERY, status: REFUSED, id: 25139
;; WARNING: recursion requested but not available
== 6. Autorité ou cache ?
10.53.0.3 ;; flags: qr aa rd; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1
127.0.0.1 ;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1
```

**Questions**
1. Quel serveur a donné la réponse finale ?
2. Combien de temps un nom créé **juste après** une recherche ratée reste-t-il introuvable ici ?
3. Quel drapeau distingue la source du cache ?

*Réponses :* 1. 10.53.0.3, celui de la zone. 2. Jusqu'à 60 secondes, dernier champ du SOA. 3. `aa`.

## Fiches liées
- [[DNS_et_sa_securite]]
- [[Guide_nslookup_et_dig]]
- [[DHCP]]
- [[Comparatif_des_protocoles_IT]]
- [[SPF_autoriser_les_serveurs]]

## Sources
- [S1] *RFC 1034 - Domain Names - Concepts and Facilities*, IETF, version STD 13, 1987-11 — https://www.rfc-editor.org/rfc/rfc1034.txt
- [S2] *RFC 1035 - Domain Names - Implementation and Specification*, IETF, version STD 13, 1987-11 — https://www.rfc-editor.org/rfc/rfc1035.txt
- [S3] *RFC 2308 - Negative Caching of DNS Queries*, IETF, version RFC 2308, 1998-03 — https://www.rfc-editor.org/rfc/rfc2308.txt
- [S4] *RFC 6891 - Extension Mechanisms for DNS (EDNS(0))*, IETF, version STD 75, 2013-04 — https://www.rfc-editor.org/rfc/rfc6891.txt
- [S5] *RFC 9156 - DNS Query Name Minimisation to Improve Privacy*, IETF, version RFC 9156, 2021-11 — https://www.rfc-editor.org/rfc/rfc9156.txt
- [S6] *RFC 9460 - Service Binding and Parameter Specification via the DNS (SVCB and HTTPS)*, IETF, version RFC 9460, 2023-11 — https://www.rfc-editor.org/rfc/rfc9460.txt
- [S7] *RFC 9499 - DNS Terminology*, IETF, version BCP 219, 2024-03 — https://www.rfc-editor.org/rfc/rfc9499.txt
