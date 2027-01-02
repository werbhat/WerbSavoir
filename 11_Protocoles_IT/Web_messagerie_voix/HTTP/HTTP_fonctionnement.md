---
id: SAV-11-025
titre: HTTP - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Web_messagerie_voix/HTTP
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 9110 - HTTP Semantics"
    organisme: IETF
    version: "RFC 9110"
    date: 2022-06
    url: https://www.rfc-editor.org/rfc/rfc9110.txt
  - titre: "RFC 9111 - HTTP Caching"
    organisme: IETF
    version: "RFC 9111"
    date: 2022-06
    url: https://www.rfc-editor.org/rfc/rfc9111.txt
  - titre: "RFC 9112 - HTTP/1.1"
    organisme: IETF
    version: "RFC 9112"
    date: 2022-06
    url: https://www.rfc-editor.org/rfc/rfc9112.txt
  - titre: "RFC 9113 - HTTP/2"
    organisme: IETF
    version: "RFC 9113"
    date: 2022-06
    url: https://www.rfc-editor.org/rfc/rfc9113.txt
  - titre: "RFC 9114 - HTTP/3"
    organisme: IETF
    version: "RFC 9114"
    date: 2022-06
    url: https://www.rfc-editor.org/rfc/rfc9114.txt
  - titre: "RFC 10008 - The HTTP QUERY Method"
    organisme: IETF
    version: "RFC 10008"
    date: 2026-06
    url: https://www.rfc-editor.org/rfc/rfc10008.txt
  - titre: "RFC 6265 - HTTP State Management Mechanism"
    organisme: IETF
    version: "RFC 6265"
    date: 2011-04
    url: https://www.rfc-editor.org/rfc/rfc6265.txt
  - titre: "HTTP Strict Transport Security Cheat Sheet"
    organisme: OWASP
    version: "page consultée"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html
  - titre: "Display Filter Reference - HTTP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/h/http.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# HTTP : fonctionnement

## L'essentiel en 3 lignes
- HTTP est le protocole du web et de la plupart des API : une **requête**, une **réponse**, et aucune mémoire entre les deux.
- Le sens est commun à toutes les versions [S1] ; seul le transport change : texte sur TCP (1.1), binaire sur TCP (2), **QUIC sur UDP** (3).
- **HTTPS** est HTTP dans TLS, sur le port 443. Le port 80 ne sert plus qu'à rediriger.

## Fonctionnement
### Anatomie d'un échange
```http
GET /produits?tri=prix HTTP/1.1        ← méthode, chemin, paramètres, version
Host: www.lab.test                     ← quel site, sur une adresse partagée
Accept: application/json               ← ce que le client sait lire
Cookie: session=…                      ← mémoire ajoutée par-dessus le protocole
                                       ← ligne vide : fin des en-têtes
HTTP/1.1 200 OK                        ← code et libellé
Content-Type: application/json
Content-Length: 42
Cache-Control: no-store

{"produits": […]}
```

### Méthodes [S1]

**Légende** : ✅ oui · ❌ non

| Méthode | Usage | Sûre (ne modifie rien) | Répétable sans effet de plus |
|---|---|---|---|
| `GET` | Lire | ✅ Oui | ✅ Oui |
| `HEAD` | En-têtes seuls | ✅ Oui | ✅ Oui |
| `OPTIONS` | Possibilités offertes | ✅ Oui | ✅ Oui |
| `POST` | Créer, soumettre | ❌ Non | ❌ **Non** |
| `PUT` | Remplacer | ❌ Non | ✅ Oui |
| `PATCH` | Modifier en partie | ❌ Non | ❌ Non |
| `DELETE` | Supprimer | ❌ Non | ✅ Oui |
| `QUERY` | Interroger avec un corps [S6] | ✅ Oui | ✅ Oui |

`QUERY` est récente (RFC de juin 2026) : elle évite de mettre une longue recherche dans l'adresse, ou d'employer `POST` pour une lecture. Vérifier que serveurs et pare-feu applicatifs la connaissent.

