---
id: SAV-13-015
titre: "Git - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Administration
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.2
date_verification: 2026-12-30
sources:
  - titre: "git-restore"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/git-restore
  - titre: "git-reset"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/git-reset
  - titre: "git-revert"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/git-revert
  - titre: "git-reflog"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/git-reflog
  - titre: "git-bisect"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/git-bisect
  - titre: "gitignore"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/gitignore
  - titre: "git-config"
    organisme: Git
    version: "page consultée"
    date: 2026-12-26
    url: https://git-scm.com/docs/git-config
  - titre: "Removing sensitive data from a repository"
    organisme: GitHub Docs
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
  - titre: "Pro Git - Git Objects"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/book/en/v2/Git-Internals-Git-Objects
  - titre: "git-gc"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-gc
  - titre: "git-fsck"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-fsck
  - titre: "git-range-diff"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-range-diff
  - titre: "git-rebase"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-rebase
  - titre: "git-push"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-push
  - titre: "git-rerere"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-rerere
  - titre: "githooks"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/githooks
  - titre: "git-receive-pack"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-receive-pack
  - titre: "gitattributes"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/gitattributes
  - titre: "git-worktree"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-worktree
  - titre: "git-clone"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-clone
  - titre: "git-sparse-checkout"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-sparse-checkout
  - titre: "git-bundle"
    organisme: Git
    version: "page consultée"
    date: 2026-12-27
    url: https://git-scm.com/docs/git-bundle
  - titre: "git-filter-repo - README"
    organisme: git-filter-repo
    version: "page consultée"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/newren/git-filter-repo/main/README.md
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Git : guide et aide-mémoire

## L'essentiel en 3 lignes
- Git garde **toutes les versions** d'un dossier : qui a changé quoi, quand et pourquoi.
- Presque tout se rattrape : un commit « perdu » se retrouve avec `git reflog` [S4].
- Un secret enregistré une fois reste dans l'historique : **le révoquer d'abord**, nettoyer ensuite [S8].

## Fonctionnement
### Les quatre zones
```text
Dossier de travail ──git add──> Index ──git commit──> Dépôt local ──git push──> Dépôt distant
        <──git restore──        <──git restore --staged──            <──git fetch──
```
| Mot | Sens |
|---|---|
| Commit | Photo complète, avec auteur, date et message |
| Branche | Étiquette mobile sur un commit |
| `HEAD` | Là où vous êtes |
| `origin` | Nom habituel du dépôt distant |

### Premiers réglages
```bash
git config --global user.name  "Alice"
git config --global user.email alice@exemple.test
git config --global init.defaultBranch main
git config --global pull.rebase true          # historique plus lisible
```
L'adresse sera **publique** dans chaque commit d'un dépôt public : utiliser l'adresse de remplacement proposée par l'hébergeur si besoin.

## Aide-mémoire
### Au quotidien
| Commande | Effet |
|---|---|
| `git status` | Où en suis-je ? **Avant toute action** |
| `git diff` / `git diff --staged` | Changements non préparés / préparés |
| `git add -p` | Choisir morceau par morceau |
| `git commit -m "Corrige le calcul du total"` | Enregistrer |
| `git pull` puis `git push` | Recevoir, envoyer |
| `git log --oneline --graph --all` | Historique dessiné |
| `git show <commit>` | Détail d'un commit |
| `git blame fichier` | Auteur de chaque ligne |

### Branches
| Commande | Effet |
|---|---|
| `git switch -c correction-login` | Créer et rejoindre |
| `git switch main` | Changer |
| `git merge correction-login` | Fusionner |
| `git rebase main` | Rejouer ses commits sur `main` : **jamais sur une branche partagée** |
| `git branch -d correction-login` | Supprimer si fusionnée |
| `git stash` / `git stash pop` | Mettre de côté / reprendre |

### Annuler : quelle commande ?

**Légende** : ✅ rien à perdre · ⚠️ attention · ❌ perte définitive

