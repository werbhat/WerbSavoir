---
id: SAV-18-005
titre: Supports, clés USB et mise au rebut
domaine: 18_Securite_physique
sous_domaine: Locaux_et_supports
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Replication Through Removable Media (T1091)"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1091/
  - titre: "Exfiltration over USB (T1052.001)"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1052/001/
  - titre: "SP 800-88 Rev. 2 - Guidelines for Media Sanitization"
    organisme: NIST
    version: "Rev. 2"
    date: 2025-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r2.pdf
  - titre: "shred - remove files more securely"
    organisme: GNU coreutils
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.gnu.org/software/coreutils/manual/html_node/shred-invocation.html
  - titre: "Using Caution with USB Drives"
    organisme: CISA
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cisa.gov/news-events/news/using-caution-usb-drives
  - titre: "Sécurité - encadrer la maintenance et la destruction des données"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/securite-encadrer-la-maintenance-et-la-destruction-des-donnees
  - titre: "Hardware Additions (T1200)"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1200/
  - titre: "Manage Device Installation with Group Policy"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/client-management/client-tools/manage-device-installation-with-group-policy
  - titre: "Device control in Microsoft Defender for Endpoint"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/defender-endpoint/device-control-overview
  - titre: "Rule Language"
    organisme: USBGuard (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://usbguard.github.io/documentation/rule-language.html
  - titre: "Authorizing (or not) your USB devices to connect to the system"
    organisme: Noyau Linux (documentation)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.kernel.org/usb/authorization.html
  - titre: "hdparm(8)"
    organisme: hdparm (projet), man7.org
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man7.org/linux/man-pages/man8/hdparm.8.html
  - titre: "nvme-sanitize(1)"
    organisme: nvme-cli (projet), pages de manuel Arch Linux
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://man.archlinux.org/man/nvme-sanitize.1.en
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Supports, clés USB et mise au rebut

## L'essentiel en 3 lignes
- Une clé USB trouvée **ne se branche pas**, même « juste pour voir à qui elle est ».
- Supprimer ou formater **n'efface pas** : les données restent lisibles jusqu'à ce qu'on écrive par-dessus. Et sur un SSD, écrire par-dessus ne suffit pas non plus.
- La méthode la plus sûre se prépare le premier jour : **chiffrer dès l'achat**. Le jour de la mise au rebut, il suffit de détruire la clé.

## Fonctionnement
### Une clé USB peut être autre chose qu'une clé
| Elle semble être | Elle peut être | Effet |
|---|---|---|
| Un stockage | Un stockage avec un fichier piégé | L'utilisateur ouvre, le code s'exécute |
| Un stockage | Un **clavier** qui tape tout seul | Commandes lancées en quelques secondes |
| Un câble de charge | Un câble avec électronique cachée | Idem |
| Un stockage | Un dispositif destructeur | Ordinateur endommagé |

L'ordinateur fait confiance à ce que l'appareil **déclare être**. L'antivirus examine des fichiers ; il n'examine pas un clavier. C'est pourquoi le contrôle utile porte sur le **type d'appareil** autant que sur les fichiers.

Le support amovible reste aussi un moyen d'atteindre les réseaux **isolés**. MITRE cite plusieurs groupes et logiciels qui l'emploient dans ce but, d'Agent.btz à APT28 [S1]. Dans l'autre sens, il sert à faire **sortir** des données [S2].

### Où sont vraiment les données ?
```text
 Table des fichiers :  rapport.doc ─► blocs 120 à 180        SUPPRIMER efface cette ligne
 Blocs            :  [..données..données..données..]         ...et laisse ceci intact
```

**Légende** : ✅ non récupérable · ⚠️ incertain · ❌ récupérable

| Action | Effet réel | Récupérable ? |
|---|---|---|
| Mettre à la corbeille | Déplacement | ❌ Oui, d'un clic |
| Supprimer | Retire la référence | ❌ Oui, avec un logiciel gratuit |
| Formatage rapide | Nouvelle table vide | ❌ Souvent oui |
| Réécriture complète, disque magnétique | Remplace les blocs accessibles | ✅ Non, par des moyens ordinaires |
| Réécriture complète, **SSD ou clé** | Une partie échappe à l'écriture | ⚠️ **Peut-être** |

### Pourquoi un SSD est différent
Un SSD contient plus de mémoire qu'il n'en annonce : une réserve sert à l'endurance et à la vitesse. Le NIST donne l'exemple d'un support de 1024 Go dont 900 seulement sont accessibles ; des données peuvent se trouver dans **les 1024** [S3]. Le contrôleur choisit où il écrit, et une copie ancienne peut rester dans la réserve.

La commande `shred` souffre de limites voisines : elle suppose que l'on réécrit au même endroit, ce que beaucoup de systèmes de fichiers modernes ne garantissent pas [S4].

### Les trois méthodes du NIST
La révision 2 du guide SP 800-88, de septembre 2025, garde trois niveaux [S3] :

| Méthode | Résiste à | Exemple | Support réutilisable ? |
|---|---|---|---|
| **Clear** (nettoyer) | Outils simples, par l'interface normale | Réécriture, remise à l'état d'usine | Oui |
| **Purge** (purger) | Techniques de laboratoire avancées | Commande d'effacement intégrée, effacement cryptographique | En principe oui |
| **Destroy** (détruire) | Idem, et le support ne sert plus | Broyage, incinération | Non |

Le guide conseille la purge plutôt que le nettoyage **quand elle est possible**. Pour les techniques précises de chaque support, il renvoie désormais à la norme **IEEE 2883**, au lieu de les lister lui-même.

Le **champ magnétique** (démagnétisation) n'est plus une valeur sûre : beaucoup d'appareils sont trop faibles pour les disques récents, et le NIST ne le compte pas comme une destruction. Sur une mémoire flash, il n'agit pas.

### L'effacement cryptographique
Si tout a toujours été chiffré, détruire **la clé** rend les données illisibles en une seconde, réserve du SSD comprise. Le NIST y met des conditions [S3] :
- chiffrement solide, **128 bits de sécurité au moins**, avec une clé vraiment aléatoire ;
- données chiffrées **depuis le début**, jamais écrites en clair avant ;
- **toutes** les copies de la clé détruites, sauvegardes et séquestre compris.

Pour un stockage en nuage, où l'on n'a jamais le disque en main, c'est parfois la **seule** purge possible.

## Risques et attaques
| Situation | Ce qui fuit | Parade |
|---|---|---|
| Ordinateur donné ou revendu | Documents, mots de passe du navigateur | Purge vérifiée avant de sortir |
| Disque en panne renvoyé en garantie | Tout : il est illisible **pour vous** seulement | Garantie avec conservation du disque |
| Fin de location | Disque de **photocopieur** ou d'imprimante | Clause d'effacement, attestation |
| Carton « à jeter » dans un couloir | Disques, badges, papiers | Conteneur fermé, inventaire |
| Prestataire de destruction | Disques revendus | Attestation avec numéros de série, contrôle par sondage |
| Clé USB perdue | Tout son contenu | Chiffrement obligatoire |
| Papier | Dossiers, organigrammes | Broyeur à coupe croisée |

### Les supports auxquels on ne pense pas
Téléphones, carte mémoire d'un appareil photo, enregistreur de caméras, commutateur et pare-feu (configuration, clés VPN), automate, objet connecté, box, montre, cartouche de sauvegarde, carte de gestion à distance d'un serveur.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ne pas brancher une clé inconnue ; la remettre au service informatique | Essentiel | Recommandation | CISA [S5] |
| Séparer clés personnelles et professionnelles | Essentiel | Recommandation | CISA [S5] |
| Désactiver l'exécution automatique | Essentiel | Recommandation | CISA [S5], MITRE M1042 [S2] |
| Supprimer les données de façon sécurisée avant rebut, réparation ou fin de location | Essentiel | Recommandation | CNIL [S6] |
| Procédure écrite de suppression sécurisée | Essentiel | Recommandation | CNIL [S6] |
| Chiffrer clés USB et disques dès la mise en service | Essentiel | Avis | WerbSavoir, voir [[Chiffrement_des_donnees_au_repos]] |
| Vérifier le résultat, pas seulement lancer la commande | Renforcé | Recommandation | NIST SP 800-88r2 [S3] |
| Garder un certificat par support | Renforcé | Recommandation | NIST SP 800-88r2 [S3] |
| N'autoriser que les appareils USB approuvés | Renforcé | Recommandation | MITRE, M1034 [S7] |
| Purge plutôt que nettoyage quand c'est possible | Renforcé | Recommandation | NIST SP 800-88r2 [S3] |
| Destruction physique pour un support très sensible ou en panne | Élevé | Recommandation | NIST SP 800-88r2 [S3] |

### Limiter les appareils USB
| Système | Outil | Principe |
|---|---|---|
| Windows | Restrictions d'installation de périphériques, par stratégie de groupe [S8] | Autoriser par identifiant ou par classe, refuser le reste |
| Windows, avec Defender for Endpoint | Contrôle des appareils [S9] | Règles fines : lecture seule, par groupe, avec journal |
| Linux | USBGuard [S10] | Liste de règles `allow`, `block`, `reject` ; blocage par défaut |
| Linux, sans logiciel | `authorized_default` à 0 dans `/sys/bus/usb` [S11] | Tout nouvel appareil attend une autorisation |

Commencer en mode **journal** : on découvre toujours une balance, un lecteur ou une imprimante oubliés. Garder un accès de secours, car bloquer les claviers bloque aussi l'administrateur.

Quand il faut faire entrer des fichiers dans un réseau sensible, un poste d'analyse dédié, dit **station blanche**, contrôle les supports et ne transmet que les fichiers.

### Choisir la bonne méthode
| Support | Reste dans l'entreprise | Sort de l'entreprise | En panne |
|---|---|---|---|
| Disque magnétique | Réécriture complète | Effacement intégré, vérifié | Destruction |
| SSD SATA | Effacement intégré | Effacement **renforcé** ou cryptographique | Destruction |
| SSD NVMe | `nvme format` ou `sanitize` | `sanitize` | Destruction |
| Clé USB, carte mémoire | Réécriture, risque accepté | Destruction, sauf si chiffrée depuis l'origine | Destruction |
| Téléphone | Réinitialisation, comptes retirés | Idem, si chiffré | Destruction |
| Papier | — | Broyage | — |

Ces choix sont un **avis**, à ajuster selon la sensibilité.

### Les commandes sous Linux
**Destructrices et sans retour.** Débrancher les autres disques, vérifier le nom **et** le numéro de série.
```bash
lsblk -o NAME,SIZE,MODEL,SERIAL            # identifier, deux fois
nvme sanitize /dev/nvme0 --sanact=start-crypto-erase --wait   # SSD NVMe, si pris en charge ; attend la fin
blkdiscard --secure /dev/sdX               # si le matériel le permet
cryptsetup luksErase /dev/sdX2             # volume LUKS : détruit les clés
```
Pour un SSD SATA, `hdparm` propose `--security-erase-enhanced`. Sa propre documentation le signale comme **dangereux** [S12] : préférer l'outil du fabricant. L'option `--preq` de `nvme sanitize` demande au disque d'échouer s'il ne sait pas faire une vraie purge au sens de l'IEEE 2883 [S13].

### Le certificat
Pour chaque support : marque, modèle, **numéro de série**, sensibilité, méthode, outil et version, résultat de la vérification, destination, nom, date, signature. Le NIST en donne un modèle en annexe [S3]. Une facture « destruction de 40 disques » ne prouve rien sur **votre** disque.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout se passe dans des fichiers image, en conteneur sans réseau. Ne jamais lancer ces commandes sur `/dev/sd…` ou `/dev/nvme…` d'une machine utilisée.

### 1. Supprimer n'efface pas
Un faux dossier médical est écrit dans une image de clé, puis « effacé » de plusieurs façons :
```bash
# effacer.sh : ce qui reste d'un fichier « supprimé », dans une image de disque
set -e
IMG=cle.img; SECRET="DOSSIER-MEDICAL-4521"
cherche() { echo "$(grep -a -c "$SECRET" $IMG || true) trace(s) : $1"; }
dd if=/dev/zero of=$IMG bs=1M count=16 status=none
mkfs.ext4 -q -O ^has_journal $IMG
seq 1 200 | sed "s/.*/$SECRET ligne &/" > secret.txt
debugfs -w -R "write secret.txt secret.txt" $IMG >/dev/null 2>&1; cherche "Fichier présent"
debugfs -w -R "rm secret.txt" $IMG >/dev/null 2>&1; cherche "Après suppression"
mkfs.ext4 -q -F -O ^has_journal -E nodiscard $IMG; cherche "Après formatage rapide"
cp $IMG copie.img
mkfs.ext4 -q -F -O ^has_journal $IMG; cherche "Après formatage qui libère les blocs (TRIM)"
mv copie.img $IMG
dd if=/dev/zero of=$IMG bs=1M count=16 conv=notrunc status=none; cherche "Après réécriture complète"
```
```text
200 trace(s) : Fichier présent
200 trace(s) : Après suppression
200 trace(s) : Après formatage rapide
0 trace(s) : Après formatage qui libère les blocs (TRIM)
0 trace(s) : Après réécriture complète
```
**À retenir**
- Après suppression **et** après un formatage rapide, les 200 lignes sont toujours là, lisibles par une simple recherche de texte.
- Avec l'option par défaut, `mkfs.ext4` ordonne aussi de **libérer** les blocs (TRIM). Ici, les traces disparaissent, car le conteneur vide vraiment le fichier. Sur un vrai SSD, le contrôleur décide quand et comment il le fait : ce n'est pas une preuve d'effacement.
- Le même mot, « formater », donne donc deux résultats opposés selon une option. D'où l'obligation de **vérifier**.

### 2. Détruire la clé, et la copie oubliée
```bash
# crypto.sh : effacement cryptographique d'un volume LUKS
set -e
IMG=volume.img; dd if=/dev/zero of=$IMG bs=1M count=32 status=none
printf 'phrase-de-lab' > cle
cryptsetup -q luksFormat --type luks2 --pbkdf pbkdf2 --pbkdf-force-iterations 1000 $IMG cle
essai() { if cryptsetup open --test-passphrase --key-file cle $IMG 2>/dev/null; then echo "$1 : la clé ouvre le volume"; else echo "$1 : la clé n'ouvre plus rien"; fi; }
essai "Avant"
cryptsetup luksHeaderBackup $IMG --header-backup-file entete.bak
cryptsetup -q luksErase $IMG; essai "Après luksErase"
cryptsetup -q luksHeaderRestore $IMG --header-backup-file entete.bak; essai "Après retour d'une vieille copie de l'en-tête"
```
```text
Avant : la clé ouvre le volume
Après luksErase : la clé n'ouvre plus rien
Après retour d'une vieille copie de l'en-tête : la clé ouvre le volume
```
**À retenir** : la destruction de la clé est immédiate et efficace, jusqu'à ce que quelqu'un retrouve une **sauvegarde de l'en-tête**. Avant d'annoncer « effacé », chercher les copies : sauvegardes, séquestre dans l'annuaire, clé de récupération imprimée.

**Limite** : exécuté avec cryptsetup 2.7.5 sur Debian 13, sur des fichiers image. Les commandes NVMe, `hdparm` et `blkdiscard` viennent de leur documentation et **n'ont pas été lancées** sur du matériel. Le nombre d'itérations du script est réduit pour aller vite : ne pas le reprendre.

## Fiches liées
- [[Chiffrement_des_donnees_au_repos]]
- [[Zones_et_controle_d_acces]]
- [[Telephone_perdu_vole_ou_espionne]]
- [[Fuite_de_donnees]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]

## Sources
- [S1] *Replication Through Removable Media (T1091)*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/techniques/T1091/
- [S2] *Exfiltration over USB (T1052.001)*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/techniques/T1052/001/
- [S3] *SP 800-88 Rev. 2 - Guidelines for Media Sanitization*, NIST, version Rev. 2, 2025-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r2.pdf
- [S4] *shred : remove files more securely*, GNU coreutils, version consultée le 2026-12-27, 2026-12-27 — https://www.gnu.org/software/coreutils/manual/html_node/shred-invocation.html
- [S5] *Using Caution with USB Drives*, CISA, version consultée le 2026-12-27, 2026-12-27 — https://www.cisa.gov/news-events/news/using-caution-usb-drives
- [S6] *Sécurité : encadrer la maintenance et la destruction des données*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/securite-encadrer-la-maintenance-et-la-destruction-des-donnees
- [S7] *Hardware Additions (T1200)*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/techniques/T1200/
- [S8] *Manage Device Installation with Group Policy*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/windows/client-management/client-tools/manage-device-installation-with-group-policy
- [S9] *Device control in Microsoft Defender for Endpoint*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/defender-endpoint/device-control-overview
- [S10] *Rule Language*, USBGuard (projet), version consultée le 2026-12-27, 2026-12-27 — https://usbguard.github.io/documentation/rule-language.html
- [S11] *Authorizing (or not) your USB devices to connect to the system*, Noyau Linux (documentation), version consultée le 2026-12-27, 2026-12-27 — https://docs.kernel.org/usb/authorization.html
- [S12] *hdparm(8)*, hdparm (projet), man7.org, version consultée le 2026-12-27, 2026-12-27 — https://man7.org/linux/man-pages/man8/hdparm.8.html
- [S13] *nvme-sanitize(1)*, nvme-cli (projet), pages de manuel Arch Linux, version consultée le 2026-12-27, 2026-12-27 — https://man.archlinux.org/man/nvme-sanitize.1.en
