---
id: SAV-09-014
titre: Chiffrement des données au repos
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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

### Chiffrement des données au repos

| Niveau | Exemples | Protège contre | Ne protège pas contre |
|---|---|---|---|
| **Disque complet (FDE)** | BitLocker (XTS-AES 128/256), LUKS2, FileVault, VeraCrypt | Vol du disque ou du PC éteint | Malware / attaquant sur la machine **allumée et déverrouillée** |
| **Fichier / dossier** | EFS, age, GPG, fscrypt | Accès par un autre utilisateur, fuite d'un fichier | Compromission de la session du propriétaire |
| **Base de données** | TDE (SQL Server, Oracle), pgcrypto, chiffrement de colonnes | Vol des fichiers ou sauvegardes | Requêtes SQL légitimes (ou injection) |
| **Applicatif** | Chiffrement de champs avant stockage | Administrateur de base curieux | Compromission de l'application |

**Points d'attention** :
- **BitLocker « TPM seul »** : la clé est délivrée automatiquement au démarrage. Un attaquant qui a la machine en main peut viser la mémoire ou un port DMA. Un **PIN** avant le démarrage réduit ces risques [S4] : à choisir pour les postes sensibles. Sauvegarder les clés de récupération (AD / Entra ID).
- **LUKS2** : garder **Argon2id** pour les emplacements de clé (choisi par défaut dans l'exercice). LUKS1 n'accepte que PBKDF2 [S5].
- **Mémoire vive** : son contenu ne s'efface pas instantanément à l'extinction (*memory remanence* [S4]).
- Chiffrement des **sauvegardes** : indispensable (et clé stockée **ailleurs** que la sauvegarde !).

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
