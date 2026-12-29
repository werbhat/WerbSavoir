---
id: SAV-13-057
titre: "HashiCorp Vault - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Cryptographie_et_secrets
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Vault - Production hardening"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/concepts/production-hardening
  - titre: "Vault - Seal/Unseal"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/concepts/seal
  - titre: "Vault - Policies"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/concepts/policies
  - titre: "Vault - Tokens"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/concepts/tokens
  - titre: "Vault - Lease, renew and revoke"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/concepts/lease
  - titre: "Vault - Dev server mode"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/concepts/dev-server
  - titre: "Vault - KV version 2"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/secrets/kv/kv-v2
  - titre: "Vault - Transit secrets engine"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/secrets/transit
  - titre: "Vault - AppRole"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/auth/approle
  - titre: "Vault - Audit devices"
    organisme: HashiCorp
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://developer.hashicorp.com/vault/docs/audit
  - titre: "Vault - Dernière version"
    organisme: HashiCorp
    version: "2.2.3 (2026-12-21)"
    date: 2026-12-27
    url: https://api.github.com/repos/hashicorp/vault/releases/latest
  - titre: "Vault - LICENSE"
    organisme: HashiCorp
    version: "Business Source License"
    date: 2026-12-27
    url: https://api.github.com/repos/hashicorp/vault/contents/LICENSE
---
<!-- WerbSavoir – Développé par @WerbHat -->
# HashiCorp Vault : guide et aide-mémoire

## L'essentiel en 3 lignes
- Vault est un **coffre pour serveurs et applications** : les secrets ne sont plus dans le code ni dans des fichiers, on les demande au moment utile, et chaque demande est journalisée.
- Tout est **refusé par défaut** : une politique dit quel chemin est permis, un jeton à durée limitée porte cette politique.
- Au démarrage, Vault est **scellé** : il ne sait pas lire ses propres données tant que plusieurs personnes n'ont pas donné leur part de clé.

Pour les mots de passe **des personnes**, un gestionnaire comme [[Guide_KeePassXC|KeePassXC]] suffit. Vault répond au besoin des **machines**.

## Fonctionnement
### Le trajet d'une demande
```text
application ─1─> méthode d'authentification (AppRole, LDAP, Kubernetes…)
            <─2─ jeton hvs.…  (politiques + durée)
            ─3─> chemin demandé ─> politique ? ─non─> permission denied
                                       └─oui─> moteur de secrets ─> réponse
                        chaque demande et chaque réponse ─> journal d'audit
```
| Terme | Sens |
|---|---|
| **Moteur de secrets** | Un service monté sur un chemin : `kv/`, `transit/`, `pki/`, base de données |
| **Méthode d'authentification** | La façon de prouver qui l'on est |
| **Politique** | Les chemins permis et les actions possibles |
| **Jeton** (*token*) | Le laissez-passer, avec une durée |
| **Bail** (*lease*) | La durée de vie d'un secret créé à la demande |
| **Sceau** (*seal*) | L'état fermé : données illisibles, même par Vault |

### Le sceau et les parts de clé [S2]
La clé qui protège les données est elle-même protégée par une clé **découpée** en parts (partage de Shamir). Avec 5 parts et un seuil de 3, n'importe quelles 3 personnes ouvrent ; 2 ne peuvent rien.

| Événement | Effet |
|---|---|
| Redémarrage du service | Vault revient **scellé** |
| `vault operator seal` | Fermeture immédiate, par **une seule** personne ayant les droits |
| Ouverture automatique (*auto unseal*) | Un service de clés ou un boîtier HSM ouvre à la place des personnes |
| Service de clés **détruit** | Vault devient **irrécupérable**, même depuis une sauvegarde |

Avec l'ouverture automatique, on reçoit des **clés de récupération**. Elles autorisent certaines opérations, mais **n'ouvrent pas** le coffre [S2].

