---
id: SAV-11-026
titre: HTTP - sécurité
domaine: 11_Protocoles_IT
sous_domaine: Web_messagerie_voix/HTTP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "HTTP Security Response Headers Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
  - titre: "HTTP Strict Transport Security Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html
  - titre: "Session Management Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
  - titre: "Content Security Policy Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
  - titre: "Cross-Origin Resource Sharing (CORS)"
    organisme: MDN (Mozilla)
    version: "page consultée"
    date: 2026-12-26
    url: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
  - titre: "HTTP request smuggling"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-26
    url: https://portswigger.net/web-security/request-smuggling
  - titre: "RFC 9112 - HTTP/1.1"
    organisme: IETF
    version: "RFC 9112"
    date: 2022-06
    url: https://www.rfc-editor.org/rfc/rfc9112.txt
  - titre: "RFC 6797 - HTTP Strict Transport Security (HSTS)"
    organisme: IETF
    version: "RFC 6797"
    date: 2012-11
    url: https://www.rfc-editor.org/rfc/rfc6797.txt
  - titre: "RFC 9116 - A File Format to Aid in Security Vulnerability Disclosure"
    organisme: IETF
    version: "RFC 9116"
    date: 2022-04
    url: https://www.rfc-editor.org/rfc/rfc9116.txt
  - titre: "HTTP/2 Rapid Reset Vulnerability, CVE-2023-44487"
    organisme: CISA
    version: "page consultée"
    date: 2023-10-10
    url: https://www.cisa.gov/news-events/alerts/2023/10/10/http2-rapid-reset-vulnerability-cve-2023-44487
  - titre: "Module ngx_http_limit_req_module"
    organisme: nginx
    version: "page consultée"
    date: 2026-12-26
    url: https://nginx.org/en/docs/http/ngx_http_limit_req_module.html
  - titre: "Exploit Public-Facing Application (T1190)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1190/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# HTTP : sécurité

## L'essentiel en 3 lignes
- Un serveur web sort d'usine **bavard et permissif** : quelques en-têtes et limites ferment l'essentiel.
- Priorités : HTTPS et **HSTS**, cookies protégés, **CSP**, limites de taille et de débit, aucune version affichée.
- Le danger propre au protocole : un relais et un serveur qui **ne découpent pas les requêtes de la même façon**.

## Fonctionnement
### Les en-têtes de protection [S1]
| En-tête | Valeur de départ | Protège de |
|---|---|---|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | Retour forcé à HTTP |
| `Content-Security-Policy` | `default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'` | Script injecté, page piégée dans un cadre |
| `X-Content-Type-Options` | `nosniff` | Fichier interprété comme un script |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Fuite d'adresses internes |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Usage non voulu des capteurs |
| `Cross-Origin-Opener-Policy` | `same-origin` | Attaques entre onglets |
| `X-XSS-Protection` | `0`, ou absent | Ancien filtre, lui-même dangereux |
| `Server`, `X-Powered-By` | À retirer | Repérage de versions |

La CSP se met au point en mode observation (`Content-Security-Policy-Report-Only`) avant d'être imposée : voir [[XSS_et_CSP]].

### HSTS, en trois paliers [S2]
| Étape | Valeur | Pourquoi |
|---|---|---|
| Essai | `max-age=86400; includeSubDomains` | Une erreur ne dure qu'un jour |
| Régime normal | `max-age=63072000; includeSubDomains` | Deux ans |
| Liste intégrée aux navigateurs | Ajouter `preload` | **Retour en arrière très difficile** |

Avec `includeSubDomains`, **tous** les sous-domaines doivent être en HTTPS, y compris les vieux outils internes. Les inventorier d'abord.

### Cookies de session [S3]
```http
Set-Cookie: __Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax
```
| Élément | Effet |
|---|---|
| `Secure` | Jamais envoyé en HTTP |
| `HttpOnly` | Illisible par un script |
| `SameSite=Lax` ou `Strict` | Limite l'envoi depuis un autre site |
| Préfixe `__Host-` | Le navigateur **refuse** le cookie s'il manque `Secure`, `Path=/`, ou s'il a un `Domain` |

### CORS : ouvrir, pas protéger [S5]
Par défaut, un site ne peut pas lire les réponses d'un autre. CORS **relâche** cette règle.

