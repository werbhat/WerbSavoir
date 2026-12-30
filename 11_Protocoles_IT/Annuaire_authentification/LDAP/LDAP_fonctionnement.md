---
id: SAV-11-012
titre: LDAP - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Annuaire_authentification/LDAP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 4511 - LDAP - The Protocol"
    organisme: IETF
    version: "RFC 4511"
    date: 2006-06
    url: https://www.rfc-editor.org/rfc/rfc4511.txt
  - titre: "RFC 4513 - LDAP - Authentication Methods and Security Mechanisms"
    organisme: IETF
    version: "RFC 4513"
    date: 2006-06
    url: https://www.rfc-editor.org/rfc/rfc4513.txt
  - titre: "RFC 4514 - LDAP - String Representation of Distinguished Names"
    organisme: IETF
    version: "RFC 4514"
    date: 2006-06
    url: https://www.rfc-editor.org/rfc/rfc4514.txt
  - titre: "RFC 4515 - LDAP - String Representation of Search Filters"
    organisme: IETF
    version: "RFC 4515"
    date: 2006-06
    url: https://www.rfc-editor.org/rfc/rfc4515.txt
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "LDAP Injection Prevention Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/LDAP_Injection_Prevention_Cheat_Sheet.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# LDAP : fonctionnement

## L'essentiel en 3 lignes
- LDAP interroge un **annuaire** : personnes, groupes, machines, rangés dans un arbre.
- Active Directory, OpenLDAP et la plupart des applications d'entreprise le parlent.
- Trois notions suffisent pour débuter : le **DN** (où), le **filtre** (quoi), le ***bind*** (qui je suis).

## Fonctionnement
### L'arbre
```text
dc=lab,dc=test
 ├─ ou=personnes
 │    ├─ uid=amartin      objectClass: inetOrgPerson, mail, title…
 │    └─ uid=bdurand
 ├─ ou=groupes
 │    └─ cn=admins        member: uid=amartin,ou=personnes,dc=lab,dc=test
 └─ ou=services
      └─ cn=intranet      compte technique d'une application
```
| Mot | Sens |
|---|---|
| **DN** | Chemin complet et unique, du plus précis au plus général [S3] |
| **RDN** | Le premier morceau : `uid=amartin` |
| **Base** | D'où commence la recherche |
| **Classe d'objet** | Quels attributs sont permis ou obligatoires |
| **Schéma** | L'ensemble des classes et attributs |

### Ports
| Port [S5] | Usage |
|---|---|
| 389 | LDAP, avec ou sans StartTLS |
| **636** | LDAPS : TLS dès le début |
| 3268 / 3269 | Catalogue global d'Active Directory, sans / avec TLS |

### Opérations [S1]
| Opération | Rôle |
|---|---|
| **Bind** | S'identifier |
| **Search** | Chercher |
| Compare | Vérifier une valeur |
| Add, Modify, Delete, ModifyDN | Modifier |
| Unbind | Terminer |
| Extended | StartTLS, changement de mot de passe |

### Portée d'une recherche
| Option | Cherche |
|---|---|
| `-s base` | L'entrée seule |
| `-s one` | Un niveau dessous |
| `-s sub` | Tout le sous-arbre (défaut) |

### Les filtres
| Besoin | Filtre [S4] |
|---|---|
| Égalité | `(uid=amartin)` |
| Commence par | `(title=Tech*)` |
| Attribut présent | `(mail=*)` |
| **ET** | `(&(objectClass=inetOrgPerson)(title=Comptable))` |
| **OU** | `(\|(uid=amartin)(uid=bdurand))` |
| **NON** | `(!(mail=*))` |
| Groupes d'une personne | `(member=uid=amartin,ou=personnes,dc=lab,dc=test)` |

L'opérateur est **devant** : `(&(A)(B)(C))`.

### Filtres Active Directory
| Besoin | Filtre |
|---|---|
| Un compte | `(sAMAccountName=amartin)` |
| Utilisateurs seulement | `(&(objectCategory=person)(objectClass=user))` |
| Comptes désactivés | `(userAccountControl:1.2.840.113556.1.4.803:=2)` |
| Mot de passe sans expiration | `(userAccountControl:1.2.840.113556.1.4.803:=65536)` |
| Groupes, **imbrication comprise** | `(member:1.2.840.113556.1.4.1941:=<DN>)` |
| Comptes de service avec SPN | `(&(objectCategory=person)(servicePrincipalName=*))` |

Le long nombre est une règle de comparaison : `…803` = « ce bit est à 1 », `…1941` = « suivre la chaîne ».

### Comment une application vérifie un mot de passe
```text
1. L'application se connecte avec SON compte technique
2. Elle cherche (uid=amartin)            → obtient le DN
3. Elle tente un bind avec CE DN et le mot de passe saisi
4. Succès → elle cherche les groupes     → décide des droits
```
Elle ne doit **jamais** lire ou comparer elle-même l'attribut du mot de passe. Et elle doit **refuser un mot de passe vide** : selon le serveur, un *bind* avec un nom et sans mot de passe est traité comme anonyme et **réussit** [S2].

