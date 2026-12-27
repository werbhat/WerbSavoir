---
id: SAV-08-007
titre: Niveaux d'isolation : ce qui sépare vraiment
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Virtualisation
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "LXC - Security"
    organisme: Linux Containers
    version: "page consultée"
    date: 2026-12-26
    url: https://linuxcontainers.org/lxc/security/
  - titre: "capabilities(7)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man7/capabilities.7.html
  - titre: "namespaces(7)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man7/namespaces.7.html
  - titre: "Recommandations de sécurité relatives au déploiement de conteneurs Docker (ANSSI-FT-082)"
    organisme: ANSSI
    version: "1.0"
    date: 2020-09-23
    url: https://messervices.cyber.gouv.fr/documents-guides/docker_fiche_technique.pdf
  - titre: "user_namespaces(7)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man7/user_namespaces.7.html
  - titre: "chroot(2)"
    organisme: Linux man-pages
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man2/chroot.2.html
  - titre: "ReCyF en pratique - Architectures sécurisées"
    organisme: ANSSI
    version: "1.0"
    date: 2026-09
    url: https://messervices.cyber.gouv.fr/documents-guides/Fiche_Architectures-securisees_Protection_VF.pdf
  - titre: "Docker Engine security"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/security/
  - titre: "gVisor - Security Model"
    organisme: Projet gVisor
    version: "page consultée"
    date: 2026-12-26
    url: https://gvisor.dev/docs/architecture_guide/security/
  - titre: "QEMU - Security"
    organisme: Projet QEMU
    version: "page consultée"
    date: 2026-12-26
    url: https://www.qemu.org/docs/master/system/security.html
  - titre: "Application Container Security Guide (SP 800-190)"
    organisme: NIST
    version: "originale"
    date: 2017-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Niveaux d'isolation : ce qui sépare vraiment

## L'essentiel en 3 lignes
- Un conteneur est isolé par **plusieurs mécanismes du noyau** empilés ; en retirer un affaiblit tout.
- Le point décisif est l'**espace de noms utilisateur** : root dans le conteneur doit être un utilisateur sans droit sur l'hôte [S1].
- Quand le contenu n'est pas de confiance, on change de catégorie : **noyau séparé** (VM ou mini-VM).

## Fonctionnement
### Les mécanismes, un par un
| Mécanisme | Question à laquelle il répond | Ce qu'il ne fait pas |
|---|---|---|
| **Espaces de noms** (namespaces) | Que voit le processus ? | Ne limite ni la consommation ni les appels système |
| **cgroups** | Combien peut-il consommer ? | N'empêche pas l'accès aux données |
| **Capacités** (capabilities) | Quels pouvoirs de root a-t-il ? | `CAP_SYS_ADMIN` est si large qu'elle vaut presque root [S2] |
| **seccomp** | Quels appels système sont permis ? | Ne juge pas les fichiers visés |
| **LSM** (AppArmor, SELinux) | Quels fichiers et actions, même pour root ? | Dépend de la distribution et du profil chargé |
| **no_new_privs** | Peut-il gagner des droits via un binaire `setuid` ? | Ne retire pas les droits déjà acquis |
| **Lecture seule** | Peut-il modifier son système ? | Ne protège pas les volumes montés en écriture |

### Les huit espaces de noms
`cgroup`, `ipc`, `net`, `mnt`, `pid`, `time`, `user`, `uts` [S3]. Docker en crée cinq par défaut : montage, processus, réseau, IPC et nom de machine. Il ne crée **pas** d'espace utilisateur distinct [S4].

### Pourquoi l'espace utilisateur change tout
Sans lui, l'UID 0 du conteneur **est** l'UID 0 de l'hôte. S'il sort, il est root. Avec lui, le noyau traduit les identifiants :

```text
         0     100000      65536
 (dedans)  (sur l'hôte)  (nombre d'identifiants)
```
Root dans le conteneur devient l'utilisateur 100000, qui ne possède rien sur l'hôte. Les capacités qu'il affiche ne valent que dans son espace [S5].

**Divergence entre sources, à connaître :**
- Le projet **LXC** considère les conteneurs non privilégiés comme sûrs par conception, et les privilégiés comme impossibles à sécuriser contre root [S1].
- L'**ANSSI** (2020) recommande aussi un espace utilisateur dédié (R7), mais juge la fonction encore peu mûre. Elle demande d'interdire sa création **à l'intérieur** du conteneur, et de la réserver à root sur l'hôte (R7+) [S4].

