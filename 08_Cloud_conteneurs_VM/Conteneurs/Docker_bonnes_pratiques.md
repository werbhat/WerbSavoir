---
id: SAV-08-004
titre: Docker et Podman - bonnes pratiques et durcissement
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Conteneurs
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations de sécurité relatives au déploiement de conteneurs Docker (ANSSI-FT-082)"
    organisme: ANSSI
    version: "1.0"
    date: 2020-09-23
    url: https://messervices.cyber.gouv.fr/documents-guides/docker_fiche_technique.pdf
  - titre: "Docker Security Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
  - titre: "Linux post-installation steps for Docker Engine"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/install/linux-postinstall/
  - titre: "Application Container Security Guide (SP 800-190)"
    organisme: NIST
    version: "originale"
    date: 2017-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
  - titre: "Docker Engine security"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/security/
  - titre: "podman(1)"
    organisme: Projet Podman
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.podman.io/en/latest/markdown/podman.1.html
  - titre: "Rootless mode"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/security/rootless/
  - titre: "podman-run(1)"
    organisme: Projet Podman
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.podman.io/en/latest/markdown/podman-run.1.html
  - titre: "dockerd (référence)"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/reference/cli/dockerd/
  - titre: "Isolate containers with a user namespace"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/security/userns-remap/
  - titre: "Protect the Docker daemon socket"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/security/protect-access/
  - titre: "Port publishing and mapping"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/network/port-publishing/
  - titre: "Packet filtering and firewalls"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/network/packet-filtering-firewalls/
  - titre: "Seccomp security profiles for Docker"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/security/seccomp/
  - titre: "Alternative container runtimes"
    organisme: Docker
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/daemon/alternative-runtimes/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Docker et Podman : bonnes pratiques et durcissement

## L'essentiel en 3 lignes
- Un conteneur partage le noyau de l'hôte : son isolation dépend des **options de lancement** et de la configuration du moteur.
- Recette de base : **non root, aucune capacité, lecture seule, limites, réseau dédié** [S1][S2].
- Accéder au moteur Docker (socket ou groupe `docker`), c'est avoir **root** sur l'hôte [S3].

## Fonctionnement
### Architecture et points sensibles
```text
 docker (client) ──socket──> dockerd (root) ──> containerd ──> runc ──> conteneur
                    ▲                                           │
        qui l'atteint pilote l'hôte                 noyau partagé avec l'hôte
```
Quatre zones à protéger, reprises du NIST [S4] : l'**image**, le **registre**, l'**exécution** et l'**hôte**. S'y ajoute l'orchestrateur, voir [[Kubernetes_fondamentaux_de_securite]].

### Docker ou Podman ?
| | Docker | Podman |
|---|---|---|
| Service permanent | Oui, `dockerd`, root par défaut [S5] | Non [S6] |
| Sans root | Possible, installation dédiée [S7] | Prévu d'origine, par utilisateur |
| Limite de processus | Aucune par défaut | 2048 par défaut [S8] |
| Commandes | `docker run` | `podman run`, presque identiques |
| Intégration | Compose, écosystème très large | systemd, pods |

Verdict (avis) : sur un serveur Linux neuf sans contrainte, Podman sans root part d'une meilleure base. Un Docker bien réglé reste tout à fait défendable.

### Étape 1 : construire une image saine
```dockerfile
# Étape de construction : les outils restent ici
FROM python:3-slim AS construction
WORKDIR /src
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/installe -r requirements.txt

# Image finale : le minimum, sans compilateur
FROM python:3-slim
COPY --from=construction /installe /usr/local
COPY app/ /app/
RUN useradd --system --uid 10001 --no-create-home app
USER 10001:10001
EXPOSE 8080
CMD ["python", "/app/main.py"]
```
- **Figer la version**, idéalement par empreinte (`image@sha256:…`) : une étiquette peut changer de contenu.
- **Aucun secret dans l'image** : une ligne `RUN rm` ne l'efface pas, il reste dans la couche précédente. Utiliser `RUN --mount=type=secret,id=jeton …` à la construction.
- **`.dockerignore`** : exclure `.git`, `.env`, clés et sauvegardes.
- **Analyser** l'image à chaque construction et bloquer au-delà d'un seuil de gravité [S4].
- **Reconstruire régulièrement** : on ne corrige pas un conteneur en place, on remplace l'image.

