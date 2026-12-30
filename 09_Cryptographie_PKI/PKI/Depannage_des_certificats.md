---
id: SAV-09-022
titre: Dépanner un problème de certificat
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "X509_STORE_CTX_get_error - codes d'erreur"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man3/X509_STORE_CTX_get_error/
  - titre: "Firefox 120.0 Release Notes"
    organisme: Mozilla
    version: "120.0"
    date: 2023-11-21
    url: https://www.mozilla.org/en-US/firefox/120.0/releasenotes/
  - titre: "Firefox Policy Templates"
    organisme: Mozilla
    version: "page consultée"
    date: 2026-12-26
    url: https://mozilla.github.io/policy-templates/
  - titre: "Preloading Intermediate CA Certificates into Firefox"
    organisme: Mozilla
    version: "billet de blog"
    date: 2020-11-13
    url: https://blog.mozilla.org/security/2020/11/13/preloading-intermediate-ca-certificates-into-firefox/
  - titre: "Bug 399324 - Fetch missing intermediate certs"
    organisme: Mozilla (Bugzilla)
    version: "état WONTFIX"
    date: 2026-12-30
    url: https://bugzilla.mozilla.org/show_bug.cgi?id=399324
  - titre: "Configuring HTTPS servers"
    organisme: nginx
    version: "page consultée"
    date: 2026-12-30
    url: https://nginx.org/en/docs/http/configuring_https_servers.html
  - titre: "MS-ERREF - HRESULT"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/0642cb2f-2075-4469-918c-4441e69c548a
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Dépanner un problème de certificat

## L'essentiel en 3 lignes
- Presque toutes les pannes viennent de cinq causes : date, nom, chaîne incomplète, racine inconnue, révocation injoignable.
- Regardez toujours ce que le **serveur envoie réellement**, pas ce qui est dans le dossier.
- Ne désactivez **jamais** la vérification pour « faire marcher » : vous supprimez la protection.

## Fonctionnement
**Méthode** (avis) : 1. récupérer la chaîne servie ; 2. lire dates, noms, usages ; 3. vérifier la chaîne avec la racine attendue ; 4. tester la révocation ; 5. comparer avec un poste qui fonctionne.

| Message OpenSSL [S1] | Cause habituelle | Correction |
|---|---|---|
| `unable to get local issuer certificate` (20) | Autorité intermédiaire non envoyée, ou racine inconnue | Servir la chaîne complète ; installer la racine interne |
| `certificate has expired` (10) | Date dépassée, ou horloge fausse | Renouveler ; [[NTP_synchronisation_horaire]] |
| `hostname mismatch` (62) | Nom absent du SAN | Refaire le certificat |
| `certificate revoked` (23) | Révoqué | Remplacer |
| `CRL has expired` (12) | Liste non republiée | [[Revocation_CRL_et_OCSP]] |
| `unsuitable certificate purpose` (26) | Mauvais usage étendu | Refaire avec le bon usage |

*Les causes et corrections sont des avis issus de la pratique.*

**Confiance par logiciel** : après avoir ajouté la racine au système (`update-ca-certificates` sous Debian), certains environnements gardent leur propre liste, par exemple Java, ou Python avec `certifi` (avis).

**Les trois acteurs d'une panne.** Avant toute commande, demandez **qui** se plaint :

| Qui refuse ? | On corrige chez… | Exemple |
|---|---|---|
| **Tous** les clients | Le serveur | Certificat expiré, chaîne incomplète |
| **Un** client seulement | Ce client | Racine absente, horloge fausse |
| **Le serveur** (mTLS) | Le client, ou la liste d'AC du serveur | `alert unknown ca` |
| Personne, mais l'alerte sonne | La supervision | Elle lit le fichier, pas le service |

Cette seule question évite l'erreur la plus courante : installer la racine sur cent postes alors que le serveur oubliait son intermédiaire.

### Dépannage méthodique

#### Méthode en 5 étapes

