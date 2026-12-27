---
id: SAV-01-015
titre: VPN TLS
domaine: 01_Reseaux
sous_domaine: Acces_distant
niveau: Renforcé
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
  - titre: "RFC 8446 - TLS Protocol Version 1.3"
    organisme: IETF
    version: "Standards Track"
    date: 2018-08
    url: https://www.rfc-editor.org/rfc/rfc8446.txt
  - titre: "Recommandations sur le nomadisme numérique (ANSSI-PA-054)"
    organisme: ANSSI
    version: "2.0"
    date: 2023-11-13
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_nomadisme_anssi_pa_054_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# VPN TLS

## L'essentiel en 3 lignes
- Un **VPN TLS** crée un tunnel protégé par le protocole TLS.
- Utiliser **TLS 1.3**, TLS 1.2 restant acceptable sous conditions [S1].
- Plus simple à faire passer qu'IPsec ; l'ANSSI préfère IPsec quand les besoins sont importants [S3].

## Fonctionnement
Le client établit une session TLS avec la passerelle : négociation des algorithmes, échange de clés, authentification du serveur par certificat [S2]. Le tunnel transporte ensuite le trafic. L'authentification de l'utilisateur ou du poste s'ajoute à celle du serveur.

## Risques et attaques
- **Anciennes versions** du protocole (SSL, TLS 1.0 et 1.1) encore acceptées [S1].
- **Certificat non vérifié** par le client : interception possible (avis).
- **Passerelle exposée** à Internet : les vulnérabilités doivent être corrigées vite (avis).
- **Authentification à un seul facteur** (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Prendre en charge et privilégier TLS 1.3, accepter TLS 1.2 sous conditions (R3) | Essentiel | Recommandation | [S1] |
| Ne pas utiliser SSLv2, SSLv3, TLS 1.0 ni TLS 1.1 (R4) | Essentiel | Recommandation | [S1] |
| Assurer la confidentialité persistante (PFS) (R6) | Essentiel | Recommandation | [S1] |
| Configurer le VPN à l'état de l'art avec authentification mutuelle (R17) | Essentiel | Recommandation | [S3] |
| Préférer un VPN IPsec quand les besoins sont importants (R17+) | Renforcé | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`. On observe la négociation TLS, sans monter de tunnel.

```bash
cd /tmp
openssl req -x509 -newkey rsa:3072 -nodes -keyout k.pem -out c.pem -days 1 \
  -subj "/CN=srv.lab" -addext "subjectAltName=DNS:srv.lab"
openssl s_server -accept 4433 -cert c.pem -key k.pem -www -quiet &
sleep 1
openssl s_client -connect 127.0.0.1:4433 -servername srv.lab -CAfile c.pem </dev/null | grep -E "New,|Verify return"
openssl s_client -connect 127.0.0.1:4433 -tls1_1 </dev/null        # refusé
```

1. Quelle version et quelle suite sont négociées ?
2. Relancez sans `-CAfile` : que signale le client, et que ferait un utilisateur ?
3. Nettoyage : `kill %1; rm /tmp/k.pem /tmp/c.pem`

## Fiches liées
- [[VPN_IPsec]]
- [[TLS_configuration_et_versions]]
- [[Authentification_multifacteur]]

## Sources
- [S1] *Recommandations de sécurité relatives à TLS (ANSSI-PA-035)*, ANSSI, version 1.2, 2020-03-26 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_de_securite_relatives_a_tls-v1.2.pdf
- [S2] *RFC 8446 - TLS Protocol Version 1.3*, IETF, version Standards Track, 2018-08 — https://www.rfc-editor.org/rfc/rfc8446.txt
- [S3] *Recommandations sur le nomadisme numérique (ANSSI-PA-054)*, ANSSI, version 2.0, 2023-11-13 — https://messervices.cyber.gouv.fr/documents-guides/guide_nomadisme_anssi_pa_054_v2.pdf
