---
id: SAV-13-052
titre: "BloodHound - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Vulnerabilites_et_audit
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "BloodHound - Introduction"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/get-started/introduction
  - titre: "BloodHound Community Edition Quickstart"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/get-started/quickstart/community-edition-quickstart
  - titre: "SharpHound Community Edition"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/collect-data/ce-collection/sharphound
  - titre: "SharpHound Community Edition Flags"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/collect-data/ce-collection/sharphound-flags
  - titre: "SharpHound Data Collection and Permissions"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/collect-data/sharphound-data-permissions
  - titre: "BloodHound - Edges"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/resources/edges/overview
  - titre: "BloodHound - Search with Cypher"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/analyze-data/explore/cypher-search
  - titre: "Tier Zero - Members and Modification"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/get-started/security-boundaries/tier-zero-members
  - titre: "BloodHound JSON Formats"
    organisme: SpecterOps
    version: "9.11"
    date: 2026-12-27
    url: https://bloodhound.specterops.io/integrations/bloodhound-api/json-formats
  - titre: "BloodHound - Latest release"
    organisme: SpecterOps
    version: "9.11.2"
    date: 2026-12-27
    url: https://api.github.com/repos/SpecterOps/BloodHound/releases/latest
---
<!-- WerbSavoir – Développé par @WerbHat -->
# BloodHound : guide et aide-mémoire

> **Cadre légal.** Collecter les données d'un annuaire est une action sur un système d'information. Elle demande une **autorisation écrite** du responsable, un périmètre et des dates. Sans elle : Code pénal, art. 323-1 et suivants. Ici, l'usage est **défensif** et l'exercice porte sur un domaine inventé.

## L'essentiel en 3 lignes
- BloodHound dessine les **relations** d'un Active Directory et montre les chemins qui mènent d'un compte ordinaire aux administrateurs du domaine.
- La bonne question pour un défenseur : *quelle flèche couper pour supprimer le plus de chemins ?*
- Les données collectées sont **le plan d'attaque du domaine** : les protéger comme un mot de passe d'administrateur.

## Fonctionnement
### Pourquoi un graphe ?
Un annuaire contient des milliers de droits, chacun raisonnable. Leur **enchaînement** ne l'est pas toujours :
```text
MARC ─membre─> EXPLOITATION ─peut modifier─> SUPPORT ─administre─> PC-SUPPORT ─session de─> ADM-PAUL ─membre─> ADMINS DU DOMAINE
```
Aucune liste de droits ne montre cette suite ; un graphe la trouve en une requête.

### Les éléments
| Élément | Rôle |
|---|---|
| **SharpHound** | Collecteur pour Active Directory ; lit l'annuaire et interroge les machines |
| **AzureHound** | Collecteur pour Entra ID et Azure |
| **BloodHound CE** | Application web, gratuite et libre : importer, chercher |
| **PostgreSQL**, et Neo4j dans l'installation proposée | Données |
| **BloodHound Enterprise** | Offre payante, collecte et suivi permanents [S1] |

### Nœuds et relations
| Relation | Sens | Abus possible |
|---|---|---|
| `MemberOf` | Est membre de | Hérite des droits |
| `AdminTo` | Administrateur local de la machine | En prendre le contrôle |
| `HasSession` | La machine a une session de ce compte | Ses secrets s'y trouvent en mémoire |
| `GenericAll` | Contrôle total de l'objet | Changer le mot de passe, ajouter un membre |
| `WriteDacl`, `WriteOwner` | Peut changer les droits, le propriétaire | S'accorder le contrôle total |
| `ForceChangePassword` | Peut imposer un mot de passe | Prendre le compte |
| `AddMember` | Peut ajouter un membre au groupe | S'y ajouter |
| `DCSync` | Peut copier les secrets du domaine | Tous les comptes |
| `AllowedToDelegate` | Peut agir au nom d'autrui | Voir [[Kerberos_et_NTLM]] |
| `CanRDP`, `CanPSRemote` | Accès à distance | Rebond |

