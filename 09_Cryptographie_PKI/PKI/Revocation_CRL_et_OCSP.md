---
id: SAV-09-019
titre: Révoquer un certificat - CRL et OCSP
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "RFC 6960 - Online Certificate Status Protocol - OCSP"
    organisme: IETF
    version: "Standards Track"
    date: 2013-06
    url: https://www.rfc-editor.org/rfc/rfc6960.txt
  - titre: "OCSP Service Has Reached End of Life"
    organisme: Let's Encrypt
    version: "annonce"
    date: 2025-08-06
    url: https://letsencrypt.org/2025/08/06/ocsp-service-has-reached-end-of-life
  - titre: "Key Management Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
  - titre: "RFC 7633 - X.509v3 TLS Feature Extension"
    organisme: IETF
    version: "Standards Track"
    date: 2015-10
    url: https://www.rfc-editor.org/rfc/rfc7633.txt
  - titre: "CRLite - Fast, private, and comprehensive certificate revocation checking in Firefox"
    organisme: Mozilla
    version: "billet"
    date: 2025-08
    url: https://hacks.mozilla.org/2025/08/crlite-fast-private-and-comprehensive-certificate-revocation-checking-in-firefox/
  - titre: "Request Filtering"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/iis/configuration/system.webserver/security/requestfiltering/
  - titre: "certutil"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Révoquer un certificat : CRL et OCSP

## L'essentiel en 3 lignes
- Révoquer, c'est annoncer qu'un certificat ne doit plus être accepté **avant** sa date de fin.
- Une **CRL** est une liste signée, publiée régulièrement ; **OCSP** répond en ligne pour un certificat précis.
- Le piège numéro un : une CRL **périmée** peut bloquer d'un coup tous les services qui la vérifient.

## Fonctionnement
| | CRL [S1] | OCSP [S2] |
|---|---|---|
| Principe | Liste complète téléchargée et gardée en cache | Une question, une réponse signée |
| Fraîcheur | Jusqu'à la prochaine publication (`nextUpdate`) | Plus fine |
| Hors ligne | Possible, en copiant la liste | Non |
| Faiblesse | Délai, taille | Disponibilité, vie privée |

- Une **CRL delta** ne contient que les changements depuis la liste complète.
- **Raisons utiles** : `keyCompromise` (clé volée), `superseded` (remplacé), `cessationOfOperation` (service arrêté), `certificateHold` (suspension) [S1].
- Les adresses de publication sont **gravées dans chaque certificat** : prévoyez un nom DNS dédié et durable (avis). Publiez en HTTP : la RFC met en garde contre les dépendances circulaires créées par HTTPS [S1].
- Sur Internet, la tendance s'inverse : Let's Encrypt a **arrêté OCSP** le 6 août 2025, notamment pour la vie privée, et ne publie plus que des CRL [S3]. En interne, OCSP garde son intérêt (avis).

**Le problème résolu** : un certificat est un fichier signé, que l'on ne peut ni reprendre ni modifier. Des copies existent partout, et la signature reste bonne jusqu'à la date de fin. Si la clé est volée au deuxième mois, il faut donc **publier ailleurs** l'information « ne l'acceptez plus », et que le vérificateur pense à la consulter.

**La révocation ne protège que si trois conditions sont réunies** : l'AC publie, le vérificateur télécharge, et il **refuse** en cas de doute.

| Comportement | Si l'information est injoignable… | Conséquence |
|---|---|---|
| **Souple** (*soft-fail*) | Il accepte | Un attaquant qui bloque le trafic vers l'AC annule la protection |
| **Strict** (*hard-fail*) | Il refuse | Une panne du serveur de CRL arrête tous les services |

Il n'y a pas de bon choix universel : strict pour un VPN ou une ouverture de session, avec une publication redondante ; souple souvent ailleurs, avec des certificats courts.

```mermaid
flowchart LR
    I["Clé volée"] --> S["Signalement"]
    S --> R["Révocation<br/>dans l'AC"]
    R --> P["Publication<br/>CRL"]
    P --> T["Téléchargement<br/>par le client"]
    T --> F["Refus"]
```

Chaque flèche prend du temps. Le délai réel est leur **somme**, et le maillon le plus long est presque toujours le cache du client.

### Révocation : annuler un certificat avant expiration

