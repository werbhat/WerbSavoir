---
id: SAV-13-023
titre: "Volatility 3 - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Forensique
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Volatility 3 - README"
    organisme: Volatility Foundation
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/volatilityfoundation/volatility3
  - titre: "Volatility 3 - Volatility 3 Basics"
    organisme: Volatility Foundation
    version: "2.29.0"
    date: 2026-12-26
    url: https://volatility3.readthedocs.io/en/latest/basics.html
  - titre: "Volatility 3 - Linux Tutorial"
    organisme: Volatility Foundation
    version: "2.29.0"
    date: 2026-12-26
    url: https://volatility3.readthedocs.io/en/latest/getting-started-linux-tutorial.html
  - titre: "Volatility 3 - Windows Tutorial"
    organisme: Volatility Foundation
    version: "2.29.0"
    date: 2026-12-26
    url: https://volatility3.readthedocs.io/en/latest/getting-started-windows-tutorial.html
  - titre: "Volatility 3 2.28.2 - publication"
    organisme: Volatility Foundation
    version: "2.28.2"
    date: 2026-09-17
    url: https://github.com/volatilityfoundation/volatility3/releases/tag/v2.28.2
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Volatility 3 : guide et aide-mémoire

## L'essentiel en 3 lignes
- Volatility 3 lit une **copie de la mémoire vive** et y retrouve processus, connexions, commandes et code injecté.
- Il voit ce que le disque ne montre pas : un programme effacé mais **encore en cours**, ou un code qui n'a jamais été écrit sur disque.
- Il **ne capture pas** la mémoire [S3] : la capture se fait avant, avec un autre outil, et une seule fois.

## Fonctionnement
### Pourquoi la mémoire

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Trace | Disque | Mémoire |
|---|---|---|
| Processus en cours | ❌ Non | ✅ **Oui** |
| Connexions ouvertes | ❌ Non | ✅ **Oui** |
| Code injecté dans un programme sain | ❌ Non | ✅ **Oui** |
| Programme lancé puis effacé | ⚠️ Difficile | ✅ **Oui** |
| Clés et mots de passe en clair | ⚠️ Rare | ⚠️ Possible |
| Historique ancien | ✅ **Oui** | ❌ Non |

La mémoire disparaît à l'extinction. Elle se copie donc **avant** le disque : voir [[Preservation_des_preuves]].

### Capturer
| Système | Moyen |
|---|---|
| Linux | **AVML**, cité par la documentation de Volatility [S3] |
| Windows | Outil de capture d'un éditeur reconnu, lancé depuis un support externe |
| Machine virtuelle | Instantané **avec mémoire** depuis l'hyperviseur : la méthode la plus propre |

Règles : noter l'heure et l'opérateur, écrire sur un support externe, calculer l'empreinte aussitôt, travailler sur une **copie**. Toute capture dans le système modifie un peu la mémoire : le consigner.

### Trois notions
| Notion [S2] | Sens |
|---|---|
| **Couche** (*layer*) | Traduit une adresse virtuelle en adresse physique, puis en position dans le fichier |
| **Table de symboles** | Décrit la forme des structures du noyau **exact** qui tournait |
| **Module** (*plugin*) | Question posée à la mémoire : `windows.pslist`, `linux.sockstat`… |

Sans la bonne table de symboles, aucun module ne fonctionne. C'est la **première cause d'échec**.

| Système | Table de symboles |
|---|---|
| Windows | Trouvée seule, téléchargée chez Microsoft : accès Internet, ou paquet à placer dans `volatility3/symbols` [S1] |
| Linux | À fournir : une par version de noyau. Dépôt `volatility3-symbols`, ou fabrication avec `dwarf2json` [S3] |

### Installer
```bash
python3 -m venv venv && . venv/bin/activate
pip install volatility3
vol -h
```
Python 3.8 ou plus [S1]. Version de référence : **2.28.2** du 17/09/2026 [S5]. L'analyse de macOS y est annoncée comme en voie d'abandon [S5].

## Aide-mémoire
### Options générales
| Option | Effet |
|---|---|
| `-f <fichier>` | Copie de mémoire |
| `-q` | Masque la progression |
| `-r csv`, `-r json`, `-r pretty` | Format de sortie |
| `-o <dossier>` | Dossier des fichiers extraits |
| `-s <dossier>` | Tables de symboles supplémentaires |
| `--offline` | Aucun téléchargement |
| `--filters "PID,135"` | Filtrer une colonne |

### Windows
| Question | Module |
|---|---|
| Quel système ? | `windows.info` |
| Processus | `windows.pslist`, `windows.pstree` |
| Processus **cachés** ou terminés | `windows.psscan` |
| Comparer les listes | `windows.malware.psxview` |
| Ligne de commande | `windows.cmdline` |
| Commandes tapées | `windows.cmdscan`, `windows.consoles` |
| Connexions | `windows.netscan`, `windows.netstat` |
| Bibliothèques chargées | `windows.dlllist`, `windows.malware.ldrmodules` |
| Code injecté | `windows.malware.malfind` |
| Processus vidé puis remplacé | `windows.malware.hollowprocesses` |
| Services | `windows.svcscan` |
| Fichiers ouverts | `windows.handles --pid <n>`, `windows.filescan` |
| Registre | `windows.registry.hivelist`, `windows.registry.printkey` |
| Tâches planifiées | `windows.registry.scheduled_tasks` |
| Programmes lancés | `windows.registry.userassist`, `windows.registry.amcache` |
| Extraire un fichier | `windows.dumpfiles --pid <n>` |