| Situation | Commande | Perte possible |
|---|---|---|
| Fichier modifié, pas encore ajouté | `git restore fichier` [S1] | ❌ **Oui, définitive** |
| Ajouté par erreur | `git restore --staged fichier` [S1] | ✅ Non |
| Message du dernier commit faux | `git commit --amend` | ✅ Non, si pas encore envoyé |
| Dernier commit à refaire, en gardant les fichiers | `git reset --soft HEAD~1` [S2] | ✅ Non |
| Dernier commit à jeter | `git reset --hard HEAD~1` [S2] | ⚠️ Fichiers non enregistrés |
| Commit **déjà envoyé** | `git revert <commit>` [S3] | ✅ Non : ajoute un commit inverse |
| Commit « perdu » | `git reflog`, puis `git reset --hard "HEAD@{1}"` [S4] | — |

**Règle simple :** ce qui est déjà partagé se corrige avec `revert`, jamais en réécrivant l'historique.

### Chercher
| Question | Commande |
|---|---|
| Quand ce texte est-il apparu ou parti ? | `git log -S "texte" --all` |
| Qui a changé ce fichier ? | `git log -p -- fichier` |
| Où est ce mot ? | `git grep mot` |
| **Quel commit a cassé ?** | `git bisect` [S5] |

`git bisect run <test>` coupe l'historique en deux à chaque essai : 1 000 commits, dix essais.

### Résoudre un conflit
1. `git status` liste les fichiers en conflit.
2. Ouvrir : garder la bonne version entre `<<<<<<<` et `>>>>>>>`, retirer les marques.
3. Tester.
4. `git add fichier`, puis `git commit` ou `git rebase --continue`.
5. Perdu ? `git merge --abort` ou `git rebase --abort`.

### `.gitignore`
```gitignore
.env
*.key
*.pem
node_modules/
!exemple.env
```
Un fichier **déjà suivi** n'est pas concerné [S6] : `git rm --cached fichier` d'abord.

### Un bon commit
| À faire | À éviter |
|---|---|
| Une seule idée | « Divers », « corrections » |
| Message à l'impératif ou au présent, 50 caractères environ | Copier le diff |
| Dire **pourquoi** dans le corps | Mélanger mise en forme et logique |

## Sécurité
### Un secret est parti dans un commit
1. **Révoquer ou changer** le secret tout de suite : c'est la seule vraie réparation [S8].
2. Vérifier son usage dans les journaux.
3. Le retirer du code et le mettre dans un coffre.
4. Réécrire l'historique seulement si nécessaire, avec `git filter-repo`, en accord avec toutes les personnes qui ont une copie [S8]. Les copies et les *forks* peuvent le garder.

### Signer ses commits
Le nom d'auteur est **déclaratif** : n'importe qui peut écrire « Alice ». Une signature le prouve [S7] :
```bash
git config gpg.format ssh
git config user.signingkey ~/.ssh/id_ecdsa.pub
git config commit.gpgSign true
git log --show-signature -1
```
Détails : [[Signer_sous_Linux_Git_et_conteneurs]].

> 🔒 La plateforme Git reçoit le fichier **`.pub`**. Une clé privée ne se met **jamais** dans un dépôt, même privé : l'historique la garde après suppression. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

### Erreurs fréquentes
| Message | Cause | Remède |
|---|---|---|
| `rejected … non-fast-forward` | Le distant a avancé | `git pull`, puis `git push` ; **pas** `--force` |
| `detached HEAD` | Vous regardez un ancien commit | `git switch main` ou `git switch -c essai` |
| `dubious ownership` | Le dossier appartient à un autre compte | Vérifier, puis `safe.directory` [S7] |
| Fin de ligne modifiée partout | Windows et Linux mélangés | Fichier `.gitattributes` : `* text=auto` |
| Dépôt énorme | Fichiers binaires | Git LFS ou stockage à part |

## Pour aller plus loin
### Ce que Git enregistre vraiment
Quatre types d'objets, rangés dans `.git/objects` sous le nom de leur **empreinte** [S9] :

| Objet | Contenu |
|---|---|
| `blob` | Le contenu d'un fichier, **sans son nom** |
| `tree` | Un dossier : noms, droits, empreintes |
| `commit` | Un `tree`, le ou les parents, l'auteur, le message |
| `tag` | Une étiquette annotée, éventuellement signée |