| Mécanisme | Principe | Avantages | Limites |
|-----------|----------|-----------|---------|
| **CRL** (RFC 5280) | Liste signée des numéros de série révoqués, publiée périodiquement | Simple, hors-ligne possible | Taille, délai de propagation |
| **OCSP** (RFC 6960) | Requête en ligne « ce certificat est-il révoqué ? » | Temps réel | Vie privée, disponibilité du répondeur |
| **OCSP Stapling** | Le serveur joint la réponse OCSP signée au handshake | Perf + vie privée | Config serveur |
| **OCSP Must-Staple** | Extension *TLS Feature* [S5] imposant le stapling | Robustesse | Risque d'indispo si mal géré |
| **CRLite / CRLSets** | Listes compressées poussées dans Firefox (depuis la version 137 [S6]) et dans Chrome | Rapide, privé | Spécifique au navigateur |

⚠️ Let's Encrypt a **abandonné OCSP au profit des CRL** en 2025 [S3]. Ne bâtissez pas une stratégie 100 % OCSP pour la WebPKI.

La tendance de fond : **durées de vie courtes = la révocation devient moins critique** (voir [[Cycle_de_vie_des_certificats]]).

### Révocation en profondeur — CRL

#### Anatomie d'une CRL (RFC 5280)

| Champ | Rôle |
|---|---|
| **Issuer** | L'AC qui signe la CRL (doit correspondre à l'émetteur du certificat vérifié) |
| **thisUpdate** | Date de publication |
| **nextUpdate** | Date **avant laquelle** une nouvelle CRL sera publiée — les clients **gardent la CRL en cache jusqu'à cette date** |
| **CRL Number** | Numéro croissant (permet de détecter un retour en arrière) |
| **Liste des révoqués** | Numéro de série + date de révocation + **code raison** |
| **Delta CRL Indicator** | Présent sur une CRL delta : numéro de la CRL de base de référence |
| **Freshest CRL** | Dans une CRL de base : où trouver la CRL delta |
| **Signature** | Clé de l'AC |

**Comment un client s'en sert, pas à pas** :
1. il lit l'adresse dans l'extension CDP du certificat ;
2. il télécharge la CRL, ou prend celle de son cache si `nextUpdate` n'est pas passé ;
3. il vérifie la **signature** de la liste et ses dates ;
4. il cherche le **numéro de série** du certificat ;
5. il recommence pour chaque intermédiaire de la chaîne.

**La CRL ne contient ni nom ni certificat**, seulement des numéros de série. Elle n'est pas secrète et n'a pas besoin d'un canal protégé : sa signature suffit [S1].

**Une entrée peut-elle disparaître ?** Oui, mais pas avant d'avoir figuré dans une CRL publiée **après** la fin de validité du certificat [S1]. Ensuite, le certificat est refusé par sa seule date. C'est ce qui empêche la liste de grossir sans fin.

**Conséquence pour la signature de code** : une signature horodatée reste valable après l'expiration. L'autorité a donc intérêt à conserver ces révocations plus longtemps.

#### Codes raison

| Code | Raison | Usage |
|---|---|---|
| 0 | unspecified | Par défaut, à éviter |
| 1 | **keyCompromise** | Clé privée volée ou exposée → **urgence** |
| 2 | cACompromise | L'AC elle-même est compromise |
| 3 | affiliationChanged | Changement de service, d'organisation |
| 4 | **superseded** | Remplacé par un nouveau certificat (renouvellement anticipé) |
| 5 | **cessationOfOperation** | Service ou serveur retiré |
| 6 | **certificateHold** | Suspension **réversible** (seul code annulable) |
| 8 | removeFromCRL | Utilisé dans une delta CRL pour lever une suspension |
| 9 | privilegeWithdrawn | Droits retirés |
| 10 | aACompromise | Autorité d'attributs compromise (rare) |

**Choisir la bonne raison change l'effet** : avec `keyCompromise`, toutes les signatures passées deviennent suspectes, et l'on indique si possible la **date** de la compromission. Avec `superseded` ou `cessationOfOperation`, le certificat est simplement retiré, et rien de ce qu'il a signé n'est remis en cause.

**Pourquoi se méfier de `certificateHold`** : une suspension puis une levée ne laissent aucune trace dans la CRL complète suivante ; seule une delta la signale, avec la raison `removeFromCRL` [S1]. Il devient impossible de dire plus tard si une signature faite ce jour-là était valable. À réserver à une carte égarée que l'on pense retrouver.

