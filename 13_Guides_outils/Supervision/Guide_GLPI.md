---
id: SAV-13-047
titre: "GLPI - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Supervision
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "GLPI installation - Prerequisites"
    organisme: Projet GLPI
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://glpi-install.readthedocs.io/en/latest/prerequisites.html
  - titre: "GLPI installation - Install GLPI"
    organisme: Projet GLPI
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://glpi-install.readthedocs.io/en/latest/install/index.html
  - titre: "GLPI installation - Command line tools"
    organisme: Projet GLPI
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://glpi-install.readthedocs.io/en/latest/command-line.html
  - titre: "GLPI installation - Timezones"
    organisme: Projet GLPI
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://glpi-install.readthedocs.io/en/latest/timezones.html
  - titre: "GLPI - Security advisories"
    organisme: Projet GLPI
    version: "relevé du 27/12/2026"
    date: 2026-12-27
    url: https://api.github.com/repos/glpi-project/glpi/security-advisories
  - titre: "GLPI - Latest release"
    organisme: Projet GLPI
    version: "12.0.3"
    date: 2026-12-27
    url: https://api.github.com/repos/glpi-project/glpi/releases/latest
  - titre: "GLPI developer documentation - High-Level API"
    organisme: Projet GLPI
    version: "branche master"
    date: 2026-12-27
    url: https://glpi-developer-documentation.readthedocs.io/en/master/devapi/hlapi/index.html
  - titre: "GLPI Agent documentation"
    organisme: Projet GLPI
    version: "1.21"
    date: 2026-12-27
    url: https://glpi-agent.readthedocs.io/en/latest/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# GLPI : guide et aide-mémoire

## L'essentiel en 3 lignes
- GLPI tient **l'inventaire** du parc et les **demandes d'assistance** (tickets), et relie les deux.
- Quatre comptes sont livrés avec un mot de passe connu : `glpi`, `tech`, `normal`, `post-only`. **Les désactiver** dès l'installation.
- Le serveur web doit servir le dossier **`public/`**, et lui seul [S1].

## Fonctionnement
### Ce que GLPI relie
```text
agent GLPI ──inventaire──> ordinateur PC-012 ──> utilisateur, lieu, contrat, licences
                                │
                                └──> ticket « écran noir » ──> problème ──> changement
```
| Domaine | Contenu |
|---|---|
| **Parc** | Ordinateurs, écrans, réseau, téléphones, logiciels, licences |
| **Assistance** | Tickets (incident ou demande), problèmes, changements, planning |
| **Gestion** | Contrats, fournisseurs, budgets, documents |
| **Outils** | Base de connaissances, projets, réservations |
| **Administration** | Comptes, groupes, **entités**, règles, **profils** |

### Entités et profils
| Notion | Répond à | Exemple |
|---|---|---|
| **Entité** | *Où ?* Une partie de l'organisation, en arbre | Siège > Usine de Lyon |
| **Profil** | *Quoi ?* Un ensemble de droits | Technician |
| **Habilitation** | Un compte + un profil + une entité (récursif ou non) | « Technician sur Usine de Lyon » |

Profils livrés : Self-Service, Observer, Admin, Super-Admin, Hotliner, Technician, Supervisor, Read-Only. Une personne peut avoir plusieurs habilitations et passer de l'une à l'autre.

