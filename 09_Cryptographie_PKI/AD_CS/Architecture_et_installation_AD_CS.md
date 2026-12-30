---
id: SAV-09-023
titre: AD CS - architecture et installation
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Renforcé
public: technicien
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Certification Authority role service"
    organisme: Microsoft
    version: "page"
    date: 2023-06-20
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certification-authority-role
  - titre: "PKI design considerations using Active Directory Certificate Services"
    organisme: Microsoft
    version: "page"
    date: 2023-08-09
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/pki-design-considerations
  - titre: "Prepare the CAPolicy.inf file"
    organisme: Microsoft
    version: "page"
    date: 2023-01-11
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/prepare-the-capolicy-inf-file
  - titre: "Configure the CDP and AIA Extensions on CA1"
    organisme: Microsoft
    version: "page"
    date: 2018-07-26
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-the-cdp-and-aia-extensions-on-ca1
  - titre: "Install-AdcsCertificationAuthority"
    organisme: Microsoft
    version: "page"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/adcsdeployment/install-adcscertificationauthority?view=windowsserver2025-ps
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "Import third-party certification authorities (CAs) into Enterprise NTAuth store"
    organisme: Microsoft
    version: "page"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/certificates-and-public-key-infrastructure-pki/import-third-party-ca-to-enterprise-ntauth-store
  - titre: "Certification Authority Guidance"
    organisme: Microsoft
    version: "page"
    date: 2016-08-31
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/hh831574(v=ws.11)
  - titre: "Monitor AD CS Health with Enterprise PKI"
    organisme: Microsoft
    version: "page"
    date: 2026-08-17
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/monitor-ad-cs-health-enterprise-pki
  - titre: "Revoke Certificates and Publish CRLs in AD CS"
    organisme: Microsoft
    version: "page"
    date: 2026-08-17
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/operate-certificate-revocation-crl-cdp
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AD CS : architecture et installation

## L'essentiel en 3 lignes
- **AD CS** est l'autorité de certification de Windows Server ; bien employée, elle délivre et renouvelle les certificats du domaine.
- Architecture conseillée : une **racine autonome hors ligne** et une **autorité d'émission d'entreprise**.
- Une autorité d'émission vaut un contrôleur de domaine : même niveau de protection (Tier 0).

## Fonctionnement
| | Racine | Émission |
|---|---|---|
| Type | Autonome, hors domaine, éteinte | **Entreprise**, membre du domaine |
| Rôle | Signe l'autorité d'émission et sa propre CRL | Délivre aux postes, serveurs, utilisateurs |
| Pourquoi | La compromission de la racine compromet toute la hiérarchie [S1] | Seul type à permettre l'inscription automatique [S1] |

**À décider avant d'installer** [S2] : le nom de l'autorité (différent du nom de la machine), la durée de validité, l'algorithme et la taille de clé, le module matériel éventuel. Le serveur ne pourra **plus être renommé** sans invalider les certificats émis.

**Ordre des opérations**
1. Placer un fichier `CAPolicy.inf` dans `%systemroot%` : il est lu à l'installation et au renouvellement [S3]. `LoadDefaultTemplates=0` évite de publier les modèles par défaut.
2. Installer la racine et publier son certificat et sa CRL.
3. Régler les adresses de publication (CDP et AIA) **avant** d'émettre : elles seront inscrites dans chaque certificat. Microsoft donne l'exemple d'une adresse HTTP dédiée [S4].
4. Installer l'autorité d'émission : elle produit une **demande**, signée par la racine.
5. Installer le certificat obtenu, démarrer le service, contrôler avec `pkiview.msc`.

Pas de CRL delta sur une racine hors ligne : elle révoque trop rarement pour en avoir besoin [S2].

### À quoi sert une AC interne ?

| Usage | Exemple | Modèle de départ |
|---|---|---|
| HTTPS interne | Intranet, API, consoles d'administration | *Serveur Web* (SAN obligatoire) |
| RDP / RemoteApp sans alerte | Serveurs Windows | *Ordinateur* + EKU RDP ([[Certificats_RDP_et_802_1X_avec_AD_CS]]) |
| Authentification des machines | Wi-Fi / filaire 802.1X, VPN | *Authentification de station de travail* ([[Certificats_RDP_et_802_1X_avec_AD_CS]]) |
| Authentification des utilisateurs | Carte à puce, Windows Hello for Business, VPN | *Utilisateur*, *Ouverture de session par carte à puce* |
| LDAPS | Contrôleurs de domaine | *Authentification Kerberos* / *Contrôleur de domaine* → [[LDAPS_sur_Active_Directory]] |
| Signature de scripts | PowerShell `AllSigned` | *Signature du code* → [[Signer_des_scripts_PowerShell]] |
| Équipements tiers | Pare-feu, Linux, OT | Signature de CSR externes ([[Modeles_et_inscription_automatique_AD_CS]]) |

