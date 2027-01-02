---
id: SAV-13-031
titre: "curl - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Decouverte_et_diagnostic
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "curl.1 - page de manuel"
    organisme: curl project
    version: "page consultée"
    date: 2026-12-27
    url: https://curl.se/docs/manpage.html
  - titre: "curl - Releases and Downloads"
    organisme: curl project
    version: "8.24.0"
    date: 2026-12-27
    url: https://curl.se/download.html
  - titre: "curl - Security Problems"
    organisme: curl project
    version: "page consultée"
    date: 2026-12-27
    url: https://curl.se/docs/security.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# curl : guide et aide-mémoire

## L'essentiel en 3 lignes
- curl envoie une requête (HTTP, HTTPS, FTP, SMTP, LDAP…) et montre **exactement** la réponse : l'outil de base pour diagnostiquer un service web ou une API.
- Commande à connaître : `curl -sS -f -o /dev/null -w '%{http_code} %{time_total}\n' https://intranet.test/`.
- Deux pièges : `-k` désactive la vérification du certificat ; sans `-f`, une erreur 404 ou 500 rend un code de sortie **0**, donc « tout va bien » pour un script.

## Fonctionnement
### Installer et vérifier
```bash
apt install curl
curl -V          # version, bibliothèque TLS, protocoles et fonctions de cette compilation
```
La version courante est la 8.24.0 [S2] ; les essais de cette fiche ont été faits en 8.14.1 (Debian 13). Debian corrige les failles **sans changer le numéro** : se fier à la version du paquet (`dpkg -l curl`).

**Windows :** `curl.exe` est fourni avec Windows 10 et 11. Dans Windows PowerShell 5.1, `curl` est un alias d'`Invoke-WebRequest` : écrire **`curl.exe`**. Et entourer le JSON avec soin : les guillemets n'y suivent pas les règles de Bash.

### Les étapes d'une requête HTTPS
```text
nom (DNS) ──> connexion TCP ──> négociation TLS ──> requête ──> 1er octet ──> fin
namelookup    connect           appconnect                      starttransfer  total
```
Chaque étape a son temps, compté **depuis le début** [S1]. La durée propre d'une étape est donc une **différence** : TLS = `appconnect` − `connect` ; travail du serveur ≈ `starttransfer` − `pretransfer`.

### Lire `-v`
| Préfixe | Sens |
|---|---|
| `*` | Commentaire de curl : adresse, TLS, certificat |
| `>` | En-tête envoyé |
| `<` | En-tête reçu |

Depuis la 8.10, `-vv` et au-delà donnent plus de détails [S1]. **Une trace contient les secrets** : la relire avant de la transmettre.

## Aide-mémoire
### Requête
| Option | Effet [S1] |
|---|---|
| `-I` | En-têtes seuls (méthode `HEAD`) |
| `-i` | En-têtes et contenu |
| `-X PUT` | Changer la méthode ; inutile avec `-d`, qui fait déjà un `POST` |
| `-H 'Accept: application/json'` | Ajouter un en-tête ; `-H 'Accept:'` le retire |
| `-d 'a=1&b=2'`, `-d @f` | Formulaire ; contenu lu dans un fichier |
| `--data-urlencode 'q=é & è'` | Encoder la valeur |
| `--data-binary @f` | Envoyer sans rien modifier |
| `--json '{"a":1}'` | JSON : pose `Content-Type` et `Accept` (7.82) |
| `-F 'doc=@rapport.pdf'` | Formulaire avec fichier |
| `-T fichier` | Envoi par `PUT` |
| `-G -d 'q=x'` | Mettre les données dans l'adresse, en `GET` |
| `-b 'c=1'`, `-b f`, `-c f` | Cookies : envoyer, lire, enregistrer |
| `-A 'supervision/1.0'` | Nom du client |
| `-L`, `--max-redirs 5` | Suivre les redirections ; 50 au plus par défaut |
| `--compressed` | Accepter une réponse compressée |