| Configuration | Avis |
|---|---|
| Liste d'origines exactes | Correct |
| `*` sans identifiants | Pour des données publiques seulement |
| `*` avec identifiants | Refusé par le navigateur |
| **Recopier l'origine reçue**, avec identifiants | **Faille** : tout site lit les données de l'utilisateur |

### Les requêtes ambiguës (*request smuggling*)
HTTP/1.1 offre deux façons d'indiquer la fin d'un corps : `Content-Length` et `Transfer-Encoding`. Si une requête porte les deux, et que le relais et le serveur choisissent différemment, la fin de l'une devient le **début de la requête du visiteur suivant** [S6].

La norme dit que `Transfer-Encoding` l'emporte, qu'un tel message **devrait être traité comme une erreur**, et qu'un relais qui le transmet doit d'abord retirer `Content-Length` [S7].

| Parade | Pourquoi |
|---|---|
| HTTP/2 **de bout en bout** | Une seule façon d'indiquer la longueur [S6] |
| Relais et serveur à jour | Les écarts d'analyse sont corrigés au fil des versions |
| Rejet des requêtes ambiguës | L'exercice montre nginx répondre 400 |
| Méfiance si le relais traduit HTTP/2 en 1.1 | La traduction réintroduit le problème [S6] |

### Limites à poser (nginx)
| Réglage | Rôle |
|---|---|
| `client_max_body_size 1m` | Taille des envois |
| `client_header_timeout 10s`, `client_body_timeout 10s` | Clients volontairement lents |
| `limit_req_zone` et `limit_req` [S11] | Débit par adresse : connexion, recherche |
| `server_tokens off` | Version masquée |
| `ssl_reject_handshake on` sur le site par défaut | Ignore les noms inconnus et les balayages par adresse |
| `location ~ /\.(?!well-known)` | Bloque `.git`, `.env` |

### Et aussi
- **`security.txt`** : fichier `/.well-known/security.txt` avec au moins `Contact` et `Expires`, pour qu'on puisse vous signaler une faille [S9].
- **Méthodes** : n'accepter que celles utilisées.
- **Interface d'administration** : jamais sur le même nom public ; réseau dédié ou VPN.
- **Journal** : heure, adresse, méthode, chemin, code, taille, agent. Pas de jeton, pas de mot de passe.

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Faille d'un service exposé** [S12] | Logiciel en retard | Mises à jour, WAF en complément |
| Retour à HTTP | Première visite sans HSTS | HSTS, `preload` |
| Vol de session | Cookie sans `HttpOnly` ni `Secure` | Attributs, `__Host-` |
| Requête ambiguë | Relais et serveur en désaccord | Voir plus haut |
| **Annulations en rafale** (HTTP/2 *Rapid Reset*, CVE-2023-44487) [S10] | Serveur non corrigé | Correctif, protection anti-DDoS |
| Clients lents | Pas de délai maximal | Délais, relais |
| Empoisonnement de cache | Cache qui ignore un en-tête influent | `Vary`, `no-store` |
| En-tête `Host` détourné | Lien de réinitialisation bâti sur `Host` | Nom fixe dans la configuration |
| Fichiers oubliés | `.git`, `.env`, sauvegardes | Racine web propre |

### Détection dans les journaux
| Signal | Piste |
|---|---|
| Rafale de 404 depuis une adresse | Recherche de fichiers |
| Rafale de 401 ou 429 sur la connexion | Essais de mots de passe |
| 400 inhabituels sur le relais | Requêtes mal formées, ambiguës |
| 200 sur `/.env`, `/.git/` | **Fuite réelle** : changer les secrets |
| Chemins `../`, `%00`, `<script` | Sondes ; vérifier le code rendu |
| Réponse 200 très volumineuse, la nuit | Extraction de données |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S13] |
| HSTS de deux ans, sous-domaines compris | Essentiel | Recommandation | [S2] |
| CSP, `nosniff`, `Referrer-Policy` | Essentiel | Recommandation | [S1] |
| Cookies de session `__Host-`, `Secure`, `HttpOnly`, `SameSite` | Essentiel | Recommandation | [S3] |
| Requêtes à double longueur refusées | Renforcé | Norme | [S7] |
| Limites de taille, de délai et de débit | Essentiel | Avis | [S11] |
| Correctifs du serveur et du relais suivis | Essentiel | Recommandation | [S10] |
| Origines CORS énumérées | Essentiel | Recommandation | [S5] |
| HTTP/2 de bout en bout entre relais et serveur | Élevé | Recommandation | [S6] |
| `security.txt` publié et à jour | Renforcé | Avis | [S9] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y nginx curl openssl
mkdir -p ~/lab && cd ~/lab
```

**`audit_http.py`**
```python
# audit_http.py : en-têtes de réponse lus sur l'entrée standard (curl -sI ...)
import re, sys
h = {}
for l in sys.stdin.read().splitlines()[1:]:
    if ":" in l:
        k, v = l.split(":", 1); h.setdefault(k.lower(), []).append(v.strip())