### Étape 2 : lancer avec le minimum de droits
```bash
docker run -d --name web \
  --user 101:101 \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --read-only --tmpfs /tmp:size=16m,noexec,nosuid \
  --memory 128m --memory-swap 128m --cpus 0.5 --pids-limit 100 \
  --network front -p 127.0.0.1:8080:8080 \
  mon-image:1.4.2
```

| Option | Ce qu'elle retire | Référence ANSSI [S1] |
|---|---|---|
| `--user` | L'exécution en root | — |
| `--cap-drop ALL` | Les 14 capacités données par défaut | R8 |
| `--security-opt no-new-privileges` | Le gain de droits par `setuid` | — |
| `--read-only` et `--tmpfs` | L'écriture dans l'image ; la persistance d'un intrus | R12, R13 |
| `--memory`, `--memory-swap`, `--cpus` | L'épuisement de l'hôte | R10, R11 |
| `--pids-limit` | La boucle de création de processus | — |
| `--network front` | Le pont `docker0` commun à tous | R3, R5 |
| `-p 127.0.0.1:…` | L'exposition sur toutes les interfaces | — |

Si l'application exige une capacité, l'ajouter **seule** : `--cap-drop ALL --cap-add NET_BIND_SERVICE`. Mieux : écouter sur un port supérieur à 1024 et laisser Docker faire la correspondance.

### Le même réglage avec Compose
```yaml
name: web-durci
services:
  web:
    image: nginx:alpine          # en production : version figée ou empreinte
    user: "101:101"
    read_only: true
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    pids_limit: 100
    mem_limit: 128m
    memswap_limit: 128m
    cpus: 0.5
    tmpfs:
      - "/tmp:size=16m,mode=1777,noexec,nosuid"
      - "/var/cache/nginx:size=16m,uid=101"
      - "/run:size=1m,uid=101"
    volumes: ["./default.conf:/etc/nginx/conf.d/default.conf:ro"]
    ports: ["127.0.0.1:18080:8080"]
    networks: [front]
    logging: {driver: json-file, options: {max-size: "10m", max-file: "3"}}
    restart: unless-stopped
networks:
  front: {}
```
Avec `default.conf` :
```nginx
server {
  listen 8080;
  root /usr/share/nginx/html;
}
```

### Étape 3 : régler le moteur
`/etc/docker/daemon.json` [S9] :
```json
{
  "userns-remap": "default",
  "no-new-privileges": true,
  "icc": false,
  "live-restore": true,
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
```

| Clé | Effet | Attention |
|---|---|---|
| `userns-remap` | Root du conteneur devient un UID sans droit sur l'hôte (R7) [S10] | Images et conteneurs existants deviennent invisibles ; droits des volumes à revoir. À activer sur un hôte neuf |
| `no-new-privileges` | Appliqué à tous les nouveaux conteneurs | `sudo` ne marche plus dans les conteneurs |
| `icc: false` | Coupe le dialogue entre conteneurs sur le pont **par défaut** seulement | Créer un réseau par application |
| `live-restore` | Les conteneurs survivent au redémarrage du moteur | Sans rapport avec la confidentialité |

Les valeurs `json-file` locales ne suffisent pas : l'ANSSI demande d'**exporter** les journaux vers un serveur central (R16) [S1]. Voir [[Journalisation_et_centralisation]].

### Sans root : deux solutions à ne pas confondre
| | `userns-remap` | Mode sans root (rootless) |
|---|---|---|
| Moteur `dockerd` | Toujours root | **Utilisateur ordinaire** [S7] |
| Faille du moteur | Donne root | Donne un compte ordinaire |
| Installation | `daemon.json` | `dockerd-rootless-setuptool.sh install` |

