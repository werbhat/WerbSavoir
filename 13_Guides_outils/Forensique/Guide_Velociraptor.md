---
id: SAV-13-054
titre: "Velociraptor - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Forensique
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Velociraptor - Overview"
    organisme: Velocidex, Rapid7
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.velociraptor.app/docs/overview/
  - titre: "Velociraptor - Deployment"
    organisme: Velocidex, Rapid7
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.velociraptor.app/docs/deployment/
  - titre: "Velociraptor - Security configuration"
    organisme: Velocidex, Rapid7
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.velociraptor.app/docs/deployment/security/
  - titre: "Velociraptor - Offline collections"
    organisme: Velocidex, Rapid7
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.velociraptor.app/docs/deployment/offline_collections/
  - titre: "Velociraptor - VQL fundamentals"
    organisme: Velocidex, Rapid7
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.velociraptor.app/docs/vql/fundamentals/
  - titre: "Velociraptor - Artifacts"
    organisme: Velocidex, Rapid7
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.velociraptor.app/docs/artifacts/
  - titre: "Velociraptor - Hunting"
    organisme: Velocidex, Rapid7
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://docs.velociraptor.app/docs/hunting/
  - titre: "Velociraptor - Dernière version"
    organisme: Velocidex
    version: "0.77.6 (2026-12-22)"
    date: 2026-12-27
    url: https://api.github.com/repos/Velocidex/velociraptor/releases/latest
  - titre: "Velociraptor - Avis de sécurité"
    organisme: Velocidex
    version: "liste consultée"
    date: 2026-12-27
    url: https://api.github.com/repos/Velocidex/velociraptor/security-advisories
  - titre: "Velociraptor - LICENSE"
    organisme: Velocidex
    version: "AGPL v3, branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/Velocidex/velociraptor/master/LICENSE
  - titre: "Velociraptor Triage Artifacts"
    organisme: Velocidex
    version: "page consultée"
    date: 2026-12-27
    url: https://triage.velocidex.com/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Velociraptor : guide et aide-mémoire

## L'essentiel en 3 lignes
- Velociraptor pose **la même question à tout un parc** : « qui possède ce fichier, ce processus, cette tâche planifiée ? », et rapporte les réponses en un tableau.
- Les questions s'écrivent en **VQL**, un langage proche de SQL, rangé dans des **artefacts** réutilisables. Un même programme sert de serveur, d'agent et d'outil local.
- L'agent agit avec des droits élevés sur tous les postes : **qui contrôle le serveur contrôle le parc**. Le serveur se protège comme un contrôleur de domaine.

## Fonctionnement
Le produit sert à trois moments d'une attaque : comprendre le **passé** (traces), agir au **présent** (chasse, conservation des preuves) et surveiller la **suite** (événements en direct, règles Sigma) [S1].

### Les composants [S2]
```text
 analyste ──HTTPS (8889)──> GUI ┐
                                ├─ serveur Velociraptor ── fichiers sur disque (pas de base de données)
 poste (client) ──HTTPS (8000)──> Frontend ┘
        connexion permanente, ouverte PAR le poste
```
| Terme | Rôle |
|---|---|
| **Client** | L'agent sur le poste, en général un service |
| **Frontend** | La partie du serveur qui parle aux clients |
| **GUI** | L'interface web d'administration |
| **Fichier de configuration** | Adresses, noms et **clés propres à ce déploiement** |
| **Artefact** | Une ou plusieurs requêtes VQL, avec description et paramètres (fichier YAML) [S6] |
| **Collecte** (*flow*) | Un artefact exécuté sur **un** poste |
| **Chasse** (*hunt*) | Un artefact exécuté sur **tous** les postes visés |
| **Carnet** (*notebook*) | Page de requêtes et de notes, pour trier les résultats |

« Artefact » a deux sens : ici, une requête rangée ; en investigation, une trace laissée par le système.

Le serveur n'est pleinement pris en charge que sur **Linux** en production [S2]. Le code est publié sous licence **AGPL v3** [S10].