un = lambda k: " ".join(h.get(k, []))
a = []
m = re.search(r"max-age=(\d+)", un("strict-transport-security"))
if not m: a.append("HSTS absent")
elif int(m[1]) < 31536000: a.append(f"HSTS trop court : {m[1]} s")
csp = un("content-security-policy")
if not csp: a.append("CSP absente")
else:
    if "'unsafe-inline'" in csp and "nonce-" not in csp: a.append("CSP : 'unsafe-inline' autorisé")
    if "frame-ancestors" not in csp: a.append("CSP : frame-ancestors absent")
if un("x-content-type-options").lower() != "nosniff": a.append("X-Content-Type-Options: nosniff absent")
if not un("referrer-policy"): a.append("Referrer-Policy absente")
if re.search(r"\d", un("server")) or "x-powered-by" in h: a.append(f"version annoncée : {un('server')} {un('x-powered-by')}".strip())
if un("access-control-allow-origin") == "*" and un("access-control-allow-credentials"): a.append("CORS : '*' avec identifiants")
for c in h.get("set-cookie", []):
    nom, att = c.split("=")[0], c.lower()
    manque = [x for x in ("secure", "httponly", "samesite") if x not in att]
    if manque: a.append(f"cookie {nom} : manque {', '.join(manque)}")
print("\n".join("- " + x for x in a) or "- rien à signaler")
```

```bash
mkdir -p /srv/site; echo ok > /srv/site/index.html; echo "DB=secret" > /srv/site/.env
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=www.lab.test" -addext subjectAltName=DNS:www.lab.test -keyout w.key -out w.crt 2>/dev/null
cat > n.conf <<FIN
error_log $PWD/erreurs.log;
events {}
http {
  access_log $PWD/acces.log; ssl_certificate $PWD/w.crt; ssl_certificate_key $PWD/w.key;
  limit_req_zone \$binary_remote_addr zone=conn:1m rate=5r/s;
  server { listen 127.0.0.1:8443 ssl; root /srv/site; add_header Set-Cookie "session=abc123"; add_header X-Powered-By "PHP/7.4.3"; }
  server { listen 127.0.0.1:443 ssl default_server; ssl_reject_handshake on; }
  server {
    listen 127.0.0.1:443 ssl; server_name www.lab.test; root /srv/site; server_tokens off;
    client_max_body_size 1m; client_header_timeout 10s; client_body_timeout 10s;
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Set-Cookie "__Host-session=abc123; Path=/; Secure; HttpOnly; SameSite=Lax" always;
    location ~ /\.(?!well-known) { return 404; }
    location = /connexion { limit_req zone=conn burst=5 nodelay; limit_req_status 429; try_files /index.html =404; }
  }
}
FIN
nginx -c $PWD/n.conf; sleep 1; C="curl -s --cacert w.crt --resolve www.lab.test:443:127.0.0.1 --resolve www.lab.test:8443:127.0.0.1 --resolve autre.lab.test:443:127.0.0.1"; A=https://www.lab.test:8443; B=https://www.lab.test
echo "== 1. En-têtes, serveur par défaut"; $C -I $A/ | python3 audit_http.py
echo "== 2. En-têtes, serveur durci"; $C -I $B/ | python3 audit_http.py
echo "== 3. Fichier caché"; echo "défaut : $($C $A/.env)"; echo "durci  : $($C -o /dev/null -w '%{http_code}' $B/.env)"
echo "== 4. Vingt essais de connexion d'affilée"; for i in $(seq 20); do $C -o /dev/null -w '%{http_code}\n' $B/connexion; done | sort | uniq -c
echo "== 5. Envoi de 2 Mo"; head -c 2000000 /dev/zero > gros; $C -o /dev/null -w '%{http_code}\n' --data-binary @gros $B/
echo "== 6. Nom d'hôte inconnu"; $C -S https://autre.lab.test/ 2>&1 | cut -c1-90
echo "== 7. Deux longueurs contradictoires dans la même requête"
printf 'POST / HTTP/1.1\r\nHost: www.lab.test\r\nContent-Length: 4\r\nTransfer-Encoding: chunked\r\nConnection: close\r\n\r\n0\r\n\r\n' | openssl s_client -quiet -connect 127.0.0.1:443 -servername www.lab.test -CAfile w.crt 2>/dev/null | head -1
```

Résultat obtenu :
```text
== 1. En-têtes, serveur par défaut
- HSTS absent
- CSP absente
- X-Content-Type-Options: nosniff absent
- Referrer-Policy absente
- version annoncée : nginx/1.26.3 PHP/7.4.3
- cookie session : manque secure, httponly, samesite
== 2. En-têtes, serveur durci
- rien à signaler
== 3. Fichier caché
défaut : DB=secret
durci  : 404
== 4. Vingt essais de connexion d'affilée
      8 200
     12 429
