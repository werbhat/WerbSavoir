---
id: SAV-08-005
titre: Kubernetes - fondamentaux de sécurité
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Conteneurs
niveau: Élevé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Kubernetes Security Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Kubernetes_Security_Cheat_Sheet.html
  - titre: "Security Checklist"
    organisme: Kubernetes (projet)
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://kubernetes.io/docs/concepts/security/security-checklist/
  - titre: "Role Based Access Control Good Practices"
    organisme: Kubernetes (projet)
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://kubernetes.io/docs/concepts/security/rbac-good-practices/
  - titre: "Pod Security Standards"
    organisme: Kubernetes (projet)
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://kubernetes.io/docs/concepts/security/pod-security-standards/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Kubernetes : fondamentaux de sécurité

## L'essentiel en 3 lignes
- Kubernetes orchestre des conteneurs ; sa sécurité repose sur le contrôle d'accès à son API, le réseau et les droits accordés à chaque charge de travail.
- Le groupe `system:masters` donne un accès total qui contourne tout contrôle RBAC : à réserver aux situations d'urgence [S3].
- Les « Pod Security Standards » définissent trois niveaux, du plus permissif (`Privileged`) au plus restrictif [S4].

## Fonctionnement
La liste de vérification officielle du projet Kubernetes recommande notamment : ne pas utiliser le groupe `system:masters` pour l'authentification courante, protéger l'autorité de certification racine, réviser périodiquement les accès, restreindre l'exposition publique de l'API Kubernetes, du kubelet et d'etcd, et appliquer des politiques réseau par défaut (refus entrant et sortant) [S2]. Les bonnes pratiques RBAC ajoutent : attribuer les droits au niveau de l'espace de noms plutôt qu'au niveau du cluster quand c'est possible, éviter les permissions par caractère générique (`*`), et limiter le montage automatique des jetons de compte de service [S3].
Les « Pod Security Standards » définissent trois profils cumulatifs — `Privileged` (aucune restriction), `Baseline` (bloque les élévations de privilèges connues) et `Restricted` (le plus strict) — appliqués au niveau de l'espace de noms [S4].

## Risques et attaques
- Pods exécutés avec le profil `Privileged` par défaut, alors qu'une application ordinaire n'en a pas besoin (norme : Pod Security Standards).
- Liaisons de rôle (`ClusterRoleBinding`) accordant des droits cluster entiers à un compte de service applicatif (recommandation).
- API Kubernetes, kubelet ou etcd exposés directement sur Internet (recommandation).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Appliquer le profil `Restricted` ou `Baseline` des Pod Security Standards selon la charge de travail | Renforcé | Recommandation | [S4] |
| RBAC au niveau de l'espace de noms, sans caractère générique, sans `system:masters` en usage courant | Essentiel | Recommandation | [S3] |
| API, kubelet et etcd non exposés publiquement sur Internet | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun cluster réel requis (exercice de lecture de manifestes YAML).

```bash
# Exercice sur table : comparer deux extraits de manifeste Pod et dire lequel
# respecte le profil « Restricted » des Pod Security Standards.
# Exemple non conforme : securityContext.privileged: true
# Exemple conforme   : securityContext.runAsNonRoot: true,
#                      capabilities.drop: ["ALL"], allowPrivilegeEscalation: false
```

Question : quelle différence pratique entre le profil `Baseline` et le profil `Restricted` des Pod Security Standards ?

## Fiches liées
- [[Kubernetes_durcissement_du_cluster]]
- [[Kubernetes_RBAC_et_comptes_de_service]]
- [[Kubernetes_politiques_reseau]]
- [[Securite_des_images_et_du_registre]]
- [[Docker_bonnes_pratiques]]
- [[Moindre_privilege_et_separation_des_taches]]
- [[Securite_des_hyperviseurs]]

## Sources
- [S1] *Kubernetes Security Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Kubernetes_Security_Cheat_Sheet.html
- [S2] *Security Checklist*, Kubernetes (projet), version consultée le 2026-12-26, 2026-12-26 — https://kubernetes.io/docs/concepts/security/security-checklist/
- [S3] *Role Based Access Control Good Practices*, Kubernetes (projet), version consultée le 2026-12-26, 2026-12-26 — https://kubernetes.io/docs/concepts/security/rbac-good-practices/
- [S4] *Pod Security Standards*, Kubernetes (projet), version consultée le 2026-12-26, 2026-12-26 — https://kubernetes.io/docs/concepts/security/pod-security-standards/
