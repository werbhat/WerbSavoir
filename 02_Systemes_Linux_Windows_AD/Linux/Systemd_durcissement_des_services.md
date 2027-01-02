---
id: SAV-02-015
titre: systemd - enfermer un service
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Linux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "systemd.unit(5)"
    organisme: systemd (projet)
    version: "263"
    date: 2026-12-27
    url: https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html
  - titre: "systemd.exec(5)"
    organisme: systemd (projet)
    version: "263"
    date: 2026-12-27
    url: https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html
  - titre: "systemd.resource-control(5)"
    organisme: systemd (projet)
    version: "263"
    date: 2026-12-27
    url: https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html
  - titre: "System and Service Credentials"
    organisme: systemd (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://systemd.io/CREDENTIALS/
  - titre: "systemd-analyze(1)"
    organisme: systemd (projet)
    version: "263"
    date: 2026-12-27
    url: https://www.freedesktop.org/software/systemd/man/latest/systemd-analyze.html
  - titre: "systemd.exec(5), man7.org"
    organisme: man7.org (pages de manuel Linux)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man5/systemd.exec.5.html
  - titre: "Create or Modify System Process - Systemd Service (T1543.002)"
    organisme: MITRE ATT&CK
    version: "1.6"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1543/002/
  - titre: "Scheduled Task/Job - Systemd Timers (T1053.006)"
    organisme: MITRE ATT&CK
    version: "1.3"
    date: 2025-10-24
    url: https://attack.mitre.org/techniques/T1053/006/
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-10-03
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# systemd : enfermer un service

## L'essentiel en 3 lignes
- Par défaut, un service lancé par systemd en `root` peut **tout faire**. systemd sait pourtant l'enfermer : utilisateur éphémère, système de fichiers en lecture seule, appels système filtrés, réseau limité.
- Ces réglages s'ajoutent dans un **fichier complémentaire** (`service.d/*.conf`), sans toucher au programme ni au fichier du paquet.
- `systemd-analyze security` donne une note d'exposition de 0 à 10. Elle sert à trouver quoi régler, **pas à prouver** qu'un service est sûr.

## Fonctionnement
### Où se trouvent les fichiers
| Emplacement | Contenu | Priorité |
|---|---|---|
| `/etc/systemd/system/` | Réglages de l'administrateur | La plus forte |
| `/run/systemd/system/` | Créés à l'exécution, perdus au redémarrage | Moyenne |
| `/usr/lib/systemd/system/` | Fournis par les paquets | La plus faible |

On ne modifie pas le fichier d'un paquet : la prochaine mise à jour l'écraserait. On crée un **fichier complémentaire** dans `/etc/systemd/system/nom.service.d/`. Tous les fichiers `.conf` y sont lus par ordre alphabétique, après l'unité principale [S1].

```sh
systemctl edit nginx            # crée nginx.service.d/override.conf et l'ouvre
systemctl cat nginx             # affiche l'unité et tous ses compléments
systemd-delta --type=extended   # liste toutes les unités complétées
systemctl daemon-reload         # relire les fichiers après une modification à la main
```

Pour une option qui accepte une liste, une nouvelle ligne **s'ajoute** à la précédente. Une valeur vide remet la liste à zéro :

```text
[Service]
ExecStart=
ExecStart=/usr/bin/nouvelle-commande
```

### Identité et privilèges
| Option | Effet |
|---|---|
| `User=`, `Group=` | Exécute le service avec un compte dédié |
| `DynamicUser=yes` | Crée un compte temporaire au démarrage, le supprime à l'arrêt, sans l'inscrire dans `/etc/passwd` |
| `NoNewPrivileges=yes` | Le processus et ses enfants ne peuvent plus gagner de privilège par un programme setuid ou setgid |
| `CapabilityBoundingSet=` | Limite les capacités que le service pourra jamais obtenir ; vide : aucune |
| `AmbientCapabilities=CAP_NET_BIND_SERVICE` | Donne une capacité précise à un compte ordinaire, ici ouvrir le port 443 |
| `UMask=0077` | Fichiers créés illisibles pour les autres |

La documentation présente `NoNewPrivileges=` comme le moyen le plus simple et le plus efficace d'empêcher un processus de reprendre des privilèges [S2].

`DynamicUser=yes` active d'office plusieurs protections : `NoNewPrivileges`, `RestrictSUIDSGID`, `ProtectSystem=strict`, `ProtectHome=read-only` [S2]. Il convient aux services qui écrivent peu. Les données à garder passent par les dossiers gérés :

| Option | Dossier créé, avec les bons droits |
|---|---|
| `StateDirectory=api` | `/var/lib/api` |
| `CacheDirectory=api` | `/var/cache/api` |
| `LogsDirectory=api` | `/var/log/api` |
| `RuntimeDirectory=api` | `/run/api` |
| `ConfigurationDirectory=api` | `/etc/api` |

### Système de fichiers
| Option | Effet |
|---|---|
| `ProtectSystem=yes` | `/usr` et le démarrage en lecture seule |
| `ProtectSystem=full` | Ajoute `/etc` |
| `ProtectSystem=strict` | Tout en lecture seule, sauf `/dev`, `/proc` et `/sys` |
| `ReadWritePaths=/srv/depot` | Exception à la règle précédente |
| `ProtectHome=yes` | Dossiers personnels inaccessibles |
| `InaccessiblePaths=/srv/secret` | Masque un chemin précis |
| `PrivateTmp=yes` | `/tmp` et `/var/tmp` propres au service, vidés à l'arrêt |
| `PrivateDevices=yes` | Pas d'accès aux périphériques physiques |
| `ProtectProc=invisible` | Les processus des autres utilisateurs sont masqués dans `/proc` |

La documentation recommande `ProtectSystem=` pour **tous les services de longue durée**, sauf ceux qui participent aux mises à jour ou modifient le système [S2].

### Noyau
| Option | Empêche |
|---|---|
| `ProtectKernelTunables=yes` | De modifier `/proc/sys` et `/sys` |
| `ProtectKernelModules=yes` | De charger un module |
| `ProtectKernelLogs=yes` | De lire le journal du noyau |
| `ProtectControlGroups=yes` | De modifier les groupes de contrôle |
| `ProtectClock=yes`, `ProtectHostname=yes` | De changer l'heure, le nom de machine |
| `RestrictNamespaces=yes` | De créer des espaces de noms |
| `RestrictSUIDSGID=yes` | De poser un bit setuid ou setgid |
| `LockPersonality=yes` | De changer le mode d'exécution du noyau |
| `MemoryDenyWriteExecute=yes` | D'avoir une mémoire modifiable **et** exécutable |

`MemoryDenyWriteExecute=` est incompatible avec les programmes qui produisent du code pendant leur exécution : Java, Node.js, .NET, certaines bibliothèques [S2].

### Filtre d'appels système
```text
SystemCallArchitectures=native
SystemCallFilter=@system-service
SystemCallFilter=~@privileged @resources
```

- Sans `~`, la liste est une liste d'**autorisations** ; avec `~`, une liste d'interdictions.
- `@system-service` est un groupe préparé pour les services ordinaires. `systemd-analyze syscall-filter` affiche le contenu des groupes.
- Un appel interdit **tue** le processus par défaut, avec le signal `SIGSYS`. `SystemCallErrorNumber=EPERM` renvoie une erreur à la place [S2].

### Réseau
| Option | Effet |
|---|---|
| `PrivateNetwork=yes` | Aucun réseau, sauf une boucle locale privée |
| `RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6` | Limite les familles d'adresses |
| `IPAddressDeny=any` puis `IPAddressAllow=10.0.0.0/8` | Filtre les adresses IP jointes ou acceptées [S3] |
| `SocketBindAllow=tcp:8080` avec `SocketBindDeny=any` | Limite les ports ouverts |

Le filtrage d'adresses est très utile contre la fuite de données : un service qui ne parle qu'à sa base n'a aucune raison de joindre Internet.

### Ressources
`MemoryMax=`, `CPUQuota=` et `TasksMax=` limitent l'effet d'un emballement ou d'une attaque par épuisement. Ils ne protègent pas les données, mais ils protègent les services voisins.

### Transmettre un secret
Un mot de passe placé dans `Environment=` est une mauvaise idée : les variables sont transmises à tous les processus enfants [S4], et l'unité est lisible par tous. systemd propose des **identifiants** (credentials) :

```text
LoadCredential=jeton:/etc/api/jeton
```

- Le fichier d'origine reste lisible par `root` seul.
- Le service lit une copie dans le dossier indiqué par `$CREDENTIALS_DIRECTORY`, réservée à son utilisateur, qui disparaît à l'arrêt.
- `LoadCredentialEncrypted=` accepte un fichier **chiffré**, lié à une clé de la machine, à sa puce TPM, ou aux deux :

```sh
systemd-creds encrypt --name=jeton jeton.txt /etc/api/jeton.cred
```

Sans puce TPM, la clé de la machine est un fichier, `/var/lib/systemd/credential.secret`. Sur un disque non chiffré, celui qui copie le disque obtient aussi la clé : la commande le signale. Associez-la à [[LUKS_chiffrement_de_disque]].

`SetCredential=` écrit la valeur dans l'unité : à réserver aux données non secrètes [S2].

### La note d'exposition
```sh
systemd-analyze security                 # tous les services, du plus sûr au plus exposé
systemd-analyze security api.service     # détail, option par option
systemd-analyze security --threshold=30 api.service   # code d'erreur si la note dépasse 3,0
```

La note va de 0,0 (très enfermé) à 10,0 (aucune restriction). Elle ne regarde **que les options de systemd** [S5]. Elle ignore un profil AppArmor écrit pour le programme, une séparation de privilèges faite par le programme lui-même, et bien sûr ses failles. SSH obtient 9,6 sur la Debian 13 de test : c'est normal, un serveur SSH doit pouvoir ouvrir une session à n'importe quel utilisateur, `root` compris.

### Méthode pour un service existant
1. Relever la note et `systemctl cat service`.
2. Lister ce que le service fait vraiment : fichiers écrits, ports, programmes lancés, signaux.
3. Ajouter les options **par groupes** : identité, fichiers, noyau, appels système, réseau. Redémarrer et tester après chaque groupe.
4. Exercer les fonctions rares : rechargement, rotation des journaux, envoi de courriel, sauvegarde.
5. En cas d'échec, lire `systemctl status` et `journalctl -u service` :

| Message | Cause probable |
|---|---|
| `status=31/SYS` | Appel système interdit |
| `Read-only file system` | `ProtectSystem` : ajouter `StateDirectory=` ou `ReadWritePaths=` |
| `status=226/NAMESPACE` | Un chemin cité dans l'unité n'existe pas ; le préfixe `-` le rend facultatif |
| `Permission denied` | Compte, capacité ou module de sécurité |
| `Address family not supported` | `RestrictAddressFamilies` |

6. Garder le fichier complémentaire dans la gestion de configuration.

### Limites à connaître
- La plupart de ces options ne s'appliquent qu'aux services **du système**. Dans un service utilisateur (`systemctl --user`), beaucoup sont sans effet [S6].
- Certaines protections disparaissent si le noyau ou le conteneur ne fournit pas les espaces de noms, **sans empêcher le service de démarrer** [S6]. Vérifiez par un test, pas par la lecture du fichier.
- Une commande précédée de `+` (`ExecStartPre=+/…`) s'exécute avec tous les privilèges : le filtre d'appels système et le profil AppArmor ne s'y appliquent pas [S2].

## Risques et attaques
### Le service qui sert de porte d'entrée
Une faille dans une application donne à l'attaquant les droits du service. Sur la machine de test, le même programme, avant et après durcissement :

**Légende** : ✅ sûr, ou action légitime · ❌ trop permissif

| Action tentée depuis le service | Avant | Après |
|---|---|---|
| Identité | ❌ `root` (0) | ✅ compte éphémère (62104) |
| Lire `/etc/shadow` | ❌ Réussi | ✅ Refusé |
| Lister `/home` | ❌ Réussi | ✅ Refusé |
| Écrire dans `/etc` | ❌ Réussi | ✅ Refusé, lecture seule |
| Écrire dans ses propres données | ✅ Réussi | ✅ Réussi |
| Note d'exposition | ❌ 9,6 | ✅ 1,1 |

### systemd comme moyen de persistance
Un attaquant devenu `root` crée volontiers un service ou un minuteur, pour revenir après un redémarrage. MITRE ATT&CK décrit les deux techniques : services (T1543.002) [S7] et minuteurs (T1053.006) [S8].

| À chercher | Commande |
|---|---|
| Unités récentes | `find /etc/systemd /run/systemd /usr/local/lib/systemd -newermt '7 days ago' -type f` |
| Unités qui ne viennent d'aucun paquet | Boucle `dpkg -S` ou `rpm -qf` sur `systemctl show -P FragmentPath` |
| Unités détournées par un complément | `systemd-delta --type=extended,overridden` |
| Minuteurs | `systemctl list-timers --all` |
| Services utilisateur | `find /home /root -path '*systemd/user*' -name '*.service'` |
| Services maintenus sans session ouverte | `ls /var/lib/systemd/linger` |

Un complément discret (`ExecStartPre=` ajouté à un service connu) est plus difficile à voir qu'un service nouveau. `systemctl cat` l'affiche. Voir [[Gestion_d_un_incident]].

### Erreurs fréquentes
- `chmod 777` ou `User=root` pour « faire marcher » un service, au lieu de déclarer `StateDirectory=`.
- Fichier d'unité ou script lancé par l'unité **modifiable par un compte ordinaire** : ce compte obtient les droits du service.
- Viser la meilleure note possible et casser une fonction rare, découverte des semaines plus tard.
- Recopier le durcissement d'un autre service sans le tester.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Désactiver les services non nécessaires (R62) | Essentiel | Recommandation | [S9] |
| Désactiver les fonctions non essentielles des services (R63) | Renforcé | Recommandation | [S9] |
| Analyser et limiter les privilèges de chaque service (R64) | Renforcé | Recommandation | [S9] |
| Cloisonner les services (R65) | Renforcé | Recommandation | [S9] |
| `ProtectSystem=` sur les services de longue durée | Essentiel | Recommandation | [S2] |
| Ne pas transmettre de secret par variable d'environnement | Renforcé | Recommandation | [S4] |
| Un compte par service, ou `DynamicUser=` | Essentiel | Avis | WerbSavoir |
| `NoNewPrivileges=yes` sur tout service qui n'a pas besoin de sudo | Essentiel | Avis | WerbSavoir |
| `IPAddressDeny=any` avec une liste d'autorisations sur les services internes | Renforcé | Avis | WerbSavoir |
| Surveiller la création d'unités et de minuteurs | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Machine virtuelle Debian de test, sans donnée réelle, en `root`.

### 1. Un service trop puissant
Le programme répond sur la boucle locale et indique ce qu'il a réussi à faire.

```sh
cat > /usr/local/bin/api.py <<'X'
import http.server, os, pathlib

class Api(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        essais = {"identite": lambda: os.getuid(),
                  "lire /etc/shadow": lambda: open("/etc/shadow").readline()[:9],
                  "lire /home": lambda: os.listdir("/home"),
                  "écrire /etc": lambda: open("/etc/essai", "w").write("x"),
                  "écrire /var/lib/api": lambda: open("/var/lib/api/essai", "w").write("x"),
                  "secret": lambda: len(pathlib.Path(os.environ.get("CREDENTIALS_DIRECTORY", "/etc/api"), "jeton").read_text())}
        lignes = []
        for nom, action in essais.items():
            try: lignes.append(f"{nom:<20} {action()}")
            except OSError as e: lignes.append(f"{nom:<20} REFUSÉ ({e.strerror})")
        self.send_response(200); self.end_headers(); self.wfile.write(("\n".join(lignes) + "\n").encode())
    def log_message(self, *a): pass

http.server.HTTPServer(("127.0.0.1", 8080), Api).serve_forever()
X
mkdir -p /etc/api /var/lib/api; echo jeton-de-test > /etc/api/jeton; chmod 600 /etc/api/jeton; useradd -m bob 2>/dev/null
cat > /etc/systemd/system/api.service <<'X'
[Unit]
Description=API du labo

[Service]
ExecStart=/usr/bin/python3 /usr/local/bin/api.py

[Install]
WantedBy=multi-user.target
X
systemctl daemon-reload; systemctl start api; sleep 1
curl -s localhost:8080
systemd-analyze security api --no-pager | tail -1
```

```text
identite             0
lire /etc/shadow     root:!*:2
lire /home           ['bob']
écrire /etc          1
écrire /var/lib/api  1
secret               14
→ Overall exposure level for api.service: 9.6 UNSAFE :-{
```

### 2. Le durcir sans modifier le programme
```sh
systemctl stop api; rm -rf /etc/essai /var/lib/api
mkdir -p /etc/systemd/system/api.service.d
cat > /etc/systemd/system/api.service.d/durcissement.conf <<'X'
[Service]
# Identité
DynamicUser=yes
StateDirectory=api
LoadCredential=jeton:/etc/api/jeton
UMask=0077
# Privilèges
NoNewPrivileges=yes
CapabilityBoundingSet=
AmbientCapabilities=
# Fichiers
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectProc=invisible
ProcSubset=pid
# Noyau
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectKernelLogs=yes
ProtectControlGroups=yes
ProtectClock=yes
ProtectHostname=yes
RestrictNamespaces=yes
RestrictRealtime=yes
RestrictSUIDSGID=yes
LockPersonality=yes
MemoryDenyWriteExecute=yes
SystemCallArchitectures=native
SystemCallFilter=@system-service
SystemCallFilter=~@privileged @resources
# Réseau
RestrictAddressFamilies=AF_INET
IPAddressDeny=any
IPAddressAllow=localhost
# Ressources
MemoryMax=200M
TasksMax=20
X
systemd-analyze verify /etc/systemd/system/api.service
systemctl daemon-reload; systemctl start api; sleep 1
curl -s localhost:8080
systemd-analyze security api --no-pager | tail -1
```

```text
identite             62104
lire /etc/shadow     REFUSÉ (Permission denied)
lire /home           REFUSÉ (Permission denied)
écrire /etc          REFUSÉ (Read-only file system)
écrire /var/lib/api  1
secret               14
→ Overall exposure level for api.service: 1.1 OK :-)
```

Le service rend toujours le même service, et lit toujours son secret.

### 3. Trop serrer, puis lire l'erreur
```sh
printf '[Service]\nSystemCallFilter=~@network-io\n' > /etc/systemd/system/api.service.d/z.conf
systemctl daemon-reload; systemctl restart api; sleep 1
journalctl -u api -n 2 --no-pager -o cat
rm /etc/systemd/system/api.service.d/z.conf
systemctl daemon-reload; systemctl restart api; systemctl is-active api
```

```text
api.service: Main process exited, code=killed, status=31/SYS
api.service: Failed with result 'signal'.
active
```

### 4. Voir ce qui reste, et chercher les unités ajoutées
```sh
systemd-analyze security api --no-pager | grep '✗'
systemd-analyze security --no-pager | sort -k2 -rn | head -8
systemd-delta --type=extended --no-pager | grep /etc/
for u in $(systemctl list-unit-files --type=service --state=enabled --no-legend | awk '{print $1}' | grep -v '@'); do
  p=$(systemctl show -P FragmentPath "$u")
  dpkg -S "$p" >/dev/null 2>&1 || dpkg -S "${p#/usr}" >/dev/null 2>&1 || echo "hors paquet : $u $p"
done
```

### 5. Nettoyer
```sh
systemctl disable --now api
rm -rf /etc/systemd/system/api.service /etc/systemd/system/api.service.d /usr/local/bin/api.py /etc/api /etc/essai /var/lib/api /var/lib/private/api
systemctl daemon-reload; userdel -r bob 2>/dev/null
```

**Questions**
1. Quelle option, à elle seule, empêche la lecture de `/etc/shadow` ? Y en a-t-il une seconde qui l'empêcherait aussi ?
2. Le service n'écoute que sur `127.0.0.1`. À quoi sert encore `IPAddressDeny=any` ?
3. Choisissez un de vos services de test noté au-dessus de 9 : quelles trois options essayer en premier ?

Exercice exécuté le 2026-12-27 dans une machine virtuelle Debian 13 (systemd 257). La documentation citée est celle de la version 263 : quelques options récentes peuvent manquer sur une version plus ancienne. Le chiffrement par `systemd-creds encrypt` et sa lecture par `LoadCredentialEncrypted=` ont aussi été essayés.

## Fiches liées
- [[Durcissement_d_un_serveur_Linux]]
- [[SELinux]]
- [[AppArmor]]
- [[Gestion_d_un_incident]]
- [[Gestion_des_secrets_dans_le_code]]
- [[Journalisation_Linux]]
- [[Catalogue_Services_taches_journaux]]
- [[Bash_processus_et_taches]]

## Sources
- [S1] *systemd.unit(5)*, systemd (projet), version 263, 2026-12-27 — https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html
- [S2] *systemd.exec(5)*, systemd (projet), version 263, 2026-12-27 — https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html
- [S3] *systemd.resource-control(5)*, systemd (projet), version 263, 2026-12-27 — https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html
- [S4] *System and Service Credentials*, systemd (projet), version consultée le 2026-12-27, 2026-12-27 — https://systemd.io/CREDENTIALS/
- [S5] *systemd-analyze(1)*, systemd (projet), version 263, 2026-12-27 — https://www.freedesktop.org/software/systemd/man/latest/systemd-analyze.html
- [S6] *systemd.exec(5), man7.org*, man7.org (pages de manuel Linux), version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man5/systemd.exec.5.html
- [S7] *Create or Modify System Process: Systemd Service (T1543.002)*, MITRE ATT&CK, version 1.6, 2026-05-12 — https://attack.mitre.org/techniques/T1543/002/
- [S8] *Scheduled Task/Job: Systemd Timers (T1053.006)*, MITRE ATT&CK, version 1.3, 2025-10-24 — https://attack.mitre.org/techniques/T1053/006/
- [S9] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2022-10-03 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
