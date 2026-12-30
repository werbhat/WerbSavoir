---
id: SAV-13-056
titre: "GnuPG - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Cryptographie_et_secrets
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-30
sources:
  - titre: "GnuPG - Download et fins de support"
    organisme: GnuPG
    version: "2.5.24 (stable)"
    date: 2026-12-27
    url: https://gnupg.org/download/index.html
  - titre: "GnuPG - OpenPGP key management"
    organisme: GnuPG
    version: "manuel en ligne"
    date: 2026-12-27
    url: https://gnupg.org/documentation/manuals/gnupg/OpenPGP-Key-Management.html
  - titre: "gpg(1)"
    organisme: Debian
    version: "Debian 13, GnuPG 2.4"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/gpg/gpg.1.en.html
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-27
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "Suivi de sécurité - paquet gnupg2"
    organisme: Debian
    version: "page consultée"
    date: 2026-12-27
    url: https://security-tracker.debian.org/tracker/source-package/gnupg2
---
<!-- WerbSavoir – Développé par @WerbHat -->
# GnuPG : guide et aide-mémoire

## L'essentiel en 3 lignes
- GnuPG (`gpg`) sert à **signer** (prouver l'origine) et à **chiffrer** (réserver la lecture) des fichiers et des messages.
- Bonne organisation : une **clé principale** gardée hors ligne, qui ne fait que certifier, et des **sous-clés** d'un an sur le poste.
- Une « bonne signature » ne vaut rien tant qu'on n'a pas comparé l'**empreinte** de la clé par un autre canal.

Le format, la toile de confiance et le choix entre OpenPGP et LibrePGP sont expliqués dans [[OpenPGP_avec_GnuPG]]. Ce guide traite l'**usage quotidien** de l'outil.

## Fonctionnement
### Quelle version ? [S1]
| Branche | Situation au 27/12/2026 |
|---|---|
| **2.5** | Stable, version 2.5.24 |
| **2.4** | Fin de vie chez GnuPG le **30/06/2026** |
| **2.2** | Terminée fin 2024, sauf contrat |
| **1.4** | Ancienne, réservée aux très vieux systèmes |

Debian 13 fournit la **2.4.7** et continue de la corriger elle-même : la version `2.4.7-21+deb13u1` porte des correctifs que GnuPG ne publie plus pour cette branche [S5].

Au 27/12/2026, Debian 13 laisse quatre défauts ouverts, sans avis de sécurité dédié : ils touchent `gpgtar`, `gpgsm`, le démon TPM et l'affichage de certains messages signés (CVE-2026-105712, CVE-2026-57062, CVE-2026-24882, CVE-2025-68972) [S5]. Éviter `gpgtar` sur une archive d'origine inconnue.

### Une clé, plusieurs usages
```text
clé principale [C] ── certifie ──┬─ sous-clé [S] signer       1 an, sur le poste
   (hors ligne)                  ├─ sous-clé [E] chiffrer      1 an, sur le poste
                                 └─ sous-clé [A] authentifier  (SSH), si besoin
```
| Lettre | Usage | Si la clé fuit |
|---|---|---|
| **C** | Certifier : ajouter des sous-clés, prolonger, révoquer, signer les clés des autres | **Identité perdue** : tout recommencer |
| **S** | Signer | On révoque la sous-clé, l'identité reste |
| **E** | Chiffrer | Les anciens messages reçus sont lisibles : garder l'ancienne clé pour relire, en créer une neuve |
| **A** | Ouvrir une session | On révoque la sous-clé |

### Lire `gpg --list-secret-keys`
| Marque | Sens |
|---|---|
| `sec` | Clé principale secrète présente |
| `sec#` | Clé principale secrète **absente** : c'est le but sur un poste |
| `ssb` | Sous-clé secrète présente |
| `ssb>` | Sous-clé secrète sur une **carte** [S3] |

### Les programmes derrière `gpg`
| Programme | Rôle |
|---|---|
| `gpg` | La commande |
| `gpg-agent` | Garde les clés secrètes, retient la phrase de passe un moment |
| `pinentry` | La fenêtre qui demande la phrase de passe |
| `scdaemon` | Les cartes à puce et clés matérielles |
| `dirmngr` | Les accès au réseau (serveurs de clés) |

Durées par défaut relevées avec `gpgconf` : phrase retenue **600 secondes** après le dernier usage, **7 200 secondes** au plus.

### Validité et confiance : deux notions
| | Question | Réglée par |
|---|---|---|
| **Validité** | Cette clé est-elle bien celle d'Alice ? | Ma signature sur sa clé, après contrôle de l'empreinte |
| **Confiance** | Alice vérifie-t-elle sérieusement les clés des autres ? | Mon réglage `trust` |

## Aide-mémoire
### Créer et entretenir
Commandes décrites dans le manuel [S2][S3].

| But | Commande |
|---|---|
| Clé principale, certification seule | `gpg --quick-generate-key "Nom <adresse>" nistp384 cert 2y` |
| Sous-clé de signature | `gpg --quick-add-key <empreinte> nistp384/ecdsa sign 1y` |
| Sous-clé de chiffrement | `gpg --quick-add-key <empreinte> nistp384 encr 1y` |
| Prolonger la clé principale | `gpg --quick-set-expire <empreinte> 2y` |
| Prolonger **toutes les sous-clés** | `gpg --quick-set-expire <empreinte> 1y '*'` |
| Ajouter une adresse | `gpg --quick-add-uid <empreinte> "Nom <autre>"` |
| Retirer une adresse (texte **complet**) | `gpg --quick-revoke-uid <empreinte> "Nom <autre>"` |
| Changer la phrase de passe | `gpg --edit-key <empreinte>` puis `passwd` |
| Certificat de révocation | `gpg --generate-revocation <empreinte>` |

`nistp384` suit le seuil de 384 bits de l'avis de l'ANSSI [S4]. RSA 3072 (`rsa3072`) convient aussi. Le détail est dans [[Tailles_de_cles_et_algorithmes]].

### Que partager, et avec qui ?
> 🔒 **La règle** : on exporte avec `--export`. Toute commande contenant **`secret`** (`--export-secret-keys`, `--export-secret-subkeys`) produit une clé privée : elle ne sert qu'à **sa propre** sauvegarde.

| Fichier | Première ligne | Pour qui ? |
|---|---|---|
| Clé publique | `-----BEGIN PGP PUBLIC KEY BLOCK-----` | Tout le monde, avec l'empreinte par un autre canal |
| Clé privée | `-----BEGIN PGP PRIVATE KEY BLOCK-----` | **Personne** : support hors ligne, chiffré |
| Certificat de révocation (`.rev`) | `:-----BEGIN PGP PUBLIC KEY BLOCK-----` (le `:` évite un import par erreur) | **Personne** avant d'en avoir besoin : qui l'obtient peut annuler votre clé |

Les deux exports portent souvent la même extension `.asc`. Contrôle avant envoi :
```bash
gpg --show-keys --with-colons fichier.asc | head -1 | cut -d: -f1    # pub = publique ; sec = PRIVÉE, ne pas envoyer
```
*Exécuté le 2026-12-30 avec GnuPG 2.4.9, sur des exports texte et binaire.*

- **Quelqu'un doit m'écrire en chiffré** : je lui donne ma clé **publique**. Moi seul peux déchiffrer.
- **Une équipe doit lire le même fichier** : chiffrer pour **plusieurs destinataires** (`-r alice -r bob`), au lieu de partager une clé privée.
- **La clé privée est partie** : publier le certificat de révocation, créer une nouvelle clé et prévenir ses correspondants. Les anciens messages restent lisibles par celui qui a la clé.

### Échanger des clés
| But | Commande |
|---|---|
| Exporter sa clé publique | `gpg --armor --export <empreinte> > moi.asc` |
| Voir une clé **avant** de l'importer | `gpg --show-keys fichier.asc` |
| Importer | `gpg --import fichier.asc` |
| Empreintes, sous-clés comprises | `gpg --list-keys --with-subkey-fingerprint` |
| Signer une clé pour soi seulement | `gpg --quick-lsign-key <empreinte>` |
| Signer une clé, signature publiable | `gpg --quick-sign-key <empreinte>` |
| Mettre à jour les clés connues | `gpg --refresh-keys` |

### Signer et vérifier
| But | Commande |
|---|---|
| Signature à part, lisible | `gpg --armor --detach-sign fichier` |
| Texte signé, toujours lisible | `gpg --clearsign message.txt` |
| Choisir la clé | `gpg --local-user <empreinte> --detach-sign fichier` |
| Vérifier | `gpg --verify fichier.asc fichier` |
| Vérifier **dans un script** | `gpg --status-fd 1 --verify …`, puis lire `GOODSIG` et `VALIDSIG` |

### Chiffrer et déchiffrer
| But | Commande |
|---|---|
| Pour quelqu'un | `gpg --encrypt -r <empreinte> fichier` |
| Pour lui **et pour soi** | `gpg --encrypt -r <lui> -r <moi> fichier` |
| Signer et chiffrer | `gpg --sign --encrypt -r <empreinte> fichier` |
| Par phrase de passe | `gpg --symmetric --cipher-algo AES256 fichier` |
| Cacher le destinataire | `gpg --encrypt --hidden-recipient <empreinte> fichier` |
| Déchiffrer | `gpg --output clair.txt --decrypt fichier.gpg` |

### Sauvegarder
| Quoi | Commande |
|---|---|
| Clé secrète complète (à garder hors ligne) | `gpg --armor --export-secret-keys <empreinte> > principale.asc` |
| Sous-clés seules (pour le poste) | `gpg --armor --export-secret-subkeys <empreinte> > sous-cles.asc` |
| Réglages de confiance | `gpg --export-ownertrust > confiance.txt` |
| Révocation préparée à la création | `~/.gnupg/openpgp-revocs.d/<empreinte>.rev` |

### Dépanner
| But | Commande |
|---|---|
| Relancer l'agent | `gpgconf --kill gpg-agent` |
| Où sont les fichiers ? | `gpgconf --list-dirs` |
| Programmes manquants | `gpgconf --check-programs` |
| Que contient ce fichier ? | `gpg --list-packets fichier.gpg` |

## Cas d'usage commentés
### 1. Mettre la clé principale à l'abri
1. Créer la clé et ses sous-clés sur une machine sans réseau.
2. Exporter la clé complète et la révocation sur **deux** supports chiffrés, rangés en deux lieux.
3. Exporter les **sous-clés seules**, les importer sur le poste.
4. Contrôler l'affichage `sec#`.

Le poste volé ne donne plus l'identité : on révoque les sous-clés depuis la clé principale. L'exercice montre que le poste signe toujours, mais ne peut plus **ajouter** de sous-clé.

### 2. Vérifier un logiciel téléchargé
1. Trouver l'empreinte de l'éditeur sur **un autre** canal que la page de téléchargement.
2. `gpg --show-keys cle.asc` : comparer l'empreinte entière.
3. Importer, puis `gpg --verify`.

Si la clé vient de la même page que le programme, celui qui a remplacé l'un a pu remplacer l'autre. Pour un script qui vérifie puis exécute, le gabarit est dans [[OpenPGP_avec_GnuPG]].

### 3. Prolonger une clé
Une date dépassée se repousse tant qu'on a la clé principale. Deux commandes sont nécessaires : l'une pour la clé principale, l'autre avec `'*'` pour les sous-clés. On **renvoie ensuite la clé publique** à ses correspondants, sinon ils voient toujours l'ancienne date.

### 4. Une clé perdue ou volée
1. Importer la révocation préparée, après avoir retiré les deux-points placés devant sa première ligne.
2. Exporter la clé publique, désormais révoquée, et la diffuser partout où l'ancienne se trouve.
3. Prévenir par un autre canal, créer une nouvelle clé.

Tant qu'un correspondant n'a pas reçu la révocation, il continue de faire confiance à la clé.

### 5. Signer ses commits Git
```bash
git config --global user.signingkey <empreinte de la sous-clé [S]>
git config --global commit.gpgsign true
```
La suite est dans [[Signer_sous_Linux_Git_et_conteneurs]].

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `Inappropriate ioctl for device` | L'agent ne sait pas où afficher la demande | `export GPG_TTY=$(tty)` |
| `Wrong key usage` à l'ajout d'une sous-clé de signature | `nistp384` seul désigne l'échange de clés | Écrire `nistp384/ecdsa` |
| `Unusable secret key` à la signature | Aucune sous-clé [S] valide, principale en [C] seul | Ajouter ou prolonger la sous-clé |
| La clé expire malgré la prolongation | `'*'` ne prolonge que les **sous-clés** | Lancer aussi la commande sans `'*'` |
| `No user ID` à la révocation d'une adresse | Adresse seule au lieu du texte complet | Recopier `Nom <adresse>` |
| On ne peut pas relire son propre message | On n'était pas destinataire | Ajouter `-r <moi>` |
| `There is no assurance this key belongs…` | Clé non validée | Comparer l'empreinte, puis `--quick-lsign-key` |
| `No public key` alors que la clé est là | Clé expirée ou révoquée | `gpg --list-keys` |
| `unsafe permissions on homedir` | Dossier lisible par d'autres | `chmod 700 ~/.gnupg` |

Les lignes 2 à 6 ont été constatées pendant l'essai.

> Ne pas « résoudre » un avertissement avec `--trust-model always` : on supprime le contrôle qui protège contre une fausse clé.

## Risques et attaques
- **Fausse clé au bon nom** : le nom et l'adresse sont écrits librement par celui qui crée la clé.
- **Identifiant court** (8 caractères) : on peut fabriquer une autre clé avec le même. On compare l'empreinte entière.
- **Script qui lit « Good signature »** dans l'affichage : le texte change avec la langue. Il faut les lignes d'état et l'empreinte attendue.
- **Informations visibles** : un message chiffré révèle l'identifiant de la clé du destinataire (étape 5 de l'exercice), la taille, et l'objet du courriel.
- **Pas de confidentialité persistante** : une clé [E] volée ouvre tous les anciens messages interceptés. Voir [[Echange_de_cles_et_confidentialite_persistante]].
- **Poste compromis** : l'agent retient la phrase ; un programme malveillant peut signer pendant ce temps. Une clé matérielle avec appui obligatoire limite cela.
- **Certificat de révocation volé** : il permet d'annuler votre clé, pas de lire vos messages.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Comparer l'empreinte complète par un autre canal | Essentiel | Avis | — |
| Courbe d'au moins 384 bits, ou RSA d'au moins 3072 bits | Essentiel | Recommandation | [S4] |
| Date d'expiration sur la clé et les sous-clés | Essentiel | Avis | — |
| Sauvegarder clé principale et révocation hors ligne, en deux lieux | Essentiel | Avis | — |
| Clé principale absente du poste (`sec#`) | Renforcé | Avis | Option : [S3] |
| Sous-clés sur une clé matérielle | Élevé | Avis | — |
| Branche de GnuPG encore suivie, par l'éditeur ou la distribution | Essentiel | Avis | Dates : [S1], [S5] |
| Dans les scripts : `--status-fd` et empreinte attendue, ou `gpgv` | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Quand choisir autre chose ?** Pour un certificat délivré par une autorité, voir [[PKI_infrastructure_de_gestion_de_cles]]. Pour un secret partagé entre serveurs, [[Guide_Vault]]. Pour des mots de passe, [[Guide_KeePassXC]].

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur jetable **sans réseau**. Les personnes sont fictives. La phrase de passe écrite dans le script n'est acceptable qu'ici.

