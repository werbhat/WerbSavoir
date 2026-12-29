---
id: SAV-04-006
titre: Revue des droits
domaine: 04_Identites_et_acces
sous_domaine: Autorisation
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Revue des droits

## L'essentiel en 3 lignes
- La revue vérifie que les accès sont **encore justifiés** [S1].
- Elle complète les procédures d'arrivée, de départ et de mobilité [S1].
- Elle se trace : qui a validé quoi, et quand.

## Fonctionnement
1. Extraire les comptes et leurs droits. 2. Les faire valider par le responsable de la ressource ou de la personne. 3. Retirer ce qui n'est pas confirmé. 4. Conserver la trace (avis sur la méthode).

## Risques et attaques
- Comptes de personnes parties toujours actifs [S1].
- Droits obsolètes après mobilité [S1].
- Validation « en bloc » sans examen (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Revoir régulièrement les droits d'accès aux ressources sensibles (mesure 9) | Essentiel | Recommandation | [S1] |
| Revoir périodiquement les comptes privilégiés (mesure 5) | Essentiel | Recommandation | [S1] |
| Définir les procédures d'arrivée, départ et changement de fonction (mesure 6) | Essentiel | Recommandation | [S1] |
| Formaliser et mettre à jour ces procédures (mesure 6) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : outils système Linux.

```bash
printf 'compte;shell;groupes\n' > revue.csv
awk -F: '$3>=1000 && $3<65000{print $1";"$7}' /etc/passwd | while IFS=';' read u s; do
  echo "$u;$s;$(id -nG "$u")" >> revue.csv
done
cat revue.csv
```

1. Ajoutez des colonnes « justifié (oui/non) », « validé par », « date ».
2. Quels comptes désactiveriez-vous ? (`usermod -L -e 1 <compte>` sur une machine de test).

## Fiches liées
- [[Comptes_a_privileges]]
- [[Moindre_privilege_et_separation_des_taches]]
- [[Catalogue_Comptes_et_sessions]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
