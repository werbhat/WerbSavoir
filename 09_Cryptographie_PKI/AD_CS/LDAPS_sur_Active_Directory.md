---
id: SAV-09-027
titre: LDAPS sur Active Directory
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Essentiel
public: technicien
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Enable LDAP over SSL with a third-party certification authority"
    organisme: Microsoft
    version: "page"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-over-ssl-3rd-certification-authority
  - titre: "How to enable LDAP signing in Windows Server"
    organisme: Microsoft
    version: "page"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-signing-in-windows-server
  - titre: "LDAP signing overview for Active Directory Domain Services"
    organisme: Microsoft
    version: "page"
    date: 2026-10-02
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/ldap-signing
  - titre: "LDAP channel binding overview for Active Directory Domain Services"
    organisme: Microsoft
    version: "page"
    date: 2026-10-02
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/ldap-channel-binding
  - titre: "Windows Hello for Business on-premises certificate trust deployment guide"
    organisme: Microsoft
    version: "page"
    date: 2025-02-25
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/on-premises-cert-trust
  - titre: "Service overview and network port requirements for Windows"
    organisme: Microsoft
    version: "page"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements
  - titre: "ldapsearch(1)"
    organisme: OpenLDAP (page de manuel Debian)
    version: "bookworm"
    date: 2022-07-14
    url: https://manpages.debian.org/bookworm/ldap-utils/ldapsearch.1.en.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# LDAPS sur Active Directory

## L'essentiel en 3 lignes
- Une connexion LDAP simple envoie le mot de passe **en clair** ; LDAPS la protège avec TLS.
- Le contrôleur de domaine active LDAPS dès qu'il possède un **certificat valide** à son nom.
- LDAPS sert surtout aux applications tierces ; pour les machines Windows, exigez aussi la **signature LDAP**.

## Fonctionnement
| Mécanisme | Port | Remarque |
|---|---|---|
| LDAP simple | 389 | Mot de passe en clair : à refuser |
| StartTLS | 389 | Passage en TLS dans la connexion |
| **LDAPS** | **636**, et 3269 pour le catalogue global [S1] | TLS dès le premier octet |
| Signature LDAP | 389 | Protège l'intégrité ; réglable par GPO [S2] |

**Conditions du certificat** [S1] : dans le magasin *Personnel* de l'ordinateur, avec sa clé privée, l'usage *Authentification du serveur* et le **nom complet du contrôleur**. Le magasin du service NTDS est prioritaire s'il est utilisé.

**Deux façons de faire** (avis)
- **Un certificat par contrôleur**, délivré et renouvelé automatiquement : à préférer.
- **Un nom commun** pour tous les contrôleurs : pratique pour les applications, mais il faut une clé exportable et un renouvellement manuel.

**Faut-il redémarrer ?** La page de Microsoft donne deux réponses [S1] : une section ancienne demande un redémarrage après remplacement ; une autre précise que, dans les versions récentes, l'annuaire détecte un nouveau certificat dans le magasin NTDS, et que l'opération `renewServerCertificate` force la prise en compte **sans redémarrer**.

### Les définitions à connaître

- **LDAP** : protocole pour interroger un annuaire ([[LDAP_fonctionnement]]).
- **Connexion** (*bind*) : opération par laquelle le client s'authentifie auprès de l'annuaire.
- **Connexion simple** (*simple bind*) : le client envoie son nom et son mot de passe **tels quels**.
- **SASL** : autre façon de se connecter, qui emploie Kerberos ou NTLM. Le mot de passe n'est **pas** transmis.
- **LDAPS** : LDAP entièrement dans un tunnel TLS, dès le premier octet.
- **StartTLS** : la connexion commence en clair, puis le client demande à passer en TLS.
- **Catalogue global** : résumé de tous les domaines de la forêt, sur les ports 3268 et 3269 [S6].

```mermaid
flowchart LR
    A["Application<br/>connexion simple"] -->|"port 389 :<br/>mot de passe lisible"| X["Réseau"]
    A -->|"port 636 :<br/>TLS"| D["Contrôleur<br/>de domaine"]
    W["Poste Windows<br/>Kerberos"] -->|"port 389 :<br/>signé"| D
```