### Ce qu'est une chasse [S7]
| Point | Conséquence |
|---|---|
| Elle est créée **en pause** | Il faut la démarrer |
| Elle expire, au bout d'**une semaine** par défaut | Les postes vus ensuite ne la reçoivent plus |
| Elle n'est jamais « terminée » | Un poste éteint répondra à son retour, si la chasse est encore active |
| Un poste ne la reçoit qu'**une fois** | Pour recommencer, créer une autre chasse |
| Elle peut viser une **étiquette** | Étiqueter un poste suspect lance aussitôt la collecte sur lui |

### Avec serveur ou sans serveur ?
| | Client et serveur | Collecteur hors ligne [S4] | Commande locale |
|---|---|---|---|
| Installation sur le poste | Service | Aucune, un exécutable | Aucune |
| Réseau nécessaire | Oui | Non | Non |
| Résultat | Sur le serveur | Archive ZIP, chiffrable | Écran ou ZIP |
| Quand | Parc équipé à l'avance | Site isolé, client externe | Un poste, un essai |

### Lire une requête VQL
```sql
SELECT OSPath, Size, Mtime            -- les colonnes voulues
FROM glob(globs='/srv/depot/**')      -- un « plugin » qui produit des lignes
WHERE NOT IsDir AND Size > 1000       -- le filtre
LIMIT 10
```
| Différence avec SQL | Exemple |
|---|---|
| Pas de `JOIN` ni de `HAVING` [S5] | `foreach(row={…}, query={…})` |
| `FROM` appelle un plugin avec des **arguments nommés** | `glob(globs=…)`, `pslist()` |
| `LET` nomme une requête ou une valeur, souvent évaluée **plus tard** | `LET vieux = SELECT … ` |
| `=~` compare à une expression régulière | `Name =~ '^ssh'` |

### La confiance entre les parties [S3]
- Chaque client a sa clé ; son identifiant `C.…` en découle et **ne s'usurpe pas**. Le nom de la machine, lui, est **déclaré par le client**.
- Une autorité interne, créée avec la configuration, permet au client de vérifier son serveur, et au serveur de vérifier ses clients.
- Un poste compromis peut **mentir** : masquer, arrêter l'agent, envoyer de faux résultats, annoncer une collecte finie et vide.

« Aucun résultat » ne prouve donc pas « poste sain ».

## Aide-mémoire
### Ligne de commande
| But | Commande |
|---|---|
| Version | `velociraptor version` |
| Essai immédiat, tout sur sa machine | `velociraptor gui` |
| Configuration interactive | `velociraptor config generate -i` |
| Extraire la configuration des clients | `velociraptor --config serveur.yaml config client > client.yaml` |
| Lancer le serveur | `velociraptor --config serveur.yaml frontend` |
| Lancer un client | `velociraptor --config client.yaml client` |
| Paquets Debian | `velociraptor --config serveur.yaml debian server` ou `debian client` |
| Lister et lire les artefacts | `velociraptor artifacts list '.*Linux.*'` · `artifacts show Linux.Sys.Users` |
| Vérifier un artefact écrit à la main | `velociraptor artifacts verify mon.yaml` |
| Collecter en local, vers un ZIP | `velociraptor artifacts collect Linux.Sys.Users --output r.zip` |
| Requête directe | `velociraptor query --format jsonl "SELECT * FROM info()"` |
| Ajouter un compte | `velociraptor --config serveur.yaml user add --role reader lea` |
| Voir les droits d'un compte | `velociraptor --config serveur.yaml acl show lea` |

La version essayée contient **460 artefacts** prêts à l'emploi : on cherche avant d'écrire.

