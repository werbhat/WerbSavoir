---
id: SAV-09-012
titre: Algorithmes obsolètes et audit cryptographique
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)"
    organisme: ANSSI
    version: "3.00"
    date: 2026-03-20
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "RFC 7465 - Prohibiting RC4 Cipher Suites"
    organisme: IETF
    version: "Standards Track"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7465.txt
  - titre: "RFC 8017 - PKCS #1: RSA Cryptography Specifications Version 2.2"
    organisme: IETF
    version: "Informational"
    date: 2016-11
    url: https://www.rfc-editor.org/rfc/rfc8017.txt
  - titre: "Password Storage Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
  - titre: "Privilege Escalation (wiki Certipy)"
    organisme: Certipy
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/ly4k/Certipy/wiki/06-%E2%80%90-Privilege-Escalation
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Algorithmes obsolètes et audit cryptographique

## L'essentiel en 3 lignes
- Un audit cryptographique commence par un **inventaire** : où chiffre-t-on, avec quoi, qui détient les clés ?
- DES, 3DES, RC4, MD5 et SHA-1 pour la signature, TLS 1.0 et 1.1 sont à retirer.
- Une bonne primitive mal employée (mode, nonce, bourrage) est aussi une faille.

## Fonctionnement
| À rechercher | Problème | Remplacer par |
|---|---|---|
| RC4 | Interdit dans TLS [S3] | AES-GCM ou ChaCha20-Poly1305 |
| AES en ECB, CBC ou CTR **sans** authentification | Pas d'intégrité [S1] | Chiffrement authentifié |
| RSA avec bourrage PKCS#1 v1.5 pour **chiffrer** | Gardé uniquement pour la compatibilité [S4] | RSA-OAEP |
| MD5, SHA-1 dans une signature | Collisions (voir [[Fonctions_de_hachage]]) | SHA-384 ou famille SHA-2/SHA-3 |
| RSA < 3072 bits, courbes < 384 bits | Sous les seuils de l'avis du 18/12/2026 [S2] | Voir [[Tailles_de_cles_et_algorithmes]] |
| Mots de passe en hachage simple | Trop rapide à attaquer [S5] | Argon2id |
| Clé dans le code ou un dépôt | Fuite | [[Protection_et_rotation_des_cles]] |

**Méthode en cinq temps** (avis) : inventorier les flux, les données stockées et les certificats ; relever l'algorithme, le mode, la taille et la durée de vie ; noter le propriétaire de chaque clé ; classer par exposition et par durée de confidentialité attendue ; planifier, en incluant la transition post-quantique.

### Tableau de synthèse Legacy vs Robuste
**Lecture.** La colonne « Robuste aujourd'hui » décrit la pratique courante du marché. Pour suivre l'avis de l'ANSSI du 18/12/2026, remplacez-y P-256, X25519 et Ed25519 par des courbes d'**au moins 384 bits**, et gardez RSA à 3072 bits au moins [S2]. Le classement est un avis.