**Conséquence de sécurité** : une action ne doit jamais être déclenchée par `GET`. Un simple lien ou une image suffirait à la provoquer.

### Codes de réponse [S1]
| Code | Sens | Ce qu'il faut en penser |
|---|---|---|
| 200, 201, 204 | Réussi, créé, sans contenu | |
| 301, 308 | Déplacé pour toujours | 308 conserve la méthode |
| 302, 307 | Déplacé pour l'instant | 307 conserve la méthode |
| 304 | Pas changé | Le cache a servi |
| 400 | Requête mal formée | |
| **401** | **Non authentifié** | Se connecter |
| **403** | **Authentifié ou non, mais interdit** | Droits |
| 404 | Absent | Parfois un 403 déguisé, volontairement |
| 405 | Méthode refusée | |
| 409, 422 | Conflit, contenu invalide | API |
| 413 | Corps trop gros | Limite du serveur |
| 429 | Trop de requêtes | Limitation de débit |
| 500 | Erreur de l'application | Lire **ses** journaux |
| 502 | Réponse invalide de l'arrière-plan | Application arrêtée ? |
| 503 | Indisponible | Surcharge, maintenance |
| 504 | L'arrière-plan n'a pas répondu à temps | Lenteur, base de données |

`502` et `504` viennent du **relais**, pas de l'application : c'est là que commence le diagnostic.

### Trois versions
| | HTTP/1.1 [S3] | HTTP/2 [S4] | HTTP/3 [S5] |
|---|---|---|---|
| Transport | TCP | TCP | **QUIC (UDP)** |
| Format | Texte | Binaire | Binaire |
| Requêtes simultanées | Une à la fois par connexion | Plusieurs, entrelacées | Plusieurs, indépendantes |
| Un paquet perdu bloque | La connexion | **Toutes** les requêtes | La requête concernée |
| Choix | Défaut | Négocié dans TLS (ALPN) | Annoncé par `Alt-Svc` ou le DNS |

Si UDP 443 est fermé, le client revient à HTTP/2 : rien ne casse, mais l'inspection et les journaux doivent couvrir les deux.

### Cache [S2]
| En-tête | Effet |
|---|---|
| `Cache-Control: no-store` | Ne rien garder : **pages privées, API** |
| `no-cache` | Garder, mais redemander avant usage |
| `private` | Le navigateur seul, pas les caches partagés |
| `public, max-age=3600` | Tout le monde, une heure |
| `ETag` puis `If-None-Match` | « Ai-je la bonne version ? » : 304 si oui |
| `Vary` | Le cache dépend de cet en-tête |

`no-cache` n'interdit **pas** de garder une copie : c'est `no-store` qui l'interdit.

### Mémoire : les cookies [S7]
Le serveur envoie `Set-Cookie`, le navigateur renvoie `Cookie` à chaque requête. Attributs et risques : [[HTTP_securite]] et [[Sessions_et_cookies]].

### En-têtes de relais
| En-tête | Rôle | Attention |
|---|---|---|
| `Host` | Site demandé | Vient du client |
| `X-Forwarded-For` | Adresse d'origine | **Falsifiable** : ne croire que ce qu'ajoute son propre relais |
| `X-Forwarded-Proto` | http ou https à l'origine | Idem |
| `Authorization` | Jeton ou identifiants | Jamais dans les journaux |

### Aide-mémoire `curl`
| Besoin | Commande |
|---|---|
| En-têtes seuls | `curl -I https://site` |
| Tout le dialogue | `curl -v https://site` |
| Suivre les redirections | `curl -L …` |
| Envoyer du JSON | `curl --json '{"a":1}' …` |
| Tester un serveur avant de changer le DNS | `curl --resolve site:443:10.0.0.5 https://site/` |
| Code et temps seulement | `curl -so /dev/null -w '%{http_code} %{time_total}\n' …` |
| Forcer une version | `--http1.1`, `--http2`, `--http3` |
| Autorité interne | `--cacert ca.pem`, plutôt que `-k` |

