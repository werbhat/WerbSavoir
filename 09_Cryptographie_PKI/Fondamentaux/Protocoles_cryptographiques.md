---
id: SAV-09-032
titre: Protocoles cryptographiques - TLS, SSH, IPsec, Kerberos, Wi-Fi
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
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
  - titre: "WireGuard - Next Generation Kernel Network Tunnel"
    organisme: J. Donenfeld
    version: "livre blanc"
    date: 2020-06-01
    url: https://www.wireguard.com/papers/wireguard.pdf
  - titre: "Protocol & Cryptography"
    organisme: WireGuard
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireguard.com/protocol/
  - titre: "Network security - Configure encryption types allowed for Kerberos"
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
  - titre: "KRACK Attacks - Breaking WPA2"
    organisme: KU Leuven
    version: "page consultée"
    date: 2026-12-26
    url: https://www.krackattacks.com/
  - titre: "Dragonblood - Analysing WPA3's Dragonfly Handshake"
    organisme: Vanhoef et Ronen
    version: "page consultée"
    date: 2026-12-26
    url: https://wpa3.mathyvanhoef.com/
  - titre: "RFC 8659 - DNS Certification Authority Authorization (CAA)"
    organisme: IETF
    version: "Standards Track"
    date: 2019-11
    url: https://www.rfc-editor.org/rfc/rfc8659.txt
  - titre: "RFC 4252 - The Secure Shell (SSH) Authentication Protocol"
    organisme: IETF
    version: "Standards Track"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4252.txt
  - titre: "RFC 7296 - Internet Key Exchange Protocol Version 2 (IKEv2)"
    organisme: IETF
    version: "Standards Track"
    date: 2014-10
    url: https://www.rfc-editor.org/rfc/rfc7296.txt
  - titre: "RFC 4120 - The Kerberos Network Authentication Service (V5)"
    organisme: IETF
    version: "Standards Track"
    date: 2005-07
    url: https://www.rfc-editor.org/rfc/rfc4120.txt
  - titre: "RFC 8448 - Example Handshake Traces for TLS 1.3"
    organisme: IETF
    version: "Informational"
    date: 2019-01
    url: https://www.rfc-editor.org/rfc/rfc8448.txt
  - titre: "RFC 4301 - Security Architecture for the Internet Protocol"
    organisme: IETF
    version: "Standards Track"
    date: 2005-12
    url: https://www.rfc-editor.org/rfc/rfc4301.txt
  - titre: "RFC 3715 - IPsec-Network Address Translation (NAT) Compatibility Requirements"
    organisme: IETF
    version: "Informational"
    date: 2004-03
    url: https://www.rfc-editor.org/rfc/rfc3715.txt
  - titre: "RFC 2409 - The Internet Key Exchange (IKE)"
    organisme: IETF
    version: "remplacée par IKEv2"
    date: 1998-11
    url: https://www.rfc-editor.org/rfc/rfc2409.txt
  - titre: "RFC 6797 - HTTP Strict Transport Security (HSTS)"
    organisme: IETF
    version: "Standards Track"
    date: 2012-11
    url: https://www.rfc-editor.org/rfc/rfc6797.txt
  - titre: "Extended Protection for Authentication Overview"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/dotnet/framework/wcf/feature-details/extended-protection-for-authentication-overview
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Protocoles cryptographiques : TLS, SSH, IPsec, Kerberos, Wi-Fi

## L'essentiel en 3 lignes
- Un protocole **assemble** les briques : échange de clés, authentification, chiffrement, intégrité.
- Presque tous suivent le même schéma : négocier, établir un secret, s'authentifier, puis chiffrer les données.
- La plupart des failles viennent des **anciennes versions encore acceptées**, pas des algorithmes modernes.

## Fonctionnement
Pour la configuration pas à pas, voir [[TLS_configuration_et_versions]], [[SSH_securise]], [[VPN_IPsec]], [[Kerberos_et_NTLM]] et [[Wi_Fi_WPA2_WPA3_802_1X]].

### Les définitions à connaître