Dans la version 2.28, les modules de détection sont rangés sous `windows.malware` et `linux.malware`. Les anciens noms, comme `windows.malfind`, restent présents.

### Linux
| Question | Module |
|---|---|
| Quel noyau ? | `banners` |
| Processus | `linux.pslist`, `linux.pstree`, `linux.psscan` |
| Ligne de commande | `linux.psaux` |
| Variables d'environnement | `linux.envars` |
| Connexions | `linux.sockstat` |
| Fichiers en mémoire | `linux.proc.Maps`, `linux.lsof` |
| Commandes tapées dans bash | `linux.bash` |
| Modules du noyau | `linux.lsmod`, `linux.malware.hidden_modules` |
| Code injecté | `linux.malware.malfind` |
| Heure de démarrage | `linux.boottime` |
| Fichiers en cache | `linux.pagecache.Files` |

### Démarche en six questions
1. **Quel système ?** `windows.info` ou `banners`.
2. **Quels processus, lancés par qui ?** L'arbre d'abord.
3. **Avec quelle commande ?** `cmdline`, `psaux`.
4. **Qui parle au réseau ?** `netscan`, `sockstat`.
5. **Du code sans fichier ?** `malfind`.
6. **Extraire** l'élément douteux, calculer son empreinte.

### Ce qui doit alerter
| Constat | Pourquoi |
|---|---|
| `winword.exe` parent de `powershell.exe` | Document piégé |
| `svchost.exe` sans `services.exe` pour parent | Usurpation de nom |
| Nom à une lettre près : `scvhost.exe` | Imitation |
| Présent dans `psscan`, absent de `pslist` | Caché, ou simplement **terminé** : vérifier la date de fin |
| Zone mémoire exécutable **et** modifiable, sans fichier | Injection possible |
| Chemin suivi de `(deleted)` sous Linux | Programme effacé pendant qu'il tourne |
| Exécution depuis `/tmp`, `/dev/shm`, `AppData` | Emplacement inhabituel |

`malfind` signale aussi des programmes **sains** : les moteurs JavaScript et .NET produisent du code en mémoire. C'est un indice, pas une preuve.

### Gagner du temps
```bash
# Une seule passe, un fichier CSV par question
for m in windows.pslist windows.pstree windows.cmdline windows.netscan windows.malware.malfind; do
  vol -q -r csv -f memoire.raw $m > sortie_$m.csv
done
```

### Dépannage
| Message ou symptôme | Cause | Action |
|---|---|---|
| *Unsatisfied requirement … symbol_table_name* | Table absente | `banners`, puis fournir la table de ce noyau **exact** |
| Premier lancement très long | Mise en cache des symboles [S1] | Patienter : une seule fois |
| Colonnes vides ou valeurs absurdes | Capture incohérente | Refaire la capture si possible |
| Aucun système reconnu | Fichier tronqué, format inconnu | Vérifier taille et empreinte |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Extinction avant capture | Preuves perdues | Isoler du réseau **sans éteindre** |
| Copie de mémoire mal rangée | Mots de passe, clés, données personnelles | Chiffrement, accès restreint, effacement prévu |
| Analyse de l'original | Preuve contestable | Copie, empreinte |
| Conclusion sur un seul indice | Erreur | Croiser disque, journaux, réseau |
| Fichier extrait ouvert par curiosité | Infection de l'analyste | Poste d'analyse isolé |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Capture de la mémoire avant extinction, prévue dans la procédure d'incident | Renforcé | Avis | — |
| Empreinte calculée à la capture, analyse sur une copie | Essentiel | Avis | — |
| Copies de mémoire chiffrées et à accès restreint | Essentiel | Avis | — |
| Tables de symboles des noyaux du parc préparées à l'avance | Renforcé | Avis | [S3] |
| Poste d'analyse isolé | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. La cible est une **micro-machine virtuelle** créée pour l'occasion, avec un programme témoin **inoffensif**.