**Gain principal** : avec une AC **d'entreprise** (*Enterprise*), les modèles + l'**inscription automatique** par GPO émettent **et renouvellent** les certificats sans intervention.

### Les définitions à connaître

- **AD CS** (*Active Directory Certificate Services*) : rôle de Windows Server qui transforme un serveur en autorité de certification.
- **AC autonome** (*Standalone*) : n'a pas besoin d'Active Directory. Elle ne connaît pas les modèles et, par défaut, chaque demande attend une approbation [S1]. C'est ce qu'il faut à une racine éteinte.
- **AC d'entreprise** (*Enterprise*) : lit les modèles et les droits **dans l'annuaire** [S1]. Elle peut donc décider seule, sans personne devant l'écran.
- **Tier 0** : ensemble des machines qui, si elles tombent, donnent le contrôle du domaine.
- **CDP** : adresse de la liste de révocation. **AIA** : adresse du certificat de l'autorité. Les deux sont inscrites dans **chaque** certificat émis.

**Où AD CS range ses informations** : sous `CN=Public Key Services,CN=Services,CN=Configuration`, dans l'annuaire. Cette partie est répliquée dans **toute la forêt** : une autorité installée dans un domaine concerne donc tous les autres. Rôle des conteneurs : [S9].
| Conteneur | Contenu | Pourquoi il est sensible |
|---|---|---|
| `Certification Authorities` | Racines de confiance | Magasin de confiance des racines pour **toute la forêt** [S9] |
| **`NTAuthCertificates`** | Autorités dont les certificats permettent de **s'authentifier** au domaine [S7] | Y ajouter une autorité lui donne le pouvoir de créer des identités |
| `AIA` | Certificats des autorités | Construction de la chaîne |
| `CDP` | Listes de révocation | Contrôle de la révocation |
| `Enrollment Services` | Autorités qui délivrent | Les clients y trouvent où demander |
| `Certificate Templates` | Modèles | Un modèle modifié vaut une porte ouverte |

> **Le point à retenir** : une autorité d'entreprise s'inscrit **automatiquement** dans `NTAuthCertificates` [S7]. C'est pour cela qu'elle appartient au Tier 0 : qui tient sa clé peut fabriquer un certificat au nom de n'importe quel compte.

### Architecture recommandée

```mermaid
flowchart LR
    R["AC racine autonome<br/>hors domaine, ÉTEINTE<br/>(Standalone Root)"] -->|signe une fois tous les 5-10 ans| S["AC secondaire d'entreprise<br/>membre du domaine<br/>(Enterprise Subordinate)"]
    S -->|modèles + inscription automatique| C["Serveurs · Postes · Utilisateurs · DC"]
    R -.CRL + certificat.-> W["Publication HTTP<br/>pki.exemple.lan"]
    S -.CRL + certificat.-> W
```

| Choix | Recommandation | Pourquoi |
|---|---|---|
| Niveaux | **2** (racine hors ligne + émission) | Une compromission de l'AC en ligne ne compromet pas la racine |
| Type de l'AC d'émission | **Entreprise** | Modèles, inscription automatique, publication AD |
| Nom de l'AC | Explicite, **sans espaces ni accents** (ex. `LABO-ROOT-CA`, `LABO-ISSUING-CA`) | Apparaît dans tous les certificats et URL |
| Nom du serveur | Définitif **avant** l'installation | **Impossible de renommer** le serveur ou de changer de domaine une fois AD CS installé |
| Clé | RSA 4096 (racine), RSA 3072/4096 ou ECDSA P-384 (émission), **SHA-256 minimum** | Durée de vie longue |
| IIS / inscription Web | **Pas sur l'AC** (ou HTTPS + EPA) | Attaque **ESC8 / PetitPotam** ([[Durcissement_AD_CS]]) |
| Classement | **Tier 0** (comme les DC) | Contrôle total de l'identité du domaine |

