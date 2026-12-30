---
id: SAV-11-013
titre: LDAP - sécurité
domaine: 11_Protocoles_IT
sous_domaine: Annuaire_authentification/LDAP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 4513 - LDAP - Authentication Methods and Security Mechanisms"
    organisme: IETF
    version: "RFC 4513"
    date: 2006-06
    url: https://www.rfc-editor.org/rfc/rfc4513.txt
  - titre: "LDAP signing for Active Directory Domain Services"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/ldap-signing
  - titre: "LDAP channel binding and LDAP signing requirements for Windows (KB4520412)"
    organisme: Microsoft
    version: "page consultée"
    date: 2025-01-03
    url: https://support.microsoft.com/en-us/topic/2020-2023-and-2024-ldap-channel-binding-and-ldap-signing-requirements-for-windows-kb4520412-ef185fb8-00f7-167d-744c-f299a66fc00a
  - titre: "OpenLDAP Administrator's Guide - Access Control"
    organisme: OpenLDAP
    version: "2.6"
    date: 2026-12-26
    url: https://www.openldap.org/doc/admin26/access-control.html
  - titre: "OpenLDAP Administrator's Guide - Security Considerations"
    organisme: OpenLDAP
    version: "2.6"
    date: 2026-12-26
    url: https://www.openldap.org/doc/admin26/security.html
  - titre: "LDAP Injection Prevention Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/LDAP_Injection_Prevention_Cheat_Sheet.html
  - titre: "Display Filter Reference - Lightweight Directory Access Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/l/ldap.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# LDAP : sécurité

## L'essentiel en 3 lignes
- L'annuaire décide **qui entre partout** : c'est l'une des cibles les plus précieuses.
- Quatre verrous : **TLS exigé**, **pas d'anonyme**, **droits par attribut**, **signature** côté Active Directory.
- L'exercice compare un annuaire ouvert, dont on lit un mot de passe, et le même après durcissement.

## Fonctionnement
### LDAPS, StartTLS, signature : ne pas confondre
| Protection | Où | Protège de |
|---|---|---|
| **LDAPS** (636) | TLS dès le début | Écoute, modification, faux serveur |
| **StartTLS** (389) | TLS demandé ensuite | Idem, **si le client l'exige** |
| **Signature LDAP** | Active Directory, Kerberos ou NTLM | Modification, relais |
| **Scellement** (*sealing*) | Idem, avec chiffrement [S2] | Écoute en plus |
| **Liaison au canal** (*channel binding*) | Active Directory, sur TLS | **Relais NTLM** vers LDAPS [S2] |

Un LDAPS sans vérification du certificat ne protège pas d'un faux serveur. La RFC impose au client de vérifier l'identité du serveur [S1].

### Active Directory : état des réglages par défaut
| Version [S2] | Signature exigée par le contrôleur de domaine |
|---|---|
| Windows Server 2022 et avant | **Non** |
| Windows Server 2025, **nouveau** domaine | Oui |
| Domaine migré | À vérifier soi-même |

| Côté client [S2] | |
|---|---|
| Windows 11 24H2 et Windows Server 2025 | Chiffrement LDAP demandé par défaut |

### Mettre en place la signature sans casser
| Étape | Action |
|---|---|
| 1 | Chercher l'événement **2887** [S3] : résumé des connexions non signées |
| 2 | Augmenter le niveau de journal « 16 LDAP Interface Events » à 2 [S3] |
| 3 | Lire **2889** [S3] : adresse et compte de chaque client faible |
| 4 | Corriger : copieurs, applications, NAS, pare-feu |
| 5 | Exiger la signature par stratégie de groupe |
| 6 | Liaison au canal : « si prise en charge », suivre **3039**, puis « toujours » |

```powershell
# Clients qui se connectent sans protection, regroupés (contrôleur de domaine, lecture seule)
Get-WinEvent -FilterHashtable @{LogName='Directory Service'; Id=2889} -MaxEvents 1000 |
  ForEach-Object { '{0}  {1}' -f $_.Properties[0].Value, $_.Properties[1].Value } |
  Group-Object | Sort-Object Count -Descending | Select-Object Count, Name
```
Commande non exécutée ici, faute de domaine de test.