```mermaid
flowchart TD
    S1["1. Reproduire avec un outil neutre<br/>openssl s_client -connect host:443 -servername host"] --> S2["2. Lire la chaîne reçue<br/>(-showcerts) : feuille + intermédiaires présents ?"]
    S2 --> S3["3. Valider hors navigateur<br/>openssl verify / certutil -verify -urlfetch"]
    S3 --> S4["4. Comparer les trust stores<br/>(client qui échoue vs client qui marche)"]
    S4 --> S5["5. Vérifier : heure système · SNI · SAN · EKU/KU · révocation · protocole"]
```

**Pourquoi « ça marche chez moi »** : trois mécanismes masquent une chaîne incomplète.
- Certains navigateurs **téléchargent** l'intermédiaire manquant grâce à l'extension AIA. **Firefox ne le fait pas** : la demande a été refusée [S5]. Il charge à l'avance les intermédiaires des autorités **publiques** [S4], ce qui n'aide en rien une AC interne.
- Le navigateur garde l'intermédiaire en **mémoire** après l'avoir reçu d'un autre site [S6].
- L'intermédiaire a été installé à la main sur votre poste.

`curl`, Java, Python et la plupart des équipements n'ont aucun de ces secours. **Testez donc toujours avec un outil neutre**, depuis une machine qui n'a jamais visité le site.

**Lire la réponse de `s_client`** :

```text
Certificate chain
 0 s:CN = www.exemple.test          ← la feuille : s = sujet
   i:CN = Exemple Issuing CA        ← i = émetteur : doit être le « s » de la ligne suivante
 1 s:CN = Exemple Issuing CA
   i:CN = Exemple Root CA           ← la racine n'a pas besoin d'être envoyée
Verify return code: 0 (ok)          ← dépend de VOS racines, pas du serveur
```

- **Une seule ligne `0 s:`** et l'émetteur n'est pas une racine : l'intermédiaire manque.
- **Le `i:` ne correspond pas au `s:` suivant** : chaîne dans le désordre, ou mauvais intermédiaire.
- **`s:` identique à `i:` en ligne 0** : certificat auto-signé.
- **`Verify return code: 20`** alors que la chaîne est complète : c'est votre poste qui ne connaît pas la racine. Ajoutez `-CAfile`.

#### Table des symptômes