### La vie d'un ticket
```text
nouveau ──> en cours (attribué) ──> en attente ──> résolu ──> clos
```
**Priorité** = **urgence** (dite par le demandeur) × **impact** (jugé par l'équipe). Des délais (SLA) peuvent déclencher une relance ou un changement de groupe.

### Version
La **12.0.3** (02/12/2026) est la dernière relevée [S6] et celle des essais. GLPI publie souvent des correctifs de sécurité : les avis de novembre et décembre 2026 portent sur des scripts injectés (XSS), des prises de compte et des élévations de droits [S5]. **Mettre à jour en jours, pas en mois.**

## Aide-mémoire
### Où placer les fichiers [S2]
| Contenu | Emplacement conseillé | Servi par le web |
|---|---|---|
| Code | `/usr/share/glpi` ou `/var/www/glpi` | **`public/` seulement** |
| Configuration (`GLPI_CONFIG_DIR`) | `/etc/glpi` | Jamais |
| Documents, sessions (`GLPI_VAR_DIR`) | `/var/lib/glpi/files` | Jamais |
| Journaux (`GLPI_LOG_DIR`) | `/var/log/glpi` | Jamais |

```apache
<VirtualHost *:443>
    ServerName glpi.example.org
    DocumentRoot /var/www/glpi/public
    <Directory /var/www/glpi/public>
        Require all granted
        RewriteEngine On
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteRule ^(.*)$ index.php [QSA,L]
    </Directory>
</VirtualHost>
```

### Sessions PHP [S1]
| Réglage | Valeur |
|---|---|
| `session.cookie_secure` | `on` si tout est en HTTPS |
| `session.cookie_httponly` | `on` |
| `session.cookie_samesite` | `Lax` au moins |

### La console [S3]
À lancer avec le compte du serveur web, depuis le dossier de GLPI : `php bin/console …`

| Commande | Effet |
|---|---|
| `system:check_requirements` | Prérequis |
| `system:status` | État de la base, des tâches, des annuaires |
| `database:install`, `database:update` | Installer, mettre à niveau |
| `database:check_schema_integrity` | Comparer la base au modèle attendu |
| `maintenance:enable`, `maintenance:disable` | Fermer, rouvrir l'accès |
| `user:create`, `user:grant`, `user:disable` | Comptes et habilitations |
| `user:reset_password` | Mot de passe perdu |
| `ldap:synchronize_users` | Synchroniser l'annuaire |
| `config:set <clé> <valeur>` | Changer un réglage |
| `security:session:list`, `security:session:revoke` | Sessions ouvertes, les couper |
| `security:disable_2fa` | Second facteur perdu |
| `security:change_key` | Changer la clé qui chiffre les secrets de la base |
| `plugin:list`, `plugin:suspend_execution` | Extensions, les suspendre |
| `task:unlock` | Débloquer une tâche automatique |

`php bin/console list` donne la liste exacte de sa version ; certaines commandes ci-dessus n'existent que dans les versions récentes.

### L'agent d'inventaire [S8]
| Élément | Détail |
|---|---|
| Rôle | Envoie matériel et logiciels à GLPI ; découvre aussi le réseau |
| Remplace | FusionInventory Agent, dont il est issu |
| Condition | GLPI 10 ou plus récent, inventaire activé dans l'administration |

### Les deux API
| API | État |
|---|---|
| **De haut niveau** (`/api.php`), REST et GraphQL, OAuth 2 | Depuis GLPI 11 [S7] ; à préférer |
| **Ancienne** (`/apirest.php`) | Conservée ; une élévation de droits y a été corrigée en décembre 2026 [S5] |

Les deux sont **désactivées** d'origine. N'activer que celle dont on se sert.

## Cas d'usage commentés
### Les premiers jours
1. Créer un compte nominatif Super-Admin, **se connecter avec**, puis désactiver les quatre comptes livrés.
2. Régler l'adresse du site (`url_base`) et HTTPS.
3. Lancer les tâches automatiques par le **planificateur du système**, et non par les visites.
4. Relier l'annuaire ([[LDAP_fonctionnement]]) en **LDAPS**.
5. Créer les entités, puis les règles d'habilitation.
6. Déployer l'agent sur dix machines, vérifier les doublons, puis généraliser.

### Mettre à niveau
```bash
php bin/console maintenance:enable
mariadb-dump --single-transaction glpi > /sauvegarde/glpi.sql      # la base
tar czf /sauvegarde/glpi-fichiers.tgz /etc/glpi /var/lib/glpi      # la clé ET les documents
# remplacer le code par la nouvelle version, dans un dossier NEUF
php bin/console database:update
php bin/console maintenance:disable
```
Essayer d'abord sur une copie. Un dossier neuf évite de garder d'anciens fichiers vulnérables. Sans le fichier `glpicrypt.key`, les mots de passe enregistrés dans la base (annuaire, messagerie) sont **perdus**.

### L'inventaire au service de la sécurité
| Question | Où regarder |
|---|---|
| Quelles machines ont encore cette version vulnérable ? | Logiciels > version > installations |
| Quels systèmes ne sont plus suivis ? | Recherche sur le système : [[Fin_de_support_et_obsolescence]] |
| Quelles machines ne donnent plus de nouvelles ? | Date du dernier inventaire |
| À qui est ce poste ? | Utilisateur, lieu, groupe |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Page vide ou erreur 404 partout sauf l'accueil | Réécriture d'adresses absente | Règles ci-dessus |
| Avertissement sur le dossier racine du web | Le serveur sert tout GLPI | `DocumentRoot …/public` |
| Redirection vers `localhost` | `url_base` faux | `config:set url_base https://glpi.example.org` |
| Le nouvel administrateur arrive sur l'écran des demandeurs | `user:create` donne **aussi** le profil par défaut Self-Service (vu lors de l'essai) | Changer de profil en haut à droite ; retirer l'habilitation inutile |
| Courriels et relances en retard | Tâches lancées seulement par les visites | Planificateur du système |
| Doublons d'ordinateurs | Numéro de série générique | Règles d'import |
| Erreurs après une mise à niveau | Extension non compatible | `plugin:suspend_execution`, mettre à jour l'extension |
| Dates fausses | Fuseaux non chargés dans la base | Voir [S4] |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Comptes livrés actifs** | Super-Admin en deux secondes | Les désactiver, vérifier chaque mois |
| Tout le dossier servi par le web | Configuration, documents et sessions lisibles | `public/` seul, dossiers déplacés |
| Version en retard | Failles publiques, outils d'attaque prêts | Suivre les avis [S5] |
| Exposition à Internet | Balayage permanent | VPN ou proxy authentifié |
| **Ticket piégé** | Script exécuté chez le technicien qui le lit | Mises à jour, cookies protégés |
| Secrets dans les tickets | Mots de passe lisibles par toute l'équipe, pour toujours | Consigne claire ; coffre : [[Guide_KeePassXC]] |
| Compte d'annuaire trop puissant | Annuaire compromis avec GLPI | Compte en lecture seule |
| Extension abandonnée | Faille jamais corrigée | Peu d'extensions, vérifier leur suivi |
| Inventaire volé | Carte complète du parc et des versions | Même protection qu'un serveur sensible |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Racine du site sur `public/` uniquement | Essentiel | Recommandation | [S1] |
| Configuration, documents et journaux hors du dossier web | Essentiel | Recommandation | [S2] |
| Cookies de session protégés | Essentiel | Recommandation | [S1] |
| Quatre comptes livrés désactivés | Essentiel | Avis | — |
| Correctifs de sécurité appliqués rapidement | Essentiel | Avis | [S5] |
| Fichiers de configuration illisibles pour les autres comptes (`640`) | Essentiel | Avis | — |
| Sauvegarde de la base, des documents **et** de la clé | Essentiel | Avis | [S3] |
| Second facteur pour les techniciens et administrateurs | Renforcé | Avis | — |
| API désactivée, ou limitée par client et par adresse | Renforcé | Avis | [S7] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** l'agent d'inventaire et la liaison avec un annuaire n'ont pas été essayés ici.

