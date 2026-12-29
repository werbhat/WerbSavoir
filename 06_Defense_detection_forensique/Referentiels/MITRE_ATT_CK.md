---
id: SAV-06-010
titre: MITRE ATT&CK - utiliser la matrice
domaine: 06_Defense_detection_forensique
sous_domaine: Referentiels
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "MITRE ATT&CK, tactiques Enterprise"
    organisme: MITRE
    version: "v20.2 (affichée à la consultation)"
    date: 2026-12-26
    url: https://attack.mitre.org/tactics/enterprise/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# MITRE ATT&CK : utiliser la matrice

## L'essentiel en 3 lignes
- **ATT&CK** recense des comportements d'attaquants observés [S1].
- Les **tactiques** disent *pourquoi*, les **techniques** disent *comment*.
- Elle aide à mesurer ce que l'on sait détecter.

## Fonctionnement
Tactiques de la matrice Enterprise à la date de consultation [S1] : Reconnaissance, Resource Development, Initial Access, Execution, Persistence, Privilege Escalation, Stealth, Defense Impairment, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact. La matrice évolue : vérifier la version utilisée.

## Risques et attaques
- Chercher à « tout couvrir » au lieu de traiter les menaces pertinentes (avis).
- Croire qu'une case cochée signifie une détection efficace (avis).
- Utiliser une version périmée de la matrice (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Choisir les techniques selon les menaces et les systèmes réels | Renforcé | Avis | — |
| Relier chaque règle de détection à une technique et la tester | Renforcé | Avis | — |
| Noter la version d'ATT&CK utilisée | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Exercice sur table, à partir du site officiel.

1. Prenez le scénario « connexion réussie après de nombreux échecs, puis création d'un compte ».
2. Trouvez les tactiques et techniques correspondantes sur attack.mitre.org.
3. Pour chacune : quel journal permet de la voir ? Qui traite l'alerte ?

## Fiches liées
- [[Regles_Sigma]]
- [[SIEM_et_cas_d_usage]]
- [[Gestion_d_un_incident]]

## Sources
- [S1] *MITRE ATT&CK, tactiques Enterprise*, MITRE, version v20.2 (affichée à la consultation), 2026-12-26 — https://attack.mitre.org/tactics/enterprise/