### Les jetons [S4]
| Type | Début | Emploi |
|---|---|---|
| Service | `hvs.` | Usage courant : renouvelable, révocable |
| Lot (*batch*) | `hvb.` | Très nombreuses demandes courtes, non conservé |
| Récupération | `hvr.` | Opérations de secours |

Un jeton crée des jetons **enfants** : révoquer le parent les révoque tous.

### Les politiques [S3]
```hcl
path "kv/data/appli/*"   { capabilities = ["read"] }          # tout ce qui commence par…
path "kv/data/+/partage" { capabilities = ["read", "list"] }  # + remplace UN niveau
path "kv/data/appli/rh"  { capabilities = ["deny"] }          # deny l'emporte toujours
```
| Capacité | Permet |
|---|---|
| `create`, `update`, `patch` | Écrire |
| `read`, `list` | Lire un secret ; voir les noms |
| `delete` | Supprimer |
| `sudo` | Atteindre les chemins protégés, réservés à l'administration |
| `deny` | Interdire, avant toute autre règle |

Quand plusieurs règles correspondent, la plus **précise** s'applique : elles ne s'additionnent pas d'un chemin à l'autre.

### Trois moteurs à connaître
| Moteur | Ce qu'il fait | Idée à retenir |
|---|---|---|
| **KV v2** [S7] | Range des secrets, garde les versions | Supprimer est réversible, **détruire** ne l'est pas |
| **Transit** [S8] | Chiffre et déchiffre, **sans garder la donnée** | L'application ne voit jamais la clé |
| **Secrets dynamiques** (base de données, cloud) [S5] | Crée un compte à la demande, avec un bail | Le secret volé meurt tout seul |

### Licence
Depuis la **Business Source License**, l'usage en production est permis, sauf pour proposer à des tiers une offre concurrente hébergée ou intégrée [S12]. Un prestataire doit lire le texte avant d'en faire un service vendu.

## Aide-mémoire
### Démarrer
Version du moment : **2.2.3**, du 21/12/2026 [S11].

| But | Commande |
|---|---|
| Essai jetable, **jamais en production** | `vault server -dev` |
| Serveur | `vault server -config=vault.hcl` |
| Adresse à joindre | `export VAULT_ADDR=https://vault.exemple.lan:8200` |
| Initialiser | `vault operator init -key-shares=5 -key-threshold=3` |
| Donner une part (saisie masquée) | `vault operator unseal` |
| État | `vault status` |
| Tout fermer | `vault operator seal` |

Le mode `-dev` est déjà ouvert, garde tout en mémoire et écoute sans TLS sur `127.0.0.1:8200` [S6].

### Se connecter
| But | Commande |
|---|---|
| Compte LDAP | `vault login -method=ldap username=lea` |
| Qui suis-je, combien de temps ? | `vault token lookup` |
| Que puis-je faire ici ? | `vault token capabilities kv/data/appli/base` |
| Prolonger, rendre son jeton | `vault token renew` · `vault token revoke -self` |

### Secrets KV v2
| But | Commande |
|---|---|
| Activer | `vault secrets enable -path=kv -version=2 kv` |
| Écrire (remplace **tout** le secret) | `vault kv put kv/appli/base compte=appli mdp=@fichier` |
| Changer un seul champ | `vault kv patch kv/appli/base compte=autre` |
| Lire un champ | `vault kv get -field=mdp kv/appli/base` |
| Ancienne version | `vault kv get -version=1 kv/appli/base` |
| Supprimer, rétablir | `vault kv delete kv/a` · `vault kv undelete -versions=2 kv/a` |
| Détruire pour de bon | `vault kv destroy -versions=1 kv/a` |
| Confier un secret à **ouverture unique** | `vault kv get -wrap-ttl=60s kv/a`, puis `vault unwrap <jeton>` |

