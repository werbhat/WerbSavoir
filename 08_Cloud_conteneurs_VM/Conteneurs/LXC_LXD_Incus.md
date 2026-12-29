---
id: SAV-08-008
titre: LXC, LXD et Incus - fonctionnement et durcissement
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Conteneurs
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Incus - About instances"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/incus/docs/main/explanation/instances/
  - titre: "LXC - Security"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/lxc/security/
  - titre: "Incus - About security"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/incus/docs/main/explanation/security/
  - titre: "LXD - Security"
    organisme: Canonical
    version: "page consultée"
    date: 2026-12-26
    url: https://documentation.ubuntu.com/lxd/latest/explanation/security/
  - titre: "Proxmox Container Toolkit"
    organisme: Proxmox
    version: "page consultée"
    date: 2026-12-26
    url: https://pve.proxmox.com/pve-docs/chapter-pct.html
  - titre: "Incus - Instance options"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/incus/docs/main/reference/instance_options/
  - titre: "Incus - Project configuration"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/incus/docs/main/reference/projects/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# LXC, LXD et Incus : fonctionnement et durcissement

## L'essentiel en 3 lignes
- Un conteneur système exécute un **Linux complet** avec le noyau de l'hôte ; LXC le crée, LXD et Incus l'administrent [S1].
- **Non privilégié, toujours** : le projet LXC juge les conteneurs privilégiés impossibles à protéger contre leur propre root [S2].
- L'accès au service d'administration équivaut à **root sur l'hôte** [S3].

## Fonctionnement
### Qui fait quoi
| Outil | Niveau | Commandes | Stockage de la configuration |
|---|---|---|---|
| **LXC** | Bas : un conteneur à la fois | `lxc-create`, `lxc-start`, `lxc-attach` | `/var/lib/lxc/<nom>/config` |
| **LXD** (Canonical) | Service, API, images, grappe | `lxc launch`, `lxc config` | Base interne du service |
| **Incus** (Linux Containers) | Service, API, images, grappe | `incus launch`, `incus config` | Base interne du service |
| **Proxmox VE** | Interface et API | `pct create`, `pct set` | `/etc/pve/lxc/<id>.conf` |

Piège de nommage : la commande **`lxc`** est le client de **LXD**. Les outils de LXC s'écrivent avec un tiret (`lxc-start`).

### Privilégié ou non : la différence
| | Privilégié | Non privilégié |
|---|---|---|
| Root du conteneur sur l'hôte | UID 0 : root | Un utilisateur ordinaire, par exemple 100000 |
| Ce qui protège l'hôte | AppArmor ou SELinux, seccomp, capacités retirées : des filtres | L'absence de droits, et les filtres en plus |
| Position du projet LXC | Pas sûr ; un échappement n'est pas traité comme une faille urgente [S2] | Sûr par conception, si le noyau est à jour [S2] |
| Usage admis | Charges de confiance seulement | Usage normal |

LXD et Incus créent des conteneurs **non privilégiés par défaut** [S4][S3], Proxmox aussi [S5]. **LXC seul, lancé par root, crée un conteneur privilégié** tant que `lxc.idmap` n'est pas défini.

### Pas à pas avec LXC
**1. Réserver une plage d'identifiants** (une plage de 65536 par conteneur non fiable [S2]) :
```bash
echo "root:100000:65536" >> /etc/subuid
echo "root:100000:65536" >> /etc/subgid
```
**2. Écrire une configuration durcie**, `/etc/lxc/durci.conf` :
```ini
# Espace utilisateur : root du conteneur = utilisateur 100000 de l'hôte
lxc.idmap = u 0 100000 65536
lxc.idmap = g 0 100000 65536
# Aucun réseau par défaut : on l'ajoute seulement si le service en a besoin
lxc.net.0.type = empty
# Pouvoirs inutiles à un serveur ordinaire
lxc.cap.drop = sys_module mac_admin mac_override sys_time sys_rawio net_raw
# Aucun gain de droits par un binaire setuid (sudo et su ne fonctionnent plus dedans)
lxc.no_new_privs = 1
# Limites : sans elles, un conteneur peut épuiser l'hôte
lxc.cgroup2.memory.max = 512M
lxc.cgroup2.pids.max = 200
```
Laisser `lxc.apparmor.profile` à la valeur de la distribution. La valeur `unconfined` retire une couche.

**3. Créer, démarrer, vérifier** :
```bash
lxc-create -n web -t busybox -f /etc/lxc/durci.conf   # ou -t download pour une distribution complète
lxc-start  -n web
lxc-ls -f                                             # colonne UNPRIVILEGED : true
lxc-attach -n web -- cat /proc/self/uid_map           # 0  100000  65536
ps -o user,pid,cmd -p "$(lxc-info -n web -pH)"        # vu de l'hôte : utilisateur 100000
```