## Exercice pratique en lab isolé
> Lab isolé uniquement : trois conteneurs sur un réseau interne. Comptes et mots de passe inventés.

**`demarrer.sh`**
```bash
# demarrer.sh : GLPI et sa base, sur un réseau interne (premier démarrage : une à deux minutes)
R=werbsavoir-glpi; docker network create --internal $R >/dev/null
docker run -d --name werbsavoir-glpi-bd --network $R --network-alias bd -e MARIADB_RANDOM_ROOT_PASSWORD=1 \
  -e MARIADB_DATABASE=glpi -e MARIADB_USER=glpi -e MARIADB_PASSWORD=essai-labo mariadb:11.8 >/dev/null
docker run -d --name werbsavoir-glpi --network $R --network-alias glpi -e GLPI_DB_HOST=bd -e GLPI_DB_PORT=3306 \
  -e GLPI_DB_NAME=glpi -e GLPI_DB_USER=glpi -e GLPI_DB_PASSWORD=essai-labo glpi/glpi:12.0.3 >/dev/null
docker run -d --name werbsavoir-poste --network $R -v "$PWD:/labo:ro" python:3-slim sleep infinity >/dev/null
```
**`poste.py`** : un poste client, sans navigateur.
```python
# poste.py : un poste client. python3 poste.py comptes | client | tickets ID SECRET
import http.cookiejar, json, re, sys, urllib.parse as p, urllib.request as u
B = "http://glpi"
def ouvrir(nom, mdp):
    o = u.build_opener(u.HTTPCookieProcessor(http.cookiejar.CookieJar())); o.open(B + "/").read()
    o.addheaders = [("Origin", B)]
    return o, poster(o, "/front/login.php", login_name=nom, login_password=mdp, auth="local", noAUTO=1)
def poster(o, chemin, **champs): return o.open(B + chemin, p.urlencode(champs, doseq=True).encode())
def api(chemin, jeton, corps=None, profil=1):
    r = u.Request(B + "/api.php/v2" + chemin, headers={"Authorization": "Bearer " + jeton, "GLPI-Profile": str(profil)})
    if corps: r.data = json.dumps(corps).encode(); r.add_header("Content-Type", "application/json")
    try: x = u.urlopen(r); return x.status, json.loads(x.read())
    except u.HTTPError as e: return e.code, json.loads(e.read()).get("title")
def comptes():
    for nom, mdp in (("glpi", "glpi"), ("tech", "tech"), ("normal", "normal"), ("post-only", "postonly"), ("amelie", "Amelie-Labo-1")):
        try: print(f"{nom:10}", "entre, arrive sur", ouvrir(nom, mdp)[1].url.replace(B, ""))
        except u.HTTPError as e: print(f"{nom:10}", "refusé", e.code)
def client():
    o, _ = ouvrir("amelie", "Amelie-Labo-1"); poster(o, "/Session/ChangeProfile", id=4)      # quitter le profil d'accueil
    print("page demandée : clients OAuth ; page obtenue :", o.open(B + "/front/oauthclient.form.php").url.replace(B, ""), file=sys.stderr)
    poster(o, "/ReAuth/Verify", user_input="Amelie-Labo-1")
    poster(o, "/front/oauthclient.form.php", add=1, name="scripts", **{"grants[]": ["password"], "scopes[]": ["api"]})
    h = o.open(B + "/ajax/common.tabs.php?_glpi_tab=OAuthClient%24main&_target=/front/oauthclient.form.php&_itemtype=OAuthClient&id=1").read().decode()
    print(*re.findall(r'value="([0-9a-f]{64})"', h)[:2])                             # identifiant, secret
def tickets(ident, secret):
    def jeton(nom, mdp):
        d = dict(grant_type="password", client_id=ident, client_secret=secret, username=nom, password=mdp, scope="api")
        return json.loads(u.urlopen(B + "/api.php/token", p.urlencode(d).encode()).read())["access_token"]
    j, a = jeton("jean", "Jean-Labo-1"), jeton("amelie", "Amelie-Labo-1")
    print("jean crée   :", api("/Assistance/Ticket", j, {"name": "Imprimante en panne", "content": "Bureau 12, voyant rouge."}))
    print("amelie crée :", api("/Assistance/Ticket", a, {"name": "Changer le commutateur", "content": "Salle technique."}, 4))
    for nom, k, n in (("jean", j, 1), ("amelie", a, 4)): c, r = api("/Assistance/Ticket", k, profil=n); print(f"{nom} voit :", c, [t["name"] for t in r] if c < 300 else r)
    c, r = api("/Assistance/Ticket", j, profil=4); print("jean demande le profil 4 :", c, [t["name"] for t in r] if c < 300 else r)
    c, r = api("/Administration/User", j); print("jean liste les comptes :", c, [t.get("username") for t in r] if c < 300 else r)
{"comptes": comptes, "client": client, "tickets": tickets}[sys.argv[1]](*sys.argv[2:])
```
**`essai.sh`**
```bash
# essai.sh
g() { docker exec werbsavoir-glpi php bin/console --no-ansi "$@"; }; poste() { docker exec werbsavoir-poste python3 /labo/poste.py "$@"; }
echo "== 1. juste après l'installation"; g system:status | grep -A1 '"glpi"'; poste comptes
echo "== 2. un compte nominatif, les comptes livrés désactivés"
g user:create amelie --password=Amelie-Labo-1; g user:grant amelie --profile=4 --recursive
g user:create jean --password=Jean-Labo-1; g user:grant jean --profile=1
for c in glpi tech normal post-only; do g user:disable $c; done; poste comptes
echo "== 3. l'API"; docker exec werbsavoir-glpi curl -s http://localhost/api.php/v2/Assistance/Ticket; echo
g config:set url_base http://glpi; g config:set enable_hlapi 1; set -- $(poste client); echo "client ${1:0:8}…, secret de ${#2} caractères"; poste tickets $1 $2
echo "== 4. ce qui ne doit pas sortir"
for c in config/config_db.php files/_log/php-errors.log vendor/autoload.php install/install.php; do printf "%-28s" $c; docker exec werbsavoir-glpi curl -s -o /dev/null -w "%{http_code}\n" http://localhost/$c; done
docker exec werbsavoir-glpi sh -c 'cd /var/glpi/config; stat -c "%a %U %n" *'
echo "== 5. maintenance"; g maintenance:enable --no-interaction; docker exec werbsavoir-glpi curl -s http://localhost/ | grep -o "MAINTENANCE MODE" | head -1; g maintenance:disable --no-interaction
```
```bash
bash demarrer.sh
docker logs -f werbsavoir-glpi      # attendre « apache2 entered RUNNING state », puis Ctrl+C
bash essai.sh
```
**Résultat obtenu lors de l'essai** (GLPI 12.0.3, MariaDB 11.8)
```text
== 1. juste après l'installation
    "glpi": {
        "status": "OK",
glpi       entre, arrive sur /front/central.php
tech       entre, arrive sur /front/central.php
normal     entre, arrive sur /front/central.php
post-only  entre, arrive sur /Helpdesk
amelie     refusé 400
== 2. un compte nominatif, les comptes livrés désactivés
User created
Profile granted
User created
Profile granted
User disabled
User disabled
User disabled
User disabled
glpi       refusé 400
tech       refusé 400
normal     refusé 400
post-only  refusé 400
amelie     entre, arrive sur /Helpdesk
== 3. l'API
{"status":"ERROR_RIGHT_MISSING","title":"You don't have permission to perform this action.","detail":"The High-Level API is disabled"}
Configuration "url_base" updated.
Configuration "enable_hlapi" updated.
page demandée : clients OAuth ; page obtenue : /ReAuth/Prompt
client 88dcada0…, secret de 64 caractères
jean crée   : (201, {'id': 1, 'href': '/Assistance/Ticket/1'})
amelie crée : (201, {'id': 2, 'href': '/Assistance/Ticket/2'})
jean voit : 200 ['Imprimante en panne']
amelie voit : 200 ['Imprimante en panne', 'Changer le commutateur']
jean demande le profil 4 : 200 ['Imprimante en panne']
jean liste les comptes : 403 You don't have permission to perform this action.
== 4. ce qui ne doit pas sortir
config/config_db.php        404
files/_log/php-errors.log   404
vendor/autoload.php         404
install/install.php         302
644 www-data config_db.php
644 www-data glpicrypt.key
660 www-data oauth.pem
660 www-data oauth.pub
== 5. maintenance
Maintenance mode activated. Backdoor using: http://glpi/index.php?skipMaintenance=1
MAINTENANCE MODE
Maintenance mode disabled.
```
Nettoyage : `docker rm -fv werbsavoir-{glpi,glpi-bd,poste}; docker network rm werbsavoir-glpi`