> Pour un **labo**, une AC racine d'entreprise unique suffit. En **production**, toujours deux niveaux.
> Installation de la **racine** autonome en PowerShell, avec les URL CDP/AIA : section « AD CS (Microsoft) » ci-dessous et [[Revocation_CRL_et_OCSP]].

### AD CS (Microsoft) : PKI à deux niveaux

```mermaid
flowchart LR
    A["Racine autonome<br/>Standalone Root CA<br/>serveur HORS DOMAINE, éteint"] -->|signe| B["CA d'émission<br/>Enterprise Subordinate CA<br/>jointe au domaine"]
    B -->|modèles + autoenrollment| C[Serveurs · Postes · Utilisateurs · DC]
    A -.publie.-> D[AIA/CDP sur serveur web<br/>pki.exemple.lan]
    B -.publie.-> D
    B -.publie.-> E[AD : NTAuthCertificates<br/>+ AIA container]
```

#### Racine autonome (machine hors domaine, groupe de travail)
```powershell
Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools

Install-AdcsCertificationAuthority `
  -CAType StandaloneRootCa `
  -CACommonName "Exemple Root CA G1" `
  -CryptoProviderName "RSA#Microsoft Software Key Storage Provider" `
  -KeyLength 4096 -HashAlgorithmName SHA256 `
  -ValidityPeriod Years -ValidityPeriodUnits 20 -Force

# Configuration des URL de publication (adapter pki.exemple.lan)
certutil -setreg CA\CRLPublicationURLs "1:C:\Windows\system32\CertSrv\CertEnroll\%3%8.crl\n2:http://pki.exemple.lan/%3%8.crl"
certutil -setreg CA\CACertPublicationURLs "1:C:\Windows\system32\CertSrv\CertEnroll\%1_%3%4.crt\n2:http://pki.exemple.lan/%1_%3%4.crt"   # même nom que le fichier copié
certutil -setreg CA\CRLPeriodUnits 52
certutil -setreg CA\CRLPeriod "Weeks"
certutil -setreg CA\ValidityPeriodUnits 10
certutil -setreg CA\ValidityPeriod "Years"      # durée max des certificats que la racine émet (= intermédiaires)
Restart-Service certsvc
certutil -crl                                   # publie la première CRL
```
L'adresse inscrite dans les certificats doit reprendre **exactement** le nom du fichier publié ; l'exemple de Microsoft garde la forme `serveur_autorité.crt` [S4]. Un nom d'autorité sans espace évite les `%20`.

Copier `*.crt` et `*.crl` de `C:\Windows\System32\CertSrv\CertEnroll` vers le serveur web `pki.exemple.lan`.

#### CA d'émission (membre du domaine)
```powershell
Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools   # pas d'inscription web ici (ESC8)

# Génère une requête (.req) — la CA sera "en attente" du certificat de la racine
Install-AdcsCertificationAuthority `
  -CAType EnterpriseSubordinateCa `
  -CACommonName "Exemple Issuing CA G1" `
  -CryptoProviderName "ECDSA_P384#Microsoft Software Key Storage Provider" `
  -KeyLength 384 -HashAlgorithmName SHA384 -Force
