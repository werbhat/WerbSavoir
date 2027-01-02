---
id: SAV-09-042
titre: AD CS - racine OpenSSL hors ligne et AC d'émission d'entreprise
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-31
sources:
  - titre: "certutil - Windows commands"
    organisme: Microsoft
    version: "page"
    date: 2025-10-22
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
  - titre: "Install-AdcsCertificationAuthority"
    organisme: Microsoft
    version: "page"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/adcsdeployment/install-adcscertificationauthority?view=windowsserver2025-ps
  - titre: "Configure the CDP and AIA Extensions on CA1"
    organisme: Microsoft
    version: "page"
    date: 2026-04-21
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-the-cdp-and-aia-extensions-on-ca1
  - titre: "openssl-ca - documentation"
    organisme: OpenSSL
    version: "3.5"
    date: 2026-12-26
    url: https://docs.openssl.org/3.5/man1/openssl-ca/
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "Certification Authority role service"
    organisme: Microsoft
    version: "page"
    date: 2023-06-20
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certification-authority-role
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AD CS avec une racine OpenSSL hors ligne

## L'essentiel en 3 lignes
- La racine de confiance vit sur une **petite machine Linux hors ligne** (OpenSSL) ; seule l'**AC d'émission** tourne sous Windows, jointe au domaine (AD CS d'entreprise).
- La racine signe **une seule demande** : celle de l'AC d'émission. Entre les deux machines ne circulent que des **fichiers publics** (demande `.req`, certificat `.cer`, CRL) — **jamais de clé privée, jamais de PFX**.
- Même sécurité qu'une racine Windows éteinte, sans la deuxième licence Windows Server ni le serveur à rallumer : une racine OpenSSL tient sur une VM sans carte réseau, éteinte après chaque cérémonie.

> Variante de [[Architecture_et_installation_AD_CS]] (racine **et** émission sous Windows) et de [[Monter_une_PKI_avec_OpenSSL]] (tout OpenSSL). À lire après elles.

## Fonctionnement

### Pourquoi ce montage

Une racine ne travaille presque jamais : elle signe l'AC d'émission une fois, puis régénère sa CRL une fois par an. Lui dédier un Windows Server complet (licence, mises à jour, surface d'attaque) est disproportionné. OpenSSL sur une VM Linux minimale suffit : **on l'allume pour la cérémonie, on l'éteint, on débranche le support de la clé.**

| | Racine | AC d'émission |
|---|---|---|
| Logiciel | **OpenSSL** (Linux) | **AD CS** (Windows Server) |
| Rôle | Signe l'AC d'émission + sa propre CRL | Délivre aux postes, serveurs, utilisateurs, DC |
| Réseau | **Aucun** (VM sans carte réseau, éteinte) | Membre du domaine |
| Type AD CS | — | **Entreprise secondaire** (*Enterprise Subordinate*) [S2] |
| Classement | Support chiffré au coffre | **Tier 0**, comme un contrôleur de domaine [S6] |

> ⚠️ **« Hors ligne » veut dire hors ligne.** Une machine d'administration utilisée tous les jours et connectée au réseau n'est pas une racine hors ligne. Prenez une VM dédiée **sans carte réseau virtuelle**, éteinte après usage, ou gardez la clé sur un support chiffré débranché rangé à part.

```mermaid
flowchart LR
    R["Racine OpenSSL<br/>VM Linux SANS réseau, éteinte<br/>racine.key au coffre"] -->|"signe une fois (.req → .cer)"| S["AC d'émission AD CS<br/>Enterprise Subordinate CA<br/>membre du domaine"]
    S -->|modèles + inscription auto| C["Serveurs · Postes · Utilisateurs · DC"]
    R -.->|"CAROOT.cer + racine.crl"| W["Publication HTTP<br/>pki.exemple.lan"]
    S -.->|"CRL + certificat"| W
    R -.->|"CAROOT.cer + racine.crl"| AD["AD - RootCA<br/>+ conteneur CDP"]
```

### Les décisions à prendre avant

- **Nom de la racine** et **nom de l'AC d'émission** : explicites, **sans espace ni accent** (ils apparaissent dans toutes les URL et tous les certificats). Ex. `Lab-Root-CA-G1`, `Lab-Issuing-CA-G1`.
- **Nom du serveur AD CS** : définitif **avant** l'installation. AD CS installé, le serveur ne peut **plus** être renommé ni changer de domaine sans invalider les certificats émis [S6].
- **Adresse de publication HTTP** (`pki.exemple.lan`) : fixée avant d'émettre, car elle est inscrite dans chaque certificat.
- **Tailles de clés** : RSA ≥ 3072 bits ou courbe ≥ 384 bits selon l'ANSSI [S7]. Les exemples ci-dessous prennent RSA 4096 (racine) pour une durée de vie longue.

### Les six étapes

| # | Machine | Action |
|---|---|---|
| 1 | Racine (Linux) | Préparer `racine.cnf` et le dossier de l'autorité |
| 2 | Racine (Linux) | Créer la clé et le certificat racine, publier la première CRL |
| 3 | VM-AD (Windows) | Faire **connaître** la racine au domaine (AD + magasin local) |
| 4 | VM-AD (Windows) | Installer l'AC d'émission → elle produit une **demande** `.req` |
| 5 | Racine (Linux) | **Signer** la demande avec OpenSSL |
| 6 | VM-AD (Windows) | Installer le certificat signé, démarrer le service |

---

### Étape 1 — Racine : préparer `racine.cnf`

Dans un dossier vide de la VM hors ligne.

```ini
[ca]
default_ca = racine
[racine]
database         = index.txt
serial           = serial
crlnumber        = crlnumber
new_certs_dir    = emis
certificate      = CAROOT.cer
private_key      = racine.key
default_md       = sha256
default_days     = 1825
default_crl_days = 365
policy           = regle
x509_extensions  = v3_inter
[regle]
domainComponent  = optional
commonName       = supplied
[req]
prompt             = no
distinguished_name = nom
x509_extensions    = v3_racine
[nom]
CN = Lab-Root-CA-G1
[v3_racine]
basicConstraints     = critical, CA:TRUE
keyUsage             = critical, keyCertSign, cRLSign
subjectKeyIdentifier = hash
[v3_inter]
basicConstraints       = critical, CA:TRUE, pathlen:0
keyUsage               = critical, keyCertSign, cRLSign
subjectKeyIdentifier   = hash
authorityKeyIdentifier = keyid:always
crlDistributionPoints  = URI:http://pki.exemple.lan/Lab-Root-CA-G1.crl
authorityInfoAccess    = caIssuers;URI:http://pki.exemple.lan/Lab-Root-CA-G1.crt
```

> 🔑 **Les deux lignes à ne pas oublier dans `v3_inter`** (ajoutées par rapport au strict minimum) : `crlDistributionPoints` et `authorityInfoAccess`. Elles inscrivent dans le certificat de l'AC d'émission **où trouver la CRL et le certificat de la racine**. Sans elles, la vérification de révocation de la chaîne échoue dès qu'un client n'est **pas** membre du domaine (Linux, équipements, OT) : il ne sait pas où chercher la CRL de la racine [S5]. Windows fait de même sur sa racine via l'onglet *Extensions* (« Include in the CDP / AIA of issued certificates ») [S3].
> - `pathlen:0` : l'AC d'émission ne pourra pas créer d'autres autorités.
> - `authorityKeyIdentifier = keyid:always` : le certificat de l'AC d'émission référence la racine par l'**empreinte de sa clé** (son SKI), pas par un numéro de série — ce qui permet de renouveler la racine avec la même clé sans tout casser ([[Renouveler_une_autorite_de_certification]]).

### Étape 2 — Racine : créer la racine

```sh
umask 077
mkdir emis; touch index.txt; echo 1000 > serial; echo 1000 > crlnumber

# Clé privée de la racine, chiffrée au repos (AES-256) : la phrase secrète est demandée
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -aes256 -out racine.key

# Certificat racine auto-signé, 10 ans (reprend [v3_racine] via [req])
openssl req -x509 -new -key racine.key -sha256 -days 3650 -config racine.cnf -out CAROOT.cer

# Première CRL (vide), valable 1 an (default_crl_days)
openssl ca -config racine.cnf -gencrl -out racine.crl

# Contrôles
openssl x509 -in CAROOT.cer -noout -subject -ext basicConstraints,keyUsage,subjectKeyIdentifier
```

Choisissez une **phrase secrète longue**. `racine.key` **ne quitte jamais cette machine**, sauf pour ses sauvegardes chiffrées (≥ 2 copies, phrase conservée à part). C'est cette clé qui, volée, permettrait de fabriquer une fausse AC d'émission.

### Étape 3 — VM-AD : faire connaître la racine

> **Prérequis entreprise** : forêt **Active Directory Domain Services** réelle (Windows Server), compte **Enterprise Admins**, contrôleur de domaine joignable, DNS fonctionnel. L'AC d'émission est une **AC d'entreprise** : elle publie dans AD et y lit ses modèles. Un annuaire incomplet (par exemple un **Samba AD** sans le schéma PKI) ne convient pas à ce montage [S6].

Copiez `CAROOT.cer` et `racine.crl` sur la VM Windows (clé USB, fichiers publics). Avec un compte **Enterprise Admins** :

```powershell
# Publier la racine dans Active Directory — portée : toute la forêt (voie d'entreprise)
certutil -dspublish -f CAROOT.cer RootCA     # CERTIFICAT racine -> magasin racine de confiance de toute la forêt
certutil -dspublish -f racine.crl            # CRL de la racine -> conteneur CDP d'Active Directory

# Faire confiance à la racine sur la VM-AD elle-même, avant d'installer son certificat (étape 6)
certutil -addstore -f Root CAROOT.cer        # racine -> « Autorités de certification racines de confiance » (machine locale)

# Vérifier la propagation sur un membre du domaine
gpupdate /force
certutil -pulse                              # déclenche la récupération des racines / l'inscription automatique
```

- La voie d'entreprise, c'est **`-dspublish`** : le certificat (`RootCA`) et la CRL de la racine sont écrits dans **Active Directory**, donc distribués à **toute la forêt** [S1]. Sans cela, les membres ne reçoivent pas la racine et ne peuvent pas vérifier la révocation de l'AC d'émission.
- **Publiez aussi** la racine et sa CRL sur le **CDP/AIA HTTP** (`http://pki.exemple.lan/`) : c'est la source lue par les clients **hors domaine** (Linux, OT) et par les contrôles de révocation [S3].
- `-addstore -f Root` (local) sert **uniquement** à ce que **la VM-AD elle-même** fasse confiance à la racine avant l'étape 6 ; ce n'est pas un moyen de distribution.

> ❌ **C'est une exigence, pas une option.** Si `-dspublish` est refusé (« Access denied » → le compte n'a pas les droits sur `CN=Public Key Services,CN=Services,CN=Configuration`) ou impossible (« The directory service is unavailable » → pas de DC joignable, ou annuaire non-Windows incomplet), **corrigez l'environnement** ; ne contournez pas en production. En entreprise, la racine se distribue par **Active Directory** et par le **CDP HTTP**, jamais par un dépôt manuel machine par machine.

Pour vérifier dans le magasin AD la présence du certificat :

```powershell
Get-ADObject -Filter * -SearchBase "CN=Certification Authorities,CN=Public Key Services,CN=Services,CN=Configuration,DC=exemple,DC=lan" | Select-Object Name, ObjectClass
```

Pour vérifier la liste de revocation et également vérifier s'il n'y a pas d'anciennes listes:

```powershell
Get-ChildItem Cert:\LocalMachine\Root | Where-Object Subject -match "Lab-Root" | Format-List Subject, Thumbprint, NotAfter
```

### Étape 4 — VM-AD : installer l'AC d'émission

> **Prérequis — installer uniquement l'AC secondaire, sous une racine autonome.** Ici la racine n'est **pas** une AC de domaine : c'est une **machine OpenSSL hors ligne** (titre de la fiche), qui ne se publie pas toute seule dans l'annuaire. C'est la différence avec une racine Windows d'entreprise. Avant de lancer l'installation, vérifiez que :
> - l'AC secondaire est un **Windows Server joint au domaine**, à **nom définitif**, DNS fonctionnel, et la session est ouverte en **Enterprise Admins** (sans quoi le type « entreprise » est grisé) [S6] ;
> - le **certificat racine** `CAROOT.cer` a été **publié manuellement** dans AD (`-dspublish … RootCA`) **et** déposé dans le magasin **Racines de confiance** de la VM (étape 3) — la racine autonome n'y figure pas d'elle-même ;
> - la **CRL de la racine** est publiée (AD + **CDP HTTP**) et réellement **joignable** : sans elle, l'installation du certificat de l'AC secondaire (étape 6) échoue sur l'erreur de révocation `0x80092013` ;
> - la racine porte déjà ses **CDP/AIA** (posés dans `v3_inter`, étape 1) : ils seront hérités par le certificat de l'AC secondaire ;
> - la **demande** de l'AC secondaire sera signée **hors ligne** par OpenSSL (étape 5), et **non** par `certreq -submit` vers une racine Windows en ligne — il n'y a pas de racine Windows dans ce montage ;
> - l'**horloge** de la racine autonome est juste (machine isolée/éteinte), pour que les dates du certificat signé soient cohérentes.

Rôle AD CS **sans** service web d'inscription (cible de l'attaque ESC8 / PetitPotam — voir [[Durcissement_AD_CS]]) :