**Protocole cryptographique** : suite de messages, dans un ordre fixé, qui permet à deux programmes d'obtenir un canal protégé sur un réseau qu'ils ne contrôlent pas. Une brique solide mal enchaînée donne un protocole cassé.

| Terme | Définition | Ce qui se passe s'il manque |
|---|---|---|
| **Poignée de main** (*handshake*) | Phase de départ : choisir les algorithmes, créer les clés, vérifier l'identité | Pas de clés |
| **Protocole d'enregistrement** (*record*) | Phase suivante : découper, chiffrer et numéroter les données | Données en clair |
| **Suite cryptographique** | Combinaison nommée d'algorithmes | Les deux côtés ne se comprennent pas |
| **Transcription** (*transcript*) | Empreinte de **tous** les messages déjà échangés | Un attaquant modifie la négociation sans être vu |
| **Finished** | MAC de la transcription, calculé avec les nouvelles clés | Rien ne prouve que les deux ont vu la même chose |
| **Rejeu** (*replay*) | Renvoi d'un message valable déjà vu | Un ordre de virement est exécuté deux fois |
| **Repli** (*downgrade*) | Manœuvre pour faire choisir une version plus faible | Les anciennes failles reviennent |
| **Nonce, défi** | Valeur neuve, choisie par celui qui vérifie | Une ancienne réponse resservirait |

```mermaid
flowchart LR
    A["1. Négocier"] --> B["2. Créer<br/>un secret"]
    B --> C["3. Prouver<br/>l'identité"]
    C --> D["4. Dériver<br/>les clés"]
    D --> E["5. Chiffrer et<br/>numéroter"]
    E --> F["6. Renouveler<br/>les clés"]
```

**Pour lire n'importe quel protocole, posez ces six questions** : comment choisit-on les algorithmes ? D'où vient le secret ? Qui prouve son identité, et comment ? Les clés sont-elles séparées par sens et par usage ? Qu'est-ce qui empêche le rejeu ? Quand les clés changent-elles ?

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

**La poignée de main, message par message** [S2] :

| Message | Contenu | Rôle |
|---|---|---|
| `ClientHello` | Versions, suites, valeur aléatoire, clé éphémère publique | Le client **devine** le groupe préféré du serveur, d'où l'aller-retour économisé |
| `ServerHello` | Suite retenue, clé éphémère publique | Les deux côtés peuvent déjà calculer le secret |
| `EncryptedExtensions` | Paramètres restants | Déjà chiffré |
| `Certificate` | La chaîne du serveur | **Qui** prétend répondre |
| `CertificateVerify` | Signature de la transcription | **Preuve** qu'il détient la clé privée du certificat |
| `Finished` | MAC de la transcription | Preuve que personne n'a modifié la négociation |

**L'échelle des clés.** TLS 1.3 ne chiffre jamais avec le secret partagé lui-même. Il descend une échelle, avec HKDF ([[MAC_et_derivation_de_cles]]) :

```mermaid
flowchart LR
    P["Clé pré-partagée<br/>ou zéros"] --> E["Early<br/>Secret"]
    E --> H["Handshake<br/>Secret"]
    D["Secret<br/>ECDHE"] --> H
    H --> M["Master<br/>Secret"]
    H --> C1["Clés de la<br/>poignée de main"]
    M --> C2["Clés des<br/>données"]
```

Chaque clé dépend aussi de la **transcription** et porte une **étiquette** : `c hs traffic` pour le client, `s hs traffic` pour le serveur. Deux conséquences :
- la clé d'un sens ne sert jamais dans l'autre ;
- si un attaquant retire une suite de la liste, les deux côtés n'ont plus la même transcription, donc plus les mêmes clés : la connexion échoue.

**La protection contre le repli** : un serveur TLS 1.3 à qui l'on demande TLS 1.2 termine sa valeur aléatoire par `44 4F 57 4E 47 52 44 01`, soit `DOWNGRD` suivi de 1. Un client TLS 1.3 qui lit cette marque sait qu'on a trafiqué la demande, et coupe [S2].

