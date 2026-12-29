---
id: SAV-09-015
titre: OpenPGP avec GnuPG - chiffrer et signer des fichiers
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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

### GnuPG en pratique (OpenPGP)

GnuPG (GPG) est l'implémentation libre d'**OpenPGP** : il chiffre, déchiffre et signe des fichiers et des messages, avec ses propres clés (pas de certificats X.509).

**La toile de confiance (Web of Trust)** : au lieu d'une AC, chacun **signe les clés publiques** des personnes dont il a vérifié l'identité. Le point faible de toute cryptographie à clé publique est la **distribution des clés** : si un intrus vous fait accepter **sa** clé à la place de celle de votre interlocuteur, il lit tout (homme du milieu). D'où la règle : **comparer l'empreinte** (`fingerprint`) de la clé par un canal indépendant (téléphone, en personne) **avant** de la signer ou de lui faire confiance.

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
gpg --armor --export <id> > pub.asc       # publier sa clé publique (ASCII « armor »)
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

> ⚠️ **Mises à jour par rapport aux anciens guides GnuPG** : ne plus choisir DSA ni ElGamal 1024 bits. **Ed25519 et Curve25519** sont courants mais sous le seuil de 384 bits de l'ANSSI [S3] : prenez RSA ≥ 3072 ou `nistp384` pour le suivre ; installer GnuPG via le gestionnaire de paquets (inutile de le compiler ou de le rendre suid) ; les anciens serveurs de clés du réseau SKS sont à éviter → `keys.openpgp.org`, qui n'en fait pas partie [S6], ou WKD.
> La sécurité de GPG dépend aussi du poste : un keylogger qui capture la phrase de passe annule tout. Pour une clé importante, conserver la clé maître **hors ligne** et utiliser des sous-clés, idéalement sur une **carte à puce / YubiKey** (`gpg --card-edit`).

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
