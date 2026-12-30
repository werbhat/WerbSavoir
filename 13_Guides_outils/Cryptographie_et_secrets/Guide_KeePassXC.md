---
id: SAV-13-027
titre: "KeePassXC - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Cryptographie_et_secrets
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "KeePassXC - User Guide"
    organisme: KeePassXC
    version: "page consultée"
    date: 2026-12-26
    url: https://keepassxc.org/docs/KeePassXC_UserGuide
  - titre: "KeePassXC - Documentation and FAQ"
    organisme: KeePassXC
    version: "page consultée"
    date: 2026-12-26
    url: https://keepassxc.org/docs/
  - titre: "keepassxc-cli - manuel"
    organisme: KeePassXC
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/keepassxreboot/keepassxc/blob/develop/docs/man/keepassxc-cli.1.adoc
  - titre: "KeePassXC - Download"
    organisme: KeePassXC
    version: "2.8.0"
    date: 2026-12-26
    url: https://keepassxc.org/download/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# KeePassXC : guide et aide-mémoire

## L'essentiel en 3 lignes
- KeePassXC range vos mots de passe dans **un seul fichier chiffré**, sur votre machine, sans compte ni serveur.
- Un seul secret à retenir : la **phrase de passe** du coffre. Perdue, rien ne permet d'ouvrir le fichier.
- Le fichier se copie comme un document : **sauvegardez-le**, et sauvegardez à part le fichier clé.

## Fonctionnement
### Est-ce le bon outil ?
| Besoin | KeePassXC |
|---|---|
| Une personne, un ou deux postes | **Très adapté** |
| Sans Internet, salle isolée | **Très adapté** |
| Petite équipe | Possible avec *KeeShare* |
| Grande équipe, droits fins, journal des accès | Plutôt un serveur dédié : [[Gestionnaire_de_mots_de_passe]] |

Version : **2.8.0** [S4]. Un audit externe, terminé le 19/01/2023, est publié ; le projet rappelle qu'il ne vaut que pour le code examiné [S2].

### Les éléments du coffre
| Élément | Rôle |
|---|---|
| Fichier `.kdbx` | Le coffre chiffré |
| Phrase de passe | Ce que l'on **sait** |
| Fichier clé `.keyx` | Ce que l'on **possède** ; facultatif |
| Clé matérielle (YubiKey, OnlyKey) | Idem, plus solide [S2] |
| Fonction de dérivation | Rend chaque essai **lent** pour un attaquant |

### Choisir la dérivation
| Fonction [S1] | Avis du projet |
|---|---|
| **Argon2id** | Conseillé : résiste aux cartes graphiques et aux mesures de temps |
| Argon2d | Le plus compatible avec les autres logiciels KeePass |
| AES-KDF | Ancien ; résiste moins aux cartes graphiques |

Régler le temps d'ouverture sur **une seconde** [S1]. Un téléphone sera deux à quatre fois plus lent [S1].

**Attention, constaté dans l'exercice** : un coffre créé par la **ligne de commande** (2.7.10) utilise **AES-KDF**, pas Argon2. Le corriger ensuite dans l'interface : *Base de données › Paramètres › Sécurité › Chiffrement*.

## Aide-mémoire : bien démarrer
1. Créer la base, choisir Argon2id et une seconde.
2. Phrase de passe : cinq mots tirés **au hasard** ou plus, voir [[Mots_de_passe_et_phrases_de_passe]].
3. L'écrire sur papier, dans un lieu sûr, le temps de la retenir.
4. Ajouter un fichier clé si le coffre passe par un service en ligne.
5. Réglages : verrouillage après inactivité et à la mise en veille.
6. **Tester la restauration** avant d'y mettre le premier vrai mot de passe.

### Où ranger quoi
| Objet | Emplacement |
|---|---|
| Coffre | Poste, plus une copie hors ligne |
| Fichier clé | Clé USB, **jamais** à côté du coffre [S2] |
| Copie du fichier clé | Second lieu : sans lui, le coffre est perdu [S2] |
| Phrase de passe de secours | Enveloppe fermée, coffre physique |

Le projet juge acceptable de poser le `.kdbx` dans un service en ligne, car le fichier est toujours chiffré [S1]. Dans ce cas, **ne pas** y mettre aussi le fichier clé [S2].

