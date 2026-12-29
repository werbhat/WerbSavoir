---
id: SAV-13-034
titre: "YARA - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Detection_IDS_IPS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "YARA - Writing YARA rules"
    organisme: VirusTotal
    version: "4.5"
    date: 2026-12-27
    url: https://yara.readthedocs.io/en/stable/writingrules.html
  - titre: "YARA - Running YARA from the command line"
    organisme: VirusTotal
    version: "4.5"
    date: 2026-12-27
    url: https://yara.readthedocs.io/en/stable/commandline.html
  - titre: "YARA - PE module"
    organisme: VirusTotal
    version: "4.5"
    date: 2026-12-27
    url: https://yara.readthedocs.io/en/stable/modules/pe.html
  - titre: "YARA - README"
    organisme: VirusTotal
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/VirusTotal/yara/master/README.md
  - titre: "YARA-X - Differences with YARA"
    organisme: VirusTotal
    version: "YARA-X 1.x"
    date: 2026-12-27
    url: https://virustotal.github.io/yara-x/docs/writing_rules/differences-with-yara/
  - titre: "YARA-X - Commands"
    organisme: VirusTotal
    version: "YARA-X 1.x"
    date: 2026-12-27
    url: https://virustotal.github.io/yara-x/docs/cli/commands/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# YARA : guide et aide-mémoire

## L'essentiel en 3 lignes
- YARA cherche des **motifs dans des fichiers ou dans la mémoire** : textes, octets, expressions, structure. Une règle = des motifs et une condition.
- Commande à connaître : `yara -r -s regles.yar dossier/` (dossiers compris, avec les motifs trouvés).
- YARA **constate**, il ne bloque ni ne supprime rien. Le programme d'origine est en **maintenance** ; son successeur s'appelle **YARA-X** (commande `yr`) [S4].

## Fonctionnement
### Ce que YARA fait, et ne fait pas
| Outil | Cherche dans | Exemple de question |
|---|---|---|
| **YARA** | Fichiers, mémoire d'un processus | Ce programme appartient-il à telle famille ? |
| [[Regles_Sigma]] | Journaux | Une commande suspecte a-t-elle été lancée ? |
| [[Guide_Suricata]] | Trafic réseau | Cette connexion ressemble-t-elle à une attaque connue ? |
| Antivirus | Fichiers, comportement | Faut-il bloquer ce fichier maintenant ? |

On s'en sert surtout pour :
- **chercher dans tout un parc** un fichier trouvé sur un poste, même légèrement modifié ;
- **classer** des échantillons ;
- fouiller une **image mémoire** ([[Guide_Volatility_3]]) ou un disque saisi ([[Guide_Autopsy]]).

### YARA ou YARA-X ?
| | YARA | YARA-X |
|---|---|---|
| Commande | `yara`, `yarac` | `yr scan`, `yr compile` [S6] |
| Dernière version relevée | 4.6.0 (27/10/2026) | 1.25.0 (26/11/2026) |
| Avenir | Maintenance : corrections, pas de grande nouveauté [S4] | Développement actif |
| Paquet Debian 13 | 4.5.2 : version des essais de cette fiche | — |

La plupart des règles passent de l'un à l'autre sans changement. Les différences qui gênent [S5] :

| Point | YARA | YARA-X |
|---|---|---|
| `{` dans une expression régulière | Accepté tel quel | À échapper : `\{` |
| Échappement inconnu (`\R`) | Ignoré | Erreur |
| Motif `base64` | Toute longueur | Au moins 3 caractères |
| Expressions anciennes | — | Option `--relaxed-re-syntax` [S6] |

### Anatomie d'une règle
```yara
import "pe"                          // module facultatif

rule Nom_de_la_regle : etiquette     // étiquette : sert à filtrer avec -t
{
    meta:                            // information : sans effet sur la recherche
        description = "Ce que la règle cherche, et pourquoi"
        auteur = "@WerbHat"
        date = "2026-12-27"
    strings:                         // les motifs
        $texte = "phrase exacte" ascii wide nocase
        $octets = { 4D 5A ?? 00 [2-6] FF }
        $regex = /id=[0-9a-f]{8}/
    condition:                       // seule partie obligatoire
        uint16(0) == 0x5A4D and filesize < 2MB and 2 of them
}
```

### Les trois sortes de motifs [S1]
| Sorte | Écriture | Pour |
|---|---|---|
| Texte | `"abc"` | Messages, noms, adresses |
| Hexadécimal | `{ E2 34 ?? C8 }` | Morceaux de programme |
| Expression régulière | `/https?:\/\/[a-z.]{4,60}/` | Texte variable |

