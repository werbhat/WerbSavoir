---
id: SAV-09-016
titre: Certificat X.509 et chaîne de confiance
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "RFC 9525 - Service Identity in TLS"
    organisme: IETF
    version: "Standards Track"
    date: 2023-11
    url: https://www.rfc-editor.org/rfc/rfc9525.txt
  - titre: "RFC 3161 - Internet X.509 PKI Time-Stamp Protocol (TSP)"
    organisme: IETF
    version: "Standards Track"
    date: 2001-08
    url: https://www.rfc-editor.org/rfc/rfc3161.txt
  - titre: "OID repository - 1.2.840.113583.1.1.5"
    organisme: OID Repository
    version: "page consultée"
    date: 2026-12-26
    url: https://oid-base.com/get/1.2.840.113583.1.1.5
  - titre: "Chrome Certificate Transparency Policy"
    organisme: Google
    version: "page consultée"
    date: 2026-12-26
    url: https://googlechrome.github.io/CertificateTransparency/ct_policy.html
  - titre: "RFC 6962 - Certificate Transparency"
    organisme: IETF
    version: "Experimental"
    date: 2013-06
    url: https://www.rfc-editor.org/rfc/rfc6962.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Certificat X.509 et chaîne de confiance

## L'essentiel en 3 lignes
- Un certificat lie une **clé publique** à un **nom**, pour des **usages** et une **durée** donnés ; une autorité le signe.
- Le client remonte la chaîne jusqu'à une **racine** qu'il connaît déjà : c'est elle, et elle seule, qui donne la confiance.
- Le nom vérifié est celui du **SAN** (nom alternatif), pas le nom commun (CN).

## Fonctionnement
| Champ | Rôle [S1] |
|---|---|
| Sujet, émetteur | Qui est certifié, par qui |
| Validité | Date de début et de fin |
| *Subject Alternative Name* | Noms DNS, adresses IP, adresses électroniques couverts |
| *Basic Constraints* | Dit si le certificat est une autorité, et combien de niveaux peuvent suivre |
| *Key Usage*, *Extended Key Usage* | Usages permis : serveur, client, signature de code… |
| Points de publication | Où trouver la liste de révocation et le certificat de l'émetteur |

**Ce que vérifie le client**, en simplifié : chaque signature de la chaîne, les dates, le droit de chaque autorité à en signer d'autres, l'usage, la révocation, la présence de la racine dans son magasin, et enfin le nom demandé.

La RFC 9525 interdit d'utiliser le nom commun pour identifier un service [S2].

### Les définitions à connaître

**Le problème résolu** : une clé publique est une suite de chiffres **anonyme**. Rien ne dit si celle que vous recevez vient de votre banque ou d'un attaquant. Le certificat apporte la réponse d'un tiers.

- **Certificat** : fichier **public** qui contient un nom, une clé publique et la signature d'une autorité sur l'ensemble. Il ne contient **aucun secret** ([[Formats_de_certificats_et_conversions]]).
- **Autorité de certification (AC, *CA*)** : entité dont la clé privée signe les certificats.
- **Racine** : autorité placée au sommet, dont le certificat est signé par **elle-même**. Cette signature ne prouve rien : la confiance vient uniquement de sa présence dans le magasin.
- **Magasin de confiance (*trust store*)** : liste de racines acceptées d'avance par un système ou un logiciel ([[Magasins_de_confiance_par_systeme]]).
- **Intermédiaire** : autorité signée par une autre, qui émet au quotidien.
- **Feuille** : certificat final, celui d'un serveur ou d'une personne, qui n'a pas le droit d'en signer d'autres.
- **Auto-signé** : émetteur et sujet identiques. Toutes les racines le sont ; un serveur auto-signé n'a, lui, aucun garant.

> **Comparaison** : le certificat est une carte d'identité, l'AC la préfecture, le magasin la liste des préfectures reconnues. Montrer la carte ne suffit pas : il faut prouver que l'on est la personne. En TLS, c'est la **signature faite avec la clé privée** qui le prouve. Copier le certificat d'un site ne permet donc pas de l'imiter.

### Les 6 questions à se poser pour **tout** problème de certificat

```mermaid
flowchart LR
    Q1["1. Qui est le sujet ?<br/>(CN / SAN)"] --> Q2["2. Qui l'a émis ?<br/>(Issuer)"]
    Q2 --> Q3["3. Mon client fait-il<br/>confiance à cet émetteur ?<br/>(trust store)"]
    Q3 --> Q4["4. Est-il valide<br/>maintenant ?<br/>(dates, révocation)"]
    Q4 --> Q5["5. Est-il autorisé pour<br/>cet usage ?<br/>(KU / EKU)"]
    Q5 --> Q6["6. Ai-je la chaîne complète<br/>et la clé privée associée ?"]
```