### Politiques, comptes et jetons
| But | Commande |
|---|---|
| Publier une politique | `vault policy write appli appli.hcl` |
| Mettre en forme | `vault policy fmt appli.hcl` |
| Jeton court | `vault token create -policy=appli -ttl=10m` |
| Activer une méthode | `vault auth enable approle` |
| Révoquer tout ce qu'une méthode a délivré | `vault token revoke -mode=path auth/approle` |
| Révoquer les baux d'un chemin | `vault lease revoke -prefix database/creds/appli` |

### Transit
| But | Commande |
|---|---|
| Créer une clé | `vault write -f transit/keys/clients` |
| Chiffrer (donnée en Base64) | `vault write transit/encrypt/clients plaintext=$(base64 < f)` |
| Nouvelle version de clé | `vault write -f transit/keys/clients/rotate` |
| Rechiffrer sans voir la donnée | `vault write transit/rewrap/clients ciphertext=vault:v1:…` |
| Refuser les anciennes versions | `vault write transit/keys/clients/config min_decryption_version=2` |

### Audit
| But | Commande |
|---|---|
| Activer | `vault audit enable file file_path=/var/log/vault/audit.log` |
| Un second, ailleurs | `vault audit enable -path=syslog syslog` |
| Lister | `vault audit list` |

## Cas d'usage commentés
### 1. Sortir un mot de passe du code
1. Écrire le secret dans KV.
2. Une politique `read` sur **ce seul chemin**.
3. Un AppRole pour l'application.
4. L'application lit le secret au démarrage.
5. **Changer** l'ancien mot de passe : il reste dans l'historique Git. Voir [[Gestion_des_secrets_dans_le_code]].

### 2. AppRole : comment donner la première clé ? [S9]
Une application se présente avec deux valeurs :

| Valeur | Ressemble à | Où elle vit |
|---|---|---|
| `role_id` | Un nom d'utilisateur | Dans la configuration |
| `secret_id` | Un mot de passe | Livré au déploiement, **un seul usage**, durée courte |

On les fait arriver par **deux chemins différents**. Si le `secret_id` à usage unique a déjà servi quand l'application l'emploie, quelqu'un d'autre l'a pris : c'est une alerte.

Sur Kubernetes ou dans un cloud, on préfère l'identité fournie par la plateforme : il n'y a plus de premier secret à livrer.

### 3. Chiffrer une colonne de base de données
L'application envoie la valeur à `transit/encrypt`, range le texte `vault:v1:…`. La base volée est illisible sans Vault. On accorde `encrypt` au formulaire de saisie et `decrypt` au seul service qui relit : c'est la séparation montrée dans l'exercice.

### 4. Une fuite : que faire, dans l'ordre ?
| Situation | Geste |
|---|---|
| Un jeton a fui | `vault token revoke <jeton>` |
| Une application est compromise | Révoquer son chemin d'authentification, changer les secrets qu'elle lisait |
| Le serveur Vault est compromis | `vault operator seal`, puis enquête |
| Quels secrets ont été lus ? | Le journal d'audit : chemin, heure, identité |

### 5. Finir l'installation
Le **jeton racine** donné à l'initialisation ne sert qu'aux premiers réglages. On crée des comptes d'administration nommés, puis on le révoque [S1]. En cas de besoin, le quorum en recrée un avec `vault operator generate-root`.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `Vault is sealed` | Le service a redémarré | Fournir les parts, ou étudier l'ouverture automatique |
| `permission denied` sur un secret KV | Politique écrite sur `kv/appli` | En version 2, le chemin est `kv/data/appli` |
| On lit un secret, mais on ne le voit pas dans la liste | `list` se donne sur `kv/metadata/…` | Ajouter la règle |
| Des champs ont disparu | `kv put` remplace tout | `kv patch`, ou revenir à la version précédente |
| `ciphertext or signature version is disallowed` | `min_decryption_version` relevé | Rechiffrer (*rewrap*) **avant** de le relever |
| `invalid role or secret ID` | `secret_id` expiré ou déjà employé | En demander un neuf, et chercher qui l'a pris |
| Bon mot de passe refusé avec `permission denied` | Compte **verrouillé** après 5 échecs (constaté) | Attendre, ou déverrouiller |
| Vault ne répond plus à rien | Aucun journal d'audit ne peut être écrit | Libérer le disque ; prévoir **deux** journaux |
| `client gave HTTP to HTTPS server` | `VAULT_ADDR` en `http` | Mettre `https` |

