---
id: SAV-05-008
titre: Authentification des API (jetons, OAuth 2.0)
domaine: 05_Securite_web_API
sous_domaine: API
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 9700 - Best Current Practice for OAuth 2.0 Security"
    organisme: IETF
    version: "BCP 240"
    date: 2025-01
    url: https://www.rfc-editor.org/rfc/rfc9700.txt
  - titre: "RFC 8725 - JSON Web Token Best Current Practices"
    organisme: IETF
    version: "BCP 225"
    date: 2020-02
    url: https://www.rfc-editor.org/rfc/rfc8725.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Authentification des API (jetons, OAuth 2.0)

## L'essentiel en 3 lignes
- Jetons à **durée courte** et portée limitée.
- OAuth 2.0 : appliquer les bonnes pratiques de 2025 [S1].
- JWT : vérifier la signature et **imposer l'algorithme** attendu [S2].

## Fonctionnement
Le client obtient un jeton d'accès auprès d'un serveur d'autorisation et le présente à l'API [S1]. Un JWT signé porte des informations lisibles par tous [S2].

## Risques et attaques
- Jeton volé et rejoué [S1].
- Confusion d'algorithme ou `none` accepté [S2].
- Jeton destiné à une autre application accepté [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier signature, algorithme, émetteur et audience | Essentiel | Recommandation | [S2] |
| Utiliser le code d'autorisation avec PKCE ; abandonner le flux mot de passe | Renforcé | Recommandation | [S1] |
| Restreindre audience et privilèges des jetons | Renforcé | Recommandation | [S1] |
| Lier les jetons à l'émetteur de la requête pour les usages sensibles | Élevé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`. Clé **de test**.

```bash
python3 - <<'P'
import hmac, hashlib, base64, json
e = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=")
def signer(c, k):
    d = e(b'{"alg":"HS256"}') + b"." + e(json.dumps(c).encode())
    return d + b"." + e(hmac.new(k, d, hashlib.sha256).digest())
def verifier(j, k):
    d, s = j.rsplit(b".", 1)
    return hmac.compare_digest(s, e(hmac.new(k, d, hashlib.sha256).digest()))
k = b"cle-de-test" * 4
j = signer({"sub":"alice"}, k); h, c, s = j.split(b".")
faux = h + b"." + e(b'{"sub":"admin"}') + b"." + s
print(verifier(j, k), verifier(faux, k))    # True False
P
```

1. Pourquoi le jeton modifié est-il refusé ?
2. Ce code est pédagogique : en production, utilisez une bibliothèque éprouvée.

## Fiches liées
- [[SSO_SAML_OpenID_Connect]]
- [[OWASP_API_Security_Top_10]]
- [[Gestion_des_secrets_dans_le_code]]

## Sources
- [S1] *RFC 9700 - Best Current Practice for OAuth 2.0 Security*, IETF, version BCP 240, 2025-01 — https://www.rfc-editor.org/rfc/rfc9700.txt
- [S2] *RFC 8725 - JSON Web Token Best Current Practices*, IETF, version BCP 225, 2020-02 — https://www.rfc-editor.org/rfc/rfc8725.txt
