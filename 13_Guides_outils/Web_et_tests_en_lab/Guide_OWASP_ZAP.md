---
id: SAV-13-026
titre: "ZAP - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Web_et_tests_en_lab
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "ZAP - Baseline Scan"
    organisme: ZAP by Checkmarx
    version: "page consultée"
    date: 2026-12-26
    url: https://www.zaproxy.org/docs/docker/baseline-scan/
  - titre: "ZAP - Full Scan"
    organisme: ZAP by Checkmarx
    version: "page consultée"
    date: 2026-12-26
    url: https://www.zaproxy.org/docs/docker/full-scan/
  - titre: "ZAP - API Scan"
    organisme: ZAP by Checkmarx
    version: "page consultée"
    date: 2026-12-26
    url: https://www.zaproxy.org/docs/docker/api-scan/
  - titre: "ZAP - Docker User Guide"
    organisme: ZAP by Checkmarx
    version: "page consultée"
    date: 2026-12-26
    url: https://www.zaproxy.org/docs/docker/about/
  - titre: "ZAP - Automation Framework"
    organisme: ZAP by Checkmarx
    version: "page consultée"
    date: 2026-12-26
    url: https://www.zaproxy.org/docs/automate/automation-framework/
  - titre: "ZAP - Getting Started"
    organisme: ZAP by Checkmarx
    version: "page consultée"
    date: 2026-12-26
    url: https://www.zaproxy.org/getting-started/
  - titre: "ZAP - Download"
    organisme: ZAP by Checkmarx
    version: "2.17.1"
    date: 2026-12-26
    url: https://www.zaproxy.org/download/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# ZAP : guide et aide-mémoire

## L'essentiel en 3 lignes
- ZAP contrôle une application web : il **observe** le trafic (passif) ou **attaque** la cible (actif).
- Le contrôle passif convient à chaque livraison ; l'actif est une **vraie attaque**, réservée à vos systèmes de test [S6].
- Son point fort : l'**automatisation**, par conteneur, avec un code de retour exploitable.

## Fonctionnement
> **Cadre légal, à lire avant tout.** Cet outil s'emploie seulement en **laboratoire isolé**, ou sur un système pour lequel vous avez une **autorisation écrite** : périmètre, dates, contacts. Accéder ou se maintenir sans droit dans un système est puni par le Code pénal, articles 323-1 et suivants : voir [[Cadre_legal_et_autorisations]].


### Nom et version
Longtemps « OWASP ZAP », le projet s'appelle aujourd'hui **ZAP by Checkmarx** [S6]. Il reste libre. Version : 2.17.1 [S7].

### Passif ou actif
| | Passif | Actif |
|---|---|---|
| Que fait ZAP ? | Lit les réponses | Envoie des attaques connues [S6] |
| Danger pour la cible | Jugé sans risque [S6] | Données modifiées, arrêt possible |
| Trouve | En-têtes, cookies, fuites d'information | Injections, défauts de traitement |
| Quand | À chaque livraison | Environnement de test, sur accord |

Même un balayage « passif » **parcourt** le site : un lien `GET` qui supprime quelque chose serait suivi.

### Trois robots de parcours
| Robot [S6] | Pour |
|---|---|
| Classique | Sites simples : lit les liens du HTML, rapide |
| *Client spider* | Applications modernes en JavaScript : **conseillé** |
| *AJAX spider* | Ancien ; n'est plus conseillé dans la plupart des cas |

## Aide-mémoire : interface
| Besoin | Où |
|---|---|
| Balayage rapide | *Quick Start › Automated Scan* : **actif**, attention [S6] |
| Explorer à la main | *Quick Start › Manual Explore* : navigateur préconfiguré [S6] |
| Empêcher toute action dangereuse | Mode ***Safe*** dans la barre d'outils [S6] |
| Pages visitées | Onglet *Sites* |
| Alertes | Onglet *Alerts* |

