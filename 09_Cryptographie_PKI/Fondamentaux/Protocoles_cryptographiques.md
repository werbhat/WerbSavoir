---
id: SAV-09-032
titre: Protocoles cryptographiques - TLS, SSH, IPsec, Kerberos, Wi-Fi
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "RFC 7465 - Prohibiting RC4 Cipher Suites"
    organisme: IETF
    version: "Standards Track"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7465.txt
  - titre: "RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3"
    organisme: IETF
    version: "Standards Track"
    date: 2018-08
    url: https://www.rfc-editor.org/rfc/rfc8446.txt
  - titre: "RFC 8996 - Deprecating TLS 1.0 and TLS 1.1"
    organisme: IETF
    version: "Best Current Practice"
    date: 2021-03
    url: https://www.rfc-editor.org/rfc/rfc8996.txt
  - titre: "RFC 7457 - Summarizing Known Attacks on TLS and DTLS"
    organisme: IETF
    version: "Informational"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7457.txt
  - titre: "The DROWN Attack"
    organisme: drownattack.com
    version: "page consultée"
    date: 2026-12-26
    url: https://drownattack.com/
  - titre: "OpenSSL 3.5 NEWS"
    organisme: OpenSSL
    version: "3.5"
    date: 2025-04
    url: https://raw.githubusercontent.com/openssl/openssl/openssl-3.5/NEWS.md
  - titre: "Post-quantum cryptography"
    organisme: Cloudflare
    version: "page consultée"
    date: 2026-12-26
    url: https://developers.cloudflare.com/ssl/post-quantum-cryptography/
  - titre: "A new path for Kyber on the web"
    organisme: Google
    version: "page consultée"
    date: 2024-09
    url: https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html
  - titre: "Firefox 132.0 Release Notes"
    organisme: Mozilla
    version: "132.0"
    date: 2024-10
    url: https://www.mozilla.org/en-US/firefox/132.0/releasenotes/
  - titre: "RFC 9849 - TLS Encrypted Client Hello"
    organisme: IETF
    version: "Standards Track"
    date: 2026-03
    url: https://www.rfc-editor.org/rfc/rfc9849.txt
  - titre: "OpenSSH Release Notes"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://www.openssh.com/releasenotes.html
  - titre: "ssh-keygen(1)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/ssh-keygen.1
  - titre: "Terrapin Attack"
    organisme: Ruhr-Universität Bochum
    version: "page consultée"
    date: 2026-12-26
    url: https://terrapin-attack.com/
  - titre: "RFC 8247 - Algorithm Implementation Requirements for IKEv2"
    organisme: IETF
    version: "Standards Track"
    date: 2017-09
    url: https://www.rfc-editor.org/rfc/rfc8247.txt
  - titre: "RFC 9370 - Multiple Key Exchanges in IKEv2"
    organisme: IETF
    version: "Standards Track"
    date: 2023-05
    url: https://www.rfc-editor.org/rfc/rfc9370.txt
  - titre: "WireGuard: Next Generation Kernel Network Tunnel"
    organisme: J. Donenfeld
    version: "livre blanc"
    date: 2020-06-01
    url: https://www.wireguard.com/papers/wireguard.pdf
  - titre: "Protocol & Cryptography"
    organisme: WireGuard
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireguard.com/protocol/
  - titre: "Network security: Configure encryption types allowed for Kerberos"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/network-security-configure-encryption-types-allowed-for-kerberos
  - titre: "RFC 8429 - Deprecate Triple-DES and RC4 in Kerberos"
    organisme: IETF
    version: "Best Current Practice"
    date: 2018-10
    url: https://www.rfc-editor.org/rfc/rfc8429.txt
  - titre: "RFC 3962 - AES Encryption for Kerberos 5"
    organisme: IETF
    version: "Standards Track"
    date: 2005-02
    url: https://www.rfc-editor.org/rfc/rfc3962.txt
  - titre: "Kerberoasting (T1558.003)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1558/003/
  - titre: "Reset the krbtgt password"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password
  - titre: "Secure group managed service accounts"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/entra/architecture/service-accounts-group-managed
  - titre: "Deprecated features in the Windows client"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "The PQXDH Key Agreement Protocol"
    organisme: Signal
    version: "page consultée"
    date: 2026-12-26
    url: https://signal.org/docs/specifications/pqxdh/
  - titre: "The Double Ratchet Algorithm"
    organisme: Signal
    version: "page consultée"
    date: 2026-12-26
    url: https://signal.org/docs/specifications/doubleratchet/
  - titre: "RFC 9420 - The Messaging Layer Security (MLS) Protocol"
    organisme: IETF
    version: "Standards Track"
    date: 2023-07
    url: https://www.rfc-editor.org/rfc/rfc9420.txt
  - titre: "RFC 9580 - OpenPGP"
    organisme: IETF
    version: "Standards Track"
    date: 2024-07
    url: https://www.rfc-editor.org/rfc/rfc9580.txt
  - titre: "EFAIL"
    organisme: efail.de
    version: "page consultée"
    date: 2026-12-26
    url: https://efail.de/
  - titre: "The age file encryption format"
    organisme: C2SP
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/C2SP/C2SP/main/age.md
  - titre: "bkcrack"
    organisme: J. Bigarnet (kimci86)
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/kimci86/bkcrack/master/readme.md
  - titre: "7z Format"
    organisme: 7-Zip
    version: "page consultée"
    date: 2026-12-26
    url: https://www.7-zip.org/7z.html
  - titre: "Plan cryptography and encryption settings for Office 2013"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/previous-versions/office/office-2013-resource-kit/cc179125(v=office.15)
  - titre: "KRACK Attacks: Breaking WPA2"
    organisme: KU Leuven
    version: "page consultée"
    date: 2026-12-26
    url: https://www.krackattacks.com/
  - titre: "Dragonblood: Analysing WPA3's Dragonfly Handshake"
    organisme: Vanhoef et Ronen
    version: "page consultée"
    date: 2026-12-26
    url: https://wpa3.mathyvanhoef.com/
  - titre: "RFC 8659 - DNS Certification Authority Authorization (CAA)"
    organisme: IETF
    version: "Standards Track"
    date: 2019-11
    url: https://www.rfc-editor.org/rfc/rfc8659.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Protocoles cryptographiques : TLS, SSH, IPsec, Kerberos, Wi-Fi

