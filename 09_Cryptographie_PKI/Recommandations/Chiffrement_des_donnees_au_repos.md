---
id: SAV-09-014
titre: Chiffrement des données au repos
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "SP 800-38E - The XTS-AES Mode for Confidentiality on Storage Devices"
    organisme: NIST
    version: "SP 800-38E"
    date: 2010-01
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38e.pdf
  - titre: "cryptsetup-luksAddKey(8)"
    organisme: Projet cryptsetup (page de manuel, man7.org)
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/cryptsetup-luksAddKey.8.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "BitLocker countermeasures"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/countermeasures
  - titre: "cryptsetup-luksFormat(8)"
    organisme: Projet cryptsetup (man7.org)
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/cryptsetup-luksFormat.8.html
  - titre: "cryptsetup-luksHeaderBackup(8)"
    organisme: man7.org
    version: "page consultée"
    date: 2026-12-30
    url: https://man7.org/linux/man-pages/man8/cryptsetup-luksHeaderBackup.8.html
  - titre: "cryptsetup-luksErase(8)"
    organisme: man7.org
    version: "page consultée"
    date: 2026-12-30
    url: https://man7.org/linux/man-pages/man8/cryptsetup-luksErase.8.html
  - titre: "cryptsetup-reencrypt(8)"
    organisme: man7.org
    version: "page consultée"
    date: 2026-12-30
    url: https://man7.org/linux/man-pages/man8/cryptsetup-reencrypt.8.html
  - titre: "BitLocker recovery overview"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-overview
  - titre: "Transparent data encryption (TDE)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/transparent-data-encryption
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Chiffrement des données au repos

## L'essentiel en 3 lignes
- Le chiffrement de disque protège surtout contre le **vol** ou la **perte** d'un appareil **éteint**.
- Une fois la session ouverte, les données sont lisibles : il ne protège ni d'un rançongiciel, ni d'un compte volé.
- La **clé de récupération** se range à part : sans elle, les données sont perdues.

