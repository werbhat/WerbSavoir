---
id: SAV-05-002
titre: Injections (SQL, commandes)
domaine: 05_Securite_web_API
sous_domaine: Web
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "SQL Injection Prevention Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
  - titre: "OS Command Injection Defense Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Injections (SQL, commandes)

## L'essentiel en 3 lignes
- Une injection mélange **données** et **code**.
- La parade SQL est la **requête paramétrée** [S1].
- Pour le système, éviter d'appeler des commandes [S2].

## Fonctionnement
Si une saisie est concaténée dans une requête ou une commande, elle peut en changer le sens.

## Risques et attaques
- Lecture ou modification de toute la base [S1].
- Exécution de commandes sur le serveur [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser des requêtes paramétrées | Essentiel | Recommandation | [S1] |
| Éviter les appels directs au système ; séparer commande et arguments | Essentiel | Recommandation | [S2] |
| Valider les entrées en complément, pas à la place | Essentiel | Recommandation | [S2] |
| Donner au compte de base de données le moindre privilège | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3` (base en mémoire).

```bash
python3 - <<'P'
import sqlite3
b = sqlite3.connect(":memory:"); b.execute("create table u(nom text, secret text)")
b.executemany("insert into u values(?,?)", [("alice","A1"), ("bob","B2")])
saisie = "x' OR '1'='1"
print(b.execute("select * from u where nom='" + saisie + "'").fetchall())   # fuite
print(b.execute("select * from u where nom=?", (saisie,)).fetchall())        # rien
P
```

1. Écrivez la requête réellement exécutée dans le premier cas.
2. Pourquoi le paramètre ne peut-il pas changer la requête ?

## Fiches liées
- [[OWASP_Top_10]]
- [[Revue_de_code_securite]]
- [[Python_pour_l_automatisation]]
- [[Injection_d_instructions]]

## Sources
- [S1] *SQL Injection Prevention Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- [S2] *OS Command Injection Defense Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
