---
id: SAV-09-022
titre: Dépanner un problème de certificat
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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

### Dépannage méthodique

#### Méthode en 5 étapes

```mermaid
flowchart TD
    S1["1. Reproduire avec un outil neutre<br/>openssl s_client -connect host:443 -servername host"] --> S2["2. Lire la chaîne reçue<br/>(-showcerts) : feuille + intermédiaires présents ?"]
    S2 --> S3["3. Valider hors navigateur<br/>openssl verify / certutil -verify -urlfetch"]
    S3 --> S4["4. Comparer les trust stores<br/>(client qui échoue vs client qui marche)"]
    S4 --> S5["5. Vérifier : heure système · SNI · SAN · EKU/KU · révocation · protocole"]
```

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

## Fiches liées
- [[Certificat_X509_et_chaine_de_confiance]]
- [[Formats_de_certificats_et_conversions]]
- [[Certificats_cote_serveur]]
- [[Revocation_CRL_et_OCSP]]

## Sources
- [S1] *X509_STORE_CTX_get_error - codes d'erreur*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man3/X509_STORE_CTX_get_error/
- [S2] *Firefox 120.0 Release Notes*, Mozilla, version 120.0, 2023-11-21 — https://www.mozilla.org/en-US/firefox/120.0/releasenotes/
- [S3] *Firefox Policy Templates*, Mozilla, version page consultée, 2026-12-26 — https://mozilla.github.io/policy-templates/
