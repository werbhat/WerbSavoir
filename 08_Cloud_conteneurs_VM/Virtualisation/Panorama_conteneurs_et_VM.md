---
id: SAV-08-006
titre: Panorama - conteneurs, machines virtuelles et entre-deux
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Virtualisation
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Application Container Security Guide (SP 800-190)"
    organisme: NIST
    version: "originale"
    date: 2017-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
  - titre: "Incus - About instances"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/incus/docs/main/explanation/instances/
  - titre: "ReCyF en pratique - Architectures sécurisées"
    organisme: ANSSI
    version: "1.0"
    date: 2026-09
    url: https://messervices.cyber.gouv.fr/documents-guides/Fiche_Architectures-securisees_Protection_VF.pdf
  - titre: "What's LXC?"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/lxc/introduction/
  - titre: "LXD has been moved to Canonical"
    organisme: Linux Containers
    version: "annonce"
    date: 2023-07-04
    url: https://linuxcontainers.org/lxd/
  - titre: "Proxmox Container Toolkit"
    organisme: Proxmox
    version: "page consultée"
    date: 2026-12-26
    url: https://pve.proxmox.com/pve-docs/chapter-pct.html
  - titre: "systemd-nspawn(1)"
    organisme: Projet systemd
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man1/systemd-nspawn.1.html
  - titre: "FreeBSD Handbook - Jails and Containers"
    organisme: Projet FreeBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.freebsd.org/en/books/handbook/jails/
  - titre: "About the Open Container Initiative"
    organisme: OCI
    version: "page consultée"
    date: 2026-12-26
    url: https://opencontainers.org/about/overview/
  - titre: "podman(1)"
    organisme: Projet Podman
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.podman.io/en/latest/markdown/podman.1.html
  - titre: "containerd"
    organisme: Projet containerd
    version: "page consultée"
    date: 2026-12-26
    url: https://containerd.io/
  - titre: "CRI-O"
    organisme: Projet CRI-O
    version: "page consultée"
    date: 2026-12-26
    url: https://cri-o.io/
  - titre: "Alternative container runtimes"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/daemon/alternative-runtimes/
  - titre: "Security in Apptainer"
    organisme: Projet Apptainer
    version: "page consultée"
    date: 2026-12-26
    url: https://apptainer.org/docs/admin/main/security.html
  - titre: "gVisor - Security Model"
    organisme: Projet gVisor
    version: "page consultée"
    date: 2026-12-26
    url: https://gvisor.dev/docs/architecture_guide/security/
  - titre: "Kata Containers Architecture"
    organisme: Projet Kata Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/kata-containers/kata-containers/main/docs/design/architecture/README.md
  - titre: "Firecracker Design"
    organisme: Projet Firecracker
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/firecracker-microvm/firecracker/main/docs/design.md
  - titre: "Isolation Modes (Windows containers)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/virtualization/windowscontainers/manage-containers/hyperv-container
  - titre: "What is the Windows Subsystem for Linux"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/wsl/about
  - titre: "Secure Windows containers"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/virtualization/windowscontainers/manage-containers/container-security
  - titre: "chroot(2)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man2/chroot.2.html
  - titre: "systemd-detect-virt(1)"
    organisme: Projet systemd
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man1/systemd-detect-virt.1.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Panorama : conteneurs, machines virtuelles et entre-deux

## L'essentiel en 3 lignes
- Une **machine virtuelle** a son propre noyau ; un **conteneur** utilise le noyau de l'hôte [S1].
- Il existe deux familles de conteneurs : **système** (LXC, LXD, Incus) et **application** (Docker, Podman, Kubernetes) [S2].
- L'ANSSI classe le cloisonnement par VM comme le mécanisme logique le plus robuste, et celui par conteneurs comme **faible** [S3].

## Fonctionnement
### La question qui tranche : qui fournit le noyau ?
```text
 Machine virtuelle              Conteneur                    Conteneur dans une mini-VM
 ┌──────────────┐              ┌──────────────┐              ┌──────────────┐
 │ application  │              │ application  │              │ application  │
 │ bibliothèques│              │ bibliothèques│              │ bibliothèques│
 │ NOYAU invité │              └──────┬───────┘              │ NOYAU invité │
 └──────┬───────┘                     │ appels système       └──────┬───────┘
        │ matériel virtuel            │                             │ matériel virtuel
 ┌──────┴───────┐              ┌──────┴───────┐              ┌──────┴───────┐
 │ hyperviseur  │              │ NOYAU hôte   │              │ hyperviseur  │
 └──────────────┘              └──────────────┘              └──────────────┘
```
Un conteneur n'est donc pas une « petite VM » : c'est un **groupe de processus de l'hôte** à qui le noyau montre une vue réduite du système. Une faille du noyau exploitée depuis le conteneur touche l'hôte et tous ses voisins.

