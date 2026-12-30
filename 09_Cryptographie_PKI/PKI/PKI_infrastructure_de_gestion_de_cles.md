---
id: SAV-09-006
titre: Infrastructure de gestion de clés (PKI)
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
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
  - titre: "RFC 6960 - Online Certificate Status Protocol - OCSP"
    organisme: IETF
    version: "Standards Track"
    date: 2013-06
    url: https://www.rfc-editor.org/rfc/rfc6960.txt
  - titre: "Recommandations de sécurité relatives à TLS (ANSSI-PA-035)"
    organisme: ANSSI
    version: "1.2"
    date: 2020-03-26
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_de_securite_relatives_a_tls-v1.2.pdf
  - titre: "Baseline Requirements for TLS Server Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://cabforum.org/working-groups/server/baseline-requirements/requirements/
  - titre: "Baseline Requirements for Code-Signing Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
  - titre: "Fulcio - README"
    organisme: Sigstore
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/sigstore/fulcio/main/README.md
  - titre: "RFC 3647 - Certificate Policy and Certification Practices Framework"
    organisme: IETF
    version: "Informational"
    date: 2003-11
    url: https://www.rfc-editor.org/rfc/rfc3647.txt
  - titre: "RFC 2986 - PKCS #10, Certification Request Syntax Specification"
    organisme: IETF
    version: "Informational"
    date: 2000-11
    url: https://www.rfc-editor.org/rfc/rfc2986.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Infrastructure de gestion de clés (PKI)

## L'essentiel en 3 lignes
- Une PKI délivre des **certificats** liant une clé publique à un nom [S1].
- La confiance part d'une **autorité racine** installée à l'avance.
- La clé de la racine est le bien le plus précieux.

## Fonctionnement
Autorité de certification racine, autorités intermédiaires, certificats d'entité finale. La vérification remonte la chaîne jusqu'à une racine de confiance, contrôle les dates, les usages et la révocation [S1]. La révocation se publie par listes (CRL) [S1] ou par OCSP [S2].

**Définition** : une PKI (*Public Key Infrastructure*, en français **IGC**, infrastructure de gestion de clés) est l'ensemble des **personnes, règles, machines et logiciels** qui permettent de créer des certificats, de les distribuer, de les retirer, et surtout de **justifier la confiance** qu'on leur accorde. Le logiciel d'autorité n'en est qu'une pièce.

| Acteur | Ce qu'il fait | Ce qu'il détient |
|---|---|---|
| **Demandeur** | Crée sa paire de clés et sa demande | Sa clé privée, que personne d'autre ne voit |
| **Autorité d'enregistrement (AE, *RA*)** | Vérifie que le demandeur est bien celui qu'il dit être | Aucun droit de signature |
| **Autorité de certification (AC, *CA*)** | Signe les certificats acceptés | La clé la plus sensible |
| **Autorité de validation** | Répond à « ce certificat est-il encore bon ? » | La clé du répondeur OCSP |
| **Point de publication** | Met à disposition CRL et certificats d'AC | Rien de secret : un simple serveur HTTP |
| **Vérificateur** (*relying party*) | Le navigateur, le serveur, le contrôleur de domaine qui décide d'accepter | Sa liste de racines |

```mermaid
flowchart LR
    D["Demandeur"] -->|CSR| R["Enregistrement<br/>identité vérifiée"]
    R -->|demande validée| A["AC"]
    A -->|certificat| D
    A -->|CRL| P["Publication"]
    D -->|certificat présenté| V["Vérificateur"]
    P --> V
```

**Pourquoi séparer l'enregistrement et la signature ?** Celui qui connaît les demandeurs n'a pas besoin de la clé de l'AC, et celui qui tient la clé ne doit pas décider seul. Il faut alors deux complices pour créer un faux certificat. La RFC 3647 décrit ces rôles et ce qu'une autorité doit écrire sur chacun [S7].

### Le problème que la PKI résout

L'asymétrique dit « *chiffrez avec la clé publique de Bob* ». Mais **comment savoir que cette clé publique appartient vraiment à Bob** ? → Une **autorité de certification (AC / CA)** de confiance **signe** une attestation liant une identité à une clé publique : le **certificat**.

*Exemple* : une autorité publique signe le certificat d'un site et atteste qu'il est valide jusqu'à une certaine date. Le navigateur fait confiance à cette autorité parce que sa racine figure dans son **magasin d'AC approuvées** ; sinon, il afficherait un avertissement.

