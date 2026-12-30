---
id: SAV-09-040
titre: AD CS en pratique - certificats RDP et 802.1X
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Renforcé
public: technicien
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Configure certificate auto-enrollment"
    organisme: Microsoft
    version: "page"
    date: 2025-05-30
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-server-certificate-auto-enrollment
  - titre: "Certificate template concepts"
    organisme: Microsoft
    version: "page"
    date: 2024-02-18
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
  - titre: "Remote Desktop Services enrolling for TLS certificate from an Enterprise CA"
    organisme: Microsoft (Ask the Directory Services Team)
    version: "article"
    date: 2024-08-19
    url: https://techcommunity.microsoft.com/blog/askds/remote-desktop-services-enrolling-for-tls-certificate-from-an-enterprise-ca/4137437
  - titre: "Configure certificate templates for PEAP and EAP requirements (NPS)"
    organisme: Microsoft
    version: "page"
    date: 2025-01-16
    url: https://learn.microsoft.com/en-us/windows-server/networking/technologies/nps/nps-manage-cert-requirements
  - titre: "Configure the CDP and AIA Extensions on CA1"
    organisme: Microsoft
    version: "page"
    date: 2018-07-26
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-the-cdp-and-aia-extensions-on-ca1
  - titre: "certutil"
    organisme: Microsoft
    version: "page"
    date: 2025-05-01
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
  - titre: "Import-Certificate (pki)"
    organisme: Microsoft
    version: "page"
    date: 2016-12-20
    url: https://learn.microsoft.com/en-us/powershell/module/pki/import-certificate
  - titre: "mstsc"
    organisme: Microsoft
    version: "page"
    date: 2022-10-19
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mstsc
  - titre: "Remote Desktop listener certificate configurations"
    organisme: Microsoft
    version: "page"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/remote-desktop-listener-certificate-configurations
  - titre: "Set-ADAccountExpiration (ActiveDirectory)"
    organisme: Microsoft
    version: "page"
    date: 2016-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/set-adaccountexpiration
  - titre: "Enable Remote Desktop on your PC"
    organisme: Microsoft
    version: "page"
    date: 2025-06-18
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remotepc/remote-desktop-allow-access
  - titre: "Extensible Authentication Protocol (EAP) for network access in Windows"
    organisme: Microsoft
    version: "page"
    date: 2025-07-09
    url: https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/network-access
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AD CS en pratique : certificats RDP et 802.1X

## L'essentiel en 3 lignes
- Un certificat interne supprime l'alerte de Bureau à distance et authentifie les **machines** sur le réseau.
- Dans les deux cas : un modèle dédié, un groupe, une GPO, puis un renouvellement sans intervention.
- En 802.1X, le client doit **vérifier le certificat du serveur RADIUS**.

## Fonctionnement
Prérequis : [[Architecture_et_installation_AD_CS]] et [[Modeles_et_inscription_automatique_AD_CS]].

### Les définitions à connaître

- **RDP** : protocole du Bureau à distance ([[RDP_fonctionnement]]). Le serveur y présente un certificat, comme un site web.
- **Certificat autosigné** : signé par le serveur lui-même. Windows en emploie un par défaut pour RDP [S9] : il chiffre, mais ne prouve rien.
- **NLA** (*Network Level Authentication*) : l'utilisateur s'authentifie **avant** l'ouverture de la session [S11].
- **802.1X** : contrôle d'accès au réseau : la prise ou la borne reste fermée tant que l'on n'est pas authentifié.
- **EAP-TLS** : authentification par certificat **des deux côtés** [S12], sans mot de passe.
- **RADIUS** : service qui décide. **NPS** est celui de Microsoft.

**Ce que prouve chaque certificat** : les deux usages de cette fiche vont en sens inverse.

