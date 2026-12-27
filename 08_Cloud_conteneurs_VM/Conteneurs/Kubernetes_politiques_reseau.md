---
id: SAV-08-013
titre: Kubernetes, politiques réseau
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Conteneurs
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Network Policies"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/services-networking/network-policies/
  - titre: "Networking Services"
    organisme: K3s (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.k3s.io/networking/networking-services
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
  - titre: "Securing a Cluster"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/tasks/administer-cluster/securing-a-cluster/
  - titre: "Role Based Access Control Good Practices"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/rbac-good-practices/
  - titre: "Pod Security Standards"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/pod-security-standards/
  - titre: "Security Checklist"
    organisme: Kubernetes (projet)
    version: "documentation v1.38"
    date: 2026-12-27
    url: https://kubernetes.io/docs/concepts/security/security-checklist/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Kubernetes, politiques réseau

## L'essentiel en 3 lignes
- Sans politique réseau, **tout pod peut joindre tout autre pod**, y compris d'un autre espace de noms [S1].
- Une `NetworkPolicy` ne fait qu'autoriser : on commence par un refus par défaut, puis on ouvre flux par flux. Elle n'a d'effet que si le composant réseau du cluster la prend en charge [S1].
- Pour qu'une connexion passe, **les deux côtés** doivent l'accepter : la sortie de la source et l'entrée de la destination [S1].

## Fonctionnement

### Le modèle réseau de départ
Chaque pod a sa propre adresse IP et peut parler à tous les autres. L'espace de noms est une séparation *administrative*, pas une barrière réseau. C'est l'équivalent d'un réseau à plat, sans segmentation : voir [[Segmentation_et_zones]].

### Qui applique les règles ?
La `NetworkPolicy` est un simple objet de l'API. C'est l'extension réseau (CNI) qui la traduit en filtrage. Si l'extension ne la gère pas, **la politique est acceptée sans erreur et ne fait rien** [S1]. La documentation de Kubernetes propose des guides pour Antrea, Calico, Cilium et Kube-router [S1]. k3s embarque son propre contrôleur de politiques, fondé sur kube-router [S2], actif dès qu'une politique existe [S3].

La seule preuve valable est donc un **test de connexion**, pas la présence de l'objet.

### La règle d'isolation
- Un pod n'est isolé en entrée que si au moins une politique le sélectionne avec `Ingress` dans `policyTypes`. Même principe, séparément, pour `Egress`.
- Dès qu'il est isolé, seul ce qui est autorisé passe.
- Les politiques **s'additionnent**. Il n'y a ni ordre, ni priorité, ni règle de refus explicite.
- Les réponses à une connexion autorisée passent sans règle supplémentaire.
- Si `policyTypes` est absent, `Ingress` est toujours appliqué, et `Egress` seulement si la politique contient des règles de sortie. L'écrire toujours en clair.

### Anatomie d'une politique
```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api, namespace: magasin }
spec:
  podSelector: { matchLabels: { app: api } }   # à qui s'applique la politique
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - podSelector: { matchLabels: { app: web } }        # même espace de noms
        - namespaceSelector:                                 # autre espace de noms…
            matchLabels: { kubernetes.io/metadata.name: supervision }
          podSelector: { matchLabels: { app: sonde } }       # … ET ce pod précis
      ports: [{ protocol: TCP, port: 8080 }]
  egress:
    - to: [{ podSelector: { matchLabels: { app: bdd } } }]
      ports: [{ protocol: TCP, port: 5432 }]
```

| Sélecteur | Désigne |
|---|---|
| `podSelector` seul | Des pods du **même** espace de noms |
| `namespaceSelector` seul | **Tous** les pods des espaces de noms choisis |
| Les deux dans le **même** élément | Ces pods, dans ces espaces de noms (ET) |
| Les deux dans **deux** éléments | L'un ou l'autre (OU) |
| `ipBlock` | Une plage d'adresses, avec exclusions ; prévu pour les adresses extérieures au cluster |
| `podSelector: {}` | Tous les pods de l'espace de noms |

L'étiquette `kubernetes.io/metadata.name` est posée automatiquement par Kubernetes sur chaque espace de noms : elle permet de désigner un espace de noms par son nom.

### Le piège du tiret
```yaml
# ET : les pods « sonde » de l'espace « supervision »
- namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: supervision } }
  podSelector:       { matchLabels: { app: sonde } }

# OU : tous les pods de « supervision », plus les pods « sonde » locaux
- namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: supervision } }
- podSelector:       { matchLabels: { app: sonde } }
```
Un seul tiret de différence, et l'accès s'ouvre à un espace de noms entier. `kubectl describe netpol` permet de voir la différence : le cas « OU » affiche plusieurs blocs `From:`.

### Ce que les politiques réseau ne savent pas faire
En version 1.38, l'API standard ne permet pas [S1] :

- d'écrire un refus explicite, ni une politique par défaut pour tout le cluster ;
- de cibler un `Service` par son nom, ni un nœud par son identité Kubernetes ;
- de journaliser les connexions acceptées ou refusées ;
- de traiter ce qui relève de TLS (il faut un maillage de services ou un contrôleur d'entrée) ;
- d'empêcher l'accès au pod depuis lui-même ou **depuis le nœud qui l'héberge**.

Certaines extensions réseau comblent une partie de ces manques avec leurs propres objets, qui ne sont alors plus portables.

L'effet d'une nouvelle politique sur une connexion **déjà ouverte** dépend de l'extension réseau : elle peut être coupée ou non [S1]. En réponse à incident, isoler un pod par une politique ne garantit donc pas la coupure immédiate de l'attaquant.

### Méthode de mise en place
1. **Recenser les flux** réels : qui parle à qui, sur quel port.
2. **Vérifier que l'extension réseau applique les politiques**, par un test.
3. **Refuser par défaut** l'entrée et la sortie dans un espace de noms pilote.
4. **Rouvrir le DNS**, sinon plus aucun nom ne se résout.
5. **Ouvrir chaque flux**, des deux côtés.
6. **Tester** les flux autorisés *et* les flux interdits.
7. **Ranger les politiques avec le code** de l'application, et généraliser.

## Risques et attaques
- **Déplacement latéral** : un frontal compromis joint directement la base de données ou les outils internes d'un autre espace de noms. ATT&CK recense la découverte de services réseau (*Network Service Discovery*) dans la matrice des conteneurs [S4].
- **Vol des identifiants du nœud** par le service de métadonnées du cloud (`169.254.169.254`), accessible par défaut depuis les pods [S5].
- **Exfiltration** : sans filtrage de sortie, un pod compromis envoie ses données n'importe où.
- **Fausse assurance** : politiques présentes, mais extension réseau qui ne les applique pas.
- **Étiquettes modifiables** : les politiques reposent sur des étiquettes. Qui peut modifier celles d'un espace de noms peut s'ouvrir un accès [S6] ; il en va de même pour les étiquettes des pods (avis).
- **Pods sur le réseau de l'hôte** (`hostNetwork: true`) : ils utilisent l'adresse du nœud, et l'effet des politiques sur eux n'est pas défini : la plupart des extensions réseau les ignorent [S1]. Le profil `baseline` interdit ce réglage [S7].
- **Sortie DNS ouverte** : elle reste un canal d'exfiltration possible. La limiter au DNS du cluster et surveiller les requêtes : voir [[DNS_et_sa_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Extension réseau prenant en charge les politiques réseau, effet vérifié par un test | Essentiel | Recommandation | [S8] |
| Politique de refus par défaut dans chaque espace de noms, en entrée et en sortie | Essentiel | Recommandation | [S8] |
| Politiques d'entrée et de sortie sur toutes les charges de travail | Renforcé | Recommandation | [S8] |
| Accès au service de métadonnées du cloud filtré | Essentiel | Recommandation | [S8] [S5] |
| Usage de `LoadBalancer` et `externalIPs` restreint | Renforcé | Recommandation | [S8] |
| Modification des étiquettes d'espaces de noms réservée aux administrateurs | Renforcé | Recommandation | [S6] |
| Pas de `hostNetwork` pour les applications (profil `baseline`) | Essentiel | Recommandation | [S7] |
| Chiffrement des flux internes (extension réseau ou maillage de services) | Élevé | Recommandation | [S8] |
| Tests de flux rejoués à chaque changement | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Bloquer le service de métadonnées** tout en laissant sortir vers Internet :
```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: sortie-sans-metadonnees, namespace: magasin }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - ipBlock: { cidr: 0.0.0.0/0, except: ["169.254.169.254/32"] }
```
Cette politique autorise tout le reste : elle est un premier pas, pas un remplacement du refus par défaut. Comme les politiques s'additionnent, une autre règle plus large annulerait l'exclusion.

*Cet extrait n'a pas été testé dans le lab, qui n'a pas de service de métadonnées.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine de test. Utiliser le cluster k3s jetable décrit dans [[Kubernetes_durcissement_du_cluster]].

Exercice testé le 27/12/2026 sur k3s `v1.37.4+k3s1`. Décor : une boutique à trois étages (`web` → `api` → `bdd`), une sonde de supervision et un intrus.

**1. Déployer le décor.**

```bash
for n in magasin supervision intrus; do kubectl create ns $n; done
mk() { # espace nom port
cat <<X
apiVersion: v1
kind: Pod
metadata: {name: $2, namespace: $1, labels: {app: $2}}
spec:
  containers: [{name: c, image: "busybox:1.37",
    command: ["sh","-c","mkdir -p /w; echo $2 > /w/index.html; httpd -f -p $3 -h /w"]}]
---
apiVersion: v1
kind: Service
metadata: {name: $2, namespace: $1}
spec: {selector: {app: $2}, ports: [{port: $3}]}
---
X
}
{ mk magasin web 8080; mk magasin api 8080; mk magasin bdd 5432
  mk supervision sonde 8080; mk intrus pod 8080; } | kubectl apply -f -
```
*(Le pod `bdd` est un simple serveur HTTP écoutant sur 5432 : il suffit pour tester le filtrage.)*

**2. Écrire le test**, à rejouer après chaque étape.

```bash
t() { kubectl -n $1 exec $2 -- wget -qO- -T 3 http://$3:$4 >/dev/null 2>&1 && r=OUVERT || r=bloque
      printf '%-12s %-6s -> %-20s %-5s %s\n' $1 $2 $3 $4 $r; }
tout() { t magasin web api.magasin 8080;  t magasin api bdd.magasin 5432
         t magasin web bdd.magasin 5432;  t intrus pod web.magasin 8080
         t intrus pod bdd.magasin 5432;   t supervision sonde api.magasin 8080
         t magasin web sonde.supervision 8080; }
tout
```
Résultat sans politique : **les sept flux sont `OUVERT`**, y compris l'intrus vers la base.

**3. Refuser par défaut.**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: tout-refuser, namespace: magasin }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
```
Les sept flux passent à `bloque`. La résolution de noms échoue aussi depuis `magasin`.

**4. Rouvrir le DNS, puis la sortie de `web` vers `api`.**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: dns, namespace: magasin }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }
          podSelector: { matchLabels: { k8s-app: kube-dns } }
      ports: [{ protocol: UDP, port: 53 }, { protocol: TCP, port: 53 }]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: web-vers-api, namespace: magasin }
spec:
  podSelector: { matchLabels: { app: web } }
  policyTypes: [Egress]
  egress:
    - to: [{ podSelector: { matchLabels: { app: api } } }]
      ports: [{ protocol: TCP, port: 8080 }]
```
Le nom se résout de nouveau, mais `web → api` reste `bloque` : `api` n'accepte encore personne en entrée. C'est la règle des deux côtés.

**5. Ouvrir les entrées**, avec la politique `api` donnée plus haut et celle-ci :

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: bdd, namespace: magasin }
spec:
  podSelector: { matchLabels: { app: bdd } }
  policyTypes: [Ingress]
  ingress:
    - from: [{ podSelector: { matchLabels: { app: api } } }]
      ports: [{ protocol: TCP, port: 5432 }]
