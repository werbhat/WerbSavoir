---
id: SAV-08-011
titre: Kubernetes, durcissement du cluster
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Conteneurs
niveau: Élevé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Encrypting Confidential Data at Rest"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/
  - titre: "Auditing"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/
  - titre: "Pod Security Admission"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/pod-security-admission/
  - titre: "Releases"
    organisme: Kubernetes (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://kubernetes.io/releases/
  - titre: "Ports and Protocols"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/networking/ports-and-protocols/
  - titre: "Kubernetes API Server Bypass Risks"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/api-server-bypass-risks/
  - titre: "Security Checklist"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/security-checklist/
  - titre: "Kubelet authentication/authorization"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/access-authn-authz/kubelet-authn-authz/
  - titre: "Pod Security Standards"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/pod-security-standards/
  - titre: "Good practices for Kubernetes Secrets"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/secrets-good-practices/
  - titre: "Securing a Cluster"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/tasks/administer-cluster/securing-a-cluster/
  - titre: "Version Skew Policy"
    organisme: Kubernetes (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://kubernetes.io/releases/version-skew-policy/
  - titre: "Containers Matrix"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/matrices/enterprise/containers/
  - titre: "Deploy Container (T1610)"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1610/
  - titre: "Admission Controllers in Kubernetes"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/
  - titre: "Secrets Encryption"
    organisme: K3s (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.k3s.io/security/secrets-encryption
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Kubernetes, durcissement du cluster

## L'essentiel en 3 lignes
- Un cluster se durcit couche par couche : serveur d'API, kubelet, etcd, nœuds, puis charges de travail. Une seule porte ouverte (kubelet anonyme, etcd exposé, pod privilégié) suffit à contourner tout le reste.
- Trois réglages ne sont **pas actifs par défaut** dans Kubernetes et doivent être décidés : le chiffrement des secrets au repos [S1], le journal d'audit [S2] et un profil de sécurité des pods imposé aux espaces de noms [S3].
- Le durcissement s'entretient : les correctifs d'une version mineure durent environ un an, il faut donc planifier les montées de version [S4].

## Fonctionnement

### Les composants et leurs ports
Le plan de contrôle décide, les nœuds exécutent. Chaque composant écoute sur un port qu'il faut connaître pour filtrer [S5].

| Composant | Port TCP | Qui doit y accéder |
|---|---|---|
| Serveur d'API (`kube-apiserver`) | 6443 | Administrateurs (via un bastion ou un réseau dédié), nœuds, contrôleurs |
| `etcd` (client et pairs) | 2379-2380 | Serveur d'API et autres membres `etcd` uniquement |
| `kubelet` | 10250 | Plan de contrôle uniquement |
| `kube-controller-manager` | 10257 | Local à la machine |
| `kube-scheduler` | 10259 | Local à la machine |
| `kube-proxy` | 10256 | Répartiteurs de charge (test de vie) |
| Services `NodePort` | 30000-32767 | Selon le besoin ; à éviter en frontal direct |

### Le trajet d'une requête
Toute action passe par le serveur d'API, dans cet ordre :

1. **Authentification** : qui parle ? (certificat client, jeton de compte de service, fournisseur OIDC…)
2. **Autorisation** : a-t-il le droit ? (RBAC et autorisateur `Node`)
3. **Admission** : l'objet demandé est-il acceptable ? (Pod Security Admission, politiques d'admission, quotas)
4. **Écriture dans `etcd`**, chiffrée ou non.
5. **Journal d'audit**, si une politique est fournie.

Cette chaîne n'a de valeur que si on ne peut pas passer à côté. Le projet Kubernetes documente quatre chemins qui la contournent [S6] :

| Contournement | Pourquoi c'est grave | Parade |
|---|---|---|
| **Pods statiques** : un fichier déposé dans le dossier de manifestes d'un nœud | Le pod tourne même si l'admission le refuse ; avec un espace de noms invalide, il n'apparaît pas dans l'API | Désactiver la fonction si elle ne sert pas, protéger et surveiller le dossier |
| **API du kubelet** (10250) | Exécution de commandes dans tout conteneur du nœud, sans admission ni journal d'audit | Authentification, mode `Webhook`, filtrage du port |
| **API d'etcd** (2379) | Lecture et écriture de tout le cluster ; tout certificat émis par l'autorité reconnue par `etcd` ouvre tout | Autorité de certification réservée à `etcd`, TLS mutuel, filtrage |
| **Socket du moteur de conteneurs** | Création de conteneurs arbitraires sur le nœud | Droits du fichier, ne jamais le monter dans un pod |

### Le kubelet
Sans fichier de configuration, les réglages d'origine du kubelet sont très permissifs [S7] : les requêtes sans identité sont acceptées sous le nom `system:anonymous`, et le mode d'autorisation est `AlwaysAllow` [S8]. La plupart des distributions corrigent ce point [S6], **mais cela se vérifie** (voir l'exercice). Réglage attendu :

```yaml
# KubeletConfiguration (extrait)
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
authentication:
  anonymous: { enabled: false }
  webhook:   { enabled: true }
  x509:      { clientCAFile: /etc/kubernetes/pki/ca.crt }
authorization:
  mode: Webhook        # le kubelet demande l'avis du serveur d'API
readOnlyPort: 0        # pas de port en lecture seule sans authentification
```

**Piège** : le droit `get` sur `nodes/proxy` n'est pas un droit de lecture. Certains points d'accès du kubelet utilisent WebSocket, ouvert par une requête `GET` : ce droit permet donc d'exécuter des commandes dans n'importe quel conteneur du nœud [S8].

### Les profils de sécurité des pods
L'admission intégrée *Pod Security Admission*, stable depuis la version 1.25, applique trois niveaux : `privileged`, `baseline`, `restricted` [S3]. Elle se règle par des étiquettes sur l'espace de noms, avec trois modes indépendants :

| Mode | Effet d'une violation |
|---|---|
| `enforce` | Le pod est refusé |
| `audit` | Le pod est accepté, une annotation est ajoutée au journal d'audit |
| `warn` | Le pod est accepté, l'utilisateur reçoit un avertissement |

```bash
kubectl label namespace appli \
  pod-security.kubernetes.io/enforce=baseline \
  pod-security.kubernetes.io/enforce-version=v1.37 \
  pod-security.kubernetes.io/audit=restricted \
  pod-security.kubernetes.io/warn=restricted
```

Fixer `enforce-version` évite qu'une montée de version durcisse les règles sans prévenir. Autre point utile : le mode `enforce` **ne s'applique pas aux objets `Deployment` ou `Job`**, seulement aux pods qu'ils créent [S3]. Un déploiement non conforme est donc accepté, mais il reste à zéro réplique.

Un pod conforme à `restricted` doit au minimum [S9] : interdire l'élévation de privilèges, ne pas tourner en root, retirer toutes les capacités Linux (seule `NET_BIND_SERVICE` peut être rendue), activer un profil seccomp, et n'utiliser que certains types de volumes (`hostPath` est exclu).

### Le chiffrement des secrets au repos
Par défaut, le serveur d'API écrit les ressources **en clair** dans `etcd` [S1]. L'encodage base64 d'un `Secret` n'est pas un chiffrement [S10]. L'option `--encryption-provider-config` désigne un fichier listant les fournisseurs ; **le premier de la liste sert à écrire**, les suivants à relire l'existant.

| Fournisseur | Appréciation donnée par la documentation [S1] |
|---|---|
| `identity` | Aucun chiffrement ; valeur par défaut |
| `aescbc` | Faible, déconseillé (attaques sur le remplissage) |
| `aesgcm` | À n'utiliser qu'avec une rotation automatique ; clé à changer toutes les 200 000 écritures |
| `secretbox` | Solide (XSalsa20 et Poly1305), mais algorithmes parfois non admis dans les environnements très réglementés |
| `kms` v2 | Le plus solide : la clé maîtresse reste dans un service de gestion de clés externe ; stable depuis la 1.29 |

Une clé locale protège d'un vol de la base `etcd` ou de sa sauvegarde, **pas de la compromission de la machine** qui héberge le serveur d'API, puisque la clé y est stockée [S1]. Les secrets créés avant l'activation restent en clair jusqu'à leur prochaine écriture ; il faut les réécrire :

```bash
kubectl get secrets --all-namespaces -o json | kubectl replace -f -
```

### Le journal d'audit
Sans `--audit-policy-file`, **aucun événement n'est enregistré** [S2]. La politique est une liste de règles ; la première qui correspond fixe le niveau :

| Niveau | Contenu enregistré |
|---|---|
| `None` | Rien |
| `Metadata` | Qui, quand, quoi, résultat ; sans le corps |
| `Request` | Métadonnées et corps de la requête |
| `RequestResponse` | Tout, y compris la réponse |

Règle à retenir : ne **jamais** dépasser `Metadata` pour les `secrets`, les `configmaps` et les `serviceaccounts/token`, sinon le journal devient lui-même un dépôt de secrets.

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages: ["RequestReceived"]
rules:
  - level: None                       # bruit : tests de vie
    nonResourceURLs: ["/healthz*", "/livez*", "/readyz*", "/version"]
  - level: Metadata                   # jamais le contenu des secrets
    resources:
      - { group: "", resources: ["secrets", "configmaps", "serviceaccounts/token"] }
  - level: Request                    # changements de droits : garder le détail
    verbs: ["create", "update", "patch", "delete"]
    resources:
      - { group: rbac.authorization.k8s.io }
  - level: Metadata                   # accès interactifs aux conteneurs
    resources:
      - { group: "", resources: ["pods/exec", "pods/attach", "pods/portforward", "nodes/proxy"] }
  - level: Metadata                   # toute autre modification
    verbs: ["create", "update", "patch", "delete", "deletecollection"]
```

Le journal est ensuite envoyé hors du cluster, vers un serveur protégé [S11] : voir [[Journalisation_et_centralisation]].

### Versions et montées de version
Au 27/12/2026, le projet publie les versions 1.38 (1.38.0 du 16/12/2026, fin de vie le 28/02/2028), 1.37 (1.37.4, fin de vie le 28/10/2027) et 1.36 (1.36.8, fin de vie le 28/06/2027) [S4]. Règles d'écart à respecter pendant une montée de version [S12] :

- les serveurs d'API d'un même cluster ont au plus une version mineure d'écart ;
- le kubelet n'est **jamais plus récent** que le serveur d'API, et au plus trois versions mineures plus ancien.

On met donc à jour le plan de contrôle d'abord, les nœuds ensuite.

## Risques et attaques
- **Évasion vers l'hôte** : un pod privilégié ou un volume `hostPath` donne accès au nœud. La matrice ATT&CK pour les conteneurs classe cette technique sous le nom *Escape to Host* [S13].
- **Déploiement d'un conteneur malveillant** par un compte ayant le droit de créer des pods (*Deploy Container*, T1610) [S14].
- **Vol de la base `etcd` ou de sa sauvegarde** : sans chiffrement au repos, tous les secrets sont lisibles. L'accès en écriture à `etcd` équivaut à être root sur tout le cluster [S11].
- **Service de métadonnées du cloud** : l'adresse `169.254.169.254`, accessible par défaut depuis les pods, peut livrer les identifiants du nœud [S7] [S11].
- **Détournement de trafic par `externalIPs`** (CVE-2020-8554) : le contrôleur d'admission `DenyServiceExternalIPs` bloque les nouveaux usages [S7] [S15].
- **Saturation d'un nœud** par un pod sans limite de mémoire [S7].
- **Exemption mal comprise** : exempter un *utilisateur* de Pod Security Admission ne vaut que pour les pods qu'il crée directement, pas pour ceux d'un `Deployment` [S3]. La tentation est alors d'exempter le contrôleur, ce qui exempterait tout le monde.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ne pas exposer l'API, le kubelet et `etcd` sur Internet | Essentiel | Recommandation | [S7] |
| Kubelet : accès anonyme coupé, autorisation `Webhook` | Essentiel | Recommandation | [S8] |
| Autorisateurs `Node` et `RBAC`, avec l'admission `NodeRestriction` | Essentiel | Recommandation | [S11] |
| Profil `baseline` imposé partout, `restricted` pour les applications qui le supportent | Essentiel | Recommandation | [S7] [S9] |
| Utiliser une version encore maintenue, avec les derniers correctifs | Essentiel | Recommandation | [S4] |
| Limite de mémoire sur chaque charge de travail | Essentiel | Recommandation | [S7] |
| Chiffrement des secrets au repos, puis réécriture des secrets existants | Renforcé | Recommandation | [S1] |
| Journal d'audit activé et archivé sur un serveur sécurisé | Renforcé | Recommandation | [S11] |
| TLS mutuel pour `etcd`, avec une autorité de certification dédiée | Renforcé | Recommandation | [S7] |
| Accès des pods au service de métadonnées du cloud filtré | Renforcé | Recommandation | [S7] |
| Certificats intermédiaires et finaux de 3 ans au plus ; revue des accès au moins tous les 24 mois | Renforcé | Recommandation | [S7] |
| Clé de chiffrement dans un service externe (KMS v2) | Élevé | Recommandation | [S1] |
| Applications sensibles sur des nœuds dédiés ou dans un moteur cloisonné | Élevé | Recommandation | [S7] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine de test sans données. Le conteneur k3s tourne en mode privilégié : ne pas le lancer sur un poste de production. Aucun port n'est publié.

Exercice testé le 27/12/2026 avec Docker et k3s `v1.37.4+k3s1`.

**1. Préparer trois fichiers** dans un dossier `lab/` : `audit.yaml` (la politique ci-dessus), `psa.yaml` et `config.yaml`.

```yaml
# psa.yaml : profil par défaut de tous les espaces de noms
apiVersion: apiserver.config.k8s.io/v1
kind: AdmissionConfiguration
plugins:
  - name: PodSecurity
    configuration:
      apiVersion: pod-security.admission.config.k8s.io/v1
      kind: PodSecurityConfiguration
      defaults:
        enforce: "baseline"
        enforce-version: "latest"
        audit: "restricted"
        audit-version: "latest"
        warn: "restricted"
        warn-version: "latest"
      exemptions:
        usernames: []
        runtimeClasses: []
        namespaces: ["kube-system"]
```

```yaml
# config.yaml : configuration de k3s
secrets-encryption: true
disable: ["traefik", "metrics-server"]
kube-apiserver-arg:
  - "enable-admission-plugins=NodeRestriction"
  - "admission-control-config-file=/lab/psa.yaml"
  - "audit-policy-file=/lab/audit.yaml"
  - "audit-log-path=/var/log/k8s-audit.log"
  - "audit-log-maxage=30"
  - "audit-log-maxbackup=10"
  - "audit-log-maxsize=100"
```

**2. Démarrer le cluster.**

```bash
docker network create lab-k8s
docker run -d --name lab-k3s --privileged --network lab-k8s --memory 3g \
  -v "$PWD/lab:/lab:ro" rancher/k3s:v1.37.4-k3s1 server --config /lab/config.yaml
docker exec -it lab-k3s sh          # la suite se passe dans ce conteneur
kubectl get nodes                   # attendre l'état Ready
```

**3. Tenter un pod privilégié.**

```bash
kubectl create ns appli
kubectl -n appli run privilegie --image=busybox:1.37 --privileged -- sleep 3600
```
Résultat obtenu avec un manifeste équivalent :
```text
Error from server (Forbidden): pods "privilegie" is forbidden: violates PodSecurity
"baseline:latest": privileged (container "c" must not set securityContext.privileged=true)
```

**4. Constater le piège du `Deployment`.**

```bash
kubectl create ns strict
kubectl label ns strict pod-security.kubernetes.io/enforce=restricted
kubectl -n strict create deployment web --image=busybox:1.37 -- sleep 3600
kubectl -n strict get deploy,pods
kubectl -n strict get events --field-selector reason=FailedCreate
```
```text
deployment.apps/web created
NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/web   0/1     0            0           4s
```
La commande réussit, mais aucun pod n'existe : la cause est dans les événements, pas dans le retour de la commande.

**5. Lancer un pod conforme à `restricted`.**

```yaml
apiVersion: v1
kind: Pod
metadata: { name: conforme, namespace: strict }
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    runAsGroup: 10001
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: c
      image: busybox:1.37
      command: ["sleep", "3600"]
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: ["ALL"] }
      resources:
        requests: { cpu: 10m, memory: 16Mi }
        limits: { memory: 32Mi }
```
```bash
kubectl -n strict exec conforme -- sh -c \
  'id; grep -E "CapEff|NoNewPrivs|Seccomp:" /proc/self/status; touch /x'
```
```text
uid=10001 gid=10001 groups=10001
CapEff:	0000000000000000
NoNewPrivs:	1
Seccomp:	2
touch: /x: Read-only file system
```
Aucune capacité, pas d'élévation possible, filtre seccomp actif, système de fichiers en lecture seule.

**6. Mesurer l'effet d'un durcissement avant de l'appliquer.**

```bash
kubectl label --dry-run=server --overwrite ns appli pod-security.kubernetes.io/enforce=restricted
```
```text
Warning: existing pods in namespace "appli" violate the new PodSecurity enforce level "restricted:latest"
Warning: simple: allowPrivilegeEscalation != false, unrestricted capabilities, runAsNonRoot != true, seccompProfile
```
*(l'espace de noms contenait un pod ordinaire nommé `simple`.)*

**7. Vérifier le chiffrement au repos.**

```bash
kubectl -n appli create secret generic bdd --from-literal=mdp=Lab-Secret-123
k3s secrets-encrypt status
grep -c  'Lab-Secret-123' /var/lib/rancher/k3s/server/db/state.db
grep -ao 'k8s:enc:[a-z]*:v1:[a-z]*' /var/lib/rancher/k3s/server/db/state.db | sort | uniq -c
```
```text
Encryption Status: Enabled
 *      AES-CBC   aescbckey
0
      8 k8s:enc:aescbc:v1:aescbckey
```
Le mot de passe n'apparaît pas dans la base. En revanche, k3s utilise par défaut `aescbc`, que la documentation de Kubernetes déconseille : k3s accepte aussi `secretbox`, avec l'option `secrets-encryption-provider` [S16].

**8. Lire le journal d'audit.**

```bash
kubectl -n appli get secret bdd
grep '"name":"bdd"' /var/log/k8s-audit.log | tail -1
grep -c 'Lab-Secret' /var/log/k8s-audit.log
```
On retrouve `"verb":"get"`, l'utilisateur, l'adresse source, `"code":200`, et le second comptage renvoie `0` : la valeur du secret n'a pas fui dans le journal.

**9. Contrôler le kubelet et les ports depuis une autre machine du réseau de lab.**

```bash
docker run --rm --network lab-k8s alpine:3.20 sh -c '
  apk add -q curl
  curl -sk -w " [%{http_code}]\n" https://lab-k3s:10250/pods
  for p in 2379 6443 10250 10257 10259; do nc -z -w2 lab-k3s $p && echo $p ouvert || echo $p ferme; done'
```
```text
Unauthorized [401]
2379 ferme
6443 ouvert
10250 ouvert
10257 ferme
10259 ferme
```
Une réponse `401` est le résultat attendu ; une liste de pods signalerait un accès anonyme.

**10. Nettoyer.**

```bash
docker rm -f lab-k3s && docker network rm lab-k8s
```

Question : pourquoi le chiffrement des secrets par une clé locale protège-t-il une sauvegarde d'`etcd`, mais pas un plan de contrôle compromis ?

## Fiches liées
- [[Kubernetes_fondamentaux_de_securite]]
- [[Kubernetes_RBAC_et_comptes_de_service]]
- [[Kubernetes_politiques_reseau]]
- [[Securite_des_images_et_du_registre]]
- [[Docker_bonnes_pratiques]]
- [[Niveaux_d_isolation]]
- [[Journalisation_et_centralisation]]

## Sources
- [S1] *Encrypting Confidential Data at Rest*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/
- [S2] *Auditing*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/
- [S3] *Pod Security Admission*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/pod-security-admission/
- [S4] *Releases*, Kubernetes (projet), version consultée le 2026-12-27, 2026-12-27 — https://kubernetes.io/releases/
- [S5] *Ports and Protocols*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/networking/ports-and-protocols/
- [S6] *Kubernetes API Server Bypass Risks*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/api-server-bypass-risks/
- [S7] *Security Checklist*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/security-checklist/
- [S8] *Kubelet authentication/authorization*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/access-authn-authz/kubelet-authn-authz/
- [S9] *Pod Security Standards*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/pod-security-standards/
- [S10] *Good practices for Kubernetes Secrets*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/secrets-good-practices/
- [S11] *Securing a Cluster*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/tasks/administer-cluster/securing-a-cluster/
- [S12] *Version Skew Policy*, Kubernetes (projet), version consultée le 2026-12-27, 2026-12-27 — https://kubernetes.io/releases/version-skew-policy/
- [S13] *Containers Matrix*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/matrices/enterprise/containers/
- [S14] *Deploy Container (T1610)*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/techniques/T1610/
- [S15] *Admission Controllers in Kubernetes*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/
- [S16] *Secrets Encryption*, K3s (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.k3s.io/security/secrets-encryption