### Réseau
| Option | Effet [S1] |
|---|---|
| `--resolve intranet.test:443:10.0.4.2` | Imposer l'adresse, **sans toucher au nom** : tester un serveur avant la bascule DNS |
| `--connect-to intranet.test:443:srv2.test:8443` | Se connecter ailleurs, nom et certificat inchangés |
| `-4` / `-6` | Forcer IPv4 / IPv6 |
| `--interface 10.0.1.2` | Adresse ou carte de départ |
| `-x http://proxy.test:3128`, `--noproxy '*.test'` | Mandataire ; exceptions |
| `--connect-timeout 5`, `-m 30` | Délai de connexion ; durée totale |
| `--retry 3`, `--retry-delay 2` | Nouvel essai sur erreur passagère (délai dépassé, 408, 429, 500, 502, 503, 504, 522, 524) |
| `--limit-rate 1M` | Plafond, en octets par seconde |
| `-C -` | Reprendre un téléchargement |
| `-Z` | Transferts en parallèle |
| `--http1.1`, `--http2`, `--http3` | Version de HTTP |
| `--unix-socket /run/docker.sock` | Parler à un service local |

### TLS et secrets
| Option | Effet [S1] |
|---|---|
| `--cacert ac.pem` | Autorité de confiance : **la bonne réponse** au lieu de `-k` |
| `--ca-native` | Magasin de certificats du système |
| `--cert client.pem --key client.key` | Certificat client |
| `--tlsv1.2`, `--tls-max 1.2` | Version **minimale** ; version maximale |
| `--pinnedpubkey 'sha256//…'` | Exiger une clé publique précise ; vérifiée **même avec `-k`** |
| `--cert-status` | Exiger une preuve de non-révocation (agrafage OCSP) |
| `-u compte` | Mot de passe **demandé** au clavier |
| `--netrc-file acces` | Compte lu dans un fichier |
| `-K jeton.cfg` | Options lues dans un fichier |
| `--oauth2-bearer "$JETON"` | Jeton d'accès |
| `--proto =https` | Refuser tout autre protocole |
| `--proto-redir =https` | Même refus pour les **redirections** |

### Sortie
| Option | Effet [S1] |
|---|---|
| `-sS` | Silencieux, erreurs gardées : le réglage des scripts |
| `-f`, `--fail-with-body` | Code 22 si HTTP ≥ 400 ; la seconde garde le contenu |
| `-o fichier`, `-O` | Enregistrer ; garder le nom de l'adresse |
| `--create-dirs`, `--output-dir` | Dossier de destination |
| `--max-filesize 10M` | Refuser un fichier trop gros |
| `-D -` | Afficher les en-têtes reçus |
| `-w '%{…}'`, `-w @f` | Afficher des mesures |
| `--trace-ascii - --trace-time` | Tout l'échange, horodaté |

**Variables utiles de `-w` :** `http_code`, `remote_ip`, `num_redirects`, `url_effective`, `size_download`, `ssl_verify_result`, `time_namelookup`, `time_connect`, `time_appconnect`, `time_pretransfer`, `time_starttransfer`, `time_total`.

### Codes de sortie
| Code | Sens [S1] | Où chercher |
|---|---|---|
| 0 | Réponse reçue, **même une erreur HTTP** sans `-f` | — |
| 3 | Adresse mal écrite | Guillemets autour de l'adresse |
| 5 / 6 | Nom du mandataire / du serveur introuvable | [[Guide_nslookup_et_dig]] |
| 7 | Connexion refusée | Service arrêté, port |
| 22 | HTTP ≥ 400 avec `-f` | Journaux du serveur |
| 28 | Délai dépassé | Pare-feu, lenteur |
| 35 | Négociation TLS impossible | Versions, suites |
| 47 | Trop de redirections | Boucle |
| 52 / 56 | Réponse vide / réception coupée | HTTP envoyé sur un port HTTPS, mandataire |
| 58 | Certificat **client** en cause | `--cert`, `--key` |
| 60 | Certificat du serveur non vérifié | Autorité, nom, date |
| 67 | Compte refusé | — |
| 77 | Fichier d'autorités illisible | `--cacert` |
| 90 | Clé épinglée différente | Certificat renouvelé, ou interception |