Conséquences : deux fichiers identiques ne sont gardés qu'une fois ; changer un vieux commit change l'empreinte de **tous les suivants** ; une branche n'est qu'un nom qui désigne une empreinte.
```bash
git cat-file -t HEAD ; git cat-file -p HEAD          # type et contenu d'un objet
git rev-parse main ; git merge-base main correctif   # empreinte ; ancêtre commun
git count-objects -vH                                # place occupée
```

### Combien de temps un travail perdu reste-t-il récupérable ?
| Élément | Gardé par défaut |
|---|---|
| Entrée du `reflog` | 90 jours [S10] |
| Entrée du `reflog` hors de la branche actuelle | 30 jours [S10] |
| Objet que plus rien ne désigne | 2 semaines, puis effacé au nettoyage [S10] |

Un fichier passé par `git add`, jamais commité, est récupérable : `git fsck --lost-found` en écrit le contenu dans `.git/lost-found/other/` [S11]. Un fichier **jamais ajouté** est perdu.

### Comparer avec précision
| Commande | Montre |
|---|---|
| `git log main..correctif` | Commits de `correctif` absents de `main` |
| `git log --left-right main...correctif` | Ce que chacun a en propre |
| `git log -L 10,25:appli.py` | **L'histoire de quelques lignes** |
| `git log -S motdepasse` | Commits où ce texte apparaît ou disparaît |
| `git blame -w -C appli.py` | Auteur, sans tenir compte des espaces ni des déplacements |
| `git diff --word-diff` | Mot à mot |
| `git grep -n texte v1.0` | Recherche dans une ancienne version, sans y aller |
| `git range-diff main..v1 main..v2` | Deux versions d'une même série de commits [S12] |
| `git log --first-parent --oneline` | `main` seule, sans le détail des branches fusionnées |

### Ranger avant de partager
1. Corriger un commit précis : `git commit --fixup <commit>`.
2. Tout ranger : `git rebase -i --autosquash main`. Les `fixup!` vont se placer au bon endroit [S13].
3. Branches empilées : `git rebase --update-refs main` déplace aussi les branches intermédiaires [S13].
4. Détacher une branche d'une autre : `git rebase --onto main ancienne-base ma-branche`.

**Pendant un `rebase`, `ours` et `theirs` sont inversés** : `ours` est la branche d'arrivée, `theirs` votre travail [S13]. En cas de doute : `git rebase --abort`.

### Forcer un envoi sans écraser les autres
| Commande | Protection |
|---|---|
| `git push --force` | **Aucune** |
| `git push --force-with-lease` | Refus si le distant a bougé depuis votre dernière lecture [S14] |
| `… --force-with-lease --force-if-includes` | Refus aussi si vous avez lu ces changements **sans les intégrer** [S14] |

Le deuxième niveau est trompeur : un simple `git fetch`, parfois lancé seul par l'éditeur de code, **désarme** la protection [S14]. L'exercice 2 le montre. Réglage conseillé (avis) : `git config --global push.useForceIfIncludes true`.

### Conflits : voir l'origine, ne pas recommencer
- `git config --global merge.conflictStyle zdiff3` ajoute la version **d'origine** entre les deux autres : on comprend ce que chacun a changé.
- `git config --global rerere.enabled true` : Git retient la solution d'un conflit et la réapplique [S15].

### Crochets : où les poser ?

**Légende** : ✅ non, ou sans danger · ❌ oui, point faible

| Crochet | Où | Contournable ? |
|---|---|---|
| `pre-commit`, `commit-msg` | Poste | ❌ **Oui**, avec `--no-verify` [S16] |
| `pre-push` | Poste | ❌ Oui |
| `pre-receive`, `update` | **Serveur** | ✅ Non |

Un crochet local aide, il ne protège pas. La vraie règle se pose sur le serveur : crochet `pre-receive`, ou protection de branche de la forge. Les objets refusés sont gardés à part puis effacés [S17]. Partager les crochets d'une équipe : `git config core.hooksPath .githooks` [S16].

**Dépôt inconnu :** un clone n'apporte pas les crochets, mais un dossier reçu en **archive** contient son `.git/config` et ses crochets. L'inspecter avant d'y lancer une commande (avis).

