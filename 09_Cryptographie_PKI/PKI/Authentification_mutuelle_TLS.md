---
id: SAV-09-021
titre: Authentification mutuelle TLS (mTLS)
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3"
    organisme: IETF
    version: "Standards Track"
    date: 2018-08
    url: https://www.rfc-editor.org/rfc/rfc8446.txt
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "Ending TLS Client Authentication Certificate Support in 2026"
    organisme: Let's Encrypt
    version: "mise à jour du 2026-03-16"
    date: 2025-05-14
    url: https://letsencrypt.org/2025/05/14/ending-tls-client-authentication
  - titre: "Module ngx_http_ssl_module"
    organisme: nginx
    version: "page consultée"
    date: 2026-12-30
    url: https://nginx.org/en/docs/http/ngx_http_ssl_module.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Authentification mutuelle TLS (mTLS)

## L'essentiel en 3 lignes
- En TLS classique, seul le serveur prouve son identité ; en **mTLS**, le **client** présente aussi un certificat.
- C'est adapté aux échanges entre machines, aux VPN et au Wi-Fi d'entreprise.
- Un certificat accepté dit **qui** se connecte ; il reste à décider **ce qu'il a le droit de faire**.

## Fonctionnement
- Le serveur demande un certificat au client ; celui-ci prouve qu'il détient la clé privée en **signant** l'échange [S1].
- Le certificat client porte l'usage étendu *clientAuth*, le certificat serveur *serverAuth* [S2].
- Le serveur n'approuve que l'autorité **interne** prévue pour les clients, pas toutes les racines du système.

### Les définitions à connaître

- **Authentifier** : établir **qui** est là. C'est le travail du certificat.
- **Autoriser** : décider **ce qu'il peut faire**. C'est le travail de l'application.
- **Preuve de possession** : le client signe une valeur propre à cette connexion. Le certificat est public et peut se copier ; seule la clé privée permet de signer.
- **Correspondance d'identité** (*mapping*) : règle qui relie un certificat à un compte. Par exemple : le SAN `client-paie.exemple.lan` devient le compte `paie`.

**mTLS face aux autres secrets de machine** :

| Moyen | Ce qui circule | Si le trafic ou le serveur est compromis |
|---|---|---|
| Mot de passe, clé d'API | Le secret lui-même | Le secret est volé et réutilisable partout |
| Jeton signé (JWT) | Un jeton valable un moment | Réutilisable jusqu'à son expiration |
| **mTLS** | Un certificat public et une signature neuve | **Rien de réutilisable** |

C'est le grand intérêt du mTLS : le serveur vérifie le client **sans détenir aucun secret** le concernant.

| Situation | Choix conseillé (avis) |
|---|---|
| API entre partenaires, microservices | mTLS avec une autorité interne |
| Wi-Fi et réseau filaire d'entreprise | EAP-TLS ([[Wi_Fi_WPA2_WPA3_802_1X]]) |
| Utilisateurs sur un site web | Clés d'accès ou MFA plutôt que mTLS ([[Authentification_multifacteur]]) |

### Certificats clients et mTLS

```mermaid
sequenceDiagram
    participant C as Client (cert + clé)
    participant S as Serveur
    C->>S: ClientHello
    S->>C: ServerHello, CertificateRequest, Certificat serveur, CertificateVerify, Finished
    C->>C: Valide le cert serveur
    C->>S: Certificat client, CertificateVerify (signature avec la clé privée client), Finished
    S->>S: Valide chaîne client + EKU clientAuth + (mapping identité)
    Note over C,S: Canal chiffré, mutuellement authentifié (ordre de TLS 1.3)
```

**Ce que le serveur vérifie, dans l'ordre** :
1. la chaîne du client remonte à l'**AC des clients**, et non à toutes les racines du système ;
2. les dates, et la révocation s'il est configuré pour cela ;
3. l'usage `clientAuth` ;
4. la signature `CertificateVerify`, donc la possession de la clé [S1] ;
5. **puis l'application** : ce nom est-il connu, et a-t-il droit à cette action ?