Ces six questions suffisent à orienter la plupart des diagnostics (avis).

### Qu'est-ce qu'un certificat X.509 ?

Un certificat est un **document signé par une autorité** qui affirme : *« cette clé publique appartient à ce sujet, pour ces usages, entre ces deux dates »*.

```text
┌──────────────────────────────────────────────────────────┐
│ CERTIFICAT X.509 v3                                      │
│ ├─ Version : 3                                           │
│ ├─ Serial Number : numéro unique chez l'émetteur         │
│ ├─ Signature Algorithm : sha256WithRSAEncryption         │
│ ├─ Issuer  : CN=Mon CA Intermédiaire, O=Ma Société       │
│ ├─ Validity : Not Before / Not After                     │
│ ├─ Subject : CN=www.exemple.test, O=…                    │
│ ├─ Subject Public Key Info : algo + clé publique         │
│ ├─ Extensions (v3) :                                     │
│ │   ├─ Basic Constraints  (CA:TRUE/FALSE, pathlen)       │
│ │   ├─ Key Usage          (digitalSignature, keyCertSign…)│
│ │   ├─ Extended Key Usage (serverAuth, codeSigning…)     │
│ │   ├─ Subject Alternative Name (DNS, IP, email, UPN)    │
│ │   ├─ Subject Key Identifier / Authority Key Identifier │
│ │   ├─ CRL Distribution Points                           │
│ │   ├─ Authority Information Access (OCSP, CA Issuers)   │
│ │   ├─ Certificate Policies                              │
│ │   ├─ Name Constraints   (sur CA uniquement)            │
│ │   └─ SCT (Certificate Transparency)                    │
│ └─ Signature de l'émetteur sur tout ce qui précède       │
└──────────────────────────────────────────────────────────┘
```

#### Les champs, expliqués

Un certificat a trois parties [S1] : le **contenu à signer** (`tbsCertificate`, *to be signed*), l'**algorithme** de signature, et la **signature** de l'émetteur sur les octets du contenu. Changer une seule lettre du contenu invalide la signature.

| Champ | Ce qu'il faut comprendre |
|---|---|
| **Version** | La version 3 est notée `2` dans le fichier, car on compte à partir de zéro. Elle seule permet les extensions |
| **Numéro de série** | Unique chez **un** émetteur : le couple (émetteur, numéro) identifie le certificat. C'est lui qui figure dans une CRL. Au plus 20 octets [S1] |
| **Émetteur, sujet** | Des **noms distinctifs** (*DN*), suites d'attributs : `C` pays, `O` organisation, `OU` service, `CN` nom commun |
| **Validité** | Deux dates en temps universel. Une horloge fausse suffit à faire refuser un bon certificat |
| **Clé publique** | L'algorithme et la valeur de la clé du **sujet**, pas celle de l'émetteur |
| **Algorithme de signature** | Celui de l'**émetteur** : une AC en RSA peut signer la clé P-384 d'un serveur |

**ASN.1, DER, PEM** : ASN.1 est le langage qui **décrit** la structure. DER est la règle qui la transforme en octets, d'une seule façon possible ; cette unicité est indispensable, puisqu'on signe des octets. PEM est ce DER écrit en Base64 entre deux lignes d'en-tête. En DER, chaque élément s'écrit **type, longueur, valeur** : `02 01 02` se lit « entier, 1 octet, valeur 2 ».

**OID** : numéro unique et universel d'un objet, écrit avec des points. `1.3.6.1.5.5.7.3.1` désigne l'usage « serveur TLS » dans tous les logiciels du monde.

**Extension critique** : un drapeau qui dit « si vous ne comprenez pas cette extension, **refusez** le certificat ». Sans ce drapeau, une extension inconnue peut être ignorée [S1]. Exemple : une contrainte de noms non critique serait ignorée par un vieux logiciel, et ne protégerait pas.

#### Extensions critiques à maîtriser