| | RDP | 802.1X |
|---|---|---|
| Qui présente ? | Le **serveur** | La **machine cliente**, et le serveur RADIUS |
| Qui vérifie ? | Le poste qui se connecte | Le serveur RADIUS, et la machine |
| Ce que l'on évite | Un faux serveur, qui capte la session | Une machine inconnue sur le réseau, un faux point d'accès |

**Pourquoi l'alerte RDP est importante** : elle dit « je ne peux pas vérifier à qui je parle ». Un utilisateur habitué à cliquer *Oui* cliquera aussi le jour où le serveur est faux. Supprimer l'alerte par un vrai certificat, ce n'est pas du confort : c'est lui **redonner un sens**.

### Certificats RDP

**But** : les connexions Bureau à distance vers les serveurs du domaine présentent un certificat émis par l'AC (fin de l'alerte « identité de l'ordinateur distant »), avec renouvellement automatique.

#### Modèle « Accès RDP »

1. Dupliquer le modèle **Ordinateur**.
2. **Général** : nom complet *Accès RDP - Certificat* → nom du modèle `AccesRDP-Certificat` (sans espace ni accent — **à noter**, utilisé par la GPO).
3. **Extensions** → *Stratégies d'application* → *Modifier* → *Ajouter* → **Nouveau** : nom `Certificat RDP`, OID **`1.3.6.1.4.1.311.54.1.2`** (*Remote Desktop Authentication*).

4. Supprimer *Authentification du client* et *Authentification du serveur* : **seule** la stratégie RDP doit rester [S3].

5. **Sécurité** : groupe d'ordinateurs dédié (ex. `GG-RDP-Cert`, contenant les serveurs) → **Lecture + Inscription**, et **surtout pas *Inscription automatique*** [S3]. C'est le service de configuration du Bureau à distance qui demande et renouvelle ce certificat, et donne à *Service réseau* l'accès à la clé. Avec l'inscription automatique, l'ancien certificat est archivé au renouvellement et les connexions échouent. Les contrôleurs de domaine ne font pas partie des *Ordinateurs du domaine* : ajoutez-les à part si besoin.

6. Publier le modèle sur l'AC ([[Modeles_et_inscription_automatique_AD_CS]] étape 4).

#### GPO

**Configuration ordinateur** → *Stratégies* → *Modèles d'administration* → *Composants Windows* → *Services Bureau à distance* → *Hôte de la session Bureau à distance* → **Sécurité** :

| Paramètre | Valeur |
|---|---|
| **Modèle de certificat d'authentification serveur** | Activé → `AccesRDP-Certificat` : le **nom du modèle**, jamais son nom complet, sinon un nouveau certificat est demandé à chaque application de la GPO [S3] |
| **Nécessite l'utilisation d'une couche de sécurité spécifique pour les connexions distantes (RDP)** | Activé → **SSL** |
| *Exiger l'authentification utilisateur pour les connexions à distance à l'aide de l'authentification au niveau du réseau* | Activé (NLA) |

> **À noter** : l'option « **SSL** » signifie « **TLS** » ; elle ne force **pas** TLS 1.0 — la version négociée est la plus haute supportée par les deux côtés (TLS 1.2 sur un système à jour). Désactiver TLS 1.0/1.1 au niveau de Schannel.

Lier la GPO à l'OU des serveurs.

#### Vérifier