## L'essentiel en 3 lignes
- Un protocole **assemble** les briques : échange de clés, authentification, chiffrement, intégrité.
- Presque tous suivent le même schéma : négocier, établir un secret, s'authentifier, puis chiffrer les données.
- La plupart des failles viennent des **anciennes versions encore acceptées**, pas des algorithmes modernes.

## Fonctionnement
Pour la configuration pas à pas, voir [[TLS_configuration_et_versions]], [[SSH_securise]], [[VPN_IPsec]], [[Kerberos_et_NTLM]] et [[Wi_Fi_WPA2_WPA3_802_1X]].

### Les protocoles qui utilisent tout cela

#### TLS (Transport Layer Security)

| Version | Statut | Points clés |
|---|---|---|
| SSL 2.0 / 3.0 | ❌❌ | DROWN [S5], POODLE [S4] |
| TLS 1.0 / 1.1 | ❌ interdits [S3] | BEAST [S4], MD5 et SHA-1 dans le protocole |
| **TLS 1.2** (RFC 5246) | ✅ si bien configuré | Uniquement les suites **ECDHE + AEAD** |
| **TLS 1.3** (RFC 8446, 2018) | ✅✅ | PFS obligatoire, AEAD seulement, handshake en 1 aller-retour, certificat chiffré |

**La RFC 8446 ne définit que 5 suites** [S2], dont 3 courantes :
- `TLS_AES_128_GCM_SHA256`
- `TLS_AES_256_GCM_SHA384`
- `TLS_CHACHA20_POLY1305_SHA256`