| Extension | Rôle | Piège fréquent |
|-----------|------|----------------|
| **Subject Alternative Name (SAN)** | Liste des noms valides. **Les navigateurs ignorent le CN** | Certificat sans SAN = erreur `NET::ERR_CERT_COMMON_NAME_INVALID` |
| **Basic Constraints** | `CA:TRUE` = peut émettre ; `pathlen:n` limite la profondeur | Feuille avec `CA:TRUE` = faille ; CA intermédiaire sans `CA:TRUE` = chaîne rejetée |
| **Key Usage (KU)** | Opérations de clé permises : `digitalSignature`, `keyEncipherment`, `keyCertSign`, `cRLSign`… | CA sans `keyCertSign` |
| **Extended Key Usage (EKU)** | Usage applicatif : serveur, client, code, mail… | Cert serveur sans `serverAuth` ; cert code signing sans `codeSigning` |
| **AKI / SKI** | Identifiants de clés pour chaîner | Mauvais AKI = chaîne non construite |
| **AIA** | URL de l'émetteur (CA Issuers) et de l'OCSP | URL inaccessible depuis un réseau isolé |
| **CRL DP** | URL des listes de révocation | Idem |
| **Name Constraints** | Restreint les noms qu'une CA peut émettre | Très utile pour une CA interne |

**Trois extensions que l'on confond** :

- **`pathlen`** : nombre d'autorités **intermédiaires** permises **en dessous**. `pathlen:0` signifie « peut signer des feuilles, mais aucune autorité ». Ce n'est pas le nombre de certificats émis [S1].
- **KU ou EKU ?** Le *Key Usage* décrit l'**opération** (signer, chiffrer une clé, signer un certificat). L'*Extended Key Usage* décrit l'**application** (serveur web, code, courriel). Les deux doivent l'autoriser [S1].
- ***Name Constraints*** : périmètre de noms imposé à une autorité et à toutes celles du dessous [S1]. Avec `permitted;DNS:labo.test`, un certificat pour `www.autre.test` est refusé, même bien signé. C'est la meilleure protection quand on demande à un tiers d'approuver votre racine.

#### Les EKU à connaître (OID)

| EKU | OID | Usage |
|-----|-----|-------|
| serverAuth | 1.3.6.1.5.5.7.3.1 | Serveur TLS |
| clientAuth | 1.3.6.1.5.5.7.3.2 | Client TLS (mTLS), 802.1X |
| codeSigning | 1.3.6.1.5.5.7.3.3 | Signature de code |
| emailProtection | 1.3.6.1.5.5.7.3.4 | S/MIME |
| timeStamping | 1.3.6.1.5.5.7.3.8 | Horodatage : seul usage du certificat, extension **critique** [S3] |
| OCSPSigning | 1.3.6.1.5.5.7.3.9 | Répondeur OCSP |
| Smart Card Logon (MS) | 1.3.6.1.4.1.311.20.2.2 | Ouverture de session Windows par carte |
| Document Signing (MS) | 1.3.6.1.4.1.311.10.3.12 | Signature Office/documents |
| PDF Signing (Adobe) | 1.2.840.113583.1.1.5 [S4] | Signature de PDF |

### La chaîne de confiance

```mermaid
flowchart TB
    R["🏛️ CA Racine (Root)<br/>auto-signée · hors-ligne · 10-25 ans<br/>présente dans les trust stores"]
    I1["🏢 CA Intermédiaire A<br/>(émission TLS) · 3-10 ans"]
    I2["🏢 CA Intermédiaire B<br/>(code signing) · 3-10 ans"]
    L1["🌐 Certificat serveur<br/>www.exemple.test"]
    L2["👤 Certificat client<br/>alice@exemple.test"]
    L3["📦 Certificat code signing<br/>Éditeur SAS"]
    R -->|signe| I1
    R -->|signe| I2
    I1 -->|signe| L1
    I1 -->|signe| L2
    I2 -->|signe| L3
```

