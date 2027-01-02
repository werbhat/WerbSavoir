---
id: SAV-09-020
titre: Automatiser les certificats avec ACME
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 8555 - Automatic Certificate Management Environment (ACME)"
    organisme: IETF
    version: "Standards Track"
    date: 2019-03
    url: https://www.rfc-editor.org/rfc/rfc8555.txt
  - titre: "Challenge Types"
    organisme: Let's Encrypt
    version: "page consultée"
    date: 2026-12-26
    url: https://letsencrypt.org/docs/challenge-types/
  - titre: "ACME Basics (step-ca)"
    organisme: Smallstep
    version: "page consultée"
    date: 2026-12-26
    url: https://smallstep.com/docs/step-ca/acme-basics/
  - titre: "Baseline Requirements for TLS Server Certificates"
    organisme: CA/Browser Forum
    version: "page consultée"
    date: 2026-12-26
    url: https://cabforum.org/working-groups/server/baseline-requirements/requirements/
  - titre: "Ballot SC-081v3 - Introduce Schedule of Reducing Validity and Data Reuse Periods"
    organisme: CA/Browser Forum
    version: "SC-081v3"
    date: 2025-04-11
    url: https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/
  - titre: "RFC 8894 - Simple Certificate Enrolment Protocol"
    organisme: IETF
    version: "Informational"
    date: 2020-09
    url: https://www.rfc-editor.org/rfc/rfc8894.txt
  - titre: "RFC 7030 - Enrollment over Secure Transport (EST)"
    organisme: IETF
    version: "Standards Track"
    date: 2013-10
    url: https://www.rfc-editor.org/rfc/rfc7030.txt
  - titre: "RFC 9810 - Certificate Management Protocol (CMP)"
    organisme: IETF
    version: "Standards Track"
    date: 2025-07
    url: https://www.rfc-editor.org/rfc/rfc9810.txt
  - titre: "RFC 9773 - ACME Renewal Information (ARI) Extension"
    organisme: IETF
    version: "Standards Track"
    date: 2025-06
    url: https://www.rfc-editor.org/rfc/rfc9773.txt
  - titre: "Profiles"
    organisme: Let's Encrypt
    version: "page consultée"
    date: 2026-12-26
    url: https://letsencrypt.org/docs/profiles/
  - titre: "Ending TLS Client Authentication Certificate Support in 2026"
    organisme: Let's Encrypt
    version: "mise à jour du 2026-03-16"
    date: 2025-05-14
    url: https://letsencrypt.org/2025/05/14/ending-tls-client-authentication
  - titre: "step ca renew"
    organisme: Smallstep
    version: "page consultée"
    date: 2026-12-26
    url: https://smallstep.com/docs/step-cli/reference/ca/renew/
  - titre: "Certbot - User Guide"
    organisme: EFF
    version: "page consultée"
    date: 2026-12-26
    url: https://eff-certbot.readthedocs.io/en/stable/using.html
  - titre: "getcert-request(1)"
    organisme: certmonger
    version: "page consultée"
    date: 2026-12-26
    url: https://manpages.debian.org/bookworm/certmonger/getcert-request.1.en.html
  - titre: "RFC 7638 - JSON Web Key (JWK) Thumbprint"
    organisme: IETF
    version: "Standards Track"
    date: 2015-09
    url: https://www.rfc-editor.org/rfc/rfc7638.txt
  - titre: "Rate Limits"
    organisme: Let's Encrypt
    version: "page consultée"
    date: 2026-12-30
    url: https://letsencrypt.org/docs/rate-limits/
  - titre: "Staging Environment"
    organisme: Let's Encrypt
    version: "page consultée"
    date: 2026-12-30
    url: https://letsencrypt.org/docs/staging-environment/
  - titre: "RFC 8659 - DNS Certification Authority Authorization (CAA) Resource Record"
    organisme: IETF
    version: "Standards Track"
    date: 2019-11
    url: https://www.rfc-editor.org/rfc/rfc8659.txt
  - titre: "Basic Certificate Authority Operations (step-ca)"
    organisme: Smallstep
    version: "page consultée"
    date: 2026-12-30
    url: https://smallstep.com/docs/step-ca/basic-certificate-authority-operations/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Automatiser les certificats avec ACME

