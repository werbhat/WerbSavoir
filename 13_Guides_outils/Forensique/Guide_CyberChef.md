---
id: SAV-13-055
titre: "CyberChef - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Forensique
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "CyberChef - README"
    organisme: GCHQ
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/gchq/CyberChef/master/README.md
  - titre: "CyberChef - Node API"
    organisme: GCHQ
    version: "wiki"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/wiki/gchq/CyberChef/Node-API.md
  - titre: "CyberChef - Dernière version"
    organisme: GCHQ
    version: "11.7.0 (2026-12-07)"
    date: 2026-12-27
    url: https://api.github.com/repos/gchq/CyberChef/releases/latest
  - titre: "CyberChef - Avis de sécurité"
    organisme: GCHQ
    version: "liste consultée"
    date: 2026-12-27
    url: https://api.github.com/repos/gchq/CyberChef/security-advisories
---
<!-- WerbSavoir – Développé par @WerbHat -->
# CyberChef : guide et aide-mémoire

## L'essentiel en 3 lignes
- CyberChef est une page web qui **transforme des données** : décoder, décompresser, extraire, convertir, hacher. On empile des opérations dans une **recette**.
- Tout se passe **dans le navigateur** : la donnée n'est pas envoyée au site [S1]. Pour une enquête, on emploie quand même **sa propre copie**.
- Réflexe : une opération à la fois, on lit le résultat, puis on ajoute la suivante. Une recette enregistrée se **rejoue** et se joint au rapport.

## Fonctionnement
### Les quatre zones [S1]
```text
┌──────────────┬──────────────┬─────────────────┐
│ OPÉRATIONS   │ RECETTE      │ ENTRÉE          │
│ (à gauche :  │ (au milieu : │ texte ou fichier│
│  recherche)  │  l'ordre)    ├─────────────────┤
│              │              │ SORTIE          │
└──────────────┴──────────────┴─────────────────┘
```
| Terme | Sens |
|---|---|
| **Opération** | Une transformation, avec ses réglages (*From Base64*, *Gunzip*) |
| **Recette** (*recipe*) | La suite d'opérations, exécutées de haut en bas |
| **Bake** | Exécuter la recette |
| **Auto Bake** | Exécuter à chaque modification ; à couper si l'entrée est lourde |
| **Magic** | Recherche automatique de l'encodage probable |
| **Point d'arrêt** | Suspend la recette avant une opération, pour voir l'état intermédiaire |

### Encoder, chiffrer, hacher : trois choses différentes

**Légende** : ✅ oui · ❌ non

| | Réversible ? | Clé ? | Exemple | Dans CyberChef |
|---|---|---|---|---|
| **Encoder** | ✅ Oui, par tous | ❌ Non | Base64, hexadécimal, URL | *From Base64* |
| **Compresser** | ✅ Oui, par tous | ❌ Non | gzip, zlib | *Gunzip*, *Zlib Inflate* |
| **Chiffrer** | ✅ Oui, **avec la clé** | ✅ Oui | AES | *AES Decrypt* |
| **Hacher** | ❌ **Non** | ❌ Non | SHA-256 | *SHA2* |

CyberChef ne casse rien : sans la clé, un chiffrement correct reste illisible. Voir [[Chiffrement_symetrique_et_asymetrique]].

### Reconnaître une couche à l'œil
| On voit | C'est probablement | Opération |
|---|---|---|
| `A-Z a-z 0-9 + /`, parfois `=` à la fin | Base64 | *From Base64* |
| Le même avec `-` et `_` | Base64 pour URL | *From Base64*, alphabet « URL safe » |
| Uniquement `0-9 a-f`, longueur paire | Hexadécimal | *From Hex* |
| `%20`, `%3A` | Encodage d'URL | *URL Decode* |
| `H4sI…` en Base64, `1f 8b` en hexadécimal | gzip | *Gunzip* |
| Un caractère sur deux vaut `00` | Texte UTF-16 (Windows) | *Decode text*, UTF-16LE |
| Trois blocs séparés par des points, début `eyJ` | Jeton JWT | *JWT Decode* |
| 10 chiffres, début 17 ou 18 | Date UNIX en secondes | *From UNIX Timestamp* |
| 18 chiffres, début 13 | Date Windows (FILETIME) | *Windows Filetime to UNIX Timestamp* |