### Raccourcis
| Raccourci | Effet |
|---|---|
| `Ctrl+B` | Copier l'identifiant |
| `Ctrl+C` | Copier le mot de passe |
| `Ctrl+T` | Copier le code à usage unique |
| `Ctrl+U` | Ouvrir l'adresse |
| `Ctrl+L` | Verrouiller |
| `Ctrl+F` | Chercher |

À contrôler dans votre version : *Outils › Paramètres › Raccourcis*.

### Fonctions utiles
| Fonction | Conseil |
|---|---|
| Extension de navigateur | Pratique : ne remplit que sur la **bonne adresse**, donc aide contre le hameçonnage |
| Codes à usage unique (TOTP) | Mot de passe et code dans le même coffre : ce n'est plus vraiment deux facteurs. Séparer pour les comptes sensibles |
| *Passkeys* | Gérées par l'extension [S1] |
| Agent SSH | La clé n'est chargée que coffre ouvert [S1] |
| *Rapports de base de données* | Mots de passe faibles, réutilisés, expirés |
| *KeeShare* | Partage d'un groupe entre plusieurs coffres [S1] |
| Copie avant enregistrement | À activer : garde la version précédente [S1] |

## Aide-mémoire : ligne de commande
| Besoin | Commande |
|---|---|
| Créer, avec fichier clé | `keepassxc-cli db-create -p --set-key-file coffre.keyx coffre.kdbx` |
| Lister | `keepassxc-cli ls -R -f -k coffre.keyx coffre.kdbx` |
| Ajouter avec mot de passe produit | `keepassxc-cli add -k coffre.keyx -g -L 24 -l -U -n -u admin coffre.kdbx Serveurs/pare-feu` |
| Afficher un champ | `keepassxc-cli show -k coffre.keyx -s -a Password coffre.kdbx Serveurs/pare-feu` |
| Copier 15 secondes | `keepassxc-cli clip -k coffre.keyx coffre.kdbx Serveurs/pare-feu 15` |
| Mot de passe seul | `keepassxc-cli generate -L 24 -l -U -n -s` |
| Phrase de passe, mots **anglais** par défaut | `keepassxc-cli diceware -W 6` |
| Estimer la solidité | `keepassxc-cli estimate` |
| Chercher les fuites, hors ligne | `keepassxc-cli analyze -H liste_hibp.txt coffre.kdbx` [S3] |
| Fusionner deux copies | `keepassxc-cli merge -s coffre.kdbx copie.kdbx` [S3] |
| État du coffre | `keepassxc-cli db-info coffre.kdbx` |

`merge` **modifie le premier fichier** [S3] : en garder une copie. `export` écrit tous les mots de passe **en clair** : seulement pour changer d'outil, sur un support chiffré, puis effacer.

