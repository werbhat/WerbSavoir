---
id: SAV-09-021
titre: Authentification mutuelle TLS (mTLS)
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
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

Usages : API machine-à-machine, service mesh (Istio/Linkerd), VPN, Wi-Fi 802.1X EAP-TLS, zero-trust.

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
