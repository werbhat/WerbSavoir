---
id: SAV-13-051
titre: "Trivy - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Vulnerabilites_et_audit
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Trivy - Vulnerability scanning"
    organisme: Aqua Security
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/scanner/vulnerability/
  - titre: "Trivy - Misconfiguration scanning"
    organisme: Aqua Security
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/scanner/misconfiguration/
  - titre: "Trivy - Secret scanning"
    organisme: Aqua Security
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/scanner/secret/
  - titre: "Trivy - Container image"
    organisme: Aqua Security
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/target/container_image/
  - titre: "Trivy - Filtering"
    organisme: Aqua Security
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/configuration/filtering/
  - titre: "Trivy - Air-gapped environment"
    organisme: Aqua Security
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/advanced/air-gap/
  - titre: "Trivy - SBOM"
    organisme: Aqua Security
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://trivy.dev/docs/latest/guide/supply-chain/sbom/
  - titre: "Trivy ecosystem supply chain temporarily compromised (GHSA-69fq-xp46-6x23, CVE-2026-33634)"
    organisme: Aqua Security
    version: "21/03/2026"
    date: 2026-12-27
    url: https://api.github.com/repos/aquasecurity/trivy/security-advisories/GHSA-69fq-xp46-6x23
  - titre: "Trivy - Security advisories"
    organisme: Aqua Security
    version: "relevé du 27/12/2026"
    date: 2026-12-27
    url: https://api.github.com/repos/aquasecurity/trivy/security-advisories
  - titre: "Trivy - Latest release"
    organisme: Aqua Security
    version: "0.77.0"
    date: 2026-12-27
    url: https://api.github.com/repos/aquasecurity/trivy/releases/latest
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Trivy : guide et aide-mémoire

## L'essentiel en 3 lignes
- Trivy cherche quatre choses dans une image, un dossier ou un dépôt : **vulnérabilités**, **mauvaises configurations**, **secrets**, **licences**.
- Commandes à connaître : `trivy image <image>`, `trivy fs .` et `trivy config .`.
- En mars 2026, des versions piégées de Trivy ont été publiées [S8] : **fixer la version par son empreinte**, même pour un outil de sécurité.

