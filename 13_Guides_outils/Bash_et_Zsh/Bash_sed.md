---
id: SAV-13-071
titre: "Bash - modifier du texte avec sed"
domaine: 13_Guides_outils
sous_domaine: Bash_et_Zsh
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "sed(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/sed/sed.1.en.html
  - titre: "sed(1)"
    organisme: FreeBSD
    version: "page consultée"
    date: 2026-12-29
    url: https://man.freebsd.org/cgi/man.cgi?query=sed&sektion=1
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bash : modifier du texte avec sed

## L'essentiel en 3 lignes
- `sed` lit un fichier ligne par ligne, applique une commande et **affiche le résultat**. Le fichier d'origine ne change pas, sauf avec `-i`.
- La commande la plus utile est `s/ancien/nouveau/g`. On peut la limiter à une ligne, à un motif ou à un bloc.
- Toujours regarder le résultat **sans** `-i`, puis faire une copie : `sed -i.bak`.

## Fonctionnement
### Une commande, en trois parties
```text
sed  '/^\[base\]/,/^$/   s/port=.*/port=5433/   '  fichier
      └── adresse ──┘    └──── commande ────┘
      sur quelles lignes ?   que faire ?
```
Sans adresse, la commande s'applique à **toutes** les lignes.

### Ce que fait `sed` pour chaque ligne
1. Lire la ligne, sans son retour à la ligne.
2. Exécuter les commandes, dans l'ordre.
3. Afficher la ligne, **sauf avec `-n`**.

`sed` ne voit donc qu'**une ligne à la fois** : il faut le lui demander pour en réunir plusieurs.

### Les adresses
| Adresse | Lignes visées |
|---|---|
| `2` | La 2e |
| `2,5` | De la 2e à la 5e |
| `$` | La dernière |
| `2~4` | La 2e, puis une sur 4 (GNU) |
| `/motif/` | Celles qui contiennent le motif |
| `/début/,/fin/` | Un bloc, bornes comprises |
| `/motif/,+3` | La ligne trouvée et les 3 suivantes (GNU) |
| `0,/motif/` | Du début à la **première** occurrence (GNU) |
| `/motif/!` | Toutes les **autres** |
| `/motif/I` | Sans tenir compte des majuscules (GNU) |

## Aide-mémoire
### Remplacer : `s`
| Besoin | Commande | Résultat obtenu |
|---|---|---|
| Première occurrence de chaque ligne | `echo aaa \| sed 's/a/b/'` | `baa` |
| Toutes | `sed 's/a/b/g'` | `bbb` |
| La 2e seulement | `sed 's/a/b/2'` | `aba` |
| À partir de la 2e | `sed 's/a/b/2g'` | `abb` |
| Sans tenir compte des majuscules | `sed 's/port/x/Ig'` | `Port port` devient `x x` |
| Un chemin, sans tout protéger | `sed 's\|/var/www/html\|/srv/web\|'` | Tout caractère peut séparer |
| Reprendre ce qui est trouvé | `sed -E 's/[0-9]+/<&>/'` | `port=80` devient `port=<80>` |
| Reprendre des morceaux | `sed -E 's/(\w+) (\w+)/\2 \1/'` | `Ada Lovelace` devient `Lovelace Ada` |
| En majuscules (GNU) | `sed -E 's/.*/\U&/'` | `ADA LOVELACE` |
| Afficher seulement les lignes changées | `sed -n 's/^port=//p'` | `80`, `5432` |

`-E` active les expressions étendues : `( )`, `+`, `?` et `|` sans barre oblique inverse. Les motifs s'écrivent comme dans [[Bash_grep]].

### Afficher, supprimer, ajouter
| Besoin | Commande |
|---|---|
| La ligne 12 | `sed -n 12p f` |
| Les lignes 10 à 20 | `sed -n 10,20p f` |
| Un bloc entre deux motifs | `sed -n '/\[base\]/,/^$/p' f` |
| Les 3 premières lignes | `sed 3q f` |
| Le numéro des lignes trouvées | `sed -n '/port/=' f` |
| Supprimer des lignes | `sed '/^#/d' f` |
| Supprimer commentaires et lignes vides | `sed '/^#/d; /^$/d' f` |
| Garder seulement les lignes trouvées | `sed '/^port/!d' f` |
| Ajouter **après** | `sed '/hote=bd/a timeout=30' f` |
| Ajouter **avant** | `sed '/\[base\]/i ; ajout' f` |
| Remplacer toute la ligne | `sed '2c port=81' f` |
| Remplacer dans un bloc seulement | `sed '/\[base\]/,/^$/ s/port=.*/port=5433/' f` |
| Remplacer la première occurrence du fichier | `sed '0,/port=/ s/port=.*/port=8080/' f` |

