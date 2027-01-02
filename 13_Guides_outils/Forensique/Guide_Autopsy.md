---
id: SAV-13-024
titre: "Autopsy et The Sleuth Kit - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Forensique
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-26
sources:
  - titre: "Autopsy - site officiel"
    organisme: Sleuth Kit Labs
    version: "page consultée"
    date: 2026-12-26
    url: https://www.autopsy.com/
  - titre: "Autopsy User Documentation - Quick Start Guide"
    organisme: Sleuth Kit Labs
    version: "4.22.1"
    date: 2026-12-26
    url: https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/quick_start_guide.html
  - titre: "Autopsy User Documentation - Ingest Modules"
    organisme: Sleuth Kit Labs
    version: "4.22.1"
    date: 2026-12-26
    url: https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/ingest_page.html
  - titre: "Autopsy 4.23.1 - publication"
    organisme: Sleuth Kit Labs
    version: "4.23.1"
    date: 2026-05-07
    url: https://github.com/sleuthkit/autopsy/releases/tag/autopsy-4.23.1
  - titre: "fls - manuel"
    organisme: The Sleuth Kit
    version: "page consultée"
    date: 2026-12-26
    url: https://www.sleuthkit.org/sleuthkit/man/fls.html
  - titre: "mmls - manuel"
    organisme: The Sleuth Kit
    version: "page consultée"
    date: 2026-12-26
    url: https://www.sleuthkit.org/sleuthkit/man/mmls.html
  - titre: "icat - manuel"
    organisme: The Sleuth Kit
    version: "page consultée"
    date: 2026-12-26
    url: https://www.sleuthkit.org/sleuthkit/man/icat.html
  - titre: "mactime - manuel"
    organisme: The Sleuth Kit
    version: "page consultée"
    date: 2026-12-26
    url: https://www.sleuthkit.org/sleuthkit/man/mactime.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Autopsy et The Sleuth Kit : guide et aide-mémoire

## L'essentiel en 3 lignes
- Autopsy analyse une **copie de disque** : fichiers supprimés, historique web, chronologie, recherche de mots.
- C'est l'interface graphique de **The Sleuth Kit** (TSK), dont les commandes `mmls`, `fls` et `icat` fonctionnent aussi seules.
- On ne travaille **jamais sur l'original** : copie, empreinte, puis analyse.

## Fonctionnement
### Autopsy ou The Sleuth Kit ?
| Besoin | Outil |
|---|---|
| Enquête complète, rapport, recherche de mots | **Autopsy** |
| Réponse rapide, serveur sans écran, script | **TSK** |
| Comprendre ce que fait Autopsy | **TSK**, puis comparer |

Autopsy est libre et gratuit [S1]. Version : **4.23.1** du 7/05/2026 [S4].

### Avant l'analyse
| Étape | Action |
|---|---|
| 1 | Débrancher ou bloquer l'écriture sur le disque d'origine |
| 2 | Copier : image brute (`dd`) ou **E01**, les deux formats lus par Autopsy [S2] |
| 3 | Calculer l'empreinte SHA-256 et la consigner |
| 4 | Dupliquer la copie, analyser le double |
| 5 | Noter date, heure, opérateur, fuseau |

Un disque chiffré (BitLocker, LUKS) copié éteint est **illisible** sans la clé : la chercher avant d'éteindre.

### Une suppression n'efface pas
| Moment | Ce qui se passe |
|---|---|
| Suppression | Le nom est marqué libre, le contenu reste |
| Tant que l'espace n'est pas réutilisé | Récupération possible |
| Réécriture | Contenu perdu |
| SSD avec TRIM | Contenu souvent perdu **très vite** |

## Aide-mémoire : Autopsy
### Créer une affaire
1. *Create New Case* : nom, dossier de travail, numéro, enquêteur [S2].
2. *Add Data Source* : image, disque local ou dossier. Pour une image découpée, choisir le **premier** fichier [S2].
3. Choisir le **fuseau horaire** de la machine étudiée, pas le vôtre.
4. Choisir les modules d'analyse.
5. Lire les résultats pendant que l'analyse continue.

Une seule affaire ouverte à la fois ; le rapport se fait par affaire [S2].

### Modules d'analyse

**Légende** : ✅ dès le départ · ⚠️ ensuite, ou selon le cas

| Module [S2] | Apport | Premier passage ? |
|---|---|---|
| *Recent Activity* | Navigateurs, registre | ✅ Oui |
| *Hash Lookup* | Écarte les fichiers connus, signale les mauvais | ✅ Oui |
| *File Type Identification* | Vrai type, d'après le contenu | ✅ Oui |
| *Extension Mismatch Detector* | Extension qui ment | ✅ Oui |
| *Embedded File Extraction* | Ouvre ZIP et documents | ✅ Oui |
| *Email Parser* | MBOX, PST | ⚠️ Selon le cas |
| *Encryption Detection* | Fichiers chiffrés | ✅ Oui |
| *Keyword Search* | Mots, expressions | ⚠️ Ensuite : long |
| *PhotoRec Carver* | Récupère dans l'espace libre | ⚠️ Ensuite : long |
| *Picture Analyzer* | Données EXIF des photos | ⚠️ Selon le cas |
| *Data Source Integrity* | Contrôle la somme interne d'une image E01 | ✅ Oui |