## Fonctionnement
### Le trajet
```text
image, dossier, dépôt ──> inventaire (paquets, bibliothèques) ──comparé à──> base de vulnérabilités ──> filtres ──> rapport
```
La **base** est téléchargée au premier lancement (environ 150 Mo lors de l'essai) puis renouvelée chaque jour. Une base ancienne ne connaît pas les failles récentes : la même image, sans changement, donne plus de résultats demain.

### Que cherche-t-il, et où ?

**Légende** : ✅ oui · ⚠️ en partie ou sous condition

| Cible | Commande | Vulnérabilités | Secrets | Configurations |
|---|---|---|---|---|
| Image de conteneur | `trivy image` | ✅ Oui | ✅ Oui | ⚠️ À demander |
| Dossier, projet | `trivy fs` | ✅ Oui | ✅ Oui | ⚠️ À demander |
| Dépôt Git distant | `trivy repo` | ✅ Oui | ✅ Oui | ⚠️ À demander |
| Dockerfile, Kubernetes, Terraform, Helm | `trivy config` | — | — | ✅ **Oui** |
| Inventaire existant | `trivy sbom` | ✅ Oui | — | — |

« À demander » : `--scanners vuln,misconfig,secret` [S2].

### La gravité
Trivy prend d'abord l'avis **de l'éditeur** (Debian, Red Hat…), plus juste que la note générale, car il connaît sa façon de compiler le paquet [S1]. Deux outils peuvent donc donner deux gravités différentes.

| Statut | Sens |
|---|---|
| `fixed` | Une version corrigée existe : **mettre à jour** |
| `affected` | Pas encore corrigée |
| `will_not_fix` | L'éditeur ne corrigera pas |
| `end_of_life` | Système abandonné : en changer |

### Version
La **0.77.0** (01/12/2026) est la dernière relevée [S10] et celle des essais.

## Aide-mémoire
### Analyser
| Commande | Effet |
|---|---|
| `trivy image nginx:1.29` | Une image |
| `trivy image --input image.tar` | Une image enregistrée |
| `trivy fs .` | Le dossier courant |
| `trivy fs --scanners secret .` | Secrets seulement : très rapide |
| `trivy config .` | Configurations |
| `trivy repo https://git.example.org/projet` | Un dépôt distant |

### Filtrer [S5]
| Option | Effet |
|---|---|
| `--severity HIGH,CRITICAL` | Gravités |
| `--ignore-unfixed` | Seulement ce qui a un correctif |
| `--pkg-types os` ou `library` | Paquets du système, ou bibliothèques |
| `--skip-dirs`, `--skip-files` | Écarter des chemins |
| `--exit-code 1` | **Échouer** s'il reste un résultat : pour une chaîne de fabrication |
| `--show-suppressed` | Montrer aussi ce qui a été écarté |
| `--detection-priority comprehensive` | Chercher plus large, avec plus de fausses alertes |

**D'origine, Trivy renvoie 0 même avec des failles critiques.**

### Présenter
| Option | Usage |
|---|---|
| `--format table` | Lecture à l'écran |
| `--format json --output r.json` | Traitement |
| `--format sarif` | Onglet sécurité de GitHub ou d'un IDE |
| `--format cyclonedx` ou `spdx-json` | **Inventaire des composants** (SBOM) |
| `--format template --template '…'` | Sa propre présentation |

### Écarter un résultat, proprement
```yaml
# .trivyignore.yaml
vulnerabilities:
  - id: CVE-2023-30861
    expired_at: 2027-03-31
    statement: "pas de cache partagé devant l'application (ticket 1234)"
```
```bash
trivy fs --ignorefile .trivyignore.yaml .
```
Passé la date, le résultat **réapparaît**. L'ancien fichier `.trivyignore`, une CVE par ligne, n'oblige pas à dire pourquoi.

### Sans Internet [S6]
```bash
trivy image --download-db-only                       # sur une machine connectée
# copier le dossier de cache (~/.cache/trivy), puis :
trivy image --skip-db-update --offline-scan --skip-version-check --disable-telemetry <image>
```
Dater la copie : une base d'un mois donne une fausse tranquillité.

## Cas d'usage commentés
### Dans une chaîne de fabrication
```yaml
# extrait d'une chaîne GitLab
analyse:
  image: { name: "aquasec/trivy@sha256:<empreinte vérifiée>", entrypoint: [""] }
  script:
    - trivy fs --scanners secret --exit-code 1 .
    - trivy config --severity HIGH,CRITICAL --exit-code 1 .
    - trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 "$IMAGE"
```
Bloquer d'abord sur peu : **critique et corrigeable**. Une chaîne toujours rouge finit ignorée. Élargir ensuite.

### Cent failles dans une image : que faire ?
1. **Changer la base** : une image `-slim` ou plus récente en retire souvent la plus grande partie.
2. Reconstruire : les paquets du système se mettent à jour.
3. Mettre à jour les bibliothèques de l'application.
4. Pour le reste : le code vulnérable est-il appelé ? Écarter avec une date, ou remplacer.

### L'inventaire, pour le jour où
Garder le SBOM de chaque version livrée. Quand une faille grave paraît, la question « où l'avons-nous ? » trouve sa réponse en quelques minutes [S7] :
```bash
trivy sbom inventaire.json --severity CRITICAL
```

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Aucune faille dans une bibliothèque connue vulnérable | Pas de fichier de versions figées (`package-lock.json`, `requirements.txt` avec `==`) | Figer les versions |
| `TOOMANYREQUESTS` au téléchargement de la base | Limite du registre | Cache partagé, copie interne |
| Manque d'espace disque | Images et base dans le cache | `trivy clean --all`, `--cache-dir` |
| Secret déjà supprimé mais signalé | Il reste dans une **couche** de l'image | Reconstruire, et **changer le secret** |
| Résultats différents d'un autre outil | Autre base, autre gravité | Comparer les identifiants CVE, pas les totaux |
| Faille signalée, déjà corrigée par la distribution | Paquet corrigé sans changement de version principale | Vérifier l'avis de l'éditeur |

## Risques et attaques
### Mars 2026 : l'outil de sécurité devient l'attaque [S8]
| Date (UTC) | Fait |
|---|---|
| 19/03/2026 | Avec des accès volés, publication d'une **Trivy 0.69.4** piégée ; 76 des 77 étiquettes de l'action GitHub `trivy-action` remplacées par un voleur de secrets ; les 7 étiquettes de `setup-trivy` aussi |
| 19 au 20/03 | Retrait : environ 3 heures pour le programme, 12 heures pour `trivy-action` |
| 22 au 23/03 | Images **0.69.5** et **0.69.6** piégées sur Docker Hub, environ 10 heures |

Le code volait les clés SSH, les accès aux nuages, les jetons Kubernetes et les fichiers `.env` de la chaîne de fabrication. Origine : après un premier incident, les accès avaient été changés, mais **pas tous en même temps**.

**Épargnés** : ceux qui désignaient l'image par son **empreinte**, ou l'action par un commit sûr et assez récent. **Leçon** : une étiquette (`latest`, `v0.69`) se déplace, une empreinte non.

### Autres risques
| Risque | Effet | Parade |
|---|---|---|
| Base ou greffon d'une source inconnue | Écriture de fichiers sur la machine (CVE-2026-55092, CVE-2026-63328) [S9] | Sources officielles, version ≥ 0.72.0 |
| Archive Helm piégée dans un projet analysé | Mémoire épuisée (CVE-2026-54448) [S9] | Mise à jour, mémoire limitée |
| **Secrets dans le rapport** | Trivy masque ce qu'il reconnaît, pas la ligne d'à côté (vu lors de l'essai) | Rapport traité comme un secret |
| Accès au socket Docker | Contrôle de toute la machine | Analyser un fichier `--input`, ou un registre |
| Tout écarter pour passer au vert | Failles oubliées | Date de fin et raison obligatoires |
| Zéro résultat pris pour « sûr » | Failles de logique invisibles | Revue de code, essais |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Image de Trivy et actions fixées par empreinte | Essentiel | Avis | [S8] |
| Images analysées avant publication | Essentiel | Avis | [S4] |
| Recherche de secrets avant chaque envoi | Essentiel | Avis | [S3] |
| Blocage sur les failles critiques corrigeables | Essentiel | Avis | [S5] |
| Exceptions datées et justifiées | Renforcé | Avis | [S5] |
| Images **en service** réanalysées régulièrement | Renforcé | Avis | — |
| Inventaire (SBOM) gardé pour chaque version | Renforcé | Avis | [S7] |
| Secrets de la chaîne de fabrication à durée courte | Renforcé | Avis | [S8] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Le projet est inventé, volontairement mauvais, et n'est jamais lancé. Seul le téléchargement de la base demande Internet.

Dans un dossier `projet/` :

**`projet/Dockerfile`**
```dockerfile
FROM python:latest
COPY . /app
ADD https://example.org/outil.tar.gz /opt/
RUN apt-get update && apt-get install curl
EXPOSE 22
CMD ["python3", "/app/app.py"]
```
**`projet/requirements.txt`**
```text
flask==1.0
requests==2.19.1
pyyaml==5.1
```
**`projet/deploiement.yaml`**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: appli, namespace: prod }
spec:
  selector: { matchLabels: { app: appli } }
  template:
    metadata: { labels: { app: appli } }
    spec:
      hostNetwork: true
      containers:
        - name: appli
          image: registre.example.org/appli:latest
          securityContext: { privileged: true }
```
**`preparer.sh`**
```bash
# preparer.sh : télécharger la base une fois (Internet nécessaire ici seulement)
docker run --rm -v werbsavoir-trivy:/root/.cache/trivy aquasec/trivy:0.77.0 image --download-db-only
```
**`essai.sh`**
```bash
# essai.sh : trois analyses sans réseau, puis les filtres et le code de sortie
cp -r /projet /tmp/p; cd /tmp/p; O="--quiet --skip-version-check --disable-telemetry"; V="$O --skip-db-update --offline-scan --scanners vuln"
printf 'cle = "AKIA%s"\nsecret = "%s"\n' IOSFODNN7LABOTES 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYLABOTESKEY' > config.py     # clé INVENTÉE, écrite à l'exécution
bref() { trivy fs $V --format template --template '{{ range . }}{{ range .Vulnerabilities }}{{ .Severity }} {{ .VulnerabilityID }} {{ .PkgName }} {{ .InstalledVersion }} -> {{ .FixedVersion }}{{ "\n" }}{{ end }}{{ end }}' "$@" .; }
echo "== 1. bibliothèques vulnérables"; bref | sort
echo "== 2. fichiers mal configurés"; trivy config $O --skip-check-update --severity HIGH,CRITICAL . 2>/dev/null | grep -E '^(DS|KSV)-|^[a-zA-Z./]+ \('
echo "== 3. secrets"; trivy fs $O --scanners secret . | grep -E '^(CRITICAL|HIGH|config)|cle|secret =' | head -6
echo "== 4. bloquer une chaîne de fabrication"; bref --severity CRITICAL --ignore-unfixed --exit-code 1 >/dev/null; echo "code de sortie : $?"
echo "== 5. corriger, sans tout changer"; sed -i 's/pyyaml==5.1/pyyaml==6.0.2/; s/requests==2.19.1/requests==2.32.4/' requirements.txt; bref | sort; bref --severity CRITICAL --exit-code 1 >/dev/null; echo "code de sortie : $?"
echo "== 6. accepter un risque, avec une date de fin"
printf 'vulnerabilities:\n  - id: CVE-2023-30861\n    expired_at: 2099-01-31\n    statement: "pas de proxy cache devant l application (ticket 1234)"\n  - id: CVE-2026-27205\n    expired_at: 2020-01-01\n    statement: "exception perimee"\n' > .trivyignore.yaml
bref --ignorefile .trivyignore.yaml | sort
echo "== 7. inventaire des composants (SBOM)"; trivy fs $O --offline-scan --format cyclonedx --output /tmp/sbom.json . ; grep -E '"(bomFormat|specVersion|purl)"' /tmp/sbom.json | sort -u
```
```bash
bash preparer.sh
docker run --rm --network none -v werbsavoir-trivy:/root/.cache/trivy -v "$PWD/projet:/projet:ro" \
  -v "$PWD/essai.sh:/essai.sh:ro" --entrypoint sh aquasec/trivy:0.77.0 /essai.sh
```
**Résultat obtenu lors de l'essai** (Trivy 0.77.0, base du 27/12/2026 ; la liste grandira avec le temps)
```text
== 1. bibliothèques vulnérables
CRITICAL CVE-2019-20477 pyyaml 5.1 -> 5.2
CRITICAL CVE-2020-14343 pyyaml 5.1 -> 5.4
CRITICAL CVE-2020-1747 pyyaml 5.1 -> 5.3.1
HIGH CVE-2018-18074 requests 2.19.1 -> 2.20.0
HIGH CVE-2023-30861 flask 1.0 -> 2.3.2, 2.2.5
LOW CVE-2026-27205 flask 1.0 -> 3.1.3
MEDIUM CVE-2023-32681 requests 2.19.1 -> 2.31.0
MEDIUM CVE-2024-35195 requests 2.19.1 -> 2.32.0
MEDIUM CVE-2024-47081 requests 2.19.1 -> 2.32.4
MEDIUM CVE-2026-25645 requests 2.19.1 -> 2.33.0
== 2. fichiers mal configurés
Dockerfile (dockerfile)
DS-0002 (HIGH): Specify at least 1 USER command in Dockerfile with non-root user as argument
DS-0021 (HIGH): '-y' flag is missed: 'apt-get update && apt-get install curl'
DS-0029 (HIGH): '--no-install-recommends' flag is missed: 'apt-get update && apt-get install curl'
deploiement.yaml (kubernetes)
KSV-0009 (HIGH): Deployment 'appli' should not set 'spec.template.spec.hostNetwork' to true
KSV-0014 (HIGH): Container 'appli' of Deployment 'appli' should set 'securityContext.readOnlyRootFilesystem' to true
KSV-0017 (HIGH): Container 'appli' of Deployment 'appli' should set 'securityContext.privileged' to false
KSV-0118 (HIGH): deployment appli in prod namespace is using the default security context, which allows root privileges
== 3. secrets
config.py (secrets)
CRITICAL: AWS (aws-access-key-id)
   1 [ cle = "********************"
   2   secret = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYLABOTESKEY"
== 4. bloquer une chaîne de fabrication
code de sortie : 1
== 5. corriger, sans tout changer
HIGH CVE-2023-30861 flask 1.0 -> 2.3.2, 2.2.5
LOW CVE-2026-27205 flask 1.0 -> 3.1.3
MEDIUM CVE-2026-25645 requests 2.32.4 -> 2.33.0
code de sortie : 0
== 6. accepter un risque, avec une date de fin
LOW CVE-2026-27205 flask 1.0 -> 3.1.3
MEDIUM CVE-2026-25645 requests 2.32.4 -> 2.33.0
== 7. inventaire des composants (SBOM)
      "purl": "pkg:pypi/flask@1.0",
      "purl": "pkg:pypi/pyyaml@6.0.2",
      "purl": "pkg:pypi/requests@2.32.4",
  "bomFormat": "CycloneDX",
  "specVersion": "1.7",
```
Nettoyage : `docker volume rm werbsavoir-trivy`

**Questions**
1. L'étape 3 masque la première ligne, pas la seconde. Conséquence ?
2. Après correction, il reste une faille **élevée** et le code vaut 0. Pourquoi ?
3. À l'étape 6, deux CVE sont écartées, une seule disparaît. Pourquoi ?
4. `python:latest` : quel est le problème, et quel lien avec mars 2026 ?
5. Pourquoi ne pas passer `flask` directement en 3.1.3 ?

*Réponses :* 1. Le rapport lui-même contient un secret : ne pas l'afficher dans une chaîne publique. 2. Le seuil est `CRITICAL` : c'est un choix, à élargir ensuite. 3. L'exception de la seconde est périmée (`expired_at` dépassé) : elle réapparaît, c'est le but. 4. Ce que désigne `latest` change sans prévenir ; c'est ainsi que des versions piégées ont été installées. 5. On peut, mais c'est un saut de version majeure (1 vers 3) : à essayer d'abord. La faille élevée est corrigée dès 2.2.5.

## Fiches liées
- [[Securite_des_images_et_du_registre]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Guide_Docker]]
- [[Guide_Lynis]]
- [[Kubernetes_durcissement_du_cluster]]

## Sources
- [S1] *Trivy - Vulnerability scanning*, Aqua Security, version documentation en ligne, 2026-12-27 — https://trivy.dev/docs/latest/guide/scanner/vulnerability/
- [S2] *Trivy - Misconfiguration scanning*, Aqua Security, version documentation en ligne, 2026-12-27 — https://trivy.dev/docs/latest/guide/scanner/misconfiguration/
- [S3] *Trivy - Secret scanning*, Aqua Security, version documentation en ligne, 2026-12-27 — https://trivy.dev/docs/latest/guide/scanner/secret/
- [S4] *Trivy - Container image*, Aqua Security, version documentation en ligne, 2026-12-27 — https://trivy.dev/docs/latest/guide/target/container_image/
- [S5] *Trivy - Filtering*, Aqua Security, version documentation en ligne, 2026-12-27 — https://trivy.dev/docs/latest/guide/configuration/filtering/
- [S6] *Trivy - Air-gapped environment*, Aqua Security, version documentation en ligne, 2026-12-27 — https://trivy.dev/docs/latest/guide/advanced/air-gap/
- [S7] *Trivy - SBOM*, Aqua Security, version documentation en ligne, 2026-12-27 — https://trivy.dev/docs/latest/guide/supply-chain/sbom/
- [S8] *Trivy ecosystem supply chain temporarily compromised (GHSA-69fq-xp46-6x23, CVE-2026-33634)*, Aqua Security, version 21/03/2026, 2026-12-27 — https://api.github.com/repos/aquasecurity/trivy/security-advisories/GHSA-69fq-xp46-6x23
- [S9] *Trivy - Security advisories*, Aqua Security, version relevé du 27/12/2026, 2026-12-27 — https://api.github.com/repos/aquasecurity/trivy/security-advisories
- [S10] *Trivy - Latest release*, Aqua Security, version 0.77.0, 2026-12-27 — https://api.github.com/repos/aquasecurity/trivy/releases/latest
