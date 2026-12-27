---
id: SAV-04-004
titre: Moindre privilège et séparation des tâches
domaine: 04_Identites_et_acces
sous_domaine: Autorisation
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 4949 - Internet Security Glossary"
    organisme: IETF
    version: "Informational"
    date: 2007-08
    url: https://www.rfc-editor.org/rfc/rfc4949.txt
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)"
    organisme: ANSSI
    version: "3.0"
    date: 2021-05-11
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Moindre privilège et séparation des tâches

## L'essentiel en 3 lignes
- Chacun n'a que les droits **nécessaires à sa tâche** [S1].
- Les tâches sensibles sont réparties pour qu'une seule personne ne puisse pas tout faire.
- Les droits sensibles se listent, se contrôlent et se revoient [S2].

## Fonctionnement
- Le moindre privilège vaut pour les personnes, les programmes et les services [S1].
- Les droits s'attribuent de préférence à des **rôles** ou groupes plutôt qu'à des individus (avis).
- La séparation des tâches répartit, par exemple, la demande, la validation et la mise en œuvre (avis).

## Risques et attaques
- Un compte trop puissant compromis donne tout le système.
- **Accumulation de droits** au fil des changements de poste [S2].
- **Fraude ou erreur** non détectée quand une personne contrôle toute la chaîne (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Définir qui accède à chaque ressource sensible et le contrôler strictement (mesure 9) | Essentiel | Recommandation | [S2] |
| Attribuer les droits d'administration selon le moindre privilège (R39) | Essentiel | Recommandation | [S3] |
| Retirer les droits lors d'un départ ou d'un changement de fonction (mesure 6) | Essentiel | Recommandation | [S2] |
| Séparer demande, validation et exécution pour les actions critiques | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `passwd` (commandes `useradd`, `groupadd`).

```bash
useradd -m alice; useradd -m bob; groupadd compta; usermod -aG compta alice
install -d -m 2770 -o root -g compta /srv/compta
su alice -c 'echo facture > /srv/compta/f.txt && echo "alice: écrit"'
su bob -c 'cat /srv/compta/f.txt' || echo "bob: refusé"
```

1. Pourquoi `bob` est-il refusé ? Que fait le bit `2` de `2770` ?
2. Nettoyage : `userdel -r alice; userdel -r bob; groupdel compta; rm -r /srv/compta`

## Fiches liées
- [[Comptes_a_privileges]]
- [[Revue_des_droits]]

## Sources
- [S1] *RFC 4949 - Internet Security Glossary*, IETF, version Informational, 2007-08 — https://www.rfc-editor.org/rfc/rfc4949.txt
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S3] *Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)*, ANSSI, version 3.0, 2021-05-11 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
