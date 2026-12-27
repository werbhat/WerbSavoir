---
id: SAV-00-002
titre: Parcours débutant
domaine: 00_Index
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: Guide d'hygiène informatique - Renforcer la sécurité de son système d'information en 42 mesures
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Parcours débutant

## L'essentiel en 3 lignes
- Suivez les étapes dans l'ordre : on protège mieux ce que l'on comprend.
- Ce parcours est un **avis** de l'auteur, pas une exigence officielle.
- Gardez le [[Glossaire]] sous la main et lisez d'abord [[Niveaux_et_statuts]].

## Étape 1 — Le vocabulaire et les bases du réseau
1. [[Modele_OSI_et_TCP_IP]]
2. [[Adressage_IPv4_et_sous_reseaux]]
3. [[Ports_et_protocoles_courants]]
4. [[DNS_et_sa_securite]]

## Étape 2 — Protéger ses comptes
1. [[Mots_de_passe_et_phrases_de_passe]]
2. [[Gestionnaire_de_mots_de_passe]]
3. [[Authentification_multifacteur]]

## Étape 3 — Se relever d'un problème
1. [[Gestion_des_correctifs]]
2. [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
3. [[Tests_de_restauration]]
4. [[Gestion_d_un_incident]]
5. [[Premiers_reflexes_rancongiciel]]

## Étape 4 — Comprendre la protection des données
1. [[Chiffrement_symetrique_et_asymetrique]]
2. [[Fonctions_de_hachage]]
3. [[Signature_electronique]]

## Étape 5 — Prendre de la hauteur
1. [[Guide_d_hygiene_ANSSI]]
2. [[Sensibilisation_des_utilisateurs]]
3. [[Cadre_legal_et_autorisations]] : à lire **avant** tout exercice offensif.
4. [[Monter_un_laboratoire_isole]]

## Et après ? Un parcours « certificats et PKI »
Pour un technicien, dans cet ordre :
1. [[Certificat_X509_et_chaine_de_confiance]], puis [[Formats_de_certificats_et_conversions]]
2. [[Monter_une_PKI_avec_OpenSSL]] : l'exercice central, à faire soi-même
3. [[Revocation_CRL_et_OCSP]], [[Authentification_mutuelle_TLS]], [[Depannage_des_certificats]]
4. [[Automatisation_ACME]] ou, sous Windows, [[Architecture_et_installation_AD_CS]] et [[Durcissement_AD_CS]]

## Passer à l'action
Le guide d'hygiène de l'ANSSI [S1] propose 42 mesures, avec des indicateurs « standard » ou « renforcé ». Il recommande d'atteindre d'abord le niveau standard, puis de viser le renforcé pour les règles concernées. Dans WerbSavoir, « standard » correspond au niveau **Essentiel**.

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, septembre 2017 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
