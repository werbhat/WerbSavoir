---
id: SAV-09-003
titre: Signature électronique
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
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
  - titre: "RFC 8017 - PKCS #1 - RSA Cryptography Specifications Version 2.2"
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
  - titre: "Regulation (EU) No 910/2014, article 26 (copie britannique)"
    organisme: legislation.gov.uk
    version: "page consultée"
    date: 2026-12-30
    url: https://www.legislation.gov.uk/eur/2014/910/article/26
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

| Symbole | Signification |
|---|---|
| `H(message)` | Empreinte du message : on signe toujours l'empreinte, de taille fixe |
| `σ` | La signature, à joindre au message |
| `Sign` | Calcul possible **seulement** avec la clé privée |
| `Verify` | Calcul possible **pour tous** avec la clé publique |

#### Ce qu'est une signature, et ce qu'elle n'est pas

**Définition** : une valeur calculée à partir d'un message et d'une clé privée, telle que personne ne puisse en fabriquer une valable pour un **nouveau** message, même après avoir vu beaucoup de messages signés.

| Idée reçue | Réalité |
|---|---|
| « Signer, c'est chiffrer avec la clé privée » | Vrai en apparence pour RSA seulement. ECDSA et EdDSA ne chiffrent rien : la vérification est une **équation**, pas un déchiffrement |
| « Un document signé est confidentiel » | Non, tout le monde peut le lire |
| « Une signature valable prouve que le contenu est vrai » | Elle prouve **qui** l'a signé, pas que l'auteur a raison ni qu'il est honnête |
| « La signature date le document » | Non. L'heure indiquée est celle que le signataire a écrite. Il faut un **horodatage** par un tiers ([[Signature_de_code_et_horodatage]]) |
| « Une image de ma signature manuscrite est une signature » | Elle se copie-colle, et ne détecte aucune modification |

**MAC ou signature ?** Le MAC emploie une clé partagée : rapide, mais il ne convainc que les deux parties. La signature emploie une clé que l'auteur est seul à détenir : elle convainc un **tiers** ([[MAC_et_derivation_de_cles]]).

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

#### RSA, pas à pas

1. Calculer l'empreinte `h = H(m)`.
2. L'**emballer** dans un nombre de la taille du module : c'est le remplissage.
3. Signer : `σ = (emballage)ᵈ mod N`, avec la clé privée `d`.
4. Vérifier : calculer `σᵉ mod N` avec la clé publique `e`, et contrôler que l'on retrouve le bon emballage de la bonne empreinte.

| Remplissage | Emballage | Conséquence |
|---|---|---|
| **PKCS#1 v1.5** | `00 01 FF … FF 00`, puis le nom de la fonction de hachage et l'empreinte | Toujours identique : deux signatures du même message sont égales |
| **PSS** | Empreinte mélangée à un **sel** aléatoire | Deux signatures différentes, toutes deux valables ; sécurité mieux démontrée |

**Où est le piège ?** La vérification doit contrôler **tout** l'emballage. Un programme qui cherche seulement l'empreinte « quelque part », avec un exposant `e = 3`, accepte des signatures fabriquées sans la clé.

#### ECDSA, pas à pas

**Paramètres** : le point de base `G`, son ordre `n` (le nombre de points avant de revenir au départ), la clé privée `d`, la clé publique `Q = d × G`, l'empreinte `h` ramenée modulo `n`.

```text
Signer                                      Vérifier
1. tirer un nonce secret k, neuf             1. refuser si r ou s n'est pas entre 1 et n − 1
2. r = abscisse de (k × G)  mod n            2. w = s⁻¹ mod n
3. s = k⁻¹ × (h + r × d)    mod n            3. R = (h × w) × G + (r × w) × Q
   signature = (r, s)                        4. accepter si l'abscisse de R vaut r
```

**Pourquoi la vérification marche** : en remplaçant `Q` par `d × G`, le point `R` vaut `w × (h + r × d) × G`. Or `h + r × d = k × s` et `w = s⁻¹` : il reste `k × G`, le point du signataire.

**Exemple jouet**, sur la courbe `y² = x³ + 2x + 2` modulo 17 avec `G = (5, 1)` et `n = 19` :

| Valeur | Calcul | Résultat |
|---|---|---|
| Clé privée, clé publique | `d = 7`, `Q = 7 × G` | `Q = (0, 6)` |
| Empreinte, nonce | choisis pour l'exemple | `h = 10`, `k = 3` |
| `r` | `3 × G = (10, 6)`, abscisse | **10** |
| `s` | `3⁻¹ × (10 + 10 × 7) = 13 × 80 = 1 040`, modulo 19 | **14** |

#### Pourquoi le nonce d'ECDSA est si critique

`s = k⁻¹ × (h + r × d)` est une équation à **deux inconnues**, `k` et `d`. Une signature ne suffit pas à la résoudre. Mais avec **le même `k`** pour deux messages, `r` est identique, et l'on a deux équations :

```text
k = (h₁ − h₂) / (s₁ − s₂)  mod n          d = (s₁ × k − h₁) / r  mod n
```