| Message / symptôme | Cause probable | Diagnostic | Correctif |
|--------------------|----------------|-----------|-----------|
| `unable to get local issuer certificate` (OpenSSL/curl 60) | **Intermédiaire manquante** côté serveur, ou racine absente du client | `openssl s_client -showcerts` : combien de certificats ? | Servir `fullchain` (feuille + intermédiaires) ; installer la racine |
| `self signed certificate` / `in certificate chain` | Cert auto-signé ou CA privée non approuvée | Issuer == Subject ? | Installer la CA racine dans le bon magasin |
| `certificate has expired` / `NET::ERR_CERT_DATE_INVALID` | Expiré **ou horloge fausse** | `date` ; `openssl x509 -dates` | Renouveler ; NTP |
| `Hostname mismatch` / `ERR_CERT_COMMON_NAME_INVALID` / `0x800B010F` | Nom absent du **SAN** | `openssl x509 -ext subjectAltName` | Réémettre avec SAN correct |
| `unsupported certificate purpose` | EKU inadéquat (ex. serverAuth manquant, codeSigning absent) | `-ext extendedKeyUsage` | Réémettre avec le bon EKU |
| nginx : `key values mismatch` | Clé ≠ certificat | Comparer les 3 hash ([[Formats_de_certificats_et_conversions]]) | Utiliser la bonne paire |
| `PEM_read_bio: no start line` / `bad end line` | Mauvais format (DER, CRLF, PFX), ou fichier tronqué | `file x` ; `head -1 x` | Convertir ([[Formats_de_certificats_et_conversions]]) |
| `unable to load private key` | PKCS#8 chiffrée / mauvais mot de passe / format | En-tête PEM ? | `openssl pkey -in … -out …` |
| `MAC verify error` / `unsupported` à l'import PFX | Mauvais mot de passe ; algos PFX récents/anciens | `openssl pkcs12 -info` ; essayer `-legacy` | Ré-exporter avec algos compatibles |
| Java `PKIX path building failed … unable to find valid certification path` | CA absente de `cacerts` / du truststore | `keytool -list -cacerts` | `keytool -importcert …` ou `-Djavax.net.ssl.trustStore` |
| Python `CERTIFICATE_VERIFY_FAILED` | `certifi` ne contient pas votre CA | `python -c "import certifi;print(certifi.where())"` | `REQUESTS_CA_BUNDLE` / `SSL_CERT_FILE` |
| Firefox `SEC_ERROR_UNKNOWN_ISSUER` mais Chrome OK | Firefox a son propre magasin. Depuis la version 120, il lit aussi les racines **ajoutées** au système sous Windows, macOS et Android [S2], pas sous Linux | Réglages → Vie privée et sécurité | Stratégie `ImportEnterpriseRoots` [S3] ou import dans Firefox |
| Chrome OK, curl KO | Chrome **récupère les intermédiaires via AIA**, curl non | `-showcerts` | Corriger la chaîne servie |
| `ERR_CERT_REVOKED` / `0x80092013` (revocation offline) | Cert révoqué ou CRL/OCSP injoignable | `certutil -verify -urlfetch` ; `curl` sur les URL CDP/AIA | Ouvrir les flux / republier la CRL (**CRL expirée** classique en PKI privée) |
| Windows `0x800B0109` | Chaîne se termine sur une racine non approuvée | `certutil -verify` | Déployer la racine (GPO) |
| Windows `0x800B010A` | Chaîne non constructible (intermédiaire/AIA introuvable) | `certutil -urlfetch` | Publier AIA, importer l'intermédiaire |
| `0x800B0100 TRUST_E_NOSIGNATURE` | Fichier non signé | `Get-AuthenticodeSignature` | Signer |
| PowerShell `HashMismatch` | Script modifié après signature | Diff / `Test-FileCatalog` | Re-signer ou investiguer |
| Signature valide aujourd'hui, invalide demain | **Pas d'horodatage** et certificat expiré | `signtool verify /pa /v` (timestamp ?) | Horodater à l'avenir ; re-signer |
| Handshake `alert unknown ca` (côté serveur mTLS) | Le client a un cert d'une CA non listée par le serveur | `openssl s_client -connect … -cert … -key …` | Fournir la bonne CA dans `ssl_client_certificate` |
| `tlsv1 alert protocol version` / `handshake failure` | Protocoles/suites incompatibles | `nmap --script ssl-enum-ciphers` | Aligner versions TLS/suites |
| Mauvais certificat servi | **SNI** non envoyé / vhost par défaut | `-servername` | Configurer le vhost |
| ACME « unauthorized » / « timeout » | Challenge inaccessible (port 80, DNS, CDN/WAF) | Logs certbot | Débloquer le chemin `/.well-known/acme-challenge/` ; DNS-01 |

#### Boîte à outils de diagnostic

```bash
# Quelle chaîne le serveur envoie-t-il ? (et laquelle est « Verify return code » ?)
openssl s_client -connect host:443 -servername host -showcerts </dev/null 2>/dev/null | sed -n '/BEGIN/,/END/p'

# Séparer les certificats reçus en fichiers individuels
openssl s_client -connect host:443 -servername host -showcerts </dev/null 2>/dev/null \
 | awk '/BEGIN CERT/{n++} n{print > "cert" n ".pem"}  /END CERT/{}'

# Tester un protocole précis / une suite
openssl s_client -connect host:443 -servername host -tls1_2
openssl s_client -connect host:443 -servername host -tls1_3 -ciphersuites TLS_AES_256_GCM_SHA384

# Tester le STAPLING OCSP
openssl s_client -connect host:443 -servername host -status </dev/null 2>/dev/null | grep -A10 "OCSP response"

# OCSP manuel
openssl x509 -in leaf.pem -noout -ocsp_uri
openssl ocsp -issuer issuer.pem -cert leaf.pem -url http://ocsp.exemple.lan -resp_text -CAfile chain.pem

# Récupérer une CRL et la lire
curl -s http://pki.exemple.lan/intermediate.crl -o i.crl && openssl crl -inform DER -in i.crl -noout -text | head -20

# curl verbeux
curl -vI https://host 2>&1 | grep -iE 'subject|issuer|expire|verify|SSL'
```
Outils tiers : `testssl.sh`, `sslyze`, `nmap`, Wireshark (filtre `tls.handshake.type == 11` pour voir Certificate), SSL Labs (public), `cfssl certinfo`, `step certificate inspect`.

