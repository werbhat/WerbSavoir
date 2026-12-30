---
id: SAV-09-015
titre: OpenPGP avec GnuPG - chiffrer et signer des fichiers
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 9580 - OpenPGP"
    organisme: IETF
    version: "Standards Track"
    date: 2024-07
    url: https://www.rfc-editor.org/rfc/rfc9580.txt
  - titre: "GnuPG - Operational GPG Commands"
    organisme: GnuPG
    version: "page consultée"
    date: 2026-12-26
    url: https://www.gnupg.org/documentation/manuals/gnupg/Operational-GPG-Commands.html
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "LibrePGP"
    organisme: Projet LibrePGP
    version: "page consultée"
    date: 2026-12-26
    url: https://librepgp.org/
  - titre: "GnuPG - NEWS"
    organisme: GnuPG
    version: "branche master"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/gpg/gnupg/master/NEWS
  - titre: "keys.openpgp.org - FAQ"
    organisme: keys.openpgp.org
    version: "page consultée"
    date: 2026-12-26
    url: https://keys.openpgp.org/about/faq
  - titre: "gpgv - Verify OpenPGP signatures"
    organisme: GnuPG
    version: "page consultée"
    date: 2026-12-30
    url: https://www.gnupg.org/documentation/manuals/gnupg/gpgv.html
  - titre: "Evil 32 - Check Your GPG Fingerprints"
    organisme: evil32.com
    version: "page consultée"
    date: 2026-12-30
    url: https://evil32.com/
  - titre: "GnuPG - Key related options"
    organisme: GnuPG
    version: "page consultée"
    date: 2026-12-30
    url: https://www.gnupg.org/documentation/manuals/gnupg/GPG-Key-related-Options.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OpenPGP avec GnuPG : chiffrer et signer des fichiers

## L'essentiel en 3 lignes
- OpenPGP est un format normalisé pour **chiffrer** et **signer** des fichiers et des messages ; GnuPG (`gpg`) en est l'outil courant.
- On chiffre avec la clé **publique du destinataire** ; on signe avec **sa** clé privée.
- Le point faible est la confiance : vérifiez l'**empreinte** de la clé par un autre canal.

## Fonctionnement
- Le format est défini par la RFC 9580, qui remplace les versions précédentes [S1].
- **Attention, deux branches existent.** GnuPG suit sa propre variante, **LibrePGP**, et critique la RFC 9580 [S4]. Les clés et fichiers classiques restent échangeables ; les nouveautés de l'une ne sont pas toujours lues par l'autre. Sa branche de développement ajoute un mode de compatibilité [S5].
- Le contenu est chiffré par une **clé de session**, elle-même chiffrée pour chaque destinataire ([[Chiffrement_symetrique_et_asymetrique]]).
- Une clé principale **signe** ; une **sous-clé** sert à chiffrer. On peut remplacer la sous-clé sans changer d'identité (avis).

| Action | Commande [S2] |
|---|---|
| Chiffrer pour quelqu'un | `gpg --encrypt --recipient <empreinte> fichier` |
| Signer à part | `gpg --armor --detach-sign fichier` |
| Vérifier | `gpg --verify fichier.asc fichier` |
| Déchiffrer | `gpg --decrypt fichier.gpg` |

### Les définitions à connaître

- **Clé OpenPGP** : ce n'est pas une clé, mais un **ensemble** : une clé principale, des sous-clés, une ou plusieurs identités, et des signatures qui lient le tout.
- **Clé principale** : elle **certifie** : elle signe vos sous-clés, vos identités, et les clés des autres. La perdre, c'est perdre l'identité.
- **Sous-clé** : clé de travail pour signer, chiffrer ou s'authentifier. Elle se remplace sans prévenir personne d'autre que ceux qui rafraîchissent votre clé.
- **Identité** (*User ID*) : un simple texte, `Nom <adresse>`. **Rien ne le vérifie** : chacun écrit ce qu'il veut.
- **Empreinte** : hachage de la clé publique principale. C'est le seul identifiant sûr.
- **Trousseau** (*keyring*) : la collection des clés connues.
- **Validité et confiance**, deux questions différentes : la *validité* répond à « cette clé est-elle bien celle d'Alice ? » ; la *confiance* à « est-ce que je crois Alice quand elle certifie la clé d'un autre ? ».