**La reprise et le 0-RTT** : après une première connexion, le client peut envoyer des données **dès son premier message**. Le gain a un prix, écrit dans la norme : ces données n'ont pas de confidentialité persistante, et **rien ne garantit qu'elles ne seront pas rejouées** [S2]. À réserver aux requêtes sans effet, jamais à un paiement ou à une commande.

**Les compléments, définis** :
- **HSTS** : en-tête par lequel un site demande au navigateur de ne plus jamais l'appeler en HTTP. Il protège les visites **suivantes**, pas la toute première [S44].
- **mTLS** : le client présente lui aussi un certificat ([[Authentification_mutuelle_TLS]]).
- **SNI** : nom du site, envoyé en clair dans le `ClientHello` pour que le serveur choisisse son certificat. **ECH** le chiffre.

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

**Comment SSH enchaîne les étapes** :

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur
    C->>S: Version et listes d'algorithmes
    S->>C: Version et listes d'algorithmes
    C->>S: Clé éphémère publique
    S->>C: Clé éphémère publique, clé d'hôte, signature de H
    Note over C,S: Chiffrement actif
    C->>S: Clé publique de l'utilisateur + signature
    S->>C: Accès accordé
```

- **`H`, l'empreinte d'échange** : hachage de tout ce qui a été négocié. Sa première valeur devient l'**identifiant de session**.
- **Clé d'hôte** : clé à long terme du **serveur**. Sans certificat, rien n'atteste qu'elle est la bonne : c'est la question posée à la première connexion. On parle de **TOFU** (*trust on first use*, confiance à la première utilisation). Répondre « oui » sans comparer l'empreinte accepte un éventuel homme du milieu.
- **Clé de l'utilisateur** : le client signe un message qui contient l'identifiant de session [S37]. Un serveur malveillant ne peut donc pas réutiliser cette signature ailleurs, et la clé privée ne quitte pas le poste.
- **`-etm`** (*encrypt-then-MAC*) : le MAC porte sur le **chiffré**, l'ordre sûr ([[Modes_de_chiffrement_et_AEAD]]).

#### IPsec / IKEv2

- **IKEv2** (pas IKEv1, et jamais le *aggressive mode* avec PSK, cassable hors ligne).
- ESP avec **AES-GCM** ; groupe DH **20** (ECP-384) pour suivre l'avis de l'ANSSI, 19 (ECP-256) en repli ; ne pas employer les groupes 1, 2 et 5 (768 à 1536 bits) [S14].
- Authentification par certificats plutôt que par PSK.
- La **RFC 9370** [S15] ajoute des échanges supplémentaires pour le post-quantique hybride.

**Les mots d'IPsec, définis** [S41] :

| Terme | Définition |
|---|---|
| **IPsec** | Protection au niveau des **paquets IP** : les applications ne voient rien |
| **IKEv2** | Le protocole de **négociation** : il authentifie les deux passerelles et crée les clés |
| **ESP** | Le protocole de **transport** : il chiffre et authentifie chaque paquet |
| **AH** | Authentifie sans chiffrer, et ne supporte pas la traduction d'adresses, car son contrôle couvre les adresses IP [S42] ; rarement utile |
| **SA** (*Security Association*) | « Contrat » à **sens unique** : clés, algorithmes, durée. Il en faut deux pour dialoguer |
| **SPI** | Numéro inscrit dans chaque paquet, qui indique au récepteur quelle SA employer |
| **Mode tunnel** | Le paquet entier est emballé dans un nouveau : relie deux **réseaux** |
| **Mode transport** | Seul le contenu est protégé : relie deux **machines** |

**L'établissement tient en quatre messages** [S38] :

```mermaid
sequenceDiagram
    participant A as Passerelle A
    participant B as Passerelle B
    A->>B: IKE_SA_INIT : algorithmes, valeur DH, nonce
    B->>A: IKE_SA_INIT : choix, valeur DH, nonce
    Note over A,B: La suite est chiffrée
    A->>B: IKE_AUTH : identité, preuve, demande de tunnel
    B->>A: IKE_AUTH : identité, preuve, tunnel accepté
    Note over A,B: Paquets ESP