## L'essentiel en 3 lignes
- **ACME** est le protocole qui permet à une machine d'obtenir et de renouveler seule ses certificats.
- La machine prouve qu'elle contrôle le nom demandé en répondant à un **défi**.
- Avec des certificats publics limités à 47 jours en 2029, le renouvellement à la main ne tiendra plus.

## Fonctionnement
1. Le client crée un compte et demande un certificat pour un nom.
2. L'autorité propose un défi ; le client y répond ; l'autorité vérifie.
3. Le client envoie sa demande (CSR) et reçoit le certificat [S1].

**Légende** : ✅ oui · ❌ non

| Défi [S2] | Preuve | Joker ? |
|---|---|---|
| **HTTP-01** | Un fichier servi sur le port 80 | ❌ Non |
| **DNS-01** | Un enregistrement TXT | ✅ **Oui** |
| **TLS-ALPN-01** | Une réponse sur le port 443 | ❌ Non |

ACME n'est pas réservé à Internet : une autorité **interne** comme `step-ca` le propose aussi [S3].

**Échéances publiques** : 200 jours depuis le 15/03/2026, 100 au 15/03/2027, 47 au 15/03/2029 [S4], selon le calendrier voté en 2025 [S5].

### Les définitions à connaître

**Le problème résolu** : avant de signer un certificat pour `www.exemple.test`, l'AC doit s'assurer que le demandeur contrôle ce nom. ACME transforme cette vérification humaine en un échange de messages.

- **Compte ACME** : une paire de clés créée par le client. L'AC ne connaît que la publique ; toutes les demandes sont signées avec la privée. Il n'y a **pas de mot de passe**.
- **Commande** (*order*) : « je veux un certificat pour ces noms ».
- **Autorisation** : pour **chaque** nom, l'état de la preuve.
- **Défi** (*challenge*) : une manière de prouver. L'AC en propose plusieurs, le client en choisit un.
- **Jeton** (*token*) : valeur aléatoire de l'AC, propre à ce défi.
- **Autorisation de clé** (*key authorization*) : le jeton, un point, puis l'**empreinte de la clé du compte** [S1]. C'est la réponse au défi.

**Deux clés différentes, que l'on confond souvent** :

| Clé | Sert à | Où ? |
|---|---|---|
| Du **compte** | Parler à l'AC, commander, révoquer | Dossier du client ACME |
| Du **certificat** | TLS, sur le serveur | `privkey.pem` |

Voler la première permet de demander des certificats pour les noms déjà validés ; voler la seconde permet d'imiter le site.

### Protocoles d'inscription (enrollment)

| Protocole | RFC | Contexte | Particularités |
|-----------|-----|----------|----------------|
| **ACME** | 8555 | TLS web/automatisation | Challenges **HTTP-01**, **DNS-01** (wildcard), **TLS-ALPN-01** ; renouvellement automatique ; extension **ARI** (RFC 9773) : l'autorité indique quand renouveler [S9] |
| **SCEP** | 8894 [S6] | Équipements réseau, gestion de parc | Ancien, RFC *informative* ; mot de passe de défi |
| **EST** | 7030 [S7] | Objets connectés, équipements | Messages CMC transportés par HTTPS ; renouvellement prévu |
| **CMP** | 9810 [S8] (remplace 4210) | Télécoms, industrie, grandes PKI | Riche, complexe |
| **Web enrollment / CES-CEP (MS)** | — | AD CS | Pages web ou services d'inscription |
| **Autoenrollment (MS-WCCE / DCOM/RPC)** | — | AD CS + GPO | Zéro action utilisateur |
| **API propriétaire** | — | Vault, CA SaaS | Jetons / OIDC |

#### ACME en 30 secondes