### Plugins et fonctions utiles
| VQL | Donne |
|---|---|
| `info()` | Nom, système, architecture |
| `pslist()` | Processus : `Pid`, `Name`, `CommandLine`, `Exe`, `Username` |
| `netstat()` | Connexions : `Laddr`, `Raddr`, `Status`, `Pid` |
| `glob(globs='…')` | Fichiers : `OSPath`, `Size`, `Mtime`, `IsDir` |
| `hash(path=OSPath)` | `MD5`, `SHA1`, `SHA256` |
| `parse_lines(filename=…)` | Un fichier texte, ligne par ligne |
| `Artifact.Nom.De.L.Artefact()` | Le résultat d'un autre artefact |
| `clients()` | Sur le serveur : les postes inscrits |
| `hunt_results(hunt_id=…, artifact=…)` | Sur le serveur : les réponses d'une chasse |

### Quelques artefacts à connaître
| Artefact | Question |
|---|---|
| `Generic.Client.Info` | Quelle est cette machine ? |
| `Linux.Sys.Pslist`, `Windows.System.Pslist` | Que tourne-t-il ? |
| `Linux.Sys.Crontab`, `Linux.Sys.Services` | Qu'est-ce qui se lance tout seul ? |
| `Linux.Ssh.AuthorizedKeys` | Quelles clés ouvrent une session ? |
| `Linux.Syslog.SSHLogin` | Qui s'est connecté ? |
| `Linux.Search.FileFinder` | Où est ce fichier ? |
| `Windows.Triage.Targets` | Copier les traces utiles, comme les cibles de KAPE ; il vient d'un projet séparé [S11], à ajouter au serveur avec l'artefact `Server.Import.Extras` |
| `Server.Utils.CreateCollector` | Fabriquer un collecteur hors ligne |

### Rôles [S3]
| Rôle | Peut |
|---|---|
| `reader` | Lire **tous** les résultats de l'organisation |
| `analyst` | Interroger les résultats, tenir des carnets ; **pas** lancer de collecte |
| `investigator` | Collecter sur les postes et lancer des chasses |
| `artifact_writer` | Écrire des artefacts : **équivaut à administrateur** |
| `administrator` | Tout, sur les organisations où il est attribué |
| `api` | Accéder à l'interface de programmation, en plus d'un autre rôle |

## Cas d'usage commentés
### 1. Un fichier suspect : est-il ailleurs ?
On connaît son empreinte ou son chemin. On lance une chasse qui renvoie `OSPath` et `SHA256`, puis on compte par empreinte. En quelques minutes, on sait si l'incident touche un poste ou cinquante. C'est l'exercice de cette fiche.

### 2. Trouver ce qui est rare
On collecte les services ou tâches planifiées de tous les postes, on groupe, on compte et on trie du plus rare au plus fréquent. Ce qui n'existe que sur **une** machine se regarde en premier.
```sql
SELECT Name, count() AS Postes FROM hunt_results(hunt_id='H.…', artifact='…')
GROUP BY Name ORDER BY Postes
```

### 3. Conserver les traces d'un poste dès qu'il est suspect
On crée une chasse visant l'étiquette `A_conserver`, avec une collecte de journaux. Au cours de l'enquête, étiqueter un poste suffit : la copie part seule [S7]. Voir [[Preservation_des_preuves]].

### 4. Un site sans réseau
On prépare un **collecteur hors ligne** : le même programme, avec les artefacts et la configuration déjà inclus. Une personne sur place le lance, puis renvoie l'archive [S4]. On la chiffre, car elle contient des données sensibles.

### 5. Choisir entre KAPE et Velociraptor
| | [[Guide_KAPE]] | Velociraptor |
|---|---|---|
| Portée | Un poste à la fois | Un poste ou tout le parc |
| Systèmes | Windows | Windows, Linux, macOS |
| Chez un client, mission payée | Non permis depuis 2026 | Licence libre (AGPL v3) [S10] |
| Question posée après coup | Refaire une copie | Nouvelle requête |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| La chasse n'avance pas | Créée **en pause** | *Start* |
| Un poste manque | Éteint, ou chasse expirée | Vérifier sa dernière connexion, prolonger |
| Le client ne se connecte pas | Nom du serveur non résolu, port filtré | Tester l'adresse inscrite dans `client.yaml` |
| Tous les clients refusent le serveur | Configuration **régénérée** : l'autorité a changé | Restaurer l'ancienne ; sinon redéployer les clients |
| Un filtre sur un nombre laisse tout passer | La colonne est du **texte** (`"Uid":"33"`) | `int(int=Uid) < 1000` |
| `User not found` avec une clé d'API récente | Compte créé en ligne de commande pendant que le serveur tournait | Créer le compte depuis le serveur, ou le redémarrer |
| Un ordre renvoie `null`, sans message | Droit manquant | Vérifier le rôle avec `acl show` |
| Le disque du serveur se remplit | Fichiers entiers rapportés par une chasse | Renvoyer des lignes, pas des fichiers |