> **L'erreur la plus grave : s'arrêter à l'étape 4.** « Le certificat est valable » veut seulement dire « il vient de notre AC ». Si cette AC a émis 500 certificats, 500 porteurs sont acceptés. L'exercice 2 le montre.

**Les réglages du serveur** [S4] :

| Mode | nginx | Effet |
|---|---|---|
| Aucun | `ssl_verify_client off` | TLS classique |
| Facultatif | `optional` | Accepte sans certificat ; l'application **doit** alors contrôler elle-même |
| Obligatoire | `on` | Sans certificat valable, la requête est refusée |
| Délégué | `optional_no_ca` | Demande un certificat, mais **n'exige pas** qu'il vienne d'une AC approuvée : réservé au cas où un autre service fait la vérification [S4] |

Usages : API machine-à-machine, service mesh (Istio/Linkerd), VPN, Wi-Fi 802.1X EAP-TLS, zero-trust.

> 🔒 **Entre partenaires, chacun garde sa clé privée.** Le client crée sa clé, envoie une CSR et reçoit son `.cer` ; il donne au serveur le `.cer` de son autorité. Livrer au partenaire un PFX « prêt à l'emploi » revient à connaître son secret : on ne peut plus prouver que c'est lui qui se connecte. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

**Quand un mandataire (*reverse proxy*) termine TLS** :

```mermaid
flowchart LR
    C["Client"] -->|mTLS| P["Mandataire"]
    P -->|"en-tête<br/>X-Client-Name"| A["Application"]
    X["Attaquant<br/>interne"] -->|"même en-tête,<br/>écrit à la main"| A
```

L'application ne voit plus le certificat, seulement un en-tête : du **texte**, que tout le monde peut écrire. Trois mesures, toutes nécessaires :
1. le mandataire **efface** cet en-tête s'il arrive du client, puis écrit le sien ;
2. l'application n'accepte de connexions **que** du mandataire (pare-feu, ou mTLS entre les deux) ;
3. l'application refuse une requête sans cet en-tête, au lieu de la traiter comme anonyme.

**Révoquer un client** : trois voies, du plus rapide au plus lent. Retirer son nom de la liste autorisée dans l'**application** (immédiat) ; publier une CRL et **recharger** le serveur ; attendre l'expiration d'un certificat court. La première devrait toujours exister.

⚠️ Les autorités publiques **abandonnent l'usage *clientAuth***. Le programme de racines de Chrome impose de séparer les hiérarchies serveur et client, et Let's Encrypt n'émet plus de certificat portant cet usage depuis le 8 juillet 2026 [S3]. Pour le mTLS, utilisez une **PKI privée**.

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Autorité trop large** : approuver une autorité publique pour les clients revient à accepter des inconnus.
- **Révocation non vérifiée** : le certificat d'un appareil volé reste accepté.
- **Confiance dans un en-tête HTTP** : si un mandataire termine TLS et transmet l'identité par en-tête, un accès direct à l'application permet de la falsifier.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Une autorité interne dédiée aux certificats clients | Renforcé | Avis | — |
| Contrôler la révocation côté serveur, ou des certificats très courts | Renforcé | Avis | — |
| Séparer authentification et autorisation | Essentiel | Avis | — |
| Clé privée non exportable sur l'appareil (TPM, carte) | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `curl`.

Reprenez **dans le même dossier et le même terminal** la PKI de [[Monter_une_PKI_avec_OpenSSL]].

```bash
openssl req -new $EC -keyout cli.key -out cli.csr -subj "/CN=client1" 2>/dev/null
openssl ca -batch -notext -config ca.cnf -extensions ext_client -in cli.csr -out cli.crt 2>/dev/null
openssl s_server -accept 8443 -cert web.crt -key web.key -cert_chain emission/ca.crt -CAfile chaine.crt \
  -Verify 2 -verify_return_error -www >/dev/null 2>&1 &
sleep 1
U="--cacert racine/ca.crt --resolve web.labo.test:8443:127.0.0.1 https://web.labo.test:8443/"
curl -s -o /dev/null -w "avec certificat client : %{http_code}\n" --cert cli.crt --key cli.key $U
curl -s -o /dev/null -w "sans certificat client : %{http_code}\n" $U
curl -s -o /dev/null -w "avec un certificat serveur : %{http_code}\n" --cert web.crt --key web.key $U
kill %1
```