```mermaid
sequenceDiagram
    participant C as Client ACME (certbot...)
    participant A as Serveur ACME (Let's Encrypt)
    C->>A: 1. Compte + commande pour exemple.test
    A->>C: 2. Challenge (poser un fichier ou un TXT DNS)
    C->>C: 3. Publie la preuve
    A->>A: 4. Vérifie depuis plusieurs points du réseau
    C->>A: 5. Envoie la CSR
    A->>C: 6. Délivre le certificat + chaîne
    Note over C,A: Renouvellement automatique avant expiration
```

**Pourquoi la réponse contient-elle l'empreinte du compte ?** Si elle ne contenait que le jeton, n'importe qui pourrait recopier un jeton et le publier. En y liant la clé du compte, l'AC sait que celui qui a posé le fichier **et** celui qui commande sont la même personne.

**Le calcul, pas à pas** [S1] :

```text
empreinte  = base64url( SHA-256( clé publique du compte, en JSON normalisé ) )     [S15]
réponse    = jeton + "." + empreinte
HTTP-01    : http://<nom>/.well-known/acme-challenge/<jeton>   contient la réponse
DNS-01     : _acme-challenge.<nom>  TXT  = base64url( SHA-256( réponse ) )
```

**Pourquoi HTTP-01 ne permet pas de joker** [S2] : contrôler **un** serveur web ne prouve pas que l'on contrôle tous les noms du domaine. Modifier la zone DNS, si.

**Pourquoi l'AC vérifie depuis plusieurs endroits** : un attaquant capable de détourner le trafic à un seul endroit d'Internet pourrait répondre à la place du vrai serveur. Il lui faudrait alors tromper plusieurs réseaux à la fois. Let's Encrypt lit ainsi la réponse depuis plusieurs points de vue [S2].

**La faiblesse de tous les défis** : ils prouvent le contrôle **à cet instant**. Qui prend la main quelques minutes sur votre DNS obtient un certificat valable des semaines. D'où trois protections : l'enregistrement **CAA**, qui limite les autorités permises [S18], la surveillance des journaux de transparence, et un accès au DNS protégé par une double authentification.

| Challenge | Prouve | Prérequis | Wildcard ? |
|-----------|--------|-----------|-----------|
| HTTP-01 | Contrôle du serveur web | Port 80 accessible depuis Internet | ❌ |
| DNS-01 | Contrôle du DNS | API DNS ou délégation `_acme-challenge` | ✅ |
| TLS-ALPN-01 | Contrôle du port 443 | Serveur compatible | ❌ |

**Profils de Let's Encrypt** [S10]

| Profil | Durée | À savoir |
|---|---|---|
| `classic` | 90 jours | Choisi par défaut |
| `tlsserver` | 45 jours | Prépare la limite de 47 jours |
| `shortlived` | 160 heures | Accepte aussi les **adresses IP** |

Le profil `tlsclient` a disparu le 8 juillet 2026 : plus aucun certificat de Let's Encrypt ne sert à authentifier un **client** [S11]. Voir [[Authentification_mutuelle_TLS]].

### Let's Encrypt / ACME en production

#### Certbot (Linux)
```bash
# Installation Debian/Ubuntu (l'EFF conseille le snap ; le paquet de la distribution existe aussi)
sudo apt install certbot python3-certbot-nginx   # ou python3-certbot-apache

# Mode 1 : plugin serveur web (modifie la conf)
sudo certbot --nginx -d exemple.test -d www.exemple.test

# Mode 2 : webroot (ne touche pas la conf)
sudo certbot certonly --webroot -w /var/www/html -d exemple.test -d www.exemple.test

# Mode 3 : standalone (libère le port 80 temporairement)
sudo certbot certonly --standalone -d exemple.test

# Mode 4 : DNS-01 pour wildcard (exemple Cloudflare)
sudo apt install python3-certbot-dns-cloudflare
sudo certbot certonly --dns-cloudflare \
     --dns-cloudflare-credentials /root/.secrets/cf.ini \
     -d exemple.test -d '*.exemple.test'

# Résultat
ls /etc/letsencrypt/live/exemple.test/
# cert.pem  chain.pem  fullchain.pem  = publics ;  privkey.pem = clé PRIVÉE, ne quitte pas ce serveur

# Renouvellement (un minuteur systemd est en général installé avec le paquet)
sudo certbot renew --dry-run
systemctl list-timers | grep certbot

# Rechargement du service après renouvellement
sudo certbot renew --deploy-hook "systemctl reload nginx"
```