```mermaid
flowchart LR
    M["Clé principale<br/>certifie"] --> I["Identité<br/>Nom, adresse"]
    M --> S["Sous-clé<br/>signature"]
    M --> C["Sous-clé<br/>chiffrement"]
    M --> A["Sous-clé<br/>authentification"]
```

**Pourquoi séparer ?** Les sous-clés travaillent chaque jour sur un poste exposé. La clé principale peut rester sur un support hors ligne. Si le portable est volé, on révoque les sous-clés et l'on en crée d'autres : l'empreinte, connue des correspondants, **ne change pas**.

**Ce que contient un message chiffré** : pour chaque destinataire, la même clé de session chiffrée avec sa clé publique, puis **une seule fois** le contenu. Ajouter un destinataire n'ajoute que quelques centaines d'octets. À noter : la liste des clés destinataires est **visible** ; un observateur sait à qui l'on écrit. L'option `--hidden-recipient` (`-R`) masque l'identifiant de la clé, protection que GnuPG qualifie de limitée [S9].

### GnuPG en pratique (OpenPGP)

GnuPG (GPG) est l'implémentation libre d'**OpenPGP** : il chiffre, déchiffre et signe des fichiers et des messages, avec ses propres clés (pas de certificats X.509).

**La toile de confiance (Web of Trust)** : au lieu d'une AC, chacun **signe les clés publiques** des personnes dont il a vérifié l'identité. Le point faible de toute cryptographie à clé publique est la **distribution des clés** : si un intrus vous fait accepter **sa** clé à la place de celle de votre interlocuteur, il lit tout (homme du milieu). D'où la règle : **comparer l'empreinte** (`fingerprint`) de la clé par un canal indépendant (téléphone, en personne) **avant** de la signer ou de lui faire confiance.

**Comparer une empreinte, en pratique** : la totalité, pas les huit derniers caractères. Il est facile de fabriquer une clé dont la **fin** de l'empreinte est identique à celle d'une autre : quatre secondes sur une carte graphique, selon l'étude Evil 32 [S8]. L'identifiant court (`0x1234ABCD`) ne doit donc jamais servir à choisir une clé.

**Trois modèles de confiance, comparés** :

| Modèle | Qui garantit ? | Convient à |
|---|---|---|
| **Vérification directe** | Vous, en comparant l'empreinte | Quelques correspondants |
| **Toile de confiance** | Des connaissances communes | Une communauté qui se rencontre |
| **Trousseau dédié** (`gpgv`) | L'administrateur, qui a choisi les clés acceptées | Des machines, des scripts, des paquets |

Pour un script, prenez le troisième, en connaissant sa limite : `gpgv` tient pour fiables **toutes** les clés du trousseau qu'on lui donne et **ne contrôle ni leur expiration ni leur révocation** [S7]. Retirez donc vous-même une clé révoquée de ce trousseau. Avec `gpg --verify`, **toute** clé présente dans le trousseau donne un code de retour favorable, y compris celle qu'un inconnu y a fait importer.

Niveaux de confiance (`gpg --edit-key <id>` puis `trust`) :