```powershell
Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools

Install-AdcsCertificationAuthority `
  -CAType EnterpriseSubordinateCA `
  -CACommonName "Lab-Issuing-CA-G1" `
  -KeyLength 4096 -HashAlgorithmName SHA256 `
  -CryptoProviderName "RSA#Microsoft Software Key Storage Provider" `
  -OutputCertRequestFile C:\inter.req `
  -OverwriteExistingDatabase -Force
```

`-OutputCertRequestFile` produit une **demande PKCS#10** (`C:\inter.req`) [S2]. **Un avertissement « installation incomplète » est normal** : il manque la signature de la racine ; le service `certsvc` ne démarrera qu'après l'étape 6.

### Étape 5 — Racine : signer la demande

Copiez `inter.req` dans le dossier de la racine (fichier public), puis :

```sh
# La racine OpenSSL signe la demande produite par AD CS (applique [v3_inter])
openssl ca -config racine.cnf -in inter.req -out inter.cer -notext

# Contrôles
openssl verify -CAfile CAROOT.cer inter.cer
openssl x509 -in inter.cer -noout -subject -issuer \
  -ext basicConstraints,authorityKeyIdentifier,crlDistributionPoints,authorityInfoAccess
```

**Vérifiez le nom affiché (`subject=`) avant de répondre `y`.** La demande AD CS est un PKCS#10 standard : OpenSSL la signe comme n'importe quelle CSR. Comme `copy_extensions` **n'est pas** activé dans `racine.cnf`, c'est bien la section `v3_inter` qui impose `CA:TRUE, pathlen:0`, le `keyUsage` et le CDP/AIA — pas ce que la demande réclame [S4].