### Pas à pas avec Incus
Les options ci-dessous viennent de la documentation officielle [S6] ; avec LXD, remplacer `incus` par `lxc` (les deux projets divergent depuis 2023 : contrôler dans la documentation de LXD).

```bash
# Conteneur limité dès la création
incus launch images:debian/12 web --config limits.cpu=1 --config limits.memory=512MiB
incus config set web limits.processes=200
# Plage d'identifiants propre à ce conteneur (redémarrage nécessaire)
incus config set web security.idmap.isolated=true
# Le conteneur n'a pas besoin de parler à l'API d'Incus
incus config set web security.guestapi=false
# Empêcher la suppression accidentelle
incus config set web security.protection.delete=true
# Interdire l'usurpation d'adresses sur le pont (nom de carte : eth0 dans le profil par défaut)
incus config device override web eth0 security.mac_filtering=true security.ipv4_filtering=true security.ipv6_filtering=true
incus restart web
# Contrôle de la configuration complète, profils compris
incus config show web --expanded
```

| Option | Défaut [S6] | Valeur conseillée | Effet |
|---|---|---|---|
| `security.privileged` | `false` | `false` | Ne jamais passer à `true` pour un service |
| `security.nesting` | `false` (conteneurs) | `false` | `true` pour Docker dans le conteneur : surface élargie |
| `security.idmap.isolated` | `false` | `true` | Deux conteneurs ne partagent plus les mêmes UID |
| `security.guestapi` | `true` | `false` si inutile | Coupe `/dev/incus` dans l'instance |
| `security.mac_filtering`, `ipv4_filtering`, `ipv6_filtering` | `false` [S3] | `true` | Bloque l'usurpation et les annonces de routeur IPv6 |
| `limits.memory`, `limits.processes` | aucune limite utile | À fixer | Contre le déni de service |

Le filtrage exige un pont Linux classique : il ne fonctionne pas avec Open vSwitch [S3].

### Une VM avec le même outil
`incus launch images:debian/12 coffre --vm` crée une VM QEMU au lieu d'un conteneur. Même administration, noyau séparé, et Secure Boot actif par défaut (`security.secureboot`) [S6]. C'est le bon réflexe dès que le contenu n'est pas de confiance : voir [[Durcissement_d_une_VM]].

### Projets : cloisonner les équipes
```bash
incus project create equipe-a
incus project set equipe-a restricted=true
```
Un projet **restreint** bloque l'imbrication, les options bas niveau et les conteneurs privilégiés, sauf autorisation explicite par une option `restricted.*` [S7]. Un certificat client peut être limité à un projet. L'accès par le **socket local**, lui, donne toujours tous les droits [S3].

### Proxmox VE
- Laisser `unprivileged` à 1, valeur par défaut à la création [S5].
- N'activer `nesting`, `keyctl`, `fuse` ou `mknod` (option `features`) que sur besoin démontré.
- Ne jamais monter `/`, `/var` ou `/etc` de l'hôte dans un conteneur [S5].
- Docker dans Proxmox : le placer dans une **VM**, pas dans un conteneur (avis, cohérent avec la séparation des noyaux).

### Dépannage
| Symptôme | Cause probable | Action |
|---|---|---|
| `newuidmap: uid range ... not allowed` | Plage absente de `/etc/subuid` ou `/etc/subgid` | Ajouter la plage pour l'utilisateur qui lance |
| `Permission denied` au démarrage, en utilisateur ordinaire | Un dossier parent n'est pas traversable par l'UID 100000 | `chmod o+x` sur le chemin, ou déplacer le conteneur |
| Fichiers possédés par `nobody` | Identifiants hors de la plage traduite | Corriger le propriétaire depuis l'hôte (100000 + UID) |
| `mknod: Operation not permitted` | Comportement normal en non privilégié | Ajouter le périphérique depuis l'hôte, si justifié |
| `Failed to set "memory.max"` | cgroup v2 non délégué | Démarrer via systemd ; vérifier `/sys/fs/cgroup/cgroup.controllers` |
| Journal illisible | — | `lxc-start -n web -l DEBUG -o /tmp/web.log` |