### Trois façons de l'utiliser
| Façon | Pour qui | Remarque |
|---|---|---|
| Site public | Essai, donnée **non sensible** | La page vient d'un tiers, à chaque visite |
| **Copie interne** (archive ou conteneur) | Enquête, usage courant | On choisit la version et on la met à jour |
| **Interface Node** | Traitement répété, en lot | Recettes dans un script, voir l'exercice |

## Aide-mémoire
### Installer sa copie
Version du moment : **11.7.0**, du 07/12/2026 [S3].

| But | Commande |
|---|---|
| Conteneur officiel, écoute locale seulement | `docker run --rm -p 127.0.0.1:8080:8080 ghcr.io/gchq/cyberchef:latest` |
| Sans installation | Archive `.zip` de la page des versions : l'ouvrir dans le navigateur |
| Paquet Node (Node 24) | `npm install cyberchef` |

La documentation donne `-p 8080:8080` [S1], qui écoute sur **toutes** les interfaces du poste. Le préfixe `127.0.0.1:` limite l'accès à la machine.

### Les opérations les plus utiles
| Famille | Opérations |
|---|---|
| Encodage | *From Base64*, *From Hex*, *URL Decode*, *From HTML Entity*, *Decode text* |
| Compression | *Gunzip*, *Raw Inflate*, *Zlib Inflate*, *Unzip* |
| Extraction | *Extract IP addresses*, *Extract URLs*, *Extract domains*, *Extract email addresses*, *Strings* |
| Partage sûr | *Defang URL*, *Defang IP Addresses* ; l'inverse : *Fang URL* |
| Dates | *From UNIX Timestamp*, *Windows Filetime to UNIX Timestamp*, *Translate DateTime Format* |
| Tri | *Unique*, *Sort*, *Filter*, *Regular expression*, *Find / Replace* |
| Structure | *JSON Beautify*, *JPath expression*, *CSV to JSON*, *Parse X.509 certificate* |
| Fichiers | *Detect File Type*, *Extract Files*, *Entropy*, *To Hexdump* |
| Empreintes | *SHA2*, *MD5*, *HMAC*, *Generate all hashes* |
| Déroulement | *Fork* (une recette par ligne), *Merge*, *Register* (réutiliser un morceau), *Magic* |

### Recettes prêtes à l'emploi
On les colle avec *Load recipe*.

| Besoin | Recette |
|---|---|
| Commande PowerShell `-enc` | `From_Base64('A-Za-z0-9+/=',true)` puis `Decode_text('UTF-16LE (1200)')` |
| Base64 puis gzip | `From_Base64('A-Za-z0-9+/=',true)` puis `Gunzip()` |
| Une valeur par ligne | `Fork('\\n','\\n',false)` puis la recette |
| Adresses IP distinctes d'un journal | *Extract IP addresses* avec *Unique* coché |

### Lire une recette dans une adresse
```text
https://<copie-interne>/#recipe=From_Base64('A-Za-z0-9%2B/%3D',true)&input=Ym9uam91cg
        serveur          │ recette                                  │ donnée, en Base64
```
La partie après `#` **n'est pas envoyée au serveur** par le navigateur. Elle reste pourtant dans l'historique, la messagerie et partout où on colle le lien. **Un lien avec `input=` contient la donnée** : partager la recette seule.

## Cas d'usage commentés
### 1. Une commande PowerShell encodée dans un journal
1. Copier la valeur après `-enc`, sans les guillemets.
2. *From Base64* : le texte apparaît, avec des points entre chaque lettre.
3. *Decode text*, UTF-16LE : la commande est lisible.
4. *Extract URLs* puis *Defang URL* : on obtient l'indicateur à partager.

La commande se **lit**, elle ne s'exécute jamais pour « voir ». Origine de ces journaux : [[Journaux_d_evenements_Windows]].