### Fins de ligne et fichiers particuliers
Un `.gitattributes`, versionné, règle la question pour toute l'équipe [S18] :
```gitattributes
* text=auto
*.sh text eol=lf
*.bat text eol=crlf
*.png binary
/tests export-ignore
```
Après l'avoir ajouté : `git add --renormalize .` [S18]. Vérifier avec `git ls-files --eol`. `export-ignore` écarte un dossier de `git archive` [S18].

### Gros dépôts et plusieurs chantiers
| Besoin | Commande |
|---|---|
| Deux branches ouvertes en même temps | `git worktree add ../urgence -b correctif main` [S19] |
| Cloner sans les anciens contenus | `git clone --filter=blob:none <url>` : téléchargés au besoin [S20] |
| Seulement le dernier état | `git clone --depth 1 <url>` : historique coupé, pour l'automatisation |
| Quelques dossiers | `git sparse-checkout set docs outils` [S21] |
| Transporter sans réseau | `git bundle create depot.bundle --all` [S22] |
| Reprendre un commit d'ailleurs | `git cherry-pick -x <commit>` : note l'origine |

### Retirer un secret de tout l'historique
1. **Changer le secret d'abord** : il est peut-être déjà copié. Voir [[Gestion_des_secrets_dans_le_code]].
2. Faire un clone neuf : l'outil refuse de travailler ailleurs, pour garder un retour possible [S23].
3. `git filter-repo --replace-text remplace.txt`, avec des lignes `secret==>EFFACE`.
4. L'outil **retire l'adresse du dépôt distant** : la remettre, puis forcer l'envoi, avec l'accord de l'équipe.
5. Chacun **reclone** : un ancien clone renverrait le secret.
6. Les copies de la forge (demandes de fusion, caches) se traitent avec son support [S8].

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Secret dans l'historique | Accès volé, parfois en quelques minutes sur un dépôt public | Crochet avant commit, analyse côté serveur, révocation |
| `push --force` sur une branche partagée | Travail des autres effacé | Branche protégée |
| Dépôt cloné non fiable | Les scripts de construction s'exécutent chez vous | Lire avant de lancer |
| Dossier `.git` publié sur un site | Code source et historique téléchargeables | L'exclure du déploiement |
| Auteur usurpé | Changement attribué à tort | Commits signés |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun secret dans le dépôt ; contrôle avant chaque commit | Essentiel | Avis | [S8] |
| Secret exposé révoqué immédiatement | Essentiel | Recommandation | [S8] |
| Branche principale protégée, relecture par une seconde personne | Essentiel | Avis | — |
| Commits signés sur les projets sensibles | Renforcé | Avis | [S7] |
| Double authentification sur l'hébergement | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y git openssh-client
mkdir -p ~/lab && cd ~/lab
```

**`git.sh`**
```bash
git config --global user.name "Alice"; git config --global user.email alice@exemple.test; git config --global init.defaultBranch main; git config --global advice.detachedHead false
git init -q projet; cd projet
for i in 1 2 3 4 5 6 7 8; do echo "ligne $i" >> appli.txt; [ $i -ge 6 ] && echo BOGUE > etat.txt || echo ok > etat.txt; git add .; git commit -q -m "version $i"; done
echo "== annuler un commit publié"; git revert --no-edit HEAD >/dev/null; git log --oneline -1 --format=%s
echo "== retrouver un travail perdu"; git reset -q --hard HEAD~3; git log -1 --format=%s
git reset -q --hard "HEAD@{1}"; git log -1 --format=%s
echo "== trouver le commit fautif"; git bisect start HEAD HEAD~8 >/dev/null 2>&1; git bisect run sh -c '! grep -q BOGUE etat.txt' 2>/dev/null | grep "first bad"; git show -s --format=%s refs/bisect/bad; git bisect reset -q 2>/dev/null
echo "== un secret reste dans l'historique"; echo "cle=DEMO-1234" > secret.env; git add .; git commit -q -m "ajout"; git rm -q secret.env; git commit -q -m "retrait"
ls secret.env 2>&1 | tail -1; git log --all --format=%s -S "DEMO-1234"
echo "== signature"; ssh-keygen -q -t ecdsa -b 384 -N '' -f ~/cle_git; echo "alice@exemple.test $(cat ~/cle_git.pub)" > ~/signataires
git config gpg.format ssh; git config user.signingkey ~/cle_git.pub; git config gpg.ssh.allowedSignersFile ~/signataires
git commit -q -S --allow-empty -m "signé"; git log -1 --format='%G? %GS'
echo "== crochet qui bloque les secrets"; printf '#!/bin/sh\nif git diff --cached | grep -qE "^\\+.*(cle|motdepasse)="; then echo "REFUS : secret probable"; exit 1; fi\n' > .git/hooks/pre-commit; chmod +x .git/hooks/pre-commit
echo "motdepasse=x" > conf; git add conf; git commit -m essai 2>&1 | tail -1
```
```bash
bash git.sh
```
**Résultat obtenu lors de l'essai** (l'identifiant du commit varie)
```text
== annuler un commit publié
Revert "version 8"
== retrouver un travail perdu
version 6
Revert "version 8"
== trouver le commit fautif
06254635f30e98c792a5bdba041f76f0f3cdd06a is the first bad commit
bisect found first bad commit
version 6
== un secret reste dans l'historique
ls: cannot access 'secret.env': No such file or directory
retrait
ajout
== signature
G alice@exemple.test
== crochet qui bloque les secrets
REFUS : secret probable
```
**Questions**
1. Le fichier `secret.env` n'existe plus. Le secret est-il effacé ?
2. Comment `bisect` a-t-il su quels commits étaient mauvais ?
3. Pourquoi `revert` plutôt que `reset` pour la version 8 ?

*Réponses :* 1. Non : `git log -S` le retrouve dans deux commits. 2. Grâce à la commande de test, qui échoue quand `BOGUE` est présent. 3. `revert` n'efface rien : sûr même si le commit a été partagé.

### Exercice 2 : l'équipe, le serveur et les accidents
Un dépôt central qui refuse les secrets et la réécriture de `main`, deux personnes, un conflit et un secret à effacer. Installer aussi `git-filter-repo`, puis couper le réseau.

**`atelier.sh`**
```bash
git config --global user.name "Alice"; git config --global user.email alice@exemple.test; git config --global init.defaultBranch main; git config --global advice.detachedHead false; git config --global core.editor true; git config --global advice.forceDeleteBranch false
echo "=== 1. Les objets"
git init -q objets; cd objets; echo "bonjour" > a.txt; cp a.txt copie.txt; git add .
printf 'blob 8\0bonjour\n' | sha1sum | cut -c1-40; git hash-object a.txt; git commit -qm "un"; echo "objets : $(git count-objects | cut -d' ' -f1) (deux fichiers identiques)"
git cat-file -p HEAD | grep tree; git cat-file -p 'HEAD^{tree}'; echo "travail non commité" > perdu.txt; git add perdu.txt; git reset -q --hard
echo "retrouvé : $(git show $(git fsck --lost-found 2>/dev/null | awk '/dangling blob/{print $3}'))"; cd ..