# → C:\<NOM>.req
```
Sur la **racine** : 
```powershell
certreq -submit -config "ROOTSRV\Exemple Root CA G1" C:\sub.req       # note le RequestId
certutil -resubmit <RequestId>                                         # approuve la demande (ou via certsrv.msc → Pending)
certreq -retrieve -config "ROOTSRV\Exemple Root CA G1" <RequestId> C:\sub.crt
```
Retour sur la **CA d'émission** :
```powershell
# Importer d'abord la racine dans le magasin de confiance de la CA + AD
certutil -dspublish -f C:\root.crt RootCA
certutil -addstore -f Root C:\root.crt
certutil -installcert C:\sub.crt
Start-Service certsvc
```
Puis configurer CDP et AIA comme pour la racine, **avant** la première émission. Durée courante : CRL d'une semaine, CRL delta d'un jour (avis). Avec une CRL delta, l'adresse devient `%3%8%9.crl` : `%9` ajoute le signe `+` de la CRL delta.

#### Lire les codes `%3%8`, et comprendre les chiffres devant les adresses

Codes et exemples de commandes : [S8].
| Code | Remplacé par |
|---|---|
| `%1` | Nom DNS du serveur |
| `%3` | Nom de l'autorité |
| `%4` | Suffixe du certificat de l'autorité, `(1)` après un premier renouvellement |
| `%8` | Suffixe de la liste, après un renouvellement avec nouvelle clé |
| `%9` | Suffixe qui distingue la liste delta |

Le nombre placé devant l'adresse additionne des **cases à cocher**. `1` signifie « y écrire la liste » ; `2`, « inscrire cette adresse dans les certificats émis ». Une adresse HTTP marquée `1` ne fonctionne pas : l'autorité écrit ses listes dans un dossier local, un partage ou l'annuaire [S10], pas par HTTP. Une adresse sans `2` existe, mais **aucun client ne la connaîtra**.

**Ce qui circule entre les deux niveaux** : uniquement des fichiers **publics**. Vers la racine, la demande `.req` ; en retour, le certificat `.crt`, celui de la racine et sa CRL. La clé privée de l'autorité d'émission est née sur elle et n'en sort pas. **Aucun PFX ne passe sur la clé USB** : si l'on vous en demande un, la procédure est mauvaise ([[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? »).

### Installer une AC secondaire (Enterprise Subordinate)

**Prérequis** : Windows Server membre du domaine, nom définitif, DNS fonctionnel, compte **Administrateur de l'entreprise** (*Enterprise Admins*), AC racine opérationnelle et sa CRL accessible.

#### Installer et configurer le rôle (interface graphique)

1. **Gestionnaire de serveur** → *Ajouter des rôles et des fonctionnalités* → *Installation basée sur un rôle* → sélectionner le serveur.
2. Cocher **Services de certificats Active Directory** (+ *Ajouter des fonctionnalités*). Rôle de service : **Autorité de certification** uniquement.
   ⚠️ L'ancienne procédure ajoutait **IIS** avec authentification de base et Windows : à éviter sur l'AC (ESC8). Publier les CRL sur un serveur web séparé.
3. Cocher *Redémarrer automatiquement si nécessaire* → **Installer**, puis le lien **Configurer les services de certificats Active Directory**.
4. Informations d'identification : compte **Administrateur de l'entreprise**.
5. Rôle à configurer : **Autorité de certification**.
6. Type : **Autorité de certification d'entreprise** (grisé ? → serveur pas dans le domaine ou mauvais compte).

7. Type d'AC : **Autorité de certification secondaire**.

8. Clé privée : **Créer une nouvelle clé privée**.
9. Chiffrement : **RSA 4096** et **SHA-256** (ou SHA-384/512).

10. Nom de l'AC : l'assistant ajoute `-CA` au nom du serveur → corriger si redondant (`SUB-CA-CA`).
11. Demande de certificat : **Enregistrer dans un fichier** (`C:\<serveur>_<AC>.req`) — à faire signer par la racine.

12. Emplacement des bases → **Configurer**. Le message final indique que la configuration est **incomplète** tant que le certificat de l'AC n'est pas installé : c'est normal.

**Équivalent PowerShell** :
```powershell
Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools
Install-AdcsCertificationAuthority -CAType EnterpriseSubordinateCa `
  -CACommonName "LABO-ISSUING-CA" `
  -CryptoProviderName "RSA#Microsoft Software Key Storage Provider" -KeyLength 4096 -HashAlgorithmName SHA256 `
  -OutputCertRequestFile C:\PKI\issuing.req -Force
```

#### Faire confiance à la racine sur l'AC secondaire