Préparation, avec Internet (environ 1,5 Go), puis couper le réseau :
```bash
apt-get install -y qemu-system-x86 busybox-static cpio socat xz-utils golang-go git python3-venv linux-image-cloud-amd64
K=$(ls /boot | sed -n 's/^vmlinuz-//p'); apt-get install -y linux-image-$K-dbg
git clone --depth 1 https://github.com/volatilityfoundation/dwarf2json && (cd dwarf2json && go build -o /usr/local/bin/dwarf2json .)
python3 -m venv /opt/ot && /opt/ot/bin/pip install volatility3
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

**`memoire.sh`**
```bash
#!/usr/bin/env bash
# memoire.sh : démarre une micro-machine Linux, y lance un processus témoin, puis copie sa mémoire
set -e
rm -rf rac mem.elf; mkdir -p rac/bin rac/proc rac/sys rac/tmp rac/dev; cp /bin/busybox rac/bin/
cat > rac/init <<'I'
#!/bin/busybox sh
/bin/busybox --install -s /bin
export PATH=/bin
mount -t proc proc /proc; mount -t sysfs sys /sys; mount -t devtmpfs dev /dev
ip link set lo up
cp /bin/busybox /tmp/nc; cp /bin/busybox /tmp/sleep
JETON=marqueur-du-lab /tmp/nc -l -p 4444 &
/tmp/sleep 9999 & 
sleep 1; rm /tmp/sleep
echo PRET > /dev/ttyS0
exec sleep 9999
I
chmod +x rac/init; (cd rac && find . | cpio -o -H newc 2>/dev/null | gzip) > initrd.gz
qemu-system-x86_64 -m 256 -kernel /boot/vmlinuz-* -initrd initrd.gz -append "console=ttyS0 quiet" \
  -display none -nic none -serial file:serie.txt -monitor unix:mon.sock,server,nowait -daemonize
for i in $(seq 80); do grep -q PRET serie.txt 2>/dev/null && break; sleep 1; done; sleep 2
printf 'dump-guest-memory %s/mem.elf\nquit\n' "$PWD" | socat -t 30 - UNIX-CONNECT:mon.sock >/dev/null
sleep 1; ls -s --block-size=M mem.elf; sha256sum mem.elf > mem.sha256
```

Fabriquer la capture, puis la table de symboles du noyau :
```bash
bash memoire.sh
mkdir -p symboles/linux
dwarf2json linux --elf /usr/lib/debug/boot/vmlinux-* | xz -1 -T0 > symboles/linux/lab.json.xz
```

Enquêter :
```bash
v() { vol -q -s symboles -f mem.elf "$@" 2>/dev/null; }
echo "== Quel noyau ?";            v banners | grep -o 'Linux version [^ ]*' | sort -u
echo "== Processus hors noyau";    v linux.psaux | awk -F'\t' '$1==1 || $2==1'
echo "== Qui écoute ?";            v linux.sockstat | awk -F'\t' '/LISTEN/{print $2,"PID",$3,"port",$11}'
echo "== Programmes effacés";      v linux.proc.Maps | awk -F'\t' '/deleted/{print $2,"PID",$1,$NF=="" ? "" : $(NF-1)}' | sort -u
echo "== Environnement de nc"; v linux.envars | grep JETON
echo "== Preuve intacte";          sha256sum -c mem.sha256
```

Résultat obtenu :
```text
273M mem.elf
== Quel noyau ?
Linux version 6.12.122+deb13-cloud-amd64
== Processus hors noyau
1	0	sleep	sleep 9999
137	1	nc	/tmp/nc -l -p 4444
138	1	sleep	/tmp/sleep 9999
== Qui écoute ?
nc PID 137 port 4444
== Programmes effacés
sleep PID 138  /tmp/sleep (deleted)
== Environnement de nc
137	1	nc	JETON	marqueur-du-lab
== Preuve intacte
mem.elf: OK
```

**Questions**
1. `ls /tmp` sur la machine ne montrerait plus `sleep`. Pourquoi Volatility le voit-il ?
2. Pourquoi la variable `JETON` est-elle une mauvaise idée pour stocker un secret ?
3. Que se passe-t-il si l'on supprime le dossier `symboles` ?

*Réponses :* 1. Le nom est effacé, mais le contenu reste en mémoire tant que le processus tourne. 2. Toute variable d'environnement se lit dans une copie de mémoire. 3. `banners` marche encore, les modules `linux.*` échouent : leurs structures ne sont plus décrites.

## Fiches liées
- [[Preservation_des_preuves]]
- [[Guide_Autopsy]]
- [[Guide_Sysinternals]]
- [[Guide_Wazuh]]
- [[Guide_YARA]]
- [[Guide_KAPE]]
- [[Guide_Velociraptor]]

## Sources
- [S1] *Volatility 3 - README*, Volatility Foundation, version page consultée, 2026-12-26 — https://github.com/volatilityfoundation/volatility3
- [S2] *Volatility 3 - Volatility 3 Basics*, Volatility Foundation, version 2.29.0, 2026-12-26 — https://volatility3.readthedocs.io/en/latest/basics.html
- [S3] *Volatility 3 - Linux Tutorial*, Volatility Foundation, version 2.29.0, 2026-12-26 — https://volatility3.readthedocs.io/en/latest/getting-started-linux-tutorial.html
- [S4] *Volatility 3 - Windows Tutorial*, Volatility Foundation, version 2.29.0, 2026-12-26 — https://volatility3.readthedocs.io/en/latest/getting-started-windows-tutorial.html
- [S5] *Volatility 3 2.28.2 - publication*, Volatility Foundation, version 2.28.2, 2026-09-17 — https://github.com/volatilityfoundation/volatility3/releases/tag/v2.28.2