*Conciliation proposée (avis) :* donner un espace utilisateur à chaque conteneur, garder le filtre seccomp par défaut, et tenir le noyau à jour. Attention, R7+ empêche les conteneurs lancés sans root (Docker sans root, Podman sans root, LXC non privilégié par un utilisateur) : il faut choisir l'un ou l'autre selon l'usage du serveur.

### Échelle d'isolation, du plus faible au plus fort
| Rang | Solution | Noyau | Root du conteneur vu de l'hôte | Contenu acceptable (avis) |
|---|---|---|---|---|
| 0 | `chroot` seul | Partagé | root | Aucun : ce n'est pas une mesure de sécurité [S6] |
| 1 | Conteneur **privilégié** (`--privileged`, LXC privilégié) | Partagé | root, presque tous les pouvoirs | Outil d'administration maîtrisé, jamais un service |
| 2 | Docker par défaut | Partagé | root, 14 capacités, seccomp | Application interne de confiance |
| 3 | Conteneur durci (sans capacité, non root, lecture seule) | Partagé | utilisateur ordinaire | Application exposée, maîtrisée |
| 4 | Conteneur avec espace utilisateur (LXC et Incus par défaut, Docker ou Podman sans root), durci | Partagé | utilisateur sans droit | Application exposée, mutualisation de même confiance |
| 5 | gVisor | Noyau applicatif intercalé | processus confiné | Code peu fiable, si compatible |
| 6 | Mini-VM (Kata, Firecracker, isolation Hyper-V) | **Séparé** | sans objet | Code tiers, clients différents |
| 7 | VM classique durcie | **Séparé** | sans objet | Zones de sensibilité différentes, avec précautions |
| 8 | Serveur physique dédié | **Matériel séparé** | sans objet | Le plus sensible ; mode le plus robuste selon l'ANSSI [S7] |

L'ordre 0 à 4 et la place de gVisor sont un avis de l'auteur. La hiérarchie conteneur, VM, matériel est celle de l'ANSSI [S7].

### Mesurer au lieu de supposer
Tout se lit dans `/proc/<pid>/status` et `/proc/<pid>/uid_map` :

| Champ | Bonne valeur | Mauvaise valeur |
|---|---|---|
| `CapEff` | `0000000000000000` | `000001ffffffffff` (toutes les capacités) |
| `NoNewPrivs` | `1` | `0` |
| `Seccomp` | `2` (filtre actif) | `0` |
| `uid_map` | `0 100000 65536` | `0 0 4294967295` (aucune traduction) |

`capsh --decode=00000000a80425fb` traduit la valeur par défaut de Docker en noms lisibles.

### Ce qui traverse la frontière
Une isolation correcte est souvent annulée par ce qu'on y **branche** :

| Élément partagé | Pourquoi c'est grave |
|---|---|
| Socket Docker (`/var/run/docker.sock`) | Qui l'atteint pilote le moteur, donc l'hôte [S8] |
| Répertoire de l'hôte en écriture (`/`, `/etc`, `/var`) | Modification directe de l'hôte |
| `--pid=host`, `--network=host`, `--ipc=host` | L'espace de noms correspondant disparaît (R4, R6) [S4] |
| Périphérique (`--device`) | Accès matériel ; à limiter avec les droits `rwm` (R2) [S4] |
| Dossiers partagés, presse-papiers, passage de périphérique d'une VM | Autant de chemins hors du noyau invité |

### Les limites communes à tous
- **Canaux auxiliaires matériels** : ils restent possibles à travers un bac à sable, gVisor le précise [S9]. Seul le matériel dédié les écarte.
- **Réseau** : deux conteneurs ou deux VM sur le même pont se parlent si rien ne filtre.
- **Administration** : qui contrôle l'hôte contrôle tout ce qu'il porte.

## Risques et attaques
Familles d'échappement, sans détail d'exploitation :