echo "=== 2. Le serveur : un dépôt nu et son crochet"
git init -q --bare central.git
cat > central.git/hooks/pre-receive <<'H'
#!/bin/sh
# refuse : effacement ou réécriture de main, secret dans un commit nouveau
zero=0000000000000000000000000000000000000000
while read vieux neuf ref; do
  if [ "$ref" = refs/heads/main ] && [ "$vieux" != $zero ]; then
    [ "$neuf" = $zero ] && echo "REFUS : main ne s'efface pas" && exit 1
    git merge-base --is-ancestor $vieux $neuf || { echo "REFUS : main ne se réécrit pas"; exit 1; }
  fi
  [ "$neuf" = $zero ] && continue
  for c in $(git rev-list $neuf --not --all); do
    git show --format= $c | grep -qE '^\+.*(motdepasse|cle_api) *=' && echo "REFUS : secret probable dans $(git show -s --format=%s $c)" && exit 1
  done
done
exit 0
H
chmod +x central.git/hooks/pre-receive
git clone -q central.git alice 2>/dev/null; cd alice; printf 'port=80\nnom=site\n' > conf; git add .; git commit -qm "base"; git push -q origin main; git clone -q ../central.git ../bob
echo "motdepasse=x" > s.env; git add .; git commit -qm "essai"; git push origin main 2>&1 | grep -o 'REFUS.*'; git reset -q --hard HEAD~1
git commit -q --amend -m "base réécrite"; git push --force origin main 2>&1 | grep -o 'REFUS.*'; git reset -q --hard origin/main

