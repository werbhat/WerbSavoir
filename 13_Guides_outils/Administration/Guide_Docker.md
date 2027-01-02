---
id: SAV-13-016
titre: "Docker - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "docker (référence de la commande)"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/reference/cli/docker/
  - titre: "docker container run"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/reference/cli/docker/container/run/
  - titre: "Compose file - services"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/reference/compose-file/services/
  - titre: "Prune unused Docker objects"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/manage-resources/pruning/
  - titre: "Linux post-installation steps"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/install/linux-postinstall/
  - titre: "Packet filtering and firewalls"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/network/packet-filtering-firewalls/
  - titre: "Building best practices"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/build/building/best-practices/
  - titre: "Configure logging drivers"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.docker.com/engine/logging/configure/
  - titre: "Seccomp security profiles for Docker"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/security/seccomp/
  - titre: "Rootless mode"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/security/rootless/
  - titre: "Isolate containers with a user namespace"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/security/userns-remap/
  - titre: "OverlayFS storage driver"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/storage/drivers/overlayfs-driver/
  - titre: "Multi-stage builds"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/build/building/multi-stage/
  - titre: "Docker build cache"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/build/cache/
  - titre: "Build secrets"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/build/building/secrets/
  - titre: "Secrets in Compose"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/compose/how-tos/use-secrets/
  - titre: "Build attestations"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/build/metadata/attestations/
  - titre: "Dockerfile reference"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/reference/dockerfile/
  - titre: "Bridge network driver"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/network/drivers/bridge/
  - titre: "Networking overview"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/network/
  - titre: "Control startup and shutdown order in Compose"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/compose/how-tos/startup-order/
  - titre: "Using profiles with Compose"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/compose/how-tos/profiles/
  - titre: "Resource constraints"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/containers/resource_constraints/
  - titre: "Docker contexts"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/engine/manage-resources/contexts/
  - titre: "dockerd"
    organisme: Docker Docs
    version: "page consultée"
    date: 2026-12-27
    url: https://docs.docker.com/reference/cli/dockerd/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Docker : guide et aide-mémoire

## L'essentiel en 3 lignes
- Docker lance des applications dans des **conteneurs** : isolées, identiques partout, jetables.
- Trois mots : l'**image** est le modèle, le **conteneur** l'exemplaire en marche, le **volume** ce qui survit.
- Avoir le droit d'utiliser Docker équivaut à être **administrateur de la machine** [S5]. Durcissement détaillé : [[Docker_bonnes_pratiques]].

## Fonctionnement
### Images, conteneurs, volumes
```text
Dockerfile ──build──> Image ──run──> Conteneur ──stop, rm──> disparu
                        ↑                │
                 registre (pull, push)   └── volume : les données restent
```
| Question | Réponse |
|---|---|
| Où sont mes données après `docker rm` ? | Perdues, sauf dans un volume ou un dossier monté |
| Où modifier la configuration ? | Dans le fichier Compose ou l'image, **jamais** à la main dans le conteneur |
| Comment mettre à jour ? | Nouvelle image, nouveau conteneur |

## Aide-mémoire
### Conteneurs
| Commande | Effet |
|---|---|
| `docker run --rm -it debian bash` | Essai jetable |
| `docker run -d --name web -p 127.0.0.1:8080:80 nginx` | Service, publié sur la machine seulement |
| `docker ps -a` | Tous, même arrêtés |
| `docker logs -f --tail 50 web` | Suivre le journal |
| `docker exec -it web sh` | Entrer dedans |
| `docker inspect web` | Toute la configuration |
| `docker stats --no-stream` | Mémoire, processeur |
| `docker top web` | Processus |
| `docker diff web` | Fichiers changés depuis l'image |
| `docker cp web:/etc/app.conf .` | Copier un fichier |
| `docker stop web` / `docker rm web` | Arrêter / supprimer |