### Le socket, porte d'entrée numéro un
- Le groupe **`docker`** donne des droits équivalents à root [S3]. Le traiter comme `sudo` sans mot de passe.
- Ne jamais monter `/var/run/docker.sock` dans un conteneur, même en lecture seule : `:ro` protège le fichier, pas l'API.
- Accès distant : par **SSH** (`docker context` avec `ssh://`), ou TLS avec certificats clients sur le port 2376 [S11]. Jamais en clair.

### Le piège du pare-feu
Un port publié avec `-p 8080:80` écoute par défaut **sur toutes les interfaces** [S12]. De plus, Docker redirige le trafic avant les chaînes utilisées par **ufw** : la règle ufw est ignorée [S13]. Deux parades :
1. publier sur `127.0.0.1` et placer un serveur mandataire inverse devant ;
2. filtrer en amont, sur un pare-feu distinct de l'hôte.

### Monter d'un cran
- **seccomp** : le profil par défaut bloque environ 44 appels système sur plus de 300 ; Docker déconseille de le changer [S14]. Ne jamais mettre `seccomp=unconfined`.
- **AppArmor ou SELinux** : garder le profil fourni par la distribution.
- **Autre exécuteur** : `--runtime=runsc` (gVisor) ou `--runtime io.containerd.kata.v2` (Kata) [S15] pour du code peu fiable. Voir [[Niveaux_d_isolation]].

### Auditer un hôte en une minute
```bash
# Conteneurs privilégiés, réseau hôte, socket monté, root, sans limite mémoire
docker ps -q | xargs -r docker inspect --format \
 '{{.Name}} privileged={{.HostConfig.Privileged}} net={{.HostConfig.NetworkMode}} user={{.Config.User}} ro={{.HostConfig.ReadonlyRootfs}} mem={{.HostConfig.Memory}} pids={{.HostConfig.PidsLimit}} caps-={{.HostConfig.CapDrop}} binds={{.HostConfig.Binds}}'
docker ps --format '{{.Names}}\t{{.Ports}}' | grep -E '0\.0\.0\.0|\[::\]'   # ports exposés partout
getent group docker                                                         # qui a root sans le dire
```
À corriger d'abord : `privileged=true`, `docker.sock` dans `binds`, `net=host`, puis `user=` vide et `mem=0`.

### Dépannage du durcissement
| Message | Cause | Correction |
|---|---|---|
| `Read-only file system` | L'application écrit dans l'image | Ajouter un `tmpfs` ou un volume sur ce chemin précis |
| `bind() to 0.0.0.0:80 failed (13: Permission denied)` | Port inférieur à 1024 sans capacité | Écouter sur 8080 |
| `chown ... Operation not permitted` au démarrage | Le script d'entrée suppose root | Image prévue pour un compte ordinaire, ou `--user` et droits préparés à la construction |
| Arrêt avec le code **137** | Tué, souvent par manque de mémoire | `docker inspect` : `OOMKilled` ; ajuster la limite |
| Code **126** ou `Permission denied` sur un binaire | Fichier non exécutable, ou montage `noexec` | Déplacer le binaire dans l'image |

