---
id: SAV-09-038
titre: Aide-mémoire OpenSSL
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "openssl-enc - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man1/openssl-enc/
  - titre: "openssl-pkcs12 - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man1/openssl-pkcs12/
  - titre: "X509_STORE_CTX_get_error - codes d'erreur"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man3/X509_STORE_CTX_get_error/
  - titre: "OCSP Service Has Reached End of Life"
    organisme: Let's Encrypt
    version: "annonce"
    date: 2025-08-06
    url: https://letsencrypt.org/2025/08/06/ocsp-service-has-reached-end-of-life
  - titre: "openssl-req - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-30
    url: https://docs.openssl.org/3.5/man1/openssl-req/
  - titre: "openssl-passphrase-options - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-30
    url: https://docs.openssl.org/3.5/man1/openssl-passphrase-options/
  - titre: "openssl-s_client - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-30
    url: https://docs.openssl.org/3.5/man1/openssl-s_client/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Aide-mémoire OpenSSL

## L'essentiel en 3 lignes
- Une page de commandes **prêtes à l'emploi** : clés, demandes, certificats, conversions, tests TLS.
- Avec OpenSSL 3, préférez `genpkey`, `pkey` et `pkeyutl` aux anciennes `genrsa`, `rsa` et `ec`.
- `-nodes` laisse la clé **en clair** : à n'utiliser qu'en connaissance de cause.

## Fonctionnement
Adaptez les noms de fichiers. Les tests vers un serveur ne se font que sur **vos** serveurs.

### Comprendre la commande avant de la copier

Une commande se lit toujours de la même façon : `openssl <sous-commande> <entrée> <action> <sortie>`.

| Sous-commande | Travaille sur | À retenir |
|---|---|---|
| `genpkey` | Clés | **Crée** une clé privée |
| `pkey` | Clés | Lit, convertit, extrait la publique (`-pubout`) |
| `pkeyutl` | Clés | Signe, vérifie, chiffre, dérive |
| `req` | Demandes | Crée une CSR ; avec `-x509`, un auto-signé |
| `x509` | Certificats | Lit, convertit, signe une CSR (`-req`) |
| `ca` | Autorité | Signe **et tient le registre** |
| `verify` | Chaînes | Valide hors ligne |
| `s_client`, `s_server` | TLS | Client et serveur de test |
| `pkcs12` | PFX | Emballe, déballe |
| `dgst` | Fichiers | Empreintes et signatures |
| `crl`, `ocsp` | Révocation | Lit une liste, interroge un répondeur |

**Les options qui piègent** :

| Option | Ce qu'elle fait vraiment |
|---|---|
| `-nodes` (ou `-noenc`) | « *no DES* » : la clé privée est écrite **en clair**. Rien à voir avec des « nœuds ». Dans `req`, `-nodes` est déprécié depuis OpenSSL 3.0 au profit de `-noenc` [S5] |
| `-noout` | N'affiche pas le certificat encodé ; indispensable avec `-text` ou `-dates` |
| `-in` / `-inform` | Le fichier / son format. OpenSSL 3 devine le plus souvent PEM ou DER |
| `-CA` / `-CAfile` | `-CA` : l'autorité qui **signe**. `-CAfile` : les racines que l'on **croit** |
| `-untrusted` | Certificats fournis pour **construire** la chaîne, sans leur faire confiance |
| `-servername` | Le nom envoyé (SNI). Il ne **vérifie** rien : c'est `-verify_hostname` |
| `-text` sans `-verify` | Affiche une CSR même si sa signature est fausse. OpenSSL 3.5.5 écrit un simple avertissement et rend le code `0` ; avec `-verify`, il échoue (mesuré le 2026-12-30) |
| `-passout pass:xxx` | Le mot de passe apparaît dans la liste des processus [S6] et l'historique ; préférez `file:`. `env:` est moins exposé, mais certains systèmes montrent aussi l'environnement d'un processus [S6] |
| `s_client` sans `-verify_return_error` | La connexion **continue** malgré un certificat refusé [S7] : lisez la ligne `Verify return code` |
| `</dev/null` | Ferme l'entrée de `s_client`, qui sinon attend au clavier |

