---
id: SAV-04-005
titre: Comptes à privilèges
domaine: 04_Identites_et_acces
sous_domaine: Autorisation
niveau: Renforcé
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
  - titre: "Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)"
    organisme: ANSSI
    version: "3.0"
    date: 2021-05-11
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2023-10-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Comptes à privilèges

## L'essentiel en 3 lignes
- Ce sont les cibles prioritaires : ils se **recensent** [S1].
- Chaque administrateur a un compte d'administration **nominatif et distinct** de son compte courant [S1].
- Ils ne servent que pour administrer, depuis un environnement dédié [S1].

## Fonctionnement
Sont concernés : comptes administrateurs, comptes de service puissants, comptes d'accès aux données sensibles [S1]. Une nomenclature claire facilite leur revue [S1].

## Risques et attaques
- **Navigation ou messagerie avec un compte administrateur** (avis).
- **Traces de secrets** laissées sur des postes exposés [S1].
- **Comptes génériques** impossibles à attribuer à une personne [S1].
- **Comptes de service** au mot de passe ancien (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Tenir à jour l'inventaire des comptes privilégiés et le revoir (mesure 5) | Essentiel | Recommandation | [S1] |
| Comptes nominatifs, compte d'administration distinct (mesure 8) | Essentiel | Recommandation | [S1] |
| Interdire Internet depuis les postes d'administration (mesure 27) | Essentiel | Recommandation | [S1] |
| Authentification à deux facteurs pour l'administration (R36) | Renforcé | Recommandation | [S2] |
| Expiration des mots de passe des comptes à privilèges (R25) | Renforcé | Recommandation | [S3] |
| Dans Active Directory, appliquer un modèle de gestion des accès privilégiés (Tiers) | Renforcé | Recommandation | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : outils système Linux.

```bash
awk -F: '$3==0{print "uid0:",$1}' /etc/passwd          # comptes tout-puissants
getent group sudo                                      # qui peut élever ses droits
awk -F: '$3>=1000 && $3<65000{print $1, $7}' /etc/passwd
find / -xdev -perm -4000 -type f 2>/dev/null           # programmes SUID
```

Dressez un inventaire : compte, propriétaire, raison, dernière revue. Sur Windows, faites de même avec les membres du groupe Administrateurs.

## Fiches liées
- [[Moindre_privilege_et_separation_des_taches]]
- [[Revue_des_droits]]
- [[Modele_d_administration_en_niveaux]]
- [[Bastion_d_administration]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)*, ANSSI, version 3.0, 2021-05-11 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
- [S3] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
- [S4] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