**Sens de lecture** : la flèche part de celui qui **peut** vers ce qu'il atteint. Exception utile : `HasSession` part de la machine vers le compte.

### *Tier Zero*
Tout ce qui permet de contrôler le domaine entier : administrateurs du domaine, contrôleurs, autorité de certification, serveur de synchronisation, et **tout ce qui les contrôle** (sauvegarde, hyperviseur, déploiement). BloodHound en marque une partie d'office [S8] ; **compléter la liste** est la première tâche utile.

### Version
La **9.11.2** (16/12/2026) est la dernière relevée [S10] et celle de l'essai.

## Aide-mémoire
### Installer [S2]
```bash
./bloodhound-cli install          # télécharge, démarre, affiche le mot de passe de « admin »
./bloodhound-cli resetpwd         # mot de passe perdu
```
Adresse : `http://localhost:8080`, **sur la machine locale seulement** d'origine. Besoin minimal : 4 cœurs, 10 Go de disque ; 8 Go de mémoire conseillés.

### Collecter (avec autorisation) [S4]
| Option de SharpHound | Effet |
|---|---|
| *(aucune)* | Collecte par défaut |
| `--CollectionMethods Session --Loop` | Sessions, plusieurs fois pendant 2 heures |
| `--CollectionMethods DCOnly` | Seulement l'annuaire, sans toucher aux postes |
| `--Domain`, `--DistinguishedName` | Limiter au domaine, à une unité |
| `--ExcludeDCs` | Ne pas interroger les contrôleurs pour les sessions |
| `--OutputDirectory` | Dossier de sortie |

La collecte complète des groupes locaux et des sessions demande des droits sur les postes ; un compte **administrateur du domaine n'est pas nécessaire** [S5]. Prévenir l'équipe de surveillance : la collecte ressemble à une attaque, et l'antivirus bloque souvent SharpHound.

### Cypher : la langue des requêtes [S7]
```text
MATCH p = (depart:Type)-[:RELATION]->(arrivee:Type) WHERE condition RETURN p
```
| Écriture | Sens |
|---|---|
| `(u:User)` | Un nœud, nommé `u` |
| `-[:MemberOf]->` | Une relation |
| `-[:MemberOf*1..]->` | Une ou plusieurs à la suite |
| `[:A\|B]` | L'une ou l'autre |
| `shortestPath(…)` | Le plus court chemin |

### Requêtes utiles à un défenseur
| Question | Requête |
|---|---|
| Qui est administrateur du domaine, même indirectement ? | `MATCH p=(:User)-[:MemberOf*1..]->(g:Group) WHERE g.objectid ENDS WITH '-512' RETURN p` |
| Où des administrateurs ouvrent-ils des sessions ? | `MATCH p=(c:Computer)-[:HasSession]->(:User)-[:MemberOf*1..]->(g:Group) WHERE g.objectid ENDS WITH '-512' RETURN p` |
| Quels comptes ont un SPN ? | `MATCH (u:User) WHERE u.hasspn = true RETURN u` |
| Qui n'exige pas la préauthentification Kerberos ? | `MATCH (u:User) WHERE u.dontreqpreauth = true RETURN u` |
| Que peut faire « Utilisateurs du domaine » ? | `MATCH p=(g:Group)-[r]->(n) WHERE g.objectid ENDS WITH '-513' RETURN p` |
| Quels groupes administrent des machines ? | `MATCH p=(:Group)-[:AdminTo]->(:Computer) RETURN p LIMIT 100` |

Chercher par **identifiant** (`-512`, `-513`) et non par nom : « Domain Admins » s'appelle « Admins du domaine » en français.