### Étape 6 — VM-AD : activer

Rapportez `inter.cer` sur la VM-AD :

```powershell
certutil -installcert C:\inter.cer     # installe le certificat signé de l'AC d'émission
Start-Service certsvc
certutil -ping                         # vérifie que l'interface de demande répond
```

> ❗ **Erreur « La fonction de révocation n'a pas pu vérifier la révocation… » (`0x80092013`)** : la CRL de la racine est injoignable. Vérifiez que l'étape 3 (`-dspublish racine.crl`) a été faite **et** que `http://pki.exemple.lan/Lab-Root-CA-G1.crl` répond. Dépannage local immédiat, le temps que la publication et la réplication aboutissent : `certutil -addstore -f CA racine.crl` dépose la CRL dans le magasin « Autorités de certification intermédiaires » de la machine. Ce n'est qu'un palliatif local — la distribution reste AD + CDP HTTP. Ne passez pas outre ([[Revocation_CRL_et_OCSP]]).

Ensuite, **éteignez la racine**. Rallumez-la **chaque année** pour régénérer `racine.crl` (puis republier avec `certutil -dspublish`), et **avant les 5 ans** (`default_days = 1825`) pour renouveler l'AC d'émission.

### Ce qui circule entre les deux machines

```mermaid
sequenceDiagram
    participant W as VM-AD (Windows)
    participant R as Racine (Linux, hors ligne)
    W->>R: inter.req (demande PKCS#10, publique)
    R->>W: inter.cer (certificat signé, public)
    R->>W: CAROOT.cer + racine.crl (publics)
    Note over W,R: Aucune clé privée, aucun PFX ne traverse
```