### 2. Des couches empilées
Le code malveillant est souvent encodé deux ou trois fois. On décode une couche, on observe, on reconnaît la suivante avec le tableau plus haut. *Magic* propose un chemin, mais il se trompe sur les données courtes.

### 3. Préparer un message d'alerte
Un lien actif dans un courriel d'alerte sera cliqué par un collègue. *Defang* le rend inerte : `hxxp[://]exemple[.]invalid`. Même règle pour les adresses IP.

### 4. Aligner des dates de sources différentes
Windows compte en centaines de nanosecondes depuis 1601, UNIX en secondes depuis 1970. On convertit **tout en UTC** avant de construire la chronologie : [[Gestion_d_un_incident]].

### 5. Rejouer une recette sur mille lignes
L'interface graphique suffit pour une valeur. Pour un export entier, on utilise *Fork*, ou un script Node : la recette est écrite, relue, et donne toujours le même résultat.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Lettres séparées par des points ou des carrés | Texte UTF-16 lu comme de l'UTF-8 | *Decode text*, UTF-16LE |
| *From Base64* donne du bruit | Alphabet URL, ou autre couche en dessous | Changer l'alphabet, regarder les premiers octets |
| Date en 1970 | Millisecondes et secondes confondues | Changer l'unité |
| Date décalée d'une ou deux heures | Sortie en UTC, attendue en heure locale | Garder l'UTC, le préciser dans le rapport |
| Navigateur figé | *Auto Bake* sur une grosse entrée | Le couper, travailler sur un extrait |
| *Magic* annonce un résultat absurde | Donnée trop courte | Vérifier à la main |
| `npm install` échoue avec le code 99 (11.7.0) | Le script d'installation réclame `grunt`, absent | Voir l'exercice : installation sans script |
| En Node, `[object Promise]` s'affiche | `chef.bake` est asynchrone dans la version essayée | Écrire `await chef.bake(…)` |
| En Node, *Magic* ou *Fork* refusé | Les opérations de déroulement sont exclues [S2] | Écrire la boucle dans le script |

## Risques et attaques
- **Donnée confidentielle dans un lien** : secret, jeton ou extrait de dossier placé après `input=`, puis conservé dans une messagerie.
- **Recette piégée** : un lien reçu contient une recette, exécutée à l'ouverture. Un avis du 18/09/2026, classé **élevé**, décrit un lien qui déclenchait seul des requêtes HTTP depuis le navigateur de la victime ; corrigé en **11.5.0** [S4].
- **Copie interne jamais mise à jour** : cinq avis publiés entre juin et septembre 2026 [S4].

| Avis [S4] | Effet | Corrigé en |
|---|---|---|
| GHSA-444r-v5rp-3xwm (élevé) | Requêtes HTTP lancées par un lien | 11.5.0 |
| GHSA-gp3c-3939-33f7 | Script injecté par *Regular Expression* | 11.4.0 |
| CVE-2026-72912 | Navigateur bloqué par une recette malformée | 11.3.0 |
| CVE-2026-57439 | Altération d'objets JavaScript par un graphique | 11.2.0 |
| GHSA-hjwj-84x5-h7gr | Déni de service | 11.1.1 |

- **Fichier malveillant sur le poste** : le décoder peut recréer un programme réel, que l'antivirus supprimera, ou que quelqu'un ouvrira. Travailler dans une machine d'analyse : [[Analyse_de_la_memoire_et_du_disque]].
- **Fausse conclusion** : « c'est chiffré en Base64 ». Base64 ne protège rien.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Employer une copie interne pour les données d'enquête | Essentiel | Avis | — |
| Tenir la copie à jour, au moins 11.5.0 | Essentiel | Avis | Versions : [S4] |
| Partager la recette, jamais le lien contenant la donnée | Essentiel | Avis | — |
| Ne pas ouvrir un lien CyberChef d'origine inconnue | Essentiel | Avis | Motif : [S4] |
| Rendre inertes adresses et liens avant diffusion | Essentiel | Avis | — |
| Joindre au rapport la recette et la version utilisées | Renforcé | Avis | — |
| Couper l'accès à Internet de la copie d'analyse | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur jetable, **sans réseau** à l'exécution. Toutes les données sont inventées ; la commande encodée n'affiche qu'un marqueur.