Les trois lignes « nombre », « User not found » et « null » ont été constatées pendant l'essai de cette fiche.

Sur le volume, la documentation est claire : un fichier de 100 Mo sur 10 000 postes fait **1 To** (calcul). On essaie d'abord sur un ou deux postes [S7].

## Risques et attaques
- **Prise du serveur** : l'attaquant exécute ce qu'il veut sur chaque poste, avec les droits de l'agent. Un artefact, une fois programmé, n'est plus limité par les droits de l'utilisateur [S3].
- **Usage détourné** : un attaquant peut installer **son propre** agent. Un Velociraptor inconnu sur un poste est une alerte, même si le programme est signé.
- **Rôle sous-estimé** : `artifact_writer` permet de devenir administrateur [S3].
- **Client menteur** : résultats falsifiés, serveur saturé de données. Le serveur n'impose **pas** de limite de volume [S3].
- **Résultats concentrés** : le serveur rassemble noms, historiques, fichiers. Sa copie vaut celle de tout le parc.
- **Clé de l'autorité interne** laissée dans le fichier de configuration du serveur.
- **Défauts du produit** [S9] :

| Avis | Effet | Versions touchées |
|---|---|---|
| GHSA-r73w-c35x-wmm3 (28/11/2026) | Lire les données d'une **autre organisation** du même serveur | Jusqu'à 0.77.3 |
| CVE-2026-85737 (25/08/2026) | Un compte `analyst` lit des fichiers du serveur | Jusqu'à 0.77.1 |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Serveur sur Linux en production | Essentiel | Recommandation | [S2] |
| Authentification unique et second facteur pour les comptes | Essentiel | Recommandation | [S3] |
| Interface d'administration non exposée ; accès par tunnel ou plages d'adresses | Essentiel | Avis | Options : [S3] |
| Retirer `CA.private_key` du serveur et la garder hors ligne | Renforcé | Recommandation | [S3] |
| N'accorder `artifact_writer` et `COLLECT_SERVER` qu'aux administrateurs | Essentiel | Recommandation | [S3] |
| Relire tout artefact avant de le lancer sur le parc | Essentiel | Recommandation | [S3] |
| Limiter les machines qui peuvent joindre le serveur | Renforcé | Recommandation | [S3] |
| Certificat client pour joindre le serveur (mTLS) s'il est exposé | Renforcé | Avis | Option : [S3] |
| Essayer sur un ou deux postes avant une chasse | Essentiel | Recommandation | [S7] |
| Croiser les résultats avec une autre source | Renforcé | Recommandation | [S3] |
| Journal d'audit du serveur envoyé vers un syslog distant | Renforcé | Avis | Option : [S3] |
| Rester au-dessus de la version 0.77.3 | Essentiel | Avis | Versions : [S9] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Cadre** : interroger les postes de salariés touche à des données personnelles. On définit avant l'incident qui peut lancer une chasse, sur quoi, et combien de temps les résultats sont gardés.

## Exercice pratique en lab isolé
> Lab isolé uniquement : trois conteneurs sur un réseau Docker **interne**. Le « fichier suspect » est un texte inoffensif.

But : trouver sur quels postes un fichier inconnu a été déposé depuis 24 heures.