**Obtenir un certificat signé, en deux étapes** :
1. Générer une **clé privée** et une **demande de signature (CSR)** contenant la clé publique et l'identité.
2. Envoyer la CSR à une **AC**, qui vérifie l'identité puis signe. (S'auto-signer est possible, mais personne d'autre ne fera confiance au certificat.)

```bash
# Clé + CSR (ECDSA P-384 ; RSA 3072 si compatibilité ancienne)
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes \
  -keyout key.pem -out cert.csr \
  -subj "/C=FR/O=Exemple/CN=www.exemple.test" -addext "subjectAltName=DNS:www.exemple.test"
```

| Option | Rôle |
|---|---|
| `req -new` | Créer une demande de signature de certificat |
| `-newkey ec … / rsa:3072` | Générer une nouvelle clé privée en même temps |
| `-nodes` | Clé privée **non chiffrée** (pratique pour un serveur ; sinon une phrase de passe sera demandée à chaque démarrage) |
| `-keyout` / `-out` | Fichiers de la clé et de la CSR |
| `-subj` | Identité (DN) sans questions interactives |
| `-addext subjectAltName` | Noms couverts — c'est le **SAN** que vérifient les clients, pas le CN |

```bash
# Certificat AUTO-SIGNÉ (labo)
openssl req -x509 -newkey rsa:4096 -nodes -keyout key.pem -out cert.pem -sha256 -days 365 \
  -subj "/CN=lab.exemple.lan" -addext "subjectAltName=DNS:lab.exemple.lan"
openssl x509 -in cert.pem -text -noout      # afficher le certificat
```
`-x509` produit directement un certificat auto-signé au lieu d'une CSR ; `-sha256` choisit le hachage de la signature ; `-days 365` fixe la validité.

Une fois le certificat accepté par le client, la **négociation TLS** commence ([[Protocoles_cryptographiques]]) pour convenir des algorithmes et d'une clé de session.

#### La demande (CSR), vue de l'intérieur

Une CSR contient trois choses : le **nom** demandé, la **clé publique**, et des **attributs** facultatifs comme les noms alternatifs. Le tout est **signé par la clé privée du demandeur**.

- **À quoi sert cette signature ?** Elle est la **preuve de possession** : on ne peut pas demander un certificat pour la clé publique de quelqu'un d'autre [S8].
- **Ce qu'elle ne prouve pas** : l'identité. N'importe qui peut écrire `CN=www.banque.test` dans une CSR. C'est le travail de l'enregistrement.
- **Ce que l'AC doit en faire** : reprendre la clé publique, et **décider elle-même** du reste. Une demande peut réclamer `CA:TRUE` ; une AC qui recopie les extensions sans les filtrer crée une nouvelle autorité. L'exercice 2 le montre.

#### Les ancres de confiance : pourquoi la vérification s'arrête à la racine

La vérification part d'une **ancre de confiance** : un nom et une clé publique acceptés **d'avance** [S1]. Elle ne se démontre pas, elle se **décide**, en installant la racine. D'où deux conséquences :
- la distribution de la racine est aussi sensible que sa clé : faire installer une fausse racine suffit à tout imiter ;
- **on ne révoque pas une racine** par sa propre CRL de façon fiable, puisque celui qui a volé la clé peut signer la liste qui le blanchit. On la **retire des magasins**.

### Modèles de PKI

```mermaid
flowchart LR
    subgraph "1 niveau"
      A1[Root CA] --> A2[Feuilles]
    end
    subgraph "2 niveaux (recommandé)"
      B1[Root CA offline] --> B2[Issuing CA online] --> B3[Feuilles]
    end
    subgraph "3 niveaux (grandes orgs)"
      C1[Root CA offline] --> C2[Policy CA offline] --> C3[Issuing CA A] --> C4[Feuilles]
      C2 --> C5[Issuing CA B] --> C6[Feuilles]
    end
```

| Modèle | Quand | Risque |
|--------|-------|--------|
| Auto-signé seul | Labo, test | Pas de chaîne, pas de révocation |
| 1 niveau | Petit lab | Racine en ligne = tout compromis si piratée |
| **2 niveaux** | **PME / la majorité des cas** | Bon équilibre |
| 3 niveaux | Grandes organisations, plusieurs politiques | Complexité |

#### Ce que l'on perd selon la clé volée