### Aide-mémoire OpenSSL (une page)

| Action | Commande |
|--------|----------|
| Clé EC P-384 | `openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out k.pem` |
| Clé RSA 3072 | `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out k.pem` |
| Clé Ed25519 | `openssl genpkey -algorithm ED25519 -out k.pem` |
| CSR avec SAN | `openssl req -new -key k.pem -out r.csr -subj "/CN=h" -addext "subjectAltName=DNS:h"` |
| Auto-signé | `openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout k.pem -out c.pem -days 365 -subj "/CN=h" -addext "subjectAltName=DNS:h"` |
| Signer une CSR (rapide) | `openssl x509 -req -in r.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 180 -extfile ext.cnf -out c.pem` |
| Lire un cert | `openssl x509 -in c.pem -noout -text` |
| Dates / sujet / émetteur | `openssl x509 -in c.pem -noout -dates -subject -issuer` |
| Empreinte | `openssl x509 -in c.pem -noout -fingerprint -sha256` |
| Vérifier une chaîne | `openssl verify -CAfile root.pem -untrusted inter.pem leaf.pem` |
| Clé ↔ cert ? | comparer `openssl pkey -in k -pubout \| sha256sum` et `openssl x509 -in c -noout -pubkey \| sha256sum` |
| PEM → PFX (**contient la clé privée**) | `openssl pkcs12 -export -inkey k -in c -certfile chain -out f.pfx` |
| PFX → PEM (**clé en clair**) | `openssl pkcs12 -in f.pfx -nodes -out all.pem` |
| PFX → certificat seul, **partageable** | `openssl pkcs12 -in f.pfx -clcerts -nokeys -out c.pem` |
| Serveur distant | `openssl s_client -connect h:443 -servername h -showcerts` |
| Hash fichier | `openssl dgst -sha256 fichier` |
| Signer / vérifier | `openssl dgst -sha256 -sign k -out s f` / `openssl dgst -sha256 -verify pub -signature s f` |
| Aléa | `openssl rand -hex 32` |

Fichier `ext.cnf` minimal (serveur) :
```ini
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=DNS:web01.exemple.lan,IP:10.0.0.10
```

**Comprendre `ext.cnf`** : `openssl x509 -req` n'ajoute de lui-même que les deux identifiants de clé, SKI et AKI (mesuré avec OpenSSL 3.5.5). Sans ce fichier, le certificat obtenu a l'air normal, mais n'a pas de SAN : tous les navigateurs le refusent. Chaque ligne a son rôle : pas une autorité, opérations permises, application prévue, noms couverts ([[Certificat_X509_et_chaine_de_confiance]]). `keyEncipherment` ne sert qu'à l'ancien transport de clé RSA ; avec une clé EC, `digitalSignature` suffit.

### Clés asymétriques avec OpenSSL 3
```bash
openssl genpkey -algorithm ed25519 -out ed25519.key
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out p384.key
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out rsa3072.key
openssl pkey -in p384.key -pubout -out p384.pub
openssl pkey -in rsa3072.key -text -noout           # inspecter une clé

# Post-quantique (OpenSSL ≥ 3.5)
openssl genpkey -algorithm ML-DSA-65 -out mldsa.key
openssl genpkey -algorithm ML-KEM-768 -out mlkem.key
openssl list -kem-algorithms
```

### Certificats
```bash
# AC de test + certificat auto-signé ECDSA avec SAN
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes \
  -keyout srv.key -out srv.crt -days 365 \
  -subj "/CN=srv.lab.exemple.lan" -addext "subjectAltName=DNS:srv.lab.exemple.lan,IP:10.0.0.10"

openssl req -new -key srv.key -out srv.csr -subj "/CN=srv.lab.exemple.lan"   # CSR
openssl x509 -in srv.crt -noout -text                                  # lire
openssl x509 -in srv.crt -noout -subject -issuer -dates -ext subjectAltName
openssl verify -CAfile ca.crt srv.crt                                  # vérifier la chaîne
openssl pkcs12 -export -inkey srv.key -in srv.crt -out srv.p12         # PFX = clé PRIVÉE incluse, ne jamais l'envoyer à un tiers (AES-256 par défaut en OpenSSL 3)
openssl pkcs12 -in srv.p12 -info -noout                                # algorithmes d'un PFX
```