**Dans un motif hexadécimal :**

| Écriture | Sens |
|---|---|
| `??` | Un octet quelconque |
| `A?` | Un demi-octet quelconque |
| `~00` | Tout sauf `00` (depuis la 4.3) |
| `[4-6]` | Saut de 4 à 6 octets |
| `( 62 B4 \| 56 )` | L'un ou l'autre |

Un saut ne peut ni ouvrir ni fermer le motif : `{ 5A 45 [1-3] }` est refusé (« invalid hex string »).

### Les options d'un texte [S1]
| Option | Effet | Incompatible avec |
|---|---|---|
| `ascii` | Un octet par caractère (par défaut) | — |
| `wide` | Deux octets par caractère, fréquent sous Windows | — |
| `nocase` | Majuscules ou minuscules | `xor`, `base64` |
| `fullword` | Mot entier | `base64` |
| `xor(0x01-0xff)` | Texte masqué par un octet unique | `nocase`, `base64` |
| `base64` | Les trois encodages possibles du texte | `nocase`, `xor`, `fullword` |
| `private` | N'apparaît pas dans le résultat | — |

`wide` **seul** ne trouve plus la forme ordinaire : écrire `ascii wide`.

### La condition
| Écriture | Sens |
|---|---|
| `$a and not $b` | Présence, absence |
| `any of them`, `all of them`, `2 of ($s*)` | Nombre de motifs trouvés |
| `#a > 3` | Nombre d'occurrences |
| `$a at 0`, `$a in (0..1024)` | Position |
| `@a[1]`, `!a[1]` | Position et longueur de la première occurrence |
| `filesize < 500KB` | Taille |
| `uint16(0) == 0x5A4D` | Deux premiers octets « MZ » : programme Windows |
| `uint32(0) == 0x464C457F` | Programme Linux (ELF) |
| `for all i in (1..#a) : ( @a[i] < 100 )` | Boucle |

Un motif jamais cité dans la condition est une erreur, sauf si son nom commence par `$_`.

### Les modules
| Module | Donne | Exemple |
|---|---|---|
| `pe` | Structure d'un programme Windows | `pe.imphash() == "…"`, `pe.number_of_sections > 8` |
| `elf` | Structure d'un programme Linux | `elf.type == elf.ET_EXEC` |
| `hash` | Empreintes | `hash.sha256(0, filesize) == "…"` |
| `math` | Entropie | `math.entropy(0, filesize) > 7.5` : compressé ou chiffré |

Dans le module `pe`, l'empreinte des fonctions importées (`imphash`) et la signature supposent un YARA compilé avec OpenSSL [S3].

## Aide-mémoire
### Commande `yara` [S2]
| Commande | Effet |
|---|---|
| `yara regles.yar fichier` | Règles satisfaites par un fichier |
| `yara -r regles.yar dossier/` | Sous-dossiers compris |
| `yara regles.yar 1234` | Mémoire du processus 1234 (root) |
| `-s` | Motifs trouvés et leur position |
| `-m`, `-g` | Afficher les métadonnées, les étiquettes |
| `-t zebre` | Seulement les règles qui portent cette étiquette |
| `-i Nom` | Une seule règle |
| `-n` | Fichiers qui **ne** satisfont **pas** |
| `-c` | Nombre de règles satisfaites |
| `-d nom=valeur` | Donner une valeur à une variable extérieure |
| `-p 4` | Nombre de tâches en parallèle |
| `-a 60` | Abandon après 60 secondes |
| `-z 10485760` | Ignorer les fichiers plus gros (en octets) |
| `-N` | Ne pas suivre les liens symboliques |
| `-w` | Taire les avertissements |
| `yarac regles.yar regles.yac` puis `yara -C regles.yac …` | Règles compilées |

**Code de sortie :** `0` même quand rien n'est trouvé. Un script doit donc lire la **sortie**, pas le code.

### Équivalences YARA-X
| YARA | YARA-X |
|---|---|
| `yara -r r.yar dossier/` | `yr scan r.yar dossier/` |
| `yara -s` | `yr scan --print-strings` |
| `yarac` | `yr compile` |
| — | `yr fmt` : mise en forme des règles |
| — | `yr dump fichier` : ce que les modules voient |

La documentation de YARA-X donne aussi `--output-format ndjson` ou `json`, pratique pour un SIEM [S6]. Ces commandes n'ont pas été exécutées pour cette fiche.

