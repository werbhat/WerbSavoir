---
id: SAV-05-006
titre: Certificats côté serveur
domaine: 05_Securite_web_API
sous_domaine: TLS
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "Recommandations de sécurité relatives à TLS (ANSSI-PA-035)"
    organisme: ANSSI
    version: "1.2"
    date: 2020-03-26
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_de_securite_relatives_a_tls-v1.2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Certificats côté serveur

## L'essentiel en 3 lignes
- Le certificat prouve que la clé publique correspond au **nom** du serveur [S1].
- Servir la **chaîne complète** [S2].
- Surveiller l'expiration : voir [[Cycle_de_vie_des_certificats]].

## Fonctionnement
Le client vérifie la chaîne jusqu'à une racine de confiance, les dates, les noms alternatifs et les usages [S1].

## Risques et attaques
- Certificat expiré ou nom absent : les utilisateurs apprennent à ignorer les alertes (avis).
- Clé privée lisible sur le serveur (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Signature en SHA-2 (R24) | Essentiel | Recommandation | [S2] |
| KeyUsage et ExtendedKeyUsage appropriés (R27, R28) | Essentiel | Recommandation | [S2] |
| Transmettre une chaîne ordonnée et complète (R34) | Essentiel | Recommandation | [S2] |
| Restreindre l'accès à la clé privée | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`.

```bash
openssl req -x509 -newkey rsa:3072 -nodes -keyout k.pem -out c.pem -days 7 -subj "/CN=srv.lab" -addext "subjectAltName=DNS:srv.lab"
openssl x509 -in c.pem -noout -subject -dates -ext subjectAltName
openssl verify -CAfile c.pem c.pem
```

1. Quel nom le client vérifie-t-il ?
2. Nettoyage : `rm k.pem c.pem`

## Fiches liées
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[TLS_configuration_et_versions]]
- [[Cycle_de_vie_des_certificats]]
- [[Depannage_des_certificats]]

## Sources
- [S1] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S2] *Recommandations de sécurité relatives à TLS (ANSSI-PA-035)*, ANSSI, version 1.2, 2020-03-26 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_de_securite_relatives_a_tls-v1.2.pdf