## Cas d'usage commentés
**Où se perd le temps ?** Le fichier `temps.txt` et ses résultats sont dans l'exercice.

| Étape longue | Cause probable |
|---|---|
| `namelookup` | DNS lent ou premier serveur muet |
| `connect` | Distance, ou pare-feu qui jette puis laisse passer |
| `appconnect` | Négociation TLS, vérification de révocation |
| `starttransfer` | **Application** ou base de données |
| `total` seul | Gros contenu ou faible débit : [[Guide_iperf3]] |

**Tester un nouveau serveur avant la bascule DNS**
```bash
curl -sS --resolve intranet.test:443:10.0.4.3 https://intranet.test/ -o /dev/null -w '%{http_code} %{remote_ip}\n'
```
**Vérifier les en-têtes de sécurité**
```bash
curl -sSI https://intranet.test/ | grep -iE 'strict-transport|content-security|x-content-type|set-cookie'
```
**Vérifier qu'une vieille version de TLS est refusée**
```bash
curl -sS --tls-max 1.1 https://intranet.test/     # une erreur est le résultat attendu
```
Le client peut refuser lui-même avant le serveur, selon les réglages d'OpenSSL : confirmer avec `openssl s_client` ([[TLS_configuration_et_versions]]).

**Surveiller depuis un script**
```bash
curl -sS -f -m 10 --retry 2 --cacert /etc/ssl/ac_interne.pem -o /dev/null https://intranet.test/sante || echo "service en panne (code $?)"
```
**Télécharger puis vérifier avant d'utiliser**
```bash
curl -sS -f --proto '=https' --tlsv1.2 -O https://depot.test/outil.tar.gz
curl -sS -f --proto '=https' --tlsv1.2 -O https://depot.test/outil.tar.gz.sha256
sha256sum -c outil.tar.gz.sha256 && tar xf outil.tar.gz
```
L'empreinte prise sur le **même** serveur détecte une erreur de transfert, pas un serveur piraté : préférer une **signature** ([[Signature_de_code_et_horodatage]]).

### Trois façons de donner un secret

**Légende** : ✅ non visible · ⚠️ un instant, ou selon les droits · ❌ visible, à éviter

| Méthode | Visible dans l'historique | Visible des autres comptes | Avis |
|---|---|---|---|
| `-u alice:secret`, `-H 'Authorization: …'` | ❌ Oui | ⚠️ Un instant : curl masque `-u`, mais trop tard [S1] | ❌ À éviter |
| `-u alice` | ✅ Non | ✅ Non | Usage manuel |
| `--netrc-file`, `-K fichier` | ✅ Non | ⚠️ Non, si le fichier est en `chmod 600` | Scripts |

### Redirections et secrets : le piège
| Secret | Suit une redirection vers un **autre hôte** ? |
|---|---|
| `-u` | Non ; oui avec `--location-trusted` |
| `-H 'Authorization: …'`, `-H 'Cookie: …'` | Traités à part par curl [S1] |
| Tout **autre** en-tête : `-H 'X-Jeton: …'`, `-H 'X-API-Key: …'` | **Oui** : la documentation avertit que l'en-tête peut partir vers un autre hôte [S1] |