### Images
| Commande | Effet |
|---|---|
| `docker build -t appli:1.4 .` | Construire |
| `docker image ls` | Lister |
| `docker history appli:1.4` | Couches et tailles : repérer un secret oublié |
| `docker save appli:1.4 -o appli.tar` / `docker load -i appli.tar` | Transporter sans registre |
| `docker inspect --format '{{index .RepoDigests 0}}' nginx` | Empreinte exacte |

`latest` n'est qu'un nom : il change de contenu. En production, fixer une version, ou une empreinte `@sha256:…` [S7].

### Volumes et réseaux
| Commande | Effet |
|---|---|
| `docker volume ls`, `docker volume inspect donnees` | Volumes |
| `docker network create interne` | Réseau où les conteneurs se trouvent **par leur nom** |
| `docker network create --internal ferme` | Réseau sans sortie vers l'extérieur |
| `docker run --network none …` | Aucun réseau |

**Sauvegarder un volume**
```bash
docker run --rm -v donnees:/d:ro -v "$PWD:/s" debian tar czf /s/donnees.tgz -C /d .
```
Arrêter d'abord une base de données, ou utiliser son outil d'export.

### Compose
| Commande | Effet |
|---|---|
| `docker compose config` | Vérifier et afficher le fichier final |
| `docker compose up -d --wait` | Démarrer et attendre que tout soit sain |
| `docker compose ps` / `logs -f web` | État / journal |
| `docker compose pull && docker compose up -d` | Mettre à jour |
| `docker compose down` | Tout arrêter ; **`-v` efface aussi les volumes** |
| `docker compose exec web sh` | Entrer |

### Faire de la place
| Commande | Effet [S4] | Prudence |
|---|---|---|
| `docker system df` | Ce qui occupe le disque | — |
| `docker image prune` | Images sans nom | Sans risque |
| `docker image prune -a` | **Toutes** les images inutilisées | À retélécharger |
| `docker container prune` | Conteneurs arrêtés | Leur contenu est perdu |
| `docker volume prune` | Volumes inutilisés | **Données perdues** |

Journaux : par défaut, ils grossissent **sans limite** [S8]. Fixer `max-size`, ou prendre le pilote `local`.

### Lire un code de sortie
| Code | Sens | Piste |
|---|---|---|
| 0 | Fin normale | Un service qui rend la main s'arrête : il doit rester au premier plan |
| 1 | Erreur de l'application | `docker logs` |
| 125 | Docker refuse la commande | Option fausse |
| 126, 127 | Commande non exécutable, introuvable | `ENTRYPOINT`, droits, fins de ligne Windows |
| 137 | Tué (signal 9) | Mémoire : `docker inspect --format '{{.State.OOMKilled}}'` |
| 143 | Arrêt demandé (signal 15) | Normal |

## Exemples commentés
**Tous les conteneurs trop puissants**
```bash
docker ps -q | xargs -r docker inspect --format '{{.Name}} privilégié={{.HostConfig.Privileged}} réseau={{.HostConfig.NetworkMode}} utilisateur="{{.Config.User}}"'
```
`privilégié=true`, `réseau=host` ou un utilisateur vide (donc root) sont à justifier.

**Ports ouverts à tout le réseau**
```bash
docker ps --format '{{.Names}}  {{.Ports}}' | grep '0.0.0.0'
```
**Un conteneur redémarre en boucle**
```bash
docker inspect web --format '{{.State.ExitCode}} {{.State.Error}} {{.RestartCount}}'
docker run --rm -it --entrypoint sh appli:1.4      # entrer sans lancer l'application
```

### Le piège du pare-feu
Un port publié avec `-p 8080:80` est redirigé **avant** les règles d'`ufw` [S6] : il reste ouvert même si `ufw` le refuse. Publier sur `127.0.0.1` et placer un serveur mandataire devant.

## Pour aller plus loin
### Ce qui isole un conteneur
Un conteneur est un **processus ordinaire de l'hôte**, entouré de plusieurs barrières. Aucune ne suffit seule : voir [[Panorama_conteneurs_et_VM]].