### Dépannage
| Situation | Solution |
|---|---|
| « Identifiants invalides » alors que la phrase est bonne | Fichier clé absent ou **modifié** |
| Deux versions après synchronisation | *Base de données › Fusionner* |
| Phrase de passe oubliée | Aucun recours : c'est voulu |
| Ouverture très lente sur téléphone | Réduire un peu le temps de dérivation |
| Mot de passe écrasé par erreur | Onglet *Historique* de l'entrée [S1] |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Phrase de passe faible | Coffre copié puis ouvert par essais | Cinq mots au hasard, Argon2 |
| Coffre non sauvegardé | **Tout** est perdu | Deux copies, restauration testée |
| Fichier clé rangé avec le coffre | Protection annulée | Supports séparés |
| Poste infecté, coffre ouvert | Mots de passe lus | Verrouillage automatique, poste à jour |
| Faux site de téléchargement | Logiciel piégé | Site officiel, signature vérifiée |
| Presse-papiers | Lu par un autre programme | Effacement automatique |
| Départ du seul détenteur | Accès perdus | Enveloppe scellée, second détenteur |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Un mot de passe différent par service, produit au hasard | Essentiel | Avis | — |
| Dérivation Argon2id, une seconde au moins | Essentiel | Recommandation | [S1] |
| Fichier clé conservé séparément du coffre, avec une copie | Renforcé | Recommandation | [S2] |
| Coffre sauvegardé, restauration testée | Essentiel | Avis | [S1] |
| Verrouillage automatique | Essentiel | Avis | — |
| Second détenteur désigné pour un coffre professionnel | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, avec un coffre **fictif**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y keepassxc-minimal
mkdir -p ~/lab && cd ~/lab
```

**`coffre.sh`**
```bash
#!/usr/bin/env bash
# coffre.sh : crée un coffre de test, deux entrées, une copie, et vérifie la restauration
set -e
K=keepassxc-cli; M='phrase de test pour le lab uniquement'
rm -f lab.kdbx copie.kdbx lab.keyx
printf '%s\n%s\n' "$M" "$M" | $K db-create -q -p --set-key-file lab.keyx -t 500 lab.kdbx
O="-q -k lab.keyx lab.kdbx"
echo "$M" | $K mkdir $O Serveurs
echo "$M" | $K add -q -k lab.keyx -g -L 24 -l -U -n -u admin --url https://192.0.2.10 lab.kdbx Serveurs/pare-feu
printf '%s\n%s\n' "$M" "azerty123" | $K add -q -k lab.keyx -p -u test lab.kdbx Serveurs/ancien
echo "== Contenu";            echo "$M" | $K ls -R -f $O
echo "== Protection";         echo "$M" | $K db-info $O | grep -E "Cipher|KDF|Chiffrement|entries"
echo "== Longueur du mot de passe produit"; echo "$M" | $K show -q -k lab.keyx -s -a Password lab.kdbx Serveurs/pare-feu | tr -d '\n' | wc -c
echo "== Sans le fichier clé"; echo "$M" | $K ls -q lab.kdbx || echo "refus, code $?"
echo "== Copie relue ailleurs"; cp lab.kdbx copie.kdbx; echo "$M" | $K ls -q -k lab.keyx copie.kdbx Serveurs
echo "== Solidité estimée"
for p in "azerty123" "Printemps2026!" "correct cheval pile agrafe"; do printf '%-28s ' "$p"; $K estimate "$p" | grep -oE 'Entropy [0-9.]+' ; done
echo "== Fuites connues, hors ligne"
printf 'azerty123' | sha1sum | cut -d' ' -f1 | tr a-f A-F | sed 's/$/:42/' > fuites.txt
echo "$M" | $K analyze -q -k lab.keyx -H fuites.txt lab.kdbx
```

```bash
bash coffre.sh 2>/dev/null
```

Résultat obtenu :
```text
== Contenu
Serveurs/
Serveurs/pare-feu
Serveurs/ancien
== Protection
Cipher: AES 256-bit
KDF: AES (41666668 rounds)
Number of entries: 2
Number of expired entries: 0
== Longueur du mot de passe produit
24
== Sans le fichier clé
refus, code 1
== Copie relue ailleurs
pare-feu
ancien
== Solidité estimée
azerty123                    Entropy 12.392
Printemps2026!               Entropy 28.097
correct cheval pile agrafe   Entropy 81.835
== Fuites connues, hors ligne
Evaluating database entries against HIBP file, this will take a while…
Password for 'Serveurs/ancien' has been leaked 42 times!
```

La phrase est écrite dans le script **parce que c'est un lab**. Pour un vrai coffre, elle se tape au clavier et ne figure dans aucun fichier.

**Questions**
1. La bonne phrase est refusée sans `lab.keyx` : quel risque cela crée-t-il pour vous ?
2. `Printemps2026!` contient majuscule, chiffre et symbole. Pourquoi reste-t-il faible ?
3. Quelle ligne montre un réglage à corriger ?

*Réponses :* 1. Perdre ce fichier, c'est perdre le coffre : il faut une copie. 2. Mot du dictionnaire suivi d'une année : une forme prévisible, essayée en premier. 3. `KDF: AES` : passer à Argon2id.

## Fiches liées
- [[Gestionnaire_de_mots_de_passe]]
- [[Mots_de_passe_et_phrases_de_passe]]
- [[Guide_OpenSSH]]
- [[Guide_Vault]]

## Sources
- [S1] *KeePassXC: User Guide*, KeePassXC, version page consultée, 2026-12-26 — https://keepassxc.org/docs/KeePassXC_UserGuide
- [S2] *KeePassXC - Documentation and FAQ*, KeePassXC, version page consultée, 2026-12-26 — https://keepassxc.org/docs/
- [S3] *keepassxc-cli - manuel*, KeePassXC, version page consultée, 2026-12-26 — https://github.com/keepassxreboot/keepassxc/blob/develop/docs/man/keepassxc-cli.1.adoc
- [S4] *KeePassXC - Download*, KeePassXC, version 2.8.0, 2026-12-26 — https://keepassxc.org/download/