**Questions**
1. Que peut faire un inconnu à l'étape 1 ?
2. Amélie est Super-Admin. Pourquoi arrive-t-elle sur `/Helpdesk` ?
3. Elle demande la page des clients OAuth et en obtient une autre. À quoi sert ce détour ?
4. Jean demande le profil 4. Est-ce que cela marche ?
5. Quels droits de fichiers corriger à l'étape 4 ?
6. Le message de maintenance donne une adresse de contournement. Quelle conclusion en tirer ?

*Réponses :* 1. Entrer comme Super-Admin avec `glpi`/`glpi`. 2. `user:create` lui a donné d'abord le profil par défaut, Self-Service ; elle doit changer de profil. 3. GLPI redemande le mot de passe avant une page sensible : une session volée ne suffit pas. 4. Non : l'API répond, mais Jean ne voit toujours que **son** ticket, et la liste des comptes lui est refusée (403). 5. `config_db.php` (mot de passe de la base) et `glpicrypt.key` sont lisibles par tous les comptes du système (`644`) : passer à `640`. 6. La maintenance évite les erreurs des utilisateurs ; ce **n'est pas** une protection.

## Fiches liées
- [[Fin_de_support_et_obsolescence]]
- [[Gestion_des_correctifs]]
- [[Guide_Zabbix]]
- [[Guide_Centreon]]
- [[Guide_Docker]]
- [[LDAP_fonctionnement]]