## Cas d'usage commentés
### Une bonne règle : partir de ce que l'attaquant change le moins
| Motif | Solidité | Raison |
|---|---|---|
| Empreinte du fichier | Très faible | Un octet change, tout change |
| Adresse IP, nom de domaine | Faible | Changés à chaque campagne |
| Message d'erreur avec faute, nom de mutex, clé propre à la famille | **Bonne** | L'auteur les réutilise |
| Suite d'octets d'une fonction particulière | **Bonne** | Coûteuse à réécrire |
| Fonctions système courantes (`CreateFile`) | Nulle | Présentes partout |

Recette :
1. Lister les textes : `strings -n 8 fichier`, puis `strings -el -n 8 fichier` pour la forme large.
2. Écarter ceux qui figurent aussi dans des fichiers **sains**.
3. Combiner : type de fichier **et** taille **et** plusieurs motifs.
4. Essayer sur les fichiers malveillants (tout doit sortir) **et** sur un grand ensemble sain (rien ne doit sortir).
5. Remplir `meta` : auteur, date, source, échantillon de référence.

### Chercher dans un parc
```bash
# Linux : dossiers où un intrus dépose ses outils
yara -r -w -N -a 30 -z 20000000 regles.yar /tmp /var/tmp /dev/shm /var/www 2>/dev/null | tee "/root/yara-$(hostname).txt"
# tous les processus, un par un
for p in /proc/[0-9]*; do yara -w regles.yar "${p#/proc/}" 2>/dev/null; done
```
Dans un parc équipé, [[Guide_Wazuh]] ou un EDR lancent la recherche et rassemblent les réponses.

### Que faire d'un résultat ?
| Résultat | Lecture |
|---|---|
| Une seule règle, motif vague | Fausse alerte probable : regarder avec `-s` |
| Plusieurs motifs propres à une famille | Sérieux : isoler le poste, **garder le fichier** ([[Preservation_des_preuves]]) |
| Rien | **Ne prouve rien** : fichier compressé, chiffré, variante, ou présent seulement en mémoire |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `undefined string "$b"` | Motif cité mais non défini | Corriger le nom |
| `unreferenced string` | Motif défini mais non cité | Le citer ou l'appeler `$_…` |
| `invalid hex string` | Saut au début ou à la fin | Finir par un octet |
| `may slow down scanning` | Motif trop court ou trop général | Au moins 4 octets peu courants |
| Avertissement sur `.*` | Expression sans borne | `.{1,200}` |
| Règle qui ne sort jamais sous Windows | Texte en forme large | `ascii wide` |
| `could not open file` sur un `.yac` | Règles compilées lues comme du texte | Option `-C` |
| La règle détecte… les rapports qui parlent du logiciel | Aucun contrôle du type de fichier | `uint16(0) == 0x5A4D` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Règles **compilées** d'origine inconnue | Elles peuvent faire exécuter du code : ne charger que les siennes [S2] | N'accepter que des règles en texte, et les relire |
| Règle trop large | Des centaines de fausses alertes, puis plus personne ne regarde | Essai sur un ensemble sain |
| Règle trop lente | Serveur ralenti | `-a`, `-z`, `-p` ; essai préalable |
| Contournement | L'attaquant change un texte, compresse, chiffre | Plusieurs motifs ; recherche en mémoire |
| Règles publiées trop tôt | L'attaquant voit ce qui le trahit | Partage limité pendant l'enquête |
| Recherche avec le compte root dans un dossier piégé | Lien vers un fichier énorme ou sans fin | `-N`, `-a`, `-z` |
| Envoi d'un fichier interne vers un service en ligne pour l'essayer | Fuite du contenu | Essayer chez soi |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Règles compilées acceptées seulement de sa propre fabrication | Essentiel | Recommandation | [S2] |
| Essai sur un ensemble de fichiers sains avant diffusion | Essentiel | Avis | — |
| Limites de temps et de taille pour une recherche en production | Essentiel | Avis | [S2] |
| Règles suivies dans [[Guide_Git]], avec auteur, date et source | Renforcé | Avis | — |
| Nouvelles règles écrites pour être acceptées aussi par YARA-X | Renforcé | Avis | [S4] [S5] |
| Recherche régulière sur les dossiers exposés et la mémoire | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test. **Aucun logiciel malveillant** : le « virus Zebre » est un marqueur inventé, placé dans des fichiers vides de tout programme.

