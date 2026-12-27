---
id: SAV-04-003
titre: Gestionnaire de mots de passe
domaine: 04_Identites_et_acces
sous_domaine: Authentification
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Gestionnaire de mots de passe

## L'essentiel en 3 lignes
- Un coffre-fort permet d'avoir un mot de passe **long et unique** partout [S1].
- L'organisation devrait en fournir un et former à son usage [S1].
- Sa protection (mot de passe principal, second facteur) devient essentielle.

## Fonctionnement
Le coffre chiffre les identifiants ; il s'ouvre avec un mot de passe principal, parfois complété d'un second facteur. Il génère des mots de passe aléatoires. Il existe des coffres locaux (fichier) et des services synchronisés.

## Risques et attaques
- **Mot de passe principal faible** ou réutilisé (avis).
- **Poste compromis** : un coffre ouvert peut être lu (avis).
- **Perte du coffre** sans sauvegarde (avis).
- Alternatives risquées : post-it, fichier en clair, envoi par courriel [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mettre un coffre-fort à disposition et former les utilisateurs (R31) | Essentiel | Recommandation | [S1] |
| Utiliser un coffre qui génère des mots de passe robustes et différents (R34) | Essentiel | Recommandation | [S1] |
| Ne pas stocker les mots de passe en clair sur papier ou fichier (mesure 11) | Essentiel | Recommandation | [S2] |
| Protéger le coffre par un second facteur et le sauvegarder | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Avec un coffre **de test** et des identifiants fictifs, sur une machine de test.

1. Créez une base avec un gestionnaire local (par exemple KeePassXC, depuis son site officiel).
2. Ajoutez deux entrées fictives avec des mots de passe générés de 20 caractères.
3. Fermez, rouvrez, puis copiez le fichier : que peut faire quelqu'un qui obtient cette copie sans le mot de passe principal ?
4. Restaurez la copie sur un autre poste pour vérifier la sauvegarde.

## Fiches liées
- [[Mots_de_passe_et_phrases_de_passe]]
- [[Authentification_multifacteur]]

## Sources
- [S1] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
