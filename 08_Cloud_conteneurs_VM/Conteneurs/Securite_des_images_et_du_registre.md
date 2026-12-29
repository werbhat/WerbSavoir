---
id: SAV-08-014
titre: Sécurité des images et du registre
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Conteneurs
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Images"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/containers/images/
  - titre: "Container Image"
    organisme: Trivy (Aqua Security)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/target/container_image/
  - titre: "Application Container Security Guide (SP 800-190)"
    organisme: NIST
    version: "SP 800-190"
    date: 2017-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
  - titre: "Overview"
    organisme: Sigstore (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.sigstore.dev/about/overview/
  - titre: "Signing Containers"
    organisme: Sigstore (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.sigstore.dev/cosign/signing/signing_with_containers/
  - titre: "Verifying Signatures"
    organisme: Sigstore (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.sigstore.dev/cosign/verifying/verify/
  - titre: "SLSA specification, Security levels"
    organisme: SLSA (OpenSSF)
    version: "1.1"
    date: 2026-12-27
    url: https://slsa.dev/spec/v1.1/levels
  - titre: "Deploying a registry server"
    organisme: Distribution (CNCF)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://distribution.github.io/distribution/about/deploying/
  - titre: "Garbage collection"
    organisme: Distribution (CNCF)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://distribution.github.io/distribution/about/garbage-collection/
  - titre: "Admission Controllers in Kubernetes"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/
  - titre: "Containers Matrix"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/matrices/enterprise/containers/
  - titre: "Implant Internal Image (T1525)"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1525/
  - titre: "Image digests"
    organisme: Docker
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.docker.com/dhi/explore/security-concepts/digests/
  - titre: "Validating Admission Policy"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
  - titre: "Policy Controller"
    organisme: Sigstore (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.sigstore.dev/policy-controller/overview/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sécurité des images et du registre

## L'essentiel en 3 lignes
- Une **étiquette** (`appli:1.0`) peut être déplacée vers une autre image ; une **empreinte** (`@sha256:…`) désigne toujours le même contenu [S1]. En production, on déploie par empreinte.
- Quatre contrôles se complètent : analyser l'image, tenir son inventaire (SBOM), la signer, puis **refuser au déploiement** ce qui n'est pas conforme. Sans ce dernier, les trois autres sont contournables.
- Un secret copié dans une image puis effacé à l'étape suivante **reste lisible** dans la couche d'origine.

## Fonctionnement

### De quoi est faite une image
Une image est un **manifeste** (fichier JSON) qui cite une configuration et une liste de **couches** compressées, chacune par son empreinte SHA-256. L'empreinte de l'image est celle de son manifeste : modifier un seul octet d'une couche change toute la chaîne.

```json
{
  "mediaType": "application/vnd.oci.image.manifest.v1+json",
  "config": { "digest": "sha256:6829467b9c16…", "size": 459 },
  "layers": [ { "digest": "sha256:c69fcdba014d…", "size": 2210832 } ]
}
```

### Étiquette ou empreinte
| Écriture | Ce que l'on obtient |
|---|---|
| `appli` | L'étiquette `latest`, dans le registre public de Docker |
| `appli:1.0` | Ce que l'étiquette désigne **au moment du téléchargement** |
| `appli@sha256:aa0f…` | Exactement cette image, ou une erreur |
| `appli:1.0@sha256:aa0f…` | L'empreinte seule compte ; l'étiquette sert d'aide à la lecture |

La politique de téléchargement par défaut dépend de l'écriture : `Always` avec `:latest` ou sans étiquette, `IfNotPresent` dans les autres cas [S1]. Conséquence : avec une étiquette déplacée, deux nœuds du même cluster peuvent faire tourner **deux images différentes** sous le même nom, selon la date de leur téléchargement.

### La chaîne, de la source à l'exécution
| Étape | Contrôle | Question à laquelle il répond |
|---|---|---|
| Construction | Image de base minimale et connue, compte non privilégié, aucun secret | Que met-on dedans ? |
| Analyse | Vulnérabilités, secrets, mauvaise configuration | Est-ce acceptable aujourd'hui ? |
| Inventaire | SBOM (liste des composants) | Sommes-nous touchés par la faille publiée ce matin ? |
| Provenance | Attestation SLSA | Où et comment a-t-elle été construite ? |
| Signature | Cosign ou équivalent | Vient-elle bien de nous, sans modification ? |
| Dépôt | Registre authentifié, chiffré, journalisé | Qui peut lire, qui peut écrire ? |
| Déploiement | Politique d'admission | Refuse-t-on ce qui n'est pas conforme ? |
| Exécution | Nouvelle analyse régulière | Qu'a-t-on découvert depuis ? |

Une image ne change pas, mais les failles connues changent : une image saine à sa construction devient vulnérable avec le temps. L'analyse se rejoue donc sur les images **déjà en service**.

### L'analyse
Un analyseur comme Trivy examine les fichiers de l'image (paquets, dépendances, secrets, licences) et ses métadonnées [S2]. Points d'attention :

- **Il compare des versions à une base de failles.** Un programme compilé à la main ou copié sans gestionnaire de paquets peut lui échapper (avis).
- **Une faille signalée n'est pas toujours exploitable** dans l'image ; à l'inverse, zéro résultat ne prouve pas l'absence de faille.
- **Le seuil doit être écrit** : par exemple, blocage de la chaîne pour les gravités élevée et critique *ayant un correctif*. Le guide du NIST recommande de tels points de passage à chaque étape [S3].

### La signature
Deux modes avec Cosign :

| Mode | Principe | À savoir |
|---|---|---|
| **Paire de clés** | Une clé privée signe, la clé publique vérifie | La clé privée est à protéger et à renouveler ; un module matériel ou un KMS est possible |
| **Sans clé conservée** (*keyless*) | Une identité OIDC obtient un certificat de courte durée ; la clé privée est jetée après la signature [S4] | La signature est inscrite dans un journal public de transparence : l'identité et l'empreinte y deviennent visibles |

La signature est rangée dans le registre, à côté de l'image, comme un objet qui la référence [S5]. Elle porte sur **l'empreinte**, jamais sur l'étiquette.

Signer ne suffit pas : il faut vérifier, et vérifier *avec la bonne identité*. En mode sans clé, la vérification doit préciser l'identité et l'émetteur attendus (`--certificate-identity`, `--certificate-oidc-issuer`) ; sinon, on établirait seulement que quelqu'un a signé [S6].

### La provenance : SLSA
La spécification SLSA (piste « construction », version 1.1) définit quatre niveaux [S7] :

| Niveau | Exigence | Protège contre |
|---|---|---|
| L0 | Aucune | — |
| L1 | Une provenance existe | Les erreurs ; facile à falsifier |
| L2 | Provenance signée par une plateforme de construction hébergée | La modification **après** la construction |
| L3 | Plateforme de construction durcie | La modification **pendant** la construction |

### Le registre
Le registre est un point critique : qui peut y écrire peut remplacer ce que la production exécutera. Le guide du NIST demande des connexions chiffrées, une authentification pour lire les images sensibles et pour **toute** écriture, des droits par dépôt, la journalisation des écritures et le retrait des images périmées [S3].

Le registre de référence (*Distribution*) est utile en interne, mais :
- **sans configuration, il n'a ni authentification ni chiffrement** ; sa documentation demande de restreindre l'accès dès que le registre n'est pas sur un réseau local sûr, et impose TLS avant l'authentification [S8] ;
- il ne reconnaît que des mots de passe `htpasswd` au format bcrypt [S8] ;
- il n'analyse pas les images et n'interdit pas le déplacement d'une étiquette (constaté dans l'exercice) ;
- supprimer une image ne libère pas l'espace : il faut lancer le ramasse-miettes, registre arrêté ou en lecture seule [S9].

### Images privées et nœuds partagés
Une image privée téléchargée sur un nœud pouvait longtemps servir à tout pod du même nœud qui en connaissait le nom. Deux réponses :
- le contrôleur d'admission `AlwaysPullImages`, qui force une vérification au registre à chaque démarrage [S10] ;
- la vérification des identifiants par le kubelet, en version bêta et active par défaut depuis Kubernetes 1.35 [S1]. Par défaut, elle ne couvre pas les images chargées sur le nœud **en dehors** du kubelet.

## Risques et attaques
- **Image piégée** publiée sous un nom proche d'une image connue, ou récupérée sans vérification (*Malicious Image* dans ATT&CK) [S11].
- **Image du registre interne modifiée** par un attaquant pour s'y maintenir : technique T1525, *Implant Internal Image*. Le risque augmente si le déploiement utilise toujours la dernière image [S12].
- **Étiquette déplacée** après la validation : l'image contrôlée n'est plus celle qui s'exécute.
- **Secrets dans les couches** : toute personne ayant accès à l'image peut les extraire [S3].
- **Composant vulnérable** hérité de l'image de base, jamais reconstruite.
- **Chaîne de construction compromise** : l'image est signée correctement… et malveillante. C'est ce que visent les niveaux L2 et L3 de SLSA.
- **Analyseur ou signature non bloquants** : le rapport existe, mais personne n'arrête le déploiement.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Liste d'images et de registres approuvés, appliquée au déploiement | Essentiel | Recommandation | [S3] |
| Aucun secret dans les images ; les fournir à l'exécution | Essentiel | Recommandation | [S3] |
| Image de base minimale et fréquemment mise à jour, compte non privilégié | Essentiel | Recommandation | [S3] |
| Analyse à la construction, avec seuil de blocage | Essentiel | Recommandation | [S3] |
| Registre : connexions chiffrées et authentification pour toute écriture | Essentiel | Recommandation | [S3] |
| Déploiement par empreinte | Renforcé | Recommandation | [S1] [S13] |
| Nouvelle analyse régulière des images en service | Renforcé | Recommandation | [S3] |
| Signature des images et vérification avant l'exécution | Renforcé | Recommandation | [S3] |
| SBOM produit et conservé pour chaque version livrée | Renforcé | Avis | — |
| Droits d'écriture limités par dépôt, écritures journalisées | Renforcé | Recommandation | [S3] |
| Retrait des images périmées ou vulnérables | Renforcé | Recommandation | [S3] |
| Provenance SLSA L2, puis L3 pour les produits sensibles | Élevé | Avis | [S7] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir. Le guide NIST SP 800-190 date de 2017 : ses principes restent valables, mais il ne connaît ni Cosign ni SLSA et mentionne une politique d'étiquettes là où l'on préfère aujourd'hui l'empreinte.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Aucune image réelle de l'entreprise : Cosign publie par défaut dans un journal **public** quand il a accès à Internet. L'étape de signature se fait ici sur un réseau Docker sans sortie.

Exercice testé le 27/12/2026 avec Trivy 0.77.0, Cosign 3.0.6, `registry:2` et k3s `v1.37.4+k3s1`.

**1. Analyser une image.**

```bash
docker run --rm -v trivy-cache:/root/.cache aquasec/trivy:latest \
  image --scanners vuln --severity HIGH,CRITICAL alpine:3.20
```
```text
alpine:3.20 (alpine 3.20.10)
Total: 2 (HIGH: 2, CRITICAL: 0)
musl        CVE-2026-107891  HIGH  fixed  1.2.5-r3 -> 1.2.5-r4
musl-utils  CVE-2026-107891  HIGH  fixed  1.2.5-r3 -> 1.2.5-r4
```
Même une image officielle minimale a des failles corrigées depuis sa construction. Le résultat varie avec la date.

**2. Prouver qu'un secret effacé reste dans l'image.** La clé ci-dessous est factice, à générer au hasard.

```dockerfile
FROM alpine:latest
ADD app.sh /app.sh
COPY cle.env /cle.env
RUN rm /cle.env
CMD ["/app.sh"]
```
```bash
docker build -t demo:1 . && docker save demo:1 -o demo.tar
docker run --rm -v "$PWD:/w" -w /w aquasec/trivy:latest image --scanners secret --input demo.tar
```
```text
/cle.env (secrets)
Total: 1 (UNKNOWN: 0, LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 1)
CRITICAL: AWS (aws-access-key-id)
 /cle.env:1 (added by 'COPY cle.env /cle.env # buildkit')
```
Le fichier n'existe plus dans le conteneur, mais il est toujours dans la couche du `COPY`. Un secret ainsi publié est à **révoquer**, pas seulement à effacer. Pour la construction, utiliser `RUN --mount=type=secret` : voir [[Docker_bonnes_pratiques]].

**3. Contrôler le `Dockerfile`.**

```bash
docker run --rm -v "$PWD:/w" -w /w aquasec/trivy:latest config .
```
```text
Tests: 27 (SUCCESSES: 23, FAILURES: 4)
DS-0001 (MEDIUM): Specify a tag in the 'FROM' statement for image 'alpine'
DS-0002 (HIGH): Specify at least 1 USER command in Dockerfile with non-root user as argument
DS-0005 (LOW): Consider using 'COPY app.sh /app.sh' command instead of 'ADD app.sh /app.sh'
DS-0026 (LOW): Add HEALTHCHECK instruction in your Dockerfile
```

**4. Produire un SBOM, puis l'analyser plus tard sans l'image.**

```bash
T="docker run --rm -v trivy-cache:/root/.cache -v $PWD:/w -w /w aquasec/trivy:latest"
$T image --format cyclonedx --output sbom.json alpine:3.20
$T sbom --exit-code 1 --severity HIGH,CRITICAL sbom.json ; echo "code retour : $?"
```
Le fichier CycloneDX contient 15 composants et le code de retour vaut `1` : dans une chaîne d'intégration, cette valeur arrête la livraison.

**5. Monter un registre et y copier une image.**

```bash
docker network create lab-img
docker network create --internal lab-img-ferme      # sans accès à Internet
docker run -d --name registre --network lab-img registry:2
docker network connect lab-img-ferme registre
CO=ghcr.io/sigstore/cosign/cosign:v3.0.6
docker run --rm --network lab-img $CO copy --allow-http-registry \
  --platform linux/amd64 busybox:1.37 registre:5000/appli:1.0
```
*(`--allow-http-registry` est réservé au lab : un vrai registre est en TLS, voir l'étape 8. La documentation actuelle de Distribution utilise l'image `registry:3`.)*

Relever l'empreinte affichée, ici `sha256:aa0fa572d063…`.

**6. Signer et vérifier, réseau coupé.**

```bash
C="docker run --rm --network lab-img-ferme -v $PWD:/w -w /w -e COSIGN_PASSWORD=lab $CO"
D=sha256:aa0fa572d0630601cc88d8f42cd617c4703cef2448bef4a1dbfdcd7c64c39e8a   # la vôtre
$C generate-key-pair
$C sign --key cosign.key --tlog-upload=false --use-signing-config=false \
   --allow-http-registry -y registre:5000/appli@$D
$C verify --key cosign.pub --insecure-ignore-tlog=true --allow-http-registry registre:5000/appli:1.0
```
```text
Verification for registre:5000/appli:1.0 --
The following checks were performed on each of these signatures:
  - The cosign claims were validated
  - Existence of the claims in the transparency log was verified offline
  - The signatures were verified against the specified public key
```
**À ne pas prendre au mot** : la deuxième ligne parle d'une vérification du journal de transparence, alors que cette signature n'y a jamais été inscrite et que le contrôle était désactivé. Un message de réussite ne vaut que ce que valent les options passées.

**7. Déplacer l'étiquette, comme le ferait un attaquant.**

```bash
docker run --rm --network lab-img $CO copy --allow-http-registry -f \
  --platform linux/amd64 alpine:3.20 registre:5000/appli:1.0
$C verify --key cosign.pub --insecure-ignore-tlog=true --allow-http-registry registre:5000/appli:1.0
$C verify --key cosign.pub --insecure-ignore-tlog=true --allow-http-registry registre:5000/appli@$D
```
| Vérification | Résultat obtenu |
|---|---|
| Par l'étiquette `1.0`, déplacée | `Error: no signatures found` |
| Par l'empreinte d'origine | Réussite |
| Par l'empreinte, avec une autre clé publique | `Error: no matching attestations: failed to verify signature…` |

Le registre a accepté le remplacement sans rien dire. Seules l'empreinte et la signature le révèlent.

**8. Protéger le registre.** Avec un certificat, une clé et un fichier `htpasswd` (bcrypt) dans le dossier `reg/` :

```bash
docker run -d --name registre-tls --network lab-img-ferme -v "$PWD/reg:/r:ro" \
  -e REGISTRY_HTTP_TLS_CERTIFICATE=/r/tls.crt -e REGISTRY_HTTP_TLS_KEY=/r/tls.key \
  -e REGISTRY_AUTH=htpasswd -e REGISTRY_AUTH_HTPASSWD_REALM=lab \
  -e REGISTRY_AUTH_HTPASSWD_PATH=/r/htpasswd registry:2
```
Résultats obtenus avec `curl` sur `/v2/_catalog` : sans compte, `401 UNAUTHORIZED` ; avec le compte, `200` ; sans faire confiance au certificat, `curl` s'arrête (code 60).

**9. Refuser au déploiement.** Kubernetes sait le faire sans outil ajouté, avec une politique d'admission écrite en CEL [S14].

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: images-approuvees }
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - { apiGroups: [""], apiVersions: ["v1"], operations: ["CREATE", "UPDATE"], resources: ["pods"] }
  variables:
    - name: images
      expression: >-
        object.spec.containers.map(c, c.image)
        + object.spec.?initContainers.orValue([]).map(c, c.image)
  validations:
    - expression: variables.images.all(i, i.startsWith('registre.lab.example/'))
      message: "Registre non autorisé : utiliser registre.lab.example"
    - expression: variables.images.all(i, i.matches('@sha256:[a-f0-9]{64}$'))
      message: "Image sans empreinte sha256"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: images-approuvees-prod }
spec:
  policyName: images-approuvees
  validationActions: [Deny, Audit]
  matchResources:
    namespaceSelector: { matchLabels: { environnement: production } }
```
```bash
kubectl create ns prod && kubectl label ns prod environnement=production
kubectl -n prod run t --dry-run=server --image=busybox:1.37
```
| Image demandée | Résultat obtenu |
|---|---|
| `busybox:1.37` | Refus : « Registre non autorisé » |
| `registre.lab.example/appli:1.0` | Refus : « Image sans empreinte sha256 » |
| `registre.lab.example/appli:1.0@sha256:aa0f…` | Accepté |

**Limites de cette politique** : elle contrôle le *nom* de l'image, pas sa signature. La vérification de signature demande un contrôleur dédié, comme le *Policy Controller* de Sigstore [S15]. Elle ignore aussi les conteneurs éphémères (`kubectl debug`), à couvrir séparément. Enfin, elle ne vaut que pour les espaces de noms étiquetés : protéger cette étiquette.

**10. Nettoyer.**

```bash
docker rm -f registre registre-tls
docker network rm lab-img lab-img-ferme
docker volume rm trivy-cache
```

Question : une image est signée, vérifiée, et déployée par empreinte. Quels risques restent ? *(Une faille découverte depuis ; une chaîne de construction compromise avant la signature ; une clé de signature volée.)*

## Fiches liées
- [[Docker_bonnes_pratiques]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Gestion_des_secrets_dans_le_code]]
- [[Kubernetes_durcissement_du_cluster]]
- [[Kubernetes_RBAC_et_comptes_de_service]]
- [[Guide_Trivy]]

## Sources
- [S1] *Images*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/containers/images/
- [S2] *Container Image*, Trivy (Aqua Security), version consultée le 2026-12-27, 2026-12-27 — https://trivy.dev/docs/latest/guide/target/container_image/
- [S3] *Application Container Security Guide (SP 800-190)*, NIST, version SP 800-190, 2017-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
- [S4] *Overview*, Sigstore (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.sigstore.dev/about/overview/
- [S5] *Signing Containers*, Sigstore (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.sigstore.dev/cosign/signing/signing_with_containers/
- [S6] *Verifying Signatures*, Sigstore (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.sigstore.dev/cosign/verifying/verify/
- [S7] *SLSA specification, Security levels*, SLSA (OpenSSF), version 1.1, 2026-12-27 — https://slsa.dev/spec/v1.1/levels
- [S8] *Deploying a registry server*, Distribution (CNCF), version consultée le 2026-12-27, 2026-12-27 — https://distribution.github.io/distribution/about/deploying/
- [S9] *Garbage collection*, Distribution (CNCF), version consultée le 2026-12-27, 2026-12-27 — https://distribution.github.io/distribution/about/garbage-collection/
- [S10] *Admission Controllers in Kubernetes*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/
- [S11] *Containers Matrix*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/matrices/enterprise/containers/
- [S12] *Implant Internal Image (T1525)*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/techniques/T1525/
- [S13] *Image digests*, Docker, version consultée le 2026-12-27, 2026-12-27 — https://docs.docker.com/dhi/explore/security-concepts/digests/
- [S14] *Validating Admission Policy*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
- [S15] *Policy Controller*, Sigstore (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.sigstore.dev/policy-controller/overview/