**TLS 1.2 — suites recommandées** :
```text
ECDHE-ECDSA-AES128-GCM-SHA256
ECDHE-RSA-AES128-GCM-SHA256
ECDHE-ECDSA-AES256-GCM-SHA384
ECDHE-RSA-AES256-GCM-SHA384
ECDHE-ECDSA-CHACHA20-POLY1305
ECDHE-RSA-CHACHA20-POLY1305
```
**À bannir** : `NULL`, `EXPORT`, `anon` (aDH/aECDH), `RC4`, `DES`, `3DES`, `MD5`, `TLS_RSA_*` (pas de PFS), CBC si possible.

**Échange de clés hybride post-quantique** : `X25519MLKEM768` est proposé par défaut par OpenSSL 3.5 [S6], déployé par Cloudflare [S7], et pris en charge par Chrome [S8] et Firefox depuis la version 132 [S9].

**Handshake TLS 1.3 simplifié** :
```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur
    C->>S: ClientHello (versions, suites, key_share X25519/MLKEM)
    S->>C: ServerHello (key_share) — à partir d'ici tout est chiffré
    S->>C: {Certificate, CertificateVerify (signature), Finished}
    C->>S: {Finished}
    C->>S: Données applicatives (AEAD)
```

Compléments : **HSTS** (forcer HTTPS), **mTLS** (authentification du client par certificat, fréquent en OT / IoT / zero trust), **ECH** (masque le nom du site visité, normalisé en mars 2026 [S10]).

#### SSH

| Élément | Robuste ✅ | Legacy ❌ |
|---|---|---|
| Clés d'hôte / utilisateur | **ssh-ed25519**, ecdsa-sha2-nistp256, rsa-sha2-512 (≥ 3072) | **ssh-dss** (DSA), **ssh-rsa** (signature SHA-1, désactivée par défaut [S11]) |
| Échange de clés | **mlkem768x25519-sha256** (par défaut dans OpenSSH récent [S11]), sntrup761x25519-sha512, curve25519-sha256 | diffie-hellman-group1-sha1, group14-sha1, group-exchange-sha1 |
| Chiffrement | **chacha20-poly1305@openssh.com**, aes256-gcm@openssh.com, aes128-gcm, aes-ctr | 3des-cbc, arcfour, blowfish-cbc, aes-cbc |
| MAC | hmac-sha2-256-**etm**@openssh.com, hmac-sha2-512-etm | hmac-md5, hmac-sha1, umac-64 |

- Protéger les clés privées par une **passphrase** (`ssh-keygen -a 100` ralentit les essais ; 32 tours par défaut [S12]).
- **Clés matérielles** : `ed25519-sk` (FIDO2 / YubiKey).
- **Certificats SSH** (AC SSH) plutôt que des `authorized_keys` dispersés.
- Vulnérabilité **Terrapin** (CVE-2023-48795) : ChaCha20-Poly1305, ou CBC avec un MAC `-etm`, permettaient une troncature [S13] → corrigée par le « strict kex » d'OpenSSH 9.6 [S11], si **les deux côtés** le gèrent.
- Audit : `ssh-audit`.

#### IPsec / IKEv2

- **IKEv2** (pas IKEv1, et jamais le *aggressive mode* avec PSK, cassable hors ligne).
- ESP avec **AES-GCM** ; groupe DH **20** (ECP-384) pour suivre l'avis de l'ANSSI, 19 (ECP-256) en repli ; ne pas employer les groupes 1, 2 et 5 (768 à 1536 bits) [S14].
- Authentification par certificats plutôt que par PSK.
- La **RFC 9370** [S15] ajoute des échanges supplémentaires pour le post-quantique hybride.

#### WireGuard

Conception « **sans négociation** » (crypto-agilité volontairement absente) : Curve25519, ChaCha20-Poly1305, BLAKE2s, HKDF, cadre Noise. Moins de 4 000 lignes à l'origine, hors primitives [S16]. Une clé pré-partagée facultative ajoute une couche symétrique, pour la résistance quantique [S17].

#### Kerberos (Active Directory)