echo "=== 3. Ranger ses commits avant de partager"
git switch -qc recherche; echo "recherche" > r.py; git add .; git commit -qm "Ajoute la recherche"; echo "tri" > t.py; git add .; git commit -qm "Ajoute le tri"
echo "recherche corrigée" > r.py; git commit -qa --fixup ':/Ajoute la recherche'; git log --format='  avant : %s' main..; git rebase -q -i --autosquash main; git log --format='  après : %s' main..; cat r.py

echo "=== 4. --force-with-lease protège le travail de l'autre"
git push -q -u origin recherche; (cd ../bob; git fetch -q; git switch -q recherche; echo bob > b.py; git add .; git commit -qm "Travail de Bob"; git push -q)
git commit -q --amend -m "Ajoute le tri (mieux)"; git push --force-with-lease 2>&1 | grep -o 'rejected.*'
git fetch -q; echo "après un simple fetch : $(git push --dry-run --force-with-lease 2>&1 | grep -o 'forced update\|rejected.*')"; echo "avec --force-if-includes : $(git push --dry-run --force-with-lease --force-if-includes 2>&1 | grep -o 'forced update\|rejected].*')"

echo "=== 5. Conflit, puis rerere qui s'en souvient"
git switch -q main; git config rerere.enabled true; git config merge.conflictStyle zdiff3
git switch -qc port; sed -i 's/80/8080/' conf; git commit -qam "Port 8080"; git switch -q main; sed -i 's/80/443/' conf; git commit -qam "Port 443"
git merge port 2>&1 | grep CONFLICT; cat conf; printf 'port=8443\nnom=site\n' > conf; git add .; git commit -qm "Fusion"; git reset -q --hard HEAD~1
git merge port 2>&1 | grep -i resolu; head -1 conf; git commit -qam "Fusion"

echo "=== 6. Deux dossiers de travail, un seul dépôt"
git worktree add -q ../urgence -b correctif main; git worktree list | sed 's/.*lab//' ; git -C ../urgence switch main 2>&1 | grep -o "'main' is already.*worktree"; git worktree remove ../urgence

echo "=== 7. Retirer un secret de tout l'historique"
cd ..; git clone -q --no-local alice propre; cd propre; echo "cle_api=DEMO-9876" > k; git add k; git commit -qm "oups"; git rm -q k; git commit -qm "retrait"; echo "avant : $(git log --all --oneline -S DEMO-9876 | wc -l) commits"
echo 'DEMO-9876==>EFFACE' > ../remplace.txt; git filter-repo --force --quiet --replace-text ../remplace.txt >/dev/null 2>&1; echo "après : $(git log --all --oneline -S DEMO-9876 | wc -l) commits ; distants restants : $(git remote | wc -l)"

echo "=== 8. Transporter sans réseau"
git bundle create -q ../depot.bundle --all; git bundle verify ../depot.bundle 2>&1 | tail -1; git clone -q ../depot.bundle ../hors_ligne 2>/dev/null; echo "commits : $(git rev-list --count HEAD) ici, $(git -C ../hors_ligne rev-list --count HEAD) là-bas"
```
```bash
bash atelier.sh      # dans ~/lab ; change la configuration globale de Git de la machine de test
```
**Résultat obtenu lors de l'essai** (Git 2.47.3 ; les empreintes de commits varient)
```text
=== 1. Les objets
1cd909e05d33f0f6bc4ea1caf19b5749b434ceb3
1cd909e05d33f0f6bc4ea1caf19b5749b434ceb3
objets : 3 (deux fichiers identiques)
tree 6487fad41a6e1f06a8421905d587d86d37ac7528
100644 blob 1cd909e05d33f0f6bc4ea1caf19b5749b434ceb3	a.txt
100644 blob 1cd909e05d33f0f6bc4ea1caf19b5749b434ceb3	copie.txt
retrouvé : travail non commité
=== 2. Le serveur : un dépôt nu et son crochet
REFUS : secret probable dans essai
REFUS : main ne se réécrit pas
=== 3. Ranger ses commits avant de partager
  avant : fixup! Ajoute la recherche
  avant : Ajoute le tri
  avant : Ajoute la recherche
  après : Ajoute le tri
  après : Ajoute la recherche