## Cas d'usage commentés
### La méthode du défenseur
1. Compléter la liste *Tier Zero*.
2. Chercher les chemins depuis **« Utilisateurs du domaine »** : ils sont ouverts à tous.
3. Repérer les **points de passage** communs à beaucoup de chemins.
4. Couper une flèche, en commençant par la moins gênante.
5. Refaire une collecte et vérifier que le chemin a disparu.

### Quelle flèche couper ?
| Flèche | Correction | Difficulté |
|---|---|---|
| Session d'un administrateur sur un poste | Interdire l'ouverture de session par stratégie, poste d'administration dédié | Moyenne ; **très efficace** |
| Droit oublié sur un groupe | Retirer la délégation | Faible |
| « Tout le monde » administrateur local | Retirer, puis [[Comptes_locaux_et_LAPS]] | Moyenne |
| Groupe imbriqué dans un groupe sensible | Sortir le groupe | Faible |
| Compte de service trop puissant | Droits réduits, compte géré (gMSA) | Élevée |

### Avec PingCastle
[[Guide_PingCastle]] donne une **note** et une liste de points à corriger ; BloodHound montre **comment** ils s'enchaînent. Commencer par PingCastle, puis vérifier les chemins.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Aucun chemin, « tout va bien » | Sessions ou groupes locaux non collectés | Vérifier ce que contient la collecte |
| Résultat vide juste après l'envoi | La lecture se fait en arrière-plan | Attendre l'état « terminé » |
| Import annulé | Effacement de la base demandé juste avant | Attendre la fin de l'effacement (vu lors de l'essai) |
| Conteneur arrêté avec le code 137 | Mémoire insuffisante | 8 Go [S2] |
| Fichiers refusés | Collecteur d'une ancienne génération | Prendre celui proposé par l'interface |
| Requête par nom sans résultat | Nom dans une autre langue, ou en minuscules | `objectid`, noms en MAJUSCULES |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Vol des données collectées** | Plan d'attaque complet | Machine dédiée, disque chiffré, effacement en fin de mission |
| Interface exposée | Idem | Écoute locale seulement, mot de passe changé |
| Collecte par un attaquant | Il voit les mêmes chemins | **Détecter** : voir ci-dessous |
| Collecteur téléchargé n'importe où | Programme piégé | Source officielle, empreinte vérifiée |
| Exclusion d'antivirus laissée en place | Porte ouverte | Limitée dans le temps et à un poste |
| Photo ancienne | Décisions sur un état dépassé | Date de collecte affichée, collecte régulière |

### Repérer une collecte
| Signe | Où |
|---|---|
| Une machine interroge **toutes** les autres en SMB (445) en peu de temps | Pare-feu, NDR, [[Guide_Zeek]] |
| Énormément de requêtes LDAP d'un poste ordinaire | Journaux des contrôleurs, [[Guide_Microsoft_Sentinel]] |
| Lecture d'un **compte leurre** que personne n'utilise | Audit d'accès à l'objet (événement 4662) |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Autorisation écrite avant toute collecte | Essentiel | Norme | Code pénal, art. 323-1 |
| Comptes d'administration du domaine jamais utilisés sur un poste ordinaire | Essentiel | Avis | [S6] |
| Interface en écoute locale, mot de passe initial changé | Essentiel | Recommandation | [S2] |
| Collecte avec un compte sans droits d'administrateur du domaine | Essentiel | Recommandation | [S5] |
| Données chiffrées, puis effacées | Essentiel | Avis | — |
| Liste *Tier Zero* complétée et relue | Renforcé | Recommandation | [S8] |
| Chemins vers *Tier Zero* recherchés chaque trimestre | Renforcé | Avis | — |
| Détection des collectes non prévues | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** SharpHound et AzureHound n'ont pas été exécutés ; les données de l'exercice sont écrites à la main au même format [S9].

## Exercice pratique en lab isolé
> Lab isolé uniquement : deux conteneurs sur un réseau interne. Le domaine, les comptes et les machines sont **inventés**. Aucun annuaire réel n'est interrogé.