### Machine virtuelle : deux types d'hyperviseurs
| Type | Principe | Exemples |
|---|---|---|
| Type 1 (« natif ») | L'hyperviseur s'exécute directement sur le matériel | VMware ESXi, Microsoft Hyper-V, Xen |
| Type 2 (« hébergé ») | L'hyperviseur est une application d'un système existant | VirtualBox, VMware Workstation |

KVM se classe mal : c'est une fonction du noyau Linux, qui transforme l'hôte en hyperviseur, avec QEMU pour les périphériques. Proxmox VE, Incus et libvirt l'utilisent. Le type compte moins que la surface exposée et l'administration (avis).

### Conteneurs système : LXC, LXD, Incus, nspawn
Ils exécutent un **Linux complet** (init, services, comptes), qui s'administre comme une VM mais avec le noyau de l'hôte [S2].

| Solution | Ce que c'est | À savoir |
|---|---|---|
| **LXC** | Bibliothèque et outils en ligne de commande au plus près du noyau [S4] | Brique de base ; LXC 6.0 est maintenue jusqu'au 1er juin 2029 [S4] |
| **LXD** | Service de gestion (API, images, réseaux, projets) pour conteneurs système et VM | Projet repris par **Canonical** le 4 juillet 2023 [S5] |
| **Incus** | Fourche communautaire de LXD, dans le projet Linux Containers [S5] | Conteneurs système (LXC), conteneurs d'application OCI et VM (QEMU) avec un seul outil [S2] |
| **Proxmox VE (CT)** | Conteneurs LXC gérés à côté de VM KVM [S6] | Non privilégiés par défaut à la création [S6] |
| **systemd-nspawn** | « chroot amélioré » livré avec systemd | Sans espace de noms utilisateur, sa documentation interdit d'y exécuter du code non fiable [S7] |
| **Jails FreeBSD** | Équivalent natif de FreeBSD, construit sur l'idée de `chroot` [S8] | Noyau FreeBSD partagé |

### Conteneurs d'application : Docker, Podman et les autres
Ils exécutent **une application** à partir d'une image. L'**OCI** publie trois spécifications : exécution, image et distribution [S9]. Grâce à elles, une image construite avec Docker tourne avec Podman ou Kubernetes.

| Couche | Rôle | Exemples |
|---|---|---|
| Moteur | Commandes, images, réseaux, volumes | Docker Engine, **Podman** (sans service permanent [S10]), nerdctl |
| Gestionnaire d'exécution | Cycle de vie des conteneurs, souvent derrière Kubernetes | **containerd** [S11], **CRI-O** (conçu pour Kubernetes [S12]) |
| Exécuteur bas niveau | Demande au noyau de créer le conteneur | **runc** (défaut de Docker), crun, youki [S13] |
| Orchestrateur | Répartit les conteneurs sur plusieurs machines | Kubernetes, voir [[Kubernetes_fondamentaux_de_securite]] |

**Apptainer** (ex-Singularity) vise le calcul scientifique : une image tient dans un fichier SIF, qui peut être signé et n'être autorisé que pour certaines clés [S14].

### Entre conteneur et VM
| Solution | Principe | Compromis |
|---|---|---|
| **gVisor** | Un noyau applicatif (« Sentry ») intercepte les appels système ; aucun n'est transmis tel quel à l'hôte [S15] | Compatibilité et performances des entrées-sorties réduites |
| **Kata Containers** | Chaque conteneur (ou pod) démarre dans une VM légère avec son noyau [S16] | Demande la virtualisation matérielle |
| **Firecracker** | Micro-VM sur KVM, très peu de périphériques émulés [S17] | Brique d'infrastructure, pas un outil d'usage direct |
| **Conteneur Windows, isolation Hyper-V** | Chaque conteneur a son noyau dans une VM optimisée [S18] | Plus lourd que l'isolation par processus |
| **WSL 2** | Un noyau Linux dans une VM légère ; les distributions y sont des conteneurs [S19] | Outil de développement ; les distributions partagent la même VM |