Régler le mode sur *Safe* **dès l'ouverture**, et n'en sortir que pour une cible autorisée. Les pages derrière une connexion ne sont pas vues tant que l'authentification n'est pas configurée [S6].

## Aide-mémoire : conteneur
### Les trois balayages prêts à l'emploi
| Script | Contenu | Nature |
|---|---|---|
| `zap-baseline.py` | Parcours d'une minute, puis contrôle passif [S4] | Passif |
| `zap-full-scan.py` | Parcours sans limite, puis balayage actif [S4] | **Actif** |
| `zap-api-scan.py` | API décrite par OpenAPI, SOAP ou GraphQL [S3] | **Actif**, sauf avec `-S` [S3] |

### Options communes
| Option [S1] | Effet |
|---|---|
| `-t <url>` | Cible, protocole compris |
| `-m 5` | Minutes de parcours |
| `-j` | Ajouter un robot moderne |
| `--client-spider` | Avec `-j`, choisir le *Client spider* |
| `-r r.html`, `-J r.json`, `-w r.md` | Rapports |
| `-g regles.conf` | Créer le fichier de règles |
| `-c regles.conf` | L'appliquer |
| `-I` | Ne pas échouer sur un avertissement |
| `-s` | Sortie courte |
| `-n contexte -U utilisateur` | Balayage avec authentification |

### Exemples
```bash
# Contrôle passif, avec rapport, sur un site de test local
docker run --rm -v "$PWD":/zap/wrk:rw zaproxy/zap-stable \
    zap-baseline.py -t https://test.lab.example -r rapport.html

# API de test, sans attaque
docker run --rm -v "$PWD":/zap/wrk:rw zaproxy/zap-stable \
    zap-api-scan.py -t https://test.lab.example/openapi.json -f openapi -S
```
Les fichiers sont lus et écrits dans `/zap/wrk`. L'interface de programmation de ZAP est ouverte **sans mot de passe** pendant ces balayages : ne pas publier son port [S4].

### Codes de retour
| Code [S2] | Sens |
|---|---|
| 0 | Rien à signaler |
| 1 | Au moins une règle en `FAIL` |
| 2 | Avertissements seulement |
| 3 | Autre erreur |

Par défaut, **tout** est un avertissement [S2]. C'est à vous de décider ce qui bloque une livraison.

### Fichier de règles
Numéro, action, commentaire, séparés par des **tabulations** :
```text
10010	FAIL	(Cookie sans HttpOnly)
10021	FAIL	(X-Content-Type-Options absent)
10038	FAIL	(CSP absente)
10202	WARN	(Jeton anti-CSRF absent)
10036	IGNORE	(Version du serveur : corrigée au mandataire)
```

### Alertes courantes et corrections
| N° | Alerte | Correction |
|---|---|---|
| 10010 | Cookie sans `HttpOnly` | `HttpOnly` |
| 10011 | Cookie sans `Secure` | `Secure`, avec HTTPS |
| 10054 | Cookie sans `SameSite` | `SameSite=Lax` ou `Strict` |
| 10020 | Protection contre l'encadrement | CSP `frame-ancestors 'none'` |
| 10021 | `X-Content-Type-Options` | `nosniff` |
| 10036 | Version du serveur visible | Masquer l'en-tête `Server` |
| 10038 | CSP absente | Politique stricte, d'abord en mode rapport |
| 10202 | Jeton anti-CSRF absent | Jeton aléatoire, **vérifié** par le serveur |

### Plan d'automatisation
Le cadre d'automatisation pilote ZAP par un seul fichier YAML ; il est appelé à devenir la voie conseillée [S4].
```yaml
env:
  contexts:
    - name: lab
      urls: ["http://127.0.0.1:8000"]
      includePaths: ["http://127.0.0.1:8000/.*"]
jobs:
  - type: spider
    parameters: { maxDuration: 1 }
  - type: passiveScan-wait
    parameters: { maxDuration: 2 }
  - type: report
    parameters: { template: traditional-html, reportDir: /zap/wrk, reportFile: rapport }
```
Lancement : `zap.sh -cmd -autorun /zap/wrk/plan.yaml` [S4]. Codes : 0 sans problème, 1 en échec, 2 avec avertissements [S5].

