---
id: SAV-09-017
titre: Formats de certificats et conversions
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "RFC 7468 - Textual Encodings of PKIX, PKCS, and CMS Structures"
    organisme: IETF
    version: "Standards Track"
    date: 2015-04
    url: https://www.rfc-editor.org/rfc/rfc7468.txt
  - titre: "RFC 7292 - PKCS #12: Personal Information Exchange Syntax v1.1"
    organisme: IETF
    version: "Informational"
    date: 2014-07
    url: https://www.rfc-editor.org/rfc/rfc7292.txt
  - titre: "RFC 2986 - PKCS #10: Certification Request Syntax Specification Version 1.7"
    organisme: IETF
    version: "Informational"
    date: 2000-11
    url: https://www.rfc-editor.org/rfc/rfc2986.txt
  - titre: "openssl-pkcs12 - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man1/openssl-pkcs12/
  - titre: "PFXExportCertStoreEx function"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/api/wincrypt/nf-wincrypt-pfxexportcertstoreex
  - titre: "Export-PfxCertificate"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/pki/export-pfxcertificate?view=windowsserver2025-ps
  - titre: "The keytool Command"
    organisme: Oracle
    version: "JDK 21"
    date: 2026-12-26
    url: https://docs.oracle.com/en/java/javase/21/docs/specs/man/keytool.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Formats de certificats et conversions

## L'essentiel en 3 lignes
- Un même certificat peut être emballé de plusieurs façons : **PEM** (texte) ou **DER** (binaire).
- Le **PFX / P12** contient la **clé privée** : il se traite comme un mot de passe.
- L'extension du fichier ne prouve rien : regardez l'en-tête ou inspectez le contenu.

## Fonctionnement
| Fichier | Contenu | Clé privée ? |
|---|---|---|
| `.pem`, `.crt`, `.cer` | Certificat, en texte ou en binaire | Rarement |
| `.der` | Certificat en binaire | Non |
| `.key` | Clé privée | **Oui** |
| `.csr`, `.req` | Demande de certificat : nom, clé publique, signature [S3] | Non |
| `.p7b` | Chaîne de certificats | Non |
| `.pfx`, `.p12` | Clé, certificat et chaîne, protégés par mot de passe [S2] | **Oui** |

En PEM, l'en-tête dit ce que contient le fichier [S1] : `CERTIFICATE`, `CERTIFICATE REQUEST`, `PRIVATE KEY` (clé **en clair**) ou `ENCRYPTED PRIVATE KEY`.

Avec OpenSSL 3, un PFX est protégé par défaut par AES-256 et PBKDF2 ; l'option `-legacy` permet de relire d'anciens fichiers en RC2 [S4].

### Formats et conteneurs

#### Le panorama : une clé, un certificat, plusieurs « emballages »

```mermaid
flowchart LR
    subgraph Encodage
      DER[DER<br/>binaire ASN.1]
      PEM[PEM<br/>Base64 + BEGIN/END]
    end
    subgraph Contenu
      KEY[Clé privée<br/>PKCS#8 / PKCS#1 / SEC1]
      CERT[Certificat X.509]
      CSR[Demande CSR<br/>PKCS#10]
      CHAIN[Chaîne PKCS#7 / P7B]
      BUNDLE[Clé + cert + chaîne<br/>PKCS#12 / PFX · JKS]
    end
    DER -.encode.- PEM
    KEY --> BUNDLE
    CERT --> BUNDLE
    CHAIN --> BUNDLE
```

#### Tableau des formats

| Extension | Encodage | Contient | Notes |
|-----------|----------|----------|-------|
| `.pem` | PEM (texte) | Au choix : cert, clé, chaîne, CSR | Reconnaître via l'en-tête `-----BEGIN …-----` |
| `.crt` / `.cer` | PEM **ou** DER | Certificat(s) | Windows `.cer` est souvent DER |
| `.der` | DER | Certificat ou clé | Binaire |
| `.key` | PEM | Clé privée | Pas d'extension normalisée |
| `.csr` / `.req` | PEM ou DER | Demande PKCS#10 | |
| `.p7b` / `.p7c` | PEM ou DER | Certificats + CRL, **sans clé privée** | PKCS#7, Windows/Java |
| `.pfx` / `.p12` | DER binaire | **Clé privée + cert + chaîne**, protégé par mot de passe | PKCS#12 ; IIS, Windows, import Java/macOS |
| `.jks` | Binaire Java | Clés + certs | Format propriétaire d'Oracle ; PKCS12 est le défaut depuis JDK 9 [S7] |
| `.pkcs8` | PEM/DER | Clé privée (chiffrée ou non) | Format moderne de clé |
| `.crl` | DER/PEM | Liste de révocation | |
| `.cat` | PKCS#7 | Catalogue de hashes Windows | Signature de pilotes/paquets |

