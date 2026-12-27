---
id: SAV-03-004
titre: Python pour l'automatisation
domaine: 03_Scripts_et_code
sous_domaine: Bash_Python
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "OS Command Injection Defense Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
  - titre: "Software Supply Chain Security Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html
  - titre: "Secrets Management Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Python pour l'automatisation

## L'essentiel en 3 lignes
- Python convient pour traiter fichiers, journaux et API.
- Appeler des programmes avec une **liste d'arguments**, sans `shell=True` [S1].
- Gérer les dépendances dans un environnement isolé et versions figées [S2].

## Fonctionnement
La bibliothèque standard couvre beaucoup de besoins (`pathlib`, `csv`, `json`, `subprocess`, `hashlib`). `python -m venv` crée un environnement isolé.

## Risques et attaques
- `shell=True` avec des données externes : injection [S1].
- Paquet malveillant ou au nom trompeur [S2].
- Secrets dans le code source [S3].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Préférer les fonctions de bibliothèque aux commandes système | Essentiel | Recommandation | [S1] |
| Séparer commande et arguments | Essentiel | Recommandation | [S1] |
| Figer et vérifier les dépendances | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`.

```bash
python3 -c 'import subprocess; s="x; id"; print(subprocess.run("echo "+s, shell=True, capture_output=True, text=True).stdout)'
python3 -c 'import subprocess; s="x; id"; print(subprocess.run(["echo", s], capture_output=True, text=True).stdout)'
```

1. Pourquoi la première forme exécute-t-elle `id` ?
2. Écrivez un script qui liste les fichiers d'un dossier dans un CSV.

## Fiches liées
- [[Injections_SQL_et_commandes]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Gestion_des_secrets_dans_le_code]]

## Sources
- [S1] *OS Command Injection Defense Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
- [S2] *Software Supply Chain Security Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html
- [S3] *Secrets Management Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