L'exercice le démontre. Avec une clé d'API dans un en-tête maison : **ne pas mettre `-L`**, ou vérifier la destination d'abord.

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Commande coupée après `&` | Adresse sans guillemets | `'https://…?a=1&b=2'` |
| `[` ou `{` refusés | curl y voit une série d'adresses | `-g` |
| `unable to get local issuer certificate` | Autorité inconnue, ou **intermédiaire non envoyé** par le serveur | `--cacert` ; corriger le serveur : [[Certificats_cote_serveur]] |
| Marche dans le navigateur, pas avec curl | Mandataire, cookies, magasin de certificats | `-v`, `-x`, `--ca-native` |
| Réglages inexplicables | Fichier `~/.curlrc` lu d'office | `-q` en **premier** argument |
| Le mandataire ne sert pas | `http_proxy` n'est lu qu'en **minuscules** [S1] | Variable en minuscules |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| `-k` dans un script | Un intermédiaire lit et modifie tout, mots de passe compris | `--cacert` |
| `curl … \| sh` | Exécution d'un contenu jamais lu, coupé ou modifié selon le client | Enregistrer, lire, vérifier, puis lancer |
| Secrets dans la commande | Historique, supervision, journaux | Fichier protégé |
| En-tête secret et `-L` | Jeton envoyé à un tiers | Voir plus haut |
| Adresse fournie par un utilisateur | Requête vers un service interne ou un fichier local (`file://`) : faille SSRF | `--proto =https`, liste de destinations : [[OWASP_Top_10]] |
| curl ou libcurl ancien | Failles publiées régulièrement [S3] ; libcurl est embarquée dans de nombreux logiciels | Mises à jour, inventaire |
| Utilisation par un intrus | Télécharger un outil, sortir des données, avec un programme légitime | Filtrer les sorties des serveurs ; journaliser les lancements : [[Journalisation_Linux]] |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Jamais `-k` hors d'un diagnostic ponctuel | Essentiel | Avis | [S1] |
| Secrets dans un fichier protégé, pas dans la commande | Essentiel | Recommandation | [S1] |
| `-f`, `-m` et `-sS` dans tout script | Essentiel | Avis | [S1] |
| `--proto =https` et `--proto-redir =https` pour les téléchargements automatiques | Renforcé | Avis | [S1] |
| Pas de `-L` avec un en-tête secret | Essentiel | Recommandation | [S1] |
| Suivre les avis de sécurité de curl | Essentiel | Avis | [S3] |
| Clé publique épinglée pour un échange sensible, avec clé de secours | Élevé | Avis | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root). Les deux serveurs n'écoutent que sur `127.0.0.1`.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y curl openssl python3
mkdir -p ~/lab-curl && cd ~/lab-curl
```
**`serveur.py`** : un serveur en HTTP (8080) et deux en HTTPS (8443 et 9443), aux noms différents.
```python
import http.server, ssl, threading, time
class R(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    essais = 0
    def log_message(self, *a): pass
    def rep(self, code, corps=b"", **h):
        self.send_response(code)
        for k, v in h.items(): self.send_header(k.replace("_", "-"), v)
        self.send_header("Content-Length", str(len(corps))); self.end_headers(); self.wfile.write(corps)
    def do_GET(self):
        p, port = self.path, self.server.server_port
        if p == "/lent": time.sleep(0.5); self.rep(200, b"lent\n")
        elif p == "/fige": time.sleep(5); self.rep(200, b"trop tard\n")
        elif p == "/ancien": self.rep(301, Location="/")
        elif p == "/ailleurs": self.rep(302, Location="https://autre.test:9443/entetes")
        elif p == "/enclair": self.rep(302, Location="http://autre.test:8080/entetes")
        elif p == "/boucle": self.rep(302, Location="/boucle")
        elif p == "/instable":
            R.essais += 1; self.rep(503 if R.essais % 3 else 200, b"service revenu\n" if R.essais % 3 == 0 else b"indisponible\n")
        elif p == "/entetes": self.rep(200, "".join(f"port {port} | {k}: {v}\n" for k, v in self.headers.items() if k.lower() in ("authorization", "x-jeton", "host")).encode())
        elif p == "/": self.rep(200, b"bonjour\n")
        else: self.rep(404, b"<h1>Page absente</h1>\n")
    def do_POST(self):
        c = self.rfile.read(int(self.headers.get("Content-Length", 0))); self.rep(201, f"{self.headers['Content-Type']} -> ".encode() + c + b"\n")
def lancer(port, cert=None):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), R)
    if cert:
        c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); c.load_cert_chain(cert + ".pem", cert + ".key"); s.socket = c.wrap_socket(s.socket, server_side=True)
    threading.Thread(target=s.serve_forever, daemon=True).start()