### Codes d'erreur à reconnaître

#### Windows (CryptoAPI / AD CS)

| Code | Nom | Cause habituelle |
|---|---|---|
| `0x800B0109` | CERT_E_UNTRUSTEDROOT | Racine absente du magasin de confiance |
| `0x800B010A` | CERT_E_CHAINING | Intermédiaire introuvable (AIA injoignable) |
| `0x800B0101` | CERT_E_EXPIRED | Certificat (ou maillon) expiré |
| `0x800B010F` | CERT_E_CN_NO_MATCH | Nom demandé absent du SAN |
| `0x80092012` | CRYPT_E_NO_REVOCATION_CHECK | Pas de CDP ou CDP inexploitable |
| `0x80092013` | CRYPT_E_REVOCATION_OFFLINE | **CRL injoignable ou expirée** |
| `0x80092010` | CRYPT_E_REVOKED | Certificat révoqué |
| `0x80094800` | CERTSRV_E_UNSUPPORTED_CERT_TYPE | Modèle non publié sur la CA |
| `0x80094012` | CERTSRV_E_TEMPLATE_DENIED | Pas de droit *Enroll* sur le modèle |
| `0x80070005` | E_ACCESSDENIED | Droits sur la CA / la clé privée |

Décoder n'importe quel code : `certutil -error 0x80092013`. Les codes de ce tableau ont été contrôlés ainsi le 2026-12-26.

**Lire un code Windows** : le milieu du code désigne le composant qui a échoué [S7]. Les codes `0x800B01xx` viennent de la vérification de **confiance** ; `0x8009xxxx` de la bibliothèque **cryptographique** et de l'autorité ; `0x8007xxxx` du **système** (droits, fichiers, réseau). `0x80070005` ne se règle donc pas en changeant le certificat, mais les droits.

#### OpenSSL (`openssl verify`, `s_client`)

| Code | Message | Cause |
|---|---|---|
| 2 / 20 | unable to get (local) issuer certificate | Chaîne incomplète ou racine absente |
| 3 | unable to get certificate CRL | `-crl_check` sans CRL fournie |
| 10 | certificate has expired | Expiré |
| 12 | CRL has expired | **CRL périmée** |
| 18 / 19 | self-signed certificate (in chain) | Racine non approuvée |
| 23 | certificate revoked | Révoqué |
| 26 | unsupported certificate purpose | EKU inadapté (serverAuth / clientAuth) |
| 62 | hostname mismatch | SAN incorrect (`-verify_hostname`) |

## Risques et attaques
- **`curl -k`, `verify=False`** laissés en production : l'homme du milieu devient possible.
- **Certificat auto-signé approuvé partout** : personne ne vérifie plus l'empreinte.
- **Renouvellement sans rechargement** du service.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Interdire la désactivation de la vérification dans le code | Essentiel | Avis | — |
| Superviser les dates de fin des certificats et des autorités | Essentiel | Avis | — |
| Documenter la chaîne attendue de chaque service | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

Reprenez **dans le même dossier et le même terminal** la PKI de [[Monter_une_PKI_avec_OpenSSL]].

```bash
essai() { openssl verify "$@" 2>&1 | grep -E "error [0-9]+|: OK"; }
echo "- chaîne incomplète";  essai -CAfile racine/ca.crt web.crt
echo "- mauvais nom";        essai -CAfile racine/ca.crt -untrusted emission/ca.crt -verify_hostname autre.labo.test web.crt
echo "- dans un an";         essai -CAfile racine/ca.crt -untrusted emission/ca.crt -attime $(( $(date +%s) + 365*86400 )) web.crt
echo "- mauvais usage";      essai -CAfile racine/ca.crt -untrusted emission/ca.crt -purpose sslclient web.crt
echo "- tout est correct";   essai -CAfile racine/ca.crt -untrusted emission/ca.crt -verify_hostname web.labo.test -purpose sslserver web.crt
# Ce que sert réellement un serveur
openssl s_server -accept 8444 -cert web.crt -key web.key -quiet &
sleep 1
echo | openssl s_client -connect localhost:8444 -servername web.labo.test -CAfile racine/ca.crt 2>/dev/null | grep -E "^ *[0-9] s:|Verify return"
kill %1
```