Télécharger `velociraptor-v0.77.6-linux-amd64-musl.gz` depuis la page des versions [S8], **comparer son empreinte SHA-256** à celle affichée par GitHub, puis renommer le fichier `velociraptor.gz`.

`artefacts/Labo.Fichiers.Recents.yaml` :
```yaml
name: Labo.Fichiers.Recents
description: Fichiers modifiés récemment dans un dossier, avec leur empreinte.
type: CLIENT
parameters:
  - name: Dossier
    default: /srv/depot/**
  - name: Heures
    type: int
    default: "24"
sources:
  - query: |
      SELECT OSPath, Size, Mtime, hash(path=OSPath).SHA256 AS SHA256
      FROM glob(globs=Dossier)
      WHERE NOT IsDir AND Mtime > now() - Heures * 3600
```
`serveur.sh` :
```bash
# serveur.sh : prépare la configuration, puis lance le serveur
gunzip -c /labo/velociraptor.gz > /usr/local/bin/velociraptor; chmod +x /usr/local/bin/velociraptor; cd /partage
velociraptor config generate --merge '{"Client":{"server_urls":["https://velo-serveur:8000/"],"use_self_signed_ssl":true},"Frontend":{"hostname":"velo-serveur","bind_address":"0.0.0.0"},"GUI":{"bind_address":"127.0.0.1"},"Datastore":{"location":"/var/velo","filestore_directory":"/var/velo"}}' > /root/serveur.yaml
velociraptor --config /root/serveur.yaml config client > client.yaml
velociraptor --config /root/serveur.yaml config api_client --name robot --role administrator,api /root/api.yaml >/dev/null 2>&1
exec velociraptor --config /root/serveur.yaml frontend --definitions /labo/artefacts > /tmp/serveur.log 2>&1
```
`poste.sh` :
```bash
# poste.sh : un poste surveillé, avec un fichier déposé
mkdir -p /srv/depot; echo "marqueur inoffensif du labo" > /srv/depot/outil-inconnu.bin; echo ancien > /srv/depot/ancien.txt; touch -d '10 days ago' /srv/depot/ancien.txt
gunzip -c /labo/velociraptor.gz > /usr/local/bin/velociraptor; chmod +x /usr/local/bin/velociraptor
until [ -s /partage/client.yaml ]; do sleep 1; done; sleep 2
exec velociraptor --config /partage/client.yaml client > /tmp/client.log 2>&1
```
`chasse.sh` :
```bash
# chasse.sh : sur le serveur, interroger les postes par l'API
q() { velociraptor --api_config /root/api.yaml query --format jsonl "$@" 2>/dev/null; }
echo "== 1. les postes inscrits"; q "SELECT os_info.hostname AS poste, os_info.system AS os FROM clients() ORDER BY poste"
echo "== 2. une collecte sur un seul poste"
C=$(q "SELECT client_id FROM clients() WHERE os_info.hostname = 'poste-1'" | grep -oE 'C\.[0-9a-f]+')
F=$(q "SELECT collect_client(client_id='$C', artifacts='Labo.Fichiers.Recents', env=dict(Heures='24')).flow_id AS f FROM scope()" | grep -oE 'F\.[A-Z0-9]+'); sleep 5
q "SELECT OSPath, Size, SHA256 FROM source(client_id='$C', flow_id='$F', artifact='Labo.Fichiers.Recents')" | cut -c1-140
echo "== 3. une chasse sur tous les postes"
H=$(q "SELECT hunt(description='Dépôt récent', artifacts='Labo.Fichiers.Recents', expires=now()+3600).HuntId AS h FROM scope()" | grep -oE 'H\.[A-Z0-9]+'); sleep 12
q "SELECT Fqdn, OSPath, SHA256 FROM hunt_results(hunt_id='$H', artifact='Labo.Fichiers.Recents') ORDER BY Fqdn" | cut -c1-130
echo "== 4. combien de postes ont ce fichier ?"; q "SELECT SHA256[:16] AS debut, count() AS postes FROM hunt_results(hunt_id='$H', artifact='Labo.Fichiers.Recents') GROUP BY SHA256"
echo "== 5. un compte en lecture seule ne lance rien"
q "SELECT user_create(user='lecteur', password='motdepasse-labo', roles=['reader','api']) AS cree FROM scope()" >/dev/null
velociraptor --config /root/serveur.yaml config api_client --name lecteur --role reader,api /root/lecteur.yaml >/dev/null 2>&1
l() { velociraptor --api_config /root/lecteur.yaml query --format jsonl "$@" 2>&1; }
printf "lire les postes : "; l "SELECT count() AS n FROM clients() GROUP BY 1" | grep -oE '"n":[0-9]+' | tail -1
printf "collecter       : "; l "SELECT collect_client(client_id='$C', artifacts='Generic.Client.Info').flow_id AS f FROM scope()" | grep -oiE 'permission[^"]{0,60}|"f":.*' | head -1
printf "le même ordre, administrateur : "; q "SELECT collect_client(client_id='$C', artifacts='Generic.Client.Info').flow_id AS f FROM scope()" | cut -c1-8
echo "== 6. ce que le serveur garde sur le disque"; ls /var/velo | paste -sd' '; du -sh /var/velo | cut -f1
```
Lancement :
```bash
docker network create --internal labo; docker volume create labo-partage
docker run -d --name velo-serveur --hostname velo-serveur --network labo -v "$PWD:/labo:ro" -v labo-partage:/partage debian:stable-slim sh /labo/serveur.sh
for i in 1 2; do docker run -d --name poste-$i --hostname poste-$i --network labo -v "$PWD:/labo:ro" -v labo-partage:/partage:ro debian:stable-slim sh /labo/poste.sh; done
sleep 15; docker exec velo-serveur sh /labo/chasse.sh
```
**Résultat obtenu lors de l'essai** (Velociraptor 0.77.6, Debian 13 ; empreintes coupées à droite) :
```text
== 1. les postes inscrits
{"poste":"poste-1","os":"linux"}
{"poste":"poste-2","os":"linux"}
== 2. une collecte sur un seul poste
{"OSPath":"/srv/depot/outil-inconnu.bin","Size":28,"SHA256":"1a587e4180e64688f7bf219d749a8015d4774234e9ca9b5ad93a508fb4a85da3"}
== 3. une chasse sur tous les postes
{"Fqdn":"poste-1","OSPath":"/srv/depot/outil-inconnu.bin","SHA256":"1a587e4180e64688f7bf219d749a8015d4774234e9ca9b5ad93a508fb4a85d
{"Fqdn":"poste-2","OSPath":"/srv/depot/outil-inconnu.bin","SHA256":"1a587e4180e64688f7bf219d749a8015d4774234e9ca9b5ad93a508fb4a85d
== 4. combien de postes ont ce fichier ?
{"debut":"1a587e4180e64688","postes":2}
== 5. un compte en lecture seule ne lance rien
lire les postes : "n":2
collecter       : "f":null}
le même ordre, administrateur : {"f":"F.
== 6. ce que le serveur garde sur le disque
acl clients config hunt_index hunts server_artifact_logs server_artifacts users
1.1M
```
`"f":null` : l'ordre du lecteur n'a rien lancé. Le même ordre, donné par l'administrateur, renvoie un numéro de collecte `F.…`.