## Risques et attaques
| Risque | Exemple | Où agir |
|---|---|---|
| Conteneur privilégié | `--privileged` rend l'accès aux périphériques de l'hôte [S1] | Interdire l'option |
| Socket monté | Un outil de supervision compromis pilote l'hôte | Pas de montage ; intermédiaire filtrant si indispensable |
| Image piégée ou périmée | Image publique d'origine inconnue [S4] | Registre interne, signature, analyse |
| Secret dans l'image | Clé copiée puis « supprimée » dans une couche suivante | Montage de secret |
| Port exposé malgré ufw | Base de données publiée sur toutes les interfaces | Publier sur `127.0.0.1` |
| Mouvement latéral | Tous les conteneurs sur `docker0` se parlent [S1] | Un réseau par application |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ne pas utiliser `--privileged` (R1), ni partager réseau, PID, IPC ou UTS de l'hôte (R4, R6) | Essentiel | Recommandation | [S1] |
| Démarrer sans aucune capacité (R8), sinon seulement les nécessaires et non sensibles (R8-) | Essentiel | Recommandation | [S1] |
| Limiter mémoire et processeur (R10, R11) | Essentiel | Recommandation | [S1] |
| Exécuter avec un utilisateur non privilégié | Essentiel | Recommandation | [S2][S4] |
| Système de fichiers racine en lecture seule (R12), données temporaires en `tmpfs` (R13) | Renforcé | Recommandation | [S1] |
| Réseau dédié par connexion (R5), sans `docker0` par défaut (R3) | Renforcé | Recommandation | [S1] |
| Espace utilisateur distinct (R7) ou moteur sans root | Renforcé | Recommandation | [S1][S7] |
| Analyser les images dans la chaîne de construction | Renforcé | Recommandation | [S4][S2] |
| Exporter les journaux vers un serveur central (R16) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : docker avec Compose, `curl`.

```bash
# Créer web.yaml et default.conf à partir de la fiche, puis :
docker compose -f web.yaml up -d && sleep 3
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:18080/        # 200

docker compose -f web.yaml exec -T web sh -c '
  id
  grep -E "CapEff|NoNewPrivs" /proc/self/status
  touch /etc/x                                  # refus : lecture seule
  cp /bin/busybox /tmp/b && /tmp/b id           # refus : /tmp est noexec'

docker compose -f web.yaml down
```

Résultats obtenus le 2026-12-26 : réponse 200, `uid=101(nginx)`, `CapEff: 0000000000000000`, `NoNewPrivs: 1`, `Read-only file system`, puis `Permission denied`.

1. Retirez les lignes de durcissement **une par une** : laquelle casse le service, laquelle ne change rien de visible ?
2. Lancez la commande d'audit sur votre poste : combien de conteneurs ont `user=` vide et `mem=0` ?

*Non exécuté : `daemon.json`, le mode sans root de Docker, gVisor et Kata ; réglages tirés des documentations citées.*

## Fiches liées
- [[Securite_des_images_et_du_registre]]
- [[Panorama_conteneurs_et_VM]]
- [[Niveaux_d_isolation]]
- [[LXC_LXD_Incus]]
- [[Kubernetes_fondamentaux_de_securite]]
- [[Journalisation_et_centralisation]]
- [[Durcissement_d_un_serveur_Linux]]
- [[AppArmor]]
- [[SELinux]]

## Sources
- [S1] *Recommandations de sécurité relatives au déploiement de conteneurs Docker (ANSSI-FT-082)*, ANSSI, version 1.0, 2020-09-23 — https://messervices.cyber.gouv.fr/documents-guides/docker_fiche_technique.pdf
- [S2] *Docker Security Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
- [S3] *Linux post-installation steps for Docker Engine*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/install/linux-postinstall/
- [S4] *Application Container Security Guide (SP 800-190)*, NIST, version originale, 2017-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-190.pdf
- [S5] *Docker Engine security*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/security/
- [S6] *podman(1)*, Projet Podman, version page consultée, 2026-12-26 — https://docs.podman.io/en/latest/markdown/podman.1.html
- [S7] *Rootless mode*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/security/rootless/
- [S8] *podman-run(1)*, Projet Podman, version page consultée, 2026-12-26 — https://docs.podman.io/en/latest/markdown/podman-run.1.html
- [S9] *dockerd (référence)*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/reference/cli/dockerd/
- [S10] *Isolate containers with a user namespace*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/security/userns-remap/
- [S11] *Protect the Docker daemon socket*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/security/protect-access/
- [S12] *Port publishing and mapping*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/network/port-publishing/
- [S13] *Packet filtering and firewalls*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/network/packet-filtering-firewalls/
- [S14] *Seccomp security profiles for Docker*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/security/seccomp/
- [S15] *Alternative container runtimes*, Docker, version page consultée, 2026-12-26 — https://docs.docker.com/engine/daemon/alternative-runtimes/