### Conteneurs Windows : deux modes, deux garanties
- **Isolation par processus** : noyau partagé avec l'hôte. C'est le mode par défaut sur Windows Server [S18].
- **Isolation Hyper-V** : noyau séparé. C'est le mode par défaut sur Windows 10 Professionnel et Entreprise [S18]. Microsoft ne considère **que ce mode** comme une frontière de sécurité [S20].

### Ce qui n'est pas un conteneur
`chroot` change seulement la racine visible des fichiers. Son manuel précise qu'il n'est pas destiné à la sécurité, et que root peut en sortir [S21].

### Comparaison d'ensemble
| Critère | VM | Conteneur système | Conteneur d'application | Mini-VM (Kata, Hyper-V) |
|---|---|---|---|---|
| Noyau | Propre | Partagé | Partagé | Propre |
| Autre système que l'hôte | Oui | Non | Non | Oui, selon l'outil |
| Démarrage | Dizaines de secondes | Secondes | Moins d'une seconde à quelques secondes | Intermédiaire |
| Densité par serveur | Faible | Forte | Très forte | Moyenne |
| Mise à jour | Dans la machine | Dans le conteneur, plus le noyau hôte | On reconstruit l'image, on ne corrige pas en place | Image, plus noyau invité |
| Données | Disque virtuel | Système de fichiers persistant | Volumes séparés | Volumes séparés |
| Robustesse du cloisonnement | La plus forte en logique [S3] | Faible, meilleure en non privilégié | Faible, dépend beaucoup de la configuration | Proche d'une VM |

*Durées et densités : ordres de grandeur, avis de l'auteur.*

### Comment choisir
1. **Il faut un autre système, un module noyau ou un noyau précis** : VM.
2. **Le contenu n'est pas de confiance** (code tiers, clients différents) : VM, ou mini-VM par conteneur.
3. **Les niveaux de sensibilité diffèrent** : VM séparées, et de préférence hôtes séparés [S3].
4. **On livre une application maîtrisée** : conteneur d'application, dans une VM dédiée à ce niveau de sensibilité.
5. **On remplace beaucoup de petits serveurs Linux de même confiance** : conteneurs système **non privilégiés**.

VM et conteneurs se combinent : le NIST décrit l'usage de VM pour découper le matériel et de conteneurs pour empaqueter les applications [S1].

### Reconnaître l'environnement où l'on se trouve
`systemd-detect-virt` donne la technologie détectée, avec `--vm` et `--container` pour distinguer les deux [S22]. Utile en inventaire comme en réponse à incident.

## Risques et attaques
| Situation | Conséquence |
|---|---|
| Traiter un conteneur comme une VM | On lui confie un niveau d'isolation qu'il n'a pas |
| Mélanger des niveaux de sensibilité sur un même hôte | La compromission d'un conteneur peut entraîner celle de l'hôte et de tous les autres [S3] |
| Compter sur `chroot` pour enfermer un service | Root peut en sortir [S21] |
| Oublier les conteneurs dans l'inventaire | Images jamais reconstruites, donc jamais corrigées |
| Choisir l'isolation Windows par processus entre clients différents | Microsoft le déconseille pour un usage multi-client hostile [S20] |

L'échappement d'une VM reste possible aussi : l'ANSSI recommande de regrouper sur un hyperviseur des VM de sensibilité homogène [S3].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Regrouper sur un même hyperviseur des VM de niveaux de sécurité homogènes | Essentiel | Recommandation | [S3] |
| Ne pas mélanger sur un même noyau hôte des conteneurs de sensibilités différentes | Renforcé | Recommandation | [S1] |
| Isoler par VM les conteneurs Windows non maîtrisés (isolation Hyper-V) | Renforcé | Recommandation | [S20] |
| Ne pas utiliser `chroot` comme mesure de sécurité | Essentiel | Recommandation | [S21] |
| Tenir l'inventaire des conteneurs, de leurs images et de leur hôte | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : docker, `systemd-container` (pour `systemd-detect-virt`).