```

- **Pourquoi le mode agressif d'IKEv1 est dangereux avec une clé pré-partagée** : une empreinte qui dépend de cette clé (`HASH_R`) circule **avant** le chiffrement, dès la réponse du serveur [S43]. Celui qui la capture teste des mots de passe chez lui, sans limite d'essais.
- **PFS dans IPsec** : le renouvellement des SA de données peut se faire avec ou sans nouvel échange Diffie-Hellman. Sans lui, toutes les clés filles dépendent du premier secret. Il faut donc activer l'option « PFS » **des deux côtés**.

#### WireGuard

Conception « **sans négociation** » (crypto-agilité volontairement absente) : Curve25519, ChaCha20-Poly1305, BLAKE2s, HKDF, cadre Noise. Moins de 4 000 lignes à l'origine, hors primitives [S16]. Une clé pré-partagée facultative ajoute une couche symétrique, pour la résistance quantique [S17].

**Comprendre ce choix.** Dans TLS ou IPsec, chaque côté propose une liste : souple, mais c'est par là qu'arrivent les replis. WireGuard n'a **qu'une** combinaison. Rien à négocier, donc rien à affaiblir ; en contrepartie, remplacer un algorithme demande une nouvelle version **partout**.

- **Identité** : chaque pair est désigné par sa clé publique Curve25519, que l'on inscrit dans la configuration de l'autre. Ni certificat, ni nom d'utilisateur, ni expiration : la révocation se fait en **retirant** la clé du fichier.
- **Cryptokey routing** : chaque clé publique est associée à une liste d'adresses (`AllowedIPs`). À l'envoi, elle choisit le destinataire ; à la réception, elle refuse un paquet dont l'adresse source n'est pas dans la liste.
- **Renouvellement** : une nouvelle poignée de main a lieu toutes les quelques minutes, ce qui donne la confidentialité persistante [S17].
- **Clé pré-partagée facultative** : mélangée au calcul des clés. Même si les courbes elliptiques étaient cassées un jour, il faudrait encore la connaître.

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

**Le problème résolu** : prouver son identité à des dizaines de services sans envoyer son mot de passe, ni le retaper.

| Terme | Définition |
|---|---|
| **KDC** | Centre de distribution des clés : le contrôleur de domaine |
| **AS** | Sa première fonction : vérifier l'utilisateur au départ |
| **TGS** | Sa seconde fonction : délivrer un ticket par service |
| **TGT** | « Ticket pour obtenir des tickets », chiffré avec la clé de `krbtgt` |
| **Ticket de service** | Chiffré avec la clé du **compte du service** : l'utilisateur le transporte sans pouvoir le lire |
| **Authentifiant** | Petit message horodaté, chiffré avec la clé de session : prouve que le porteur du ticket en connaît la clé |
| **SPN** | Nom du service demandé, par exemple `MSSQLSvc/bdd.labo.test` |

```mermaid
sequenceDiagram
    participant U as Alice
    participant K as KDC
    participant S as Service
    U->>K: 1. AS-REQ : je suis Alice (heure chiffrée)
    K->>U: 2. AS-REP : TGT + clé de session
    U->>K: 3. TGS-REQ : TGT, je veux ce service
    K->>U: 4. TGS-REP : ticket + clé de session du service
    U->>S: 5. AP-REQ : ticket + authentifiant
    S->>U: 6. AP-REP : preuve du service (facultatif)