recherche corrigée
=== 4. --force-with-lease protège le travail de l'autre
rejected]        recherche -> recherche (stale info)
après un simple fetch : forced update
avec --force-if-includes : rejected]        recherche -> recherche (remote ref updated since checkout)
=== 5. Conflit, puis rerere qui s'en souvient
CONFLICT (content): Merge conflict in conf
<<<<<<< HEAD
port=443
||||||| 2d2b3ac
port=80
=======
port=8080
>>>>>>> port
nom=site
Recorded resolution for 'conf'.
Resolved 'conf' using previous resolution.
port=8443
=== 6. Deux dossiers de travail, un seul dépôt
/alice    f0e9933 [main]
/urgence  f0e9933 [correctif]
'main' is already used by worktree
=== 7. Retirer un secret de tout l'historique
avant : 2 commits
après : 0 commits ; distants restants : 0
=== 8. Transporter sans réseau
The bundle uses this hash algorithm: sha1
commits : 6 ici, 6 là-bas
```
**Questions**
1. L'empreinte calculée par `sha1sum` est celle de Git. Qu'a-t-on ajouté devant le contenu ?
2. `perdu.txt` n'a jamais été commité. Pourquoi est-il retrouvé ?
3. Après `git fetch`, `--force-with-lease` accepte d'écraser le travail de Bob. Pourquoi ?
4. Au second essai de fusion, le port 8443 apparaît tout seul. D'où vient-il ?
5. Le secret est effacé du clone. Est-ce fini ?

*Réponses :* 1. Le type et la taille : `blob 8` puis un octet nul. 2. `git add` avait déjà créé l'objet. 3. La référence locale du distant est à jour : la protection croit que vous avez vu ce travail. 4. De `rerere`, qui a retenu la première solution. 5. Non : il faut changer le secret, renvoyer l'historique et faire recloner tout le monde.

## Fiches liées
- [[Gestion_des_secrets_dans_le_code]]
- [[Signer_sous_Linux_Git_et_conteneurs]]
- [[Revue_de_code_securite]]
- [[Bases_de_Bash]]
- [[Guide_OpenSSH]]
- [[Guide_Ansible]]
- [[Guide_Vim]]

## Sources
- [S1] *git-restore*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/git-restore
- [S2] *git-reset*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/git-reset
- [S3] *git-revert*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/git-revert
- [S4] *git-reflog*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/git-reflog
- [S5] *git-bisect*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/git-bisect
- [S6] *gitignore*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/gitignore
- [S7] *git-config*, Git, version page consultée, 2026-12-26 — https://git-scm.com/docs/git-config
- [S8] *Removing sensitive data from a repository*, GitHub Docs, version page consultée, 2026-12-26 — https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
- [S9] *Pro Git - Git Objects*, Git, version page consultée, 2026-12-27 — https://git-scm.com/book/en/v2/Git-Internals-Git-Objects
- [S10] *git-gc*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-gc
- [S11] *git-fsck*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-fsck
- [S12] *git-range-diff*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-range-diff
- [S13] *git-rebase*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-rebase
- [S14] *git-push*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-push
- [S15] *git-rerere*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-rerere
- [S16] *githooks*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/githooks
- [S17] *git-receive-pack*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-receive-pack
- [S18] *gitattributes*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/gitattributes
- [S19] *git-worktree*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-worktree
- [S20] *git-clone*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-clone
- [S21] *git-sparse-checkout*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-sparse-checkout
- [S22] *git-bundle*, Git, version page consultée, 2026-12-27 — https://git-scm.com/docs/git-bundle
- [S23] *git-filter-repo - README*, git-filter-repo, version page consultée, 2026-12-27 — https://raw.githubusercontent.com/newren/git-filter-repo/main/README.md