##### En-têtes PEM (à savoir reconnaître)

| En-tête | Signification |
|---------|--------------|
| `-----BEGIN CERTIFICATE-----` | Certificat X.509 |
| `-----BEGIN PRIVATE KEY-----` | Clé privée PKCS#8 (non chiffrée) |
| `-----BEGIN ENCRYPTED PRIVATE KEY-----` | PKCS#8 chiffrée par passphrase |
| `-----BEGIN RSA PRIVATE KEY-----` | RSA, ancien format PKCS#1 |
| `-----BEGIN EC PRIVATE KEY-----` | EC, format SEC1 |
| `-----BEGIN CERTIFICATE REQUEST-----` | CSR |
| `-----BEGIN PKCS7-----` | Chaîne P7B |
| `-----BEGIN PUBLIC KEY-----` | Clé publique |

#### Conversions OpenSSL (indispensables)

```bash
# --- Certificat ---
openssl x509 -in cert.crt -outform DER -out cert.der          # PEM → DER
openssl x509 -inform DER -in cert.der -out cert.pem            # DER → PEM

# --- Clé privée ---
openssl pkcs8 -topk8 -nocrypt -in rsa.key -out pkcs8.key       # PKCS#1 → PKCS#8 (sans passphrase)
openssl pkcs8 -topk8 -v2 aes-256-cbc -in rsa.key -out enc.key  # idem + chiffrée
openssl rsa -in enc.key -out plain.key                         # retirer la passphrase (RSA)
openssl pkey -in enc.key -out plain.key                        # idem, tous types de clés

# --- PFX / PKCS#12 ---
# PEM → PFX (clé + cert + chaîne)
openssl pkcs12 -export -inkey server.key -in server.crt -certfile chain.pem \
  -name "serveur" -out server.pfx
# PFX → PEM (tout)
openssl pkcs12 -in server.pfx -nodes -out all.pem
# PFX → cert seul / clé seule / chaîne seule
openssl pkcs12 -in server.pfx -clcerts -nokeys -out server.crt
openssl pkcs12 -in server.pfx -nocerts -nodes -out server.key
openssl pkcs12 -in server.pfx -cacerts -nokeys -out chain.pem

# --- P7B ---
openssl crl2pkcs7 -nocrl -certfile chain.pem -out chain.p7b    # PEM → P7B
openssl pkcs7 -print_certs -in chain.p7b -out chain.pem        # P7B → PEM

# --- Java ---
keytool -importkeystore -srckeystore server.pfx -srcstoretype PKCS12 \
        -destkeystore server.p12 -deststoretype PKCS12             # normaliser
keytool -importcert -file ca.crt -alias maca -keystore truststore.p12 -storetype PKCS12
```

> ⚠️ **OpenSSL 3.x + vieux PFX** : si l'import échoue (`unsupported`, `RC2-40`), ajoutez `-legacy` à `openssl pkcs12`. Côté Windows, la protection moderne (PBES2, AES-256) existe depuis Windows 10 1709 et Windows Server 2019 [S5]. Pour un Windows plus ancien, il faudra `-certpbe PBE-SHA1-3DES -keypbe PBE-SHA1-3DES -macalg sha1`.
>
> ⚠️ `Export-PfxCertificate` emploie encore **3DES et SHA-1 par défaut** : ajoutez `-CryptoAlgorithmOption AES256_SHA256` [S6].

#### Inspecter n'importe quoi