### Commandes
| Besoin | Commande |
|---|---|
| Chercher | `ldapsearch -x -LLL -H ldaps://srv -D <DN> -W -b <base> '<filtre>' attribut` |
| Qui suis-je ? | `ldapwhoami …` |
| Modifier | `ldapmodify -f changement.ldif` |
| Windows | `Get-ADUser -LDAPFilter '(…)'` |

`-x` : authentification simple. `-W` : demande le mot de passe, sans le laisser dans l'historique. `1.1` : aucun attribut, seulement le DN.

### Codes d'erreur
| Code | Sens | Piste |
|---|---|---|
| 8 | Authentification forte requise | Signature ou TLS exigés |
| 13 | Confidentialité requise | Employer TLS |
| 32 | Objet inexistant | Base fausse |
| 48 | Authentification inappropriée | Anonyme interdit |
| **49** | Identifiants incorrects | DN ou mot de passe ; compte verrouillé côté AD |
| 50 | Droits insuffisants | ACL |

## Risques et attaques
| Risque | Explication |
|---|---|
| *Bind* simple sur 389 sans TLS | DN et mot de passe **lisibles** |
| Lecture anonyme | Tout l'organigramme offert |
| **Injection dans le filtre** | L'exercice : une saisie `*` devient « tout le monde » |
| Compte technique administrateur | Une application compromise livre l'annuaire |