```

**Le point élégant** : le service ne contacte pas le KDC. Il déchiffre le ticket avec **sa** clé, y trouve le nom d'Alice et la clé de session, puis vérifie l'authentifiant.

**Les attaques se déduisent du schéma** :
- *Kerberoasting* : tout utilisateur du domaine peut demander le ticket de l'étape 4. S'il est chiffré avec une clé issue d'un mot de passe faible, il se casse hors ligne.
- *Golden Ticket* : qui possède la clé de `krbtgt` fabrique lui-même le TGT de l'étape 2, au nom de n'importe qui.
- *Silver Ticket* : même idée avec la clé d'**un** service, à l'étape 5. Le KDC ne voit rien passer.
- *AS-REP roasting* : si la pré-authentification est désactivée, l'étape 2 livre à un inconnu un message chiffré avec la clé de l'utilisateur.

> **Pourquoi l'heure compte** : l'authentifiant est refusé si l'écart d'horloge dépasse une tolérance, en général de l'ordre de **5 minutes** [S39]. C'est la défense contre le rejeu, et la cause de beaucoup de pannes de connexion.

#### NTLM

- NTLMv1 : basé sur DES → cassable ❌❌.
- NTLMv2 : HMAC-MD5 → défi-réponse cassable hors ligne si le mot de passe est faible, et surtout **relayable** (relais NTLM).
- Contre-mesures : **signature SMB/LDAP**, **EPA / channel binding**, réduire NTLM : toutes ses versions sont dépréciées, et NTLMv1 est retiré de Windows 11 24H2 et Windows Server 2025 [S24].

**Le mécanisme : défi et réponse.**

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur
    C->>S: 1. Je veux me connecter
    S->>C: 2. Défi (nombre aléatoire)
    C->>S: 3. Réponse = fonction(empreinte du mot de passe, défi)
```

Le mot de passe ne circule pas, mais trois défauts demeurent :
- **La réponse se teste hors ligne** : l'attaquant qui l'a capturée essaie des mots de passe jusqu'à obtenir la même.
- **L'empreinte suffit** (*Pass-the-Hash*) : le calcul part de l'empreinte, jamais du mot de passe. La voler revient à voler le mot de passe.
- **Le relais** : rien n'indique **à quel serveur** la réponse est destinée. Un attaquant transmet le défi d'un vrai serveur à la victime, puis sa réponse au serveur.

La **signature** bloque le relais, car l'attaquant ne possède pas la clé de session. L'**EPA** (*channel binding*) lie la réponse au canal TLS : présentée sur une autre connexion, elle est refusée [S45].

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

**Le Double Ratchet, expliqué.** Un *ratchet* est un cliquet : il ne tourne que dans un sens. Signal en combine deux [S26].

```mermaid
flowchart LR
    C0["Clé de<br/>chaîne 0"] -->|KDF| C1["Clé de<br/>chaîne 1"]
    C1 -->|KDF| C2["Clé de<br/>chaîne 2"]
    C0 --> M0["Clé du<br/>message 1"]
    C1 --> M1["Clé du<br/>message 2"]
    D["Nouvel échange<br/>Diffie-Hellman"] -->|réinitialise| C2
```

- **Cliquet symétrique** : chaque message a sa clé, effacée après usage. Comme une dérivation ne se remonte pas, voler le téléphone aujourd'hui n'ouvre pas les messages déjà effacés. C'est la **confidentialité persistante**.
- **Cliquet Diffie-Hellman** : à chaque réponse, une nouvelle clé éphémère entre dans le calcul. Un attaquant qui avait copié les clés les voit devenir inutiles après quelques échanges. C'est la **guérison après compromission** (*post-compromise security*, *break-in recovery*).

**PGP n'a ni l'une ni l'autre** : la même clé privée ouvre tous les anciens courriels. **MLS** apporte ces propriétés aux groupes : les membres forment un arbre, ce qui évite de refaire un échange avec chacun à chaque arrivée ou départ.

#### Wi-Fi

| Protocole | Chiffrement | Statut |
|---|---|---|
| WEP | RC4 + CRC32 | ❌❌ cassé |
| WPA (TKIP) | RC4 + Michael | ❌ |
| **WPA2-PSK (CCMP / AES-CCM)** | AES | ⚠️ cassable hors ligne avec une passphrase faible (poignée de main ou PMKID), KRACK [S34] |
| WPA2-Enterprise (802.1X / EAP-TLS) | AES + certificats | ✅ si le certificat serveur est **vérifié** par les clients |
| **WPA3-SAE** | AES-CCMP/GCMP + PAKE Dragonfly | ✅ résiste au cassage hors ligne ; Dragonblood [S35] a visé les implémentations et le mode de transition |