#### CRL de base, CRL delta et recouvrement

```text
Base CRL (1 semaine) ──────────────────────────────────────►
 Delta (1 jour) ─► Delta ─► Delta ─► Delta ─► ...
                   (contient seulement les révocations depuis la base)
```

- **CRL de base** : liste complète, publiée peu souvent (grosse).
- **CRL delta** : seulement les révocations depuis la dernière base → révocation visible **en moins de 24 h** sans republier une grosse liste.
- **Recouvrement (overlap)** : AD CS fixe `nextUpdate = date de publication + période + recouvrement`, tout en republiant **avant** l'expiration. Ainsi, une nouvelle CRL est disponible **avant** que l'ancienne n'expire dans les caches clients.

**Exemple chiffré** avec une base hebdomadaire et une delta quotidienne :

| Moment | Événement |
|---|---|
| Lundi 08 h 00 | Publication de la base, `nextUpdate` au lundi suivant |
| Mardi 08 h 00 | Delta n° 1 ; un client la met en cache |
| Mardi 09 h 00 | Clé volée, certificat **révoqué** dans l'AC, sans publication forcée |
| Mercredi 08 h 00 | Delta n° 2 : la révocation est **publiée** |
| Mercredi, selon le cache | Le client la télécharge et **refuse** |

Près de 24 heures d'exposition avec delta, jusqu'à **6 jours** sans elle. `certutil -crl` supprime l'attente de publication, mais **pas** celle du cache des clients.

> ⚠️ **Le piège n° 1 des PKI** : une **CRL expirée** (surtout celle de la **racine hors ligne**) fait échouer la vérification de **tous** les certificats de la chaîne → LDAPS, 802.1X, VPN, cartes à puce, RDP… tombent d'un coup. Erreur typique : `0x80092013 CRYPT_E_REVOCATION_OFFLINE`.

> ⚠️ **Mise en cache** : un client Windows garde une CRL jusqu'à son `nextUpdate`. Une révocation n'est donc vue qu'à la prochaine CRL **téléchargée** par le client → c'est l'intérêt des delta CRL et d'OCSP pour les certificats sensibles.

**Combien pèse une CRL ?** Mesuré dans l'exercice 2 : environ 49 octets par révocation avec son code raison. Mille entrées font 49 Ko, un million en ferait près de 50 Mo, à télécharger par chaque client. C'est la raison des delta, des CRL découpées par AC, et d'OCSP.

#### Révoquer — Windows (AD CS)
Codes acceptés par `certutil -revoke`, dont `-1` pour lever une suspension : [S8].

```powershell
# Trouver le numéro de série
certutil -view -restrict "CommonName=web01.exemple.lan" -out "RequestID,SerialNumber,NotAfter,Disposition"

# Révoquer (code raison : 1 = keyCompromise, 4 = superseded, 5 = cessationOfOperation, 6 = hold)
certutil -revoke 1a00000004f2c3e1d2b0a9000000000004 1

# Lever une suspension (uniquement si raison 6 / certificateHold)
certutil -revoke 1a00000004f2c3e1d2b0a9000000000004 -1

# Publier immédiatement (sinon : à la prochaine échéance)
certutil -crl          # base + delta
certutil -crl delta    # delta seule
```
Interface graphique : `certsrv.msc` → *Certificats délivrés* → clic droit → *Toutes les tâches* → *Révoquer le certificat*, puis *Certificats révoqués* → *Toutes les tâches* → *Publier*.

#### Révoquer — Linux (mini-PKI de la fiche Monter_une_PKI_avec_OpenSSL)

```bash
openssl ca -config intermediate/intermediate.cnf -revoke leafs/web01.crt -crl_reason keyCompromise
openssl ca -config intermediate/intermediate.cnf -gencrl -out intermediate/crl/intermediate.crl.pem
openssl crl -in intermediate/crl/intermediate.crl.pem -noout -text          # contrôle

# Vérifier un certificat en tenant compte de la CRL
cat intermediate/certs/ca-chain.crt intermediate/crl/intermediate.crl.pem > /tmp/chain+crl.pem
openssl verify -crl_check -CAfile /tmp/chain+crl.pem leafs/web01.crt
#   → "error 23 at 0 depth lookup: certificate revoked"
```