Les protections sont détaillées dans [[LDAP_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S7] |
| LDAPS ou StartTLS **exigé**, certificat vérifié | Essentiel | Norme | [S2] |
| Saisies échappées avant d'entrer dans un filtre | Essentiel | Recommandation | [S6] |
| Mot de passe vide refusé par l'application | Essentiel | Norme | [S2] |
| Compte technique par application, lecture seule | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y slapd ldap-utils openssl python3
mkdir -p ~/lab && cd ~/lab
```

**`annuaire.ldif`**
```ldif
dn: dc=lab,dc=test
objectClass: dcObject
objectClass: organization
o: Lab
dc: lab

dn: ou=personnes,dc=lab,dc=test
objectClass: organizationalUnit
ou: personnes

dn: ou=groupes,dc=lab,dc=test
objectClass: organizationalUnit
ou: groupes

dn: ou=services,dc=lab,dc=test
objectClass: organizationalUnit
ou: services

dn: uid=amartin,ou=personnes,dc=lab,dc=test
objectClass: inetOrgPerson
uid: amartin
cn: Alex Martin
sn: Martin
title: Technicien
telephoneNumber: 0100000001
mail: amartin@lab.test
userPassword: Mot-de-passe-lab-1

dn: uid=bdurand,ou=personnes,dc=lab,dc=test
objectClass: inetOrgPerson
uid: bdurand
cn: Bao Durand
sn: Durand
title: Comptable
mail: bdurand@lab.test
userPassword: Mot-de-passe-lab-2

dn: cn=intranet,ou=services,dc=lab,dc=test
objectClass: applicationProcess
objectClass: simpleSecurityObject
cn: intranet
userPassword: Compte-intranet-lab

dn: cn=admins,ou=groupes,dc=lab,dc=test
objectClass: groupOfNames
cn: admins
member: uid=amartin,ou=personnes,dc=lab,dc=test
```

**`slapd.sh`**
```bash
# Démarre un annuaire de lab. Argument : « ouvert » ou « durci »
L=$PWD; pkill slapd; sleep .5; rm -rf base; mkdir -p base
if [ ! -f ca.crt ]; then
  openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=CA Lab" -keyout ca.key -out ca.crt 2>/dev/null
  openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=ldap.lab.test" -CA ca.crt -CAkey ca.key -addext basicConstraints=critical,CA:FALSE \
    -addext subjectAltName=IP:127.0.0.1 -keyout ldap.key -out ldap.crt 2>/dev/null
fi
{ for s in core cosine inetorgperson; do echo "include /etc/ldap/schema/$s.schema"; done
cat <<EOF
modulepath /usr/lib/ldap
moduleload back_mdb
TLSCACertificateFile $L/ca.crt
TLSCertificateFile $L/ldap.crt
TLSCertificateKeyFile $L/ldap.key
password-hash {SSHA}
EOF
[ "$1" = durci ] && cat <<EOF
# Rien sans chiffrement, rien sans identité
security simple_bind=128
disallow bind_anon
require authc
TLSProtocolMin 3.3
sizelimit 50
EOF
cat <<EOF
database mdb
suffix "dc=lab,dc=test"
rootdn "cn=admin,dc=lab,dc=test"
rootpw Admin-de-lab
directory $L/base
index uid,cn,member eq
EOF
[ "$1" = durci ] && cat <<EOF
access to attrs=userPassword by self write by anonymous auth by * none
access to attrs=telephoneNumber by self write by * none
access to dn.subtree="ou=personnes,dc=lab,dc=test" by dn.exact="cn=intranet,ou=services,dc=lab,dc=test" read by self read by * none
access to * by users read by * none
EOF
true; } > slapd.conf
slapadd -f slapd.conf -l annuaire.ldif 2>/dev/null; slapd -f slapd.conf -h "ldap://127.0.0.1 ldaps://127.0.0.1" 2>/dev/null; sleep 1
```

**`filtre_ldap.py`**
```python
# Construire un filtre à partir d'une saisie : la mauvaise et la bonne façon
import subprocess
def echapper(s):       # RFC 4515 : \ * ( ) et l'octet nul
    return "".join("\\%02x" % ord(c) if c in "\\*()\0" else c for c in s)
def chercher(f):
    o = subprocess.run(["ldapsearch", "-x", "-LLL", "-H", "ldap://127.0.0.1", "-b", "ou=personnes,dc=lab,dc=test", f, "uid"], capture_output=True, text=True)
    return [l[5:] for l in o.stdout.splitlines() if l.startswith("uid:")] or o.stderr.strip().splitlines()[:1]
for saisie in ("bdurand", "*", "x)(|(uid=*"):
    print(f"saisie {saisie!r}")
    print("   collée telle quelle :", chercher(f"(&(uid={saisie})(title=Comptable))"))
    print("   échappée            :", chercher(f"(&(uid={echapper(saisie)})(title=Comptable))"), " filtre", f"(uid={echapper(saisie)})")
```

```bash
bash slapd.sh ouvert          # annuaire sans protection
S() { ldapsearch -x -LLL -H ldap://127.0.0.1 -b dc=lab,dc=test "$@"; }
echo "== 1. Les branches"; S -s one dn | grep dn; echo "== 2. Les techniciens"; S '(&(objectClass=inetOrgPerson)(title=Tech*))' uid mail; echo "== 3. Les groupes de amartin"; S '(member=uid=amartin,ou=personnes,dc=lab,dc=test)' cn
echo "== 4. Vérifier un mot de passe, comme une application"; S '(uid=amartin)' 1.1; ldapwhoami -x -H ldap://127.0.0.1 -D uid=amartin,ou=personnes,dc=lab,dc=test -w Mot-de-passe-lab-1; ldapwhoami -x -H ldap://127.0.0.1 -D uid=amartin,ou=personnes,dc=lab,dc=test -w faux
echo "== 5. Saisie collée dans un filtre"; python3 filtre_ldap.py
```

Résultat obtenu :
```text
== 1. Les branches
dn: ou=groupes,dc=lab,dc=test
dn: ou=services,dc=lab,dc=test
dn: ou=personnes,dc=lab,dc=test
== 2. Les techniciens
dn: uid=amartin,ou=personnes,dc=lab,dc=test
uid: amartin
mail: amartin@lab.test

== 3. Les groupes de amartin
dn: cn=admins,ou=groupes,dc=lab,dc=test
cn: admins

== 4. Vérifier un mot de passe, comme une application
dn: uid=amartin,ou=personnes,dc=lab,dc=test

dn:uid=amartin,ou=personnes,dc=lab,dc=test
ldap_bind: Invalid credentials (49)
== 5. Saisie collée dans un filtre
saisie 'bdurand'
   collée telle quelle : ['bdurand']
   échappée            : ['bdurand']  filtre (uid=bdurand)
saisie '*'
   collée telle quelle : ['bdurand']
   échappée            : []  filtre (uid=\2a)
saisie 'x)(|(uid=*'
   collée telle quelle : ['ldap_search_ext: Bad search filter (-7)']
   échappée            : []  filtre (uid=x\29\28|\28uid=\2a)
```

**Questions**
1. Quel est l'effet de la saisie `*`, non échappée ?
2. Pourquoi `(title=Comptable)` n'a-t-il pas protégé ?
3. Écrire le filtre « techniciens sans adresse de courriel ».

*Réponses :* 1. Elle trouve un compte sans connaître son nom. 2. Il limite le résultat, pas la saisie. 3. `(&(title=Tech*)(!(mail=*)))`.

## Fiches liées
- [[LDAP_securite]]
- [[LDAPS_sur_Active_Directory]]
- [[Kerberos_et_NTLM]]
- [[Guide_PowerShell]]

## Sources
- [S1] *RFC 4511 - LDAP: The Protocol*, IETF, version RFC 4511, 2006-06 — https://www.rfc-editor.org/rfc/rfc4511.txt
- [S2] *RFC 4513 - LDAP: Authentication Methods and Security Mechanisms*, IETF, version RFC 4513, 2006-06 — https://www.rfc-editor.org/rfc/rfc4513.txt
- [S3] *RFC 4514 - LDAP: String Representation of Distinguished Names*, IETF, version RFC 4514, 2006-06 — https://www.rfc-editor.org/rfc/rfc4514.txt
- [S4] *RFC 4515 - LDAP: String Representation of Search Filters*, IETF, version RFC 4515, 2006-06 — https://www.rfc-editor.org/rfc/rfc4515.txt
- [S5] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S6] *LDAP Injection Prevention Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/LDAP_Injection_Prevention_Cheat_Sheet.html
- [S7] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