**Les clés du WPA2 et du WPA3** :

| Clé | Origine | Rôle |
|---|---|---|
| **PMK** (*Pairwise Master Key*) | WPA2-PSK : la phrase de passe et le nom du réseau, par PBKDF2. Entreprise : l'échange EAP. WPA3 : l'échange SAE | Clé maîtresse, jamais utilisée pour chiffrer |
| **PTK** (*Pairwise Transient Key*) | PMK + deux nonces + les deux adresses MAC | Clé de **cet** appareil pour **cette** connexion |
| **GTK** (*Group Temporal Key*) | Choisie par la borne | Diffusion, commune à tous les appareils |

```mermaid
sequenceDiagram
    participant A as Appareil
    participant B as Borne
    B->>A: 1. Nonce de la borne
    A->>B: 2. Nonce de l'appareil + MAC
    B->>A: 3. Clé de groupe (chiffrée) + MAC
    A->>B: 4. Confirmation
    Note over A,B: La PTK est installée
```

**Tout s'explique avec ce schéma** :
- **Cassage hors ligne en WPA2-PSK** : les nonces et les adresses circulent en clair. Pour chaque phrase essayée, on calcule la PMK, la PTK, puis le MAC du message 2 ; s'il est égal, la phrase est trouvée. Seule la longueur de la phrase protège.
- **KRACK** : rejouer le message 3 pousse l'appareil à **réinstaller** la même clé et à remettre son compteur à zéro. Le nonce est alors réutilisé [S34].
- **WPA3-SAE** : la PMK vient d'un échange où la phrase authentifie sans pouvoir être testée hors ligne. Chaque essai demande une nouvelle connexion à la borne.
- **Pas de confidentialité persistante en WPA2-PSK** : qui connaît la phrase et a capturé la poignée de main d'un voisin retrouve sa PTK.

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

> 🔒 Seul le fichier `.pub` se partage ; l'autre est la clé privée. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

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

### Exercice 2 : l'échelle de clés de TLS 1.3 et un Kerberos miniature

```bash
python3 - <<'P'
import hashlib, hmac
H = lambda b: hashlib.sha256(b).digest()
extract = lambda sel, ikm: hmac.new(sel, ikm, "sha256").digest()
def expand(prk, info, n):
    t, r, i = b"", b"", 1
    while len(r) < n: t = hmac.new(prk, t + info + bytes([i]), "sha256").digest(); r += t; i += 1
    return r[:n]
def etiquette(secret, nom, contexte, n):              # HKDF-Expand-Label de la RFC 8446
    e = b"tls13 " + nom
    return expand(secret, n.to_bytes(2, "big") + bytes([len(e)]) + e + bytes([len(contexte)]) + contexte, n)

# Début de l'échelle de clés de TLS 1.3, comparé à la RFC 8448 (section 3)
early = extract(bytes(32), bytes(32))
derive = etiquette(early, b"derived", H(b""), 32)
ecdhe = bytes.fromhex("8bd4054fb55b9d63fdfbacf9f04b9f0d35e6d63f537563efd46272900f89492d")
handshake = extract(derive, ecdhe)
print("early secret     :", early.hex()); print("derived          :", derive.hex()); print("handshake secret :", handshake.hex())
print("conforme RFC 8448 :", handshake.hex() == "1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbeac")

# La négociation entre dans le calcul des clés : une seule suite retirée, et tout diverge
vu_client  = H(b"ClientHello: TLS1.3, TLS1.2 | ServerHello")
vu_serveur = H(b"ClientHello: TLS1.2 | ServerHello")
print("client  :", etiquette(handshake, b"c hs traffic", vu_client, 32).hex()[:32])
print("serveur :", etiquette(handshake, b"c hs traffic", vu_serveur, 32).hex()[:32])

# Kerberos en miniature : le service lit le ticket sans parler au contrôleur de domaine
import json, secrets
def flot(cle, n, l): return b"".join(hmac.new(cle, n + bytes([i]), "sha256").digest() for i in range(l // 32 + 1))[:l]
def sceller(cle, d):
    m = json.dumps(d).encode(); n = secrets.token_bytes(16); c = bytes(a ^ b for a, b in zip(m, flot(cle, n, len(m))))
    return n + c + hmac.new(cle, n + c, "sha256").digest()
def ouvrir(cle, b):
    n, c, t = b[:16], b[16:-32], b[-32:]
    if not hmac.compare_digest(t, hmac.new(cle, n + c, "sha256").digest()): return "REFUSÉ"
    return json.loads(bytes(a ^ b for a, b in zip(c, flot(cle, n, len(c)))))
cle_service, cle_alice = secrets.token_bytes(32), secrets.token_bytes(32)
session = secrets.token_hex(16)
ticket = sceller(cle_service, {"client": "alice", "session": session, "fin": "18:00"})   # illisible pour Alice
pour_alice = ouvrir(cle_alice, sceller(cle_alice, {"session": session}))
preuve = sceller(bytes.fromhex(pour_alice["session"]), {"client": "alice", "heure": "10:15"})
lu = ouvrir(cle_service, ticket)
print("le service lit le ticket :", lu["client"], "| preuve d'Alice :", ouvrir(bytes.fromhex(lu["session"]), preuve))
print("Alice ouvre son ticket   :", ouvrir(cle_alice, ticket))
P
```