```
Résultat obtenu :
```text
intrus       pod    -> bdd.magasin          5432  bloque
intrus       pod    -> web.magasin          8080  bloque
magasin      api    -> bdd.magasin          5432  OUVERT
magasin      web    -> api.magasin          8080  OUVERT
magasin      web    -> bdd.magasin          5432  bloque
magasin      web    -> sonde.supervision    8080  bloque
supervision  sonde  -> api.magasin          8080  OUVERT
```
Seuls les trois flux prévus passent. Un `web` compromis ne peut plus joindre la base.

**6. Provoquer le piège du tiret.** Ajouter un pod quelconque dans `supervision`, puis séparer les deux sélecteurs de la politique `api` en deux éléments.

```bash
kubectl -n supervision run autre --image=busybox:1.37 --labels=app=autre -- sleep 3600
t supervision autre api.magasin 8080      # avec la bonne écriture
# … modifier la politique : un tiret devant podSelector …
t supervision autre api.magasin 8080      # avec la mauvaise
```
```text
supervision  autre  -> api.magasin          8080  bloque
supervision  autre  -> api.magasin          8080  OUVERT
```

**7. Vérifier la limite du nœud.** Depuis le nœud (le conteneur k3s), joindre directement la base :

```bash
IP=$(kubectl -n magasin get pod bdd -o jsonpath='{.status.podIP}')
wget -qO- -T 3 http://$IP:5432            # répond « bdd »
```
La base répond malgré les politiques : un nœud compromis n'est pas arrêté par elles.

**8. Repérer les espaces de noms sans politique.**

```bash
for n in $(kubectl get ns -o name | cut -d/ -f2); do
  printf '%-16s %s\n' $n $(kubectl -n $n get netpol --no-headers 2>/dev/null | wc -l)
