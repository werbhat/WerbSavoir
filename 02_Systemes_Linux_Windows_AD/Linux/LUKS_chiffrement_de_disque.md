---
id: SAV-02-016
titre: LUKS - chiffrer un disque sous Linux
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Linux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "cryptsetup, Frequently Asked Questions"
    organisme: cryptsetup (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://gitlab.com/cryptsetup/cryptsetup/-/raw/main/FAQ.md
  - titre: "LUKS2 On-Disk Format Specification"
    organisme: cryptsetup (projet)
    version: "1.1.5"
    date: 2026-11-22
    url: https://gitlab.com/cryptsetup/LUKS2-docs/-/raw/main/luks2_doc_wip.pdf
  - titre: "systemd-cryptenroll(1)"
    organisme: man7.org (pages de manuel Linux)
    version: "263~rc3"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man1/systemd-cryptenroll.1.html
  - titre: "cryptsetup-luksHeaderBackup(8)"
    organisme: man7.org (pages de manuel Linux)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/cryptsetup-luksHeaderBackup.8.html
  - titre: "cryptsetup-reencrypt(8)"
    organisme: man7.org (pages de manuel Linux)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/cryptsetup-reencrypt.8.html
  - titre: "cryptsetup-erase(8)"
    organisme: man7.org (pages de manuel Linux)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/cryptsetup-luksErase.8.html
  - titre: "SP 800-88 Rev. 2 - Guidelines for Media Sanitization"
    organisme: NIST
    version: "Rev. 2"
    date: 2025-09
    url: https://csrc.nist.gov/pubs/sp/800/88/r2/final
  - titre: "SP 800-111 - Guide to Storage Encryption Technologies for End User Devices"
    organisme: NIST
    version: "1.0"
    date: 2007-11
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-111.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# LUKS : chiffrer un disque sous Linux

## L'essentiel en 3 lignes
- LUKS chiffre un disque ou une partition entière sous Linux : sans phrase de passe, clé ou puce TPM, le contenu est illisible.
- Il protège une machine **éteinte** : vol, perte, mise au rebut. Une fois le volume ouvert, il ne protège plus rien contre un intrus qui a les droits.
- Trois gestes évitent la plupart des ennuis : une **clé de secours**, une **sauvegarde de l'en-tête** gardée en lieu sûr, et un nouveau chiffrement quand une clé a fui.

## Fonctionnement
### Les pièces
| Pièce | Rôle |
|---|---|
| `dm-crypt` | Partie du noyau qui chiffre et déchiffre chaque secteur à la volée |
| LUKS | Format de l'en-tête : algorithme, clés protégées, paramètres |
| `cryptsetup` | Outil d'administration |
| `/dev/mapper/nom` | Volume **en clair**, visible une fois ouvert |

```text
 /dev/vdb (chiffré)                         /dev/mapper/coffre (en clair)
┌───────────┬───────────────────────┐       ┌───────────────────────┐
│ en-tête   │ données chiffrées     │ ────► │ système de fichiers   │
│ LUKS2     │ AES-XTS               │ clé   │ ext4, xfs, LVM…       │
└───────────┴───────────────────────┘       └───────────────────────┘
```

### Deux niveaux de clés
Les données sont chiffrées par une **clé de volume** aléatoire. Elle n'est jamais saisie ni affichée. Elle est stockée dans l'en-tête, chiffrée par chaque phrase de passe autorisée, dans un **emplacement de clé** (*keyslot*).

```text
phrase de passe A ─► argon2id ─► emplacement 0 ─┐
clé de secours    ─► argon2id ─► emplacement 1 ─┼─► clé de volume ─► données
puce TPM          ─────────────► emplacement 2 ─┘
```

Conséquences directes :
- Changer de phrase de passe est instantané : seul un emplacement est réécrit.
- Plusieurs personnes ou méthodes peuvent ouvrir le même volume : jusqu'à 32 emplacements en LUKS2, 8 en LUKS1 [S1].
- **Retirer une phrase de passe ne change pas la clé de volume.** Voir plus bas ce que cela implique.
- Effacer tous les emplacements rend les données définitivement illisibles.

### LUKS1 et LUKS2
**Légende** : ✅ oui · ⚠️ avec une réserve · ❌ non

| | LUKS1 | LUKS2 |
|---|---|---|
| Format par défaut | Ancien | ✅ Oui, dans les versions actuelles |
| Dérivation de clé | PBKDF2 | **argon2id**, coûteux en mémoire, qui freine les cartes graphiques |
| Emplacements | 8 | 32 |
| En-tête | Une copie | Métadonnées en **double**, avec contrôle d'erreur |
| Jetons (TPM, FIDO2) | ❌ Non | ✅ Oui |
| Chiffrement à nouveau, volume ouvert | ❌ Non | ✅ Oui |

Les métadonnées de LUKS2 sont en double, mais **pas la zone des emplacements de clé** : la spécification ne la rend pas redondante [S2]. Un en-tête abîmé peut donc toujours faire perdre le volume.

L'en-tête est lisible par tous ceux qui ont le disque. On sait que le volume est chiffré, avec quoi, et combien de clés existent. LUKS2 n'offre pas de déni plausible [S2].

### Paramètres par défaut
Relevés avec cryptsetup 2.7.5 (`cryptsetup --help`) et sur le volume de test :

| Paramètre | Valeur |
|---|---|
| Algorithme | `aes-xts-plain64` |
| Clé | 512 bits, soit deux clés AES de 256 bits : le mode XTS en utilise deux |
| Dérivation | argon2id, réglée pour durer environ 2 secondes sur la machine |
| Mémoire demandée | Jusqu'à 1 Gio ; moins si la machine en a peu |
| Début des données | 16 Mio après le début du disque |

Ces valeurs conviennent (avis). `cryptsetup luksDump` les affiche pour un volume existant, `cryptsetup benchmark` mesure la vitesse.

Deux pièges :
- Le réglage dépend de la machine qui **crée** l'emplacement. Un volume créé sur un serveur puissant s'ouvre lentement sur un petit appareil, ou échoue faute de mémoire.
- Un démarrage par GRUB sur un volume chiffré impose des contraintes de format propres à chaque distribution : suivez son installateur.

### AES-XTS ne détecte pas les modifications
Le chiffrement garantit la confidentialité, pas l'intégrité : quelqu'un qui modifie le disque ne peut pas choisir le résultat, mais il peut **abîmer** des données sans qu'une erreur soit signalée. La protection d'intégrité de LUKS2 est présentée comme expérimentale par sa spécification [S2].

### Commandes courantes
```sh
cryptsetup luksFormat /dev/sdX            # créer : EFFACE le contenu
cryptsetup open /dev/sdX coffre           # ouvrir : /dev/mapper/coffre
cryptsetup close coffre                   # fermer
cryptsetup status coffre                  # algorithme, périphérique, état
cryptsetup luksDump /dev/sdX              # en-tête, emplacements, jetons

cryptsetup luksAddKey /dev/sdX            # ajouter une phrase de passe
cryptsetup luksChangeKey /dev/sdX         # la changer
cryptsetup luksRemoveKey /dev/sdX         # retirer celle que l'on saisit
cryptsetup luksKillSlot /dev/sdX 1        # retirer un emplacement par son numéro

cryptsetup open --test-passphrase /dev/sdX   # vérifier une phrase sans ouvrir
```

Ajoutez la nouvelle clé et **testez-la avant** de retirer l'ancienne.

### Ouverture au démarrage
`/etc/crypttab` décrit les volumes à ouvrir, `/etc/fstab` les monte ensuite :

```text
# /etc/crypttab : nom   périphérique          clé    options
coffre   UUID=xxxxxxxx-xxxx-…    none   luks,discard
```

- `none` : la phrase est demandée au démarrage.
- Un **fichier de clé** posé sur un disque lui-même chiffré convient pour un second volume. Posé sur un disque en clair à côté du volume, il annule le chiffrement.
- `discard` transmet les ordres TRIM au SSD. Le disque dure plus et reste rapide, mais un observateur peut voir **quelles zones sont vides**. C'est un compromis acceptable pour un portable, à éviter si la quantité de données est elle-même sensible (avis).

### Puce TPM, FIDO2 et clé de récupération
`systemd-cryptenroll` ajoute d'autres moyens d'ouverture à un volume LUKS2 [S3] :

```sh
systemd-cryptenroll /dev/sdX                                        # lister
systemd-cryptenroll --tpm2-device=auto --tpm2-pcrs=7 /dev/sdX       # puce TPM seule
systemd-cryptenroll --tpm2-device=auto --tpm2-with-pin=yes /dev/sdX # puce TPM et code
systemd-cryptenroll --fido2-device=auto /dev/sdX                    # clé de sécurité
systemd-cryptenroll --recovery-key /dev/sdX                         # clé de récupération aléatoire
systemd-cryptenroll --wipe-slot=tpm2 /dev/sdX                       # retirer le TPM
```

| Méthode | Protège contre | Ne protège pas contre |
|---|---|---|
| Phrase de passe au démarrage | Vol de la machine | Phrase faible ou observée |
| TPM seul | Vol du disque seul, démarrage d'un autre système | Vol de la **machine entière** : elle démarre et s'ouvre toute seule |
| TPM et code | Les deux | Machine volée allumée |
| Clé FIDO2 | Vol de la machine sans la clé | Clé laissée branchée |

Le TPM ne libère la clé que si les mesures du démarrage (*PCR*) sont inchangées. Le **PCR 7** reflète l'état du démarrage sécurisé et ses certificats ; il est moins fragile lors des mises à jour que la mesure directe des programmes [S3]. Un changement de certificats ou de micrologiciel peut tout de même bloquer l'ouverture : gardez **toujours** une phrase ou une clé de récupération.

### Sauvegarder l'en-tête
```sh
cryptsetup luksHeaderBackup /dev/sdX --header-backup-file entete.img
cryptsetup luksHeaderRestore /dev/sdX --header-backup-file entete.img
```

Quelques octets écrasés au début du disque (partitionnement, installation d'un autre système, `dd` mal dirigé) suffisent à perdre le volume. La sauvegarde répare en quelques secondes.

Mais cette sauvegarde est **sensible** [S4] :
- Une phrase de passe retirée du disque fonctionne **encore** avec l'ancien en-tête.
- L'effacement rapide du disque ne suffit plus : il faut aussi détruire les copies de l'en-tête.

Gardez-la chiffrée, hors de la machine, et refaites-la après chaque changement de clé.

### Quand une clé a fui
Si une phrase de passe est connue d'un tiers qui a pu **copier l'en-tête ou le disque**, la retirer ne suffit pas. Il faut changer la clé de volume :

```sh
cryptsetup reencrypt /dev/sdX
```

L'opération fonctionne sur un volume ouvert ou fermé, et reprend après une interruption [S5]. Elle réécrit tout le disque : prévoyez du temps, et une **sauvegarde des données** avant de commencer.

Elle protège les données à partir de maintenant. Une copie complète du disque prise avant reste lisible avec l'ancienne clé.

### Machines virtuelles et clones
Cloner un disque ou un modèle de machine virtuelle copie la **même clé de volume** partout. Un administrateur d'une copie peut ouvrir les autres avec son en-tête. Chiffrez après le clonage, ou relancez `cryptsetup reencrypt` sur chaque copie.

Dans un nuage ou chez un hébergeur, celui qui contrôle l'hôte peut lire la mémoire de la machine, donc la clé. LUKS y protège des disques retirés et des instantanés, pas de l'hébergeur. Voir [[Durcissement_d_une_VM]].

### Mise au rebut
`cryptsetup luksErase` détruit tous les emplacements : c'est un effacement cryptographique, immédiat quelle que soit la taille du disque [S6]. Le NIST traite l'effacement cryptographique parmi ses méthodes d'assainissement des supports [S7].

Conditions pour s'y fier :
- le disque a été chiffré **avant** de recevoir des données ;
- aucune sauvegarde de l'en-tête ne subsiste ;
- sur un **SSD**, une ancienne copie de l'en-tête peut rester dans des cellules mises de côté par l'électronique : la documentation de cryptsetup prévient que l'on ne peut pas effacer de façon fiable une partie d'un tel disque [S1]. Ajoutez la commande d'effacement du fabricant, ou la destruction physique pour les données sensibles.

## Risques et attaques
**Légende** : ✅ oui · ⚠️ en partie · ❌ non

| Situation | LUKS protège ? | Complément |
|---|---|---|
| Ordinateur éteint volé | ⚠️ Oui, si la phrase est solide | Phrase longue, voir [[Mots_de_passe_et_phrases_de_passe]] |
| Ordinateur volé en **veille** | ❌ Non : la clé est en mémoire | Hibernation chiffrée ou arrêt |
| Disque envoyé en réparation | ✅ Oui | Ne pas joindre la phrase |
| Intrusion par le réseau | ❌ Non : le volume est ouvert | Durcissement, [[SELinux]] ou [[AppArmor]] |
| Rançongiciel | ❌ Non : il chiffre par-dessus | [[Regle_3_2_1_et_sauvegardes_hors_ligne]] |
| Partition de démarrage modifiée pendant une absence | ❌ Non : `/boot` est souvent en clair | Démarrage sécurisé, TPM |
| Partition d'échange (*swap*) en clair | ❌ Non : des secrets y sont écrits | La chiffrer aussi |
| Phrase recherchée hors ligne | ⚠️ Freinée par argon2id | Longueur de la phrase |
| Panne du disque, oubli de la phrase | ❌ Non | Sauvegarde des données, clé de secours |

### L'attaque hors ligne
Celui qui a copié le disque essaie des phrases aussi vite que son matériel le permet, sans blocage. argon2id rend chaque essai lent et gourmand en mémoire. Cela aide une phrase moyenne, mais ne sauve pas une phrase présente dans un dictionnaire. Une ancienne clé en PBKDF2 est bien plus rapide à attaquer : `cryptsetup luksConvertKey --pbkdf argon2id` la met à jour sur un volume LUKS2.

### Erreurs fréquentes
- `luksFormat` sur le mauvais disque : contenu perdu. Vérifier avec `lsblk` avant.
- Une seule phrase, connue d'une seule personne.
- Sauvegarde de l'en-tête posée **dans** le volume qu'elle doit sauver.
- Fichier de clé dans `/boot`, en clair.
- Sauvegardes des données non chiffrées : le vol change simplement de cible.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Sauvegarder l'en-tête, et détruire ses copies avec le disque | Renforcé | Recommandation | [S4] |
| Garder un moyen de récupération quand le TPM ouvre le volume | Essentiel | Avis | WerbSavoir |
| Chiffrer le disque de tout ordinateur portable | Essentiel | Avis | WerbSavoir |
| Utiliser LUKS2 avec argon2id | Essentiel | Avis | WerbSavoir |
| Exiger un code avec le TPM sur les postes d'administration | Élevé | Avis | WerbSavoir |
| Chiffrer à nouveau après la fuite d'une clé | Renforcé | Avis | WerbSavoir |
| Chiffrer la partition d'échange | Renforcé | Avis | WerbSavoir |
| Conserver les clés de récupération dans un coffre, avec le nom de la machine | Renforcé | Avis | WerbSavoir |

Pour choisir entre chiffrement de disque, de dossier ou de base de données, voir [[Chiffrement_des_donnees_au_repos]]. Le NIST consacre un guide aux technologies de chiffrement du stockage des postes, ancien (2007) mais toujours utile pour comparer les familles [S8].

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Machine virtuelle Debian de test, en `root`. L'exercice utilise un **fichier**, présenté comme un disque par `losetup` : aucun disque réel n'est touché. Gardez le même terminal du début à la fin, et ne donnez jamais à `D` le nom d'un vrai disque.

### 1. Créer, ouvrir, remplir
```sh
apt-get install -y -qq cryptsetup >/dev/null 2>&1
mkdir -p /root/labo-luks; cd /root/labo-luks; umask 077
truncate -s 200M disque.img
D=$(losetup -f --show disque.img); echo "périphérique : $D"
printf 'phrase de passe du labo' > p1
printf 'cle de secours du labo'  > p2
cryptsetup luksFormat --batch-mode --key-file p1 $D
cryptsetup luksAddKey --key-file p1 $D p2
cryptsetup luksDump $D | grep -E 'Version|cipher:|PBKDF:|Memory:|^  [0-9]: luks2'
cryptsetup open --key-file p1 $D coffre
mkfs.ext4 -q /dev/mapper/coffre; mount /dev/mapper/coffre /mnt
echo "document confidentiel" > /mnt/doc.txt; sync
echo "volume ouvert : $(grep -c 'document confidentiel' /dev/mapper/coffre)"
echo "fichier brut  : $(grep -c 'document confidentiel' disque.img)"
```

Le texte est trouvé dans le volume ouvert (1), pas dans le fichier brut (0).

### 2. Perdre l'en-tête, puis réparer
```sh
umount /mnt; cryptsetup close coffre
cryptsetup luksHeaderBackup $D --header-backup-file entete.img
dd if=/dev/urandom of=$D bs=1M count=16 conv=notrunc status=none
cryptsetup open --key-file p1 $D coffre; echo "code $?"
cryptsetup luksHeaderRestore --batch-mode $D --header-backup-file entete.img
cryptsetup open --key-file p1 $D coffre && mount /dev/mapper/coffre /mnt && cat /mnt/doc.txt
umount /mnt; cryptsetup close coffre
```

```text
Device /dev/loop0 is not a valid LUKS device.
code 1
document confidentiel
```

### 3. Une clé retirée… qui ouvre encore
```sh
cryptsetup luksRemoveKey $D p1
cryptsetup open --test-passphrase --key-file p1 $D; echo "p1, disque : code $?"
cryptsetup open --test-passphrase --key-file p1 --header entete.img $D; echo "p1, ancien en-tête : code $?"
```

```text
No key available with this passphrase.
p1, disque : code 2
p1, ancien en-tête : code 0
```

### 4. Changer la clé de volume
```sh
cryptsetup reencrypt --batch-mode --key-file p2 $D
cryptsetup open --key-file p1 --header entete.img $D vieux
blkid /dev/mapper/vieux; echo "système de fichiers reconnu avec l'ancien en-tête : code $?"
cryptsetup close vieux
cryptsetup open --key-file p2 $D coffre && mount /dev/mapper/coffre /mnt && cat /mnt/doc.txt
umount /mnt; cryptsetup close coffre
```

L'ancien en-tête s'ouvre encore, mais ne donne plus que du bruit (code 2). La clé valide relit le document.

### 5. Mettre au rebut et nettoyer
```sh
cryptsetup luksErase --batch-mode $D
cryptsetup open --test-passphrase --key-file p2 $D; echo "code $?"
losetup -d $D; cd /root; rm -r /root/labo-luks
```

```text
No usable keyslot is available.
code 1
```

**Questions**
1. Après l'étape 3, quels moyens a une personne qui possède `p1` et une copie de `entete.img` ?
2. Après l'étape 5, qu'est-ce qui permettrait encore de lire le disque ?
3. Un portable s'ouvre par TPM sans code. Il est volé éteint. Que voit le voleur à l'écran ?

Exercice exécuté le 2026-12-27 dans une machine virtuelle Debian 13 (cryptsetup 2.7.5). L'inscription d'une puce TPM virtuelle (`--tpm2-pcrs=7`), l'ouverture automatique qui en découle et la clé de récupération ont aussi été essayées sur un disque virtuel. FIDO2 et le TPM avec code sont décrits d'après la documentation.

## Fiches liées
- [[BitLocker]]
- [[Chiffrement_des_donnees_au_repos]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Durcissement_d_une_VM]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Mots_de_passe_et_phrases_de_passe]]

