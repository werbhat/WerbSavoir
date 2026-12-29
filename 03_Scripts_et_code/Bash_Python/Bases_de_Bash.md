---
id: SAV-03-003
titre: Bases de Bash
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
  - titre: "Secrets Management Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bases de Bash

## L'essentiel en 3 lignes
- Bash enchaîne des programmes avec des tubes et des redirections.
- Toujours **mettre les variables entre guillemets**.
- `set -euo pipefail` arrête un script sur la plupart des erreurs.

## Fonctionnement
Variables, tests, boucles, fonctions, codes de retour. Un script commence par `#!/usr/bin/env bash`. Ces points sont des usages de l'auteur, à compléter avec le manuel officiel de Bash.

## Risques et attaques
- Variable non protégée : découpage et expansion inattendus.
- Entrée utilisateur passée à `eval` : injection de commandes [S1].
- Secrets en argument : visibles dans la liste des processus.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ne pas construire de commandes à partir d'entrées non maîtrisées | Essentiel | Recommandation | [S1] |
| Guillemets systématiques et `set -euo pipefail` | Essentiel | Avis | — |
| Ne pas écrire de secrets dans les scripts | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `bash`, `coreutils`.

```bash
mkdir -p proj && echo 'print(1)' > proj/a.py
cat > t.sh <<'P'
#!/usr/bin/env bash
set -euo pipefail
dir=${1:?usage: t.sh DOSSIER}
find "$dir" -type f -name '*.py' -print0 | while IFS= read -r -d '' f; do
  printf '%s : %s lignes\n' "$f" "$(wc -l < "$f")"
done
P
bash t.sh proj
```

1. Que fait `${1:?...}` ?
2. Créez un fichier dont le nom contient une espace : le script tient-il ?

## Fiches liées
- [[Python_pour_l_automatisation]]
- [[Injections_SQL_et_commandes]]
- [[Catalogue_Systeme_et_processus]]
- [[Bash_et_Zsh_les_bases]]
- [[Bash_cp_mv_rm]]
- [[Bash_grep]]
- [[Bash_sed]]
- [[Bash_redirections_et_tubes]]
- [[Bash_variables_tests_boucles]]
- [[Bash_processus_et_taches]]

## Sources
- [S1] *OS Command Injection Defense Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
- [S2] *Secrets Management Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