```bash
apt-get install -y yara python3
```
**`fabrique.py`** : sept fichiers, dont un sain et un rapport d'analyse.
```python
# fichiers inoffensifs : le « logiciel » recherché n'est qu'un marqueur inventé
import base64, os, struct
os.makedirs("fichiers/sous", exist_ok=True)
M = b"LABO-ZEBRE-7431"
pe = b"MZ" + b"\0" * 58 + struct.pack("<I", 64) + b"PE\0\0" + struct.pack("<HHIIIHH", 0x8664, 0, 0, 0, 0, 0, 0x22)
f = {
 "clair.bin": pe + b"debut " + M + b" http://maj.exemple.test/c2" + b"\0" * 200,
 "large.bin": pe + M.decode().encode("utf-16-le") + b"\0" * 200,
 "xor.bin": pe + bytes(b ^ 0x5A for b in M) + b"\0" * 200,
 "base64.txt": b"config=" + base64.b64encode(b"x" + M + b"y") + b"\n",
 "rapport.txt": b"Analyse : le marqueur " + M + b" a ete vu sur deux postes.\n",
 "sain.bin": pe + b"programme ordinaire" + b"\0" * 200,
 "sous/copie.bin": pe + b"debut " + M + b" http://maj.exemple.test/c2" + b"\0" * 200,
}
for n, c in f.items(): open("fichiers/" + n, "wb").write(c)
```
**`regles.yar`** : de la règle naïve à la règle utilisable.
```yara
import "hash"
private rule Fichier_PE {                       // règle privée : sert aux autres, n'apparaît pas
    condition: uint16(0) == 0x5A4D and uint32(uint32(0x3C)) == 0x00004550
}
rule Naive { strings: $a = "LABO-ZEBRE-7431" condition: $a }
rule Zebre_tous_encodages : zebre {
    meta:
        description = "Marqueur Zebre, quel que soit l'encodage"
        auteur = "@WerbHat"
        date = "2026-12-27"
        version = "1.0"
    strings:
        $m   = "LABO-ZEBRE-7431" ascii wide
        $x   = "LABO-ZEBRE-7431" xor(0x01-0xff)
        $b64 = "LABO-ZEBRE-7431" base64
    condition: any of them
}
rule Zebre_programme : zebre {
    meta:
        description = "Programme Zebre : exécutable de petite taille, marqueur et adresse"
        auteur = "@WerbHat"
        date = "2026-12-27"
        version = "1.0"
    strings:
        $m   = "LABO-ZEBRE-7431" ascii wide
        $url = /https?:\/\/[a-z0-9.-]{4,60}\/c2/ ascii
        $hex = { 5A 45 42 52 45 2D ?? 34 [1-3] 31 }     // « ZEBRE- », un octet, « 4 », 1 à 3 octets, « 1 »
    condition: Fichier_PE and filesize < 1MB and #m >= 1 and ($url or $hex)
}
rule Empreinte_connue { condition: hash.sha256(0, filesize) == empreinte }
```
**`yara.sh`** : l'essai.
```bash
python3 fabrique.py
H=$(sha256sum fichiers/clair.bin | cut -d' ' -f1); Y="yara -d empreinte=$H"
echo "== 1. toutes les règles, dossiers compris"; $Y -r regles.yar fichiers | sort
echo "== 2. ce qui a été trouvé, et où"; $Y -s -t zebre regles.yar fichiers/clair.bin
echo "== 3. métadonnées"; $Y -m -i Zebre_programme regles.yar fichiers/clair.bin
echo "== 4. le fichier sain"; $Y regles.yar fichiers/sain.bin; echo "code de sortie $?"
echo "== 5. fausses alertes sur le système"; $Y -r -w regles.yar /usr/bin | wc -l
echo "== 6. mémoire d'un processus"
python3 -c "import time;m='LABO-ZEBRE-'+str(7431);time.sleep(20)" & sleep 1; $Y -i Zebre_tous_encodages regles.yar $! | sed "s/$!/PID/"; kill $!
echo "== 7. règles compilées"; yarac -d empreinte=$H regles.yar regles.yac && yara -C regles.yac fichiers/clair.bin | wc -l
echo "== 8. règle fautive"; printf 'rule R { strings: $a = "x" condition: $b }' > faux.yar; yara faux.yar fichiers/sain.bin
echo "== 9. règle lente"; printf 'rule L { strings: $a = /.*zebre/ condition: $a }' > lente.yar; yara lente.yar fichiers/sain.bin
```
```bash
bash yara.sh
```
**Résultat obtenu lors de l'essai** (YARA 4.5.2)
```text
== 1. toutes les règles, dossiers compris
Empreinte_connue fichiers/clair.bin
Empreinte_connue fichiers/sous/copie.bin
Naive fichiers/clair.bin
Naive fichiers/rapport.txt
Naive fichiers/sous/copie.bin
Zebre_programme fichiers/clair.bin
Zebre_programme fichiers/sous/copie.bin
Zebre_tous_encodages fichiers/base64.txt
Zebre_tous_encodages fichiers/clair.bin
Zebre_tous_encodages fichiers/large.bin
Zebre_tous_encodages fichiers/rapport.txt
Zebre_tous_encodages fichiers/sous/copie.bin
Zebre_tous_encodages fichiers/xor.bin
== 2. ce qui a été trouvé, et où
Zebre_tous_encodages fichiers/clair.bin
0x5e:$m: LABO-ZEBRE-7431
Zebre_programme fichiers/clair.bin
0x5e:$m: LABO-ZEBRE-7431
0x6e:$url: http://maj.exemple.test/c2
0x63:$hex: 5A 45 42 52 45 2D 37 34 33 31
== 3. métadonnées
Zebre_programme [description="Programme Zebre : ex\303\251cutable de petite taille, marqueur et adresse",auteur="@WerbHat",date="2026-12-27",version="1.0"] fichiers/clair.bin
== 4. le fichier sain
code de sortie 0
== 5. fausses alertes sur le système
0
== 6. mémoire d'un processus
Zebre_tous_encodages PID
== 7. règles compilées
4
== 8. règle fautive
warning: rule "R" in faux.yar(1): string "$a" may slow down scanning
error: rule "R" in faux.yar(1): undefined string "$b"
== 9. règle lente
warning: rule "L" in lente.yar(1): $a contains .*, .+ or .{x,} consider using .{,N}, .{1,N} or {x,N} with a reasonable value for N
```
**Questions**
1. Pourquoi `Naive` est-elle une mauvaise règle ? Citer un fichier trouvé à tort et deux fichiers manqués.
2. `large.bin` et `xor.bin` ne satisfont pas `Zebre_programme`. Que changer ?
3. Que vaut `Empreinte_connue` si l'attaquant ajoute un espace au fichier ?
4. Dans l'étape 6, pourquoi le programme construit-il le marqueur avec `str(7431)` ?
5. Le fichier sain donne le code de sortie `0`. Quel piège pour un script ?