Copier depuis la racine (`C:\Windows\System32\CertSrv\CertEnroll\`) le **certificat racine (.crt)** et sa **CRL (.crl)**, puis :
```powershell
certutil -addstore -f Root C:\PKI\ROOT-CA.crt          # magasin « Autorités de certification racines de confiance » de l'ordinateur
certutil -dspublish -f C:\PKI\ROOT-CA.crt RootCA       # publier la racine dans AD (tous les membres du domaine)
certutil -dspublish -f C:\PKI\ROOT-CA.crl              # publier la CRL de la racine dans AD
```
(Interface : double-clic sur le `.crt` → *Installer le certificat* → *Ordinateur local* → *Placer tous les certificats dans le magasin suivant* → *Autorités de certification racines de confiance*.)

#### Faire signer la demande par la racine

Sur la **racine** :
1. Console **Autorité de certification** → clic droit sur l'AC → *Toutes les tâches* → **Soumettre une nouvelle demande** → choisir le `.req`.
2. *Demandes en attente* → clic droit → **Délivrer**.
3. *Certificats délivrés* → ouvrir le certificat → onglet *Détails* → **Copier dans un fichier** → format **PKCS #7 (.p7b)** + **Inclure tous les certificats dans le chemin d'accès** (la chaîne complète).

En ligne de commande :
```powershell
certreq -submit -config "ROOTSRV\LABO-ROOT-CA" C:\PKI\issuing.req     # note le RequestId
certutil -resubmit <RequestId>
certreq -retrieve -config "ROOTSRV\LABO-ROOT-CA" <RequestId> C:\PKI\issuing.crt
```

#### Installer le certificat de l'AC secondaire

Sur l'**AC secondaire** : console **Autorité de certification** → clic droit sur l'AC → *Toutes les tâches* → **Installer un certificat d'autorité de certification** → choisir le `.p7b`, puis *Toutes les tâches* → **Démarrer le service**.

```powershell
certutil -installcert C:\PKI\issuing.p7b
Start-Service certsvc
```

> ❗ **Erreur « La fonction de révocation n'a pas pu vérifier la révocation… »** : la CRL de la racine est **injoignable** (URL CDP absente ou fausse, CRL non publiée dans AD/HTTP, opération lancée en administrateur local au lieu d'un compte du domaine). Corriger la publication ([[Revocation_CRL_et_OCSP]]).

#### Distribuer la racine par GPO

Les membres du domaine reçoivent automatiquement la racine d'une **AC d'entreprise** (et toute racine publiée avec `certutil -dspublish … RootCA`). Pour une racine **autonome** ou une portée ciblée :

**Configuration ordinateur** → *Paramètres Windows* → *Paramètres de sécurité* → *Stratégies de clé publique* → **Autorités de certification racines de confiance** → clic droit **Importer** → `ROOT-CA.cer`.

```powershell
gpupdate /force
certutil -store root | findstr /i "LABO"          # présence de la racine
```

Machines **hors domaine** (Linux, équipements, OT) : import manuel → [[LDAPS_sur_Active_Directory]] et [[Magasins_de_confiance_par_systeme]]

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Erreur de révocation à l'étape 5** (`0x80092013`) : la CRL de la racine est injoignable. Corrigez la publication ; ne passez pas outre (avis).
- **Tout sur un seul serveur**, souvent un contrôleur de domaine : impossible à protéger ou à déplacer proprement (avis).
- **Inscription web installée « au cas où »** : c'est la cible du relais NTLM ([[Durcissement_AD_CS]]).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Racine déconnectée du réseau, avec autorités secondaires | Renforcé | Recommandation | [S1] |
| Module matériel pour la clé des autorités | Élevé | Recommandation | [S2] |
| `LoadDefaultTemplates=0` dès l'installation | Renforcé | Recommandation | [S3] |
| RSA d'au moins 3072 bits ou courbe de 384 bits ; planifier tout de suite la transition des autorités | Essentiel | Recommandation | [S6] |
| Traiter l'autorité comme un actif Tier 0 | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : machines virtuelles Windows Server de test, sans lien avec un domaine réel.

`C:\Windows\CAPolicy.inf` de l'autorité d'émission :

```ini
[Version]
Signature="$Windows NT$"

[Certsrv_Server]
RenewalKeyLength=4096
LoadDefaultTemplates=0
```

La durée d'une autorité secondaire est fixée par la racine qui la signe : `RenewalValidityPeriod` ne vaut que pour une racine [S3].

```powershell
Install-WindowsFeature ADCS-Cert-Authority -IncludeManagementTools
Install-AdcsCertificationAuthority -CAType EnterpriseSubordinateCa `
  -CACommonName "Labo Emission" -KeyLength 4096 -HashAlgorithmName SHA384 `
  -CryptoProviderName "RSA#Microsoft Software Key Storage Provider" `
  -OutputCertRequestFile C:\PKI\emission.req
# Sur la racine : signer la demande ; puis de retour sur l'autorité d'émission :
certutil -installcert C:\PKI\emission.p7b
Start-Service certsvc
pkiview.msc
```

1. Dessinez les deux niveaux et notez ce qui circule entre eux.
2. Éteignez la racine : qu'est-ce qui cesse de fonctionner, et quand ?

Pour comprendre la mécanique sans Windows, faites d'abord l'exercice de [[Monter_une_PKI_avec_OpenSSL]].

**À VÉRIFIER** : les commandes Windows de cette fiche n'ont pas été exécutées lors de la rédaction (aucun Windows Server de test disponible). Elles viennent de la documentation citée ou de notes de travail ; essayez-les d'abord en laboratoire.

### Exercice 2 : la racine est éteinte, que se passe-t-il ?

Sans Windows : deux autorités OpenSSL, et une horloge que l'on avance.

```bash
cd "$(mktemp -d)"; export MSYS_NO_PATHCONV=1; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
openssl req -x509 $EC -keyout r.key -out r.crt -days 7300 -subj "/CN=Labo Racine" 2>/dev/null
signer() { openssl req -new $EC -keyout $1.key -out $1.csr -subj "/CN=$2" 2>/dev/null; printf "$5" > $1.ext
  openssl x509 -req -in $1.csr -CA $3.crt -CAkey $3.key -days $4 -extfile $1.ext -out $1.crt 2>/dev/null; }
signer e "Labo Emission" r 3650 'basicConstraints=critical,CA:TRUE,pathlen:0\nkeyUsage=critical,keyCertSign,cRLSign\n'
signer srv srv01.labo.test e 730 'subjectAltName=DNS:srv01.labo.test\n'
crl() { : > $1.txt; echo 01 > $1.n; printf "[ca]\ndefault_ca=d\n[d]\ndatabase=$1.txt\ncrlnumber=$1.n\ndefault_md=sha384\n" > $1.cnf
  openssl ca -config $1.cnf -gencrl -keyfile $1.key -cert $1.crt -crlhours $2 -out $1.crl 2>/dev/null; }
crl r $((182*24)); crl e $((7*24))
jour() { openssl verify -crl_check_all -attime $(( $(date +%s) + $1*86400 )) -CAfile r.crt -untrusted e.crt -CRLfile r.crl -CRLfile e.crl srv.crt 2>&1 | grep -oE "OK$|error .*" | head -1; }
echo "jour 1   : $(jour 1)"
echo "jour 10  : $(jour 10)   <- la CRL de l'émission n'a pas été renouvelée"
crl e $((400*24)); echo "jour 100 : $(jour 100)   (émission en service, racine éteinte)"
echo "jour 200 : $(jour 200)   <- CRL de la racine périmée"
```

3. `at 0 depth` ou `at 1 depth` : la CRL de quelle autorité est en cause dans chaque erreur ?
4. Combien de fois par an devez-vous rallumer la racine, avec une CRL de six mois ? Qui s'en souviendra ?
5. Placez votre future autorité dans le tableau des conteneurs : que reçoit chaque poste ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[Modeles_et_inscription_automatique_AD_CS]]
- [[Durcissement_AD_CS]]
- [[Exploitation_et_sauvegarde_AD_CS]]
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[Modele_d_administration_en_niveaux]]