**Pourquoi signature et TLS ne se remplacent pas** : la signature LDAP s'applique aux connexions SASL, comme Kerberos ou NTLM. Elle ne protège **pas** une connexion simple : seul TLS le fait [S3]. Et signer n'est pas chiffrer : un message signé sans chiffrement reste **lisible** sur le port 389 [S3]. D'où la règle : machines Windows, signature ; applications à connexion simple, TLS.

**Le piège de StartTLS** : si l'application accepte de continuer quand TLS échoue, un attaquant n'a qu'à faire échouer la demande. Il faut l'option qui **exige** TLS (`-ZZ` avec `ldapsearch`, et non `-Z` [S7]).

### LDAPS, signature LDAP : que choisir ?

| Mécanisme | Port | Principe | Pour qui ? |
|---|---|---|---|
| LDAP simple | 389 | Tout en clair ; un *simple bind* envoie le mot de passe **en clair** | ❌ à proscrire |
| **Signature LDAP** (*LDAP signing*) | 389 | Intégrité (et chiffrement SASL) des échanges Kerberos/NTLM **hors TLS** [S3] | ✅ **Machines Windows du domaine** — recommandé par Microsoft |
| **LDAPS** (LDAP sur TLS) | **636** (3269 pour le catalogue global) | Tunnel TLS ; le DC présente un **certificat** | ✅ **Applications et équipements tiers** : GLPI, pare-feu, Linux, NAS, OT, appliances qui font des *simple bind* |
| StartTLS | 389 | Passage en TLS sur la connexion LDAP | ✅ si l'application le supporte |

> ✅ Bonne pratique : **les deux** — exiger la signature LDAP et la liaison de canal sur les DC (GPO *Contrôleur de domaine : conditions requises pour la signature de serveur LDAP* = **Exiger la signature** ; registre `LdapEnforceChannelBinding = 2`) **et** fournir LDAPS aux applications qui ne parlent pas Kerberos.

**Comment un DC active LDAPS** : automatiquement, dès qu'il trouve dans le magasin **Ordinateur local → Personnel** (ou le magasin du service *NTDS*) un certificat valide avec :
- l'EKU **Authentification du serveur** (`1.3.6.1.5.5.7.3.1`) ;
- le **FQDN du DC** dans le SAN (ou le CN) ;
- une **clé privée** utilisable par le système ;
- une chaîne qui remonte à une racine de confiance **sur le DC**.

**La liaison de canal** complète LDAPS et StartTLS : elle rattache l'authentification Kerberos ou NTLM à la session TLS, contre le relais [S4]. Ni elle ni la signature ne protègent une connexion simple : seul TLS le fait.

**Réglages par défaut**

| | Nouveau domaine Windows Server 2025 | Windows Server 2022 et avant |
|---|---|---|
| Signature LDAP | **Exigée** [S3] | Non exigée |
| Liaison de canal | *Si pris en charge* (1) [S4] | *Jamais* (0) [S4] |

Valeurs de `LdapEnforceChannelBinding` : 0 jamais, 1 si pris en charge, 2 toujours. Une mise à niveau vers 2025 garde les stratégies déjà définies [S3].

### Choisir sa méthode de certificat

| Méthode | Principe | Avantages | Inconvénients |
|---|---|---|---|
| **A. Automatique (AC d'entreprise)** | Chaque DC reçoit un certificat *Authentification Kerberos* / *Contrôleur de domaine* par inscription automatique | Zéro manipulation, **renouvellement automatique** | Les clients doivent viser le **nom du DC** (pas d'alias commun) |
| **B. Alias DNS + certificat unique** | Un nom `ldaps.exemple.lan` (round-robin sur tous les DC) et **un** certificat contenant ce nom + tous les DC, copié sur chaque DC | Un seul nom pour les applications, haute disponibilité | « Fournir dans la demande » + clé **exportable** = risque (à maîtriser), **renouvellement manuel** |
| **C. Auto-signé** | Certificat créé sur un DC, copié sur les autres | Pas d'AC nécessaire | Confiance à distribuer à la main, pas de révocation, renouvellement manuel → **labo / petite structure** |

### Méthode A — Automatique avec une AC d'entreprise (recommandée)