### Installer dans une chaîne de livraison
1. Commencer avec `-I` : on mesure, on ne bloque pas.
2. Créer le fichier de règles, corriger les alertes simples.
3. Passer les règles corrigées en `FAIL` : elles ne reviendront plus.
4. Balayage **actif** chaque nuit, sur l'environnement de test seulement.

### Ce que ZAP ne voit pas
| Défaut | Pourquoi |
|---|---|
| Un client lit les données d'un autre | ZAP ignore qui a droit à quoi |
| Erreur de logique métier | Même raison |
| Pages derrière une connexion | Authentification à configurer |

Pour ces points : contrôle manuel, voir [[Guide_Burp_Suite]].

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Balayage actif d'une cible non autorisée | Infraction pénale | Mode *Safe*, accord écrit |
| Balayage actif en production | Données détruites, courriels envoyés | Environnement de test isolé |
| Interface de programmation exposée | Prise de contrôle de ZAP | Aucun port publié |
| Zéro alerte prise pour une preuve | Fausse tranquillité | Contrôle manuel des droits |
| Règles passées en `IGNORE` sans raison | Défaut oublié | Commentaire et date |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Contrôle passif à chaque livraison | Renforcé | Avis | [S1] |
| Balayage actif réservé aux systèmes autorisés et hors production | Essentiel | Recommandation | [S6] |
| Règles corrigées passées en `FAIL` | Renforcé | Avis | [S2] |
| Interface de programmation de ZAP jamais exposée | Essentiel | Recommandation | [S4] |
| Contrôle manuel des droits d'accès, en complément | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> **Cadre légal, à lire avant tout.** Cet outil s'emploie seulement en **laboratoire isolé**, ou sur un système pour lequel vous avez une **autorisation écrite** : périmètre, dates, contacts. Accéder ou se maintenir sans droit dans un système est puni par le Code pénal, articles 323-1 et suivants : voir [[Cadre_legal_et_autorisations]].

Préparation, avec Internet, puis couper le réseau :
```bash
docker pull zaproxy/zap-stable
mkdir -p ~/lab && cd ~/lab
```

**`site.py`**
```python
# site.py [corrige] : site de test volontairement mal réglé, ou corrigé, sur 127.0.0.1:8000
import sys,secrets
from http.server import BaseHTTPRequestHandler,HTTPServer
OK=len(sys.argv)>1
PAGE=b"""<!doctype html><html lang="fr"><head><title>Lab</title></head><body>
<h1>Site de test</h1><a href="/contact">Contact</a>
<form method="post" action="/contact"><input name="nom"><button>Envoyer</button></form></body></html>"""
class H(BaseHTTPRequestHandler):
    server_version="nginx" if OK else "SiteLab/1.0"; sys_version="" if OK else "Python/3"
    def do_GET(s):
        page=PAGE.replace(b'<button>',f'<input type="hidden" name="csrf_token" value="{secrets.token_hex(16)}"><button>'.encode()) if OK else PAGE
        s.send_response(200); s.send_header("Content-Type","text/html; charset=utf-8")
        if OK:
            for n,v in (("Content-Security-Policy","default-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'"),
              ("X-Content-Type-Options","nosniff"),("X-Frame-Options","DENY"),("Referrer-Policy","no-referrer"),
              ("Permissions-Policy","geolocation=(), camera=()"),("Cache-Control","no-store"),
              ("Cross-Origin-Opener-Policy","same-origin"),("Cross-Origin-Embedder-Policy","require-corp"),("Cross-Origin-Resource-Policy","same-origin"),
              ("Set-Cookie","session=x; HttpOnly; SameSite=Strict; Path=/")): s.send_header(n,v)
        else: s.send_header("Set-Cookie","session=x")
        s.send_header("Content-Length",str(len(page))); s.end_headers(); s.wfile.write(page)
    do_HEAD=do_GET
    def do_POST(s): s.rfile.read(int(s.headers.get("Content-Length",0))); s.do_GET()
    def log_message(s,*a): pass
HTTPServer(("127.0.0.1",8000),H).serve_forever()
```