**Quelle clé choisir ?**

| Besoin | Clé | Raison |
|---|---|---|
| Cas général, suivant l'avis de l'ANSSI | EC P-384 | Courte, rapide, reconnue partout |
| Anciens équipements, signature Authenticode | RSA 3072 | Compatibilité |
| SSH, outils internes | Ed25519 | Simple et robuste, sous le seuil de 384 bits de l'ANSSI |
| Essais de transition | ML-DSA, ML-KEM | Pas encore reconnus par la plupart des clients |

### Aide-mémoire OpenSSL — clés, CSR, vérifications, formats

> OpenSSL = deux bibliothèques (**libcrypto** : algorithmes ; **libssl** : TLS) + l'outil en ligne de commande `openssl`. Écrit en C, présent sur tous les systèmes, utilisé par une grande partie des serveurs web. Avec OpenSSL 3, préférer les commandes génériques `genpkey` / `pkey` / `pkeyutl` aux anciennes `genrsa` / `rsa` / `ec`.

**Clés**
```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out example.key         # RSA (≈ genrsa)
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -aes-256-cbc -out example.key   # clé chiffrée par phrase de passe
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out example.ec.key    # ECDSA (P-256 = prime256v1, P-384 = secp384r1)
openssl ecparam -list_curves                                                          # courbes disponibles
openssl pkey -in example.key -text -noout             # détail
openssl pkey -in example.key -pubout                  # clé publique
openssl rsa  -in example.key -noout -modulus          # modulus (RSA uniquement)
openssl pkey -in example.key -check -noout            # cohérence de la clé
openssl pkey -in example.key -out example.nopass.key  # retirer la phrase de passe (⚠️ clé en clair)
openssl pkey -in example.key -aes-256-cbc -out example.pass.key   # ajouter une phrase de passe (et non -des3, legacy)
```

**Demandes de certificat (CSR)**
```bash
openssl req -new -key example.key -out example.csr -sha256 -subj "/C=FR/O=Exemple/CN=exemple.test"
openssl req -new -key example.key -out example.csr -config req.conf     # SAN multiples via fichier de configuration
openssl x509 -x509toreq -in cert.pem -key example.key -out example.csr   # CSR à partir d'un certificat existant
openssl req -in example.csr -noout -verify -text                        # vérifier la signature et lire la CSR
```

**Certificats**
```bash
openssl x509 -req -in example.csr -signkey example.key -days 365 -out example.crt     # auto-signé à partir d'une CSR
openssl x509 -req -in child.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 -sha256 \
  -copy_extensions copyall -out child.crt      # « AC » naïve (labo) ; une vraie PKI : fiche Monter_une_PKI_avec_OpenSSL
openssl x509 -in example.crt -text -noout
openssl x509 -in cert.pem -noout -fingerprint -sha256
```

**La clé correspond-elle au certificat et à la CSR ?** (les trois empreintes doivent être identiques — fonctionne pour RSA **et** ECC)
```bash
openssl pkey -in example.key -pubout | openssl sha256
openssl x509 -in example.crt -noout -pubkey | openssl sha256
openssl req  -in example.csr -noout -pubkey | openssl sha256
```

**Vérifier une chaîne**
```bash
openssl verify example.crt                                                   # racine déjà dans le magasin système
openssl verify -untrusted intermediate-chain.pem example.crt                 # intermédiaires fournis
openssl verify -CAfile root.crt -untrusted intermediate-chain.pem child.crt  # racine non installée
openssl s_client -connect exemple.test:443 -servername exemple.test -verify_hostname exemple.test </dev/null
```