**`donnees.py`** : cinq comptes, quatre groupes, deux machines, et une délégation oubliée.
```python
# donnees.py : un domaine INVENTÉ, au format de SharpHound (version 6)
import json, sys
D = "S-1-5-21-1111111111-2222222222-3333333333"; DN = "DC=LABO,DC=EXAMPLE"; DOM = "LABO.EXAMPLE"
def base(rid, nom, dn, **p):
    return {"ObjectIdentifier": f"{D}-{rid}" if rid else D, "IsDeleted": False, "IsACLProtected": False, "ContainedBy": None, "Aces": [],
            "Properties": {"name": nom, "domain": DOM, "domainsid": D, "distinguishedname": dn, "enabled": True, **p}}
def compte(rid, nom, **p):
    return base(rid, f"{nom}@{DOM}", f"CN={nom},CN=USERS,{DN}", samaccountname=nom, **p) | {"PrimaryGroupSID": f"{D}-513", "AllowedToDelegate": [], "SPNTargets": [], "HasSIDHistory": []}
def groupe(rid, nom, membres=(), **p):
    return base(rid, f"{nom}@{DOM}", f"CN={nom},CN=USERS,{DN}", samaccountname=nom, **p) | {"Members": [{"ObjectIdentifier": f"{D}-{m}", "ObjectType": t} for m, t in membres]}
def poste(rid, nom, admins=(), sessions=()):
    vide = {"Collected": True, "FailureReason": None}
    return base(rid, f"{nom}.{DOM}", f"CN={nom},CN=COMPUTERS,{DN}", samaccountname=nom + "$") | {
        "PrimaryGroupSID": f"{D}-515", "AllowedToDelegate": [], "AllowedToAct": [], "HasSIDHistory": [], "Status": None,
        "Sessions": vide | {"Results": [{"UserSID": f"{D}-{s}", "ComputerSID": f"{D}-{rid}"} for s in sessions]}, "PrivilegedSessions": vide | {"Results": []}, "RegistrySessions": vide | {"Results": []},
        "LocalGroups": [vide | {"ObjectIdentifier": f"{D}-{rid}-544", "Name": f"ADMINISTRATORS@{nom}.{DOM}", "Results": [{"ObjectIdentifier": f"{D}-{a}", "ObjectType": t} for a, t in admins], "LocalNames": []}], "UserRights": []}
comptes = [compte(500, "ADMINISTRATEUR"), compte(1101, "JULIE"), compte(1102, "MARC"), compte(1103, "ADM-PAUL"),
           compte(1104, "SVC-SAUVEGARDE", hasspn=True, serviceprincipalnames=["backup/srv-sauv.labo.example"])]
groupes = [groupe(512, "ADMINS DU DOMAINE", [(500, "User"), (1103, "User")], admincount=True), groupe(513, "UTILISATEURS DU DOMAINE", [(1101, "User"), (1102, "User")]),
           groupe(1201, "SUPPORT", [(1101, "User")]), groupe(1202, "EXPLOITATION", [(1102, "User")])]
# EXPLOITATION peut modifier le groupe SUPPORT (délégation oubliée)
groupes[2]["Aces"] = [{"PrincipalSID": f"{D}-1202", "PrincipalType": "Group", "RightName": "GenericAll", "IsInherited": False}]
postes = [poste(1301, "PC-SUPPORT", admins=[(1201, "Group")], sessions=[] if "corrige" in sys.argv else [1103]), poste(1302, "SRV-SAUV", admins=[(1104, "User")])]
domaine = [base("", DOM, DN, functionallevel="2016", collected=True) | {"Trusts": [], "Links": [], "ChildObjects": [], "GPOChanges": {k: [] for k in ("LocalAdmins", "RemoteDesktopUsers", "DcomUsers", "PSRemoteUsers", "AffectedComputers")}}]
def fichiers():
    for t, l in (("domains", domaine), ("users", comptes), ("groups", groupes), ("computers", postes)):
        yield t, {"data": l, "meta": {"methods": 0, "type": t, "count": len(l), "version": 6}}
```
**`essai.py`** : envoyer les données, puis poser cinq questions.
```python
# essai.py : python3 essai.py MOT_DE_PASSE_INITIAL [corrige]
import json, sys, time, urllib.parse as p, urllib.request as u
from donnees import D, fichiers
B = "http://bloodhound:8080"; J = None
def api(chemin, corps=None, methode=None):
    r = u.Request(B + chemin, json.dumps(corps).encode() if corps is not None else None, {"Content-Type": "application/json"}, method=methode)
    if J: r.add_header("Authorization", "Bearer " + J)
    try: x = u.urlopen(r); return x.status, json.loads(x.read() or b"null")
    except u.HTTPError as e: return e.code, e.read().decode()[:300]
NOUVEAU = "Labo-BloodHound-2026!"
for mdp in (NOUVEAU, sys.argv[1]):
    c, r = api("/api/v2/login", {"login_method": "secret", "username": "admin", "secret": mdp})
    if c == 200: break
J = r["data"]["session_token"]; moi = r["data"]["user_id"]
if mdp != NOUVEAU: print("mot de passe initial expiré :", r["data"]["auth_expired"], "| changement :", api(f"/api/v2/bloodhound-users/{moi}/secret", {"current_secret": mdp, "secret": NOUVEAU, "needs_password_reset": False}, "PUT")[0])
if "corrige" in sys.argv:
    print("effacement :", api("/api/v2/clear-database", {"deleteCollectedGraphData": True})[0])
    while api("/api/v2/graphs/cypher", {"query": "MATCH (u:User) RETURN u"})[0] == 200: time.sleep(2)      # effacement en arrière-plan
    time.sleep(6)
n = api("/api/v2/file-upload/start", {})[1]["data"]["id"]
print("envoi :", [(t, api(f"/api/v2/file-upload/{n}", f)[0]) for t, f in fichiers()], api(f"/api/v2/file-upload/{n}/end", {})[0])
while True:                                                      # 2 terminé, 3 annulé, 4 trop long, 5 échec, 8 partiel
    time.sleep(2); e = [x for x in api("/api/v2/file-upload?sort_by=-id&limit=5")[1]["data"] if x["id"] == n][0]
    if e["status"] in (2, 3, 4, 5, 8): break
print("lecture : état", e["status"], "|", e["total_files"], "fichiers,", e["failed_files"], "en échec"); time.sleep(2)
def requete(titre, q):
    c, r = api("/api/v2/graphs/cypher", {"query": q, "include_properties": True}); print("--", titre)
    if c != 200: print("   aucun résultat" if c == 404 else (c, r)); return
    N = r["data"]["nodes"]
    for a in r["data"]["edges"]: print("  ", N[a["source"]]["label"], f"--{a['label']}-->", N[a["target"]]["label"])
    if not r["data"]["edges"]: print("  ", ", ".join(x["label"] for x in N.values()) or "aucun résultat")
requete("membres des administrateurs du domaine", f"MATCH p=(:User)-[:MemberOf*1..]->(g:Group) WHERE g.objectid ENDS WITH '-512' RETURN p")
requete("comptes de service (SPN)", "MATCH (u:User) WHERE u.hasspn = true RETURN u")
requete("sessions d'administrateurs du domaine", "MATCH p=(c:Computer)-[:HasSession]->(:User)-[:MemberOf*1..]->(g:Group) WHERE g.objectid ENDS WITH '-512' RETURN p")
for nom, rid in (("MARC", 1102), ("JULIE", 1101)):
    requete(f"le plus court chemin de {nom} aux administrateurs du domaine", f"MATCH p=shortestPath((u:User)-[:MemberOf|GenericAll|AdminTo|HasSession*1..]->(g:Group)) WHERE u.objectid = '{D}-{rid}' AND g.objectid = '{D}-512' RETURN p")
```
**`demarrer.sh`**
```bash
# demarrer.sh : BloodHound CE et PostgreSQL, sur un réseau interne
R=werbsavoir-bh; docker network create --internal $R >/dev/null
docker run -d --name werbsavoir-bh-bd --network $R --network-alias bd -e POSTGRES_USER=bloodhound -e POSTGRES_PASSWORD=essai-labo -e POSTGRES_DB=bloodhound postgres:18 >/dev/null; sleep 8
docker run -d --name werbsavoir-bh --network $R --network-alias bloodhound \
  -e bhe_database_connection="user=bloodhound password=essai-labo dbname=bloodhound host=bd" -e bhe_graph_driver=pg -e bhe_datapipe_interval=5 specterops/bloodhound:9.11.2 >/dev/null
until docker logs werbsavoir-bh 2>&1 | grep -q 'Initial Password'; do sleep 2; done; sleep 10
```
**`lancer.sh`**
```bash
# lancer.sh
P=$(docker logs werbsavoir-bh 2>&1 | grep -oE 'Password Set To: +[^ ]+' | tail -1 | awk '{print $NF}')
essai() { docker run --rm --network werbsavoir-bh -v "$PWD:/labo:ro" python:3-slim python3 -B /labo/essai.py "$@"; }
echo "== avant"; essai "$P"; echo "== après : ADM-PAUL ne se connecte plus à PC-SUPPORT"; essai "$P" corrige
```
```bash
bash demarrer.sh && bash lancer.sh
```
**Résultat obtenu lors de l'essai** (BloodHound CE 9.11.2 avec PostgreSQL seul)
```text
== avant
mot de passe initial expiré : False | changement : 200
envoi : [('domains', 202), ('users', 202), ('groups', 202), ('computers', 202)] 200
lecture : état 2 | 4 fichiers, 0 en échec
-- membres des administrateurs du domaine
   ADMINISTRATEUR@LABO.EXAMPLE --MemberOf--> ADMINS DU DOMAINE@LABO.EXAMPLE
   ADM-PAUL@LABO.EXAMPLE --MemberOf--> ADMINS DU DOMAINE@LABO.EXAMPLE
-- comptes de service (SPN)
   SVC-SAUVEGARDE@LABO.EXAMPLE
-- sessions d'administrateurs du domaine
   PC-SUPPORT.LABO.EXAMPLE --HasSession--> ADM-PAUL@LABO.EXAMPLE
   ADM-PAUL@LABO.EXAMPLE --MemberOf--> ADMINS DU DOMAINE@LABO.EXAMPLE
-- le plus court chemin de MARC aux administrateurs du domaine
   MARC@LABO.EXAMPLE --MemberOf--> EXPLOITATION@LABO.EXAMPLE
   EXPLOITATION@LABO.EXAMPLE --GenericAll--> SUPPORT@LABO.EXAMPLE
   SUPPORT@LABO.EXAMPLE --AdminTo--> PC-SUPPORT.LABO.EXAMPLE
   PC-SUPPORT.LABO.EXAMPLE --HasSession--> ADM-PAUL@LABO.EXAMPLE
   ADM-PAUL@LABO.EXAMPLE --MemberOf--> ADMINS DU DOMAINE@LABO.EXAMPLE
-- le plus court chemin de JULIE aux administrateurs du domaine
   JULIE@LABO.EXAMPLE --MemberOf--> SUPPORT@LABO.EXAMPLE
   SUPPORT@LABO.EXAMPLE --AdminTo--> PC-SUPPORT.LABO.EXAMPLE
   PC-SUPPORT.LABO.EXAMPLE --HasSession--> ADM-PAUL@LABO.EXAMPLE
   ADM-PAUL@LABO.EXAMPLE --MemberOf--> ADMINS DU DOMAINE@LABO.EXAMPLE
== après : ADM-PAUL ne se connecte plus à PC-SUPPORT
effacement : 204
envoi : [('domains', 202), ('users', 202), ('groups', 202), ('computers', 202)] 200
lecture : état 2 | 4 fichiers, 0 en échec
-- membres des administrateurs du domaine
   ADMINISTRATEUR@LABO.EXAMPLE --MemberOf--> ADMINS DU DOMAINE@LABO.EXAMPLE
   ADM-PAUL@LABO.EXAMPLE --MemberOf--> ADMINS DU DOMAINE@LABO.EXAMPLE
-- comptes de service (SPN)
   SVC-SAUVEGARDE@LABO.EXAMPLE
-- sessions d'administrateurs du domaine
   aucun résultat
-- le plus court chemin de MARC aux administrateurs du domaine
   aucun résultat
-- le plus court chemin de JULIE aux administrateurs du domaine
   aucun résultat
```
Pour **voir** le graphe, publier le port sur la seule machine locale (`-p 127.0.0.1:8080:8080`) et retirer `--internal`.