**Comment un maillon s'accroche au suivant.** Trois éléments doivent concorder :
1. l'**émetteur** de l'un est le **sujet** de l'autre ;
2. l'**AKI** de l'un (identifiant de la clé de l'émetteur) est le **SKI** de l'autre (identifiant de sa propre clé) ;
3. la **clé publique** de l'autre vérifie la signature de l'un.

L'AKI et le SKI ne servent qu'à **chercher** le bon certificat [S1]. La concordance des noms est obligatoire, mais n'importe qui peut écrire un nom : seule la signature **prouve** quelque chose.

**Pourquoi des intermédiaires ?** La clé de la racine reste **hors-ligne** (coffre/HSM). Si une intermédiaire est compromise, on la révoque sans perdre la racine.

*Les durées du schéma sont des ordres de grandeur (avis).*

**Validation d'une chaîne par un client** (RFC 5280, simplifié) :

1. Construire le chemin feuille → intermédiaire(s) → racine (via AKI/SKI/AIA).
2. Vérifier **chaque signature** avec la clé publique du maillon supérieur.
3. Vérifier **les dates** de chaque certificat.
4. Vérifier **Basic Constraints / pathlen / Name Constraints** des CA.
5. Vérifier **KU/EKU** de la feuille vs usage demandé.
6. Vérifier la **révocation** (CRL / OCSP / stapling).
7. La racine doit être **dans le trust store** local.
8. Vérifier que le **nom demandé** figure dans le SAN (TLS).

**Ce que donne chaque défaut**, mesuré dans l'exercice 2 :

| Défaut | Code d'OpenSSL | Message |
|---|---|---|
| Intermédiaire oublié par le serveur, ou racine inconnue | 20 | `unable to get local issuer certificate` |
| Mauvais usage étendu | 26 | `unsuitable certificate purpose` |
| Nom demandé absent du SAN | 62 | `hostname mismatch` |
| Date dépassée | 10 | `certificate has expired` |
| Nom hors de la contrainte de l'AC | 47 | `permitted subtree violation` |
| Trop d'autorités sous un `pathlen` | 25 | `path length constraint exceeded` |
| Signé par une feuille, `CA:FALSE` | 79 | `invalid CA certificate` |

> **Erreur 20, deux causes différentes** : l'intermédiaire manque (le **serveur** est mal configuré) ou la racine est inconnue (le **client** ne l'a pas). Le numéro `depth` aide : `0` désigne la feuille, donc un maillon manquant juste au-dessus d'elle ; un nombre plus grand désigne un problème plus haut dans la chaîne. Importer la racine ne corrige que le second cas.

### Certificate Transparency (CT)

Journaux publics, en ajout seul, où sont enregistrés les certificats TLS publics. Ce n'est pas l'autorité mais le **navigateur** qui l'impose : Chrome refuse un certificat public sans **SCT** (*Signed Certificate Timestamps*) conformes à sa politique [S5].

**Comment cela fonctionne** [S6] :
1. L'AC soumet le certificat à un journal public.
2. Le journal répond par un **SCT** : une **promesse signée** d'ajouter le certificat dans un délai fixé.
3. Le serveur présente le SCT avec son certificat, le plus souvent à l'intérieur même du certificat.
4. Le navigateur vérifie la signature du SCT.

Le journal est un **arbre de Merkle** [S6] : on peut prouver qu'un certificat y figure, et que rien n'a été effacé ([[Fonctions_de_hachage]]).

> **Limite** : la CT n'**empêche** pas une émission frauduleuse, elle la rend **visible**. Elle ne sert que si quelqu'un surveille. Autre conséquence : les noms de vos serveurs deviennent publics. Un nom interne parlant ne doit pas figurer dans un certificat public ; utilisez une AC interne, ou un certificat joker.

Intérêt défensif : **surveiller** les certificats émis pour vos domaines (crt.sh, Censys, services de monitoring) = détecter une émission frauduleuse.

```bash
# Rechercher tous les certificats d'un domaine (via crt.sh, JSON)
curl -s 'https://crt.sh/?q=%25.exemple.test&output=json' | jq -r '.[].name_value' | sort -u
```

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Magasins de confiance différents** : le navigateur, Java, Python ou le système peuvent chacun avoir le leur. D'où le « ça marche ici, pas là » (avis).
- **Certificat feuille déclaré autorité** : il pourrait en signer d'autres.
- **Racine ajoutée à la légère** : elle peut faire accepter n'importe quel site sur le poste.
- **Certificat joker** (`*.exemple.fr`) : le vol d'une seule clé touche tous les sous-domaines (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier le nom avec le SAN, jamais avec le CN | Essentiel | Norme | [S2] |
| Marquer les autorités, et elles seules, `CA:TRUE` | Essentiel | Norme | [S1] |
| Limiter les usages au strict nécessaire (un seul usage étendu) | Renforcé | Avis | — |
| Contrôler qui peut ajouter une racine sur les postes | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `ca-certificates`.

```bash
cd "$(mktemp -d)"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout labo.key -out labo.crt -days 30 \
  -subj "/CN=nom-trompeur.test" -addext "subjectAltName=DNS:labo.test" \
  -addext "basicConstraints=critical,CA:FALSE" -addext "extendedKeyUsage=serverAuth" 2>/dev/null
openssl x509 -in labo.crt -noout -subject -issuer -dates -ext subjectAltName,basicConstraints,extendedKeyUsage
for nom in labo.test nom-trompeur.test; do
  echo "- $nom"; openssl x509 -in labo.crt -noout -checkhost $nom
done
ls /etc/ssl/certs/*.pem | wc -l        # racines approuvées par ce système
```