**La même analyse, sans serveur** (`hors-ligne.sh`, sur un poste) :
```bash
# hors-ligne.sh : la même analyse sans serveur
velociraptor query --format jsonl "SELECT Name, count() AS Nombre FROM pslist() GROUP BY Name" 2>/dev/null
velociraptor --definitions /labo/artefacts artifacts collect Labo.Fichiers.Recents --args Dossier='/srv/depot/**' --output /tmp/collecte.zip --format jsonl 2>/dev/null | cut -c1-200
velociraptor query --format jsonl "SELECT OSPath.Components[-1] AS Element, Size FROM glob(globs='/**', accessor='zip', root=pathspec(DelegatePath='/tmp/collecte.zip')) WHERE NOT IsDir" 2>/dev/null
```
```text
{"Name":"velociraptor","Nombre":2}
{"Name":"sh","Nombre":1}
{"Container":"/tmp/collecte.zip","Error":null}
{"Element":"client_info.json","Size":657}
{"Element":"collection_context.json","Size":688}
{"Element":"log.json","Size":422}
{"Element":"log.json.index","Size":24}
{"Element":"requests.json","Size":620}
{"Element":"Labo.Fichiers.Recents.json","Size":169}
{"Element":"Labo.Fichiers.Recents.json.index","Size":8}
```
L'archive contient les résultats, mais aussi le journal et la requête exécutée : on peut montrer **ce qui a été demandé**.

