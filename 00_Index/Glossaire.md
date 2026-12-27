---
id: SAV-00-001
titre: Glossaire
domaine: 00_Index
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: CyberDico de l'ANSSI FR/EN
    organisme: ANSSI
    version: "2024"
    date: 2024-07-15
    url: https://messervices.cyber.gouv.fr/documents-guides/CyberDico_ANSSI_2024.pdf
  - titre: RFC 4949 - Internet Security Glossary, Version 2
    organisme: IETF
    version: "Informational"
    date: 2007-08
    url: https://www.rfc-editor.org/rfc/rfc4949.txt
  - titre: "RFC 2131 - Dynamic Host Configuration Protocol"
    organisme: IETF
    version: "Standards Track"
    date: 1997-03
    url: https://www.rfc-editor.org/rfc/rfc2131.txt
  - titre: "RFC 3022 - Traditional IP Network Address Translator"
    organisme: IETF
    version: "Informational"
    date: 2001-01
    url: https://www.rfc-editor.org/rfc/rfc3022.txt
  - titre: "RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3"
    organisme: IETF
    version: "Standards Track"
    date: 2018-08
    url: https://www.rfc-editor.org/rfc/rfc8446.txt
  - titre: "RFC 5517 - Cisco Systems' Private VLANs"
    organisme: IETF
    version: "Informational"
    date: 2010-02
    url: https://www.rfc-editor.org/rfc/rfc5517.txt
  - titre: "Glossaire du CSRC : EDR"
    organisme: NIST
    version: "page consultée"
    date: 2026-12-26
    url: https://csrc.nist.gov/glossary/term/endpoint_detection_and_response
  - titre: "Glossaire du CSRC : SIEM"
    organisme: NIST
    version: "page consultée"
    date: 2026-12-26
    url: https://csrc.nist.gov/glossary/term/security_information_and_event_management
  - titre: "Glossaire du CSRC : DMZ"
    organisme: NIST
    version: "page consultée"
    date: 2026-12-26
    url: https://csrc.nist.gov/glossary/term/demilitarized_zone
  - titre: "Active Directory Domain Services overview"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
  - titre: "RFC 8555 - Automatic Certificate Management Environment (ACME)"
    organisme: IETF
    version: "Standards Track"
    date: 2019-03
    url: https://www.rfc-editor.org/rfc/rfc8555.txt
  - titre: "RFC 5116 - An Interface and Algorithms for Authenticated Encryption"
    organisme: IETF
    version: "Standards Track"
    date: 2008-01
    url: https://www.rfc-editor.org/rfc/rfc5116.txt
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "RFC 6960 - Online Certificate Status Protocol - OCSP"
    organisme: IETF
    version: "Standards Track"
    date: 2013-06
    url: https://www.rfc-editor.org/rfc/rfc6960.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Glossaire