| Domaine | ❌ Legacy / à proscrire | ⚠️ Toléré (transition) | ✅ Robuste aujourd'hui | Long terme / PQ |
|---|---|---|---|---|
| Chiffrement symétrique | DES, 3DES, RC4, RC2, Blowfish, IDEA | AES-CBC + HMAC (EtM) | **AES-GCM, ChaCha20-Poly1305** | AES-256-GCM |
| Mode | ECB, CBC sans MAC, CTR seul | CBC + HMAC | AEAD (GCM, CCM, GCM-SIV, XChaCha) | idem |
| Disque | AES-CBC-ESSIV ancien, LUKS1 + PBKDF2 faible | XTS-AES-128 | **XTS-AES-256**, LUKS2 + Argon2id, TPM + PIN | idem |
| Hachage | MD4, MD5, SHA-1 | — | **SHA-256/384/512, SHA-3, BLAKE2/3** | SHA-384+, SHA-3 |
| MAC | CBC-MAC brut, `H(clé‖msg)` | HMAC-SHA1 | **HMAC-SHA256**, KMAC, Poly1305, CMAC | HMAC-SHA384+ |
| Mots de passe | MD5, SHA-x simples, LM, NT, `$1$` | PBKDF2 (≥ 600k), sha512crypt | **Argon2id**, scrypt, yescrypt, bcrypt | idem |
| KDF | Hachage maison | — | **HKDF**, SP 800-108 | idem |
| Aléa | `rand()`, Mersenne Twister | — | **CSPRNG** de l'OS | idem |
| Chiffrement asymétrique | RSA < 2048, RSA PKCS#1 v1.5 | RSA-2048 OAEP, jusqu'à fin 2030 au plus [S1] | **RSA-3072+ OAEP** | **ML-KEM** (hybride) |
| Échange de clés | DH < 2048, DH « export », transport RSA | DH-2048 (ffdhe) | **ECDHE P-384**, X25519, P-256 | **X25519MLKEM768**, SecP384r1MLKEM1024 |
| Signature | DSA, RSA < 2048, signatures en MD5 / SHA-1 | RSA-2048 PKCS#1 v1.5 | **ECDSA P-384**, RSA-PSS 3072, Ed25519, ECDSA P-256 | **ML-DSA**, SLH-DSA, LMS/XMSS (firmware) |
| TLS | SSL 2/3, TLS 1.0/1.1 | TLS 1.2 (ECDHE + AEAD seulement) | **TLS 1.3** | TLS 1.3 + hybride PQ |
| SSH | ssh-dss, ssh-rsa (SHA-1), DH group1, CBC, hmac-md5 | rsa-sha2-512 | **Ed25519**, curve25519, chacha20-poly1305 | **mlkem768x25519** |
| VPN | PPTP (MS-CHAPv2), IKEv1 aggressive + PSK, L2TP sans IPsec | IKEv1 main mode | **IKEv2** AES-GCM, **WireGuard** | IKEv2 + RFC 9370, WireGuard + PSK |
| Kerberos / Windows | DES, **RC4**, NTLMv1, LM | NTLMv2 + signature | **AES256**, gMSA, Kerberos seul | — |
| Wi-Fi | WEP, WPA-TKIP | WPA2-PSK (passphrase longue) | **WPA3-SAE**, WPA2/3-Enterprise EAP-TLS | — |
| Fichiers | ZipCrypto, Office 97 RC4 | GPG en algorithmes anciens | **age**, GPG moderne (Ed25519 / AES-256), 7z AES-256 | age + plugin PQ |
| Protocoles OT | Modbus, DNP3, S7comm en clair | Clair + tunnels IPsec sur les conduits | **Modbus/TCP Security**, **OPC UA SignAndEncrypt**, DNP3 SAv5, IEC 62351, CIP Security | Crypto-agilité dans les cahiers des charges |

### Auditer TLS
```bash
openssl s_client -connect cible:443 -servername cible -tls1_3 </dev/null
openssl s_client -connect cible:443 -showcerts </dev/null | openssl x509 -noout -dates
nmap --script ssl-enum-ciphers -p 443 cible
testssl.sh https://cible            # audit complet (protocoles, suites, vulnérabilités)
sslscan cible:443
# Modbus/TCP Security
nmap --script ssl-enum-ciphers -p 802 automate      # hors production : un automate peut mal supporter un balayage
```

### Windows / AD — vérifications crypto
```powershell
# Comptes avec RC4 autorisé / SPN (cibles de Kerberoasting)
Get-ADUser -Filter {ServicePrincipalName -like "*"} -Properties ServicePrincipalName, msDS-SupportedEncryptionTypes
# Protocoles Schannel activés (TLS)
Get-ChildItem 'HKLM:\SYSTEM\CurrentControlSet\Control\SecurityProviders\SCHANNEL\Protocols' -Recurse
Get-TlsCipherSuite | Select Name
# Certificats machine
Get-ChildItem Cert:\LocalMachine\My | Select Subject, NotAfter, SignatureAlgorithm
```

### Checklist d'audit cryptographique

#### Données en transit
- [ ] TLS 1.2 minimum, TLS 1.3 privilégié ; SSL / TLS 1.0 / 1.1 désactivés
- [ ] Uniquement des suites ECDHE + AEAD (pas de RSA statique, RC4, 3DES, CBC, NULL, EXPORT)
- [ ] Certificats : clé ≥ RSA 3072 ou courbe ≥ 384 bits [S2], signature SHA-256 ou plus, SAN corrects, chaîne complète, non expirés
- [ ] HSTS activé ; renouvellement automatisé ; révocation publiée
- [ ] SSH : pas de DSA / ssh-rsa SHA-1, pas de CBC / hmac-md5 ; authentification par clé ; `ssh-audit` propre
- [ ] VPN : IKEv2 / WireGuard ; pas de PPTP ni d'IKEv1 aggressive
- [ ] Wi-Fi : WPA3 ou WPA2-Enterprise avec validation du certificat serveur
- [ ] OT : protocoles en clair confinés à leur zone ; conduits chiffrés ; variantes sécurisées activées lorsque disponibles