Côté serveur web (vérification des certificats **clients** en mTLS) :
```nginx
ssl_client_certificate /etc/nginx/pki/ca-chain.crt;
ssl_verify_client      on;
ssl_crl                /etc/nginx/pki/intermediate.crl.pem;   # à recharger après chaque nouvelle CRL
```
```apache
SSLCARevocationFile  /etc/httpd/pki/intermediate.crl.pem
SSLCARevocationCheck chain
```

### Publier les CRL et les certificats d'AC (CDP / AIA)

#### Rôle des extensions

| Extension | Contenu | Utilisée par le client pour… |
|---|---|---|
| **CDP** (CRL Distribution Points) | URL(s) de la CRL | Vérifier la révocation |
| **AIA — caIssuers** | URL du certificat de l'AC émettrice | Reconstruire la chaîne si l'intermédiaire manque |
| **AIA — OCSP** | URL du répondeur OCSP | Vérifier la révocation en ligne |

> ✅ **Bonnes pratiques** : URL **HTTP** (et non HTTPS : on ne vérifie pas la révocation avec un canal qui dépend lui-même de la révocation) ; nom DNS **dédié** (`pki.exemple.lan`) pour pouvoir déplacer le serveur ; LDAP seulement si **tous** les clients sont membres du domaine.

> ⚠️ **Ces URL sont gravées dans chaque certificat émis**. Les changer n'affecte que les **futurs** certificats ; les anciennes URL doivent rester joignables jusqu'à l'expiration du dernier certificat qui les contient.

#### Variables et codes de publication AD CS
*Tableaux non recoupés avec une page de Microsoft. Contrôlez votre réglage avec `certutil -getreg CA\CRLPublicationURLs`, qui affiche le sens de chaque code.*

**Variables** utilisables dans les URL :

| Variable | Signification |
|---|---|
| `%1` | Nom DNS du serveur AC |
| `%2` | Nom NetBIOS du serveur |
| `%3` | Nom de l'AC (« sanitized ») |
| `%4` | Suffixe de nom de certificat (`(1)`, `(2)`… après renouvellement) |
| `%6` | Conteneur de configuration AD |
| `%7` | Nom de l'AC tronqué (objets LDAP) |
| `%8` | Suffixe de nom de CRL (index de clé après renouvellement avec nouvelle clé) |
| `%9` | Insère `+` pour les noms de CRL delta |
| `%10` / `%11` | Classe d'objet CDP / AC (LDAP) |

**Codes (masque de bits)** placés devant l'URL dans `certutil -setreg` :

| CDP (`CRLPublicationURLs`) | | AIA (`CACertPublicationURLs`) | |
|---|---|---|---|
| 1 | Publier la CRL à cet emplacement | 1 | Publier le certificat d'AC à cet emplacement |
| 2 | Inclure dans le CDP des certificats émis | 2 | Inclure dans l'AIA des certificats émis |
| 4 | Inclure dans les CRL (localiser les delta) | 32 | Inclure dans l'extension OCSP |
| 8 | Inclure dans toutes les CRL | | |
| 64 | Publier les CRL delta à cet emplacement | | |
| 128 | Inclure dans l'extension IDP des CRL | | |

#### Configuration type d'une CA d'émission

```powershell
# CDP : écrire localement (base + delta = 1+64 = 65), annoncer l'URL HTTP (2+4 = 6)
certutil -setreg CA\CRLPublicationURLs "65:C:\Windows\system32\CertSrv\CertEnroll\%3%8%9.crl\n6:http://pki.exemple.lan/CertEnroll/%3%8%9.crl"

# AIA : écrire localement (1), annoncer l'URL HTTP (2), annoncer l'OCSP (32)
certutil -setreg CA\CACertPublicationURLs "1:C:\Windows\system32\CertSrv\CertEnroll\%1_%3%4.crt\n2:http://pki.exemple.lan/CertEnroll/%1_%3%4.crt\n32:http://ocsp.exemple.lan/ocsp"

# Périodes : base 1 semaine, delta 1 jour, recouvrements
certutil -setreg CA\CRLPeriodUnits 1
certutil -setreg CA\CRLPeriod "Weeks"
certutil -setreg CA\CRLOverlapUnits 2
certutil -setreg CA\CRLOverlapPeriod "Days"
certutil -setreg CA\CRLDeltaPeriodUnits 1
certutil -setreg CA\CRLDeltaPeriod "Days"
certutil -setreg CA\CRLDeltaOverlapUnits 12
certutil -setreg CA\CRLDeltaOverlapPeriod "Hours"

# Durée maximale des certificats émis
certutil -setreg CA\ValidityPeriodUnits 2
certutil -setreg CA\ValidityPeriod "Years"

Restart-Service certsvc
certutil -crl
```