On rejoue des recettes avec l'interface Node. L'installation demande Internet une fois ; l'exécution n'en a pas besoin.

`Dockerfile` :
```dockerfile
FROM node:24-slim
WORKDIR /labo
RUN npm install --no-audit --no-fund --ignore-scripts cyberchef@11.7.0 terser \
 && node node_modules/cyberchef/src/core/config/scripts/fixCryptoApiImports.mjs
```
`--ignore-scripts` évite d'exécuter le code d'installation de tous les paquets. Le seul script nécessaire est lancé à la main, après lecture : il ajoute l'extension `.mjs` à des imports. `terser` est réclamé par une opération sans être installé avec le paquet.

`essai.mjs` :
```javascript
// essai.mjs : des recettes rejouables, avec l'interface Node de CyberChef
import chef from "cyberchef"; const dit = (t, r) => console.log(`-- ${t}\n${String(r).trim()}`);
// 1. une commande PowerShell encodée, trouvée dans un journal (commande inventée, sans effet)
const commande = "Write-Output 'marqueur du labo'; # https://exemple.invalid/p?id=42";
const encodee = Buffer.from(commande, "utf16le").toString("base64");
dit("1. reçu", "powershell -enc " + encodee);
dit("1. décodé", await chef.bake(encodee, [{ op: "From Base64", args: ["A-Za-z0-9+/=", true] }, { op: "Decode text", args: ["UTF-16LE (1200)"] }]));
// 2. des couches empilées : compresser, puis encoder deux fois
const couches = await chef.bake("adresse=192.0.2.15;compte=labo", [{ op: "Gzip", args: ["Dynamic Huffman Coding", "", "", false] }, { op: "To Base64", args: [] }, { op: "To Hex", args: ["Space", 0] }]);
dit("2. reçu", String(couches).slice(0, 60) + "…");
dit("2. décodé", await chef.bake(couches, [{ op: "From Hex", args: ["Auto"] }, { op: "From Base64", args: [] }, { op: "Gunzip", args: [] }]));
// 3. extraire et rendre inoffensif avant de partager
const mail = "Voir http://exemple.invalid/facture.zip puis 198.51.100.7 et 198.51.100.7";
dit("3. adresses IP", await chef.bake(mail, [{ op: "Extract IP addresses", args: [true, false, false, false, false, true] }]));
dit("3. partageable", await chef.bake(mail, [{ op: "Defang URL", args: [true, true, true, "Valid domains and full URLs"] }, { op: "Defang IP Addresses", args: [] }]));
// 4. des dates de sources différentes
dit("4. FILETIME Windows", await chef.bake("134428680000000000", [{ op: "Windows Filetime to UNIX Timestamp", args: ["Seconds (s)", "Decimal"] }, { op: "From UNIX Timestamp", args: ["Seconds (s)"] }]));
dit("4. secondes UNIX", await chef.bake("1798362000", [{ op: "From UNIX Timestamp", args: ["Seconds (s)"] }]));
// 5. encoder n'est pas chiffrer ; hacher n'est ni l'un ni l'autre
dit("5. SHA-256", chef.SHA2("labo", { size: "256" }));
const jeton = "eyJhbGciOiJub25lIn0." + Buffer.from('{"sub":"labo","admin":false}').toString("base64url") + ".";
dit("5. jeton JWT lu sans aucune clé", await chef.bake(jeton, [{ op: "JWT Decode", args: [] }]));
// 6. la même recette, sur plusieurs entrées ; puis l'opération Magic
const r = [{ op: "From Base64", args: ["A-Za-z0-9+/=", true] }, { op: "To Upper case", args: ["All"] }];
for (const x of ["cG9zdGUtMQ==", "cG9zdGUtMg=="]) dit("6. " + x, await chef.bake(x, r));
await chef.bake("cG9zdGUtMQ==", [{ op: "Magic", args: [3, false, false, ""] }]).catch(e => dit("6. Magic par l'interface Node", e.message.slice(0, 90)));
```
```bash
docker build -t labo-chef .
docker run --rm --network none -v "$PWD/essai.mjs:/labo/essai.mjs:ro" labo-chef node essai.mjs
```
**Résultat obtenu lors de l'essai** (CyberChef 11.7.0, Node 24.24.0) :
```text
-- 1. reçu
powershell -enc VwByAGkAdABlAC0ATwB1AHQAcAB1AHQAIAAnAG0AYQByAHEAdQBlAHUAcgAgAGQAdQAgAGwAYQBiAG8AJwA7ACAAIwAgAGgAdAB0AHAAcwA6AC8ALwBlAHgAZQBtAHAAbABlAC4AaQBuAHYAYQBsAGkAZAAvAHAAPwBpAGQAPQA0ADIA
-- 1. décodé
Write-Output 'marqueur du labo'; # https://exemple.invalid/p?id=42
-- 2. reçu
48 34 73 49 41 42 64 51 4d 57 73 41 2f 77 56 41 77 51 6b 41 …
-- 2. décodé
adresse=192.0.2.15;compte=labo
-- 3. adresses IP
198.51.100.7
-- 3. partageable
Voir hxxp[://]exemple[.]invalid/facture[.]zip puis 198[.]51[.]100[.]7 et 198[.]51[.]100[.]7
-- 4. FILETIME Windows
Sun 27 December 2026 18:00:00 UTC
-- 4. secondes UNIX
Sun 27 December 2026 09:00:00 UTC
-- 5. SHA-256
384bcac402b37bc918f2b54be11003dfb3a782372949a3b76fed25f8ab7d460f
-- 5. jeton JWT lu sans aucune clé
{
    "sub": "labo",
    "admin": false
}
-- 6. cG9zdGUtMQ==
POSTE-1
-- 6. cG9zdGUtMg==
POSTE-2
-- 6. Magic par l'interface Node
flowControl operations like Magic are not currently allowed in recipes for chef.bake in th
```
Questions :
1. Pourquoi le deuxième encodage de l'étape 2 commence-t-il par `48 34 73 49` ?
2. L'étape 5 lit le jeton sans clé. Le jeton est-il donc valide ?
3. Quelle différence entre les deux dates de l'étape 4, qui désignent la même journée ?