### Filtres Wireshark
| Besoin | Filtre [S9] |
|---|---|
| Requêtes d'envoi | `http.request.method == "POST"` |
| Un site | `http.host == "www.lab.test"` |
| Erreurs serveur | `http.response.code >= 500` |
| HTTP/2 déchiffré | `http2` |

Sur HTTPS, ces filtres exigent les clés de session : voir [[Guide_Wireshark]].

## Risques et attaques
| Risque | Cause | Suite |
|---|---|---|
| Lecture et modification en route | HTTP sans TLS | HTTPS partout, HSTS |
| Données privées dans un cache partagé | `Cache-Control` absent | `no-store` |
| Secrets dans les journaux | Jeton placé dans l'adresse | Les mettre dans un en-tête |
| Adresse source falsifiée | `X-Forwarded-For` cru sans contrôle | Relais de confiance déclarés |
| Action déclenchée par un lien | Modification par `GET` | `POST` et jeton anti-CSRF |

Les attaques propres au protocole (requêtes ambiguës, abus de HTTP/2) et les en-têtes de protection sont dans [[HTTP_securite]]. Les failles des applications sont dans [[OWASP_Top_10]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S10] |
| HTTPS partout, port 80 limité à une redirection | Essentiel | Recommandation | [S8] |
| `GET` sans effet sur les données | Essentiel | Norme | [S1] |
| `Cache-Control: no-store` sur les contenus privés | Essentiel | Norme | [S2] |
| Aucun secret dans l'adresse | Essentiel | Avis | — |
| `X-Forwarded-For` accepté du seul relais connu | Renforcé | Avis | — |
| HTTP/3 : UDP 443 journalisé comme TCP 443, ou fermé | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y nginx curl openssl
mkdir -p ~/lab && cd ~/lab
```

```bash
mkdir -p /srv/site; echo "<h1>Accueil</h1>" > /srv/site/index.html; echo "body{}" > /srv/site/s.css
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=www.lab.test" -addext subjectAltName=DNS:www.lab.test -keyout w.key -out w.crt 2>/dev/null
cat > n.conf <<FIN
error_log $PWD/erreurs.log;
events {}
http {
  access_log $PWD/acces.log; types { text/html html; text/css css; }
  server { listen 127.0.0.1:80; server_name www.lab.test; return 301 https://\$host\$request_uri; }
  server {
    listen 127.0.0.1:443 ssl; http2 on; server_name www.lab.test; root /srv/site;
    ssl_certificate $PWD/w.crt; ssl_certificate_key $PWD/w.key;
    location = /s.css { add_header Cache-Control "public, max-age=3600"; }
    location = /prive { return 401; }
    location = /lecture { limit_except GET { deny all; } try_files /index.html =404; }
  }
}
FIN
nginx -c $PWD/n.conf; sleep 1; C="curl -s --cacert w.crt --resolve www.lab.test:80:127.0.0.1 --resolve www.lab.test:443:127.0.0.1"; U=https://www.lab.test
echo "== 1. Un échange brut, écrit à la main"
printf 'GET /s.css HTTP/1.1\r\nHost: www.lab.test\r\nConnection: close\r\n\r\n' | openssl s_client -quiet -connect 127.0.0.1:443 -servername www.lab.test -CAfile w.crt 2>/dev/null | tr -d '\r' | grep -vE "^(Date|Last|ETag)"
echo "== 2. Redirection"; $C -o /dev/null -w '%{http_code} vers %{redirect_url}\n' http://www.lab.test/a?b=1
echo "== 3. Codes"; for p in / /absent /prive; do echo "$p $($C -o /dev/null -w '%{http_code}' $U$p)"; done
echo "POST /lecture $($C -o /dev/null -w '%{http_code}' -d x=1 $U/lecture)"
echo "== 4. Cache : redemander sans retélécharger"; e=$($C -I $U/s.css | tr -d '\r' | sed -n 's/^etag: //p'); $C -o /dev/null -w 'sans ETag : %{http_code}, %{size_download} octets\n' $U/s.css; $C -o /dev/null -w 'avec ETag : %{http_code}, %{size_download} octets\n' -H "If-None-Match: $e" $U/s.css
echo "== 5. Version négociée"; for v in --http1.1 --http2; do $C $v -o /dev/null -w "$v -> HTTP/%{http_version}\n" $U/; done
echo "== 6. Temps"; $C -o /dev/null -w 'TCP %{time_connect}s, TLS %{time_appconnect}s, premier octet %{time_starttransfer}s\n' $U/ | sed -E 's/[0-9.]+s/…s/g'
echo "== 7. Journal"; tail -2 acces.log | sed -E 's/ \[.*\] / [date] /'
```

Résultat obtenu :
```text
== 1. Un échange brut, écrit à la main
HTTP/1.1 200 OK
Server: nginx/1.26.3
Content-Type: text/css
Content-Length: 7
Connection: close
Cache-Control: public, max-age=3600
Accept-Ranges: bytes

body{}
== 2. Redirection
301 vers https://www.lab.test/a?b=1
== 3. Codes
/ 200
/absent 404
/prive 401
POST /lecture 403
== 4. Cache : redemander sans retélécharger
sans ETag : 200, 7 octets
avec ETag : 304, 0 octets
== 5. Version négociée
--http1.1 -> HTTP/1.1
--http2 -> HTTP/2
== 6. Temps
TCP …s, TLS …s, premier octet …s
== 7. Journal
127.0.0.1 - - [date] "GET / HTTP/2.0" 200 17 "-" "curl/8.14.1"
127.0.0.1 - - [date] "GET / HTTP/2.0" 200 17 "-" "curl/8.14.1"
```

Les durées sont masquées : elles varient à chaque essai.

**Questions**
1. Pourquoi `/prive` répond-il 401, et `POST /lecture` 403 ?
2. Que gagne-t-on avec l'`ETag` ?
3. Que perdrait-on à écrire l'adresse `?jeton=…` ?

*Réponses :* 1. 401 : il faut s'identifier. 403 : la demande est comprise, mais interdite. 2. Zéro octet de contenu transféré quand rien n'a changé. 3. Le jeton finirait dans le journal, affiché en dernier.

## Fiches liées
- [[HTTP_securite]]
- [[TLS_configuration_et_versions]]
- [[DNS_fonctionnement]]
- [[Sessions_et_cookies]]
- [[OWASP_Top_10]]
- [[Guide_Wireshark]]

## Sources
- [S1] *RFC 9110 - HTTP Semantics*, IETF, version RFC 9110, 2022-06 — https://www.rfc-editor.org/rfc/rfc9110.txt
- [S2] *RFC 9111 - HTTP Caching*, IETF, version RFC 9111, 2022-06 — https://www.rfc-editor.org/rfc/rfc9111.txt
- [S3] *RFC 9112 - HTTP/1.1*, IETF, version RFC 9112, 2022-06 — https://www.rfc-editor.org/rfc/rfc9112.txt
- [S4] *RFC 9113 - HTTP/2*, IETF, version RFC 9113, 2022-06 — https://www.rfc-editor.org/rfc/rfc9113.txt
- [S5] *RFC 9114 - HTTP/3*, IETF, version RFC 9114, 2022-06 — https://www.rfc-editor.org/rfc/rfc9114.txt
- [S6] *RFC 10008 - The HTTP QUERY Method*, IETF, version RFC 10008, 2026-06 — https://www.rfc-editor.org/rfc/rfc10008.txt
- [S7] *RFC 6265 - HTTP State Management Mechanism*, IETF, version RFC 6265, 2011-04 — https://www.rfc-editor.org/rfc/rfc6265.txt
- [S8] *HTTP Strict Transport Security Cheat Sheet*, OWASP, version page consultée, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html
- [S9] *Display Filter Reference: HTTP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/h/http.html
- [S10] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