La clé privée se calcule avec une soustraction et une division. Dans l'exemple, un second message `h = 4` signé avec le même `k` donne `(10, 12)` : on retrouve `k = 3`, puis `d = 7`. **Le signe visible** : deux signatures commençant par le même `r`.

Il n'est même pas nécessaire de répéter `k` : quelques bits **connus ou biaisés**, sur assez de signatures, suffisent. C'est l'origine de TPM-Fail, où la durée du calcul trahissait `k` [S7].

**La parade** : ne plus dépendre du hasard au moment de signer. La RFC 6979 calcule `k` par HMAC à partir de la clé privée **et** du message [S8]. Même message, même `k`, donc même signature ; autre message, autre `k`. Ed25519 est construit ainsi dès l'origine.

#### Les signatures fondées sur le hachage

**L'idée la plus simple (Lamport)** : pour chaque bit de l'empreinte, préparer deux nombres secrets, un pour « 0 » et un pour « 1 », et publier leurs empreintes. Signer, c'est **révéler** le nombre qui correspond à chaque bit. Vérifier, c'est hacher les nombres révélés.

- **Force** : la sécurité ne repose que sur la fonction de hachage, d'où la résistance attendue à l'ordinateur quantique.
- **Limite** : une clé ne signe qu'**une** fois. Après deux messages, trop de nombres sont révélés, et l'on peut composer un faux.
- **Coût** : 256 nombres de 32 octets, soit 8 192 octets par signature.

LMS et XMSS rassemblent des milliers de ces clés sous un **arbre de Merkle** et notent la dernière utilisée : c'est l'« état » qu'il ne faut jamais réutiliser, par exemple après la restauration d'une sauvegarde. SLH-DSA supprime l'état, au prix de signatures plus grosses.

#### Usages concrets
- Certificats X.509, TLS, code signing (Authenticode, signature de pilotes)
- **Secure Boot** / UEFI, firmware d'automates et d'équipements OT
- Paquets Linux (APT, RPM avec GPG), conteneurs (Sigstore / cosign, Notary)
- Git (`git commit -S`, avec clé SSH ou GPG)
- Jetons JWT (RS256, ES256, EdDSA), assertions SAML
- Signature électronique de documents (eIDAS : PAdES, XAdES, CAdES)

> **Pièges JWT** [S12] : `"alg": "none"` accepté ; **confusion d'algorithme** RS256 → HS256 (le serveur utilise la clé publique RSA comme secret HMAC) ; secret HMAC faible cassable hors ligne.

**La confusion d'algorithme, expliquée.** Le jeton **annonce lui-même** son algorithme. Avec RS256, le serveur vérifie avec une clé **publique**. Si l'attaquant écrit HS256, un serveur naïf prend la même valeur comme **clé secrète** d'un HMAC. Or la clé publique est connue de tous : l'attaquant calcule un HMAC valable. **La parade** : le serveur fixe l'algorithme attendu et ignore celui du jeton [S12].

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

> L'étape 5 du schéma décrit RSA, où l'on retrouve `H`. Avec ECDSA ou EdDSA, l'équation de vérification prend `H'` en entrée et répond directement vrai ou faux.

**Une vérification complète répond à quatre questions** :
1. La signature correspond-elle au contenu et à la clé ? *(calcul)*
2. À **qui** est cette clé ? *(certificat, ou empreinte vérifiée par un autre canal)*
3. Cette clé avait-elle le **droit** de signer cela ? *(usage du certificat)*
4. Était-elle valable **au moment** de la signature ? *(horodatage, révocation)*

Un attaquant peut joindre sa **propre** clé publique à un faux document : la question 1 répond « oui ». Seule la question 2 l'arrête.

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

**Les termes du tableau, définis** :
- **AdES, « avancée »** : elle doit identifier le signataire, être liée à lui seul, être créée avec des moyens sous son contrôle, et détecter toute modification ultérieure [S19].
- **Certificat qualifié** : certificat émis par un prestataire contrôlé et inscrit sur une liste de confiance nationale, après vérification d'identité.
- **QSCD** (*Qualified Signature Creation Device*) : matériel certifié, comme une carte à puce ou un HSM, d'où la clé privée ne sort pas.
- **Cachet électronique** : l'équivalent pour une **personne morale**. Il garantit l'origine et l'intégrité, sans exprimer le consentement d'une personne.

**Les niveaux B, T, LT, LTA répondent à la question du temps** [S16] :

| Niveau | Ajoute | Reste vérifiable… |
|---|---|---|
| **B-B** | La signature et le certificat | Tant que le certificat est valable |
| **B-T** | Un horodatage | Après l'expiration, si l'on trouve encore les preuves de non-révocation |
| **B-LT** | Ces preuves (CRL, OCSP), dans le document | Même si l'autorité a fermé |
| **B-LTA** | Un horodatage de l'ensemble, à renouveler | Même quand les algorithmes d'origine vieillissent |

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
`signataire.pfx` contient la clé privée du signataire : il reste sur **son** poste. Le destinataire du contrat n'en a pas besoin, le PDF signé contient déjà le certificat.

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

### Exercice 2 : comparer les algorithmes

```bash
cd "$(mktemp -d)"; echo "contrat" > m.txt
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out r.key 2>/dev/null; openssl pkey -in r.key -pubout -out r.pub
openssl genpkey -algorithm EC -pkeyopt group:P-384 -out e.key; openssl pkey -in e.key -pubout -out e.pub
openssl genpkey -algorithm ED25519 -out d.key
for i in 1 2; do
  openssl dgst -sha384 -sign r.key -out v15.$i m.txt
  openssl dgst -sha384 -sigopt rsa_padding_mode:pss -sigopt rsa_pss_saltlen:digest -sign r.key -out pss.$i m.txt
  openssl dgst -sha384 -sign e.key -out ecdsa.$i m.txt
  openssl pkeyutl -sign -rawin -inkey d.key -in m.txt -out ed.$i