3. Une seule version est retirée de la négociation : que deviennent les clés ? Quel message de TLS échouera le premier ?
4. Pourquoi Alice ne peut-elle pas ouvrir son propre ticket ? Que pourrait-elle faire si elle le pouvait ?
5. Dans ce modèle, que peut fabriquer celui qui vole `cle_service` ? Quel est le nom de cette attaque ?

Script exécuté le 2026-12-30 avec Python 3 : les trois premiers secrets sont conformes à la trace de la RFC 8448 [S40]. Le chiffrement du Kerberos miniature est un jouet, pas le format réel.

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
- [S37] *RFC 4252 - The Secure Shell (SSH) Authentication Protocol*, IETF, version Standards Track, 2006-01 — https://www.rfc-editor.org/rfc/rfc4252.txt
- [S38] *RFC 7296 - Internet Key Exchange Protocol Version 2 (IKEv2)*, IETF, version Standards Track, 2014-10 — https://www.rfc-editor.org/rfc/rfc7296.txt
- [S39] *RFC 4120 - The Kerberos Network Authentication Service (V5)*, IETF, version Standards Track, 2005-07 — https://www.rfc-editor.org/rfc/rfc4120.txt
- [S40] *RFC 8448 - Example Handshake Traces for TLS 1.3*, IETF, version Informational, 2019-01 — https://www.rfc-editor.org/rfc/rfc8448.txt
- [S41] *RFC 4301 - Security Architecture for the Internet Protocol*, IETF, version Standards Track, 2005-12 — https://www.rfc-editor.org/rfc/rfc4301.txt
- [S42] *RFC 3715 - IPsec-Network Address Translation (NAT) Compatibility Requirements*, IETF, version Informational, 2004-03 — https://www.rfc-editor.org/rfc/rfc3715.txt
- [S43] *RFC 2409 - The Internet Key Exchange (IKE)*, IETF, version remplacée par IKEv2, 1998-11 — https://www.rfc-editor.org/rfc/rfc2409.txt
- [S44] *RFC 6797 - HTTP Strict Transport Security (HSTS)*, IETF, version Standards Track, 2012-11 — https://www.rfc-editor.org/rfc/rfc6797.txt
- [S45] *Extended Protection for Authentication Overview*, Microsoft, version page consultée, 2026-12-30 — https://learn.microsoft.com/en-us/dotnet/framework/wcf/feature-details/extended-protection-for-authentication-overview
