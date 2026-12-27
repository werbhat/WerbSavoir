---
id: SAV-09-003
titre: Signature électronique
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "RFC 5280 - Internet X.509 Public Key Infrastructure Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "FIPS 186-5 - Digital Signature Standard"
    organisme: NIST
    version: "FIPS 186-5"
    date: 2023-02
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-5.pdf
  - titre: "FIPS 204 - Module-Lattice-Based Digital Signature Standard"
    organisme: NIST
    version: "FIPS 204"
    date: 2024-08-13
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf
  - titre: "FIPS 205 - Stateless Hash-Based Digital Signature Standard"
    organisme: NIST
    version: "FIPS 205"
    date: 2024-08-13
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.205.pdf
  - titre: "Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)"
    organisme: ANSSI
    version: "3.00"
    date: 2026-03-20
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
  - titre: "RFC 8017 - PKCS #1: RSA Cryptography Specifications Version 2.2"
    organisme: IETF
    version: "Informational"
    date: 2016-11
    url: https://www.rfc-editor.org/rfc/rfc8017.txt
  - titre: "TPM-Fail"
    organisme: tpm.fail
    version: "page consultée"
    date: 2026-12-26
    url: https://tpm.fail/
  - titre: "RFC 6979 - Deterministic Usage of DSA and ECDSA"
    organisme: IETF
    version: "Informational"
    date: 2013-08
    url: https://www.rfc-editor.org/rfc/rfc6979.txt
  - titre: "RFC 8032 - Edwards-Curve Digital Signature Algorithm (EdDSA)"
    organisme: IETF
    version: "Informational"
    date: 2017-01
    url: https://www.rfc-editor.org/rfc/rfc8032.txt
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "SP 800-208 - Recommendation for Stateful Hash-Based Signature Schemes"
    organisme: NIST
    version: "finale"
    date: 2020-10
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-208.pdf
  - titre: "RFC 8725 - JSON Web Token Best Current Practices"
    organisme: IETF
    version: "Best Current Practice"
    date: 2020-02
    url: https://www.rfc-editor.org/rfc/rfc8725.txt
  - titre: "Regulation (EU) No 910/2014, article 25 (copie britannique)"
    organisme: legislation.gov.uk
    version: "page consultée"
    date: 2026-12-26
    url: https://www.legislation.gov.uk/eur/2014/910/article/25
  - titre: "eSignature FAQ"
    organisme: Commission européenne
    version: "page consultée"
    date: 2026-12-26
    url: https://ec.europa.eu/digital-building-blocks/sites/display/DIGITAL/eSignature+FAQ
  - titre: "eSignature standards and specifications"
    organisme: Commission européenne
    version: "page consultée"
    date: 2026-12-26
    url: https://ec.europa.eu/digital-building-blocks/sites/display/DIGITAL/Standards+and+specifications
  - titre: "EN 319 142-1 - PAdES baseline signatures"
    organisme: ETSI
    version: "1.2.1"
    date: 2024-01
    url: https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.02.01_60/en_31914201v010201p.pdf
  - titre: "Macros from the internet are blocked by default in Office"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked
  - titre: "pyHanko - Signing PDF files"
    organisme: pyHanko
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.pyhanko.eu/en/latest/cli-guide/signing.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Signature électronique

## L'essentiel en 3 lignes
- On signe avec la **clé privée**, on vérifie avec la **clé publique**.
- Elle prouve l'**origine** et l'**intégrité**, pas la confidentialité.
- Le lien entre une clé publique et une identité vient d'un **certificat** [S1].

## Fonctionnement
On calcule l'empreinte des données, puis on la signe. Les algorithmes normalisés par le NIST comprennent RSA et les signatures sur courbes elliptiques (FIPS 186-5) [S2], et désormais des signatures post-quantiques (FIPS 204 et 205) [S3] [S4].

### Les signatures numériques

Une signature prouve qu'un message a été produit par le détenteur d'une clé privée **et** qu'il n'a pas été modifié → **authenticité + intégrité + non-répudiation**.

```text
Signer :   σ = Sign(clé_privée, H(message))
Vérifier : Verify(clé_publique, message, σ) → vrai / faux
```

| Algorithme | Nonce par signature | Verdict | Remarque |
|---|---|---|---|
| **RSA-PSS** | aléatoire (sel) | ✅ | |
| RSA PKCS#1 v1.5 | — | ⚠️ | Conservé pour compatibilité ; PSS exigé pour les nouvelles applications [S6] |
| **ECDSA** (P-256…) | **aléatoire, critique** | ✅ si RFC 6979 | ⚠️ **Nonce réutilisé ou biaisé = clé privée récupérée** (exemple : TPM-Fail [S7]). Utiliser des nonces **déterministes** [S8]. |
| **Ed25519 / EdDSA** | déterministe par construction [S9] | ✅ sous le seuil de 384 bits de l'ANSSI [S10] | |
| DSA (corps finis) | aléatoire | ❌ | FIPS 186-5 ne l'admet plus que pour vérifier d'anciennes signatures [S2] |
| **ML-DSA** (FIPS 204) | — | ✅ post-quantique | [[Cryptographie_post_quantique]] |
| **SLH-DSA** (FIPS 205) | — | ✅ post-quantique | Basé uniquement sur des hachages ; grosses signatures |
| **LMS / XMSS** (SP 800-208) | à état (*stateful*) | ✅ firmware | Il faut **ne jamais réutiliser un état** [S11] |