done
for a in v15 pss ecdsa ed; do cmp -s $a.1 $a.2 && r=identiques || r=différentes; echo "$a : $(wc -c < $a.1) octets, deux signatures $r"; done
openssl dgst -sha384 -sigopt rsa_padding_mode:pss -verify r.pub -signature pss.1 m.txt
openssl pkeyutl -verifyrecover -pubin -inkey r.pub -in v15.1 | openssl asn1parse -inform DER | tail -1 | cut -c1-90
openssl dgst -sha384 m.txt
```

3. Quels algorithmes donnent deux signatures identiques ? Pourquoi les autres varient-ils ?
4. Comparez l'empreinte retrouvée dans la signature RSA avec celle du fichier.

### Exercice 3 : ECDSA à la main, et le danger du nonce

```bash
python3 - <<'P'
import hashlib, secrets

# Courbe jouet y² = x³ + 2x + 2 modulo 17, G = (5, 1), ordre n = 19
P, A, G, n = 17, 2, (5, 1), 19
def add(p, q):
    if p is None: return q
    if q is None: return p
    if p[0] == q[0] and (p[1] + q[1]) % P == 0: return None
    s = ((3*p[0]**2 + A) * pow(2*p[1], -1, P) if p == q else (q[1]-p[1]) * pow(q[0]-p[0], -1, P)) % P
    x = (s*s - p[0] - q[0]) % P
    return x, (s*(p[0]-x) - p[1]) % P
def fois(k, p):
    r = None
    while k:
        if k & 1: r = add(r, p)
        p, k = add(p, p), k >> 1
    return r

def signer(d, h, k):
    r = fois(k, G)[0] % n
    return r, pow(k, -1, n) * (h + r*d) % n
def verifier(Q, h, r, s, bornes=True):
    if bornes and not (0 < r < n and 0 < s < n): return False
    w = pow(s, -1, n); R = add(fois(h*w % n, G), fois(r*w % n, Q))
    return R is not None and R[0] % n == r

d, h, k = 7, 10, 3                       # clé privée, empreinte (réduite), nonce
Q = fois(d, G); r, s = signer(d, h, k)
print("clé publique :", Q, "| signature :", (r, s))
print("vérification :", verifier(Q, h, r, s), "| autre message :", verifier(Q, 11, r, s))
print("signature (0, 0) :", verifier(Q, h, 0, 0))

# Le même nonce pour deux messages : deux équations, deux inconnues
h2 = 4; r2, s2 = signer(d, h2, k)
print("deux signatures, même r :", (r, s), (r2, s2))
k_ = (h - h2) * pow(s - s2, -1, n) % n
print("nonce retrouvé :", k_, "| clé privée retrouvée :", (s*k_ - h) * pow(r, -1, n) % n)

# Signature à usage unique de Lamport : uniquement des hachages
H = lambda b: hashlib.sha256(b).digest()
prive = [[secrets.token_bytes(32) for _ in range(256)] for _ in (0, 1)]
public = [[H(x) for x in ligne] for ligne in prive]
bits = lambda m: [(H(m)[i // 8] >> (i % 8)) & 1 for i in range(256)]
sig = [prive[b][i] for i, b in enumerate(bits(b"contrat"))]
ok = lambda m, s: all(H(x) == public[b][i] for i, (x, b) in enumerate(zip(s, bits(m))))
print("Lamport :", ok(b"contrat", sig), ok(b"contrat modifie", sig), "| taille :", sum(map(len, sig)), "octets")
P
```

5. Quelle information publique trahit la réutilisation du nonce ?
6. Pourquoi la signature `(0, 0)` doit-elle être refusée avant tout calcul ?
7. Lamport : que se passerait-il en signant un second message avec la même clé ?

Exercices exécutés le 2026-12-30 avec OpenSSL 3.5.5 et Python 3. La courbe jouet n'a que 19 points : elle ne protège rien.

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
- [S19] *Regulation (EU) No 910/2014, article 26 (copie britannique)*, legislation.gov.uk, version page consultée, 2026-12-30 — https://www.legislation.gov.uk/eur/2014/910/article/26