**Racine hors ligne** : pas de delta (`CRLDeltaPeriodUnits 0`), CRL de 6 à 12 mois, recouvrement de plusieurs semaines.

#### Servir les CRL avec IIS (CRL delta)

Le `+` du nom de fichier delta est bloqué par défaut par IIS, qui refuse les URL à double échappement [S7] :
```powershell
& "$env:windir\system32\inetsrv\appcmd.exe" set config "Default Web Site/CertEnroll" `
  -section:system.webServer/security/requestFiltering -allowDoubleEscaping:true
```
Sous Linux (nginx), il suffit de servir le dossier en HTTP avec le bon type MIME :
```nginx
server {
    listen 80;
    server_name pki.exemple.lan;
    root /srv/pki;
    location ~ \.crl$ { default_type application/pkix-crl; }
    location ~ \.crt$ { default_type application/pkix-cert; }
}
```

#### Routine de la racine hors ligne (à planifier !)

1. Démarrer la racine (machine hors réseau, coffre, double contrôle).
2. `certutil -crl` → nouvelle CRL dans `C:\Windows\System32\CertSrv\CertEnroll`.
3. Copier `*.crl` (et `*.crt` si changement) sur une **clé USB dédiée**.
4. Sur un serveur membre du domaine :

```powershell
certutil -dspublish -f "Exemple Root CA G1.crl"        # publication AD (si CDP LDAP)
Copy-Item *.crl \\pki\CertEnroll\                       # publication HTTP
```

5. Vérifier depuis un client (`certutil -URL`, voir plus bas), éteindre la racine, consigner l'opération.
6. **Créer un rappel** au moins **un mois avant** le prochain `nextUpdate`.

#### Vérifier la santé de la PKI

```powershell
pkiview.msc                                   # Enterprise PKI : état de chaque URL AIA / CDP / OCSP (vert / rouge)
certutil -verify -urlfetch .\web01.cer        # télécharge et vérifie toute la chaîne, CRL et OCSP
certutil -URL .\web01.cer                     # outil graphique de récupération d'URL
certutil -dump .\Exemple-Issuing-CA.crl       # lire une CRL (thisUpdate / nextUpdate)
certutil -getreg CA\CRLPublicationURLs        # relire la configuration
certutil -urlcache crl delete                 # vider le cache CRL du client (tests)
```
```bash
curl -sI http://pki.exemple.lan/CertEnroll/Exemple-Issuing-CA.crl     # HTTP 200 attendu
curl -s http://pki.exemple.lan/CertEnroll/Exemple-Issuing-CA.crl | openssl crl -inform DER -noout -lastupdate -nextupdate
```

### OCSP — le répondeur en ligne

**Le principe** : au lieu de télécharger toute la liste, le client demande « que vaut le numéro 4F2A ? ». Le répondeur renvoie une réponse **signée et datée** [S2].

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur web
    participant O as Répondeur OCSP
    Note over C,O: OCSP simple
    C->>S: Connexion TLS
    S->>C: Certificat
    C->>O: Numéro de série ?
    O->>C: good, signé et daté
    Note over C,O: Avec agrafage (stapling)
    S->>O: Mon numéro de série ?
    O->>S: good, signé et daté
    S->>C: Certificat + réponse agrafée
```

**Les trois réponses, à lire avec attention** [S2] :
- `good` : **aucun certificat portant ce numéro n'est révoqué**. Cela ne prouve **pas** que ce certificat a été émis. Un faux certificat fabriqué avec une clé d'AC volée peut donc recevoir `good` ;
- `revoked` : révoqué, avec la date et la raison ;
- `unknown` : le répondeur ne connaît pas ce certificat, le plus souvent parce qu'il ne s'occupe pas de cette AC.

Les **erreurs** (`tryLater`, `unauthorized`…) ne sont **pas signées** [S2] : un attaquant placé sur le trajet peut les fabriquer. Un client souple les traite comme une absence de réponse, et accepte.