## Risques et attaques
- **Jeton racine conservé** : aucun contrôle ne s'applique à lui, et l'initial n'expire pas [S4].
- **Toutes les parts chez la même personne**, ou dans le même fichier : le quorum n'existe plus.
- **Le secret après sa sortie** : Vault ne protège plus un mot de passe écrit dans un journal, une variable d'environnement ou l'historique du terminal.
- **Mémoire du serveur** : les clés y sont en clair pendant le fonctionnement. Fichier d'échange et vidage mémoire peuvent les écrire sur le disque [S1].
- **Politique trop large** : `path "kv/*"` donne tout le coffre à une seule application.
- **Panne** : si Vault s'arrête, les applications ne démarrent plus. Il devient un service critique.
- **Audit plein** : par choix de sécurité, Vault refuse les demandes qu'il ne peut pas journaliser [S10]. Remplir le disque suffit à l'arrêter.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| TLS de bout en bout | Essentiel | Recommandation | [S1] |
| Ne pas exécuter Vault en `root` | Essentiel | Recommandation | [S1] |
| Révoquer le jeton racine après l'installation | Essentiel | Recommandation | [S1] |
| Jamais de mode `-dev` en production | Essentiel | Recommandation | [S6] |
| Au moins un journal d'audit, dès l'initialisation | Essentiel | Avis | Désactivé par défaut : [S10] |
| Deux journaux d'audit ou plus | Renforcé | Recommandation | [S10] |
| Désactiver le fichier d'échange et les vidages mémoire | Renforcé | Recommandation | [S1] |
| Serveur dédié, trafic filtré | Renforcé | Recommandation | [S1] |
| Parts de clé réparties entre des personnes et des lieux | Essentiel | Avis | Principe : [S2] |
| Une politique par application, sur ses seuls chemins | Essentiel | Avis | Refus par défaut : [S3] |
| Jetons et `secret_id` de courte durée | Essentiel | Avis | — |
| Secrets dynamiques plutôt que fixes, si le moteur existe | Renforcé | Avis | Principe : [S5] |
| Sauvegarder les données **et** la clé du service d'ouverture, tester la reprise | Essentiel | Avis | Risque : [S2] |
| Mises à jour fréquentes | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : un conteneur jetable **sans réseau**. TLS est désactivé, les parts de clé sont dans un fichier : deux choses interdites en production.