## L'essentiel en 3 lignes
- Les définitions sont **résumées** en mots simples ; le texte exact est dans la source indiquée.
- **[S1]** : CyberDico de l'ANSSI. **[S2]** : RFC 4949, glossaire de sécurité de l'IETF (document d'information, pas une norme).
- La colonne « Voir » renvoie à la fiche qui développe le sujet.

## Principes de sécurité
| Terme | Définition résumée | Source | Voir |
|---|---|---|---|
| **Authenticité** | L'information est bien attribuée à son véritable auteur. | [S1] | [[Signature_electronique]] |
| **Authentification** | Vérifier l'identité annoncée. S'identifier, c'est dire qui l'on est ; s'authentifier, c'est le prouver. | [S1] | [[Authentification_multifacteur]] |
| **Confidentialité** | Les données ne sont communiquées qu'à ceux qui sont autorisés à les connaître. | [S2] | [[Chiffrement_symetrique_et_asymetrique]] |
| **Disponibilité** | Un système ou une ressource est accessible et utilisable quand une personne autorisée en a besoin. | [S2] | [[Regle_3_2_1_et_sauvegardes_hors_ligne]] |
| **Intégrité** | Le système et les informations ne sont modifiés que par une action volontaire et légitime. | [S1] | [[Fonctions_de_hachage]] |
| **Moindre privilège** | Chacun (personne ou programme) reçoit uniquement les droits et ressources nécessaires à sa tâche. | [S2] | [[Moindre_privilege_et_separation_des_taches]] |
| **Résilience** | Capacité d'un système à résister à une panne ou à une cyberattaque, puis à revenir à un fonctionnement normal. | [S1] | [[Tests_de_restauration]] |

## Menaces et attaques
| Terme | Définition résumée | Source | Voir |
|---|---|---|---|
| **Cyberattaque** | Atteinte à un ou plusieurs systèmes informatiques dans un but malveillant. | [S1] | [[Gestion_d_un_incident]] |
| **Déni de service (DoS, DDoS)** | Action qui empêche ou limite fortement un système de rendre son service. DDoS désigne la forme distribuée. | [S1] | [[Pare_feu_principes_et_regles]] |
| **Hameçonnage** (*phishing*) | Tromperie qui imite un service légitime pour voler des identifiants ou des données bancaires. | [S1] | [[Sensibilisation_des_utilisateurs]] |
| **Porte dérobée** (*backdoor*) | Accès caché, logiciel ou matériel, qui permet de se connecter discrètement à une machine. | [S1] | [[EDR_et_antivirus]] |
| **Rançongiciel** (*ransomware*) | Programme malveillant qui vise à obtenir de la victime le paiement d'une rançon. | [S1] | [[Premiers_reflexes_rancongiciel]] |
| **Rootkit** | Programmes qui permettent de garder un contrôle illégitime d'un système en cachant leurs activités. | [S1] | [[Analyse_de_la_memoire_et_du_disque]] |
| **Ver** | Logiciel malveillant autonome qui se propage vers d'autres cibles pour s'y exécuter. | [S1] | [[Segmentation_et_zones]] |
| **Virus** | Programme qui cherche à se maintenir sur un système et, souvent, à en atteindre ou en parasiter d'autres ressources. | [S1] | [[EDR_et_antivirus]] |
| **Vulnérabilité** | Faille d'un logiciel, d'un système ou d'un matériel qu'un attaquant peut exploiter ; souvent corrigée par une mise à jour. | [S1] | [[Gestion_des_correctifs]] |
| **Jour zéro** (*zero-day*) | Vulnérabilité pas encore publiée ou pour laquelle aucun correctif n'existe. | [S1] | [[Gestion_des_correctifs]] |

## Défense et organisation
| Terme | Définition résumée | Source | Voir |
|---|---|---|---|
| **Audit** | Examen méthodique, indépendant et documenté pour mesurer si les exigences d'un référentiel sont respectées. | [S1] | [[ISO_IEC_27001_et_27002]] |
| **CERT / CSIRT** | Centre de réponse aux incidents cyber ; CSIRT est l'appellation privilégiée en Europe. | [S1] | [[Gestion_d_un_incident]] |
| **Homologation de sécurité** | Décision d'une autorité, prise avant la mise en service d'un système d'information. | [S1] | [[Politique_de_securite_PSSI]] |
| **IDS** | Logiciel ou matériel de détection d'intrusion : il capte puis analyse l'activité d'un système. | [S1] | [[SIEM_et_cas_d_usage]] |
| **Incident de sécurité** | Événement qui porte atteinte à la disponibilité, la confidentialité ou l'intégrité d'un bien. | [S1] | [[Gestion_d_un_incident]] |
| **Indicateur de compromission (IoC)** | Information technique (adresse, nom de site piégé…) qui aide à détecter et caractériser une attaque. | [S1] | [[SIEM_et_cas_d_usage]] |
| **Pare-feu** | Outil de filtrage qui protège une machine reliée à un réseau, contre des flux entrants et souvent sortants. | [S1] | [[Pare_feu_principes_et_regles]] |
| **PCA** | Procédures documentées pour maintenir ou rétablir l'activité à un niveau prévu après une perturbation. | [S1] | [[Tests_de_restauration]] |
| **PRA** | Procédures documentées pour rétablir puis reprendre les activités à l'aide de mesures temporaires. | [S1] | [[Tests_de_restauration]] |
| **Remédiation** | Reprendre le contrôle d'un système compromis et rétablir un fonctionnement suffisant. | [S1] | [[Gestion_d_un_incident]] |
| **Test d'intrusion** | Essai de codes d'exploitation sur un système pour savoir lesquels fonctionnent. Toujours avec autorisation écrite. | [S1] | [[Cadre_legal_et_autorisations]] |

## Techniques et réseaux
| Terme | Définition résumée | Source | Voir |
|---|---|---|---|
| **Chiffrement** | Transformation cryptographique de données qui produit un texte illisible sans la clé (cryptogramme). | [S1] | [[Chiffrement_symetrique_et_asymetrique]] |
| **Chiffrement symétrique** | La même clé sert à chiffrer et à déchiffrer. | [S1] | [[Chiffrement_symetrique_et_asymetrique]] |
| **Chiffrement asymétrique** | Deux clés distinctes et liées : une publique, une privée. | [S1] | [[Chiffrement_symetrique_et_asymetrique]] |
| **DNS** | Système qui fait correspondre les noms de domaine aux adresses numériques. | [S1] | [[DNS_et_sa_securite]] |
| **Fonction de hachage** | Fonction cryptographique qui transforme une donnée de taille quelconque en une empreinte de taille fixe. | [S1] | [[Fonctions_de_hachage]] |
| **Informatique en nuage** (*cloud*) | Accès par le réseau, à la demande, à des ressources informatiques partagées et configurables. | [S1] | [[Modele_de_responsabilite_partagee]] |
| **Port** | Numéro utilisé par TCP ou UDP pour désigner le service auquel un paquet est destiné. | [S1] | [[Ports_et_protocoles_courants]] |

## Sigles
| Sigle | Développement | Source | Voir |
|---|---|---|---|
| **AC / CA** | Autorité de certification (*Certification Authority*) | [S14] | [[PKI_infrastructure_de_gestion_de_cles]] |
| **ACME** | *Automatic Certificate Management Environment* : obtention automatique de certificats | [S12] | [[Automatisation_ACME]] |
| **AD** | *Active Directory*, l'annuaire de Microsoft | [S10] | [[Fondamentaux_Active_Directory]] |
| **AEAD** | *Authenticated Encryption with Associated Data* : chiffrement qui protège aussi l'intégrité | [S13] | [[Modes_de_chiffrement_et_AEAD]] |
| **ANSSI** | Agence nationale de la sécurité des systèmes d'information | [S1] | [[Guide_d_hygiene_ANSSI]] |
| **CRL** | *Certificate Revocation List* : liste des certificats révoqués | [S14] | [[Revocation_CRL_et_OCSP]] |
| **DHCP** | *Dynamic Host Configuration Protocol* | [S3] | [[DHCP]] |
| **DMZ** | Zone démilitarisée : réseau placé entre l'intérieur et l'extérieur | [S9] | [[Segmentation_et_zones]] |
| **EDR** | *Endpoint Detection and Response* | [S7] | [[EDR_et_antivirus]] |
| **MFA** | Authentification multifacteur | [S11] | [[Authentification_multifacteur]] |
| **NAT** | *Network Address Translation* : traduction d'adresses | [S4] | [[NAT]] |
| **OCSP** | *Online Certificate Status Protocol* : état d'un certificat en ligne | [S15] | [[Revocation_CRL_et_OCSP]] |
| **PKI / IGC** | Infrastructure de gestion de clés | [S1] | [[PKI_infrastructure_de_gestion_de_cles]] |
| **SIEM** | *Security Information and Event Management* | [S8] | [[SIEM_et_cas_d_usage]] |
| **TLS** | *Transport Layer Security* | [S5] | [[TLS_configuration_et_versions]] |
| **VLAN** | Réseau local virtuel | [S6] | [[VLAN_et_trunk_802_1Q]] |
| **VPN** | Réseau privé virtuel | [S1] | [[VPN_IPsec]] |

## Sources
- [S1] *CyberDico de l'ANSSI FR/EN*, ANSSI, édition 2024 (fichier daté du 15/07/2024) — https://messervices.cyber.gouv.fr/documents-guides/CyberDico_ANSSI_2024.pdf
- [S2] *RFC 4949, Internet Security Glossary, Version 2*, IETF, R. Shirey, août 2007 — https://www.rfc-editor.org/rfc/rfc4949.txt
- [S3] *RFC 2131 - Dynamic Host Configuration Protocol*, IETF, version Standards Track, 1997-03 — https://www.rfc-editor.org/rfc/rfc2131.txt
- [S4] *RFC 3022 - Traditional IP Network Address Translator*, IETF, version Informational, 2001-01 — https://www.rfc-editor.org/rfc/rfc3022.txt
- [S5] *RFC 8446 - The Transport Layer Security (TLS) Protocol Version 1.3*, IETF, version Standards Track, 2018-08 — https://www.rfc-editor.org/rfc/rfc8446.txt
- [S6] *RFC 5517 - Cisco Systems' Private VLANs*, IETF, version Informational, 2010-02 — https://www.rfc-editor.org/rfc/rfc5517.txt
- [S7] *Glossaire du CSRC : EDR*, NIST, version page consultée, 2026-12-26 — https://csrc.nist.gov/glossary/term/endpoint_detection_and_response
- [S8] *Glossaire du CSRC : SIEM*, NIST, version page consultée, 2026-12-26 — https://csrc.nist.gov/glossary/term/security_information_and_event_management
- [S9] *Glossaire du CSRC : DMZ*, NIST, version page consultée, 2026-12-26 — https://csrc.nist.gov/glossary/term/demilitarized_zone
- [S10] *Active Directory Domain Services overview*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview
- [S11] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
- [S12] *RFC 8555 - Automatic Certificate Management Environment (ACME)*, IETF, version Standards Track, 2019-03 — https://www.rfc-editor.org/rfc/rfc8555.txt
- [S13] *RFC 5116 - An Interface and Algorithms for Authenticated Encryption*, IETF, version Standards Track, 2008-01 — https://www.rfc-editor.org/rfc/rfc5116.txt
- [S14] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S15] *RFC 6960 - Online Certificate Status Protocol - OCSP*, IETF, version Standards Track, 2013-06 — https://www.rfc-editor.org/rfc/rfc6960.txt