```bash
openssl x509 -in cert.pem -noout -text                        # tout le certificat
openssl x509 -in cert.pem -noout -subject -issuer -dates -serial
openssl x509 -in cert.pem -noout -ext subjectAltName,keyUsage,extendedKeyUsage,basicConstraints
openssl x509 -in cert.pem -noout -fingerprint -sha256
openssl req  -in req.csr  -noout -text -verify                # CSR
openssl crl  -in list.crl -noout -text                        # CRL
openssl pkcs12 -in file.pfx -info -nokeys                     # PFX (demande le mot de passe)
openssl asn1parse -in cert.pem                                # structure ASN.1 brute

# Une clé correspond-elle au certificat ? Les 3 hash doivent être IDENTIQUES
openssl x509 -in cert.pem -noout -pubkey | openssl sha256
openssl pkey -in key.pem  -pubout        | openssl sha256
openssl req  -in req.csr  -noout -pubkey | openssl sha256

# Inspecter un serveur distant (avec SNI) et récupérer sa chaîne
openssl s_client -connect www.exemple.test:443 -servername www.exemple.test -showcerts </dev/null
openssl s_client -connect www.exemple.test:443 -servername www.exemple.test </dev/null 2>/dev/null | openssl x509 -noout -dates -subject -issuer
```

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Clé envoyée par messagerie** : on transmet la **demande** (CSR), jamais la clé privée.
- **PFX oublié** sur un partage : son mot de passe peut être attaqué hors ligne (avis).
- **Clé et certificat dépareillés** : le service refuse de démarrer. Comparez les clés publiques (voir l'exercice).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Générer la clé sur la machine qui l'utilise, n'envoyer que la demande | Essentiel | Avis | — |
| Supprimer les PFX après import | Essentiel | Avis | — |
| Régénérer les anciens PFX protégés en RC2 ou 3DES | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"; export MDP='Essai-2026'
openssl req -x509 -newkey rsa:3072 -nodes -keyout s.key -out s.crt -days 1 -subj "/CN=labo.test" 2>/dev/null
openssl x509 -in s.crt -outform DER -out s.der                                   # PEM vers DER
openssl x509 -inform DER -in s.der -noout -subject
openssl pkcs12 -export -inkey s.key -in s.crt -passout env:MDP -out s.pfx        # vers PFX
openssl pkcs12 -in s.pfx -info -noout -passin env:MDP 2>&1 | head -3             # protection utilisée
openssl pkcs12 -in s.pfx -nokeys -passin env:MDP -out seul.pem                   # certificat seul
openssl pkcs8 -topk8 -v2 aes-256-cbc -in s.key -passout env:MDP -out chiffree.key
head -1 s.key chiffree.key
# La clé correspond-elle au certificat ? Les deux empreintes doivent être identiques
openssl x509 -in s.crt -noout -pubkey | openssl sha256
openssl pkey -in s.key -pubout | openssl sha256
```

1. Lequel des deux fichiers `.key` peut être lu sans mot de passe ?
2. Combien d'itérations protègent le PFX ? Comparez avec les 600 000 conseillées pour un mot de passe ([[MAC_et_derivation_de_cles]]).

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[Certificat_X509_et_chaine_de_confiance]]
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Depannage_des_certificats]]
- [[Protection_et_rotation_des_cles]]

## Sources
- [S1] *RFC 7468 - Textual Encodings of PKIX, PKCS, and CMS Structures*, IETF, version Standards Track, 2015-04 — https://www.rfc-editor.org/rfc/rfc7468.txt
- [S2] *RFC 7292 - PKCS #12: Personal Information Exchange Syntax v1.1*, IETF, version Informational, 2014-07 — https://www.rfc-editor.org/rfc/rfc7292.txt
- [S3] *RFC 2986 - PKCS #10: Certification Request Syntax Specification Version 1.7*, IETF, version Informational, 2000-11 — https://www.rfc-editor.org/rfc/rfc2986.txt
- [S4] *openssl-pkcs12 - documentation*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man1/openssl-pkcs12/
- [S5] *PFXExportCertStoreEx function*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/api/wincrypt/nf-wincrypt-pfxexportcertstoreex
- [S6] *Export-PfxCertificate*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/pki/export-pfxcertificate?view=windowsserver2025-ps
- [S7] *The keytool Command*, Oracle, version JDK 21, 2026-12-26 — https://docs.oracle.com/en/java/javase/21/docs/specs/man/keytool.html