`vault.hcl` :
```hcl
# vault.hcl : labo seulement (TLS désactivé, écoute locale)
storage "file" { path = "/tmp/donnees" }
listener "tcp" { address = "127.0.0.1:8200"  tls_disable = true }
disable_mlock = true
```
`appli.hcl` :
```hcl
# appli.hcl : l'application lit SON secret, et rien d'autre
path "kv/data/appli/base" { capabilities = ["read"] }
path "transit/encrypt/clients" { capabilities = ["update"] }
```
`essai.sh` :
```bash
# essai.sh : dans un conteneur Vault sans réseau
export VAULT_ADDR=http://127.0.0.1:8200; cd /tmp; mkdir -p donnees; vault version | cut -d' ' -f1,2
vault server -config=/labo/vault.hcl > serveur.log 2>&1 & sleep 3
etat() { vault status | grep -E '^(Initialized|Sealed|Unseal Progress|Threshold)' | tr -s ' ' | paste -sd'|'; }
echo "== 1. initialiser : 5 parts, 3 nécessaires"; vault operator init -key-shares=5 -key-threshold=3 > init.txt; grep -c 'Unseal Key' init.txt; etat
part() { sed -n "s/^Unseal Key $1: //p" init.txt; }
echo "== 2. ouvrir, part après part"; for i in 2 5; do vault operator unseal $(part $i) >/dev/null; etat; done; vault operator unseal $(part 1) >/dev/null; etat
export VAULT_TOKEN=$(sed -n 's/^Initial Root Token: //p' init.txt)
echo "== 3. journal d'audit AVANT tout secret"; vault audit enable file file_path=/tmp/audit.log
vault secrets enable -path=kv -version=2 kv; vault secrets enable transit; vault auth enable approle
echo "== 4. un secret, deux versions"; vault kv put kv/appli/base compte=appli mdp=premier-secret >/dev/null; vault kv put kv/appli/base compte=appli mdp=second-secret >/dev/null
vault kv put kv/rh/paie mdp=confidentiel >/dev/null; vault kv get -field=mdp kv/appli/base; echo; vault kv get -version=1 -field=mdp kv/appli/base; echo
echo "== 5. l'application se présente avec un AppRole"; vault policy write appli /labo/appli.hcl
vault write auth/approle/role/appli token_policies=appli token_ttl=5m token_max_ttl=10m secret_id_num_uses=1 secret_id_ttl=2m >/dev/null; vault write -f transit/keys/clients >/dev/null
R=$(vault read -field=role_id auth/approle/role/appli/role-id); S=$(vault write -f -field=secret_id auth/approle/role/appli/secret-id)
J=$(vault write -field=token auth/approle/login role_id=$R secret_id=$S); echo "jeton ${J%%.*}.…, $(VAULT_TOKEN=$J vault token lookup | grep -E '^(ttl|policies)' | tr -s ' ' | paste -sd'|')"
vault write auth/approle/login role_id=$R secret_id=$S 2>&1 | grep -E '^\*|invalid' | head -1
app() { VAULT_TOKEN=$J vault "$@" 2>&1 | grep -oE 'permission denied|invalid token|vault:v1|(premier|second)-secret|confidentiel|Success' | head -1; }
echo "== 6. ce que l'application peut faire"; printf "son secret     : "; app kv get -field=mdp kv/appli/base; printf "\nla paie        : "; app kv get -field=mdp kv/rh/paie; printf "changer le sien : "; app kv put kv/appli/base mdp=x
echo "== 7. chiffrer sans détenir la clé"; C=$(VAULT_TOKEN=$J vault write -field=ciphertext transit/encrypt/clients plaintext=$(printf 'client 42' | base64)); echo "${C:0:20}…"
printf "l'application déchiffre ? "; app write transit/decrypt/clients ciphertext=$C; printf "l'administrateur : "; vault write -field=plaintext transit/decrypt/clients ciphertext=$C | base64 -d; echo
echo "== 8. le journal"; grep -c '"type":"request"' audit.log; echo "secrets en clair dans le journal : $(grep -cE 'premier-secret|second-secret|confidentiel' audit.log)"; grep 'kv/data/rh/paie' audit.log | grep -o 'permission denied' | head -1
echo "== 9. couper l'accès de l'application"; vault token revoke -mode=path auth/approle; printf "après révocation : "; app kv get -field=mdp kv/appli/base
echo "== 10. incident : tout refermer"; vault operator seal; etat; vault kv get kv/appli/base 2>&1 | grep -E 'sealed' | head -1
echo "== 11. sur le disque"; grep -rcE 'second-secret|confidentiel' donnees | awk -F: '{n+=$NF} END {print n+0, "fichier(s) contenant un secret en clair"}'
```
```bash
docker run --rm --network none -v "$PWD:/labo:ro" --entrypoint sh hashicorp/vault:2.2.3 /labo/essai.sh
```
**Résultat obtenu lors de l'essai** (Vault 2.2.3) :
```text
Vault v2.2.3
== 1. initialiser : 5 parts, 3 nécessaires
5
Initialized true|Sealed true|Threshold 3|Unseal Progress 0/3
== 2. ouvrir, part après part
Initialized true|Sealed true|Threshold 3|Unseal Progress 1/3
Initialized true|Sealed true|Threshold 3|Unseal Progress 2/3
Initialized true|Sealed false|Threshold 3
== 3. journal d'audit AVANT tout secret
Success! Enabled the file audit device at: file/
Success! Enabled the kv secrets engine at: kv/
Success! Enabled the transit secrets engine at: transit/
Success! Enabled approle auth method at: approle/
== 4. un secret, deux versions
second-secret
premier-secret
== 5. l'application se présente avec un AppRole
Success! Uploaded policy: appli
jeton hvs.…, policies [appli default]|ttl 5m
* invalid role or secret ID
== 6. ce que l'application peut faire
son secret     : second-secret

la paie        : permission denied
changer le sien : permission denied
== 7. chiffrer sans détenir la clé
vault:v1:TTNSo0Xm+/f…
l'application déchiffre ? permission denied
l'administrateur : client 42
== 8. le journal
31
secrets en clair dans le journal : 0
permission denied
== 9. couper l'accès de l'application
Success! Revoked token (if it existed)
après révocation : permission denied
== 10. incident : tout refermer
Success! Vault is sealed.
Initialized true|Sealed true|Threshold 3|Unseal Progress 0/3
* Vault is sealed
== 11. sur le disque
0 fichier(s) contenant un secret en clair
```
Lecture :
- étape 2 : deux parts ne suffisent pas, la troisième ouvre, **dans n'importe quel ordre** ;
- étape 5 : le même `secret_id`, présenté une seconde fois, est refusé ;
- étape 6 : l'application lit son secret, mais ni celui de la paie, ni le droit de modifier le sien ;
- étape 7 : elle chiffre sans pouvoir déchiffrer ;
- étape 8 : le refus est journalisé, et aucun secret n'apparaît en clair, car les valeurs y sont remplacées par une empreinte HMAC-SHA256 [S10].