- **Avant** : cadenas RDP → « identité vérifiée en utilisant **Kerberos** ».
- **Après** (certificat émis, visible dans `certlm.msc` et dans *Certificats délivrés* de l'AC) : « identité vérifiée en utilisant **un certificat de serveur et Kerberos** ».

- Depuis une machine **hors domaine**, l'alerte persiste tant que la **racine** n'y est pas importée ([[Architecture_et_installation_AD_CS]]).

```powershell
# Empreinte du certificat utilisé par RDP
Get-CimInstance -Namespace root\cimv2\TerminalServices -ClassName Win32_TSGeneralSetting | Select-Object TerminalName, SSLCertificateSHA1Hash
```

### Certificat RDP pour un prestataire externe (poste hors domaine)

**But** : un prestataire se connecte par VPN à un serveur, depuis un poste qui n'est **pas** dans le domaine, sans alerte de certificat, et sans qu'aucune clé privée ne sorte du serveur.

Exemple : serveur `srv01.domaine.local`, modèle `RDPAuth`. *(Si le modèle `AccesRDP-Certificat` décrit plus haut existe déjà, il convient : reprenez son nom dans la GPO et passez l'étape 1, après avoir contrôlé le nom DNS et l'export de clé.)*

**Pourquoi le poste externe affiche une alerte.** Pour accepter le certificat du serveur, il doit réussir trois contrôles. Dans le domaine, tout est fourni d'office ; dehors, rien ne l'est.

| Contrôle | Question posée | Ce qui manque hors domaine | Étape |
|---|---|---|---|
| **Confiance** | L'AC qui a signé est-elle dans mes racines approuvées ? | Le certificat de l'AC racine | 3 et 4 |
| **Révocation** | Le certificat a-t-il été annulé ? | Un accès à la liste de révocation | 0 |
| **Nom** | Le nom demandé est-il celui du certificat ? | La résolution du nom complet | 5 |

```mermaid
flowchart LR
    AC["AC"] -->|délivre| S["srv01<br/>certificat + clé privée"]
    AC -->|".cer public<br/>+ empreinte à part"| P["Poste du<br/>prestataire"]
    AC -->|publie la CRL<br/>en HTTP| P
    P -->|"VPN, puis RDP<br/>nom complet"| S
```

#### 0. Prérequis : la liste de révocation (CRL)

- **CRL** (*Certificate Revocation List*) : liste signée par l'AC des certificats annulés avant leur fin ([[Revocation_CRL_et_OCSP]]).
- **CDP** (*CRL Distribution Point*) : adresse de cette liste, écrite **dans** chaque certificat au moment de l'émission.

Un poste hors domaine n'accède généralement pas à la CRL publiée en LDAP. Sur l'AC, dans `certsrv.msc` > Propriétés de l'AC > **Extensions**, vérifiez qu'une URL **HTTP** accessible au prestataire (via le VPN) figure dans les points de distribution (CDP) et qu'elle est incluse dans les certificats émis : c'est la case « Inclure dans l'extension CDP des certificats émis » [S5]. Faites-le **avant** d'émettre le certificat : l'adresse est figée à l'émission, un certificat déjà délivré garde l'ancienne.

S'il existe une AC intermédiaire, son propre certificat est contrôlé de la même façon : la CRL de la **racine** doit elle aussi être joignable en HTTP.

#### 1. Créer le modèle (sur l'AC)

1. Ouvrez `certtmpl.msc` et dupliquez le modèle **Ordinateur**.
2. **Général** : nom complet et nom du modèle `RDPAuth`.
3. **Traitement de la demande** : ne cochez pas l'exportation de la clé privée.
4. **Nom du sujet** : construit à partir d'Active Directory, avec le **nom DNS** inclus.
5. **Extensions > Stratégies d'application** : remplacez les stratégies existantes par une nouvelle, « Authentification Bureau à distance », OID `1.3.6.1.4.1.311.54.1.2` [S3].
6. **Sécurité** : accordez **Lecture** et **Inscription** au groupe contenant les serveurs concernés. **Pas** d'*Inscription automatique*, pour la raison donnée plus haut [S3].
7. Dans `certsrv.msc` : **Modèles de certificats > Nouveau > Modèle de certificat à délivrer > RDPAuth**.

> **Pourquoi ces réglages** : la clé non exportable reste sur le serveur ; le nom DNS est ce que le poste comparera au nom tapé ; l'OID limite le certificat au Bureau à distance, il ne peut donc pas servir à un site web.

> Un serveur qui vient d'être ajouté au groupe doit **redémarrer** pour que son appartenance soit prise en compte (avis).

#### 2. Délivrer et appliquer le certificat au serveur

Créez une GPO liée à l'OU des serveurs :

`Configuration ordinateur > Stratégies > Modèles d'administration > Composants Windows > Services Bureau à distance > Hôte de session Bureau à distance > Sécurité`

Activez **Modèle de certificat d'authentification serveur** avec la valeur `RDPAuth`. Puis, sur le serveur :

```powershell
gpupdate /force
Restart-Service TermService -Force   # coupe les sessions RDP en cours
Get-CimInstance -Namespace root\cimv2\TerminalServices -ClassName Win32_TSGeneralSetting |
  Select-Object SSLCertificateSHA1Hash
```

L'empreinte affichée doit être celle du nouveau certificat (visible dans `certlm.msc` > Personnel). C'est bien cette propriété qui désigne le certificat utilisé par l'écouteur RDP [S9].

> **Si l'empreinte n'a pas changé** : la demande est faite par le service *Configuration des services Bureau à distance* (`SessionEnv`), pas par `TermService` [S3]. Relancez-le avec `Restart-Service SessionEnv`, puis cherchez un refus dans **Demandes ayant échoué** de `certsrv.msc`.

#### 3. Exporter le certificat de l'AC

Sur l'AC racine :

```powershell
certutil -ca.cert C:\Temp\AC-Racine.cer
certutil -dump C:\Temp\AC-Racine.cer   # relevez l'empreinte
```

`-ca.cert` récupère le certificat de l'AC, sans sa clé privée [S6]. S'il existe une AC intermédiaire, exportez aussi son certificat (même commande, exécutée sur elle).

Envoyez le ou les `.cer` au prestataire et communiquez l'empreinte **par un autre canal**. Aucun PFX.

| Fichier | Contient | À envoyer ? |
|---|---|---|
| `.cer` | Le certificat, donc la clé **publique** seulement | Oui |
| `.pfx` | Le certificat **et la clé privée** | **Jamais** : il permettrait de se faire passer pour le serveur ou pour l'AC |

> 🔒 Si le prestataire demande « le PFX », il demande le mauvais fichier : pour faire confiance au serveur, le `.cer` de l'AC suffit. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? », qui explique aussi quoi faire si un PFX est déjà parti.

> **Pourquoi un autre canal** : un `.cer` n'est pas secret, mais il peut être **remplacé** en route. Celui qui modifie le courriel modifierait aussi l'empreinte écrite dedans. Donnez-la par téléphone, à un numéro déjà connu.

#### 4. Installer sur le poste du prestataire

Il vérifie l'empreinte (`certutil -dump C:\Temp\AC-Racine.cer`), puis exécute dans PowerShell **en administrateur** [S7] :

```powershell
Import-Certificate -FilePath C:\Temp\AC-Racine.cer -CertStoreLocation Cert:\LocalMachine\Root
# Seulement s'il y a une intermédiaire :
Import-Certificate -FilePath C:\Temp\AC-Inter.cer -CertStoreLocation Cert:\LocalMachine\CA
```

- `Root` : *Autorités de certification racines de confiance*. Tout ce qui y remonte est accepté.
- `CA` : *Autorités intermédiaires*. Ce magasin aide à **reconstituer la chaîne** ; il ne donne pas la confiance à lui seul ([[Magasins_de_confiance_par_systeme]]).

En approuvant votre racine, son poste fait confiance aux certificats émis par votre AC : son service informatique doit être d'accord. Cela vaut pour **tous** ces certificats, pas seulement celui de `srv01`, et pour tous les utilisateurs du poste. Prévoyez le retrait à la fin de la mission (avis).

#### 5. Se connecter

1. Il monte le VPN.
2. Il vérifie que le nom se résout : `Resolve-DnsName srv01.domaine.local`
3. Il lance `mstsc /v:srv01.domaine.local` (le nom complet, pas l'adresse IP) [S8].
4. Il s'authentifie avec `DOMAINE\compte_presta`.

Prévoyez un compte nominatif, avec une date d'expiration, membre du groupe **Utilisateurs du Bureau à distance** du seul serveur concerné. La date se fixe avec `Set-ADAccountExpiration` [S10] :

```powershell
Set-ADAccountExpiration -Identity compte_presta -DateTime "2027-03-31"
```

#### Si une alerte persiste

| Alerte | Cause probable | Contrôle |
|---|---|---|
| Autorité non approuvée | Racine absente, ou importée dans le magasin de l'utilisateur ou d'une autre AC | `Get-ChildItem Cert:\LocalMachine\Root`, comparer l'empreinte |
| Révocation impossible à vérifier | URL de la CRL en LDAP seulement, ou bloquée par le VPN | Enregistrer le certificat reçu en `srv01.cer`, puis `certutil -verify -urlfetch srv01.cer` sur le poste externe |
| Nom différent | Connexion par adresse IP, nom court ou alias DNS | Relancer avec le nom complet |
| Certificat autosigné affiché | La GPO n'est pas appliquée, ou l'émission a échoué | `gpresult /r` sur le serveur, puis étape 2 |

> **Limite** : ce certificat prouve l'identité du **serveur**. Il n'authentifie pas le prestataire et ne restreint pas ses droits : c'est le rôle du compte, du VPN et de l'[[Authentification_multifacteur]].

*Procédure fournie par l'auteur, contrôlée sur la documentation de Microsoft pour l'OID, l'inscription, la CDP, les commandes et l'empreinte de l'écouteur ; non rejouée ici (point signalé en fin d'exercice).*

### Authentification 802.1X des ordinateurs (EAP-TLS / NPS)

**Problème** : avec un certificat **utilisateur**, la connexion réseau (Wi-Fi / filaire 802.1X) n'est établie qu'**après** l'ouverture de session → scripts GPO de démarrage et prise en main à distance impossibles sur une session fermée.
**Solution** : un certificat **ordinateur** → la machine s'authentifie dès l'**écran de verrouillage**.

**Le dialogue, étape par étape** :

```mermaid
sequenceDiagram
    participant P as Poste
    participant B as Borne ou commutateur
    participant N as NPS (RADIUS)
    P->>B: Je veux entrer
    Note over B: Seul EAP passe
    B->>N: Relaie
    N->>P: Certificat du serveur NPS
    Note over P: Racine et nom attendus ?
    P->>N: Certificat du poste + preuve de la clé
    Note over N: Chaîne, révocation, compte, groupe
    N->>B: Accepté (et réseau virtuel)
    B->>P: Port ouvert
```

- **La borne ne décide rien** : elle transmet. Elle n'a besoin d'aucun certificat.
- **« Preuve de la clé »** : le poste signe l'échange. Copier le certificat d'un poste ne suffit donc pas ; il faut sa clé privée, qui n'est pas exportable.
- **Côté poste, deux contrôles** : la racine **et** le nom du serveur, deux réglages distincts du profil Windows [S12]. Avec la racine seule, tout serveur de l'entreprise possédant un certificat pourrait jouer le rôle de RADIUS.

> 🔒 **Que partager ?** Les postes reçoivent le `.cer` de la racine. Chaque poste garde **sa** clé. Un même PFX déployé sur tous les postes ruinerait le principe : on ne pourrait plus en exclure un seul.

#### Modèle « Workstation_Auth_EAP-TLS »

1. Dupliquer **Authentification de station de travail** (*Workstation Authentication*).
2. **Compatibilité** : versions récentes ; **Général** : nom `Workstation_Auth_EAP-TLS` ; **Chiffrement** : taille de clé ≥ 3072.
3. **Sécurité** : **Ordinateurs du domaine** (ou un groupe dédié) → **Inscription + Inscription automatique** (ici, elle convient). Le certificat doit porter l'usage *Authentification du client* [S4].

4. Publier le modèle sur l'AC.

#### Stratégie réseau NPS (serveur RADIUS Microsoft)

Console **Serveur NPS** → *Stratégies* → *Stratégies réseau* → **Nouveau** :
1. Nom de la stratégie ; **Conditions** → *Ajouter* → **Groupes d'ordinateurs** → *Ordinateurs du domaine* (ou groupe dédié).
2. **Accès accordé**.
3. Méthode d'authentification : type EAP **Microsoft : Carte à puce ou autre certificat** → *Modifier* → choisir le **certificat du serveur NPS**. Son **sujet ne doit pas être vide**, sinon NPS ne le propose pas [S4].

4. Terminer. (Installation de NPS et configuration des points d'accès / commutateurs RADIUS : hors de ce guide.)

#### Déploiement des certificats

- **Manuel** : `certlm.msc` → *Personnel* → *Demander un nouveau certificat* → *Stratégie d'inscription à Active Directory* → `Workstation_Auth_EAP-TLS` → **Inscription**.
- **Automatique** : GPO d'inscription automatique ([[Modeles_et_inscription_automatique_AD_CS]]) sur les ordinateurs → `gpupdate`.
- **Côté client** : profil Wi-Fi / filaire (GPO *Stratégies de réseau sans fil / câblé*) en **EAP-TLS**, mode d'authentification **Authentification de l'ordinateur**, en **validant le certificat du serveur NPS** (sinon un faux point d'accès peut usurper le réseau).

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Client qui ne vérifie pas le serveur RADIUS** : un faux point d'accès peut se faire passer pour le réseau.
- **Habitude de cliquer sur l'alerte RDP** : l'homme du milieu passe inaperçu.
- **Modèle ouvert à tous les ordinateurs** sans nécessité.
- **Envoi d'un PFX à un tiers** : la clé privée sort du serveur, et avec elle son identité.
- **Racine importée sans vérifier l'empreinte** : le poste ferait confiance à l'AC d'un attaquant.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer l'inscription automatique par GPO | Essentiel | Recommandation | [S1] |
| Valider le certificat du serveur RADIUS sur chaque client | Essentiel | Avis | — |
| Exiger l'authentification au niveau du réseau (NLA) pour RDP | Essentiel | Avis | — |
| Ne pas activer l'inscription automatique sur le modèle RDP | Essentiel | Recommandation | [S3] |
| Publier la CRL sur une URL HTTP joignable par les postes hors domaine | Essentiel | Avis | — |
| Ne transmettre que des `.cer`, et l'empreinte par un autre canal | Essentiel | Avis | — |
| Compte de prestataire nominatif, à date d'expiration, limité au serveur concerné | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : domaine de test, un serveur et un poste, sans lien avec un réseau réel.

1. Appliquez la partie RDP à un seul serveur de test, puis comparez l'information de sécurité de la connexion avant et après.
2. Supprimez le certificat du serveur, lancez `gpupdate /force` : revient-il seul ? Qui l'a demandé ?
3. Pour 802.1X, importez une racine différente côté client : la connexion doit **échouer**.
4. Depuis un poste de test **hors domaine**, connectez-vous à `srv01` avant puis après l'import de la racine, puis par adresse IP : quelle alerte apparaît dans chaque cas ?

**À VÉRIFIER** : procédure et exercice non exécutés (aucun Windows Server de test disponible). Le libellé français des écrans n'a pas pu être contrôlé.

### Exercice 2 : les trois contrôles du poste externe, sans Windows

```bash
cd "$(mktemp -d)"; export MSYS_NO_PATHCONV=1; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
for a in ac autre; do openssl req -x509 $EC -keyout $a.key -out $a.crt -days 3650 -subj "/CN=AC $a" 2>/dev/null; done
openssl req -new $EC -keyout srv.key -out srv.csr -subj "/CN=srv01.domaine.local" 2>/dev/null
printf 'subjectAltName=DNS:srv01.domaine.local\nextendedKeyUsage=1.3.6.1.4.1.311.54.1.2\n' > ext
openssl x509 -req -in srv.csr -CA ac.crt -CAkey ac.key -days 365 -extfile ext -out srv.crt 2>/dev/null
: > db; echo 01 > n; printf '[ca]\ndefault_ca=d\n[d]\ndatabase=db\ncrlnumber=n\ndefault_md=sha384\n' > c
liste() { openssl ca -config c -gencrl -keyfile ac.key -cert ac.crt -crldays 7 -out ac.crl 2>/dev/null; }; liste
v() { openssl verify "$@" srv.crt 2>&1 | grep -oE "OK$|error .*" | head -1; }
R="-CAfile ac.crt -crl_check -CRLfile ac.crl"
echo "racine absente        : $(v -CAfile autre.crt)"
echo "CRL injoignable       : $(v -CAfile ac.crt -crl_check)"
echo "adresse IP            : $(v $R -verify_ip 10.0.0.5)"
echo "nom court             : $(v $R -verify_hostname srv01)"
echo "nom complet           : $(v $R -verify_hostname srv01.domaine.local)"
openssl ca -config c -keyfile ac.key -cert ac.crt -revoke srv.crt 2>/dev/null; liste
echo "après révocation      : $(v $R -verify_hostname srv01.domaine.local)"
echo "comme serveur web     : $(v -CAfile ac.crt -purpose sslserver)"
```

5. Associez chaque ligne à une étape de la procédure du prestataire (0 à 5).
6. La dernière ligne échoue alors que le certificat est bon : quel réglage du modèle en est la cause ? Est-ce un défaut ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5. Il reproduit les contrôles, pas l'affichage de Windows.

## Fiches liées
- [[Modeles_et_inscription_automatique_AD_CS]]
- [[Wi_Fi_WPA2_WPA3_802_1X]]
- [[GPO_de_securite]]
- [[Cycle_de_vie_des_certificats]]
- [[Revocation_CRL_et_OCSP]]
- [[Magasins_de_confiance_par_systeme]]

## Sources
- [S1] *Configure certificate auto-enrollment*, Microsoft, version page, 2025-05-30 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-server-certificate-auto-enrollment
- [S2] *Certificate template concepts*, Microsoft, version page, 2024-02-18 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
- [S3] *Remote Desktop Services enrolling for TLS certificate from an Enterprise CA*, Microsoft (Ask the Directory Services Team), version article, 2024-08-19 — https://techcommunity.microsoft.com/blog/askds/remote-desktop-services-enrolling-for-tls-certificate-from-an-enterprise-ca/4137437
- [S4] *Configure certificate templates for PEAP and EAP requirements (NPS)*, Microsoft, version page, 2025-01-16 — https://learn.microsoft.com/en-us/windows-server/networking/technologies/nps/nps-manage-cert-requirements
- [S5] *Configure the CDP and AIA Extensions on CA1*, Microsoft, version page, 2018-07-26 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-the-cdp-and-aia-extensions-on-ca1
- [S6] *certutil*, Microsoft, version page, 2025-05-01 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
- [S7] *Import-Certificate (pki)*, Microsoft, version page, 2016-12-20 — https://learn.microsoft.com/en-us/powershell/module/pki/import-certificate
- [S8] *mstsc*, Microsoft, version page, 2022-10-19 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mstsc
- [S9] *Remote Desktop listener certificate configurations*, Microsoft, version page, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/remote/remote-desktop-listener-certificate-configurations
- [S10] *Set-ADAccountExpiration (ActiveDirectory)*, Microsoft, version page, 2016-12-27 — https://learn.microsoft.com/en-us/powershell/module/activedirectory/set-adaccountexpiration
- [S11] *Enable Remote Desktop on your PC*, Microsoft, version page, 2025-06-18 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remotepc/remote-desktop-allow-access
- [S12] *Extensible Authentication Protocol (EAP) for network access in Windows*, Microsoft, version page, 2025-07-09 — https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/network-access