| Clé volée | Ce que l'attaquant peut faire | Réparation |
|---|---|---|
| D'un **serveur** | Imiter ce serveur | Révoquer un certificat, en refaire un |
| De l'**AC d'émission** | Créer n'importe quel certificat dans son périmètre | Révoquer cette AC depuis la racine, tout réémettre en dessous |
| De la **racine** | Tout, y compris de nouvelles autorités | Retirer la racine de **chaque** appareil et recommencer |

C'est toute la justification des deux niveaux : l'AC d'émission est exposée parce qu'elle travaille chaque jour ; la racine, hors ligne, garde le pouvoir de la **remplacer** sans toucher aux postes.

**Hors ligne** signifie : machine jamais raccordée au réseau, éteinte, rangée, allumée devant deux personnes quelques fois par an. Une machine virtuelle éteinte sur l'hyperviseur commun ne l'est pas : tout administrateur peut en copier le disque.

**La cérémonie des clés** est l'opération, écrite et filmée ou signée par des témoins, où l'on crée la clé de la racine : lieu, personnes, empreinte obtenue, sauvegardes, scellés. Elle permet de prouver plus tard que personne n'a pu en garder une copie.

### Politiques publiques : CA/Browser Forum
Durées TLS : [S4]. Signature de code : [S5].

Le **CA/B Forum** (CA + éditeurs de navigateurs) édite les *Baseline Requirements* (TLS), les *Code Signing BR*, *S/MIME BR*, *EV Guidelines*.

#### Durée de vie maximale des certificats TLS publics (ballot SC-081v3)

| À partir du | Validité max du certificat | Réutilisation de la validation de domaine (DCV) |
|-------------|----------------------------|------------------------------------------------|
| avant 15/03/2026 | 398 jours | 398 jours |
| **15 mars 2026** (en vigueur) | **200 jours** | 200 jours |
| **15 mars 2027** | **100 jours** | 100 jours |
| **15 mars 2029** | **47 jours** | 10 jours |

**Conséquence** : sans **automatisation (ACME)**, la gestion manuelle devient intenable.
Ces règles concernent les certificats **publics**. Vos PKI privées font ce qu'elles veulent… mais ont intérêt à suivre la tendance.

#### Code signing public

Depuis le **1er mars 2026**, un certificat de code signing public émis ne peut dépasser **460 jours** (ballot CSC-31). Clé privée **obligatoirement sur matériel certifié** (HSM, token FIPS 140-2 L2 / CC EAL4+, ou service cloud équivalent) depuis le 1er juin 2023.

#### Niveaux de validation

| Niveau | Ce que la CA vérifie | Délai | Affichage |
|--------|----------------------|-------|-----------|
| **DV** (Domain Validated) | Contrôle du domaine uniquement | Minutes (ACME) | Cadenas |
| **OV** (Organization Validated) | + existence légale de l'organisation | Jours | Cadenas, détails dans le certificat |
| **EV** (Extended Validation) | + vérification renforcée de l'identité | Jours/semaines | Plus de différenciation visuelle dans les navigateurs modernes |
| **IV** (Individual Validated) | Identité d'une personne physique (S/MIME, code signing individuel) | Jours | — |

### Panorama des modes de création