Nettoyage : `docker rm -fv werbsavoir-bh werbsavoir-bh-bd; docker network rm werbsavoir-bh`

**Questions**
1. Marc n'administre aucune machine. Par quelle suite atteint-il le domaine ?
2. Une seule correction supprime les deux chemins. Laquelle, et pourquoi elle ?
3. Après correction, la délégation d'EXPLOITATION sur SUPPORT existe encore. Est-ce un problème ?
4. `SVC-SAUVEGARDE` a un SPN et administre le serveur de sauvegarde. Pourquoi s'en inquiéter ?
5. Le résultat « aucun chemin » suffit-il à dire que le domaine est sûr ?

*Réponses :* 1. Par son groupe, il peut modifier SUPPORT, s'y ajouter, administrer PC-SUPPORT, et y trouver la session d'ADM-PAUL. 2. ADM-PAUL n'ouvre plus de session sur PC-SUPPORT : tous les chemins passaient par là. 3. Oui : le chemin renaîtra à la première session d'un administrateur. Il faut corriger les deux. 4. Un compte à SPN peut subir une recherche de mot de passe hors ligne ; or un serveur de sauvegarde contient souvent une copie des contrôleurs de domaine : il est *Tier Zero*. 5. Non : seulement qu'aucun chemin n'existe dans **ce qui a été collecté**, ce jour-là.