### OpenLDAP : réglages
| Ligne | Effet |
|---|---|
| `security simple_bind=128` | Pas de mot de passe sans chiffrement fort |
| `disallow bind_anon` [S5] | Refuse le *bind* anonyme |
| `require authc` [S5] | Interdit l'accès **sans** identité |
| `TLSProtocolMin 3.3` | TLS 1.2 au moins |
| `sizelimit 50` | Limite l'aspiration de l'annuaire |

`disallow bind_anon` **ne suffit pas** : la documentation précise que l'accès anonyme reste possible sans `require authc` [S5].

### Droits : l'ordre compte
```text
access to attrs=userPassword          ← règle 1 : la plus précise d'abord
    by self write
    by anonymous auth                 ← permet seulement de vérifier un mot de passe
    by * none
access to dn.subtree="ou=personnes,…"
    by dn.exact="cn=intranet,…" read
    by self read
    by * none
access to *                           ← règle générale en dernier
    by users read
```
La **première** règle dont la cible correspond s'applique, puis la première ligne `by` [S4].

### Mots de passe stockés
| Point | À faire |
|---|---|
| Format | Empreinte lente et salée ; `slappasswd` au minimum, Argon2 si le module est présent |
| Import | `slapadd` et LDIF gardent ce qu'on leur donne : **un mot de passe en clair reste en clair** |
| Lecture | Personne, pas même l'application |

### Applications
| À vérifier dans chaque application reliée | Bon réglage |
|---|---|
| Adresse | `ldaps://` avec un **nom**, pas une IP |
| Certificat | Autorité interne installée, vérification active |
| Compte | Dédié, lecture seule, limité à la branche utile |
| Mot de passe du compte | Coffre, renouvelé |
| Saisie | Échappée [S6] |

**Test d'une console d'administration** : si l'on peut changer l'**adresse** du serveur LDAP sans ressaisir le mot de passe du compte, un attaquant ayant accès à la console le récupère en l'envoyant chez lui.

## Risques et attaques
| Attaque | Parade |
|---|---|
| Écoute d'un *bind* simple | TLS exigé |
| **Relais NTLM vers LDAP** | Signature et liaison au canal ; NTLM réduit |
| Aspiration de l'annuaire par un compte ordinaire | Droits, limite de taille, alerte |
| Injection de filtre | Échappement |
| Essais de mots de passe | Verrouillage, alerte sur le code 49 répété |
| Compte technique volé | Droits minimaux, adresse source limitée |
| Mot de passe dans l'attribut « description » | Recherche régulière et correction |

### Détecter
| Signal | Où |
|---|---|
| Recherche `(objectClass=*)` à la racine | Journal LDAP |
| Beaucoup de `servicePrincipalName=*` | Préparation d'une attaque Kerberos |
| *Bind* simple en clair | Filtre `ldap.simple` sur une capture [S7] |
| Codes 49 en série depuis une adresse | Journal, événement 4625 |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S8] |
| *Bind* simple interdit sans TLS | Essentiel | Norme | [S1] |
| Accès anonyme interdit : `bind_anon` **et** `require authc` | Essentiel | Recommandation | [S5] |
| Signature LDAP exigée sur les contrôleurs de domaine | Essentiel | Recommandation | [S2] |
| Liaison au canal activée après audit | Renforcé | Recommandation | [S3] |
| Droits par attribut, mots de passe illisibles | Essentiel | Recommandation | [S4] |
| Échappement des saisies | Essentiel | Recommandation | [S6] |
| Limite de taille et alerte sur l'aspiration | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y slapd ldap-utils openssl tshark tcpdump
mkdir -p ~/lab && cd ~/lab
```

Reprendre `annuaire.ldif` et `slapd.sh` de la fiche [[LDAP_fonctionnement]].
```bash
export LDAPTLS_CACERT=$PWD/ca.crt; A="uid=amartin,ou=personnes,dc=lab,dc=test"; I="cn=intranet,ou=services,dc=lab,dc=test"
B() { ldapsearch -x -LLL -b dc=lab,dc=test "$@" 2>&1 | grep -v "^$" | grep -v "additional info" | head -6; }
echo "== ouvert"; bash slapd.sh ouvert; tcpdump -i lo -w l.pcap -U port 389 2>/dev/null & sleep 1
B -H ldap://127.0.0.1 '(uid=bdurand)' telephoneNumber userPassword mail
ldapwhoami -x -H ldap://127.0.0.1 -D $A -w Mot-de-passe-lab-1; sleep 1; kill %1; tshark -n -r l.pcap -Y ldap.simple -T fields -e ldap.name -e ldap.simple 2>/dev/null
echo "== durci"; bash slapd.sh durci
echo "- anonyme"; B -H ldap://127.0.0.1 '(uid=*)' uid
echo "- mot de passe en clair"; ldapwhoami -x -H ldap://127.0.0.1 -D $A -w Mot-de-passe-lab-1
echo "- StartTLS exigé"; ldapwhoami -x -ZZ -H ldap://127.0.0.1 -D $A -w Mot-de-passe-lab-1
echo "- certificat non vérifiable"; LDAPTLS_CACERT=/dev/null ldapwhoami -x -H ldaps://127.0.0.1 -D $A -w Mot-de-passe-lab-1
echo "- mot de passe vide"; ldapwhoami -x -H ldaps://127.0.0.1 -D $A -w ''
echo "- intranet lit les personnes"; B -H ldaps://127.0.0.1 -D $I -w Compte-intranet-lab '(objectClass=inetOrgPerson)' uid telephoneNumber userPassword
echo "- amartin lit les autres"; B -H ldaps://127.0.0.1 -D $A -w Mot-de-passe-lab-1 '(objectClass=inetOrgPerson)' uid
```

Résultat obtenu :
```text
== ouvert
dn: uid=bdurand,ou=personnes,dc=lab,dc=test
mail: bdurand@lab.test
userPassword:: TW90LWRlLXBhc3NlLWxhYi0y
dn:uid=amartin,ou=personnes,dc=lab,dc=test
	