#### Données au repos
- [ ] Chiffrement de disque sur tous les postes nomades et serveurs sensibles (TPM + PIN)
- [ ] Clés de récupération sauvegardées et protégées
- [ ] Sauvegardes chiffrées, clés stockées séparément
- [ ] Bases de données : chiffrement des champs sensibles

#### Identités et mots de passe
- [ ] Mots de passe stockés en Argon2id / bcrypt / scrypt avec sel
- [ ] AD : RC4 et DES désactivés pour Kerberos ; NTLMv1 interdit ; signature SMB/LDAP exigée ; LM désactivé
- [ ] Comptes de service : gMSA ou mots de passe longs (≥ 25 caractères)
- [ ] krbtgt renouvelé périodiquement
- [ ] AD CS audité (ESC1 à ESC17 au 26/12/2026 [S6], voir [[Durcissement_AD_CS]])

#### Gestion des clés
- [ ] Aucun secret dans le code ou Git (scan `gitleaks`)
- [ ] Clés sensibles dans un HSM / KMS / TPM / token
- [ ] Une clé = un usage ; rotation définie ; procédure de révocation testée
- [ ] Inventaire cryptographique (algorithmes, certificats, dates d'expiration)

#### Développement
- [ ] CSPRNG pour tout l'aléa
- [ ] AEAD uniquement ; nonces uniques
- [ ] Comparaisons de MAC / jetons en temps constant
- [ ] JWT : algorithme fixé côté serveur, `none` refusé, clés fortes
- [ ] Bibliothèques crypto à jour

#### Feuille de route post-quantique
- [ ] Données à longue durée de confidentialité identifiées
- [ ] Échange de clés hybride activé là où c'est possible (TLS, SSH)
- [ ] Exigence de crypto-agilité / PQ dans les achats (surtout pour les équipements OT)

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Négociation à la baisse** : un vieil algorithme laissé « pour compatibilité » peut être choisi par l'attaquant (avis).
- **Oubli des recoins** : sauvegardes, exports PFX, équipements réseau, scripts (avis).
- **Algorithme maison ou secret** : jamais examiné par d'autres, donc non prouvé (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Interdire RC4 dans TLS | Essentiel | Norme | [S3] |
| Remplacer le bourrage PKCS#1 v1.5 par OAEP dans les nouvelles applications | Essentiel | Recommandation | [S4] |
| Appliquer les seuils de l'ANSSI | Essentiel | Recommandation | [S2] |
| Tenir un inventaire cryptographique et le revoir chaque année | Renforcé | Avis | — |
| Prévoir de pouvoir changer d'algorithme sans tout refaire (agilité) | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
# Un petit parc fictif, puis son audit
openssl req -x509 -newkey rsa:2048 -nodes -keyout /dev/null -out ancien.crt -days 900 -sha256 -subj "/CN=ancien" 2>/dev/null
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout /dev/null -out moyen.crt -days 90 -subj "/CN=moyen" 2>/dev/null
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout /dev/null -out neuf.crt -days 90 -sha384 -subj "/CN=neuf" 2>/dev/null
for f in *.crt; do
  bits=$(openssl x509 -in $f -noout -text | sed -n 's/.*Public-Key: (\([0-9]*\) bit.*/\1/p')
  algo=$(openssl x509 -in $f -noout -text | sed -n 's/.*Public Key Algorithm: //p')
  case $algo in rsaEncryption) mini=3072;; *) mini=384;; esac
  [ "$bits" -ge $mini ] && avis="conforme" || avis="A REMPLACER"
  echo "$f $algo $bits $avis"
done
```

1. Lequel des trois certificats respecte les seuils retenus ?
2. Ajoutez la date de fin (`-enddate`) : lequel traiter en premier ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[Tailles_de_cles_et_algorithmes]]
- [[Fonctions_de_hachage]]
- [[Cryptographie_post_quantique]]
- [[TLS_configuration_et_versions]]
- [[Fin_de_support_et_obsolescence]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S3] *RFC 7465 - Prohibiting RC4 Cipher Suites*, IETF, version Standards Track, 2015-02 — https://www.rfc-editor.org/rfc/rfc7465.txt
- [S4] *RFC 8017 - PKCS #1: RSA Cryptography Specifications Version 2.2*, IETF, version Informational, 2016-11 — https://www.rfc-editor.org/rfc/rfc8017.txt
- [S5] *Password Storage Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- [S6] *Privilege Escalation (wiki Certipy)*, Certipy, version page consultée, 2026-12-26 — https://github.com/ly4k/Certipy/wiki/06-%E2%80%90-Privilege-Escalation