La clé privée de l'AC d'émission **naît sur la VM-AD** (KSP Windows) et n'en sort jamais ; la clé de la racine reste sur la VM Linux. **Si quelqu'un vous demande un PFX pour « transporter » une AC, la procédure est mauvaise** ([[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? » ; [[Protection_et_rotation_des_cles]]).

*Tailles : les exemples suivent le seuil de l'ANSSI (RSA 3072, courbes de 384 bits) ; voir [[Tailles_de_cles_et_algorithmes]].*

### Etape 7 - Mettre la clé racine dans le coffre
Tu as travaillé dans un dossier /echange, donc cette fois tout est bien enregistré. Mais racine.key s'y trouve aussi, et ce dossier est partagé avec web et client. Si le site est piraté, ta clé racine (chiffrée) part avec.

Dans la fenêtre ca-racine :

```powershell
mkdir -p /coffre/Lab-Root-CA-G1
cd /echange
cp CAROOT.cer /coffre/Lab-Root-CA-G1/racine.cer
cp racine.crl /coffre/Lab-Root-CA-G1/
mv racine.key racine.cnf emis index.txt* serial* crlnumber* /coffre/Lab-Root-CA-G1/
ls /coffre/Lab-Root-CA-G1 /echange
```

echange ne doit plus contenir que CAROOT.cer, inter.cer, inter.req, racine.crl et web.csr.

Mets ensuite CA_NOM=Lab-Root-CA-G1 dans .env. À la prochaine ouverture, ca etat reconnaîtra ta racine.

## Risques et attaques
- **Racine « hors ligne » en réalité connectée** (VM avec carte réseau, ou clé sur une machine d'admin quotidienne) : la compromission de cette machine compromet toute la hiérarchie. Vraie isolation ou rien (avis).
- **CDP/AIA oubliés sur l'AC d'émission** : la chaîne ne se vérifie plus hors du domaine ; les clients Linux/OT refusent le certificat ou ignorent la révocation [S5].
- **CRL de la racine non republiée** : au bout d'un an, `racine.crl` périme et la validation de l'AC d'émission échoue partout, même si rien n'a été révoqué.
- **Service web d'inscription installé « au cas où »** sur l'AC d'émission : cible du relais NTLM (ESC8) → [[Durcissement_AD_CS]].
- **Demande signée sans relire le sujet** : on signe une AC au mauvais nom.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Racine réellement déconnectée (VM sans réseau, éteinte) + AC d'émission secondaire | Renforcé | Recommandation | [S6] |
| CDP et AIA inscrits dans le certificat de l'AC d'émission (vers la CRL et le certificat de la racine) | Renforcé | Recommandation | [S3] |
| CRL de la racine publiée dans AD et en HTTP, régénérée chaque année | Essentiel | Recommandation | [S1] |
| Clé de la racine chiffrée au repos, ≥ 2 sauvegardes hors ligne, phrase à part | Essentiel | Recommandation | [S7] |
| Module matériel (HSM/token) pour la clé des autorités | Élevé | Recommandation | [S6] |
| RSA ≥ 3072 bits ou courbe ≥ 384 bits, SHA-256 au minimum | Essentiel | Recommandation | [S7] |
| AC d'émission traitée comme un actif Tier 0 (comme un DC) | Essentiel | Avis | — |
| Pas de service web d'inscription sur l'AC d'émission (ESC8) | Renforcé | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou VM de test, sans clé ni donnée réelle. Paquet : `openssl`. Aucun réseau requis après l'installation d'OpenSSL.

Objectif : **reproduire tout le volet racine sans Windows.** On fabrique une fausse demande PKCS#10 identique à celle d'AD CS, la racine OpenSSL la signe, et on vérifie que la chaîne complète (feuille → émission → racine) est valide.

```sh
cd "$(mktemp -d)"
# --- racine.cnf (version de la fiche, avec CDP/AIA dans v3_inter) : voir étape 1 ---
# (copiez ici le bloc racine.cnf ci-dessus)

# 1. Racine (clés jetables : sans passphrase pour l'exercice)
umask 077; mkdir emis; : > index.txt; echo 1000 > serial; echo 1000 > crlnumber
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -out racine.key
openssl req -x509 -new -key racine.key -sha256 -days 3650 -config racine.cnf -out CAROOT.cer
openssl ca -config racine.cnf -gencrl -out racine.crl 2>/dev/null

# 2. SIMULER la sortie d'AD CS : une demande PKCS#10 RSA 4096
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -out adcs.key
openssl req -new -key adcs.key -sha256 -out inter.req -subj "/CN=Lab-Issuing-CA-G1"
openssl req -in inter.req -noout -verify -subject          # "self-signature verify OK"

# 3. La racine OpenSSL signe la demande AD CS
openssl ca -batch -config racine.cnf -in inter.req -out inter.cer -notext 2>/dev/null
openssl verify -CAfile CAROOT.cer inter.cer                # inter.cer: OK
openssl x509 -in inter.cer -noout -ext basicConstraints,authorityKeyIdentifier,crlDistributionPoints

# 4. L'AC d'émission (adcs.key + inter.cer) émet un certificat serveur, puis on vérifie la chaîne
#    (reprenez emission.cnf de [[Monter_une_PKI_avec_OpenSSL]] ; section server_cert)
```

1. Dans `inter.cer`, retrouvez `CA:TRUE, pathlen:0`, l'`Authority Key Identifier` (= SKI de la racine) et le `CRL Distribution Point`. Pourquoi ce dernier est-il indispensable à un client **hors** domaine ?
2. Retirez les deux lignes `crlDistributionPoints` / `authorityInfoAccess` de `v3_inter`, resignez : qu'a perdu `inter.cer` ? Un poste Linux saurait-il encore où trouver la CRL de la racine ?
3. Vérifiez la chaîne **sans** fournir `inter.cer` (`openssl verify -CAfile CAROOT.cer web.cer`) : pourquoi échoue-t-elle ? Que doit envoyer le serveur web en plus de sa feuille ?

*Volet racine exécuté le 2026-12-31 dans un conteneur Debian (OpenSSL 3.5.10) : signature de la demande AD CS simulée, CDP/AIA présents dans `inter.cer`, chaîne feuille → émission → racine valide (`-purpose sslserver`).*

**À VÉRIFIER** : les commandes Windows (étapes 3, 4, 6 : `Install-AdcsCertificationAuthority`, `certutil -dspublish/-addstore/-installcert/-ping`) n'ont **pas** été exécutées lors de la rédaction (aucun Windows Server de test). Elles proviennent de la documentation Microsoft citée [S1][S2] et de notes de travail ; essayez-les d'abord en laboratoire sur une VM jetable.

## Fiches liées
- [[Architecture_et_installation_AD_CS]]
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Durcissement_AD_CS]]
- [[Exploitation_et_sauvegarde_AD_CS]]
- [[Renouveler_une_autorite_de_certification]]
- [[Revocation_CRL_et_OCSP]]
- [[Formats_de_certificats_et_conversions]]
- [[Protection_et_rotation_des_cles]]
- [[Tailles_de_cles_et_algorithmes]]

## Sources
- [S1] *certutil - Windows commands*, Microsoft, version page, 2025-10-22 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
- [S2] *Install-AdcsCertificationAuthority*, Microsoft, version page, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/adcsdeployment/install-adcscertificationauthority?view=windowsserver2025-ps
- [S3] *Configure the CDP and AIA Extensions on CA1*, Microsoft, version page, 2026-04-21 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-the-cdp-and-aia-extensions-on-ca1
- [S4] *openssl-ca - documentation*, OpenSSL, version 3.5, 2026-12-26 — https://docs.openssl.org/3.5/man1/openssl-ca/
- [S5] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S6] *Certification Authority role service*, Microsoft, version page, 2023-06-20 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certification-authority-role
- [S7] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