#### Usages concrets
- Certificats X.509, TLS, code signing (Authenticode, signature de pilotes)
- **Secure Boot** / UEFI, firmware d'automates et d'équipements OT
- Paquets Linux (APT, RPM avec GPG), conteneurs (Sigstore / cosign, Notary)
- Git (`git commit -S`, avec clé SSH ou GPG)
- Jetons JWT (RS256, ES256, EdDSA), assertions SAML
- Signature électronique de documents (eIDAS : PAdES, XAdES, CAdES)

> **Pièges JWT** [S12] : `"alg": "none"` accepté ; **confusion d'algorithme** RS256 → HS256 (le serveur utilise la clé publique RSA comme secret HMAC) ; secret HMAC faible cassable hors ligne.

### Fonctionnement d'une signature numérique

```mermaid
sequenceDiagram
    participant S as Signataire
    participant F as Fichier / message
    participant V as Vérificateur
    S->>F: 1. H = SHA-256(contenu)
    S->>S: 2. Signature = Sign(clé PRIVÉE, H)
    S->>V: 3. Envoie contenu + signature + certificat
    V->>V: 4. H' = SHA-256(contenu reçu)
    V->>V: 5. Verify(clé PUBLIQUE du certificat, signature) → H
    V->>V: 6. H == H' ? alors intègre et authentique
    V->>V: 7. Le certificat est-il de confiance, valide, non révoqué ?
```

Ce qu'apporte le certificat (étape 7) : **lier la clé publique à une identité** vérifiée par un tiers de confiance. Sans lui, une signature prouve seulement « quelqu'un qui possède cette clé a signé ».

### Algorithmes de signature : choisir

| Algorithme | Taille clé typique | Taille signature | Vitesse | Compatibilité | Reco 2026 |
|-----------|-------------------|------------------|---------|---------------|-----------|
| **RSA** (PKCS#1 v1.5 ou PSS) | **3072** au moins [S10] ; 2048 dans l'existant | 256 à 512 o | Signature lente | Universelle | Choix « compatibilité maximale » |
| **ECDSA P-256** | 256 bits | ~64–72 o | Rapide | Très large | Très répandu, sous le seuil de l'ANSSI |
| **ECDSA P-384** | 384 bits | ~96–104 o | Rapide | Large | **À préférer** : conforme à l'avis [S10] |
| **Ed25519** | 256 bits | 64 o [S9] | Très rapide | SSH, GPG, minisign ; **rare dans les certificats TLS publics** | SSH et paquets, en sachant qu'il est sous le seuil |
| DSA | — | — | — | — | ❌ Obsolète [S2] |

#### Post-quantique (PQC)

Standards (ML-KEM, ML-DSA, SLH-DSA, LMS/XMSS), menace et calendrier : [[Cryptographie_post_quantique]]

> Fin 2026, l'ANSSI juge les certificats post-quantiques **encore trop peu mûrs**, et conseille en attendant des courbes de 384 bits ou RSA 3072. Pour l'**échange de clés**, elle recommande d'adopter dès que possible les mécanismes hybrides [S10]. Principe : **crypto-agilité** (pouvoir changer d'algorithme sans refondre).

### Signature de documents et eIDAS (Europe)

| Niveau eIDAS | Définition | Valeur juridique |
|--------------|-----------|------------------|
| **SES** (simple) | Donnée électronique associée, servant à signer | Recevable ; preuve à établir |
| **AdES** (avancée) | Liée de façon unique au signataire, détecte toute modification | Forte |
| **QES** (qualifiée) | AdES + certificat qualifié + **QSCD** (dispositif qualifié) | **Équivalente à la signature manuscrite** (article 25 [S13]) |

Définitions des trois niveaux : Commission européenne [S14].

Formats **AdES** (profils ETSI [S15], niveaux B-B à B-LTA [S16]) :

| Format | Contenu signé | Niveaux |
|--------|---------------|---------|
| **PAdES** | PDF | B-B, B-T (horodaté), B-LT (données de validation), **B-LTA** (archivage long terme) |
| **XAdES** | XML | idem |
| **CAdES** | CMS binaire | idem |
| **JAdES** | JSON | idem |
| **ASiC** | Conteneur ZIP | -S (simple) / -E (étendu) |

Un prestataire qualifié figure dans la **liste de confiance** de son pays, consultable avec l'outil de la Commission [S14].