Autopsy traite d'abord les dossiers des **utilisateurs** [S3] : les premiers résultats utiles arrivent vite. Un module peut être relancé plus tard : clic droit sur la source, *Run Ingest Modules* [S3].

### Vues utiles
| Vue | Question |
|---|---|
| *Timeline* | Que s'est-il passé entre 18 h et 19 h ? |
| *Keyword Search* | Où ce mot apparaît-il ? |
| *Communications* | Qui a écrit à qui ? |
| *Discovery* | Images, vidéos et documents par critère |
| *Tags* | Marquer une pièce pour le rapport |
| *Generate Report* | Produire le rapport HTML ou tableur |

## Aide-mémoire : The Sleuth Kit
| Commande | Effet |
|---|---|
| `mmls disque.dd` | Partitions et espaces **non utilisés** [S6] |
| `fsstat -o 2048 disque.dd` | Système de fichiers |
| `fls -r -p -o 2048 disque.dd` | Tous les noms, chemin complet [S5] |
| `fls -r -p -d -o 2048 disque.dd` | **Supprimés** seulement [S5] |
| `istat -o 2048 disque.dd 518` | Détail d'un fichier |
| `icat -o 2048 disque.dd 518 > f` | Extraire par numéro [S7] |
| `icat -r -o 2048 disque.dd 518 > f` | Extraire un fichier supprimé [S7] |
| `fls -r -m / -o 2048 disque.dd > corps.txt` | Données pour la chronologie [S5] |
| `mactime -b corps.txt -d -z UTC` | Chronologie en CSV [S8] |
| `tsk_recover -e -o 2048 disque.dd sortie/` | Extraire tout, supprimés compris |

`-o` se compte en **secteurs** : c'est la colonne *Start* de `mmls`. L'oublier est l'erreur la plus courante.

### Lire `fls`
```text
r/r * 518:	DOCS/_lients.csv
 │  │  │        └ nom ; en FAT, la première lettre est perdue à la suppression
 │  │  └ numéro à donner à icat
 │  └ * = supprimé
 └ r = fichier, d = dossier, v = élément virtuel créé par TSK
```

### Lire `mactime`
| Lettre | Sens |
|---|---|
| `m` | Contenu **m**odifié |
| `a` | **A**ccès |
| `c` | Propriétés **c**hangées |
| `b` | Naissance (*birth*), création |

FAT garde l'heure **locale** et, pour l'accès, seulement le **jour** : d'où des lignes à 00:00:00 qui ne signifient pas « minuit ».