done
```

Question : la politique `bdd` ne déclare que `Ingress`. Le pod `bdd` peut-il ouvrir une connexion vers Internet ? *(Non : `tout-refuser` l'isole aussi en sortie ; seul le DNS lui est ouvert.)*

## Fiches liées
- [[Kubernetes_fondamentaux_de_securite]]
- [[Kubernetes_durcissement_du_cluster]]
- [[Kubernetes_RBAC_et_comptes_de_service]]
- [[Segmentation_et_zones]]
- [[DNS_et_sa_securite]]

## Sources
- [S1] *Network Policies*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/services-networking/network-policies/
- [S2] *Networking Services*, K3s (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.k3s.io/networking/networking-services
- [S3] *CIS Hardening Guide*, K3s (projet), version consultée le 2026-12-27, 2026-12-27 — https://docs.k3s.io/security/hardening-guide
- [S4] *Containers Matrix*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/matrices/enterprise/containers/
- [S5] *Securing a Cluster*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/tasks/administer-cluster/securing-a-cluster/
- [S6] *Role Based Access Control Good Practices*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/rbac-good-practices/
- [S7] *Pod Security Standards*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/pod-security-standards/
- [S8] *Security Checklist*, Kubernetes (projet), version documentation v1.38, 2026-12-27 — https://kubernetes.io/docs/concepts/security/security-checklist/