### Liste de contrôle
- [ ] Tous les conteneurs affichent `UNPRIVILEGED : true`
- [ ] Une plage d'identifiants par conteneur non fiable
- [ ] Mémoire, processeur et nombre de processus limités
- [ ] Filtrage MAC, IPv4 et IPv6 sur les ponts partagés
- [ ] Groupes `incus-admin` et `lxd` vides ou réduits aux administrateurs de l'hôte
- [ ] API distante fermée si inutile
- [ ] Noyau de l'hôte à jour, **redémarré** après correctif
- [ ] Systèmes invités mis à jour comme des serveurs

## Risques et attaques
| Risque | Explication |
|---|---|
| Conteneur privilégié compromis | Root du conteneur est root de l'hôte ; des échappements sont connus et certains ne sont pas blocables [S2] |
| Membre du groupe `incus-admin` ou `lxd` | Il peut attacher un dossier ou un périphérique de l'hôte : c'est un accès root [S3][S4] |
| Usurpation sur le pont | Un conteneur envoie n'importe quelle trame de niveau 2 et peut se faire passer pour un voisin [S2] |
| Annonces de routeur IPv6 | Un conteneur peut modifier la table de routage IPv6 de l'hôte si `accept_ra` y est actif [S2] |
| Déni de service | Sans limites, une boucle de processus ou la mémoire bloque l'hôte [S2] |
| Plages d'identifiants partagées | Deux conteneurs avec les mêmes UID partagent aussi leurs limites [S2] |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser des conteneurs non privilégiés ; réserver les privilégiés aux charges de confiance | Essentiel | Recommandation | [S2] |
| Réserver l'accès au socket d'administration aux personnes à qui l'on confierait root | Essentiel | Recommandation | [S3] |
| Fixer des limites de mémoire, processeur et processus | Essentiel | Recommandation | [S2] |
| Plages d'identifiants distinctes pour les conteneurs non fiables | Renforcé | Recommandation | [S2] |
| Filtrer adresses MAC et IP, ou donner un pont par groupe non fiable | Renforcé | Recommandation | [S2][S3] |
| Projets restreints pour déléguer la création d'instances | Renforcé | Avis | [S7] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `lxc`, `lxc-templates`, `busybox-static`, `uidmap`.

```bash
# Reprendre /etc/lxc/durci.conf et les plages d'identifiants de la fiche, puis :
lxc-create -n demo -t busybox -f /etc/lxc/durci.conf
lxc-start -n demo && lxc-ls -f

# Dedans : root, avec une traduction d'identifiants
lxc-attach -n demo -- sh -c 'id; cat /proc/self/uid_map; grep -E "NoNewPrivs|Seccomp:" /proc/self/status'

# Dehors : le même processus appartient à l'utilisateur 100000
ps -o user,pid,cmd -p "$(lxc-info -n demo -pH)"

# Ce que ce root ne peut pas faire
lxc-attach -n demo -- mknod /tmp/disque b 8 0      # refus attendu : Operation not permitted

lxc-stop -n demo; lxc-destroy -n demo
```

Résultats obtenus le 2026-12-26 (LXC 6.0.4) : `uid=0(root)` dedans, `100000` dehors, `NoNewPrivs: 1`, `Seccomp: 2`, `mknod` refusé.

1. Retirez les deux lignes `lxc.idmap`, recréez le conteneur et relancez `ps` : que devient l'utilisateur vu de l'hôte ? Détruisez-le ensuite.
2. Le conteneur affiche encore beaucoup de capacités. Pourquoi est-ce moins grave qu'avec un conteneur privilégié ?

*Non exécuté : les deux limites `lxc.cgroup2` (banc d'essai imbriqué dans un conteneur, où les cgroups ne sont pas délégués), Incus, LXD et Proxmox ; leurs commandes viennent des documentations citées.*

## Fiches liées
- [[Panorama_conteneurs_et_VM]]
- [[Niveaux_d_isolation]]
- [[Docker_bonnes_pratiques]]
- [[Durcissement_d_une_VM]]
- [[Durcissement_d_un_serveur_Linux]]
- [[VLAN_et_trunk_802_1Q]]

## Sources
- [S1] *Incus - About instances*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/incus/docs/main/explanation/instances/
- [S2] *LXC - Security*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/lxc/security/
- [S3] *Incus - About security*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/incus/docs/main/explanation/security/
- [S4] *LXD - Security*, Canonical, version page consultée, 2026-12-26 — https://documentation.ubuntu.com/lxd/latest/explanation/security/
- [S5] *Proxmox Container Toolkit*, Proxmox, version page consultée, 2026-12-26 — https://pve.proxmox.com/pve-docs/chapter-pct.html
- [S6] *Incus - Instance options*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/incus/docs/main/reference/instance_options/
- [S7] *Incus - Project configuration*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/incus/docs/main/reference/projects/