*Réponses : 1. Ces octets sont les lettres `H4sI`, début habituel d'un contenu gzip passé en Base64 ; 2. non : lire n'est pas vérifier, et ce jeton annonce même l'algorithme `none`, qu'un serveur doit refuser ; 3. l'une vient d'un compteur Windows (centaines de nanosecondes depuis 1601), l'autre d'un compteur UNIX (secondes depuis 1970) : ici 18 h et 9 h UTC.*

## Fiches liées
- [[Guide_KAPE]]
- [[Guide_Velociraptor]]
- [[Guide_Autopsy]]
- [[Analyse_de_la_memoire_et_du_disque]]
- [[Journaux_d_evenements_Windows]]
- [[Gestion_d_un_incident]]
- [[Chiffrement_symetrique_et_asymetrique]]

## Sources
- [S1] *CyberChef - README*, GCHQ, version branche master, 2026-12-27 — https://raw.githubusercontent.com/gchq/CyberChef/master/README.md
- [S2] *CyberChef - Node API*, GCHQ, version wiki, 2026-12-27 — https://raw.githubusercontent.com/wiki/gchq/CyberChef/Node-API.md
- [S3] *CyberChef - Dernière version*, GCHQ, version 11.7.0 (2026-12-07), 2026-12-27 — https://api.github.com/repos/gchq/CyberChef/releases/latest
- [S4] *CyberChef - Avis de sécurité*, GCHQ, version liste consultée, 2026-12-27 — https://api.github.com/repos/gchq/CyberChef/security-advisories
