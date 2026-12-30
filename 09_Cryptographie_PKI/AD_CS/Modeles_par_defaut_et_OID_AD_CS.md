---
id: SAV-09-039
titre: AD CS - modèles par défaut et OID
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Renforcé
public: expert
statut: À vérifier
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Certificate template concepts"
    organisme: Microsoft
    version: "page"
    date: 2024-02-18
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
  - titre: "Prepare the CAPolicy.inf file"
    organisme: Microsoft
    version: "page"
    date: 2023-01-11
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/prepare-the-capolicy-inf-file
  - titre: "[MS-CRTD] Appendix A - Product Behavior"
    organisme: Microsoft
    version: "page"
    date: 2026-08-24
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-crtd/b117a8df-469f-441c-8015-da8674defe64
  - titre: "Windows Hello for Business on-premises certificate trust deployment guide"
    organisme: Microsoft
    version: "page"
    date: 2025-02-25
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/on-premises-cert-trust
  - titre: "[MS-CRTD] msPKI-Template-Schema-Version Attribute"
    organisme: Microsoft
    version: "page"
    date: 2025-04-07
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-crtd/bf5bd40c-0d4d-44bd-870e-8a6bdea3ca88
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AD CS : modèles par défaut et OID

## L'essentiel en 3 lignes
- Un modèle définit **qui** peut demander **quel** certificat, pour **quel usage**.
- Les modèles de version 1 ne se modifient presque pas : on les **duplique**.
- Dépubliez tout ce qui ne sert pas : chaque modèle publié est une porte.

## Fonctionnement
Fiche de référence, à garder ouverte pendant la configuration décrite dans [[Modeles_et_inscription_automatique_AD_CS]].

### Annexe — Modèles de certificats par défaut et OID