**Empreintes et Base64**
```bash
openssl dgst -sha256 fichier          # aussi -sha384, -sha512, -sha3-256 (md5 / sha1 : contrôle non sécuritaire uniquement)
cat fichier | openssl sha256
head -c 50 /dev/urandom | openssl base64 | openssl base64 -d | xxd | head
```

**Client TLS**
```bash
openssl s_client -connect exemple.test:443 -servername exemple.test </dev/null             # SNI explicite
openssl s_client -connect exemple.test:443 -showcerts </dev/null                          # chaîne complète
openssl s_client -connect exemple.test:443 </dev/null 2>/dev/null | openssl x509 > certificate.pem   # extraire le certificat
openssl s_client -connect exemple.test:443 -tls1_2 -cipher ECDHE-RSA-AES128-GCM-SHA256 </dev/null    # forcer une suite TLS 1.2
openssl s_client -connect exemple.test:443 -tls1_3 -ciphersuites TLS_CHACHA20_POLY1305_SHA256 </dev/null   # forcer une suite TLS 1.3
```

**Performance**
```bash
openssl s_time -connect exemple.test:443 -new        # handshakes complets
openssl s_time -connect exemple.test:443 -reuse      # avec reprise de session
curl -so /dev/null -w "tcp:%{time_connect}, tls:%{time_appconnect}\n" https://exemple.test
openssl speed rsa3072 ecdsap256 ed25519 aes-256-gcm
```

**Conversions de formats**
```bash
openssl x509 -in example.pem -outform der -out example.der        # PEM → DER
openssl x509 -in example.der -inform der -out example.pem         # DER → PEM
openssl crl2pkcs7 -nocrl -certfile child.crt -certfile ca.crt -out example.p7b   # → P7B
openssl pkcs7 -in example.p7b -print_certs -out example.crt                      # P7B → PEM
openssl pkcs12 -export -out certificate.pfx -inkey privkey.pem -in certificate.pem -certfile ca-chain.pem   # → PFX (⚠️ clé privée incluse)
openssl pkcs12 -in keystore.pfx -out keystore.pem -nodes          # PFX → PEM (⚠️ clé en clair)
```

> 🔒 **Partagez le certificat, jamais le PFX, le `.key` ni un `.pem` issu d'un PFX** : ces fichiers contiennent la clé privée. À une AC, on envoie la CSR ; à un client, le `.crt` de la racine. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

**Suites de chiffrement**
```bash
openssl ciphers -v                                    # tout ce que supporte l'OpenSSL local
openssl ciphers -v 'ECDHE+AESGCM:ECDHE+CHACHA20:!aNULL:!eNULL:!RSA:!SHA1'   # tester une chaîne ssl_ciphers avant de la mettre dans nginx
```

**Vérifier manuellement la révocation via OCSP**
```bash
openssl s_client -connect exemple.test:443 -showcerts </dev/null   # 1) sauver le certificat (cert.pem) et l'intermédiaire (chain.pem)
openssl x509 -in cert.pem -noout -ocsp_uri                        # 2) URL du répondeur
openssl ocsp -issuer chain.pem -cert cert.pem -url http://ocsp.exemple.com -text   # 3) good / revoked / unknown
# Let's Encrypt a arrêté OCSP le 6 août 2025 : lire alors la CRL :
openssl x509 -in cert.pem -noout -ext crlDistributionPoints
```

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

*Commandes locales essayées avec OpenSSL 3.5.10 sous Debian le 2026-12-26. L'arrêt d'OCSP par Let's Encrypt est documenté en [S4].*