### Documents : Office et PDF
- **Macros Office** : signer le projet VBA (*Outils → Signature numérique*) ; politique « désactiver toutes les macros sauf celles signées numériquement » + `TrustedPublisher` ; Microsoft bloque par défaut les macros des fichiers venus d'Internet [S17].
- **PDF** : avec Adobe, LibreOffice ou **pyHanko** [S18] (commande non exécutée ici) :
```bash
pip install pyhanko
pyhanko sign addsig --field Sig1 pkcs12 contrat.pdf contrat-signe.pdf signataire.pfx
pyhanko sign validate --pretty-print contrat-signe.pdf
```
Pour une valeur légale européenne : **PAdES-B-LT/LTA + certificat qualifié + QSCD**.

## Risques et attaques
- **Clé privée volée** : signatures frauduleuses indiscernables.
- **Vérification omise** ou faite avec une clé non authentifiée (avis).
- **Algorithme ou taille insuffisants** pour la durée de validité attendue.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protéger la clé privée (support matériel pour les usages sensibles) | Renforcé | Avis | — |
| Choisir algorithmes et tailles selon [[Tailles_de_cles_et_algorithmes]] | Essentiel | Recommandation | [S5] |
| Vérifier la chaîne de certificats et la révocation | Essentiel | Norme | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Cette fiche donne des repères sur eIDAS, pas un avis juridique.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`.

```bash
echo "contrat" > m.txt
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out priv.pem
openssl pkey -in priv.pem -pubout -out pub.pem
openssl dgst -sha384 -sign priv.pem -out sig.bin m.txt
openssl dgst -sha384 -verify pub.pem -signature sig.bin m.txt     # Verified OK
echo x >> m.txt
openssl dgst -sha384 -verify pub.pem -signature sig.bin m.txt     # échec
```

1. Pourquoi la vérification échoue-t-elle ?
2. Comment savez-vous que `pub.pem` appartient bien au signataire ?

## Fiches liées
- [[Fonctions_de_hachage]]
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[Signature_de_code_et_horodatage]]
- [[OpenPGP_avec_GnuPG]]

## Sources
- [S1] *RFC 5280 - Internet X.509 Public Key Infrastructure Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *FIPS 186-5 - Digital Signature Standard*, NIST, version FIPS 186-5, 2023-02 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-5.pdf
- [S3] *FIPS 204 - Module-Lattice-Based Digital Signature Standard*, NIST, version FIPS 204, 2024-08-13 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf
- [S4] *FIPS 205 - Stateless Hash-Based Digital Signature Standard*, NIST, version FIPS 205, 2024-08-13 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.205.pdf
- [S5] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S6] *RFC 8017 - PKCS #1: RSA Cryptography Specifications Version 2.2*, IETF, version Informational, 2016-11 — https://www.rfc-editor.org/rfc/rfc8017.txt
- [S7] *TPM-Fail*, tpm.fail, version page consultée, 2026-12-26 — https://tpm.fail/
- [S8] *RFC 6979 - Deterministic Usage of DSA and ECDSA*, IETF, version Informational, 2013-08 — https://www.rfc-editor.org/rfc/rfc6979.txt
- [S9] *RFC 8032 - Edwards-Curve Digital Signature Algorithm (EdDSA)*, IETF, version Informational, 2017-01 — https://www.rfc-editor.org/rfc/rfc8032.txt
- [S10] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S11] *SP 800-208 - Recommendation for Stateful Hash-Based Signature Schemes*, NIST, version finale, 2020-10 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-208.pdf
- [S12] *RFC 8725 - JSON Web Token Best Current Practices*, IETF, version Best Current Practice, 2020-02 — https://www.rfc-editor.org/rfc/rfc8725.txt
- [S13] *Regulation (EU) No 910/2014, article 25 (copie britannique)*, legislation.gov.uk, version page consultée, 2026-12-26 — https://www.legislation.gov.uk/eur/2014/910/article/25
- [S14] *eSignature FAQ*, Commission européenne, version page consultée, 2026-12-26 — https://ec.europa.eu/digital-building-blocks/sites/display/DIGITAL/eSignature+FAQ
- [S15] *eSignature standards and specifications*, Commission européenne, version page consultée, 2026-12-26 — https://ec.europa.eu/digital-building-blocks/sites/display/DIGITAL/Standards+and+specifications
- [S16] *EN 319 142-1 - PAdES baseline signatures*, ETSI, version 1.2.1, 2024-01 — https://www.etsi.org/deliver/etsi_en/319100_319199/31914201/01.02.01_60/en_31914201v010201p.pdf
- [S17] *Macros from the internet are blocked by default in Office*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked
- [S18] *pyHanko - Signing PDF files*, pyHanko, version page consultée, 2026-12-26 — https://docs.pyhanko.eu/en/latest/cli-guide/signing.html