| Niveau | Signification |
|---|---|
| 1 | Je ne sais pas |
| 2 | Je ne fais **pas** confiance |
| 3 | Confiance marginale |
| 4 | Confiance totale (pour certifier d'autres clés) |
| 5 | Confiance **ultime** — réservé à **vos propres** clés |

**Le certificat de révocation** : il permet d'annoncer publiquement qu'une clé ne doit plus être utilisée (compromission, perte de la phrase de passe). Il est signé par la clé elle-même, donc il faut le **générer dès la création** et le ranger **hors ligne** (quiconque le possède peut révoquer votre clé). GnuPG ≥ 2.1 en crée un automatiquement dans `~/.gnupg/openpgp-revocs.d/`.

```bash
# --- Clés ---
gpg --full-generate-key                    # RSA 3072 ou plus, ou courbe NIST P-384 ; expiration 1 à 2 ans
gpg --quick-generate-key "Nom <mail@exemple.test>" ed25519 sign,cert 2y && \
  gpg --quick-add-key <EMPREINTE> cv25519 encr 2y           # alternative non interactive
# Pour suivre le seuil de 384 bits de l'ANSSI : remplacer ed25519 et cv25519 par nistp384
gpg --list-keys ; gpg --list-secret-keys ; gpg --list-sigs
gpg --fingerprint <id>
gpg --armor --export <id> > pub.asc       # publier sa clé publique (ASCII « armor ») ; jamais --export-secret-keys
gpg --import pub_contact.asc
gpg --edit-key <id>                        # sign, trust, expire, adduid, passwd…
gpg --gen-revoke <id> > revoke.asc         # certificat de révocation
gpg --import revoke.asc && gpg --send-keys <id>   # révoquer réellement
gpg --delete-secret-key <id> ; gpg --delete-key <id>
gpg --keyserver hkps://keys.openpgp.org --send-keys <id>

# --- Chiffrement ---
gpg --symmetric --cipher-algo AES256 message.txt        # symétrique (phrase de passe) → message.txt.gpg
gpg --armor --symmetric --cipher-algo AES256 message.txt # sortie texte .asc
gpg -e -r destinataire@exemple.test message.txt           # asymétrique (clé publique du destinataire)
gpg -u moi@exemple.test -r dest@exemple.test --armor --sign --encrypt message.txt   # signer ET chiffrer
gpg --output original.txt --decrypt message.txt.gpg

# --- Signature ---
gpg --sign fichier            # signature + compression (binaire)
gpg --clearsign message.txt   # message lisible + signature
gpg --detach-sign fichier     # signature séparée (.sig) — pour binaires, ISO, scripts
gpg --verify fichier.sig fichier
```

> 🔒 On donne sa clé **publique** (`--export`) ; la commande `--export-secret-keys` ne sert qu'à sa propre sauvegarde. Les deux fichiers portent souvent la même extension `.asc`. Voir [[Guide_GnuPG]], « Que partager, et avec qui ? ».

> ⚠️ **Mises à jour par rapport aux anciens guides GnuPG** : ne plus choisir DSA ni ElGamal 1024 bits. **Ed25519 et Curve25519** sont courants mais sous le seuil de 384 bits de l'ANSSI [S3] : prenez RSA ≥ 3072 ou `nistp384` pour le suivre ; installer GnuPG via le gestionnaire de paquets (inutile de le compiler ou de le rendre suid) ; les anciens serveurs de clés du réseau SKS sont à éviter → `keys.openpgp.org`, qui n'en fait pas partie [S6], ou WKD.
> La sécurité de GPG dépend aussi du poste : un keylogger qui capture la phrase de passe annule tout. Pour une clé importante, conserver la clé maître **hors ligne** et utiliser des sous-clés, idéalement sur une **carte à puce / YubiKey** (`gpg --card-edit`).

**Les trois formes de signature** :

| Commande | Résultat | Quand |
|---|---|---|
| `--sign` | Un seul fichier binaire, contenu compressé et signature | Rarement utile |
| `--clearsign` | Texte lisible entouré de la signature | Annonce, courriel |
| **`--detach-sign`** | Le fichier **intact** + un petit `.sig` | Programmes, archives, scripts |

**Un piège du mode *clearsign*** : seul le texte **entre** les marques est signé. Une phrase ajoutée au-dessus ou au-dessous s'affiche dans le même fichier et semble couverte.

**OpenPGP n'a pas de confidentialité persistante** : la même clé ouvre tous les messages reçus depuis des années. Si elle est volée, tout le courrier archivé devient lisible. Limitez cet effet en renouvelant la sous-clé de chiffrement chaque année, et n'employez pas OpenPGP pour de la messagerie instantanée ([[Protocoles_cryptographiques]]).

### GPG (détaché)
*Commandes et gabarit essayés le 2026-12-26 avec GnuPG 2.4.7.* `gpgv` s'installe à part sur certains systèmes.

```bash
# Créer une clé de signature Ed25519, expire dans 2 ans
gpg --quick-generate-key "Release Exemple <release@exemple.test>" ed25519 sign 2y
gpg --list-secret-keys --keyid-format long
gpg --armor --export release@exemple.test > release-pub.asc        # à distribuer
gpg --export release@exemple.test > trusted.gpg                    # keyring binaire pour gpgv

# Signer (fichier .asc à côté du script)
gpg --armor --detach-sign --local-user release@exemple.test -o deploy.sh.asc deploy.sh

# Vérifier
gpg --verify deploy.sh.asc deploy.sh
gpgv --keyring ./trusted.gpg deploy.sh.asc deploy.sh              # strict : n'accepte que le keyring donné
```
**Gabarit « vérifier puis exécuter »** (évite la course TOCTOU : on vérifie **la copie** qu'on exécute) :
```bash
#!/usr/bin/env bash
# run-signed.sh <script> [args...]
set -euo pipefail
src="$1"; shift
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
install -m 0500 "$src" "$tmp/script"
cp "$src.asc" "$tmp/script.asc"
if ! gpgv --keyring /etc/exemple/trusted.gpg "$tmp/script.asc" "$tmp/script" 2>/dev/null; then
  echo "❌ Signature invalide ou signataire non autorisé : $src" >&2; exit 1
fi
bash "$tmp/script" "$@"     # sans « exec », sinon la copie temporaire n'est jamais effacée
```
**La course TOCTOU, expliquée** (*time of check, time of use*) : le script est vérifié, puis lancé. Entre les deux, un attaquant qui peut écrire dans le dossier **remplace** le fichier. La vérification était juste, l'exécution porte sur autre chose. La parade : copier d'abord dans un dossier que lui ne peut pas modifier, puis vérifier **et** exécuter cette copie.

Modèle équivalent pour des **fichiers de hash** : signer un `SHA256SUMS` (`sha256sum *.tar.gz > SHA256SUMS; gpg --detach-sign SHA256SUMS`) ; le consommateur vérifie la signature **puis** `sha256sum -c`.

## Risques et attaques
- **Fausse clé** : n'importe qui peut créer une clé à votre nom. Un nom ou une adresse ne prouvent rien.
- **« Bonne signature »** veut dire que la clé a signé, pas que la clé appartient à la bonne personne.
- **Anciens messages sans protection d'intégrité** : la norme en déconseille le format [S1].
- **Clé perdue sans certificat de révocation** : impossible de prévenir vos correspondants.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Comparer l'empreinte complète par un autre canal | Essentiel | Avis | — |
| Donner une date d'expiration à la clé | Essentiel | Avis | — |
| Garder le certificat de révocation hors ligne | Essentiel | Avis | — |
| RSA d'au moins 3072 bits | Essentiel | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `gnupg`.

```bash
cd "$(mktemp -d)"; export GNUPGHOME=$(mktemp -d)      # trousseau jetable
gpg --batch --quiet --passphrase '' --quick-gen-key "Labo <labo@exemple.test>" rsa3072 sign 1y
FPR=$(gpg --list-keys --with-colons 2>/dev/null | awk -F: '/^fpr/{print $10; exit}')
gpg --batch --quiet --passphrase '' --quick-add-key $FPR rsa3072 encr 1y
echo "rapport" > r.txt
gpg --batch --armor --detach-sign r.txt
gpg --verify r.txt.asc r.txt 2>&1 | grep -E "Good|Bonne"
gpg --batch --quiet --trust-model always --recipient $FPR --encrypt r.txt
gpg --batch --quiet --decrypt r.txt.gpg
echo "ajout" >> r.txt
gpg --verify r.txt.asc r.txt 2>&1 | grep -E "BAD|MAUVAISE"
ls $GNUPGHOME/openpgp-revocs.d
```

1. À quoi sert le fichier rangé dans `openpgp-revocs.d` ?
2. La clé est ici sans phrase de passe : pourquoi est-ce acceptable seulement dans ce laboratoire ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : deux « Alice », une seule vraie

```bash
cd "$(mktemp -d)"; export LC_ALL=C; T=$PWD
cle() { mkdir -m 700 $1; gpg --homedir $1 --batch --quiet --passphrase '' --quick-gen-key "Alice <alice@exemple.test>" rsa3072 sign 1y 2>/dev/null; gpg --homedir $1 --batch --export > $1.pub; }
cle vraie; cle fausse
echo "installer.sh v1" > f.txt
for a in vraie fausse; do gpg --homedir $a --batch --detach-sign -o f.$a.sig f.txt 2>/dev/null; done
mkdir -m 700 client; gpg --homedir client --batch --quiet --import vraie.pub fausse.pub 2>/dev/null
echo "--- gpg --verify, les deux clés sont dans le trousseau"
for a in vraie fausse; do gpg --homedir client --batch --verify f.$a.sig f.txt > v 2>&1; echo "$a : code $?, $(grep -o 'Good signature from .*' v | cut -c1-55)"; done
echo "--- gpgv, trousseau limité à la vraie clé"
for a in vraie fausse; do gpgv --homedir client --keyring $T/vraie.pub f.$a.sig f.txt > v 2>&1; echo "$a : code $?"; done
echo "--- ce qui les distingue"; gpg --homedir client --batch --with-colons --list-keys 2>/dev/null | awk -F: '/^fpr/{print substr($10,1,20) "…"}'
for a in vraie fausse client; do gpgconf --homedir $a --kill all 2>/dev/null; done
```

3. Pourquoi `gpg --verify` accepte-t-il les deux signatures ? A-t-il tort ?
4. Un script teste le code de retour de `gpg --verify` : que risque-t-il ? Que faut-il employer ?
5. Quelle information devez-vous obtenir d'Alice, et par quel moyen ?

Exercice exécuté le 2026-12-30 avec GnuPG 2.4.9.

## Fiches liées
- [[Signature_electronique]]
- [[Chiffrement_symetrique_et_asymetrique]]
- [[Signature_de_code_et_horodatage]]
- [[Chiffrement_des_donnees_au_repos]]
- [[Guide_GnuPG]]

## Sources
- [S1] *RFC 9580 - OpenPGP*, IETF, version Standards Track, 2024-07 — https://www.rfc-editor.org/rfc/rfc9580.txt
- [S2] *GnuPG - Operational GPG Commands*, GnuPG, version page consultée, 2026-12-26 — https://www.gnupg.org/documentation/manuals/gnupg/Operational-GPG-Commands.html
- [S3] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S4] *LibrePGP*, Projet LibrePGP, version page consultée, 2026-12-26 — https://librepgp.org/
- [S5] *GnuPG - NEWS*, GnuPG, version branche master, 2026-12-26 — https://raw.githubusercontent.com/gpg/gnupg/master/NEWS
- [S6] *keys.openpgp.org - FAQ*, keys.openpgp.org, version page consultée, 2026-12-26 — https://keys.openpgp.org/about/faq
- [S7] *gpgv - Verify OpenPGP signatures*, GnuPG, version page consultée, 2026-12-30 — https://www.gnupg.org/documentation/manuals/gnupg/gpgv.html
- [S8] *Evil 32 - Check Your GPG Fingerprints*, evil32.com, version page consultée, 2026-12-30 — https://evil32.com/
- [S9] *GnuPG - Key related options*, GnuPG, version page consultée, 2026-12-30 — https://www.gnupg.org/documentation/manuals/gnupg/GPG-Key-related-Options.html