| Type de chiffrement (etype) | ID | Statut |
|---|---|---|
| DES-CBC-CRC / DES-CBC-MD5 | 1 / 3 | ❌❌ non pris en charge par défaut depuis Windows 7 et 2008 R2 [S18] |
| **RC4-HMAC** | **23** | ❌ clé = **hash NT** du compte → Kerberoasting rapide, *Overpass-the-Hash* ; déprécié par l'IETF [S19] ; Microsoft le retire : [[DCOM_securite_et_evolutions]] |
| AES128-CTS-HMAC-SHA1-96 | 17 [S20] | ✅ |
| **AES256-CTS-HMAC-SHA1-96** | **18** | ✅ |

- Les tickets sont chiffrés avec la clé du compte de service → **Kerberoasting** = cassage hors ligne du mot de passe d'un compte de service [S21].
- **krbtgt** : sa clé signe tous les TGT → *Golden Ticket* si elle est volée ; la changer **deux fois**, à plus de 10 heures d'intervalle avec les réglages par défaut [S22].
- Durcissement : forcer AES (`msDS-SupportedEncryptionTypes`), comptes **gMSA** (mot de passe aléatoire de 240 octets, changé tous les 30 jours [S23]), désactiver RC4.

#### NTLM

- NTLMv1 : basé sur DES → cassable ❌❌.
- NTLMv2 : HMAC-MD5 → défi-réponse cassable hors ligne si le mot de passe est faible, et surtout **relayable** (relais NTLM).
- Contre-mesures : **signature SMB/LDAP**, **EPA / channel binding**, réduire NTLM : toutes ses versions sont dépréciées, et NTLMv1 est retiré de Windows 11 24H2 et Windows Server 2025 [S24].

#### Messagerie et fichiers

| Solution | Primitives | Verdict |
|---|---|---|
| **Protocole Signal** | X3DH ou **PQXDH**, avec un KEM post-quantique [S25] ; Double Ratchet, AES-256-CBC et HMAC conseillés [S26] | ✅✅ PFS et *post-compromise security* |
| **MLS** [S27] | Chiffrement de groupe normalisé | ✅ |
| **OpenPGP / GPG** | RSA/Ed25519 + AES ; legacy CAST5/3DES/SHA-1 ; nouvelle version : RFC 9580 [S28] | ⚠️ complexe ; **EFAIL** [S29] a exploité l'absence d'authentification |
| **S/MIME** | X.509 + CMS | ⚠️ même classe de problèmes qu'EFAIL |
| **age** | X25519 + ChaCha20-Poly1305 + HKDF, scrypt pour les phrases de passe [S30] | ✅✅ simple et moderne pour chiffrer des fichiers |
| ZIP « ZipCrypto » | Chiffrement propriétaire faible | ❌ attaque à clair connu, outil public [S31] |
| 7z | AES-256, clé dérivée par SHA-256 [S32] | ✅ (dépend de la force du mot de passe) |
| Office 2013, formats `.docx`, `.xlsx`… | Par défaut AES **128 bits**, SHA-1, 100 000 tours ; réglable par stratégie [S33] | ✅ avec un mot de passe long ; anciens formats `.doc`, `.xls` ❌ |

#### Wi-Fi

| Protocole | Chiffrement | Statut |
|---|---|---|
| WEP | RC4 + CRC32 | ❌❌ cassé |
| WPA (TKIP) | RC4 + Michael | ❌ |
| **WPA2-PSK (CCMP / AES-CCM)** | AES | ⚠️ cassable hors ligne avec une passphrase faible (poignée de main ou PMKID), KRACK [S34] |
| WPA2-Enterprise (802.1X / EAP-TLS) | AES + certificats | ✅ si le certificat serveur est **vérifié** par les clients |
| **WPA3-SAE** | AES-CCMP/GCMP + PAKE Dragonfly | ✅ résiste au cassage hors ligne ; Dragonblood [S35] a visé les implémentations et le mode de transition |

