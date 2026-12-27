---
id: SAV-05-007
titre: OWASP API Security Top 10
domaine: 05_Securite_web_API
sous_domaine: API
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "OWASP API Security Top 10 2023"
    organisme: OWASP
    version: "2023"
    date: 2023
    url: https://owasp.org/API-Security/editions/2023/en/0x11-t10/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OWASP API Security Top 10

## L'essentiel en 3 lignes
- Les API ont leur **propre liste** de risques, édition 2023 [S1].
- Premier risque : l'**autorisation au niveau de l'objet** [S1].
- Contrôler les droits côté serveur, pour chaque objet et chaque fonction.

## Fonctionnement
| Code | Risque 2023 [S1] |
|---|---|
| API1 | Broken Object Level Authorization |
| API2 | Broken Authentication |
| API3 | Broken Object Property Level Authorization |
| API4 | Unrestricted Resource Consumption |
| API5 | Broken Function Level Authorization |
| API6 | Unrestricted Access to Sensitive Business Flows |
| API7 | Server Side Request Forgery |
| API8 | Security Misconfiguration |
| API9 | Improper Inventory Management |
| API10 | Unsafe Consumption of APIs |

## Risques et attaques
- Changer un identifiant dans l'adresse pour lire les données d'autrui [S1].
- API anciennes oubliées (API9) [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier à chaque requête que l'utilisateur a droit à l'objet demandé | Essentiel | Recommandation | [S1] |
| Limiter débit, taille et coût des requêtes | Renforcé | Recommandation | [S1] |
| Inventorier les API et retirer les anciennes versions | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`.

```bash
python3 - <<'P'
docs = {1:{"proprio":"alice","texte":"a"}, 2:{"proprio":"bob","texte":"b"}}
def lire_faible(u, i): return docs[i]["texte"]
def lire_sur(u, i): return docs[i]["texte"] if docs[i]["proprio"] == u else "403"
print(lire_faible("alice", 2), lire_sur("alice", 2))
P
```

1. Quel risque de la liste illustre `lire_faible` ?
2. Des identifiants aléatoires suffiraient-ils ? Pourquoi ?

## Fiches liées
- [[Authentification_des_API]]
- [[OWASP_Top_10]]

## Sources
- [S1] *OWASP API Security Top 10 2023*, OWASP, version 2023, 2023 — https://owasp.org/API-Security/editions/2023/en/0x11-t10/