1. Disposer d'une **AC d'entreprise** ([[Architecture_et_installation_AD_CS]]).
2. Vérifier que le modèle **Authentification Kerberos** (*Kerberos Authentication*) — ou une copie personnalisée (« *LDAPS Server Auth* », **Nom du sujet = Construire à partir des informations d'AD**, EKU *Authentification du serveur*) — est **publié** et que **Contrôleurs de domaine** a **Inscription + Inscription automatique**.
3. Lier une **GPO d'inscription automatique** à l'OU des contrôleurs ([[Modeles_et_inscription_automatique_AD_CS]]). Sans elle, un contrôleur ne demande de lui-même que l'ancien modèle *Contrôleur de domaine* [S5].
4. Sur chaque DC : `certutil -pulse`, puis vérifier :

```powershell
Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.EnhancedKeyUsageList.ObjectId -contains '1.3.6.1.5.5.7.3.1' } |
  Format-Table Subject, NotAfter, @{n='SAN';e={($_.Extensions | ? {$_.Oid.Value -eq '2.5.29.17'}).Format(0)}}
```

5. Tester. Si l'ancien certificat reste présenté, utiliser `renewServerCertificate` (plus bas).

Le renouvellement est **automatique** (période de renouvellement du modèle), et le nouveau certificat est pris en compte selon les règles décrites plus haut : le magasin NTDS est surveillé ; pour le magasin *Personnel*, contrôlez ce que présente le serveur après chaque renouvellement.

### Méthode B — Un certificat unique avec alias DNS (ldaps.exemple.lan)

#### DNS

1. **Gestionnaire DNS** → propriétés du serveur → onglet *Avancé* → **Activer le tourniquet (round robin)** coché (par défaut).
2. Dans la zone du domaine, créer un **enregistrement A** `ldaps` **par DC** (même nom, IP de chaque DC).
3. Contrôle : `nslookup ldaps.exemple.lan` → renvoie l'IP de **tous** les DC.

```powershell
Add-DnsServerResourceRecordA -ZoneName "exemple.lan" -Name "ldaps" -IPv4Address 10.0.0.11
Add-DnsServerResourceRecordA -ZoneName "exemple.lan" -Name "ldaps" -IPv4Address 10.0.0.12
```

#### Modèle « LDAPS »

Selon la méthode commune ([[Modeles_et_inscription_automatique_AD_CS]]), dupliquer **Authentification Kerberos** :

| Onglet | Réglage |
|---|---|
| Général | Nom `LDAPS` |
| **Traitement de la demande** | ☑ **Autoriser l'exportation de la clé privée** (le même certificat sera importé sur tous les DC) |
| **Nom du sujet** | **Fournir dans la demande** (avertissement de sécurité : valider) |
| **Sécurité** | **Contrôleurs de domaine** : Inscription ; *Utilisateurs authentifiés* : **Lecture seule** ; retirer le reste |

> ⚠️ « Fournir dans la demande » + permissions larges = n'importe qui peut obtenir un certificat **pour le nom de son choix** (ESC1). Limiter l'inscription aux DC et **dépublier le modèle** après usage (le republier au renouvellement).
> ⚠️ Ne pas retirer complètement *Utilisateurs authentifiés* : l'AC ne pourrait plus lire le modèle → erreur `0x80094800`.

Publier le modèle (*Nouveau → Modèle de certificat à délivrer*).

#### Demander le certificat (sur un DC)

`certlm.msc` → *Personnel* → *Certificats* → *Toutes les tâches* → **Demander un nouveau certificat** → cocher **LDAPS** → lien **« L'inscription pour obtenir ce certificat nécessite des informations supplémentaires »** :
- **Nom du sujet** → *Nom commun* : `ldaps.exemple.lan` (+ Pays, Organisation, Service si souhaité) ;
- **Autre nom** → *DNS* : `ldaps.exemple.lan`, **puis le FQDN de chaque DC** (`dc01.exemple.lan`, `dc02.exemple.lan`…).

Inscription → message de réussite. Puis **dépublier** le modèle sur l'AC.

**Alternative en ligne de commande** (`ldaps.inf`) :
```ini
[Version]
Signature="$Windows NT$"

[NewRequest]
Subject = "CN=ldaps.exemple.lan"
KeyLength = 3072
KeySpec = 1
Exportable = TRUE
MachineKeySet = TRUE
ProviderName = "Microsoft RSA SChannel Cryptographic Provider"
ProviderType = 12
RequestType = PKCS10
HashAlgorithm = SHA256
KeyUsage = 0xa0

[EnhancedKeyUsageExtension]
OID = 1.3.6.1.5.5.7.3.1        ; Authentification du serveur

[Extensions]
2.5.29.17 = "{text}"
_continue_ = "dns=ldaps.exemple.lan&"
_continue_ = "dns=dc01.exemple.lan&"
_continue_ = "dns=dc02.exemple.lan"

[RequestAttributes]
CertificateTemplate = LDAPS
```
```powershell
certreq -new ldaps.inf ldaps.req
certreq -submit -config "SRV-AC\LABO-ISSUING-CA" ldaps.req ldaps.cer
certreq -accept ldaps.cer
```

#### Exporter (PFX) et importer sur les autres DC

```powershell
# Sur le DC qui a obtenu le certificat
$cert = Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.Subject -eq 'CN=ldaps.exemple.lan' } | Sort-Object NotAfter | Select-Object -Last 1
Export-PfxCertificate -Cert $cert -FilePath C:\PKI\LDAPS.pfx -ProtectTo 'EXEMPLE\Admins du domaine' -CryptoAlgorithmOption AES256_SHA256   # sans l'option : 3DES

# Sur chaque autre DC
Import-PfxCertificate -FilePath C:\PKI\LDAPS.pfx -CertStoreLocation Cert:\LocalMachine\My -Exportable:$false
```
(Interface : clic droit → *Toutes les tâches* → *Exporter* → **Oui, exporter la clé privée** → **PFX** → protection par groupe ou mot de passe ; import : double-clic → **Ordinateur local** → magasin **Personnel**.)

> 🔒 Le PFX contient la **clé privée** : réservé aux DC, supprimé après import. Pour un serveur applicatif, on n'exporte **jamais** la clé privée — seulement la **racine**. L'éditeur d'une application qui demande « le certificat LDAPS » a besoin du `.cer` de la racine ; avec le PFX, il pourrait se faire passer pour vos contrôleurs de domaine. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

### Faire confiance à l'AC sur les clients LDAPS

Un client **membre du domaine** fait déjà confiance à la racine d'une AC d'entreprise. Un client **hors domaine** (Linux, appliance, GLPI, pare-feu, équipement OT) doit importer le **certificat racine** (sans clé privée) — plutôt que le certificat LDAPS lui-même.

**Exporter la racine** (sur l'AC) :
```powershell
$ca = Get-ChildItem Cert:\LocalMachine\Root | Where-Object Subject -match 'CN=LABO-ROOT-CA'
Export-Certificate -Cert $ca -FilePath C:\PKI\LABO-ROOT-CA.cer          # format DER
# ou : certutil -ca.cert C:\PKI\issuing.cer  (certificat de l'AC d'émission)
```

**Linux (Debian/Ubuntu)** :
```bash
openssl x509 -inform der -in LABO-ROOT-CA.cer -out LABO-ROOT-CA.crt   # DER → PEM
sudo cp LABO-ROOT-CA.crt /usr/local/share/ca-certificates/
sudo update-ca-certificates
# RHEL : /etc/pki/ca-trust/source/anchors/ puis update-ca-trust
```

**Windows hors domaine** : double-clic sur le `.cer` → *Installer le certificat* → **Ordinateur local** → **Autorités de certification racines de confiance**.

**Machines du domaine, racine autonome** : GPO → [[Architecture_et_installation_AD_CS]], ou en une commande pour tout le domaine :
```powershell
certutil -dspublish -f C:\PKI\LABO-ROOT-CA.cer RootCA
```

### Méthode C — Certificat auto-signé (sans AC)

À exécuter **en un seul script** sur un DC (les variables s'enchaînent) :

```powershell
# 1) Noms : tous les DC + le nom de domaine
$ListOfDC  = (Get-ADDomainController -Filter *).HostName
$ListOfDC += (Get-ADDomain).DNSRoot

# 2) Certificat auto-signé (1 an), EKU Authentification du serveur
$cert = New-SelfSignedCertificate -Subject (Get-ADDomain).DNSRoot -DnsName $ListOfDC `
          -CertStoreLocation Cert:\LocalMachine\My -NotAfter (Get-Date).AddYears(1) `
          -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 `
          -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.1")
$thumb = $cert.Thumbprint

# 3) Exports : .cer (public, pour les clients) et .pfx (avec clé, pour les autres DC)
$dom = (Get-ADDomain).DNSRoot
Export-Certificate    -Cert $cert -FilePath "C:\PKI\LDAPS-$dom-Public.cer"
Export-PfxCertificate -Cert $cert -FilePath "C:\PKI\LDAPS-$dom.pfx" -ProtectTo $env:USERNAME -CryptoAlgorithmOption AES256_SHA256   # ou -Password (Read-Host -AsSecureString)

# 4) Auto-signé = sa propre racine → le copier dans « Autorités de certification racines de confiance » du DC
$store = New-Object System.Security.Cryptography.X509Certificates.X509Store "Root","LocalMachine"
$store.Open("ReadWrite"); $store.Add((Get-Item "Cert:\LocalMachine\My\$thumb")); $store.Close()
```
**Sur chaque autre DC** : `Import-PfxCertificate -CertStoreLocation Cert:\LocalMachine\My -FilePath C:\PKI\LDAPS-exemple.lan.pfx` **et** importer le `.cer` dans **Root**.
**Sur chaque client** : importer le `.cer` dans **Root**. **Jamais le `.pfx`** : il ne va que sur les autres DC.

> ⚠️ Limites : à refaire chaque année sur tous les DC **et** tous les clients, pas de révocation. À réserver aux labos ou aux structures sans AC.

**Une application qui « marche en LDAPS » vérifie-t-elle vraiment ?** Beaucoup proposent une case « ignorer les erreurs de certificat ». Cochée, le tunnel est chiffré, mais peut-être avec l'attaquant. Le test qui tranche : pointez l'application vers un nom **absent** du certificat, ou retirez la racine. Elle doit **échouer**. Si elle continue, elle ne vérifie rien.

### Tester la connexion LDAPS

| Outil | Commande / action | Ce que ça prouve |
|---|---|---|
| `Test-NetConnection dc01 -Port 636` | Port TCP ouvert | ⚠️ **Rien sur TLS** |
| **openssl** | `openssl s_client -connect ldaps.exemple.lan:636 -showcerts </dev/null` | Certificat présenté, chaîne, `Verify return code: 0 (ok)` |
| **ldp.exe** (Windows) | *Connexion* → *Se connecter* → serveur `ldaps.exemple.lan`, port **636**, ☑ **SSL** | Négociation TLS + accès annuaire |
| **ldapsearch** (Linux, paquet `ldap-utils`) | voir ci-dessous | Bind et requête de bout en bout |

```bash
ldapsearch -H ldaps://ldaps.exemple.lan:636 -x -W \
  -D "CN=svc-annuaire,OU=Connecteurs,DC=exemple,DC=lan" \
  -b "OU=Utilisateurs,DC=exemple,DC=lan" "(sAMAccountName=alice)" cn mail
#  -x : bind simple · -W : demander le mot de passe · -D : DN du compte · -b : base de recherche
```
Installer `ldp.exe` sur un serveur non DC : `Install-WindowsFeature RSAT-ADDS-Tools`.

**Preuve du chiffrement** (Wireshark) : sur le port 636, seuls des paquets **TLS « Application Data »** apparaissent — le contenu LDAP n'est plus lisible.

### Renouveler le certificat LDAPS

| Méthode | Renouvellement |
|---|---|
| A — automatique | ✅ Automatique (inscription automatique) ; contrôler le certificat présenté |
| B — alias DNS | Manuel : **republier** le modèle → refaire la demande (nouvelle clé) → export puis import sur tous les DC → **dépublier** → supprimer l'ancien certificat |
| C — auto-signé | Manuel : refaire le script de la méthode C **et** redistribuer le `.cer` aux clients |

**Vérifier l'échéance** :
```powershell
Get-ChildItem Cert:\LocalMachine\My -ExpiringInDays 45 | Where-Object { $_.EnhancedKeyUsageList.ObjectId -contains '1.3.6.1.5.5.7.3.1' } | Select-Object Subject, NotAfter, Thumbprint
```

**Forcer la prise en compte sans redémarrer** (après remplacement du certificat) :
```powershell
@"
dn:
changetype: modify
add: renewServerCertificate
renewServerCertificate: 1
-
"@ | Set-Content -Encoding ASCII C:\PKI\renew-ldaps.ldf
ldifde -i -f C:\PKI\renew-ldaps.ldf
```
> Cette opération évite de redémarrer AD DS ou le contrôleur [S1].

Supprimer l'ancien certificat une fois le nouveau validé (sinon le DC peut continuer à choisir l'ancien s'il est encore valide). Pour imposer un certificat précis, le placer dans le magasin **Services → Services de domaine Active Directory → NTDS\Personal** (`mmc.exe` → *Fichier* → *Ajouter un composant logiciel enfichable* → *Certificats* → *Compte de service*) : il passe avant le magasin *Personnel* [S1].

### Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| ldp : « Cannot open connection » sur 636 | Aucun certificat valide sur le DC | Vérifier EKU *Authentification du serveur*, FQDN dans le SAN, clé privée présente |
| `0x80094800` à la demande | L'AC ne peut plus lire le modèle | Rendre la **lecture** à *Utilisateurs authentifiés* (ou au compte ordinateur de l'AC) |
| Fonctionne vers `dc01` mais pas vers `exemple.lan` | Le DC atteint n'est pas dans le SAN (méthode A) | Viser le FQDN du DC, ou méthode B |
| Client Linux : `certificate verify failed` | Racine non importée / mauvais format | Convertir DER → PEM, `update-ca-certificates` ; tester avec `openssl s_client` |
| Application : « unable to get local issuer » | Intermédiaire manquant côté client | Importer aussi le certificat de l'AC d'émission |
| Ancien certificat toujours présenté | Ancien certificat encore valide | Le supprimer + `renewServerCertificate` |
| Échec seulement en **simple bind** sur 389 | Signature LDAP exigée (normal) | Passer l'application en LDAPS (636) |

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Port 636 ouvert ≠ LDAPS sûr** : si l'application ne vérifie pas le certificat, un faux contrôleur suffit.
- **Plusieurs certificats valides** : le contrôleur peut présenter le mauvais [S1].
- **Coupure après durcissement** : exiger la signature bloque les applications qui font des connexions simples. L'événement **2889** permet de les repérer avant [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Exiger la signature LDAP sur les contrôleurs de domaine | Essentiel | Recommandation | [S2] |
| Fournir LDAPS aux applications qui font des connexions simples | Essentiel | Avis | — |
| Importer la racine sur les clients, sans désactiver la vérification | Essentiel | Avis | — |
| Repérer d'abord les clients non conformes (événement 2889) | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Reprenez le domaine de test Samba de [[Fondamentaux_Active_Directory]] (même image, même réseau interne), mais lancez ces commandes **avant** `samba -D`.

```sh
cd /root; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
openssl req -x509 $EC -keyout ca.key -out ca.crt -days 30 -subj "/CN=Labo CA" 2>/dev/null
openssl req -new $EC -keyout dc.key -out dc.csr -subj "/CN=dc.labo.test" 2>/dev/null
printf 'subjectAltName=DNS:dc.labo.test\nextendedKeyUsage=serverAuth\n' > ext
openssl x509 -req -in dc.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 10 -extfile ext -out dc.crt 2>/dev/null
chmod 600 dc.key
sed -i 's#^\[global\]#[global]\n\ttls certfile = /root/dc.crt\n\ttls keyfile = /root/dc.key\n\ttls cafile = /root/ca.crt#' /etc/samba/smb.conf
samba -D; sleep 5
# Ce que présente le serveur
echo | openssl s_client -connect dc.labo.test:636 -CAfile ca.crt -verify_hostname dc.labo.test 2>/dev/null | grep -E "Verif|New,"
R="-LLL -x -D administrator@labo.test -w Labo-2026-Test! -b DC=labo,DC=test (sAMAccountName=administrator) cn"
echo "- LDAPS, racine connue";   LDAPTLS_CACERT=ca.crt ldapsearch -H ldaps://dc.labo.test $R
echo "- LDAPS, racine inconnue"; ldapsearch -H ldaps://dc.labo.test $R
echo "- LDAP simple";            ldapsearch -H ldap://dc.labo.test $R
echo "- StartTLS";               LDAPTLS_CACERT=ca.crt ldapsearch -ZZ -H ldap://dc.labo.test $R
```

1. Lesquelles des quatre requêtes aboutissent ? Pourquoi ?
2. Samba refuse la connexion simple en clair par défaut : quel réglage obtient la même exigence sous Windows ?

Exercice exécuté le 2026-12-26 avec un contrôleur **Samba** ; il n'a pas été rejoué sur Windows Server.

**À VÉRIFIER** : les méthodes A, B et C n'ont pas été exécutées (aucun Windows Server de test disponible). La prise en compte immédiate d'un nouveau certificat du magasin *Personnel* reste à confirmer, car la page de Microsoft se contredit.

### Exercice 2 : ce que l'on voit passer sur le port 389

```bash
python3 - <<'P'
# Une connexion simple LDAP, construite octet par octet (codage BER : type, longueur, valeur)
bloc = lambda type_, v: bytes([type_, len(v)]) + v
dn, mdp = b"CN=svc-annuaire,DC=exemple,DC=test", b"Labo-Test-2026"
demande = bloc(0x02, b"\x03") + bloc(0x04, dn) + bloc(0x80, mdp)             # version 3, nom, mot de passe
trame = bloc(0x30, bloc(0x02, b"\x01") + bloc(0x60, demande))                # message n° 1, « bindRequest »
print("octets sur le réseau :", trame.hex(" ")); print("vus comme du texte   :", "".join(chr(c) if 32 <= c < 127 else "." for c in trame))
i = trame.index(b"\x80", 9 + len(dn)); print("mot de passe extrait :", trame[i + 2:i + 2 + trame[i + 1]].decode())
# Le nom demandé est-il dans le certificat ?
A = ["dc01.exemple.test"]; B = ["ldaps.exemple.test", "dc01.exemple.test", "dc02.exemple.test"]
print(f"\n{'nom visé':<20} méthode A  méthode B")
for nom in ("dc01.exemple.test", "ldaps.exemple.test", "exemple.test", "10.0.0.11"):
    print(f"{nom:<20}", *(("accepté" if nom in san else "refusé").ljust(10) for san in (A, B)))
P
```

3. Combien de calcul faut-il pour lire ce mot de passe ? Qui peut capturer cette trame sur votre réseau ?
4. Pourquoi viser `exemple.test` échoue-t-il dans les deux méthodes ? Quelles solutions voyez-vous ?
5. Cherchez une application de votre réseau encore configurée sur le port 389.

Script exécuté le 2026-12-30 avec Python 3 ; compte et mot de passe fictifs, aucun réseau utilisé.

## Fiches liées
- [[Fondamentaux_Active_Directory]]
- [[Modeles_et_inscription_automatique_AD_CS]]
- [[Kerberos_et_NTLM]]
- [[TLS_configuration_et_versions]]
- [[Depannage_des_certificats]]

## Sources
- [S1] *Enable LDAP over SSL with a third-party certification authority*, Microsoft, version page, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-over-ssl-3rd-certification-authority
- [S2] *How to enable LDAP signing in Windows Server*, Microsoft, version page, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-signing-in-windows-server
- [S3] *LDAP signing overview for Active Directory Domain Services*, Microsoft, version page, 2026-10-02 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/ldap-signing
- [S4] *LDAP channel binding overview for Active Directory Domain Services*, Microsoft, version page, 2026-10-02 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/ldap-channel-binding
- [S5] *Windows Hello for Business on-premises certificate trust deployment guide*, Microsoft, version page, 2025-02-25 — https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/on-premises-cert-trust
- [S6] *Service overview and network port requirements for Windows*, Microsoft, version page, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements
- [S7] *ldapsearch(1)*, OpenLDAP (page de manuel Debian), version bookworm, 2022-07-14 — https://manpages.debian.org/bookworm/ldap-utils/ldapsearch.1.en.html