```bash
# 1. Même noyau dans l'hôte et dans deux distributions différentes
uname -r
docker run --rm --network none debian:stable-slim uname -r
docker run --rm --network none nginx:alpine uname -r

# 2. Un conteneur est un groupe de processus de l'hôte
docker run -d --name demo --network none debian:stable-slim sleep 300
docker top demo          # numéro de processus vu de l'hôte
docker exec demo sh -c 'echo "PID vu du conteneur : $$"; cat /proc/1/cmdline | tr "\0" " "'

# 3. Où suis-je ?
systemd-detect-virt --vm; systemd-detect-virt --container
docker rm -f demo
```

Résultat attendu : les trois `uname -r` sont identiques, alors que Debian et Alpine sont deux systèmes différents. Le même `sleep` porte le numéro 1 dans le conteneur et un autre numéro sur l'hôte.

1. Pourquoi une mise à jour du noyau corrige-t-elle tous les conteneurs d'un coup, et pourquoi demande-t-elle de redémarrer l'hôte ?
2. Classez vos serveurs actuels avec la méthode « Comment choisir » : lesquels changent de catégorie ?

*Étapes 1 et 2 exécutées le 2026-12-26 avec Docker Desktop : le noyau affiché est alors celui de la VM de Docker Desktop, pas celui de Windows.*

## Fiches liées
- [[Niveaux_d_isolation]]
- [[LXC_LXD_Incus]]
- [[Docker_bonnes_pratiques]]
- [[Durcissement_d_une_VM]]
- [[Kubernetes_fondamentaux_de_securite]]
- [[Securite_des_hyperviseurs]]

## Sources
- [S1] *Application Container Security Guide (SP 800-190)*, NIST, version originale, 2017-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
- [S2] *Incus - About instances*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/incus/docs/main/explanation/instances/
- [S3] *ReCyF en pratique - Architectures sécurisées*, ANSSI, version 1.0, 2026-09 — https://messervices.cyber.gouv.fr/documents-guides/Fiche_Architectures-securisees_Protection_VF.pdf
- [S4] *What's LXC?*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/lxc/introduction/
- [S5] *LXD has been moved to Canonical*, Linux Containers, version annonce, 2023-07-04 — https://linuxcontainers.org/lxd/
- [S6] *Proxmox Container Toolkit*, Proxmox, version page consultée, 2026-12-26 — https://pve.proxmox.com/pve-docs/chapter-pct.html
- [S7] *systemd-nspawn(1)*, Projet systemd, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man1/systemd-nspawn.1.html
- [S8] *FreeBSD Handbook - Jails and Containers*, Projet FreeBSD, version page consultée, 2026-12-26 — https://docs.freebsd.org/en/books/handbook/jails/
- [S9] *About the Open Container Initiative*, OCI, version page consultée, 2026-12-26 — https://opencontainers.org/about/overview/
- [S10] *podman(1)*, Projet Podman, version page consultée, 2026-12-26 — https://docs.podman.io/en/latest/markdown/podman.1.html
- [S11] *containerd*, Projet containerd, version page consultée, 2026-12-26 — https://containerd.io/
- [S12] *CRI-O*, Projet CRI-O, version page consultée, 2026-12-26 — https://cri-o.io/
- [S13] *Alternative container runtimes*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/daemon/alternative-runtimes/
- [S14] *Security in Apptainer*, Projet Apptainer, version page consultée, 2026-12-26 — https://apptainer.org/docs/admin/main/security.html
- [S15] *gVisor - Security Model*, Projet gVisor, version page consultée, 2026-12-26 — https://gvisor.dev/docs/architecture_guide/security/
- [S16] *Kata Containers Architecture*, Projet Kata Containers, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/kata-containers/kata-containers/main/docs/design/architecture/README.md
- [S17] *Firecracker Design*, Projet Firecracker, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/firecracker-microvm/firecracker/main/docs/design.md
- [S18] *Isolation Modes (Windows containers)*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/virtualization/windowscontainers/manage-containers/hyperv-container
- [S19] *What is the Windows Subsystem for Linux*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/wsl/about
- [S20] *Secure Windows containers*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/virtualization/windowscontainers/manage-containers/container-security
- [S21] *chroot(2)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man2/chroot.2.html
- [S22] *systemd-detect-virt(1)*, Projet systemd, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man1/systemd-detect-virt.1.html