## Sources
- [S1] *Certification Authority role service*, Microsoft, version page, 2023-06-20 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certification-authority-role
- [S2] *PKI design considerations using Active Directory Certificate Services*, Microsoft, version page, 2023-08-09 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/pki-design-considerations
- [S3] *Prepare the CAPolicy.inf file*, Microsoft, version page, 2023-01-11 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/prepare-the-capolicy-inf-file
- [S4] *Configure the CDP and AIA Extensions on CA1*, Microsoft, version page, 2018-07-26 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-the-cdp-and-aia-extensions-on-ca1
- [S5] *Install-AdcsCertificationAuthority*, Microsoft, version page, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/adcsdeployment/install-adcscertificationauthority?view=windowsserver2025-ps
- [S6] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S7] *Import third-party certification authorities (CAs) into Enterprise NTAuth store*, Microsoft, version page, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/certificates-and-public-key-infrastructure-pki/import-third-party-ca-to-enterprise-ntauth-store
- [S8] *Certification Authority Guidance*, Microsoft, version page, 2016-08-31 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/hh831574(v=ws.11)
- [S9] *Monitor AD CS Health with Enterprise PKI*, Microsoft, version page, 2026-08-17 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/monitor-ad-cs-health-enterprise-pki
- [S10] *Revoke Certificates and Publish CRLs in AD CS*, Microsoft, version page, 2026-08-17 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/operate-certificate-revocation-crl-cdp