## Risques et attaques
- **Clé en clair oubliée** dans un dossier de travail ou un historique de commandes.
- **`openssl x509 -req` sans extensions** : certificat sans SAN, refusé par les clients.
- **`openssl enc`** : pas de chiffrement authentifié.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protéger les PKCS#12 par un mot de passe fort et l'algorithme par défaut d'OpenSSL 3 | Essentiel | Avis | [S2] |
| Restreindre les droits du fichier de clé (`chmod 600`) | Essentiel | Avis | — |
| Ne pas employer `openssl enc` comme chiffrement authentifié | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-384 -out k.pem
openssl req -x509 -key k.pem -out c.pem -days 5 -subj "/CN=h.test" -addext "subjectAltName=DNS:h.test"
openssl x509 -in c.pem -noout -subject -dates -fingerprint -sha256 -ext subjectAltName
openssl pkey -in k.pem -pubout | sha256sum; openssl x509 -in c.pem -noout -pubkey | sha256sum
(openssl s_server -accept 8443 -cert c.pem -key k.pem -www >/dev/null 2>&1 &) ; sleep 1
openssl s_client -connect localhost:8443 -servername h.test -CAfile c.pem -verify_hostname h.test </dev/null 2>/dev/null | grep -E "Verif|Protocol|Cipher is"
```

1. Que prouvent les deux empreintes identiques ?
2. Changez `-verify_hostname` : que devient le résultat ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : pourquoi `openssl enc` n'est pas un coffre

```bash
cd "$(mktemp -d)"; export MDP='Essai-2026'
echo "Virement de 0100 euros vers le compte 42" > m.txt
openssl enc -aes-256-ctr -pbkdf2 -pass env:MDP -in m.txt -out m.enc
# Un seul octet du CHIFFRÉ est modifié, sans connaître le mot de passe
python3 -c "
d = bytearray(open('m.enc','rb').read())
d[16 + 12] ^= ord('0') ^ ord('9')       # 16 octets d'en-tête, puis le 13e caractère
open('x.enc','wb').write(d)"
echo "enc  : $(openssl enc -d -aes-256-ctr -pbkdf2 -pass env:MDP -in x.enc)   (code $?)"
# Même essai avec un chiffrement authentifié (CMS, AES-256-GCM)
openssl req -x509 -newkey rsa:3072 -nodes -keyout d.key -out d.crt -days 5 -subj "/CN=destinataire" 2>/dev/null
openssl cms -encrypt -binary -aes-256-gcm -in m.txt -outform DER -out m.cms d.crt
python3 -c "
d = bytearray(open('m.cms','rb').read()); i = len(d) - 40
d[i] ^= 9; open('x.cms','wb').write(d)"
openssl cms -decrypt -inform DER -in m.cms -inkey d.key
openssl cms -decrypt -inform DER -in x.cms -inkey d.key -out r.txt 2>/dev/null && echo "cms  : accepté" || echo "cms  : refusé, fichier modifié"
```

3. Quel montant obtient-on après la modification ? Quel message d'erreur l'annonce ?
4. Dans quel cas `openssl enc` reste-t-il acceptable ?
5. Que contient `d.crt`, et pourquoi suffit-il pour chiffrer ? Quel fichier faut-il pour lire ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Formats_de_certificats_et_conversions]]
- [[Depannage_des_certificats]]

## Sources
- [S1] *openssl-enc - documentation*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man1/openssl-enc/
- [S2] *openssl-pkcs12 - documentation*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man1/openssl-pkcs12/
- [S3] *X509_STORE_CTX_get_error - codes d'erreur*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man3/X509_STORE_CTX_get_error/
- [S4] *OCSP Service Has Reached End of Life*, Let's Encrypt, version annonce, 2025-08-06 — https://letsencrypt.org/2025/08/06/ocsp-service-has-reached-end-of-life
- [S5] *openssl-req - documentation*, OpenSSL, version 3.5, 2026-12-30 — https://docs.openssl.org/3.5/man1/openssl-req/
- [S6] *openssl-passphrase-options - documentation*, OpenSSL, version 3.5, 2026-12-30 — https://docs.openssl.org/3.5/man1/openssl-passphrase-options/
- [S7] *openssl-s_client - documentation*, OpenSSL, version 3.5, 2026-12-30 — https://docs.openssl.org/3.5/man1/openssl-s_client/