> **Deux sortes d'OID** :
> 1. **OID d'usage (EKU / « stratégies d'application »)** — universels, ils définissent à quoi sert le certificat (onglet *Extensions* d'un modèle). Ce sont ceux des tableaux ci-dessous.
> 2. **OID propre à chaque modèle** (`msPKI-Cert-Template-OID`, forme `1.3.6.1.4.1.311.21.8.xxxxxxx.….n`) — **généré par forêt AD**, donc pas de liste universelle : voir la commande plus bas.
>
> **Légende** : **V** = version de schéma (V1 = Windows 2000, **non modifiable** → dupliquer ; V2 = 2003 ; V3 = 2008/CNG ; V4 = 2012+) · **Publié** ✅ = publié automatiquement sur une AC d'entreprise à l'installation · **Sujet « demande »** = le demandeur fournit les noms (sujet / SAN).
> Les noms affichés en français peuvent légèrement varier selon la version de Windows Server ; le **nom technique** est celui à utiliser dans `certreq`, `Get-Certificate` ou une GPO.
>
> **Contrôle du 2026-12-26** : version et usages des 33 modèles comparés un à un à la spécification de Microsoft [S3], sans écart. Les OID ont aussi été relus avec Windows 11.

#### Qu'est-ce qu'un OID ?

**Définition** : un **OID** (*Object Identifier*) est un nom écrit en nombres, unique au monde. Chaque nombre descend d'un niveau dans un arbre, et chaque branche appartient à quelqu'un, qui la découpe à sa guise.

```mermaid
flowchart LR
    A["1.3.6.1<br/>Internet"] --> B["5.5.7.3<br/>usages standard"]
    A --> C["4.1<br/>entreprises"]
    B --> D[".1 serveur<br/>.2 client<br/>.3 code"]
    C --> E["311<br/>Microsoft"]
    E --> F["54.1.2 RDP<br/>20.2.2 carte à puce"]
```

**Pourquoi des nombres ?** Un nom affiché change avec la langue de Windows. `1.3.6.1.5.5.7.3.1` signifie « authentification du serveur » en français comme en japonais. Dans un script ou un audit, comparez donc toujours l'OID, jamais le libellé.

**Comment lire les tableaux** : les OID qui commencent par `1.3.6.1.5.5.7.3` sont compris par **tous** les logiciels. Ceux de `1.3.6.1.4.1.311` viennent de Microsoft : un serveur Linux ne saura pas quoi en faire.

**Comment un usage est appliqué**

| Ce que contient le certificat | Interprétation |
|---|---|
| Une liste d'usages | **Seulement** ceux-là |
| L'usage « tous » (`2.5.29.37.0`) | Tout |
| **Aucune** liste | **Tout** : l'absence n'est pas une interdiction |

La dernière ligne surprend toujours. Un modèle dont on a vidé la liste des usages n'est pas « neutre » : c'est le **plus** permissif. C'est le cas ESC2 ([[Durcissement_AD_CS]]).

**Et les versions de schéma ?** Elles disent ce que le modèle **sait** exprimer : V1, seuls les droits se règlent ; V2, réglages complets et inscription automatique ; V3, algorithmes plus récents (*Suite B*) [S1]. La spécification admet aussi la valeur 4 [S5] ; ses apports précis restent **À VÉRIFIER**. Un V1 ne se modifie pas, mais sa copie, elle, se règle : c'est **la** raison de la règle « ne pas modifier, dupliquer ».

#### Ordinateurs et serveurs

| Nom technique | Nom affiché (FR) | V | Publié | Usages → OID | Remarque |
|---|---|---|---|---|---|
| `Machine` | Ordinateur | 1 | ✅ | Authentification client `1.3.6.1.5.5.7.3.2` · Authentification serveur `1.3.6.1.5.5.7.3.1` | Base du modèle RDP ([[Certificats_RDP_et_802_1X_avec_AD_CS]]) |
| `WebServer` | Serveur Web | 1 | ✅ | Authentification serveur `1.3.6.1.5.5.7.3.1` | Sujet « demande » → dupliquer et restreindre |
| `Workstation` | Authentification de station de travail | 2 | | Authentification client `1.3.6.1.5.5.7.3.2` | Base du 802.1X ordinateur ([[Certificats_RDP_et_802_1X_avec_AD_CS]]) |
| `RASAndIASServer` | Serveur RAS et IAS | 2 | | Client `1.3.6.1.5.5.7.3.2` · Serveur `1.3.6.1.5.5.7.3.1` | VPN, NPS / RADIUS |
| `IPSECIntermediateOnline` | IPSec | 1 | | IKE IPsec intermédiaire `1.3.6.1.5.5.8.2.2` | |
| `IPSECIntermediateOffline` | IPSec (demande hors connexion) | 1 | | IKE IPsec intermédiaire `1.3.6.1.5.5.8.2.2` | Sujet « demande » |
| `OfflineRouter` | Routeur (demande hors connexion) | 1 | | Authentification client `1.3.6.1.5.5.7.3.2` | Équipements réseau |

#### Contrôleurs de domaine

| Nom technique | Nom affiché (FR) | V | Publié | Usages → OID | Remarque |
|---|---|---|---|---|---|
| `DomainController` | Contrôleur de domaine | 1 | ✅ | Client `1.3.6.1.5.5.7.3.2` · Serveur `1.3.6.1.5.5.7.3.1` | Ancien : remplacer par les deux suivants |
| `DomainControllerAuthentication` | Authentification du contrôleur de domaine | 2 | ✅ | Client · Serveur · Ouverture de session par carte à puce `1.3.6.1.4.1.311.20.2.2` | |
| `KerberosAuthentication` | Authentification Kerberos | 2 | ✅ | Client · Serveur · Carte à puce `1.3.6.1.4.1.311.20.2.2` · **Authentification KDC `1.3.6.1.5.2.3.5`** | **Référence pour les DC** [S4], active LDAPS ([[LDAPS_sur_Active_Directory]]) |
| `DirectoryEmailReplication` | Réplication de la messagerie de l'annuaire | 2 | ✅ | Réplication de messagerie du service d'annuaire `1.3.6.1.4.1.311.21.19` | Rarement utile |

#### Utilisateurs

| Nom technique | Nom affiché (FR) | V | Publié | Usages → OID | Remarque |
|---|---|---|---|---|---|
| `User` | Utilisateur | 1 | ✅ | EFS `1.3.6.1.4.1.311.10.3.4` · Messagerie sécurisée `1.3.6.1.5.5.7.3.4` · Client `1.3.6.1.5.5.7.3.2` | |
| `UserSignature` | Signature utilisateur uniquement | 1 | | Messagerie sécurisée `1.3.6.1.5.5.7.3.4` · Client `1.3.6.1.5.5.7.3.2` | |
| `EFS` | EFS de base | 1 | ✅ | EFS `1.3.6.1.4.1.311.10.3.4` | |
| `ClientAuth` | Session authentifiée | 1 | | Client `1.3.6.1.5.5.7.3.2` | |
| `SmartcardLogon` | Ouverture de session par carte à puce | 1 | | Client · Carte à puce `1.3.6.1.4.1.311.20.2.2` | |
| `SmartcardUser` | Utilisateur de carte à puce | 1 | | Messagerie `1.3.6.1.5.5.7.3.4` · Client · Carte à puce `1.3.6.1.4.1.311.20.2.2` | |
| `Administrator` | Administrateur | 1 | ✅ | Signature de liste d'approbation `1.3.6.1.4.1.311.10.3.1` · EFS · Messagerie · Client | Large panoplie d'EKU : ne pas laisser ouvert |
| `CodeSigning` | Signature du code | 1 | | Signature du code `1.3.6.1.5.5.7.3.3` | Base de la signature PowerShell ([[Signer_des_scripts_PowerShell]]) |
| `ExchangeUser` / `ExchangeUserSignature` | Utilisateur Exchange / Signature Exchange uniquement | 1 | | Messagerie sécurisée `1.3.6.1.5.5.7.3.4` | Hérités d'Exchange |

#### Autorités, services PKI et agents

| Nom technique | Nom affiché (FR) | V | Publié | Usages → OID | Remarque |
|---|---|---|---|---|---|
| `CA` | Autorité de certification racine | 1 | | *Aucun EKU = tous usages* | Usage interne de l'AC |
| `SubCA` | Autorité de certification secondaire | 1 | ✅ | *Aucun EKU = tous usages* | ⚠️ Très sensible : jamais ouvert à l'inscription |
| `CrossCA` | Autorité de certification croisée | 2 | | *Aucun EKU* (politique de qualification) | Certification croisée |
| `CAExchange` | Échange d'autorité de certification | 2 | | Archivage de clé privée `1.3.6.1.4.1.311.21.5` | Utilisé automatiquement par l'AC |
| `OCSPResponseSigning` | Signature de la réponse OCSP | 3 | | Signature OCSP `1.3.6.1.5.5.7.3.9` | [[Revocation_CRL_et_OCSP]]|
| `KeyRecoveryAgent` | Agent de récupération de clé | 2 | | Agent de récupération de clé `1.3.6.1.4.1.311.21.6` | [[Exploitation_et_sauvegarde_AD_CS]] |
| `EFSRecovery` | Agent de récupération EFS | 1 | ✅ | Récupération de fichiers `1.3.6.1.4.1.311.10.3.4.1` | |
| `CTLSigning` | Signature de liste d'approbation | 1 | | Signature de liste d'approbation `1.3.6.1.4.1.311.10.3.1` | |
| `EnrollmentAgent` | Agent d'inscription | 1 | | Agent de demande de certificat `1.3.6.1.4.1.311.20.2.1` | ⚠️ Demande **au nom d'autrui** (ESC3) |
| `MachineEnrollmentAgent` | Agent d'inscription (ordinateur) | 1 | | Agent de demande de certificat `1.3.6.1.4.1.311.20.2.1` | ⚠️ ESC3 |
| `EnrollmentAgentOffline` | Agent d'inscription Exchange (demande hors connexion) | 1 | | Agent de demande de certificat `1.3.6.1.4.1.311.20.2.1` | ⚠️ ESC3 + sujet « demande » |
| `CEPEncryption` | Chiffrement CEP | 1 | | Agent de demande de certificat `1.3.6.1.4.1.311.20.2.1` | NDES / SCEP |

#### Lister les modèles et leurs OID dans votre forêt

```powershell
# Tous les modèles : nom, OID du modèle, version de schéma, EKU
$cfg = (Get-ADRootDSE).configurationNamingContext
Get-ADObject -SearchBase "CN=Certificate Templates,CN=Public Key Services,CN=Services,$cfg" -Filter * `
  -Properties msPKI-Cert-Template-OID, msPKI-Template-Schema-Version, pKIExtendedKeyUsage, displayName |
  Sort-Object Name |
  Select-Object Name, displayName, msPKI-Cert-Template-OID, msPKI-Template-Schema-Version,
    @{n='EKU';e={$_.pKIExtendedKeyUsage -join ', '}} | Format-Table -AutoSize

certutil -template                                   # tous les modèles présents dans AD
certutil -v -template KerberosAuthentication | findstr /i "msPKI-Cert-Template-OID pKIExtendedKeyUsage"
certutil -catemplates                                # modèles PUBLIÉS sur l'AC locale
Get-CATemplate                                       # idem (module ADCSAdministration, sur l'AC)
certutil -dump .\cert.cer | findstr /i "Template 1.3.6"   # modèle et EKU d'un certificat émis
```
Consoles : `certtmpl.msc` (gestion des modèles) · `certsrv.msc` → *Modèles de certificats* (modèles publiés).

#### Autres OID d'usage utiles (modèles personnalisés)

| Usage | OID |
|---|---|
| Authentification Bureau à distance (RDP) | `1.3.6.1.4.1.311.54.1.2` |
| Horodatage | `1.3.6.1.5.5.7.3.8` |
| Signature de document | `1.3.6.1.4.1.311.10.3.12` |
| Récupération de clé | `1.3.6.1.4.1.311.10.3.11` |
| IPsec système terminal / tunnel / utilisateur | `1.3.6.1.5.5.7.3.5` / `.6` / `.7` |
| **Tous usages (Any Purpose)** ⚠️ ESC2 | `2.5.29.37.0` |

#### Extensions posées par AD CS dans les certificats

| Extension | OID |
|---|---|
| Nom du modèle de certificat (modèles V1) | `1.3.6.1.4.1.311.20.2` |
| Informations du modèle de certificat (V2+ : OID + version du modèle) | `1.3.6.1.4.1.311.21.7` |
| Stratégies d'application (équivalent Microsoft des EKU) | `1.3.6.1.4.1.311.21.10` |
| **SID du compte (mapping fort, KB5014754)** | `1.3.6.1.4.1.311.25.2` |
| Version de l'autorité de certification | `1.3.6.1.4.1.311.21.1` |

#### À retenir
- **Ne jamais modifier un modèle par défaut** : le dupliquer, en compatibilité la plus récente possible (V2–V4 : KSP, SHA-256, ECDSA) — voir [[Modeles_et_inscription_automatique_AD_CS]].
- **Dépublier les modèles inutiles**, ou installer l'AC avec `LoadDefaultTemplates=0` (`CAPolicy.inf`, [[Exploitation_et_sauvegarde_AD_CS]]) : les modèles publiés par défaut élargissent la surface d'attaque.
- **Modèles V1 avec sujet « demande »** (Serveur Web, IPSec hors connexion, Agent d'inscription hors connexion…) : visés par **ESC15** (CVE-2024-49019) → dupliquer en version récente et restreindre l'inscription ([[Durcissement_AD_CS]]).

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Modèle sans usage ou « tous usages »** : utilisable pour s'authentifier.
- **Sujet fourni par le demandeur** : usurpation possible si l'inscription est large ([[Durcissement_AD_CS]]).
- **Agent d'inscription ouvert** : demande au nom d'autrui.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Créer les modèles en copiant un modèle existant | Essentiel | Recommandation | [S1] |
| Ne pas publier les modèles par défaut (`LoadDefaultTemplates=0`) | Renforcé | Recommandation | [S2] |
| Revoir chaque trimestre les modèles publiés et leurs droits | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : autorité d'entreprise de test, sans lien avec un domaine réel.

1. Lancez `certutil -catemplates` sur l'autorité de test : lesquels de ces modèles sont publiés ?
2. Avec la commande « Lister les modèles » ci-dessus, repérez ceux de version 1 et ceux sans EKU.
3. Dépubliez un modèle inutile, puis vérifiez depuis un client qu'il n'est plus proposé.

**À VÉRIFIER** : la colonne « Publié ». Microsoft écrit seulement qu'une **partie** des modèles est publiée à l'installation [S2] ; la liste exacte n'a pas été retrouvée dans une source officielle. Contrôlez-la avec `certutil -catemplates`. Exercice non exécuté (aucun Windows Server de test disponible).

### Exercice 2 : écrire un OID en octets, et tester les usages

```bash
cd "$(mktemp -d)"; export MSYS_NO_PATHCONV=1
cat > oid.py <<'P'
import sys
def coder(oid):
    n = [int(x) for x in oid.split(".")]; s = bytes([40 * n[0] + n[1]])        # les deux premiers tiennent dans un octet
    for v in n[2:]:
        b = [v & 127]                                                          # puis 7 bits utiles par octet
        while v := v >> 7: b.append(v & 127 | 128)                             # bit de tête à 1 : « la suite arrive »
        s += bytes(reversed(b))
    return bytes([6, len(s)]) + s
for o in sys.argv[1:]: print(f"{o:<24} {coder(o).hex(' ')}")
P
python3 oid.py 1.3.6.1.5.5.7.3.1 1.3.6.1.4.1.311.54.1.2 2.5.29.37.0
openssl asn1parse -genstr OID:1.3.6.1.4.1.311.54.1.2 -noout -out o.der; echo "OpenSSL, pour l'OID RDP   $(od -An -tx1 o.der | tr -d '\n')"
EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
openssl req -x509 $EC -keyout ca.key -out ca.crt -days 30 -subj "/CN=Labo AC" 2>/dev/null
essai() { openssl req -new $EC -keyout k -out r -subj "/CN=essai" 2>/dev/null; printf "basicConstraints=CA:FALSE\n$2" > e
  openssl x509 -req -in r -CA ca.crt -CAkey ca.key -days 9 -extfile e -out c.crt 2>/dev/null; printf '%-18s' "$1"
  for p in sslserver sslclient codesign; do openssl verify -CAfile ca.crt -purpose $p c.crt >/dev/null 2>&1 && printf ' %s:oui' $p || printf ' %s:non' $p; done; echo; }
essai "serveur seul" 'extendedKeyUsage=serverAuth\n'
essai "RDP seul" 'extendedKeyUsage=1.3.6.1.4.1.311.54.1.2\n'
essai "aucun usage" ''
```

4. Retrouvez `311` dans les octets de l'OID RDP : `82 37` signifie `2 × 128 + 55`.
5. Le certificat sans usage est refusé pour la signature de code par OpenSSL. Est-ce une raison pour le laisser dans votre autorité ?
6. Quels usages un certificat RDP ne doit-il **pas** avoir ? Pourquoi ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et Python 3.

## Fiches liées
- [[Modeles_et_inscription_automatique_AD_CS]]
- [[Durcissement_AD_CS]]
- [[Architecture_et_installation_AD_CS]]
- [[Types_de_certificats_et_usages]]

## Sources
- [S1] *Certificate template concepts*, Microsoft, version page, 2024-02-18 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
- [S2] *Prepare the CAPolicy.inf file*, Microsoft, version page, 2023-01-11 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/prepare-the-capolicy-inf-file
- [S3] *[MS-CRTD] Appendix A: Product Behavior*, Microsoft, version page, 2026-08-24 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-crtd/b117a8df-469f-441c-8015-da8674defe64
- [S4] *Windows Hello for Business on-premises certificate trust deployment guide*, Microsoft, version page, 2025-02-25 — https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/on-premises-cert-trust
- [S5] *[MS-CRTD] msPKI-Template-Schema-Version Attribute*, Microsoft, version page, 2025-04-07 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-crtd/bf5bd40c-0d4d-44bd-870e-8a6bdea3ca88
