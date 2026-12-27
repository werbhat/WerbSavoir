---
id: SAV-04-007
titre: SSO, SAML et OpenID Connect
domaine: 04_Identites_et_acces
sous_domaine: Federation
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Assertions and Protocols for SAML V2.0"
    organisme: OASIS
    version: "2.0"
    date: 2005-03
    url: https://docs.oasis-open.org/security/saml/v2.0/saml-core-2.0-os.pdf
  - titre: "OpenID Connect Core 1.0 (errata set 2)"
    organisme: OpenID Foundation
    version: "1.0"
    date: 2023-12-15
    url: https://openid.net/specs/openid-connect-core-1_0.html
  - titre: "RFC 6749 - The OAuth 2.0 Authorization Framework"
    organisme: IETF
    version: "Standards Track"
    date: 2012-10
    url: https://www.rfc-editor.org/rfc/rfc6749.txt
  - titre: "RFC 9700 - Best Current Practice for OAuth 2.0 Security"
    organisme: IETF
    version: "BCP 240"
    date: 2025-01
    url: https://www.rfc-editor.org/rfc/rfc9700.txt
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SSO, SAML et OpenID Connect

## L'essentiel en 3 lignes
- Le **SSO** permet de s'authentifier une fois auprès d'un fournisseur d'identité pour accéder à plusieurs applications.
- **SAML** transmet des assertions XML [S1] ; **OpenID Connect** ajoute l'identité au-dessus d'OAuth 2.0 [S2].
- **OAuth 2.0 délègue un accès** ; ce n'est pas, seul, un protocole d'authentification [S3] [S2].

## Fonctionnement
- **Fournisseur d'identité** : authentifie. **Application** (fournisseur de service ou client) : fait confiance à son message signé.
- **SAML** : assertion signée décrivant le sujet, ses attributs et des conditions de validité [S1].
- **OpenID Connect** : le client reçoit un **jeton d'identité** (JWT) à vérifier : émetteur, destinataire, signature, expiration [S2].

## Risques et attaques
- **Point unique** : le compte du fournisseur d'identité ouvre tout (avis).
- **Vérification incomplète** d'un jeton ou d'une assertion [S2] [S1].
- **Vol ou injection de code d'autorisation**, attaques sur la redirection [S4].
- **Flux obsolètes** (implicite, mot de passe confié à l'application) [S4].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser le flux à code d'autorisation avec PKCE pour les clients publics | Renforcé | Recommandation | [S4] |
| Abandonner le flux « mot de passe » et éviter le flux implicite | Renforcé | Recommandation | [S4] |
| Valider émetteur, audience, signature et expiration du jeton d'identité | Essentiel | Norme | [S2] |
| Exiger un second facteur au fournisseur d'identité | Essentiel | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`. Décodage d'un jeton **fictif et non signé**.

```bash
python3 - <<'P'
import base64, json
def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).rstrip(b"=").decode()
jeton = b64({"alg":"none"}) + "." + b64({"iss":"https://idp.lab","aud":"app1","sub":"alice","exp":1700000000}) + "."
p = jeton.split(".")[1]
print(json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4))))
P
```

1. Le contenu d'un jeton est-il secret ? (Non : il est seulement encodé.)
2. Listez les raisons de **refuser** ce jeton (algorithme `none`, expiré).

## Fiches liées
- [[Authentification_multifacteur]]
- [[Authentification_des_API]]
- [[Kerberos_et_NTLM]]

## Sources
- [S1] *Assertions and Protocols for SAML V2.0*, OASIS, version 2.0, 2005-03 — https://docs.oasis-open.org/security/saml/v2.0/saml-core-2.0-os.pdf
- [S2] *OpenID Connect Core 1.0 (errata set 2)*, OpenID Foundation, version 1.0, 2023-12-15 — https://openid.net/specs/openid-connect-core-1_0.html
- [S3] *RFC 6749 - The OAuth 2.0 Authorization Framework*, IETF, version Standards Track, 2012-10 — https://www.rfc-editor.org/rfc/rfc6749.txt
- [S4] *RFC 9700 - Best Current Practice for OAuth 2.0 Security*, IETF, version BCP 240, 2025-01 — https://www.rfc-editor.org/rfc/rfc9700.txt
- [S5] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