== 5. Envoi de 2 Mo
413
== 6. Nom d'hôte inconnu
curl: (35) TLS connect error: error:0A000458:SSL routines::tlsv1 unrecognized name
== 7. Deux longueurs contradictoires dans la même requête
HTTP/1.1 400 Bad Request
```

Le partage exact entre 200 et 429 dépend de la vitesse de la machine.

Sur **votre** site : `curl -sI https://votre-site/ | python3 audit_http.py`. Ce contrôle lit des en-têtes ; il ne remplace pas un test de l'application.

**Questions**
1. Pourquoi le mot `always` après chaque en-tête ?
2. Pourquoi préférer 404 à 403 pour `/.env` ?
3. La septième partie répond 400. Que se passerait-il si un relais plus tolérant était placé devant ?

*Réponses :* 1. Sans lui, nginx n'ajoute pas l'en-tête aux pages d'erreur. 2. Un 403 confirme que le fichier existe. 3. Le relais pourrait accepter la requête et la découper autrement : c'est le désaccord recherché par l'attaquant.

## Fiches liées
- [[HTTP_fonctionnement]]
- [[XSS_et_CSP]]
- [[Sessions_et_cookies]]
- [[OWASP_Top_10]]
- [[TLS_configuration_et_versions]]
- [[Certificats_cote_serveur]]
- [[Guide_OWASP_ZAP]]
- [[Guide_curl]]

## Sources
- [S1] *HTTP Security Response Headers Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- [S2] *HTTP Strict Transport Security Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html
- [S3] *Session Management Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- [S4] *Content Security Policy Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- [S5] *Cross-Origin Resource Sharing (CORS)*, MDN (Mozilla), version page consultée, 2026-12-26 — https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- [S6] *HTTP request smuggling*, PortSwigger, version page consultée, 2026-12-26 — https://portswigger.net/web-security/request-smuggling
- [S7] *RFC 9112 - HTTP/1.1*, IETF, version RFC 9112, 2022-06 — https://www.rfc-editor.org/rfc/rfc9112.txt
- [S8] *RFC 6797 - HTTP Strict Transport Security (HSTS)*, IETF, version RFC 6797, 2012-11 — https://www.rfc-editor.org/rfc/rfc6797.txt
- [S9] *RFC 9116 - A File Format to Aid in Security Vulnerability Disclosure*, IETF, version RFC 9116, 2022-04 — https://www.rfc-editor.org/rfc/rfc9116.txt
- [S10] *HTTP/2 Rapid Reset Vulnerability, CVE-2023-44487*, CISA, version page consultée, 2023-10-10 — https://www.cisa.gov/news-events/alerts/2023/10/10/http2-rapid-reset-vulnerability-cve-2023-44487
- [S11] *Module ngx_http_limit_req_module*, nginx, version page consultée, 2026-12-26 — https://nginx.org/en/docs/http/ngx_http_limit_req_module.html
- [S12] *Exploit Public-Facing Application (T1190)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1190/
- [S13] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