### Nettoyer
| Besoin | Commande |
|---|---|
| Espaces en fin de ligne | `sed 's/\s*$//' f` |
| Fins de ligne Windows | `sed 's/\r$//' f` |
| Joindre les lignes deux par deux | `sed 'N;s/\n/ + /' f` |
| Tout sur une ligne, avec des virgules | `paste -sd, f` : plus simple que `sed ':a;N;$!ba;s/\n/,/g'` |
| Inverser l'ordre des lignes | `tac f` : plus simple que `sed '1!G;h;$!d'` |
| Changer des caractères un à un | `sed 'y/abc/ABC/' f`, ou `tr abc ABC < f` |
| Balises d'une ligne | `sed 's/<[^>]*>//g' f` |
| Voir les caractères cachés | `sed -n l f` : `\r$` trahit un fichier Windows |

### Écrire dans le fichier
| Commande | Effet |
|---|---|
| `sed -i.bak '…' f` | Modifie `f`, garde `f.bak` |
| `sed -i '…' f` | Modifie sans copie |
| `sed -i --follow-symlinks '…' lien` | Modifie le fichier **visé** par le lien |
| `sed '…' f > f` | **Vide le fichier** : le shell l'efface avant que `sed` ne le lise |

**Piège du lien.** `sed -i` écrit un nouveau fichier et le met à la place de l'ancien. Si `f` est un lien symbolique, le lien est **remplacé par un fichier ordinaire** : c'est ce qui s'est passé à l'essai.

### Plusieurs commandes
| Écriture | Usage |
|---|---|
| `sed 'cmd1; cmd2' f` | Deux commandes |
| `sed -e 'cmd1' -e 'cmd2' f` | Idem |
| `sed '/motif/{cmd1;cmd2}' f` | Deux commandes sur les lignes trouvées |
| `sed -f regles.sed f` | Commandes dans un fichier |
| `sed --debug -n 2p f` | Voir comment `sed` comprend la commande (GNU) |
| `sed --sandbox '…' f` | Interdit de lire, d'écrire ou d'exécuter autre chose (GNU) |

### GNU ou BSD ?

**Légende** : ✅ oui · ⚠️ en partie ou sous condition

| | GNU (Linux) | BSD et macOS |
|---|---|---|
| Modifier sans copie | `sed -i '…' f` | `sed -i '' '…' f` : l'argument est obligatoire [S2] |
| Avec copie | `sed -i.bak '…' f` | `sed -i.bak '…' f` : **marche partout** |
| `2~4`, `0,/x/`, `\U`, `I` | ✅ Oui | ⚠️ Non, ou selon la version |
| `a texte` sur une ligne | ✅ Oui | ⚠️ Selon la version |

## Cas d'usage commentés
### Changer une valeur de configuration, qu'elle soit commentée ou non
```bash
sed -i.bak -E 's|^#?PermitRootLogin .*|PermitRootLogin no|' sshd_config
diff sshd_config.bak sshd_config
```
| Morceau | Rôle |
|---|---|
| `^#?` | Au début de la ligne, avec ou sans dièse |
| `.*` | Toute l'ancienne valeur |
| Les barres verticales | Séparateur, pour ne pas gêner les `/` |

Si la ligne **n'existe pas**, `sed` ne fait rien et ne le dit pas. L'exercice traite ce cas. Pour OpenSSH, valider ensuite avec `sshd -t`.

### Mettre une variable dans la commande
```bash
sed "s|@@HOTE@@|$hote|" modele.conf        # guillemets doubles, pour la variable
```
| Valeur de `$hote` | Ce qui arrive |
|---|---|
| `web.lab` | Correct |
| `a/b`, avec le séparateur `/` | Erreur : `unknown option to 's'` |
| `a&b` | `&` est remplacé par le texte trouvé : résultat faux, **sans erreur** |

Pour une valeur que l'on ne maîtrise pas, la protéger d'abord :
```bash
v=$(printf '%s' "$hote" | sed 's/[&|\]/\\&/g')
sed "s|@@HOTE@@|$v|" modele.conf
```
Pour un vrai modèle de fichier, `envsubst` ou Ansible ([[Guide_Ansible]]) sont plus sûrs.

### Quand prendre autre chose
| Besoin | Outil |
|---|---|
| Des colonnes, des calculs | `awk` |
| Du JSON | `jq` |
| Du YAML, du XML | Un outil du format, jamais `sed` |
| Beaucoup de serveurs | Ansible |
| Une modification à la main | [[Guide_Vim]] : `:%s/a/b/g` s'écrit pareil |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `unterminated 's' command` | Dernier `/` oublié | `s/a/b/` |
| `unknown option to 's'` | Un `/` dans le texte | Autre séparateur |
| `+` ou `( )` sans effet | Expression de base | `-E` |
| Toute la ligne disparaît avec `<.*>` | `.*` prend **le plus possible** | `<[^>]*>` |
| Rien ne change | Le motif ne correspond pas | Le tester avec `grep -E` |
| Lignes affichées deux fois | `p` sans `-n` | `sed -n '…p'` |
| Fichier vide | `sed … f > f` | `sed -i.bak` |
| Le lien symbolique est cassé | `sed -i` sur un lien | `--follow-symlinks` |
| `invalid command code` sur macOS | `-i` sans argument | `-i ''` ou `-i.bak` |