| Barrière | Ce qu'elle limite | Option |
|---|---|---|
| Espaces de noms | Ce qu'il **voit** : processus, réseau, fichiers | `--pid`, `--network` |
| Groupes de contrôle | Ce qu'il **consomme** | `--memory`, `--cpus`, `--pids-limit` |
| Capacités | Les pouvoirs de root, un par un | `--cap-drop ALL --cap-add NET_BIND_SERVICE` |
| seccomp | Les appels au noyau : environ 44 bloqués sur plus de 300 [S9] | `--security-opt seccomp=profil.json` |
| `no-new-privileges` | Le gain de droits par un programme `setuid` | `--security-opt no-new-privileges` |

`--privileged` donne toutes les capacités, retire les profils seccomp et AppArmor et ouvre tous les périphériques de l'hôte [S2].

**Et si le conteneur est percé ?** Par défaut, root dedans est root dehors.

| Mode | Moteur | Root du conteneur |
|---|---|---|
| Ordinaire | root | root de l'hôte |
| `userns-remap` | root [S10] | Un compte sans droit de l'hôte [S11] |
| **Sans root** | **Compte ordinaire** [S10] | Ce même compte ordinaire |

### Les couches et la couche d'écriture
L'image est une pile de couches en lecture seule. Le conteneur ajoute **une** couche d'écriture [S12] :
- **modifier** un fichier de l'image le **recopie** d'abord en entier : lent pour un gros fichier, d'où l'usage d'un volume pour une base de données ;
- **effacer** un fichier pose une marque qui le cache : il **reste dans l'image**. C'est pourquoi un secret effacé à l'étape suivante se retrouve toujours.