1. Associez chaque numéro d'erreur à une ligne du tableau.
2. Le dernier serveur n'envoie que son certificat : quelle option de [[Authentification_mutuelle_TLS]] corrige cela ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : cinq fichiers malades

Le script fabrique cinq pannes de fichiers, puis pose le diagnostic.

```bash
cd "$(mktemp -d)"; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
openssl req -x509 $EC -keyout ca.key -out ca.crt -days 9 -subj "/CN=AC" 2>/dev/null
for n in s t; do openssl req -new $EC -keyout $n.key -out $n.csr -subj "/CN=$n.test" 2>/dev/null; openssl x509 -req -in $n.csr -CA ca.crt -CAkey ca.key -days 5 -out $n.crt 2>/dev/null; done
openssl x509 -in s.crt -outform DER -out 1.pem                  # binaire nommé .pem
head -n 5 s.crt > 2.pem                                         # copie tronquée
sed 's/-----BEGIN/----BEGIN/' s.crt > 3.pem                     # tiret perdu au copier-coller
cat ca.crt s.crt > 4.pem                                        # chaîne à l'envers
cat s.key > 5.pem                                               # une clé à la place du certificat
diag() {
  if [ "$(head -c1 "$1" | od -An -tx1 | tr -d ' ')" = 30 ]; then echo "$1 : binaire (DER), à convertir avec -inform DER"; return; fi
  grep -q "PRIVATE KEY" "$1" && { echo "$1 : STOP, clé privée"; return; }
  grep -q -- "^-----BEGIN CERT" "$1" || { echo "$1 : ligne BEGIN absente ou abîmée"; return; }
  grep -q -- "^-----END CERT" "$1" || { echo "$1 : fichier tronqué, pas de ligne END"; return; }
  openssl x509 -in "$1" -noout -ext basicConstraints 2>/dev/null | grep -q "CA:TRUE" && { echo "$1 : le premier certificat est une AC, chaîne à l'envers"; return; }
  echo "$1 : lisible, sujet $(openssl x509 -in "$1" -noout -subject)"
}
for f in 1 2 3 4 5; do diag $f.pem; done; diag s.crt
paire() { [ "$(openssl x509 -in $1 -noout -pubkey)" = "$(openssl pkey -in $2 -pubout)" ] && echo "$1 + $2 : bonne paire" || echo "$1 + $2 : dépareillés"; }
paire s.crt s.key; paire s.crt t.key
```

3. Que signifie l'octet `30` au début d'un fichier ? (voir [[Certificat_X509_et_chaine_de_confiance]], ASN.1)
4. Quel message donnerait nginx avec la dernière paire ?
5. Ajoutez un sixième cas : un fichier PFX renommé en `.crt`.

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[Certificat_X509_et_chaine_de_confiance]]
- [[Formats_de_certificats_et_conversions]]
- [[Certificats_cote_serveur]]
- [[Revocation_CRL_et_OCSP]]

## Sources
- [S1] *X509_STORE_CTX_get_error - codes d'erreur*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man3/X509_STORE_CTX_get_error/
- [S2] *Firefox 120.0 Release Notes*, Mozilla, version 120.0, 2023-11-21 — https://www.mozilla.org/en-US/firefox/120.0/releasenotes/
- [S3] *Firefox Policy Templates*, Mozilla, version page consultée, 2026-12-26 — https://mozilla.github.io/policy-templates/
- [S4] *Preloading Intermediate CA Certificates into Firefox*, Mozilla, version billet de blog, 2020-11-13 — https://blog.mozilla.org/security/2020/11/13/preloading-intermediate-ca-certificates-into-firefox/
- [S5] *Bug 399324 - Fetch missing intermediate certs*, Mozilla (Bugzilla), version état WONTFIX, 2026-12-30 — https://bugzilla.mozilla.org/show_bug.cgi?id=399324
- [S6] *Configuring HTTPS servers*, nginx, version page consultée, 2026-12-30 — https://nginx.org/en/docs/http/configuring_https_servers.html
- [S7] *MS-ERREF - HRESULT*, Microsoft, version page consultée, 2026-12-30 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/0642cb2f-2075-4469-918c-4441e69c548a