Questions :
1. Pourquoi activer l'audit à l'étape 3, avant d'écrire le premier secret ?
2. L'ancien mot de passe est encore lisible à l'étape 4. Est-ce un défaut ?
3. Quel geste d'installation manque à la fin de ce script ?

*Réponses : 1. Sinon les premières opérations, souvent les plus sensibles, ne laissent aucune trace ; 2. non, c'est le principe des versions ; si la valeur a fui, il faut la changer dans l'application visée, puis détruire l'ancienne version ; 3. la création de comptes d'administration nommés, puis la révocation du jeton racine.*

## Fiches liées
- [[Gestion_des_secrets_dans_le_code]]
- [[Protection_et_rotation_des_cles]]
- [[Moindre_privilege_et_separation_des_taches]]
- [[Comptes_a_privileges]]
- [[Guide_KeePassXC]]
- [[Guide_GnuPG]]
- [[Guide_Ansible]]
- [[Kubernetes_RBAC_et_comptes_de_service]]

## Sources
- [S1] *Vault - Production hardening*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/concepts/production-hardening
- [S2] *Vault - Seal/Unseal*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/concepts/seal
- [S3] *Vault - Policies*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/concepts/policies
- [S4] *Vault - Tokens*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/concepts/tokens
- [S5] *Vault - Lease, renew and revoke*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/concepts/lease
- [S6] *Vault - Dev server mode*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/concepts/dev-server
- [S7] *Vault - KV version 2*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/secrets/kv/kv-v2
- [S8] *Vault - Transit secrets engine*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/secrets/transit
- [S9] *Vault - AppRole*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/auth/approle
- [S10] *Vault - Audit devices*, HashiCorp, version documentation en ligne, 2026-12-27 — https://developer.hashicorp.com/vault/docs/audit
- [S11] *Vault - Dernière version*, HashiCorp, version 2.2.3 (2026-12-21), 2026-12-27 — https://api.github.com/repos/hashicorp/vault/releases/latest
- [S12] *Vault - LICENSE*, HashiCorp, version Business Source License, 2026-12-27 — https://api.github.com/repos/hashicorp/vault/contents/LICENSE