### Durcissement TLS (rappel)
- Protocoles : **TLS 1.3**, TLS 1.2 toléré ; désactiver SSL3, TLS 1.0/1.1.
- Suites : AEAD uniquement (AES-GCM, ChaCha20-Poly1305) ; ECDHE (PFS).
- HSTS (`Strict-Transport-Security`) quand HTTPS est stable ; CAA DNS pour limiter les CA autorisées :
```dns
exemple.test.  IN CAA 0 issue "letsencrypt.org"
exemple.test.  IN CAA 0 iodef "mailto:pki@exemple.test"
```
- Tester : `testssl.sh exemple.test`, SSL Labs, `nmap --script ssl-enum-ciphers -p 443 exemple.test`. CAA est défini par la RFC 8659 [S36].
- **Pinning** HTTP (HPKP) : abandonné ; ne pas utiliser. Pinning d'app mobile : seulement avec plan de rotation.

### SSH
```bash
ssh-keygen -t ed25519 -a 100 -C "admin@poste"       # clé + KDF renforcé
ssh-keygen -t ed25519-sk                            # clé matérielle FIDO2
ssh-keygen -lf ~/.ssh/id_ed25519.pub                # empreinte
ssh -Q kex ; ssh -Q cipher ; ssh -Q mac             # algorithmes supportés en local
ssh-audit cible                                     # audit serveur
```

## Risques et attaques
- **Repli** : un attaquant force une ancienne version ou une suite faible encore activée.
- **Échange non authentifié** : homme du milieu ([[Echange_de_cles_et_confidentialite_persistante]]).
- **Secret faible** : une phrase de passe courte (Wi-Fi, clé pré-partagée) se teste hors ligne.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Refuser les suites RC4 dans TLS | Essentiel | Norme | [S1] |
| Préférer TLS 1.3 | Essentiel | Avis | [S2] |
| Désactiver les versions et suites anciennes dès que le parc le permet | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `openssh-client`.

```bash
openssl ciphers -v -s -tls1_3                       # les suites TLS 1.3 disponibles
openssl ciphers -v 'ECDHE+AESGCM:ECDHE+CHACHA20'    # une sélection TLS 1.2 saine
openssl ciphers -v 'ALL:COMPLEMENTOFALL' | grep -cE 'NULL|RC4|DES'   # reste-t-il des suites faibles ?
ssh -Q kex | head; ssh -Q cipher
```

1. Pourquoi les suites TLS 1.3 ne mentionnent-elles plus l'échange de clés ?
2. Repérez dans la liste SSH un échange de clés hybride post-quantique.

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[Principes_fondamentaux_de_la_cryptographie]]
- [[TLS_configuration_et_versions]]
- [[Echange_de_cles_et_confidentialite_persistante]]
- [[Kerberos_et_NTLM]]
- [[Algorithmes_obsoletes_et_audit_cryptographique]]