lancer(8080); lancer(8443, "web"); lancer(9443, "autre"); time.sleep(600)
```
**`curl.sh`**
```bash
q() { openssl "$@" 2>/dev/null; }
q req -x509 -newkey rsa:3072 -nodes -keyout ac.key -out ac.pem -days 30 -subj "/CN=AC du lab"
for n in web autre; do q req -newkey rsa:3072 -nodes -keyout $n.key -out $n.csr -subj "/CN=$n.test"
  printf 'subjectAltName=DNS:%s.test' $n > ext; q x509 -req -in $n.csr -CA ac.pem -CAkey ac.key -days 10 -extfile ext -out $n.pem; done
grep -q web.test /etc/hosts || echo "127.0.0.1 web.test autre.test" >> /etc/hosts
python3 serveur.py 2>/dev/null & sleep 1
U=https://web.test:8443; C="curl -sS --cacert ac.pem"
code() { "$@" >/dev/null 2>err; echo "code $? | $(head -1 err)"; }
echo "== 1. codes de sortie"
echo -n "certificat inconnu : ";   code curl -sS $U/
echo -n "mauvais nom        : ";   code $C --resolve faux.test:8443:127.0.0.1 https://faux.test:8443/
echo -n "nom introuvable    : ";   code $C https://absent.test/
echo -n "port fermé         : ";   code $C https://web.test:9/
echo -n "délai dépassé      : ";   code $C --max-time 1 $U/fige
echo -n "404 sans -f        : ";   code $C $U/absent
echo -n "404 avec -f        : ";   code $C -f $U/absent
echo -n "boucle             : ";   code $C -L --max-redirs 5 $U/boucle
echo -n "HTTP sur port TLS  : ";   code curl -sS http://web.test:8443/
echo "== 2. temps par étape"
cat > temps.txt <<'F'
nom %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  1er octet %{time_starttransfer}  total %{time_total}  (%{http_code}, %{remote_ip})\n
F
$C -o /dev/null -w @temps.txt $U/; $C -o /dev/null -w @temps.txt $U/lent
echo "== 3. redirection vers un autre hôte, avec -u et un en-tête maison"
$C -L -u alice:secret -H "X-Jeton: abc123" $U/ailleurs
echo "-- avec --location-trusted"; $C --location-trusted -u alice:secret $U/ailleurs
echo "== 4. redirection de HTTPS vers HTTP"
$C -L $U/enclair; echo "-- avec --proto-redir =https"; code $C -L --proto-redir =https $U/enclair
echo "== 5. envoyer du JSON"; $C --json '{"etat":"ok"}' $U/api
echo "== 6. service instable"; code $C -f $U/instable; $C -f --retry 3 --retry-delay 1 $U/instable 2>&1
echo "== 7. clé épinglée"
P=$(openssl x509 -in web.pem -pubkey -noout | openssl pkey -pubin -outform der | openssl dgst -sha256 -binary | base64)
$C --pinnedpubkey "sha256//$P" $U/; echo -n "autre clé, même avec -k : "; code curl -sSk --pinnedpubkey "sha256//$P" https://autre.test:9443/
echo "== 8. secret hors de la ligne de commande"
umask 077; printf 'machine web.test login alice password secret\n' > acces; $C --netrc-file acces $U/entetes
printf 'header = "X-Jeton: abc123"\n' > jeton.cfg; $C -K jeton.cfg $U/entetes
echo "== 9. version TLS"; $C -o /dev/null -v $U/ 2>&1 | grep -E 'SSL connection|subject:|expire|issuer'
```
```bash
bash curl.sh
kill %1 2>/dev/null; pkill -f serveur.py      # arrêter les serveurs ; retirer ensuite la ligne ajoutée à /etc/hosts
```
**Résultat obtenu lors de l'essai** (temps et dates varient)
```text
== 1. codes de sortie
certificat inconnu : code 60 | curl: (60) SSL certificate problem: unable to get local issuer certificate
mauvais nom        : code 60 | curl: (60) SSL: no alternative certificate subject name matches target hostname 'faux.test'
nom introuvable    : code 6 | curl: (6) Could not resolve host: absent.test
port fermé         : code 7 | curl: (7) Failed to connect to web.test port 9 after 0 ms: Could not connect to server
délai dépassé      : code 28 | curl: (28) Operation timed out after 1002 milliseconds with 0 bytes received
404 sans -f        : code 0 | 
404 avec -f        : code 22 | curl: (22) The requested URL returned error: 404
boucle             : code 47 | curl: (47) Maximum (5) redirects followed
HTTP sur port TLS  : code 56 | curl: (56) Recv failure: Connection reset by peer
== 2. temps par étape
nom 0.000511  tcp 0.000721  tls 0.009623  1er octet 0.057477  total 0.057556  (200, 127.0.0.1)
nom 0.000916  tcp 0.001126  tls 0.009539  1er octet 0.514239  total 0.514298  (200, 127.0.0.1)
== 3. redirection vers un autre hôte, avec -u et un en-tête maison
port 9443 | Host: autre.test:9443
port 9443 | X-Jeton: abc123
-- avec --location-trusted
port 9443 | Host: autre.test:9443
port 9443 | Authorization: Basic YWxpY2U6c2VjcmV0
== 4. redirection de HTTPS vers HTTP
port 8080 | Host: autre.test:8080
-- avec --proto-redir =https
code 1 | curl: (1) Protocol "http" disabled (in redirect)
== 5. envoyer du JSON
application/json -> {"etat":"ok"}
== 6. service instable
code 22 | curl: (22) The requested URL returned error: 503
curl: (22) The requested URL returned error: 503
service revenu
== 7. clé épinglée
bonjour
autre clé, même avec -k : code 90 | curl: (90) SSL: public key does not match pinned public key
== 8. secret hors de la ligne de commande
port 8443 | Host: web.test:8443
port 8443 | Authorization: Basic YWxpY2U6c2VjcmV0
port 8443 | Host: web.test:8443
port 8443 | X-Jeton: abc123
== 9. version TLS
* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384 / X25519MLKEM768 / RSASSA-PSS
*  subject: CN=web.test
*  expire date: Jan  6 15:19:21 2027 GMT
*  issuer: CN=AC du lab
```
**Questions**
1. Quel service lent met 0,5 s, et à quelle étape ?
2. « 404 sans -f » rend le code 0. Quel danger pour un script de sauvegarde ?
3. Section 3 : le mot de passe est-il parti vers `autre.test` ? Et le jeton ?
4. Section 7 : `-k` était présent. Pourquoi la connexion est-elle quand même refusée ?

*Réponses :* 1. `/lent` : TLS finit à 5 ms, le premier octet arrive à 505 ms ; c'est l'application. 2. Il enregistre la page d'erreur et croit avoir réussi. 3. Le mot de passe, non ; `X-Jeton`, **oui**. 4. La clé épinglée est vérifiée indépendamment de `-k`.

## Fiches liées
- [[HTTP_securite]]
- [[TLS_configuration_et_versions]]
- [[Certificats_cote_serveur]]
- [[Authentification_des_API]]
- [[Guide_netcat]]

## Sources
- [S1] *curl.1 - page de manuel*, curl project, version page consultée, 2026-12-27 — https://curl.se/docs/manpage.html
- [S2] *curl - Releases and Downloads*, curl project, version 8.24.0, 2026-12-27 — https://curl.se/download.html
- [S3] *curl - Security Problems*, curl project, version page consultée, 2026-12-27 — https://curl.se/docs/security.html