**Pourquoi l'agrafage est meilleur** : le client ne révèle plus à l'AC les sites qu'il visite, il économise une connexion, et le serveur ne peut pas tricher puisque la réponse est signée par l'AC. Le serveur peut seulement **omettre** de la joindre ; c'est ce qu'interdit *Must-Staple*.

**Le rejeu** : une réponse `good` reste valable jusqu'à sa propre date de fin. Un attaquant peut représenter une ancienne réponse après la révocation [S2]. Le **nonce**, valeur aléatoire recopiée dans la réponse, l'empêche, mais interdit au répondeur de préparer ses réponses d'avance.

**Qui vérifie le certificat du répondeur ?** On ne peut pas demander à OCSP de se valider lui-même. L'AC y place l'extension `ocsp-nocheck` : « ne vérifiez pas ». En contrepartie, le vol de cette clé est aussi grave que celui d'une clé qui signe les CRL, et la norme conseille une durée très courte [S2].

#### Windows : rôle « Online Responder »

```powershell
Install-WindowsFeature ADCS-Online-Cert -IncludeManagementTools
Install-AdcsOnlineResponder -Force
```
1. Sur la CA : `certtmpl.msc` → modèle **OCSP Response Signing** → droits *Read + Enroll + Autoenroll* pour le compte ordinateur du répondeur → le publier (`certsrv.msc`).
2. Ajouter l'URL OCSP dans l'AIA (code 32, cette fiche), redémarrer `certsvc`.
3. `ocsp.msc` → *Revocation Configuration* → *Add* → choisir la CA, le certificat de signature (renouvelé automatiquement), les URL des CRL que le répondeur lit.
4. Vérifier : `certutil -verify -urlfetch` affiche « OCSP » vérifié.

#### Linux : répondeur OpenSSL (labo)

```bash
# Certificat du répondeur : EKU OCSPSigning, émis par la CA d'émission
openssl ocsp -index intermediate/index.txt -port 2560 \
  -rsigner ocsp.crt -rkey ocsp.key -CA intermediate/certs/ca-chain.crt -text

# Interroger
openssl ocsp -issuer intermediate/certs/intermediate.crt -cert web01.crt \
  -url http://127.0.0.1:2560 -resp_text
#   → web01.crt: good | revoked
```
> *Essayé le 2026-12-26 : réponses `good` et `revoked`, et refus par nginx d'un certificat client révoqué (`ssl_crl`).*
>
> En production : OCSP intégré à **EJBCA**, **Dogtag/FreeIPA**, **step-ca** (limité) ou Vault. Le répondeur `openssl ocsp` ne sert qu'aux tests.

#### OCSP stapling côté serveur

```nginx
ssl_stapling        on;
ssl_stapling_verify on;
ssl_trusted_certificate /etc/nginx/pki/ca-chain.crt;
resolver 10.0.0.53;
```
IIS : activé par défaut. Test : `openssl s_client -connect web01:443 -status </dev/null | grep -A3 "OCSP Response"`.

> **En PKI interne**, OCSP reste utile pour les usages sensibles (VPN, 802.1X, cartes à puce).

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

**À VÉRIFIER** : les commandes propres à AD CS de cette fiche n'ont pas été exécutées (aucun Windows Server de test disponible). Leur syntaxe a été comparée à la documentation citée quand elle existe ; essayez-les d'abord en laboratoire.

## Risques et attaques
- **CRL de la racine hors ligne oubliée** : elle se publie à la main ; mettez un rappel bien avant l'échéance.
- **Client permissif** : beaucoup de logiciels acceptent le certificat si la liste est injoignable (avis).
- **Cache** : une révocation n'est vue qu'au prochain téléchargement.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Superviser la date `nextUpdate` de chaque CRL | Essentiel | Avis | — |
| Révoquer sans attendre en cas de clé compromise | Essentiel | Recommandation | [S4] |
| Donner au répondeur OCSP un certificat dédié à cet usage | Renforcé | Norme | [S2] |
| Raccourcir la durée des certificats pour moins dépendre de la révocation | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

Reprenez **dans le même dossier et le même terminal** la PKI de [[Monter_une_PKI_avec_OpenSSL]].