`Dockerfile` :
```dockerfile
FROM debian:13-slim
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends gnupg >/dev/null 2>&1
```
`essai.sh` :
```bash
# essai.sh : Alice et Bob, chacun son trousseau
mkdir -m 700 /tmp/alice /tmp/bob; cd /tmp
A() { gpg --homedir /tmp/alice --batch --yes --quiet "$@"; }; B() { gpg --homedir /tmp/bob --batch --yes --quiet "$@"; }
M="--pinentry-mode loopback --passphrase phrase-du-labo"
echo "== 1. une clé principale qui certifie, des sous-clés qui travaillent"
A $M --quick-generate-key "Alice <alice@example.org>" nistp384 cert 2y; FA=$(A --list-keys --with-colons | awk -F: '/^fpr/{print $10; exit}')
A $M --quick-add-key $FA nistp384/ecdsa sign 1y; A $M --quick-add-key $FA nistp384 encr 1y
A --list-keys --with-subkey-fingerprint | sed -n '3,20p' | grep -v '^$'; ls /tmp/alice/openpgp-revocs.d | sed "s/$FA/<empreinte>/"
B $M --quick-generate-key "Bob <bob@example.org>" nistp384 sign,cert 1y; FB=$(B --list-keys --with-colons | awk -F: '/^fpr/{print $10; exit}'); B $M --quick-add-key $FB nistp384 encr 1y
echo "== 2. échanger les clés publiques, comparer l'empreinte"
A --armor --export alice > alice.asc; B --armor --export bob > bob.asc; B --import alice.asc; A --import bob.asc
B --list-keys --with-colons alice | awk -F: '/^fpr/{print $10; exit}' | grep -qx $FA && echo "empreinte identique : Bob signe la clé d'Alice"
B $M --quick-lsign-key $FA >/dev/null; A $M --quick-lsign-key $FB >/dev/null
echo "== 3. signer, vérifier, puis modifier un octet"
echo "version 1.2 de l'outil" > outil.txt; A $M --armor --detach-sign outil.txt
v() { B --status-fd 1 --verify outil.txt.asc outil.txt 2>/dev/null | awk '/GOODSIG|BADSIG|TRUST_/{print $2, $4, $5}'; echo "code ${PIPESTATUS[0]}"; }
v; sed -i 's/1.2/1.3/' outil.txt; v
echo "== 4. chiffrer pour Bob, en signant"
echo "rendez-vous à 14 h" | A $M --armor --encrypt --sign -r bob > message.asc; head -1 message.asc; B $M --decrypt message.asc 2>/dev/null
A $M --decrypt message.asc >/dev/null 2>&1 || echo "Alice ne peut pas relire son propre message"
echo "== 5. ce qui n'est pas caché"; B --list-packets message.asc 2>/dev/null | grep -E 'pubkey enc|keyid' | head -1 | sed 's/keyid .*/keyid <destinataire>/'
echo "== 6. un poste de travail sans la clé principale"
A $M --armor --export-secret-subkeys alice > sous-cles.asc; mkdir -m 700 /tmp/poste; P() { gpg --homedir /tmp/poste --batch --yes --quiet "$@"; }
P $M --import sous-cles.asc 2>/dev/null; P --list-secret-keys | grep -E '^(sec|ssb)' | cut -c1-14
P $M --quick-add-key $FA nistp384/ecdsa sign 1y >/dev/null 2>&1; echo "ajouter une sous-clé : code $?, sous-clés $(P --list-secret-keys | grep -c ^ssb)"
echo test | P $M --clearsign > t.asc; head -1 t.asc
echo "== 7. clé perdue : la révocation préparée"
sed 's/^:---/---/' /tmp/alice/openpgp-revocs.d/$FA.rev > revoc.asc; B --import revoc.asc; B --list-keys alice | grep -oE '\[(revoked|révoquée)[^]]*\]' | sort -u | cut -c1-9
echo x | B --armor --encrypt -r alice 2>&1 | tail -1
```
```bash
docker build -t labo-gpg . && docker run --rm --network none -v "$PWD:/labo:ro" labo-gpg bash /labo/essai.sh
```
**Résultat obtenu lors de l'essai** (GnuPG 2.4.7, libgcrypt 1.11.0, Debian 13 ; les empreintes changent à chaque essai) :
```text
== 1. une clé principale qui certifie, des sous-clés qui travaillent
pub   nistp384 2026-12-27 [C] [expires: 2028-12-26]
      60E2AD84D7F5FA2D4BDA19D92A9FAE19DAAC2FDD
uid           [ultimate] Alice <alice@example.org>
sub   nistp384 2026-12-27 [S] [expires: 2027-12-27]
      D515F3069C0A1D8CCC3F4DA6334E9717A956FE35
sub   nistp384 2026-12-27 [E] [expires: 2027-12-27]
      1B66EDF993B39CF7608C7FED6DA54561449D8283
<empreinte>.rev
== 2. échanger les clés publiques, comparer l'empreinte
empreinte identique : Bob signe la clé d'Alice
== 3. signer, vérifier, puis modifier un octet
GOODSIG Alice <alice@example.org>
TRUST_FULLY pgp 
code 0
BADSIG Alice <alice@example.org>
code 1
== 4. chiffrer pour Bob, en signant
-----BEGIN PGP MESSAGE-----
rendez-vous à 14 h
Alice ne peut pas relire son propre message
== 5. ce qui n'est pas caché
:pubkey enc packet: version 3, algo 18, keyid <destinataire>
== 6. un poste de travail sans la clé principale
sec#  nistp384
ssb   nistp384
ssb   nistp384
ajouter une sous-clé : code 2, sous-clés 2
-----BEGIN PGP SIGNED MESSAGE-----
== 7. clé perdue : la révocation préparée
[revoked:
gpg: [stdin]: encryption failed: No public key
```
Questions :
1. À l'étape 3, un seul caractère a changé. Que ferait un script qui ne regarde pas le code de retour ?
2. À l'étape 4, pourquoi Alice ne peut-elle pas relire ce qu'elle a écrit ?
3. À l'étape 6, l'ajout échoue avec le code 2. Pourquoi est-ce une bonne nouvelle ?