### Pièges
| Piège | Conséquence | Parade |
|---|---|---|
| Mauvais fuseau | Chronologie décalée | Le noter à la copie |
| Horloge de la machine fausse | Idem | Relever l'écart, option `-s` de `fls` [S5] |
| Date modifiée exprès | Fausse piste | Croiser avec journaux et registre |
| Fichier récupéré partiel | Faux contenu | Comparer taille et type |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Analyse de l'original | Preuve altérée | Bloqueur d'écriture, copie |
| Empreinte non calculée | Preuve contestable | SHA-256 dès la copie |
| Fichier malveillant ouvert depuis l'affaire | Infection | Machine d'analyse isolée |
| Données personnelles sans lien | Atteinte à la vie privée | Périmètre écrit, accès limité |
| Enquête interne sans cadre | Preuve rejetée | Avis juridique, voir [[Preservation_des_preuves]] |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Travail sur une copie, original protégé en écriture | Essentiel | Avis | — |
| Empreinte SHA-256 calculée à la copie et contrôlée à la fin | Essentiel | Avis | — |
| Fuseau et écart d'horloge consignés | Renforcé | Avis | [S5] |
| Poste d'analyse isolé et stockage chiffré | Renforcé | Avis | — |
| Périmètre de recherche écrit avant l'analyse | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y sleuthkit fdisk dosfstools mtools file
mkdir -p ~/lab && cd ~/lab
```

**`disque.sh`**
```bash
#!/usr/bin/env bash
# disque.sh : fabrique une image de disque de test, avec un fichier supprimé et une fausse extension
set -e
rm -f disque.dd part.dd; export TZ=UTC
truncate -s 32M disque.dd
printf 'label: dos\nstart=2048, type=c\n' | sfdisk -q disque.dd
truncate -s 31M part.dd; mkfs.vfat -F 16 -n LAB part.dd >/dev/null
printf 'Compte rendu de reunion\n' > note.txt
printf 'client;montant\nFictif SA;1200\nExemple SARL;800\n' > clients.csv
base64 -d <<< iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg== > image.png
touch -d '2026-03-02 09:00' note.txt; touch -d '2026-03-02 18:42' clients.csv; touch -d '2026-03-02 18:45' image.png
mmd -i part.dd ::/DOCS
mcopy -m -i part.dd note.txt ::/DOCS/; mcopy -m -i part.dd clients.csv ::/DOCS/; mcopy -m -i part.dd image.png ::/DOCS/facture.pdf
mdel -i part.dd ::/DOCS/clients.csv
dd if=part.dd of=disque.dd bs=512 seek=2048 conv=notrunc status=none
sha256sum disque.dd > disque.sha256; rm -f part.dd note.txt clients.csv image.png
```

Le script crée trois fichiers, puis en **supprime** un et en **déguise** un autre. À vous de les retrouver.
```bash
bash disque.sh
echo "== Partitions";          mmls disque.dd | tail -3
echo "== Fichiers (* = supprimé)"; fls -r -p -o 2048 disque.dd | grep DOCS/
N=$(fls -r -p -d -o 2048 disque.dd | sed -n 's/.*\* \([0-9]*\):.*lients.*/\1/p')
echo "== Contenu récupéré, numéro $N"; icat -r -o 2048 disque.dd $N
F=$(fls -r -p -o 2048 disque.dd | sed -n 's/^r\/r \([0-9]*\):.*facture.pdf/\1/p')
echo "== Vrai type de facture.pdf"; icat -o 2048 disque.dd $F | file -b -
echo "== Chronologie"; fls -r -p -m / -o 2048 disque.dd > corps.txt
mactime -b corps.txt -d -z UTC 2026-03-02..2026-03-03 2>/dev/null | grep 'm..b' | cut -d, -f1,3,8
echo "== Preuve intacte"; sha256sum -c disque.sha256
```

Résultat obtenu :
```text
== Partitions
000:  Meta      0000000000   0000000000   0000000001   Primary Table (#0)
001:  -------   0000000000   0000002047   0000002048   Unallocated
002:  000:000   0000002048   0000065535   0000063488   Win95 FAT32 (0x0c)
== Fichiers (* = supprimé)
r/r 517:	DOCS/note.txt
r/r * 518:	DOCS/_lients.csv
r/r 519:	DOCS/facture.pdf
== Contenu récupéré, numéro 518
client;montant
Fictif SA;1200
Exemple SARL;800
== Vrai type de facture.pdf
PNG image data, 1 x 1, 8-bit/color RGBA, non-interlaced
== Chronologie
Mon Mar 02 2026 09:00:00,m..b,"/DOCS/note.txt"
Mon Mar 02 2026 18:42:00,m..b,"/DOCS/_lients.csv (deleted)"
Mon Mar 02 2026 18:45:00,m..b,"/DOCS/facture.pdf"
== Preuve intacte
disque.dd: OK
```

**Pour aller plus loin, dans Autopsy** : ouvrir `disque.dd`, activer *File Type Identification* et *Extension Mismatch Detector*. Autopsy devrait signaler `facture.pdf` et montrer le fichier supprimé. **À VÉRIFIER : cette partie graphique n'a pas été exécutée** ; seules les commandes ci-dessus l'ont été.

**Questions**
1. Pourquoi le nom `_lients.csv` a-t-il perdu sa première lettre ?
2. Quel module d'Autopsy aurait trouvé la fausse facture ?
3. L'empreinte est identique à la fin : qu'est-ce que cela prouve ?

*Réponses :* 1. FAT marque un fichier supprimé en remplaçant cette lettre. 2. *Extension Mismatch Detector*. 3. L'analyse n'a rien modifié dans la copie.

## Fiches liées
- [[Preservation_des_preuves]]
- [[Guide_Volatility_3]]
- [[Guide_Sysinternals]]
- [[Guide_KAPE]]
- [[Guide_Velociraptor]]
- [[Guide_CyberChef]]

## Sources
- [S1] *Autopsy - site officiel*, Sleuth Kit Labs, version page consultée, 2026-12-26 — https://www.autopsy.com/
- [S2] *Autopsy User Documentation - Quick Start Guide*, Sleuth Kit Labs, version 4.22.1, 2026-12-26 — https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/quick_start_guide.html
- [S3] *Autopsy User Documentation - Ingest Modules*, Sleuth Kit Labs, version 4.22.1, 2026-12-26 — https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/ingest_page.html
- [S4] *Autopsy 4.23.1 - publication*, Sleuth Kit Labs, version 4.23.1, 2026-05-07 — https://github.com/sleuthkit/autopsy/releases/tag/autopsy-4.23.1
- [S5] *fls - manuel*, The Sleuth Kit, version page consultée, 2026-12-26 — https://www.sleuthkit.org/sleuthkit/man/fls.html
- [S6] *mmls - manuel*, The Sleuth Kit, version page consultée, 2026-12-26 — https://www.sleuthkit.org/sleuthkit/man/mmls.html
- [S7] *icat - manuel*, The Sleuth Kit, version page consultée, 2026-12-26 — https://www.sleuthkit.org/sleuthkit/man/icat.html
- [S8] *mactime - manuel*, The Sleuth Kit, version page consultée, 2026-12-26 — https://www.sleuthkit.org/sleuthkit/man/mactime.html