#### Bonnes pratiques ACME
- **Ne transmettez jamais `privkey.pem`** à un hébergeur ou à un prestataire : `fullchain.pem` suffit pour vérifier le site. Un autre serveur demande **son propre** certificat ([[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? »).
- **Un compte ACME par environnement**, un certificat par service.
- Renouveler vers les **⅔ de la durée de vie** : c'est le réglage par défaut de `step ca renew --daemon` [S12]. Lancez la vérification chaque jour ; elle ne renouvelle que si nécessaire.
- **Hooks** de déploiement (`--deploy-hook` ou dossier `renewal-hooks/deploy` [S13]) pour recharger le service, copier sur d'autres nœuds.
- Surveiller : alerte à J-14 / J-7 / J-3, indépendamment du renouvellement.
- Tester sur l'environnement **staging** (`--staging`) avant la prod pour éviter les limites de taux.

**La délégation de `_acme-challenge`, expliquée.** Une clé d'API DNS posée sur chaque serveur web est un grand risque : elle modifie souvent toute la zone. La solution : un alias unique, créé à la main une seule fois.

```dns
_acme-challenge.www.exemple.test.  IN CNAME  www.acme.exemple.test.
```

L'AC suit l'alias [S2]. Les serveurs n'ont plus qu'un droit : écrire dans la petite zone `acme.exemple.test`, qui ne sert à rien d'autre. Un vol ne permet plus de détourner la messagerie ni le site.

**Pourquoi deux environnements** : l'autorité de production **limite** le nombre de demandes. Chez Let's Encrypt : 5 échecs de validation par heure pour un même nom et un même compte, et 5 certificats par semaine pour exactement la même liste de noms [S16]. Une boucle d'essais mal écrite bloque donc le nom pendant une heure, ou la même liste **pendant plusieurs jours**. L'environnement d'essai (*staging*) délivre des certificats non reconnus, avec des limites bien plus larges : 200 échecs par heure et 30 000 certificats par semaine [S17].

#### Alternatives
```bash
# acme.sh (shell pur, nombreux plugins DNS)
acme.sh --issue -d exemple.test -d '*.exemple.test' --dns dns_cf
acme.sh --install-cert -d exemple.test --key-file /etc/ssl/exemple.key \
        --fullchain-file /etc/ssl/exemple.crt --reloadcmd "systemctl reload nginx"
```
Caddy, Traefik et Nginx Proxy Manager gèrent ACME **nativement** (zéro commande).

### PKI privée moderne avec `step-ca` (Smallstep)

```bash
# Installation : voir smallstep.com/docs (paquets .deb/.rpm, brew, binaire)
step ca init --name "Exemple PKI" --dns ca.exemple.lan --address ":443" \
             --provisioner admin@exemple.lan
# Crée root_ca.crt, intermediate_ca.crt, leurs clés et config/ca.json

step-ca $(step path)/config/ca.json                  # lance la CA

# Activer ACME en interne (les clients utilisent certbot/Caddy comme avec Let's Encrypt)
step ca provisioner add acme --type ACME

# Faire confiance à la racine côté client
step ca bootstrap --ca-url https://ca.exemple.lan --fingerprint <empreinte_affichée_à_l_init>
step certificate install $(step path)/certs/root_ca.crt

# Demander un certificat
step ca certificate web01.exemple.lan web01.crt web01.key
step ca renew web01.crt web01.key --daemon           # renouvellement automatique
```
Intérêts : certificats courts (24 h par défaut), ACME/OIDC/SSH CA intégrés, API.

**Comprendre `step-ca`** :
- **Provisioner** : une **façon de s'authentifier** auprès de l'AC : mot de passe, ACME, jeton OIDC, certificat existant. Chacun a ses propres règles de durée.
- **`--fingerprint`** : l'empreinte de la racine, transmise **par un autre canal**. Sans elle, le poste accepterait la première racine venue, et un homme du milieu fournirait la sienne.
- **Durée de 24 heures**, valeur par défaut que l'on peut changer [S19] : si l'AC est arrêtée une journée, tous les certificats tombent. Une AC à courte durée doit être surveillée et redondante **comme un service de production**.

### Linux — ACME (certbot, acme.sh, step)

```bash
systemctl list-timers | grep -E 'certbot|snap.certbot'   # timer de renouvellement présent ?
sudo certbot renew --dry-run                             # test
sudo certbot certificates                                # dates d'expiration

# Hook de déploiement permanent (rechargement sans coupure)
sudo tee /etc/letsencrypt/renewal-hooks/deploy/reload.sh >/dev/null <<'EOF'
#!/bin/sh
systemctl reload nginx
EOF
sudo chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload.sh

# step-ca (PKI interne) : renouvellement en démon, aux 2/3 de la durée de vie
step ca renew --daemon --exec "systemctl reload nginx" web01.crt web01.key
```

### Choisir son outil

| Besoin | Outil |
|---|---|
| Apprendre, labo, petite PKI hors ligne | **OpenSSL** (`openssl ca`, [[Monter_une_PKI_avec_OpenSSL]]) |
| Domaine Linux d'entreprise (équivalent AD) | **FreeIPA / Red Hat IdM** (Dogtag + certmonger) |
| PKI interne moderne, ACME, mTLS, Kubernetes | **step-ca**, **HashiCorp Vault PKI**, **cert-manager** |
| PKI complète haut de gamme (CRL, OCSP, HSM, SCEP, EST, CMP) | **EJBCA** |
| Certificats publics | **certbot**, **acme.sh**, **Caddy** (intégré) |

**Le crochet de déploiement (*hook*)** : commande lancée **seulement** après un renouvellement réussi. C'est elle qui transforme un fichier neuf en service à jour. Un bon crochet contrôle avant d'agir : `nginx -t && systemctl reload nginx`. Sinon, une configuration fausse arrête le site à trois heures du matin.

### FreeIPA / certmonger — l'autoenrollment de Linux

**certmonger** surveille les certificats et les **renouvelle automatiquement** avant expiration [S14].

```bash
# Client inscrit dans le domaine IPA
sudo ipa-client-install --domain=exemple.lan --mkhomedir

# Principal de service (une fois, côté admin)
ipa service-add HTTP/web01.exemple.lan

# Demander un certificat suivi par certmonger (renouvellement automatique)
sudo ipa-getcert request \
  -f /etc/pki/tls/certs/web01.crt -k /etc/pki/tls/private/web01.key \
  -K HTTP/web01.exemple.lan -D web01.exemple.lan \
  -C "systemctl reload httpd"          # commande lancée après chaque renouvellement

sudo getcert list                      # état : MONITORING, date d'expiration
sudo getcert resubmit -i <ID>          # forcer un renouvellement

# Révoquer côté IPA
ipa cert-revoke <serial> --revocation-reason=1
```

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

**Non exécuté** : `certbot` et `acme.sh` face à une autorité publique, et les commandes FreeIPA. `step-ca` a été essayé (voir l'exercice).

## Risques et attaques
- **Accès DNS trop large** : le défi DNS-01 demande une clé d'API. Si elle modifie toute la zone, son vol est grave. Limitez-la à `_acme-challenge` (avis).
- **Renouvelé mais pas rechargé** : le fichier est neuf, le service sert encore l'ancien.
- **Échec silencieux** : le renouvellement automatique tombe en panne sans bruit ; il faut superviser la date **vue par le client**.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Automatiser le renouvellement et le rechargement du service | Renforcé | Avis | — |
| Superviser la date de fin réellement servie | Essentiel | Avis | — |
| Restreindre la clé d'API DNS au strict nécessaire | Renforcé | Avis | — |
| Respecter les durées maximales des certificats publics | Essentiel | Norme | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, dans un conteneur jetable **sans réseau** : l'autorité et le client tournent sur la même machine.

```bash
docker run --rm -it --user root --network none --hostname ca.labo.test \
  --add-host ca.labo.test:127.0.0.1 --add-host web.labo.test:127.0.0.1 \
  --entrypoint sh smallstep/step-ca
```

Puis, dans le conteneur :

```sh
cd /tmp; export STEPPATH=/tmp/step; echo labo > mdp
step ca init --name Labo --dns ca.labo.test --address :9000 --provisioner admin \
  --password-file mdp --deployment-type standalone
step ca provisioner add acme --type ACME
step-ca --password-file mdp step/config/ca.json > ca.log 2>&1 &
sleep 3
O="--ca-url https://ca.labo.test:9000 --root step/certs/root_ca.crt"
step ca certificate web.labo.test web.crt web.key --provisioner acme --standalone $O
step certificate inspect --short web.crt
step certificate verify web.crt --roots step/certs/root_ca.crt --host web.labo.test && echo "chaîne valide"
step ca renew web.crt web.key --force $O
step ca certificate autre.labo.test a.crt a.key --provisioner acme --standalone $O    # nom non contrôlé
```

1. Quelle est la durée de vie du certificat obtenu ?
2. Pourquoi la dernière demande échoue-t-elle ?

Exercice exécuté dans un conteneur `smallstep/step-ca` le 2026-12-26.

### Exercice 2 : calculer la réponse à un défi

Sans réseau ni autorité : seulement le calcul, comparé à l'exemple officiel de la RFC 7638.

```bash
python3 - <<'P'
import hashlib, json, base64, secrets
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
def empreinte(cle):                                   # champs obligatoires, ordre alphabétique, aucun espace
    return b64(hashlib.sha256(json.dumps({k: cle[k] for k in ("e", "kty", "n")}, separators=(",", ":")).encode()).digest())
compte = {"kty": "RSA", "e": "AQAB", "alg": "RS256", "kid": "2011-04-29", "n":
 "0vx7agoebGcQSuuPiLJXZptN9nndrQmbXEps2aiAFbWhM78LhWx4cbbfAAtVT86zwu1RK7aPFFxuhDR1L6tSoc_BJECPebWKRXjBZCiFV4n3oknjhMstn64tZ_2W-5JsGY4Hc5n9yBXArwl93lqt7_RN5w6Cf0h4QyQ5v-65YGjQR0_FDW2QvzqY368QQMicAtaSqzs8KJZgnYb9c7d0zgdAZHzu6qMQvRL5hajrn1n91CbOpbISD08qNLyrdkt-bFTWhAI4vMQFh6WeZu0fM4lFd2NcRwr3XPksINHaQ-G_xBniIqbw0Ls1jF44-csFCur-kEgU8awapJzKnqDKgw"}
e = empreinte(compte)
print("empreinte du compte :", e, "| conforme RFC 7638 :", e == "NzbLsXh8uDCcd-6MNwXF4W_7noWXFZAfHkxZsRGC9Xs")
jeton = b64(secrets.token_bytes(32)); reponse = jeton + "." + e
print("HTTP-01 : /.well-known/acme-challenge/" + jeton[:12] + "…  contient", len(reponse), "caractères")
print("DNS-01  : _acme-challenge TXT", b64(hashlib.sha256(reponse.encode()).digest()))
# Un intrus recopie le jeton, mais avec son propre compte
intrus = dict(compte, n=b64(secrets.token_bytes(256)))
print("réponse de l'intrus acceptée :", jeton + "." + empreinte(intrus) == reponse)
P
```

3. Quelle partie de la réponse change à chaque défi ? Laquelle reste la même ?
4. Peut-on publier la réponse HTTP-01 **sans** connaître la clé privée du compte ? Est-ce un problème ?
5. Pourquoi l'enregistrement TXT contient-il une empreinte, et non la réponse elle-même ?

Script exécuté le 2026-12-30 avec Python 3.

## Fiches liées
- [[Cycle_de_vie_des_certificats]]
- [[Certificats_cote_serveur]]
- [[DNS_et_sa_securite]]
- [[Revocation_CRL_et_OCSP]]

## Sources
- [S1] *RFC 8555 - Automatic Certificate Management Environment (ACME)*, IETF, version Standards Track, 2019-03 — https://www.rfc-editor.org/rfc/rfc8555.txt
- [S2] *Challenge Types*, Let's Encrypt, version page consultée, 2026-12-26 — https://letsencrypt.org/docs/challenge-types/
- [S3] *ACME Basics (step-ca)*, Smallstep, version page consultée, 2026-12-26 — https://smallstep.com/docs/step-ca/acme-basics/
- [S4] *Baseline Requirements for TLS Server Certificates*, CA/Browser Forum, version page consultée, 2026-12-26 — https://cabforum.org/working-groups/server/baseline-requirements/requirements/
- [S5] *Ballot SC-081v3 - Introduce Schedule of Reducing Validity and Data Reuse Periods*, CA/Browser Forum, version SC-081v3, 2025-04-11 — https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/
- [S6] *RFC 8894 - Simple Certificate Enrolment Protocol*, IETF, version Informational, 2020-09 — https://www.rfc-editor.org/rfc/rfc8894.txt
- [S7] *RFC 7030 - Enrollment over Secure Transport (EST)*, IETF, version Standards Track, 2013-10 — https://www.rfc-editor.org/rfc/rfc7030.txt
- [S8] *RFC 9810 - Certificate Management Protocol (CMP)*, IETF, version Standards Track, 2025-07 — https://www.rfc-editor.org/rfc/rfc9810.txt
- [S9] *RFC 9773 - ACME Renewal Information (ARI) Extension*, IETF, version Standards Track, 2025-06 — https://www.rfc-editor.org/rfc/rfc9773.txt
- [S10] *Profiles*, Let's Encrypt, version page consultée, 2026-12-26 — https://letsencrypt.org/docs/profiles/
- [S11] *Ending TLS Client Authentication Certificate Support in 2026*, Let's Encrypt, version mise à jour du 2026-03-16, 2025-05-14 — https://letsencrypt.org/2025/05/14/ending-tls-client-authentication
- [S12] *step ca renew*, Smallstep, version page consultée, 2026-12-26 — https://smallstep.com/docs/step-cli/reference/ca/renew/
- [S13] *Certbot - User Guide*, EFF, version page consultée, 2026-12-26 — https://eff-certbot.readthedocs.io/en/stable/using.html
- [S14] *getcert-request(1)*, certmonger, version page consultée, 2026-12-26 — https://manpages.debian.org/bookworm/certmonger/getcert-request.1.en.html
- [S15] *RFC 7638 - JSON Web Key (JWK) Thumbprint*, IETF, version Standards Track, 2015-09 — https://www.rfc-editor.org/rfc/rfc7638.txt
- [S16] *Rate Limits*, Let's Encrypt, version page consultée, 2026-12-30 — https://letsencrypt.org/docs/rate-limits/
- [S17] *Staging Environment*, Let's Encrypt, version page consultée, 2026-12-30 — https://letsencrypt.org/docs/staging-environment/
- [S18] *RFC 8659 - DNS Certification Authority Authorization (CAA) Resource Record*, IETF, version Standards Track, 2019-11 — https://www.rfc-editor.org/rfc/rfc8659.txt
- [S19] *Basic Certificate Authority Operations (step-ca)*, Smallstep, version page consultée, 2026-12-30 — https://smallstep.com/docs/step-ca/basic-certificate-authority-operations/
