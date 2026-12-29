---
id: SAV-03-006
titre: Dépendances et chaîne d'approvisionnement
domaine: 03_Scripts_et_code
sous_domaine: Developpement_sur
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Software Supply Chain Security Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html
  - titre: "OWASP Top 10:2025"
    organisme: OWASP
    version: "2025"
    date: 2026-12-26
    url: https://owasp.org/Top10/2025/
  - titre: "Secure installs"
    organisme: Python Packaging Authority (pip)
    version: "documentation stable"
    date: 2026-12-26
    url: https://pip.pypa.io/en/stable/topics/secure-installs/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Dépendances et chaîne d'approvisionnement

## L'essentiel en 3 lignes
- Le code tiers fait partie de votre logiciel.
- Les défaillances de la chaîne logicielle sont au **Top 10 2025** (A03) [S2].
- Inventorier (SBOM), figer, vérifier, surveiller [S1].

## Fonctionnement
La menace porte sur le code source, les dépendances, l'environnement de construction et le déploiement [S1].

**Trois garde-fous complémentaires** : figer les versions avec leur empreinte, que pip vérifie à l'installation [S3] ; rechercher les vulnérabilités connues ; tenir un inventaire des composants (SBOM) pour savoir vite si l'on est concerné (avis).

## Risques et attaques
- Dépendance compromise ou abandonnée [S1].
- Compte à privilèges de la chaîne d'intégration pris [S1].
- Mise à jour aveugle ou jamais faite (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Tenir un inventaire des composants (SBOM) | Renforcé | Recommandation | [S1] |
| Figer les versions et vérifier les empreintes | Renforcé | Avis | — |
| Protéger les comptes et l'environnement de construction | Renforcé | Recommandation | [S1] |
| Surveiller les vulnérabilités publiées des composants | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Dans un conteneur jetable `python:3-slim` (accès à Internet nécessaire pour télécharger les paquets).

```bash
cd /tmp; python -m venv env; . env/bin/activate
pip install -q requests; pip freeze | tee requirements.txt            # combien de paquets pour un seul demandé ?
pip install -q pip-tools pip-audit
echo requests > demande.in
pip-compile -q --generate-hashes -o verrou.txt demande.in             # versions et empreintes figées
python -m venv propre
propre/bin/pip install -q --require-hashes -r verrou.txt && echo "empreintes vérifiées"
sed 's/sha256:[0-9a-f]\{8\}/sha256:00000000/' verrou.txt > falsifie.txt
python -m venv piege
piege/bin/pip install --require-hashes -r falsifie.txt 2>&1 | grep -m1 ERROR
echo "requests==2.19.0" > ancien.txt; pip-audit -r ancien.txt         # vulnérabilités connues
pip-audit -r requirements.txt -f cyclonedx-json -o inventaire.json    # inventaire (SBOM)
```

1. Combien de paquets installés pour `requests` ? Qui les surveille ?
2. Que se passe-t-il quand une empreinte ne correspond pas ?
3. `pip-audit` ne trouve que les failles **déjà publiées** : que laisse-t-il passer ?

Exercice exécuté le 2026-12-26.

## Fiches liées
- [[Gestion_des_secrets_dans_le_code]]
- [[Gestion_des_correctifs]]
- [[Docker_bonnes_pratiques]]
- [[Guide_Trivy]]

## Sources
- [S1] *Software Supply Chain Security Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html
- [S2] *OWASP Top 10:2025*, OWASP, version 2025, 2026-12-26 — https://owasp.org/Top10/2025/
- [S3] *Secure installs*, Python Packaging Authority (pip), version documentation stable, 2026-12-26 — https://pip.pypa.io/en/stable/topics/secure-installs/