1. Le code `000` signifie que la connexion a été coupée : à quelle étape ?
2. Pourquoi le certificat **serveur** est-il refusé alors qu'il vient de la bonne autorité ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : authentifié ne veut pas dire autorisé

Autonome : une AC, deux clients valables, un intrus, et un serveur qui décide en Python.

```bash
cd "$(mktemp -d)"; EC="-newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes"
for a in ac pirate; do openssl req -x509 $EC -keyout $a.key -out $a.crt -days 5 -subj "/CN=$a" -addext "keyUsage=critical,keyCertSign" 2>/dev/null; done
em() { openssl req -new $EC -keyout $1.key -out $1.csr -subj "/CN=$1" 2>/dev/null; printf "extendedKeyUsage=$3\nsubjectAltName=DNS:$1\n" > e; openssl x509 -req -in $1.csr -CA $2.crt -CAkey $2.key -days 3 -extfile e -out $1.crt 2>/dev/null; }
em localhost ac serverAuth; em paie ac clientAuth; em imprimante ac clientAuth; em faux-paie pirate clientAuth
python3 - <<'P'
import ssl, socket, threading
DROITS = {"paie": {"lire", "virer"}, "imprimante": {"lire"}}          # l'autorisation, distincte du certificat
s = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); s.load_cert_chain("localhost.crt", "localhost.key")
s.load_verify_locations("ac.crt"); s.verify_mode = ssl.CERT_REQUIRED   # n'approuve QUE l'AC des clients
ecoute = socket.create_server(("127.0.0.1", 0)); port = ecoute.getsockname()[1]
def servir():
    while True:
        try: brut, _ = ecoute.accept()
        except OSError: return
        try:
            with s.wrap_socket(brut, server_side=True) as c:
                nom = dict(x[0] for x in c.getpeercert()["subject"])["commonName"]
                action = c.recv(50).decode()
                c.sendall(f"{'OK' if action in DROITS.get(nom, ()) else '403 interdit'} ({nom})".encode())
        except OSError: brut.close()
threading.Thread(target=servir, daemon=True).start()
def demander(qui, action):
    x = ssl.create_default_context(cafile="ac.crt")
    if qui: x.load_cert_chain(qui + ".crt", qui + ".key")
    try:
        with x.wrap_socket(socket.create_connection(("127.0.0.1", port), 5), server_hostname="localhost") as c:
            c.sendall(action.encode()); r = c.recv(100).decode() or "connexion coupée"
    except OSError: r = "connexion refusée par TLS"
    print(f"{str(qui):<11} {action:<6} -> {r}")
for q, a in (("paie", "virer"), ("imprimante", "lire"), ("imprimante", "virer"), ("faux-paie", "virer"), (None, "lire")): demander(q, a)
P
```

3. À quelle étape l'imprimante est-elle arrêtée ? Et le faux client ?
4. Que se passerait-il sans le dictionnaire `DROITS` ?
5. Quelle ligne changer pour bannir `imprimante` immédiatement, sans attendre une CRL ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et Python 3.

## Fiches liées
- [[TLS_configuration_et_versions]]
- [[Authentification_des_API]]
- [[Monter_une_PKI_avec_OpenSSL]]
- [[VPN_TLS]]
- [[Revocation_CRL_et_OCSP]]

## Sources
- [S1] *RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3*, IETF, version Standards Track, 2018-08 — https://www.rfc-editor.org/rfc/rfc8446.txt
- [S2] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S3] *Ending TLS Client Authentication Certificate Support in 2026*, Let's Encrypt, version mise à jour du 2026-03-16, 2025-05-14 — https://letsencrypt.org/2025/05/14/ending-tls-client-authentication
- [S4] *Module ngx_http_ssl_module*, nginx, version page consultée, 2026-12-30 — https://nginx.org/en/docs/http/ngx_http_ssl_module.html