## Risques et attaques
- **Configuration cassée à distance** : une faute dans `sshd_config` suivie d'un redémarrage ferme la porte. Valider, et garder une session ouverte.
- **Valeur non protégée** : avec GNU `sed`, la commande `e` et l'option `e` de `s` **lancent un programme**. Une saisie placée dans la commande peut donc exécuter du code. Parade : `--sandbox`.
- **`sudo sed`** : autoriser `sed` en root revient à donner tous les droits d'écriture. Ne pas le mettre dans `sudoers`.
- **Traces effacées** : `sed -i '/adresse/d'` suffit à retirer une ligne d'un journal local. D'où l'envoi vers un serveur central.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et conserver les journaux des composants importants (mesure 36) | Essentiel | Recommandation | [S3] |
| Essai sans `-i`, puis copie avec `-i.bak` | Essentiel | Avis | — |
| Contrôle du service avant relance : `sshd -t`, `nginx -t` | Essentiel | Avis | — |
| `--sandbox` dans un script qui traite une saisie | Renforcé | Avis | — |
| Outil de gestion de configuration au-delà de quelques serveurs | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les commandes ont été exécutées avec GNU sed 4.9 (Debian 13) [S1]. **À VÉRIFIER** : le comportement sous macOS, donné d'après le manuel de FreeBSD.

## Exercice pratique en lab isolé
> Lab isolé uniquement : le fichier est une copie d'exemple, dans un dossier temporaire. Ne pas l'essayer sur le vrai `sshd_config`.

But : écrire une petite fonction qui règle une valeur, que la ligne soit présente, commentée ou absente, et que l'on peut relancer sans dégât.
```bash
# durcir.sh : modifier un fichier de configuration sans l'ouvrir
cd "$(mktemp -d)"; cat > sshd_config <<'C'
# Exemple
#Port 22
PermitRootLogin yes
#PasswordAuthentication yes
X11Forwarding yes
Match User sauvegarde
    PasswordAuthentication yes
C
regler() { # regler CLE VALEUR FICHIER : remplace la ligne, commentée ou non, sinon l'ajoute avant « Match »
  if grep -qE "^#?$1 " "$3"; then sed -i -E "s|^#?$1 .*|$1 $2|" "$3"
  elif grep -q '^Match ' "$3"; then sed -i "0,/^Match /s//$1 $2\n&/" "$3"
  else echo "$1 $2" >> "$3"; fi; }
cp -p sshd_config sshd_config.orig
regler PermitRootLogin no sshd_config
regler PasswordAuthentication no sshd_config
regler X11Forwarding no sshd_config
regler MaxAuthTries 3 sshd_config
echo "== différences"; diff sshd_config.orig sshd_config
echo "== une seconde fois : rien ne doit changer"; cp sshd_config avant; regler MaxAuthTries 3 sshd_config; cmp avant sshd_config && echo identique
echo "== sans les commentaires"; sed '/^#/d;/^$/d' sshd_config
```
**Résultat obtenu lors de l'essai** (Debian 13, GNU sed 4.9)
```text
== différences
3,5c3,6
< PermitRootLogin yes
< #PasswordAuthentication yes
< X11Forwarding yes
---
> PermitRootLogin no
> PasswordAuthentication no
> X11Forwarding no
> MaxAuthTries 3
== une seconde fois : rien ne doit changer
identique
== sans les commentaires
PermitRootLogin no
PasswordAuthentication no
X11Forwarding no
MaxAuthTries 3
Match User sauvegarde
    PasswordAuthentication yes
```

**Questions**
1. Pourquoi `MaxAuthTries` est-il ajouté **avant** `Match` ?
2. La ligne `PasswordAuthentication yes` du bloc `Match` n'a pas changé. Pourquoi ?
3. À quoi sert la seconde exécution ?

*Réponses :*
1. Dans `sshd_config`, tout ce qui suit `Match` ne vaut que pour ce bloc.
2. Elle commence par des espaces : `^#?` ne la trouve pas. Ici c'est voulu, mais il faut **le savoir** : ce compte garde le mot de passe.
3. À prouver que relancer le script ne change plus rien. On parle d'un script **idempotent**.

## Fiches liées
- [[Bash_et_Zsh_les_bases]]
- [[Bash_grep]]
- [[Bash_cp_mv_rm]]
- [[Guide_Vim]]
- [[SSH_securise]]
- [[Guide_Ansible]]
- [[PowerShell_texte_et_expressions_regulieres]]
- [[Bash_find_et_xargs]]
- [[Bash_awk]]
- [[Bash_cut_sort_uniq_tr]]

## Sources
- [S1] *sed(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/sed/sed.1.en.html
- [S2] *sed(1)*, FreeBSD, version page consultée, 2026-12-29 — https://man.freebsd.org/cgi/man.cgi?query=sed&sektion=1
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