## Sources
- [S1] *GLPI installation - Prerequisites*, Projet GLPI, version documentation en ligne, 2026-12-27 — https://glpi-install.readthedocs.io/en/latest/prerequisites.html
- [S2] *GLPI installation - Install GLPI*, Projet GLPI, version documentation en ligne, 2026-12-27 — https://glpi-install.readthedocs.io/en/latest/install/index.html
- [S3] *GLPI installation - Command line tools*, Projet GLPI, version documentation en ligne, 2026-12-27 — https://glpi-install.readthedocs.io/en/latest/command-line.html
- [S4] *GLPI installation - Timezones*, Projet GLPI, version documentation en ligne, 2026-12-27 — https://glpi-install.readthedocs.io/en/latest/timezones.html
- [S5] *GLPI - Security advisories*, Projet GLPI, version relevé du 27/12/2026, 2026-12-27 — https://api.github.com/repos/glpi-project/glpi/security-advisories
- [S6] *GLPI - Latest release*, Projet GLPI, version 12.0.3, 2026-12-27 — https://api.github.com/repos/glpi-project/glpi/releases/latest
- [S7] *GLPI developer documentation - High-Level API*, Projet GLPI, version branche master, 2026-12-27 — https://glpi-developer-documentation.readthedocs.io/en/master/devapi/hlapi/index.html
- [S8] *GLPI Agent documentation*, Projet GLPI, version 1.21, 2026-12-27 — https://glpi-agent.readthedocs.io/en/latest/