## Fonctionnement
| Niveau | Protège de | Ne protège pas de |
|---|---|---|
| **Disque entier** (LUKS, BitLocker) | Vol de l'appareil éteint, mise au rebut | Système démarré, compte volé |
| **Fichier ou dossier** ([[OpenPGP_avec_GnuPG]]) | Envoi, stockage chez un tiers | Poste compromis à l'ouverture |
| **Base de données** (par l'application) | Vol de la base seule | Application compromise |

*Tableau de synthèse : avis.*

- Les disques utilisent en général **XTS-AES**, un mode prévu pour le stockage. Il apporte la confidentialité, **pas l'authentification** [S1] : un attaquant ayant accès au disque peut le modifier sans être détecté à coup sûr.
- Avec **LUKS**, la phrase de passe ne chiffre pas directement le disque : elle ouvre un **emplacement de clé**. On peut donc la changer sans tout rechiffrer [S2].

### Les définitions à connaître

- **Données au repos** : enregistrées sur un support. À distinguer des données **en transit** (réseau) et **en cours d'utilisation** (mémoire).
- **Clé maîtresse du volume** : clé aléatoire qui chiffre réellement les secteurs. Personne ne la voit ni ne la tape.
- **Emplacement de clé** (*keyslot*), ou **protecteur** chez BitLocker : copie de cette clé maîtresse, chiffrée par une phrase, une puce TPM ou une clé de récupération. Il peut y en avoir plusieurs.
- **Secteur** : bloc de 512 ou 4 096 octets, l'unité de lecture d'un disque.
- **XTS** : mode qui chiffre chaque secteur selon sa **position**. Deux secteurs identiques donnent deux chiffrés différents ([[Modes_de_chiffrement_et_AEAD]]).

```mermaid
flowchart LR
    P["Phrase"] --> K["Dérivation<br/>lente"]
    K --> O["Ouvre un<br/>emplacement"]
    T["TPM ou clé de<br/>récupération"] --> O
    O --> M["Clé maîtresse"]
    M --> D["Secteurs<br/>du disque"]
```

**Pourquoi deux étages ?** Sans eux, changer la phrase de passe obligerait à rechiffrer tout le disque. Ici, on ne réécrit que quelques centaines d'octets.

**La conséquence que l'on oublie** : changer la phrase ne change **pas** la clé maîtresse. Celui qui a copié l'en-tête **avant** le changement ouvre toujours le disque avec l'ancienne phrase [S6]. Après une compromission, il faut **rechiffrer** avec une nouvelle clé maîtresse (`cryptsetup reencrypt` [S8]), pas seulement changer la phrase. Attention : l'option `--keep-key` conserve l'ancienne clé, et annule donc l'intérêt de l'opération.

**Pourquoi pas de MAC sur les disques ?** Un secteur doit garder exactement sa taille : il n'y a pas de place pour une étiquette. Un attaquant qui a la machine en main peut donc remplacer un secteur par une ancienne version du même secteur, ou l'abîmer. Il ne choisit pas le résultat, mais rien ne l'annonce.

### Chiffrement des données au repos

| Niveau | Exemples | Protège contre | Ne protège pas contre |
|---|---|---|---|
| **Disque complet (FDE)** | BitLocker (XTS-AES 128/256), LUKS2, FileVault, VeraCrypt | Vol du disque ou du PC éteint | Malware / attaquant sur la machine **allumée et déverrouillée** |
| **Fichier / dossier** | EFS, age, GPG, fscrypt | Accès par un autre utilisateur, fuite d'un fichier | Compromission de la session du propriétaire |
| **Base de données** | TDE (SQL Server, Oracle), pgcrypto, chiffrement de colonnes | Vol des fichiers ou sauvegardes | Requêtes SQL légitimes (ou injection) |
| **Applicatif** | Chiffrement de champs avant stockage | Administrateur de base curieux | Compromission de l'application |

**Lire le tableau comme une question : contre qui ?** Chaque niveau protège de celui qui se trouve **en dessous** :
- le disque chiffré arrête celui qui a le **matériel** ;
- le fichier chiffré arrête aussi l'**administrateur** du serveur de fichiers ;
- le champ chiffré par l'application arrête aussi l'administrateur de la **base**.

Aucun n'arrête celui qui agit **à travers** le programme légitime : un rançongiciel lancé par l'utilisateur lit les fichiers en clair, exactement comme lui. Il faut alors des droits limités et des sauvegardes hors ligne.

> **Le TDE rassure souvent à tort** : le moteur déchiffre pour toute requête autorisée. Une injection SQL reçoit donc des données en clair. Il protège les **fichiers** de données, les journaux et les sauvegardes. Il ne chiffre pas non plus les échanges sur le réseau [S10].

**Points d'attention** :
- **BitLocker « TPM seul »** : la clé est délivrée automatiquement au démarrage. Un attaquant qui a la machine en main peut viser la mémoire ou un port DMA. Un **PIN** avant le démarrage réduit ces risques [S4] : à choisir pour les postes sensibles. Sauvegarder les clés de récupération (AD / Entra ID).
- **LUKS2** : garder **Argon2id** pour les emplacements de clé (choisi par défaut dans l'exercice). LUKS1 n'accepte que PBKDF2 [S5].
- **Mémoire vive** : son contenu ne s'efface pas instantanément à l'extinction (*memory remanence* [S4]).
- Chiffrement des **sauvegardes** : indispensable (et clé stockée **ailleurs** que la sauvegarde !).

**Le TPM, expliqué** : la puce ne livre la clé que si le démarrage est **identique** à celui enregistré. Des mesures de chaque programme lancé sont accumulées dans des registres, les PCR. Un chargeur modifié donne d'autres mesures, et la puce refuse.

- **TPM seul** : protège du disque **retiré** de la machine. La machine complète, elle, s'ouvre toute seule jusqu'à l'écran de connexion.
- **TPM + code** : la puce exige aussi un code, et se bloque après trop d'erreurs. Un code court suffit donc, là où une phrase LUKS doit être longue.
- **Après une mise à jour du micrologiciel**, les mesures peuvent changer : la clé de **récupération** est alors demandée [S9]. C'est normal, et c'est pourquoi elle doit être rangée ailleurs que dans l'ordinateur.

**L'effacement par la clé** : détruire tous les emplacements rend le disque illisible en une seconde, sans réécrire des téraoctets. L'opération est irréversible [S7]. Elle ne vaut que si aucune copie de l'en-tête n'existe [S6], et si le disque a été chiffré **avant** de recevoir des données.

### Disques
```bash
cryptsetup luksFormat --type luks2 --cipher aes-xts-plain64 --key-size 512 --pbkdf argon2id /dev/sdX
cryptsetup luksDump /dev/sdX                        # vérifier l'algorithme et le KDF
```
```powershell
manage-bde -status
manage-bde -protectors -get C:
Get-BitLockerVolume | Select MountPoint, EncryptionMethod, KeyProtector
```

## Risques et attaques
- **Appareil en veille** : la clé peut rester en mémoire (avis). Éteignez l'appareil avant un transport sensible.
- **Phrase faible** : le disque volé peut être attaqué hors ligne ; la dérivation lente ([[MAC_et_derivation_de_cles]]) ralentit l'attaque sans l'empêcher.
- **En-tête LUKS détruit** : les données deviennent irrécupérables. Sauvegardez-le à part.
- **Sauvegardes en clair** : chiffrer le poste ne protège pas la copie.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Chiffrer les postes et supports nomades | Essentiel | Recommandation | [S3] |
| Garder la clé de récupération hors de l'appareil | Essentiel | Avis | — |
| Demander un code au démarrage pour les appareils exposés | Renforcé | Avis | — |
| Chiffrer aussi les sauvegardes, avec une clé stockée à part | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `cryptsetup-bin`.

```bash
cd "$(mktemp -d)"
truncate -s 64M disque.img
printf 'Essai-2026-labo' | cryptsetup luksFormat --batch-mode --key-file - disque.img
cryptsetup luksDump disque.img | grep -E "Version|cipher:|PBKDF:|Memory:|Time cost" | sort -u
# Ajouter une seconde phrase, puis retirer la première
printf 'Essai-2026-labo' > a; printf 'Autre-phrase-2026' > b
cryptsetup luksAddKey --key-file a disque.img b
cryptsetup luksRemoveKey disque.img a
cryptsetup open --test-passphrase --key-file b disque.img && echo "nouvelle phrase acceptée"
cryptsetup open --test-passphrase --key-file a disque.img || echo "ancienne phrase refusée"
cryptsetup luksHeaderBackup disque.img --header-backup-file entete.bak && ls -l entete.bak | awk '{print $5, "octets"}'
```

1. Quel algorithme de dérivation est utilisé, et avec combien de mémoire ?
2. Pourquoi une sauvegarde d'en-tête **ancienne** redonne-t-elle accès avec l'ancienne phrase ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : le disque à deux étages, en miniature

Pour ceux qui n'ont pas `cryptsetup` : le même mécanisme, en Python.

```bash
python3 - <<'P'
import hashlib, hmac, secrets, copy
derive = lambda phrase, sel: hashlib.scrypt(phrase.encode(), salt=sel, n=2**14, r=8, p=1, dklen=64)
xor = lambda a, b: bytes(x ^ y for x, y in zip(a, b))
def emplacement(phrase, maitresse):                      # la clé maîtresse, chiffrée par la phrase
    sel = secrets.token_bytes(16); d = derive(phrase, sel); c = xor(maitresse, d[:32])
    return sel, c, hmac.digest(d[32:], c, "sha256")
def ouvrir(entete, phrase):
    for sel, c, mac in entete:
        d = derive(phrase, sel)
        if hmac.compare_digest(mac, hmac.digest(d[32:], c, "sha256")): return xor(c, d[:32])
def chiffrer(cle, n, bloc):                              # dépend de la position n, comme XTS (jouet, pas XTS)
    return xor(bloc, hashlib.shake_256(cle + n.to_bytes(8, "big")).digest(len(bloc)))
maitresse = secrets.token_bytes(32)
disque = [chiffrer(maitresse, n, b"secteur identique".ljust(4096)) for n in range(256)]
print("deux secteurs au même contenu, chiffrés :", disque[0][:6].hex(), disque[1][:6].hex())
entete = [emplacement("ancienne phrase", maitresse), emplacement("cle-de-recuperation-48-chiffres", maitresse)]
copie_volee = copy.deepcopy(entete)                       # l'attaquant copie l'en-tête aujourd'hui
entete[0] = emplacement("nouvelle phrase", maitresse)     # changement de phrase
print("octets réécrits :", sum(map(len, entete[0])), "sur", 256 * 4096)
for nom, e in (("en-tête actuel", entete), ("copie volée", copie_volee)):
    for p in ("ancienne phrase", "nouvelle phrase"):
        m = ouvrir(e, p); print(f"{nom:<15} + {p} :", chiffrer(m, 0, disque[0])[:17].decode() if m else "refusé")
entete.clear(); print("emplacements détruits :", "lisible" if ouvrir(entete, "nouvelle phrase") else "disque illisible")
P
```

3. Pourquoi la copie volée ouvre-t-elle encore le disque ? Quelle opération règle le problème ?
4. Combien d'octets ont changé avec la phrase ? Combien faudrait-il en réécrire sans les deux étages ?
5. Où se trouve la clé de récupération de votre propre ordinateur ?

Script exécuté le 2026-12-30 avec Python 3. Le chiffrement des secteurs est un jouet : réécrire un secteur y dévoilerait le XOR des deux contenus.

## Fiches liées
- [[Modes_de_chiffrement_et_AEAD]]
- [[MAC_et_derivation_de_cles]]
- [[Durcissement_d_un_poste_Windows]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[LUKS_chiffrement_de_disque]]
- [[BitLocker]]
- [[Supports_amovibles_et_mise_au_rebut]]

## Sources
- [S1] *SP 800-38E - The XTS-AES Mode for Confidentiality on Storage Devices*, NIST, version SP 800-38E, 2010-01 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38e.pdf
- [S2] *cryptsetup-luksAddKey(8)*, Projet cryptsetup (page de manuel, man7.org), version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/cryptsetup-luksAddKey.8.html
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S4] *BitLocker countermeasures*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/countermeasures
- [S5] *cryptsetup-luksFormat(8)*, Projet cryptsetup (man7.org), version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/cryptsetup-luksFormat.8.html
- [S6] *cryptsetup-luksHeaderBackup(8)*, man7.org, version page consultée, 2026-12-30 — https://man7.org/linux/man-pages/man8/cryptsetup-luksHeaderBackup.8.html
- [S7] *cryptsetup-luksErase(8)*, man7.org, version page consultée, 2026-12-30 — https://man7.org/linux/man-pages/man8/cryptsetup-luksErase.8.html
- [S8] *cryptsetup-reencrypt(8)*, man7.org, version page consultée, 2026-12-30 — https://man7.org/linux/man-pages/man8/cryptsetup-reencrypt.8.html
- [S9] *BitLocker recovery overview*, Microsoft, version page consultée, 2026-12-30 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-overview
- [S10] *Transparent data encryption (TDE)*, Microsoft, version page consultée, 2026-12-30 — https://learn.microsoft.com/en-us/sql/relational-databases/security/encryption/transparent-data-encryption