## Fiches liées
- [[Guide_PingCastle]]
- [[Comptes_locaux_et_LAPS]]
- [[Kerberos_et_NTLM]]
- [[Attaques_courantes_Active_Directory]]
- [[Modele_d_administration_en_niveaux]]
- [[Guide_Zeek]]
- [[Catalogue_Pentest_AD_et_mots_de_passe]]

## Sources
- [S1] *BloodHound - Introduction*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/get-started/introduction
- [S2] *BloodHound Community Edition Quickstart*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/get-started/quickstart/community-edition-quickstart
- [S3] *SharpHound Community Edition*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/collect-data/ce-collection/sharphound
- [S4] *SharpHound Community Edition Flags*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/collect-data/ce-collection/sharphound-flags
- [S5] *SharpHound Data Collection and Permissions*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/collect-data/sharphound-data-permissions
- [S6] *BloodHound - Edges*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/resources/edges/overview
- [S7] *BloodHound - Search with Cypher*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/analyze-data/explore/cypher-search
- [S8] *Tier Zero: Members and Modification*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/get-started/security-boundaries/tier-zero-members
- [S9] *BloodHound JSON Formats*, SpecterOps, version 9.11, 2026-12-27 — https://bloodhound.specterops.io/integrations/bloodhound-api/json-formats
- [S10] *BloodHound - Latest release*, SpecterOps, version 9.11.2, 2026-12-27 — https://api.github.com/repos/SpecterOps/BloodHound/releases/latest