```bash
# Liste vide, puis révocation
openssl ca -config ca.cnf -gencrl -out e.crl 2>/dev/null; cat chaine.crt e.crl > ctl.pem
openssl verify -crl_check -CAfile ctl.pem web.crt
openssl ca -config ca.cnf -revoke web.crt -crl_reason superseded 2>/dev/null
openssl ca -config ca.cnf -gencrl -out e.crl 2>/dev/null; cat chaine.crt e.crl > ctl.pem
openssl verify -crl_check -CAfile ctl.pem web.crt
openssl crl -in e.crl -noout -lastupdate -nextupdate
# Que se passe-t-il dans 8 jours, si personne ne republie la liste ?
openssl verify -crl_check -attime $(( $(date +%s) + 8*86400 )) -CAfile ctl.pem web.crt
# Répondeur OCSP de test
openssl req -new $EC -keyout o.key -out o.csr -subj "/CN=Repondeur OCSP" 2>/dev/null
openssl ca -batch -notext -config ca.cnf -extensions ext_ocsp -in o.csr -out o.crt 2>/dev/null
openssl ocsp -index emission/index.txt -port 2560 -rsigner o.crt -rkey o.key -CA emission/ca.crt >/dev/null 2>&1 &
sleep 1
openssl ocsp -issuer emission/ca.crt -cert web.crt -CAfile chaine.crt -url http://127.0.0.1:2560
kill %1
```

1. Quelle erreur obtient-on dans 8 jours, même pour un certificat **valide** ?
2. Combien de temps une révocation peut-elle rester invisible avec cette configuration ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : peser une CRL et mesurer la fenêtre d'exposition

Celui-ci est autonome : il n'a pas besoin de la PKI de l'exercice 1.

```bash
cd "$(mktemp -d)"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout ca.key -out ca.crt -days 30 -subj "/CN=AC" 2>/dev/null
printf '[ca]\ndefault_ca=d\n[d]\ndatabase=index.txt\ncertificate=ca.crt\nprivate_key=ca.key\ndefault_md=sha384\ndefault_crl_days=7\ncrlnumber=n\n' > c.cnf
for N in 0 1000 10000; do
  echo 01 > n
  python3 -c "
import sys, secrets
for i in range($N): print('R', '301231235959Z', '261230080000Z,keyCompromise', '4' + secrets.token_hex(16)[1:].upper(), 'unknown', '/CN=test%d' % i, sep='\t')" | tr -d '\r' > index.txt
  openssl ca -config c.cnf -gencrl -out l.pem 2>/dev/null; openssl crl -in l.pem -outform DER -out l.crl
  echo "$N révocations : $(wc -c < l.crl) octets"
done
python3 - <<'P'
# Révocation à l'heure 25 (mardi 9 h) ; client qui a rafraîchi son cache à la dernière publication
from math import ceil
for nom, periode in (("base seule, 7 jours", 168), ("delta, 1 jour", 24), ("delta, 1 heure", 1)):
    refus = ceil(25 / periode) * periode + (periode if 25 % periode == 0 else 0)
    print(f"{nom:<20} : refus au plus tôt {refus - 25} h après la révocation")
P
```

3. Combien pèserait la CRL de votre organisation si tous ses certificats étaient révoqués le même jour ?
4. La période d'une heure semble idéale. Quel est son prix pour les clients et pour la disponibilité ?
5. Un répondeur OCSP répond `good` pour un numéro de série que l'AC n'a jamais émis. Est-ce un bogue ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et Python 3.

## Fiches liées
- [[Cycle_de_vie_des_certificats]]
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Exploitation_et_sauvegarde_AD_CS]]
- [[Depannage_des_certificats]]

## Sources
- [S1] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *RFC 6960 - Online Certificate Status Protocol - OCSP*, IETF, version Standards Track, 2013-06 — https://www.rfc-editor.org/rfc/rfc6960.txt
- [S3] *OCSP Service Has Reached End of Life*, Let's Encrypt, version annonce, 2025-08-06 — https://letsencrypt.org/2025/08/06/ocsp-service-has-reached-end-of-life
- [S4] *Key Management Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
- [S5] *RFC 7633 - X.509v3 TLS Feature Extension*, IETF, version Standards Track, 2015-10 — https://www.rfc-editor.org/rfc/rfc7633.txt
- [S6] *CRLite: Fast, private, and comprehensive certificate revocation checking in Firefox*, Mozilla, version billet, 2025-08 — https://hacks.mozilla.org/2025/08/crlite-fast-private-and-comprehensive-certificate-revocation-checking-in-firefox/
- [S7] *Request Filtering*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/iis/configuration/system.webserver/security/requestfiltering/
- [S8] *certutil*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