| Famille | Exemple | Parade principale |
|---|---|---|
| Configuration | Conteneur privilégié, socket du moteur monté | Interdire ces options, contrôler automatiquement |
| Faille du noyau | Appel système vulnérable | Noyau à jour, seccomp, noyau séparé pour le code non fiable |
| Faille de l'exécuteur | Défaut de runc ou du moteur | Mises à jour, espace utilisateur |
| Périphérique émulé (VM) | Défaut dans un contrôleur virtuel de QEMU [S10] | Retirer les périphériques inutiles, confiner QEMU |
| Déni de service | Boucle de création de processus, mémoire saturée | cgroups : mémoire, processeur, nombre de processus |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ne pas démarrer de conteneur avec `--privileged` (R1) | Essentiel | Recommandation | [S4] |
| Espaces PID, IPC, UTS et réseau distincts de l'hôte (R4, R6) | Essentiel | Recommandation | [S4] |
| Espace utilisateur dédié à chaque conteneur (R7) | Renforcé | Recommandation | [S4] |
| Limites de mémoire et de processeur par conteneur (R10, R11) | Essentiel | Recommandation | [S4] |
| Séparer les charges de sensibilités différentes sur des hôtes distincts | Renforcé | Recommandation | [S11] |
| Noyau séparé (VM ou mini-VM) pour du code non maîtrisé | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : docker, `libcap2-bin` (pour `capsh`).

```bash
LIRE='grep -E "^(CapEff|NoNewPrivs|Seccomp):" /proc/self/status; echo "uid_map $(cat /proc/self/uid_map)"; echo "uid $(id -u)"; echo "périphériques : $(ls /dev | wc -l)"'

echo "--- défaut";      docker run --rm --network none debian:stable-slim sh -c "$LIRE"
echo "--- durci";       docker run --rm --network none --user 65534:65534 --cap-drop ALL \
  --security-opt no-new-privileges --read-only --pids-limit 100 --memory 128m debian:stable-slim sh -c "$LIRE"
echo "--- privilégié (observation seulement)"
docker run --rm --network none --privileged debian:stable-slim sh -c "$LIRE"

# Espace utilisateur créé par un simple utilisateur : root dedans, personne dehors
unshare --user --map-root-user sh -c 'id -u; cat /proc/self/uid_map'
```

Résultats obtenus le 2026-12-26 (Docker 28.5) :

| Cas | CapEff | NoNewPrivs | uid_map | Périphériques |
|---|---|---|---|---|
| Défaut | `00000000a80425fb` | 0 | aucune traduction | 15 |
| Durci | `0000000000000000` | 1 | aucune traduction | 15 |
| Privilégié | `000001ffffffffff` | 0 | aucune traduction | **184** |

1. Le cas « durci » n'a toujours pas de traduction d'identifiants : quel réglage du moteur l'ajoute ? (voir [[Docker_bonnes_pratiques]])
2. Pourquoi le nombre de périphériques visibles est-il à lui seul un signal d'alerte ?

## Fiches liées
- [[Panorama_conteneurs_et_VM]]
- [[LXC_LXD_Incus]]
- [[Docker_bonnes_pratiques]]
- [[Durcissement_d_une_VM]]
- [[Elevation_de_privileges_en_lab]]
- [[Durcissement_d_un_serveur_Linux]]
- [[SELinux]]
- [[AppArmor]]

## Sources
- [S1] *LXC - Security*, Linux Containers, version page consultée, 2026-12-26 — https://linuxcontainers.org/lxc/security/
- [S2] *capabilities(7)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man7/capabilities.7.html
- [S3] *namespaces(7)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man7/namespaces.7.html
- [S4] *Recommandations de sécurité relatives au déploiement de conteneurs Docker (ANSSI-FT-082)*, ANSSI, version 1.0, 2020-09-23 — https://messervices.cyber.gouv.fr/documents-guides/docker_fiche_technique.pdf
- [S5] *user_namespaces(7)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man7/user_namespaces.7.html
- [S6] *chroot(2)*, Linux man-pages, version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man2/chroot.2.html
- [S7] *ReCyF en pratique - Architectures sécurisées*, ANSSI, version 1.0, 2026-09 — https://messervices.cyber.gouv.fr/documents-guides/Fiche_Architectures-securisees_Protection_VF.pdf
- [S8] *Docker Engine security*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/security/
- [S9] *gVisor - Security Model*, Projet gVisor, version page consultée, 2026-12-26 — https://gvisor.dev/docs/architecture_guide/security/
- [S10] *QEMU - Security*, Projet QEMU, version page consultée, 2026-12-26 — https://www.qemu.org/docs/master/system/security.html
- [S11] *Application Container Security Guide (SP 800-190)*, NIST, version originale, 2017-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