Nettoyage : `docker rm -f velo-serveur poste-1 poste-2; docker volume rm labo-partage; docker network rm labo`.

Questions :
1. Le fichier `ancien.txt` est présent sur les deux postes. Pourquoi n'apparaît-il pas ?
2. Les deux empreintes sont identiques. Qu'en déduire ?
3. Le script crée la configuration, clé de l'autorité comprise, dans `/root/serveur.yaml`. Que faudrait-il changer en production ?

*Réponses : 1. Il date de dix jours et l'artefact ne garde que les dernières 24 heures ; un attaquant peut d'ailleurs modifier cette date ; 2. c'est le même contenu, donc probablement la même origine : l'empreinte devient l'indicateur à chercher partout ; 3. sortir `CA.private_key` du fichier et la garder hors ligne, réserver la lecture du fichier au compte du service.*

## Fiches liées
- [[Guide_KAPE]]
- [[Guide_Autopsy]]
- [[Guide_Volatility_3]]
- [[Guide_CyberChef]]
- [[Preservation_des_preuves]]
- [[Analyse_de_la_memoire_et_du_disque]]
- [[Gestion_d_un_incident]]
- [[EDR_et_antivirus]]

## Sources
- [S1] *Velociraptor - Overview*, Velocidex, Rapid7, version documentation en ligne, 2026-12-27 — https://docs.velociraptor.app/docs/overview/
- [S2] *Velociraptor - Deployment*, Velocidex, Rapid7, version documentation en ligne, 2026-12-27 — https://docs.velociraptor.app/docs/deployment/
- [S3] *Velociraptor - Security configuration*, Velocidex, Rapid7, version documentation en ligne, 2026-12-27 — https://docs.velociraptor.app/docs/deployment/security/
- [S4] *Velociraptor - Offline collections*, Velocidex, Rapid7, version documentation en ligne, 2026-12-27 — https://docs.velociraptor.app/docs/deployment/offline_collections/
- [S5] *Velociraptor - VQL fundamentals*, Velocidex, Rapid7, version documentation en ligne, 2026-12-27 — https://docs.velociraptor.app/docs/vql/fundamentals/
- [S6] *Velociraptor - Artifacts*, Velocidex, Rapid7, version documentation en ligne, 2026-12-27 — https://docs.velociraptor.app/docs/artifacts/
- [S7] *Velociraptor - Hunting*, Velocidex, Rapid7, version documentation en ligne, 2026-12-27 — https://docs.velociraptor.app/docs/hunting/
- [S8] *Velociraptor - Dernière version*, Velocidex, version 0.77.6 (2026-12-22), 2026-12-27 — https://api.github.com/repos/Velocidex/velociraptor/releases/latest
- [S9] *Velociraptor - Avis de sécurité*, Velocidex, version liste consultée, 2026-12-27 — https://api.github.com/repos/Velocidex/velociraptor/security-advisories
- [S10] *Velociraptor - LICENSE*, Velocidex, version AGPL v3, branche master, 2026-12-27 — https://raw.githubusercontent.com/Velocidex/velociraptor/master/LICENSE
- [S11] *Velociraptor Triage Artifacts*, Velocidex, version page consultée, 2026-12-27 — https://triage.velocidex.com/