1. Pourquoi `nom-trompeur.test` est-il refusé alors qu'il figure dans le sujet ?
2. Combien de racines votre système approuve-t-il ? Les connaissez-vous ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : neuf vérifications, huit refus

Le script crée une petite PKI, puis provoque chaque défaut du tableau ci-dessus.

```bash
cd "$(mktemp -d)"
cle() { openssl genpkey -algorithm EC -pkeyopt group:P-384 -out $1.key; }
signer() {   # signer <nom> <émetteur> <extensions>
  cle $1; openssl req -new -key $1.key -subj "/CN=$1" -out $1.csr
  printf '%b' "$3" > $1.ext
  openssl x509 -req -in $1.csr -CA $2.crt -CAkey $2.key -days 30 -extfile $1.ext -out $1.crt 2>/dev/null
}
cle racine; openssl req -x509 -key racine.key -subj "/CN=racine" -days 60 -out racine.crt \
  -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign"
signer inter racine "basicConstraints=critical,CA:TRUE,pathlen:0\nkeyUsage=critical,keyCertSign,cRLSign\nnameConstraints=critical,permitted;DNS:labo.test\n"
signer site inter "basicConstraints=critical,CA:FALSE\nextendedKeyUsage=serverAuth\nsubjectAltName=DNS:www.labo.test\n"
signer ailleurs inter "basicConstraints=critical,CA:FALSE\nextendedKeyUsage=serverAuth\nsubjectAltName=DNS:www.autre.test\n"
signer fille inter "basicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign\n"
signer petite fille "basicConstraints=critical,CA:FALSE\nsubjectAltName=DNS:a.labo.test\n"
signer pirate site "basicConstraints=critical,CA:FALSE\nsubjectAltName=DNS:b.labo.test\n"
v() { echo "- $1"; shift; openssl verify "$@" 2>&1 | grep -E "OK$|^error" | head -1; }
v "chaîne complète"                    -CAfile racine.crt -untrusted inter.crt site.crt
v "intermédiaire oublié"               -CAfile racine.crt site.crt
v "racine inconnue"                    -untrusted inter.crt -no-CAfile -no-CApath -no-CAstore site.crt
v "mauvais usage (client)"             -CAfile racine.crt -untrusted inter.crt -purpose sslclient site.crt
v "mauvais nom"                        -CAfile racine.crt -untrusted inter.crt -verify_hostname mail.labo.test site.crt
v "date dépassée (dans 40 jours)"      -CAfile racine.crt -untrusted inter.crt -attime $(($(date +%s) + 40*86400)) site.crt
v "nom hors du domaine permis"         -CAfile racine.crt -untrusted inter.crt ailleurs.crt
v "une autorité de trop (pathlen:0)"   -CAfile racine.crt -untrusted inter.crt -untrusted fille.crt petite.crt
v "signé par un simple certificat"     -CAfile racine.crt -untrusted inter.crt -untrusted site.crt pirate.crt
echo "--- structure"; openssl asn1parse -in site.crt | head -4; openssl x509 -in site.crt -outform DER | wc -c
```

3. Associez chaque message à l'une des six questions du début de la fiche.
4. `ailleurs.crt` est correctement signé : pourquoi est-il refusé ? Contre qui cela protège-t-il ?
5. Dans la structure, retrouvez la version du certificat. Pourquoi `02` et non `03` ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Formats_de_certificats_et_conversions]]
- [[Certificats_cote_serveur]]
- [[Depannage_des_certificats]]

## Sources
- [S1] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *RFC 9525 - Service Identity in TLS*, IETF, version Standards Track, 2023-11 — https://www.rfc-editor.org/rfc/rfc9525.txt
- [S3] *RFC 3161 - Internet X.509 PKI Time-Stamp Protocol (TSP)*, IETF, version Standards Track, 2001-08 — https://www.rfc-editor.org/rfc/rfc3161.txt
- [S4] *OID repository - 1.2.840.113583.1.1.5*, OID Repository, version page consultée, 2026-12-26 — https://oid-base.com/get/1.2.840.113583.1.1.5
- [S5] *Chrome Certificate Transparency Policy*, Google, version page consultée, 2026-12-26 — https://googlechrome.github.io/CertificateTransparency/ct_policy.html
- [S6] *RFC 6962 - Certificate Transparency*, IETF, version Experimental, 2013-06 — https://www.rfc-editor.org/rfc/rfc6962.txt
