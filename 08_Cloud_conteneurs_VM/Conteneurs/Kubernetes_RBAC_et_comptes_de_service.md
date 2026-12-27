---
id: SAV-08-012
titre: Kubernetes, RBAC et comptes de service
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Conteneurs
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Role Based Access Control Good Practices"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/rbac-good-practices/
  - titre: "Configure Service Accounts for Pods"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/
  - titre: "Using RBAC Authorization"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/access-authn-authz/rbac/
  - titre: "Service Accounts"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/service-accounts/
  - titre: "Managing Service Accounts"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/access-authn-authz/service-accounts-admin/
  - titre: "kube-apiserver"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/
  - titre: "CIS Hardening Guide"
    organisme: K3s (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.k3s.io/security/hardening-guide
  - titre: "Containers Matrix"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/matrices/enterprise/containers/
  - titre: "Security Checklist"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/security-checklist/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Kubernetes, RBAC et comptes de service

## L'essentiel en 3 lignes
- RBAC répond à une question : *qui* peut faire *quelle action* sur *quelle ressource*, et *où*. Il ne sait qu'accorder ; il n'existe pas de règle de refus.
- Plusieurs droits d'apparence anodine mènent à la prise de contrôle : lister les secrets, créer des pods, `escalate`, `bind`, `impersonate`, `nodes/proxy` [S1].
- Un compte de service est l'identité d'une application. Par défaut, son jeton est monté dans chaque pod : le retirer quand l'application n'appelle pas l'API [S2].

## Fonctionnement

### Les quatre objets RBAC
| Objet | Portée | Rôle |
|---|---|---|
| `Role` | Un espace de noms | Liste de droits |
| `ClusterRole` | Tout le cluster | Liste de droits, y compris sur des ressources sans espace de noms (nœuds, volumes persistants…) |
| `RoleBinding` | Un espace de noms | Donne un `Role` ou un `ClusterRole` à des sujets, **dans cet espace de noms seulement** |
| `ClusterRoleBinding` | Tout le cluster | Donne un `ClusterRole` à des sujets, partout |

Le cas utile à retenir : un `RoleBinding` peut pointer vers un `ClusterRole`. On définit un jeu de droits une seule fois, puis on l'accorde espace de noms par espace de noms [S3].

### Les sujets
| Type | Origine |
|---|---|
| `User` | Extérieur au cluster (certificat client, OIDC). Kubernetes ne stocke pas d'objet « utilisateur » |
| `Group` | Fourni par l'authentification, ou intégré (`system:authenticated`, `system:unauthenticated`, `system:masters`…) |
| `ServiceAccount` | Objet du cluster, rattaché à un espace de noms ; son nom complet est `system:serviceaccount:<espace>:<nom>` |

Conséquence à connaître : une liaison désigne un **nom**, pas une personne. Si un compte est supprimé puis recréé sous le même nom, le nouveau titulaire hérite des droits restés en place [S1]. Supprimer les liaisons fait partie du départ d'un collaborateur.

### Lire une règle
```yaml
rules:
  - apiGroups: [""]                    # "" = groupe principal (pods, secrets, services…)
    resources: ["pods", "pods/log"]    # une sous-ressource s'écrit avec une barre oblique
    verbs: ["get", "list", "watch"]
```
- **Verbes de lecture** : `get` (un objet nommé), `list` (tous), `watch` (suivi en continu).
- **Verbes d'écriture** : `create`, `update`, `patch`, `delete`, `deletecollection`.
- **Verbes spéciaux** : `bind`, `escalate`, `impersonate`.
- **Sous-ressources sensibles** : `pods/exec`, `pods/attach`, `pods/portforward`, `nodes/proxy`, `serviceaccounts/token`.

Le caractère générique `*` couvre aussi les types de ressources **ajoutés plus tard** : à éviter dans tous les rôles [S1].

### Les garde-fous intégrés
L'API empêche un utilisateur de créer un rôle contenant des droits qu'il ne possède pas lui-même. La règle s'applique aussi aux liaisons. Deux verbes lèvent ces protections [S3] :

- `escalate` sur les rôles : permet d'écrire un rôle plus puissant que soi ;
- `bind` sur les rôles : permet de se lier à un rôle que l'on ne possède pas.

### Le cas de `system:masters`
Les membres de ce groupe contournent **toute** vérification RBAC. Supprimer des liaisons ne leur retire rien, et le contournement vaut aussi pour un webhook d'autorisation [S1]. Ce groupe est réservé au secours ; pour le quotidien, utiliser un compte peu privilégié autorisé à en incarner un autre (*impersonation*) quand c'est nécessaire [S1].

### Les comptes de service
Chaque espace de noms possède un compte `default`, utilisé par tout pod qui n'en précise pas d'autre. Avec RBAC, il n'a que les droits de découverte de l'API accordés à tout compte authentifié [S4]. Le risque vient des droits ajoutés ensuite à `default` : ils profitent à **tous** les pods de l'espace de noms qui n'ont pas choisi leur compte.

**Trois façons d'obtenir un jeton :**

| Méthode | Durée | Usage |
|---|---|---|
| Jeton projeté dans le pod | Courte, renouvelée automatiquement par le kubelet | Cas normal |
| `kubectl create token <compte>` | Choisie, 10 minutes au minimum | Script ponctuel, outil externe |
| `Secret` de type `kubernetes.io/service-account-token` | Sans expiration | À éviter |

Le jeton est un JWT signé : il contient le compte, l'espace de noms, le pod et le nœud auxquels il est lié. Il cesse d'être accepté 60 secondes après la date de suppression de l'objet auquel il est lié [S5].

**Un détail qui surprend.** Le pod demande un jeton d'environ une heure (`expirationSeconds: 3607`), mais le jeton réellement émis peut être valable **un an**. L'option `--service-account-extend-token-expiration` du serveur d'API, active par défaut, prolonge les jetons injectés jusqu'à un an pour ne pas casser les anciennes applications qui ne relisent pas le fichier [S6]. L'exercice le montre. Un jeton volé reste donc utilisable bien plus longtemps qu'une heure, tant que son pod existe. Le guide de durcissement de k3s demande `service-account-extend-token-expiration=false` [S7] ; vérifier d'abord que les applications relisent leur jeton.

### Ne pas monter le jeton
```yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: web, namespace: boutique }
automountServiceAccountToken: false      # valeur par défaut pour ce compte
---
apiVersion: v1
kind: Pod
metadata: { name: web, namespace: boutique }
spec:
  serviceAccountName: web
  automountServiceAccountToken: false    # la valeur du pod l'emporte sur celle du compte
```
Quand les deux sont définis, c'est la valeur du pod qui gagne [S2] : un pod peut donc réactiver ce que le compte interdit. Une politique d'admission est nécessaire pour l'imposer.

## Risques et attaques
Les droits suivants permettent d'en obtenir d'autres [S1]. Ils sont à traiter comme des droits d'administration :

| Droit accordé | Ce qu'il permet réellement |
|---|---|
| `list` ou `watch` sur `secrets` | Lire **le contenu** de tous les secrets, même sans `get` |
| Créer des pods, `Deployment`, `Job`… | Monter tout secret de l'espace de noms et utiliser n'importe lequel de ses comptes de service |
| Créer un `PersistentVolume` | Accéder au système de fichiers du nœud par `hostPath` |
| `get` sur `nodes/proxy` | Exécuter des commandes dans tout conteneur du nœud, sans admission ni journal d'audit |
| `escalate`, `bind` | S'accorder des droits que l'on n'a pas |
| `impersonate` | Agir au nom d'un autre compte |
| Créer et approuver des demandes de certificat (CSR) | Obtenir un certificat au nom d'un composant du cluster |
| `create` sur `serviceaccounts/token` | Émettre un jeton pour un compte existant |
| Modifier les configurations de webhooks d'admission | Lire, voire modifier, tout objet admis dans le cluster |
| `patch` sur un `Namespace` | Changer ses étiquettes, donc assouplir le profil de sécurité des pods ou ouvrir une politique réseau |

Autres situations courantes :
- **Compte de chaîne d'intégration en `cluster-admin`** « pour que ça marche » : le vol du jeton de la chaîne donne le cluster.
- **Composant tiers installé avec des droits très larges** : relire le manifeste ou le graphique Helm avant l'installation.
- **Droits donnés à `system:unauthenticated`** : accessibles à toute personne qui joint l'API [S1].
- **Persistance** : l'ajout discret d'une liaison est une technique connue, *Additional Container Cluster Roles* dans ATT&CK [S8].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Accorder les droits par espace de noms (`RoleBinding`) dès que possible | Essentiel | Recommandation | [S1] |
| Pas de caractère générique dans les rôles | Essentiel | Recommandation | [S1] |
| `cluster-admin` seulement en cas de besoin réel ; pas d'usage courant de `system:masters` | Essentiel | Recommandation | [S1] [S9] |
| Un compte de service par application, aucun droit ajouté à `default` | Essentiel | Avis | — |
| `automountServiceAccountToken: false` si l'application n'appelle pas l'API | Essentiel | Recommandation | [S1] |
| Jetons courts (TokenRequest) à la place des jetons stockés en `Secret` | Essentiel | Recommandation | [S4] |
| Droit de créer des charges de travail réservé, avec un profil de sécurité des pods imposé | Renforcé | Recommandation | [S1] |
| Revue périodique des accès, au moins tous les 24 mois | Renforcé | Recommandation | [S9] |
| Vérifier et retirer les liaisons de `system:unauthenticated` non nécessaires | Renforcé | Recommandation | [S1] |
| Prolongation des jetons désactivée | Élevé | Recommandation | [S7] |
| Alerte sur toute création de `ClusterRoleBinding` dans le journal d'audit | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir. La revue à 24 mois est un maximum donné par le projet Kubernetes ; une revue annuelle est préférable (avis).*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine de test. Utiliser le cluster k3s jetable décrit dans [[Kubernetes_durcissement_du_cluster]].

Exercice testé le 27/12/2026 sur k3s `v1.37.4+k3s1`.

**1. Créer un compte en lecture seule.**

```bash
kubectl create ns boutique && kubectl create ns autre
kubectl -n boutique create sa lecteur
kubectl -n boutique create role lecture-pods --verb=get,list,watch --resource=pods,pods/log
kubectl -n boutique create rolebinding lecteur-lecture-pods \
  --role=lecture-pods --serviceaccount=boutique:lecteur
```

**2. Vérifier les droits sans se connecter avec ce compte.**

```bash
L=system:serviceaccount:boutique:lecteur
kubectl auth can-i list pods          -n boutique --as=$L   # yes
kubectl auth can-i list pods          -n autre    --as=$L   # no
kubectl auth can-i get secrets        -n boutique --as=$L   # no
kubectl auth can-i create pods/exec   -n boutique --as=$L   # no
kubectl auth can-i --list             -n boutique --as=$L   # tout ce qu'il peut faire
```

**3. Prouver que `list` révèle les secrets.**

```bash
kubectl -n boutique create secret generic api --from-literal=cle=Lab-Secret-456
kubectl -n boutique create role liste-secrets --verb=list --resource=secrets
kubectl -n boutique create rolebinding ls --role=liste-secrets --serviceaccount=boutique:lecteur
kubectl -n boutique get secret api --as=$L
kubectl -n boutique get secrets -o jsonpath='{.items[0].data.cle}' --as=$L
```
```text
Error from server (Forbidden): secrets "api" is forbidden: User "system:serviceaccount:boutique:lecteur"
cannot get resource "secrets" in API group "" in the namespace "boutique"
TGFiLVNlY3JldC00NTY=
```
Le `get` est refusé, le `list` livre la valeur (ici en base64). Supprimer ensuite cette liaison :
```bash
kubectl -n boutique delete rolebinding ls
```

**4. Vérifier le garde-fou contre l'escalade.** Un compte autorisé à créer des rôles essaie d'en créer un plus fort que lui.

```bash
kubectl -n boutique create sa deployeur
kubectl -n boutique create role gere-roles --verb=get,list,create \
  --resource=roles.rbac.authorization.k8s.io,rolebindings.rbac.authorization.k8s.io
kubectl -n boutique create rolebinding gere --role=gere-roles --serviceaccount=boutique:deployeur
kubectl -n boutique create rolebinding prise --clusterrole=admin \
  --serviceaccount=boutique:deployeur --as=system:serviceaccount:boutique:deployeur
```
```text
error: failed to create rolebinding: rolebindings.rbac.authorization.k8s.io "prise" is forbidden:
user "system:serviceaccount:boutique:deployeur" (…) is attempting to grant RBAC permissions not currently held:
{APIGroups:[""], Resources:["bindings"], Verbs:["get" "list" "watch"]}
…
```

**5. Observer les jetons.**

```bash
kubectl -n boutique create token lecteur --duration=5m
```
```text
error: failed to create token: (…) spec.expirationSeconds: Invalid value: 300:
may not specify a duration less than 10 minutes
```
Lancer ensuite un pod utilisant le compte `lecteur`, puis décoder son jeton :

```bash
kubectl -n boutique run avec --image=busybox:1.37 \
  --overrides='{"spec":{"serviceAccountName":"lecteur"}}' -- sleep 3600
kubectl -n boutique get pod avec \
  -o jsonpath='{.spec.volumes[0].projected.sources[0].serviceAccountToken}'
kubectl -n boutique exec avec -- cat /var/run/secrets/kubernetes.io/serviceaccount/token \
  | cut -d. -f2 | tr '_-' '/+' | base64 -d 2>/dev/null
```
Extrait obtenu :
```text
{"expirationSeconds":3607,"path":"token"}
{…,"exp":1829894971,"iat":1798358971,…,"warnafter":1798362578},…}
```
`exp − iat` = 31 536 000 secondes, soit **365 jours**, alors que le pod en demandait environ une heure. Le champ `warnafter` correspond à l'échéance d'une heure.

**6. Utiliser le jeton depuis le pod**, comme le ferait un attaquant ayant compromis l'application :

```bash
kubectl -n boutique exec avec -- sh -c '
  T=$(cat /var/run/secrets/kubernetes.io/serviceaccount/token)
  for u in namespaces/boutique/pods namespaces/boutique/secrets namespaces/autre/pods; do
    printf "$u : "
    wget -S -qO /dev/null --no-check-certificate --header "Authorization: Bearer $T" \
      https://kubernetes.default.svc/api/v1/$u 2>&1 | grep HTTP/ | head -1
  done'
```
```text
namespaces/boutique/pods :   HTTP/1.1 200 OK
namespaces/boutique/secrets :   HTTP/1.1 403 Forbidden
namespaces/autre/pods :   HTTP/1.1 403 Forbidden
```
L'attaquant est limité à ce que le rôle accorde. Avec `automountServiceAccountToken: false`, il n'aurait même pas de jeton : le dossier n'existe pas.

**7. Faire une revue des droits.**

```bash
# Qui est cluster-admin ?
kubectl get clusterrolebindings \
  -o custom-columns='LIAISON:.metadata.name,ROLE:.roleRef.name,SUJETS:.subjects[*].name' \
  | awk 'NR==1 || $2=="cluster-admin"'
# Quels rôles contiennent un verbe générique ?
kubectl get clusterroles -o custom-columns='NOM:.metadata.name,VERBES:.rules[*].verbs' | grep '\*'
# Quels droits pour les anonymes ?
kubectl get clusterrolebindings -o wide | grep unauthenticated
```
Sur ce cluster neuf, `cluster-admin` était donné au groupe `system:masters` et à un compte d'installation de k3s ; seul le rôle `system:public-info-viewer` était ouvert à `system:unauthenticated`.

Question : pourquoi donner à une équipe le droit de créer des `Deployment` revient-il à lui donner accès aux secrets de l'espace de noms ?

## Fiches liées
- [[Kubernetes_fondamentaux_de_securite]]
- [[Kubernetes_durcissement_du_cluster]]
- [[Kubernetes_politiques_reseau]]
- [[Moindre_privilege_et_separation_des_taches]]
- [[Identites_et_acces_dans_le_cloud]]
- [[Gestion_des_secrets_dans_le_code]]

## Sources
- [S1] *Role Based Access Control Good Practices*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/rbac-good-practices/
- [S2] *Configure Service Accounts for Pods*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/
- [S3] *Using RBAC Authorization*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/access-authn-authz/rbac/
- [S4] *Service Accounts*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/service-accounts/
- [S5] *Managing Service Accounts*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/access-authn-authz/service-accounts-admin/
- [S6] *kube-apiserver*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/
- [S7] *CIS Hardening Guide*, K3s (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.k3s.io/security/hardening-guide
- [S8] *Containers Matrix*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/matrices/enterprise/containers/
- [S9] *Security Checklist*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/security-checklist/