*Réponses : 1. Il poursuivrait avec un fichier modifié ; il faut s'arrêter si le code n'est pas 0 ; 2. le message est chiffré pour la seule clé de Bob ; elle aurait dû s'ajouter comme destinataire ; 3. un voleur du poste ne peut ni créer de sous-clé ni prolonger la clé : seule la clé principale, hors ligne, le permet.*

## Fiches liées
- [[OpenPGP_avec_GnuPG]]
- [[Signature_electronique]]
- [[Signer_sous_Linux_Git_et_conteneurs]]
- [[Tailles_de_cles_et_algorithmes]]
- [[Protection_et_rotation_des_cles]]
- [[Echange_de_cles_et_confidentialite_persistante]]
- [[Guide_Vault]]
- [[Guide_KeePassXC]]

## Sources
- [S1] *GnuPG - Download et fins de support*, GnuPG, version 2.5.24 (stable), 2026-12-27 — https://gnupg.org/download/index.html
- [S2] *GnuPG - OpenPGP key management*, GnuPG, version manuel en ligne, 2026-12-27 — https://gnupg.org/documentation/manuals/gnupg/OpenPGP-Key-Management.html
- [S3] *gpg(1)*, Debian, version Debian 13, GnuPG 2.4, 2026-12-27 — https://manpages.debian.org/trixie/gpg/gpg.1.en.html
- [S4] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-27 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S5] *Suivi de sécurité - paquet gnupg2*, Debian, version page consultée, 2026-12-27 — https://security-tracker.debian.org/tracker/source-package/gnupg2