| Mode | Principe | Confiance obtenue | Cas d'usage | Effort |
|------|----------|-------------------|-------------|--------|
| **Auto-signé** | La clé signe son propre certificat | Aucune par défaut ; manuelle (ajout au trust store) | Test, dev, IoT isolé, **racine d'une CA** | ★ |
| **Mini-CA locale** (mkcert, easy-rsa) | Outil qui crée une racine locale et signe | Après installation de la racine locale | Dev local, petits labos | ★ |
| **PKI privée OpenSSL** | CA racine + intermédiaire en ligne de commande | Interne (déployer la racine) | Apprentissage, PKI modeste | ★★★ |
| **PKI privée moderne** (step-ca, Vault PKI, cfssl, EJBCA, Dogtag, smallstep) | Serveur de CA avec API/ACME/SCEP | Interne | DevOps, Kubernetes, mTLS | ★★ |
| **AD CS** (Microsoft) | CA intégrée à l'AD, modèles, autoenrollment | Interne, auto-déployée par GPO | Entreprises Windows | ★★★ |
| **CA publique payante** (DigiCert, Sectigo, GlobalSign, Certigna…) | Validation OV/EV/IV par un tiers | Mondiale | Code signing, OV/EV, S/MIME, QES | ★★ |
| **CA publique gratuite ACME** (Let's Encrypt, ZeroSSL, Google Trust Services…) | DV automatisé | Mondiale | TLS web | ★ |
| **CA managée cloud** (AWS Private CA, Google CAS, Azure Artifact Signing) | CA « as a service » | Interne ou publique | Cloud-native | ★★ |
| **Signature sans clé longue durée** (Sigstore/Fulcio) | Certificat éphémère (10 min [S6]) lié à une identité OIDC | Journal de transparence Rekor | Signature CI/CD, OSS | ★★ |

### Choisir son mode : matrice

| Si… | … alors |
|-----|---------|
| Je teste en local, une seule machine | `mkcert` ou auto-signé |
| J'ai un site public | ACME (certbot/acme.sh/Caddy/Traefik/cert-manager) |
| J'ai un parc Windows + AD | **AD CS** à deux niveaux |
| J'ai du Kubernetes/microservices | cert-manager + **step-ca** ou **Vault PKI** (ou service mesh) |
| Je dois signer du code distribué publiquement | Certificat public + **HSM/cloud signing** |
| Je dois signer du code uniquement en interne | PKI privée + déploiement GPO/MDM |
| Je publie du logiciel libre / images conteneurs | **cosign/Sigstore**, GPG, minisign |
| Je dois faire valoir une signature en justice (UE) | **QES** via un prestataire qualifié |

### Gouvernance et conformité

| Document / pratique | Contenu |
|---------------------|---------|
| **CP** (Certificate Policy) / **CPS** (Certification Practice Statement) | Règles et pratiques de la PKI (RFC 3647 [S7]) |
| Séparation des rôles | Admin CA ≠ Opérateur ≠ Auditeur ≠ Demandeur |
| Journalisation / audit | Émissions, révocations, accès aux clés, changements de modèles |
| Inventaire | Tous les certificats, propriétaire, usage, échéance |
| Référentiels | **ANSSI** (RGS, recommandations crypto), **NIST SP 800-57**, **eIDAS/ETSI EN 319 4xx**, WebTrust / ETSI audits pour CA publiques, **PCI DSS** (gestion des clés) |
| Crypto-agilité | Inventaire des algorithmes ; plan de migration PQC |

### Glossaire

| Terme | Définition |
|-------|------------|
| **ACME** | Protocole d'émission automatisée de certificats (RFC 8555) |
| **AIA** | Authority Information Access : où trouver l'émetteur et l'OCSP |
| **AdES / QES** | Signature électronique avancée / qualifiée (eIDAS) |
| **Authenticode** | Format de signature de code Microsoft |
| **CA / RA** | Autorité de certification / Autorité d'enregistrement |
| **CA/B Forum** | Consortium CA + navigateurs qui édite les Baseline Requirements |
| **CDP** | CRL Distribution Point |
| **CMS** | Cryptographic Message Syntax (RFC 5652), base de S/MIME et PKCS#7 |
| **CN / SAN** | Common Name / Subject Alternative Name |
| **CRL / OCSP** | Listes / protocole de révocation |
| **CSR** | Certificate Signing Request (PKCS#10) |
| **CT / SCT** | Certificate Transparency / Signed Certificate Timestamp |
| **DCV** | Domain Control Validation |
| **DER / PEM** | Encodage binaire / Base64 avec en-têtes |
| **EKU / KU** | Extended Key Usage / Key Usage |
| **HSM** | Hardware Security Module |
| **KSP / CNG** | Key Storage Provider / Crypto Next Generation (Windows) |
| **mTLS** | TLS avec authentification mutuelle |
| **OID** | Identifiant d'objet ASN.1 |
| **PFX / PKCS#12** | Conteneur clé **privée** + certificats, protégé par mot de passe. **Ne se partage pas** : on donne le `.cer` ([[Formats_de_certificats_et_conversions]]) |
| **PKCS#11** | API standard pour HSM/tokens |
| **PKI** | Infrastructure à clés publiques |
| **PQC** | Cryptographie post-quantique |
| **SNI** | Server Name Indication (nom d'hôte envoyé en clair/ECH dans le ClientHello) |
| **TSA** | Time Stamping Authority (RFC 3161) |
| **TPM** | Trusted Platform Module |
| **Trust anchor** | Racine de confiance configurée localement |
| **WDAC** | Windows Defender Application Control (App Control for Business) |

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

*Les choix d'outils, les délais et le plan d'apprentissage sont des avis.*

## Risques et attaques
- **Clé d'autorité compromise** : faux certificats pour tout le périmètre.
- **Modèles de certificats trop permissifs** permettant d'usurper des comptes (voir [[Attaques_courantes_Active_Directory]]).
- **Révocation non vérifiée** ou liste expirée (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Garder la racine hors ligne et émettre depuis des autorités intermédiaires | Renforcé | Avis | — |
| Publier et vérifier la révocation (CRL ou OCSP) | Essentiel | Norme | [S1] [S2] |
| Renseigner les usages de clé et les noms alternatifs (R27, R28) | Essentiel | Recommandation | [S3] |
| Signer les certificats avec la famille SHA-2 (R24) | Essentiel | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`. Autorité de **test**, à détruire après.

```bash
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout ca.key -out ca.crt -days 30 -subj "/CN=AC de test"
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout s.key -out s.csr -subj "/CN=srv.lab"
printf 'subjectAltName=DNS:srv.lab\nextendedKeyUsage=serverAuth\n' > ext
openssl x509 -req -in s.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out s.crt -days 7 -extfile ext
openssl verify -CAfile ca.crt s.crt
```

1. Que contient la demande (CSR) ? La clé privée a-t-elle quitté le serveur ?
2. Nettoyage : supprimez `ca.key` et les autres fichiers de test.

### Plan d'apprentissage progressif (8 semaines)

| Semaine | Objectif | Livrable pratique |
|---------|----------|-------------------|
| 1 | Fondations ([[Principes_fondamentaux_de_la_cryptographie]], [[Certificat_X509_et_chaine_de_confiance]]) | Inspecter 10 certificats réels (`s_client`, crt.sh), dessiner leur chaîne |
| 2 | Formats ([[Formats_de_certificats_et_conversions]]) | Script de conversion PEM/DER/PFX/P7B, détecteur de format |
| 3 | Mini-PKI OpenSSL ([[Monter_une_PKI_avec_OpenSSL]]) | Root + Intermediate + 3 feuilles + CRL |
| 4 | Environnements ([[Magasins_de_confiance_par_systeme]]) | Déployer la racine sur Windows, Linux, Java, Firefox, un conteneur |
| 5 | ACME & automatisation ([[Automatisation_ACME]]) | `step-ca` + certbot/Caddy en renouvellement automatique (certs 24 h) |
| 6 | AD CS ([[Architecture_et_installation_AD_CS]]) | Lab 2 niveaux, modèle de certificat, autoenrollment |
| 7 | Signature ([[Signature_de_code_et_horodatage]]) | Script PS signé + vérif ; script Linux GPG + `run-signed.sh` ; image cosign |
| 8 | Exploitation ([[Cycle_de_vie_des_certificats]], [[Depannage_des_certificats]]) | Supervision d'expiration, playbook de compromission, 5 pannes provoquées et résolues |

### Laboratoires proposés (à reproduire)

1. **Lab « chaîne cassée »** : servir uniquement la feuille avec nginx ; constater `unable to get local issuer` ; corriger avec `fullchain`.
2. **Lab « mTLS »** : nginx `ssl_verify_client on` ; tester avec cert valide, cert d'une autre CA, cert révoqué (CRL).
3. **Lab « CRL expirée »** : laisser la CRL expirer et observer l'effet client (Windows `certutil -verify -urlfetch`).
4. **Lab « HashMismatch »** : signer un `.ps1`, modifier un caractère, lire `Get-AuthenticodeSignature`.
5. **Lab « Name Constraints »** : demander à votre intermédiaire un certificat `www.un-autre-domaine.test` → doit être rejeté à la validation côté client.
6. **Lab « Keyless »** : workflow GitHub Actions + `cosign sign` d'une image, vérification par identité.
7. **Lab « Compromission »** : révoquer l'intermédiaire de test, réémettre, mesurer le temps de remédiation.
8. **Lab « Horodatage »** : signer avec cert de 1 jour (avec / sans `/tr`) ; vérifier le lendemain.

### Auto-évaluation (questions types)

1. Pourquoi la clé de la racine est-elle hors-ligne alors que celle d'une feuille ne l'est pas ?
2. Que contrôle un client avant de déclarer un certificat de confiance ? (8 étapes, [[Certificat_X509_et_chaine_de_confiance]])
3. Quelle différence entre `keyEncipherment`, `digitalSignature` et `keyCertSign` ?
4. Pourquoi Chrome valide un site mais `curl` non ?
5. Qu'est-ce qui rend une signature de code « valide après expiration » ?
6. Quels sont les trois contrôles obligatoires côté consommateur pour qu'une signature protège réellement ?
7. Pourquoi `ExecutionPolicy AllSigned` n'est-il pas une mesure de sécurité suffisante ?
8. Que change le passage à des certificats TLS de 47 jours pour votre organisation ?
9. Différence entre signer un **tag** d'image et signer un **digest** ?
10. Que faire dans l'heure qui suit la découverte du vol d'une clé de signature ?

### Exercice 2 : la CSR qui se prend pour une autorité

```bash
cd "$(mktemp -d)"; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
openssl req -x509 $EC -keyout ca.key -out ca.crt -days 30 -subj "/CN=AC de test" 2>/dev/null
# Une demande qui réclame le statut d'autorité
openssl req -new $EC -keyout m.key -out m.csr -subj "/CN=poste-42" -addext "basicConstraints=critical,CA:TRUE" 2>/dev/null
openssl req -in m.csr -noout -verify
echo "--- AC prudente : les extensions demandées sont ignorées"
openssl x509 -req -in m.csr -CA ca.crt -CAkey ca.key -days 5 -out prudent.crt 2>/dev/null
openssl x509 -in prudent.crt -noout -text | grep -c "CA:TRUE"
echo "--- AC naïve : tout est recopié"
openssl x509 -req -in m.csr -CA ca.crt -CAkey ca.key -days 5 -copy_extensions copyall -out naif.crt 2>/dev/null
openssl x509 -in naif.crt -noout -text | grep -o "CA:TRUE"
# Le poste-42 signe alors ce qu'il veut
openssl req -new $EC -keyout f.key -out f.csr -subj "/CN=www.banque.test" 2>/dev/null
openssl x509 -req -in f.csr -CA naif.crt -CAkey m.key -days 5 -out faux.crt 2>/dev/null
openssl verify -CAfile ca.crt -untrusted naif.crt faux.crt
openssl verify -CAfile ca.crt -untrusted prudent.crt faux.crt 2>&1 | grep -m1 error
# Une demande modifiée après signature
openssl req -in m.csr -outform DER -out m.der
python3 -c "d=open('m.der','rb').read(); open('x.der','wb').write(d.replace(b'poste-42', b'poste-43'))"
openssl req -inform DER -in x.der -noout -verify 2>&1 | grep -m1 -i "self-signature"
```

3. Quel réglage unique sépare l'AC prudente de l'AC naïve ? Où se trouve-t-il dans votre propre autorité ?
4. Quelle autre protection, posée par la racine, aurait limité les dégâts ? (indice : `pathlen`)
5. Pourquoi la demande modifiée est-elle refusée, alors que l'attaquant connaît la clé publique ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5.

## Fiches liées
- [[Cycle_de_vie_des_certificats]]
- [[Signature_electronique]]
- [[Certificats_cote_serveur]]
- [[Monter_une_PKI_avec_OpenSSL]]
- [[Architecture_et_installation_AD_CS]]

## Sources
- [S1] *RFC 5280 - Internet X.509 Public Key Infrastructure Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *RFC 6960 - Online Certificate Status Protocol - OCSP*, IETF, version Standards Track, 2013-06 — https://www.rfc-editor.org/rfc/rfc6960.txt
- [S3] *Recommandations de sécurité relatives à TLS (ANSSI-PA-035)*, ANSSI, version 1.2, 2020-03-26 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_de_securite_relatives_a_tls-v1.2.pdf
- [S4] *Baseline Requirements for TLS Server Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://cabforum.org/working-groups/server/baseline-requirements/requirements/
- [S5] *Baseline Requirements for Code-Signing Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/cabforum/code-signing/main/docs/CSBR.md
- [S6] *Fulcio - README*, Sigstore, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/sigstore/fulcio/main/README.md
- [S7] *RFC 3647 - Certificate Policy and Certification Practices Framework*, IETF, version Informational, 2003-11 — https://www.rfc-editor.org/rfc/rfc3647.txt
- [S8] *RFC 2986 - PKCS #10, Certification Request Syntax Specification*, IETF, version Informational, 2000-11 — https://www.rfc-editor.org/rfc/rfc2986.txt