### Construire : petit, vite et sans secret
**1. Plusieurs étapes.** Les outils de construction restent dans la première ; seule la dernière est livrée [S13].
```dockerfile
FROM python:3.13-slim AS construction
WORKDIR /b
COPY requirements.txt .
RUN pip wheel --no-cache-dir -r requirements.txt -w /roues
FROM python:3.13-slim
COPY --from=construction /roues /roues
RUN pip install --no-cache-dir --no-index --find-links=/roues /roues/*.whl
COPY appli /appli
USER 10001
CMD ["python", "/appli/main.py"]
```
*(modèle à adapter, non essayé tel quel ; l'exercice 2 construit une image complète)*

**2. L'ordre fait le cache.** Dès qu'une couche change, **toutes les suivantes** sont refaites [S14]. Copier d'abord la liste des dépendances, puis le code. Un fichier `.dockerignore` écarte `.git`, `.env` et les gros dossiers.

**3. Les secrets.** Arguments (`ARG`) et variables (`ENV`) sont déconseillés : ils restent dans l'image [S15].

| Besoin | Méthode |
|---|---|
| Jeton pendant la construction | `RUN --mount=type=secret,id=jeton …` et `docker build --secret id=jeton,src=jeton.txt` [S15] |
| Clé SSH pendant la construction | `RUN --mount=type=ssh …` [S15] |
| Mot de passe à l'exécution | `secrets:` dans Compose, lu dans `/run/secrets/<nom>` [S16] |

**4. Preuves d'origine.** `docker buildx build --sbom=true --provenance=mode=max …` joint à l'image la liste de ses composants et son mode de fabrication. La provenance minimale est ajoutée d'office [S17]. Voir [[Dependances_et_chaine_d_approvisionnement]] et [[Signer_sous_Linux_Git_et_conteneurs]].

### Le processus numéro 1
`docker stop` envoie `SIGTERM` au processus 1, puis le tue après un délai.

| Forme | Processus 1 | Arrêt |
|---|---|---|
| `CMD ["appli", "--port", "80"]` | L'application | **Propre** |
| `CMD appli --port 80` | Un interpréteur, qui ne transmet pas le signal [S18] | Souvent brutal, code 137 |

Si l'on doit passer par un script, finir par `exec appli`. `docker run --init` ajoute un petit processus 1 qui transmet les signaux et ramasse les processus morts [S2].

### Réseaux

**Légende** : ✅ oui · ⚠️ à éviter · ❌ non

| Réseau | Noms résolus ? | Usage |
|---|---|---|
| `bridge` par défaut | ❌ **Non** | ⚠️ À éviter : tous les conteneurs sans réseau précisé s'y retrouvent [S19] |
| Réseau créé | ✅ Oui, par le serveur DNS `127.0.0.11` [S20] | Un par application |
| `--internal` | ✅ Oui | Bases de données : aucune sortie |
| `host` | Ceux de l'hôte | Aucune isolation réseau |
| `none` | ❌ Non | Traitement de fichiers |

**Modèle à suivre :** un réseau de façade (mandataire et application) et un réseau interne (application et base). Le mandataire ne peut alors pas joindre la base.

**Dépanner une image sans interpréteur :** entrer dans son réseau ou ses processus depuis un autre conteneur.
```bash
docker run --rm -it --network container:web alpine:3.22 sh      # mêmes adresses, même localhost
docker run --rm --pid container:web alpine:3.22 ps              # ses processus
```

### Compose : au-delà du démarrage
```yaml
services:
  base:
    image: postgres:17
    environment: { POSTGRES_PASSWORD_FILE: /run/secrets/mdp }
    secrets: [mdp]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U postgres"], interval: 5s, retries: 10 }
  migration:
    image: appli:1.4
    command: ["migrer"]
    depends_on: { base: { condition: service_healthy } }
  web:
    image: appli:1.4
    depends_on: { migration: { condition: service_completed_successfully } }
  outils:
    image: alpine:3.22
    profiles: [depannage]
secrets:
  mdp: { file: ./mdp.txt }
```
| Élément | Effet |
|---|---|
| `service_healthy` | Attend que le service **réponde**, pas seulement qu'il soit lancé [S21] |
| `service_completed_successfully` | Attend la fin réussie d'une tâche [S21] |
| `profiles` | Service lancé seulement sur demande : `docker compose --profile depannage up` [S22] |
| `…_FILE` | Convention de certaines images officielles pour lire un secret [S16] |

*(syntaxe vérifiée par `docker compose config` ; services non lancés)*

### Limites : deux précisions
- Sans option, un conteneur n'a **aucune** limite [S23].
- `--memory-swap` est le **total** mémoire et échange. Mettre la même valeur que `--memory` interdit l'échange [S23].

`docker update --memory 512m --memory-swap 512m web` change la limite sans redémarrer.

### Diagnostic
| Commande | Usage |
|---|---|
| `docker events --since 1h --until 0s` | Ce qui s'est passé : arrêts, manque de mémoire |
| `docker events --filter type=container` | Suivre **en direct** |
| `docker logs --since 10m --timestamps web` | Journal récent, daté |
| `docker inspect -f '{{json .Mounts}}' web` | Dossiers et volumes montés |
| `docker export web \| tar t` | Liste complète des fichiers |
| `docker build --progress=plain .` | Construction, étape par étape |
| `docker build --check .` | Relire le Dockerfile **sans construire** |
| `docker buildx du` | Place prise par le cache |

**Un autre moteur :** `docker context create srv1 --docker host=ssh://admin@srv1`, puis `docker --context srv1 ps`. Vérifier le contexte **avant** toute suppression : `docker context ls`. Les variables `DOCKER_HOST` et `DOCKER_CONTEXT` passent avant le contexte choisi [S24].

### Réglages du moteur
`/etc/docker/daemon.json`, puis redémarrage du service :
```json
{
  "live-restore": true,
  "no-new-privileges": true,
  "icc": false,
  "log-driver": "local"
}
```
`live-restore` laisse tourner les conteneurs pendant un arrêt du moteur ; `icc: false` empêche les conteneurs du réseau par défaut de se parler [S25]. Relire le fichier **avant** de redémarrer : `dockerd --validate --config-file=/etc/docker/daemon.json`.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Accès au groupe `docker` | Équivaut à root [S5] | Liste courte, mode sans root |
| Socket `/var/run/docker.sock` monté | Prise de contrôle de l'hôte | Ne pas le faire |
| `--privileged` | Isolation levée | Une capacité précise à la place |
| Image inconnue | Code malveillant | Éditeur reconnu, version fixée, analyse |
| Secret dans une variable ou une couche | Lisible par `inspect` ou `history` | Fichier de secret |
| Port publié sur toutes les adresses | Service exposé malgré `ufw` | `127.0.0.1:` |
| Aucun plafond mémoire | Un conteneur bloque la machine | `mem_limit`, `pids_limit` |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Conteneur sans root, lecture seule, sans capacités superflues | Essentiel | Avis | [S3] |
| Ports publiés sur `127.0.0.1` quand un mandataire est devant | Essentiel | Avis | [S6] |
| Limites de mémoire et de processus | Essentiel | Avis | [S2] |
| Images reconstruites souvent, version fixée | Essentiel | Recommandation | [S7] |
| Journaux limités en taille | Essentiel | Recommandation | [S8] |
| Accès au moteur réservé aux administrateurs | Essentiel | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine de test équipée de Docker et de Compose. Le service n'est publié que sur `127.0.0.1`.

Avec Internet : `docker pull python:3-alpine`.

**`compose.yaml`**
```yaml
name: lab-docker
services:
  web:
    image: python:3-alpine
    command: python -m http.server 8080 --directory /srv
    user: "10001:10001"
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 128m
    pids_limit: 64
    volumes: ["./site:/srv:ro"]
    ports: ["127.0.0.1:18080:8080"]
    networks: [interne]
    restart: unless-stopped
    logging: { driver: local, options: { max-size: 10m, max-file: "3" } }
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request as u; u.urlopen('http://127.0.0.1:8080/')"]
      interval: 5s
      timeout: 3s
      retries: 3
networks:
  interne: {}
```
**`essai.sh`**
```bash
mkdir -p site; echo "bonjour" > site/index.html
docker compose config -q && echo "fichier valide"
docker compose up -d --wait 2>/dev/null; docker compose ps --format '{{.Service}} {{.State}} {{.Health}}'
curl -s http://127.0.0.1:18080/
echo "== qui suis-je ?";          docker compose exec web id
echo "== écrire dans l'image ?";  docker compose exec web sh -c 'echo x > /usr/x' 2>&1 | tail -1
echo "== capacités";              docker compose exec web grep CapEff /proc/1/status
echo "== publié sur";             docker compose port web 8080
echo "== limites";                docker inspect lab-docker-web-1 --format 'mémoire {{.HostConfig.Memory}} ; processus {{.HostConfig.PidsLimit}} ; lecture seule {{.HostConfig.ReadonlyRootfs}}'
echo "== mémoire dépassée";       docker run --name lab-oom --network none -m 32m --memory-swap 32m python:3-alpine python -c 'x=b"a"*200_000_000'; docker inspect lab-oom --format 'code {{.State.ExitCode}} ; tué faute de mémoire : {{.State.OOMKilled}}'
docker rm lab-oom >/dev/null; docker compose down 2>/dev/null; echo "restant : $(docker compose ps -q | wc -l)"
```
```bash
bash essai.sh
```
**Résultat obtenu lors de l'essai**
```text
fichier valide
web running healthy
bonjour
== qui suis-je ?
uid=10001 gid=10001 groups=10001
== écrire dans l'image ?
sh: line 0: can't create /usr/x: Read-only file system
== capacités
CapEff:	0000000000000000
== publié sur
127.0.0.1:18080
== limites
mémoire 134217728 ; processus 64 ; lecture seule true
== mémoire dépassée
code 137 ; tué faute de mémoire : true
restant : 0
```
**Questions**
1. Un intrus entre dans l'application. Que peut-il modifier ?
2. Pourquoi le code 137 ?
3. Remplacer `127.0.0.1:18080:8080` par `18080:8080` : qu'est-ce qui change ?

*Réponses :* 1. Seulement `/tmp`, effacé à l'arrêt : ni l'image, ni le site, monté en lecture seule. 2. 128 + 9 : le noyau a tué le processus, qui dépassait 32 Mo. 3. Le service devient joignable depuis tout le réseau, même si `ufw` le refuse.

### Exercice 2 : l'atelier de l'image propre
Huit essais : secret, taille, cache, arrêt, réseaux, sauvegarde, droits, couches. **Il faut Internet** pour l'image `alpine` et le compilateur. Tout est préfixé `werbsavoir-` et effacé à la fin.

**`atelier.sh`**
```bash
# tout est préfixé « werbsavoir- » et effacé à la fin
X=werbsavoir; P=$(pwd -W 2>/dev/null || pwd); mkdir -p src; echo "jeton-DEMO-42" > jeton.txt
cat > src/heure.c <<'C'
#include <stdio.h>
#include <unistd.h>
int main(void){ printf("uid %d, version 1\n", (int)getuid()); return 0; }
C
cat > mauvais.Dockerfile <<'D'
FROM alpine:3.22
ARG JETON
RUN echo "$JETON" > /tmp/j && apk add -q --no-cache gcc musl-dev && rm /tmp/j
COPY src /src
RUN gcc -static -o /heure /src/heure.c
CMD ["/heure"]
D
cat > bon.Dockerfile <<'D'
# syntax=docker/dockerfile:1
FROM alpine:3.22 AS construction
RUN apk add -q --no-cache gcc musl-dev
RUN --mount=type=secret,id=jeton test -s /run/secrets/jeton
COPY src /src
RUN gcc -static -o /heure /src/heure.c
FROM scratch
COPY --from=construction /heure /heure
USER 65534:65534
ENTRYPOINT ["/heure"]
D
echo "=== 1. Un secret en argument reste dans l'image"
docker build -q -f mauvais.Dockerfile --build-arg JETON=$(cat jeton.txt) -t $X-mauvais . >/dev/null 2>&1
docker build -q -f bon.Dockerfile --secret id=jeton,src=jeton.txt -t $X-bon . >/dev/null 2>&1
for i in mauvais bon; do echo "$i : jeton visible $(docker history --no-trunc --format '{{.CreatedBy}}' $X-$i | grep -c 'jeton-DEMO') fois"; done
echo "=== 2. Construction en plusieurs étapes"
for i in mauvais bon; do echo "$i : $(( $(docker image inspect -f '{{.Size}}' $X-$i) / 1000 )) ko, $(docker run --rm --network none $X-$i)"; done
docker run --rm --entrypoint sh $X-bon 2>&1 | grep -o 'exec: "sh".*path' | head -1
echo "=== 3. Le cache s'arrête à la première couche changée"
sed -i "s/version 1/version $(date +%s)/" src/heure.c
docker build --progress=plain -f bon.Dockerfile --secret id=jeton,src=jeton.txt -t $X-bon . 2>&1 | awk '/^#[0-9]+ \[/{n[$1]=$0} /^#[0-9]+ (CACHED|DONE)/{if(n[$1]!="" && n[$1]!~/internal|FROM/){sub(/^#[0-9]+ /,"",n[$1]); print $2, n[$1]; n[$1]=""}}' | cut -c1-90
echo "=== 4. Arrêt propre : qui est le processus 1 ?"
cat > service.sh <<'D'
trap 'echo "arrêt propre"; exit 0' TERM
while :; do sleep 0.2; done
D
arret(){ n=$1; shift; docker run -d --name $X-$n -v "$P/service.sh:/service.sh:ro" alpine:3.22 "$@" >/dev/null; sleep 1; docker stop -t 3 $X-$n >/dev/null; echo "$n : code $(docker inspect -f '{{.State.ExitCode}}' $X-$n), journal « $(docker logs $X-$n) »"; docker rm $X-$n >/dev/null; }
arret direct sh /service.sh; arret enveloppe sh -c 'sh /service.sh; echo fini'
echo "=== 5. Réseaux : façade et arrière séparés"
docker network create $X-facade >/dev/null; docker network create --internal $X-arriere >/dev/null
docker run -d --name $X-base --network $X-arriere --network-alias base alpine:3.22 sleep 60 >/dev/null
docker run -d --name $X-web --network $X-facade --network-alias web alpine:3.22 sleep 60 >/dev/null; docker network connect $X-arriere $X-web
docker run -d --name $X-visiteur --network $X-facade alpine:3.22 sleep 60 >/dev/null
t(){ docker exec $X-$1 ping -c1 -W1 $2 >/dev/null 2>&1 && echo "$1 -> $2 : oui" || echo "$1 -> $2 : non"; }
t web base; t visiteur web; t visiteur base; echo "route par défaut de base : $(docker exec $X-base ip route | grep -c default)"; docker exec $X-web cat /etc/resolv.conf | grep nameserver
docker rm -f $X-base $X-web $X-visiteur >/dev/null; docker network rm $X-facade $X-arriere >/dev/null
echo "=== 6. Sauver et restaurer un volume"
docker volume create $X-donnees >/dev/null; docker volume create $X-copie >/dev/null
docker run --rm -v $X-donnees:/d alpine:3.22 sh -c 'echo facture > /d/f1; chown 1000 /d/f1; chmod 600 /d/f1'
docker run --rm -v $X-donnees:/d:ro alpine:3.22 tar czf - -C /d . > sauvegarde.tgz
docker run --rm -i -v $X-copie:/d alpine:3.22 tar xzf - -C /d < sauvegarde.tgz
docker run --rm -v $X-copie:/d:ro alpine:3.22 sh -c 'stat -c "%n %u %a" /d/f1; cat /d/f1; touch /d/x 2>&1'
echo "=== 7. Ce que retirent les options de durcissement"
droits(){ n=$1; shift; docker run --rm "$@" alpine:3.22 sh -c 'awk "/CapEff|NoNewPrivs/{printf \"%s%s  \", \$1, \$2}" /proc/self/status'; echo " <- $n"; }
droits "par défaut"; droits "durci" --cap-drop ALL --security-opt no-new-privileges --user 1000; droits "--privileged" --privileged
docker run --rm --pids-limit 20 alpine:3.22 sh -c 'for i in $(seq 40); do sleep 1 & done' 2>&1 | grep -o "can't fork.*" | head -1
echo "=== 8. Couche d'écriture"
docker run --name $X-couche alpine:3.22 sh -c 'echo x > /etc/motd; rm /etc/issue; touch /neuf'; docker diff $X-couche; docker rm $X-couche >/dev/null
docker volume rm $X-donnees $X-copie >/dev/null; docker image rm $X-mauvais $X-bon >/dev/null; echo "restes : $(docker ps -aq --filter name=$X- | wc -l) conteneur, $(docker volume ls -q --filter name=$X- | wc -l) volume, $(docker network ls -q --filter name=$X- | wc -l) réseau"
```
```bash
bash atelier.sh      # dans un dossier vide
```
**Résultat obtenu lors de l'essai** (Docker 28.5.2)
```text
=== 1. Un secret en argument reste dans l'image
mauvais : jeton visible 3 fois
bon : jeton visible 0 fois
=== 2. Construction en plusieurs étapes
mauvais : 68623 ko, uid 0, version 1
bon : 60 ko, uid 65534, version 1
=== 3. Le cache s'arrête à la première couche changée
CACHED [construction 2/5] RUN apk add -q --no-cache gcc musl-dev
CACHED [construction 3/5] RUN --mount=type=secret,id=jeton test -s /run/secrets/jeton
DONE [construction 4/5] COPY src /src
DONE [construction 5/5] RUN gcc -static -o /heure /src/heure.c
DONE [stage-1 1/1] COPY --from=construction /heure /heure
=== 4. Arrêt propre : qui est le processus 1 ?
direct : code 0, journal « arrêt propre »
enveloppe : code 137, journal «  »
=== 5. Réseaux : façade et arrière séparés
web -> base : oui
visiteur -> web : oui
visiteur -> base : non
route par défaut de base : 0
nameserver 127.0.0.11
=== 6. Sauver et restaurer un volume
/d/f1 1000 600
facture
touch: /d/x: Read-only file system
=== 7. Ce que retirent les options de durcissement
CapEff:00000000a80425fb  NoNewPrivs:0   <- par défaut
CapEff:0000000000000000  NoNewPrivs:1   <- durci
CapEff:000001ffffffffff  NoNewPrivs:0   <- --privileged
can't fork: Resource temporarily unavailable
=== 8. Couche d'écriture
A /neuf
C /etc
C /etc/motd
D /etc/issue
restes : 0 conteneur, 0 volume, 0 réseau
```
**Questions**
1. Le fichier `/tmp/j` a bien été effacé dans la même étape. Où le jeton est-il encore lisible ?
2. La bonne image pèse mille fois moins. Que perd-on en dépannage ?
3. Pourquoi l'arrêt `enveloppe` donne-t-il 137 ?
4. `visiteur` joint `web`, et `web` joint `base`. `visiteur` peut-il joindre `base` ?
5. Le propriétaire et les droits du fichier ont-ils survécu à la sauvegarde ?

*Réponses :* 1. Dans l'historique de l'image : l'argument y est écrit. 2. L'interpréteur : `docker exec … sh` est impossible, passer par `--network container:`. 3. L'interpréteur est le processus 1 et ne réagit pas à `SIGTERM` : Docker le tue après 3 s. 4. Non : aucun réseau commun. 5. Oui : `tar` les garde, compte 1000 et droits 600.

## Fiches liées
- [[Docker_bonnes_pratiques]]
- [[Kubernetes_fondamentaux_de_securite]]
- [[Panorama_conteneurs_et_VM]]
- [[Guide_nftables_et_iptables]]
- [[Gestion_des_secrets_dans_le_code]]
- [[Guide_UFW]]
- [[Guide_Trivy]]

## Sources
- [S1] *docker (référence de la commande)*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/reference/cli/docker/
- [S2] *docker container run*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/reference/cli/docker/container/run/
- [S3] *Compose file - services*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/reference/compose-file/services/
- [S4] *Prune unused Docker objects*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/engine/manage-resources/pruning/
- [S5] *Linux post-installation steps*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/engine/install/linux-postinstall/
- [S6] *Packet filtering and firewalls*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/engine/network/packet-filtering-firewalls/
- [S7] *Building best practices*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/build/building/best-practices/
- [S8] *Configure logging drivers*, Docker Docs, version page consultée, 2026-12-26 — https://docs.docker.com/engine/logging/configure/
- [S9] *Seccomp security profiles for Docker*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/security/seccomp/
- [S10] *Rootless mode*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/security/rootless/
- [S11] *Isolate containers with a user namespace*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/security/userns-remap/
- [S12] *OverlayFS storage driver*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/storage/drivers/overlayfs-driver/
- [S13] *Multi-stage builds*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/build/building/multi-stage/
- [S14] *Docker build cache*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/build/cache/
- [S15] *Build secrets*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/build/building/secrets/
- [S16] *Secrets in Compose*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/compose/how-tos/use-secrets/
- [S17] *Build attestations*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/build/metadata/attestations/
- [S18] *Dockerfile reference*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/reference/dockerfile/
- [S19] *Bridge network driver*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/network/drivers/bridge/
- [S20] *Networking overview*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/network/
- [S21] *Control startup and shutdown order in Compose*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/compose/how-tos/startup-order/
- [S22] *Using profiles with Compose*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/compose/how-tos/profiles/
- [S23] *Resource constraints*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/containers/resource_constraints/
- [S24] *Docker contexts*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/engine/manage-resources/contexts/
- [S25] *dockerd*, Docker Docs, version page consultée, 2026-12-27 — https://docs.docker.com/reference/cli/dockerd/
