---
id: SAV-05-005
titre: TLS - configuration et versions
domaine: 05_Securite_web_API
sous_domaine: TLS
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations de sécurité relatives à TLS (ANSSI-PA-035)"
    organisme: ANSSI
    version: "1.2"
    date: 2020-03-26
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_de_securite_relatives_a_tls-v1.2.pdf
  - titre: "RFC 9325 - Recommendations for Secure Use of TLS and DTLS"
    organisme: IETF
    version: "BCP 195"
    date: 2022-11
    url: https://www.rfc-editor.org/rfc/rfc9325.txt
  - titre: "RFC 6797 - HTTP Strict Transport Security"
    organisme: IETF
    version: "Standards Track"
    date: 2012-11
    url: https://www.rfc-editor.org/rfc/rfc6797.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# TLS : configuration et versions

## L'essentiel en 3 lignes
- Utiliser **TLS 1.3**, accepter TLS 1.2 sous conditions [S1].
- Bannir SSL, TLS 1.0 et 1.1 [S1] [S2].
- Exiger la confidentialité persistante [S1].

## Fonctionnement
TLS assure confidentialité, intégrité et authentification du serveur. **HSTS** impose au navigateur d'utiliser HTTPS [S3].

## Risques et attaques
- Anciennes versions et suites faibles acceptées [S2].
- Première connexion en HTTP détournée, sans HSTS [S3].
- Compression TLS activée [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Privilégier TLS 1.3 (R3) | Essentiel | Recommandation | [S1] |
| Ne pas utiliser SSLv2, SSLv3, TLS 1.0, TLS 1.1 (R4) | Essentiel | Recommandation | [S1] [S2] |
| Assurer la PFS (R6) | Essentiel | Recommandation | [S1] |
| Désactiver la compression TLS (R19) | Essentiel | Recommandation | [S1] |
| Activer HSTS sur les sites en HTTPS | Renforcé | Norme | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Le guide ANSSI date de 2020 ; comparer ses tailles de clés avec [[Tailles_de_cles_et_algorithmes]].

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`.

```bash
cd /tmp
openssl req -x509 -newkey rsa:3072 -nodes -keyout k.pem -out c.pem -days 1 -subj "/CN=srv.lab" -addext "subjectAltName=DNS:srv.lab"
openssl s_server -accept 4433 -cert c.pem -key k.pem -www -quiet &
sleep 1
openssl s_client -connect 127.0.0.1:4433 -CAfile c.pem </dev/null | grep -E "New,|Verify"
openssl s_client -connect 127.0.0.1:4433 -tls1_1 </dev/null
```

1. Quelle version est négociée ? Le second essai aboutit-il ?
2. Nettoyage : `kill %1; rm k.pem c.pem`

## Fiches liées
- [[Certificats_cote_serveur]]
- [[VPN_TLS]]
- [[Tailles_de_cles_et_algorithmes]]

## Sources
- [S1] *Recommandations de sécurité relatives à TLS (ANSSI-PA-035)*, ANSSI, version 1.2, 2020-03-26 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_de_securite_relatives_a_tls-v1.2.pdf
- [S2] *RFC 9325 - Recommendations for Secure Use of TLS and DTLS*, IETF, version BCP 195, 2022-11 — https://www.rfc-editor.org/rfc/rfc9325.txt
- [S3] *RFC 6797 - HTTP Strict Transport Security*, IETF, version Standards Track, 2012-11 — https://www.rfc-editor.org/rfc/rfc6797.txt