## Sources
- [S1] *cryptsetup, Frequently Asked Questions*, cryptsetup (projet), version consultée le 2026-12-27, 2026-12-27 — https://gitlab.com/cryptsetup/cryptsetup/-/raw/main/FAQ.md
- [S2] *LUKS2 On-Disk Format Specification*, cryptsetup (projet), version 1.1.5, 2026-11-22 — https://gitlab.com/cryptsetup/LUKS2-docs/-/raw/main/luks2_doc_wip.pdf
- [S3] *systemd-cryptenroll(1)*, man7.org (pages de manuel Linux), version 263~rc3, 2026-12-27 — https://man7.org/linux/man-pages/man1/systemd-cryptenroll.1.html
- [S4] *cryptsetup-luksHeaderBackup(8)*, man7.org (pages de manuel Linux), version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man8/cryptsetup-luksHeaderBackup.8.html
- [S5] *cryptsetup-reencrypt(8)*, man7.org (pages de manuel Linux), version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man8/cryptsetup-reencrypt.8.html
- [S6] *cryptsetup-erase(8)*, man7.org (pages de manuel Linux), version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man8/cryptsetup-luksErase.8.html
- [S7] *SP 800-88 Rev. 2 - Guidelines for Media Sanitization*, NIST, version Rev. 2, 2025-09 — https://csrc.nist.gov/pubs/sp/800/88/r2/final
- [S8] *SP 800-111 - Guide to Storage Encryption Technologies for End User Devices*, NIST, version 1.0, 2007-11 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-111.pdf