## Sources
- [S1] *RFC 7465 - Prohibiting RC4 Cipher Suites*, IETF, version Standards Track, 2015-02 — https://www.rfc-editor.org/rfc/rfc7465.txt
- [S2] *RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3*, IETF, version Standards Track, 2018-08 — https://www.rfc-editor.org/rfc/rfc8446.txt
- [S3] *RFC 8996 - Deprecating TLS 1.0 and TLS 1.1*, IETF, version Best Current Practice, 2021-03 — https://www.rfc-editor.org/rfc/rfc8996.txt
- [S4] *RFC 7457 - Summarizing Known Attacks on TLS and DTLS*, IETF, version Informational, 2015-02 — https://www.rfc-editor.org/rfc/rfc7457.txt
- [S5] *The DROWN Attack*, drownattack.com, version page consultée, 2026-12-26 — https://drownattack.com/
- [S6] *OpenSSL 3.5 NEWS*, OpenSSL, version 3.5, 2025-04 — https://raw.githubusercontent.com/openssl/openssl/openssl-3.5/NEWS.md
- [S7] *Post-quantum cryptography*, Cloudflare, version page consultée, 2026-12-26 — https://developers.cloudflare.com/ssl/post-quantum-cryptography/
- [S8] *A new path for Kyber on the web*, Google, version page consultée, 2024-09 — https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html
- [S9] *Firefox 132.0 Release Notes*, Mozilla, version 132.0, 2024-10 — https://www.mozilla.org/en-US/firefox/132.0/releasenotes/
- [S10] *RFC 9849 - TLS Encrypted Client Hello*, IETF, version Standards Track, 2026-03 — https://www.rfc-editor.org/rfc/rfc9849.txt
- [S11] *OpenSSH Release Notes*, OpenBSD, version page consultée, 2026-12-26 — https://www.openssh.com/releasenotes.html
- [S12] *ssh-keygen(1)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/ssh-keygen.1
- [S13] *Terrapin Attack*, Ruhr-Universität Bochum, version page consultée, 2026-12-26 — https://terrapin-attack.com/
- [S14] *RFC 8247 - Algorithm Implementation Requirements for IKEv2*, IETF, version Standards Track, 2017-09 — https://www.rfc-editor.org/rfc/rfc8247.txt
- [S15] *RFC 9370 - Multiple Key Exchanges in IKEv2*, IETF, version Standards Track, 2023-05 — https://www.rfc-editor.org/rfc/rfc9370.txt
- [S16] *WireGuard: Next Generation Kernel Network Tunnel*, J. Donenfeld, version livre blanc, 2020-06-01 — https://www.wireguard.com/papers/wireguard.pdf
- [S17] *Protocol & Cryptography*, WireGuard, version page consultée, 2026-12-26 — https://www.wireguard.com/protocol/
- [S18] *Network security: Configure encryption types allowed for Kerberos*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/network-security-configure-encryption-types-allowed-for-kerberos
- [S19] *RFC 8429 - Deprecate Triple-DES and RC4 in Kerberos*, IETF, version Best Current Practice, 2018-10 — https://www.rfc-editor.org/rfc/rfc8429.txt
- [S20] *RFC 3962 - AES Encryption for Kerberos 5*, IETF, version Standards Track, 2005-02 — https://www.rfc-editor.org/rfc/rfc3962.txt
- [S21] *Kerberoasting (T1558.003)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1558/003/
- [S22] *Reset the krbtgt password*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password
- [S23] *Secure group managed service accounts*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/entra/architecture/service-accounts-group-managed
- [S24] *Deprecated features in the Windows client*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S25] *The PQXDH Key Agreement Protocol*, Signal, version page consultée, 2026-12-26 — https://signal.org/docs/specifications/pqxdh/
- [S26] *The Double Ratchet Algorithm*, Signal, version page consultée, 2026-12-26 — https://signal.org/docs/specifications/doubleratchet/
- [S27] *RFC 9420 - The Messaging Layer Security (MLS) Protocol*, IETF, version Standards Track, 2023-07 — https://www.rfc-editor.org/rfc/rfc9420.txt
- [S28] *RFC 9580 - OpenPGP*, IETF, version Standards Track, 2024-07 — https://www.rfc-editor.org/rfc/rfc9580.txt
- [S29] *EFAIL*, efail.de, version page consultée, 2026-12-26 — https://efail.de/
- [S30] *The age file encryption format*, C2SP, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/C2SP/C2SP/main/age.md
- [S31] *bkcrack*, J. Bigarnet (kimci86), version page consultée, 2026-12-26 — https://raw.githubusercontent.com/kimci86/bkcrack/master/readme.md
- [S32] *7z Format*, 7-Zip, version page consultée, 2026-12-26 — https://www.7-zip.org/7z.html
- [S33] *Plan cryptography and encryption settings for Office 2013*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/previous-versions/office/office-2013-resource-kit/cc179125(v=office.15)
- [S34] *KRACK Attacks: Breaking WPA2*, KU Leuven, version page consultée, 2026-12-26 — https://www.krackattacks.com/
- [S35] *Dragonblood: Analysing WPA3's Dragonfly Handshake*, Vanhoef et Ronen, version page consultée, 2026-12-26 — https://wpa3.mathyvanhoef.com/
- [S36] *RFC 8659 - DNS Certification Authority Authorization (CAA)*, IETF, version Standards Track, 2019-11 — https://www.rfc-editor.org/rfc/rfc8659.txt