Le site et ZAP tournent dans **le même conteneur sans réseau** : aucune requête ne peut sortir.
```bash
essai() { docker run --rm --network none -v "$PWD":/lab:ro zaproxy/zap-stable bash -c \
  "python3 /lab/site.py $1 & sleep 2; zap-baseline.py -t http://127.0.0.1:8000/ -s; echo code \$?"; }
echo "== Site mal réglé"; essai
echo "== Site corrigé";   essai corrige
```

Résultat obtenu :
```text
== Site mal réglé
Using the Automation Framework
WARN-NEW: Cookie No HttpOnly Flag [10010] x 5
WARN-NEW: Missing Anti-clickjacking Header [10020] x 4
WARN-NEW: X-Content-Type-Options Header Missing [10021] x 5
WARN-NEW: Server Leaks Version Information via "Server" HTTP Response Header Field [10036] x 5
WARN-NEW: Content Security Policy (CSP) Header Not Set [10038] x 5
WARN-NEW: Cookie without SameSite Attribute [10054] x 5
WARN-NEW: Absence of Anti-CSRF Tokens [10202] x 5
FAIL-NEW: 0	FAIL-INPROG: 0	WARN-NEW: 7	WARN-INPROG: 0	INFO: 0	IGNORE: 0	PASS: 55
code 2
== Site corrigé
Using the Automation Framework
FAIL-NEW: 0	FAIL-INPROG: 0	WARN-NEW: 0	WARN-INPROG: 0	INFO: 0	IGNORE: 0	PASS: 62
code 0
```

**Questions**
1. Pourquoi le premier essai rend-il le code 2 et non 1 ?
2. Le jeton anti-CSRF ajouté n'est jamais vérifié par `site.py`. ZAP l'a-t-il vu ? Qu'en conclure ?
3. Quelle ligne du fichier de règles ferait échouer une livraison sans CSP ?

*Réponses :* 1. Tout est avertissement par défaut. 2. Non : ZAP constate la **présence** du champ, pas son contrôle. Zéro alerte ne veut pas dire « sûr ». 3. `10038 FAIL`, avec des tabulations.

## Fiches liées
- [[Cadre_legal_et_autorisations]]
- [[OWASP_Top_10]]
- [[OWASP_API_Security_Top_10]]
- [[Guide_Burp_Suite]]
- [[Guide_Docker]]
- [[Catalogue_Pentest_web_et_vulnerabilites]]

## Sources
- [S1] *ZAP - Baseline Scan*, ZAP by Checkmarx, version page consultée, 2026-12-26 — https://www.zaproxy.org/docs/docker/baseline-scan/
- [S2] *ZAP - Full Scan*, ZAP by Checkmarx, version page consultée, 2026-12-26 — https://www.zaproxy.org/docs/docker/full-scan/
- [S3] *ZAP - API Scan*, ZAP by Checkmarx, version page consultée, 2026-12-26 — https://www.zaproxy.org/docs/docker/api-scan/
- [S4] *ZAP - Docker User Guide*, ZAP by Checkmarx, version page consultée, 2026-12-26 — https://www.zaproxy.org/docs/docker/about/
- [S5] *ZAP - Automation Framework*, ZAP by Checkmarx, version page consultée, 2026-12-26 — https://www.zaproxy.org/docs/automate/automation-framework/
- [S6] *ZAP - Getting Started*, ZAP by Checkmarx, version page consultée, 2026-12-26 — https://www.zaproxy.org/getting-started/
- [S7] *ZAP - Download*, ZAP by Checkmarx, version 2.17.1, 2026-12-26 — https://www.zaproxy.org/download/