uid=amartin,ou=personnes,dc=lab,dc=test	Mot-de-passe-lab-1
== durci
- anonyme
ldap_bind: Inappropriate authentication (48)
- mot de passe en clair
ldap_bind: Confidentiality required (13)
	additional info: confidentiality required
- StartTLS exigé
dn:uid=amartin,ou=personnes,dc=lab,dc=test
- certificat non vérifiable
ldap_sasl_bind(SIMPLE): Can't contact LDAP server (-1)
- mot de passe vide
ldap_bind: Server is unwilling to perform (53)
	additional info: unauthenticated bind (DN with no password) disallowed
- intranet lit les personnes
dn: uid=amartin,ou=personnes,dc=lab,dc=test
uid: amartin
dn: uid=bdurand,ou=personnes,dc=lab,dc=test
uid: bdurand
- amartin lit les autres
dn: uid=amartin,ou=personnes,dc=lab,dc=test
uid: amartin
```

**Questions**
1. Décoder `TW90LWRlLXBhc3NlLWxhYi0y` avec `base64 -d`. Quelles deux fautes ont permis cela ?
2. « certificat non vérifiable » : le refus vient-il du serveur ?
3. L'intranet obtient `uid` mais ni téléphone, ni mot de passe. Grâce à quoi ?

*Réponses :* 1. Aucun droit sur l'attribut, et un mot de passe importé en clair. 2. Non, du **client** : c'est le comportement voulu. 3. Aux deux premières règles d'accès.

## Fiches liées
- [[LDAP_fonctionnement]]
- [[LDAPS_sur_Active_Directory]]
- [[Kerberos_et_NTLM]]
- [[Injections_SQL_et_commandes]]

## Sources
- [S1] *RFC 4513 - LDAP: Authentication Methods and Security Mechanisms*, IETF, version RFC 4513, 2006-06 — https://www.rfc-editor.org/rfc/rfc4513.txt
- [S2] *LDAP signing for Active Directory Domain Services*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/ldap-signing
- [S3] *LDAP channel binding and LDAP signing requirements for Windows (KB4520412)*, Microsoft, version page consultée, 2025-01-03 — https://support.microsoft.com/en-us/topic/2020-2023-and-2024-ldap-channel-binding-and-ldap-signing-requirements-for-windows-kb4520412-ef185fb8-00f7-167d-744c-f299a66fc00a
- [S4] *OpenLDAP Administrator's Guide - Access Control*, OpenLDAP, version 2.6, 2026-12-26 — https://www.openldap.org/doc/admin26/access-control.html
- [S5] *OpenLDAP Administrator's Guide - Security Considerations*, OpenLDAP, version 2.6, 2026-12-26 — https://www.openldap.org/doc/admin26/security.html
- [S6] *LDAP Injection Prevention Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/LDAP_Injection_Prevention_Cheat_Sheet.html
- [S7] *Display Filter Reference: Lightweight Directory Access Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/l/ldap.html
- [S8] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