*Réponses :* 1. Elle trouve `rapport.txt`, qui ne fait que **parler** du logiciel, et manque `large.bin` (deux octets par caractère), `xor.bin` et `base64.txt`. 2. `$m` y est absent sous sa forme simple, et ni `$url` ni `$hex` n'apparaissent : ajouter le motif `xor`, puis assouplir la condition, en vérifiant de nouveau les fausses alertes. 3. Rien : une empreinte ne reconnaît qu'un fichier strictement identique. 4. Le texte complet n'existe alors ni sur le disque ni dans la ligne de commande : il n'apparaît qu'en **mémoire**. 5. Le code est le même que pour un fichier détecté : il faut lire la sortie.

## Fiches liées
- [[Regles_Sigma]]
- [[Guide_Volatility_3]]
- [[Guide_Autopsy]]
- [[Guide_Suricata]]
- [[EDR_et_antivirus]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *YARA - Writing YARA rules*, VirusTotal, version 4.5, 2026-12-27 — https://yara.readthedocs.io/en/stable/writingrules.html
- [S2] *YARA - Running YARA from the command line*, VirusTotal, version 4.5, 2026-12-27 — https://yara.readthedocs.io/en/stable/commandline.html
- [S3] *YARA - PE module*, VirusTotal, version 4.5, 2026-12-27 — https://yara.readthedocs.io/en/stable/modules/pe.html
- [S4] *YARA - README*, VirusTotal, version branche master, 2026-12-27 — https://raw.githubusercontent.com/VirusTotal/yara/master/README.md
- [S5] *YARA-X - Differences with YARA*, VirusTotal, version YARA-X 1.x, 2026-12-27 — https://virustotal.github.io/yara-x/docs/writing_rules/differences-with-yara/
- [S6] *YARA-X - Commands*, VirusTotal, version YARA-X 1.x, 2026-12-27 — https://virustotal.github.io/yara-x/docs/cli/commands/
