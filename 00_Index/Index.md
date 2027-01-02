---
titre: Index
domaine: 00_Index
niveau: Essentiel
public: débutant
statut: Brouillon
version: 0.1
date_verification: 2026-12-26
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Index de WerbSavoir

> Lire d'abord [[Niveaux_et_statuts]], puis [[Parcours_debutant]]. Vocabulaire : [[Glossaire]]. Liste des fiches prévues : [[Plan_du_recueil]].

| Domaine | Fiches rédigées | Vérifiées | À vérifier |
|---|---|---|---|
| Repères (glossaire, parcours) | 2 | 2 | 0 |
| Réseaux | 14 | 14 | 0 |
| Systèmes Linux, Windows et Active Directory | 21 | 17 | 4 |
| Scripts et code | 7 | 7 | 0 |
| Identités et accès | 8 | 8 | 0 |
| Sécurité web et API | 8 | 8 | 0 |
| Défense, détection et forensique | 15 | 15 | 0 |
| Sécurité offensive (laboratoire) | 8 | 8 | 0 |
| Cloud, conteneurs et VM | 15 | 15 | 0 |
| Cryptographie et PKI | 42 | 29 | 13 |
| Gouvernance et risques | 9 | 8 | 1 |
| Protocoles IT | 33 | 33 | 0 |
| Protocoles OT | 26 | 25 | 1 |
| Guides outils | 99 | 60 | 39 |
| Actifs industriels | 74 | 41 | 33 |
| Intelligence artificielle | 5 | 5 | 0 |
| Messagerie | 5 | 5 | 0 |
| Mobiles | 5 | 5 | 0 |
| Sécurité physique | 5 | 5 | 0 |

**Total : 399 fiches de contenu** (hors Index, Niveaux_et_statuts et Plan_du_recueil), dont 310 vérifiées et 89 à vérifier.

## Points « À VÉRIFIER »
| Fiches | Ce qui manque |
|---|---|
| [[Directive_NIS2]] | Loi française lue dans le texte définitif du Sénat ; version du Journal officiel non comparée ; décrets attendus |
| Les 7 fiches du sous-dossier `AD_CS` | Affirmations recoupées avec les sources ; commandes et écrans non essayés sur un Windows Server |
| [[LDAPS_sur_Active_Directory]] | En plus : prise en compte immédiate d'un nouveau certificat du magasin *Personnel* (la page de Microsoft se contredit) |
| [[Modeles_par_defaut_et_OID_AD_CS]] | En plus : liste des modèles publiés par défaut, sans source officielle retrouvée |
| [[Signer_des_scripts_PowerShell]] | Partie AD CS, GPO et statut `Valid` non essayés |
| [[Cycle_de_vie_des_certificats]], [[Renouveler_une_autorite_de_certification]], [[Revocation_CRL_et_OCSP]] | Commandes AD CS non essayées |
| [[Guide_Windows_Server_Core]] | Exercice 1 non exécuté (aucun Windows Server disponible) |
| [[Guide_Sysinternals]] | Exercice 1 non exécuté (licence à accepter, service à installer) ; blocage par Sysmon (événements 27 et 28 : deux pages de Microsoft divergent) ; liste des droits d'accès à `lsass` ; colonnes d'un vrai fichier `autorunsc -c` |
| [[Guide_OpenVAS_Greenbone]], [[Guide_Burp_Suite]] | Exercices non exécutés (volume du flux ; conditions de l'éditeur à accepter soi-même) |
| [[Guide_PingCastle]] | Exercice non exécuté (pas de domaine de test) |
| [[Guide_Autopsy]] | Partie graphique non exécutée (les commandes Sleuth Kit l'ont été) |
| [[Guide_pfSense_et_OPNsense]], [[Guide_Nessus]] | Exercices non exécutés (pare-feu virtuel à installer, licence nominative) |
| [[Guide_Splunk]] | Requêtes et exercice non exécutés (licence commerciale à accepter) |
| [[Guide_Microsoft_Sentinel]] | Requêtes et exercice non exécutés (abonnement Azure nécessaire) |
| [[Guide_RSAT]] | Commandes et exercice non exécutés (domaine Active Directory nécessaire) |
| [[Administrer_Active_Directory_en_PowerShell]], [[Integrer_une_machine_Windows_au_domaine]] | Cmdlets et paramètres vérifiés dans la doc Microsoft ; exemples non exécutés contre un domaine de production |
| [[Mettre_en_place_RDP_dans_Active_Directory]] | Procédure non rejouée sur un domaine, ni depuis un poste hors domaine (point 3.5) ; RDS (étape 5) et IPsec avec certificat non joués ; IPsec, stratégie d'authentification avec RDP ordinaire, taille de clé d'une carte virtuelle, libellés français de quelques écrans |
| [[Consoles_et_outils_d_administration_Windows]] | Consoles de serveur non ouvertes (pas de Windows Server ni de RSAT) ; noms `dhcpmgmt`, `gpme`, `ocsp`, `rrasmgmt`, `fsrm`, `adfs` et `schmmgmt` à confirmer ; consoles absentes de l'édition Famille ; quelques options |
| [[Guide_Centreon]] | Plateforme non installée : commandes, services et chemins des journaux non exécutés |
| [[Guide_Pare_feu_Windows]] | Exercice non exécuté en entier (création réelle de règles, journal, priorité du blocage) |
| [[Guide_KAPE]] | Outil non installé (licence à accepter) : commandes et exercice non exécutés |
| [[Guide_Vim]] | Fenêtres, onglets et récupération non essayés |
| [[Bash_processus_et_taches]] | Exécution par cron, minuteries systemd et limites de mémoire non essayées |
| [[Bash_variables_tests_boucles]] | Ancien Bash de macOS non essayé |
| [[Bash_redirections_et_tubes]] | Écriture avec `sudo tee` non essayée |
| [[Bash_cut_sort_uniq_tr]] | Versions BSD de macOS et deux commandes marquées ° non essayées |
| [[Bash_awk]] | Version BSD de macOS non essayée |
| [[Bash_find_et_xargs]] | macOS et BSD non essayés |
| [[PowerShell_erreurs_et_debogage]] | Débogueur et PSScriptAnalyzer non essayés |
| [[PowerShell_filtrer_trier_regrouper]] | `Out-GridView` et le filtre de `Get-ADUser` non essayés |
| [[PowerShell_fichiers_et_dossiers]] | PowerShell 7 sous Windows non essayé, et deux commandes marquées ° |
| [[PowerShell_CSV_JSON_XML]] | Comportement d'Excel (séparateur, marque d'encodage) non essayé |
| [[Bash_sed]] | Version macOS donnée d'après le manuel de FreeBSD |
| [[Bash_grep]] | Version macOS non essayée |
| [[Bash_cp_mv_rm]] | Commande `rename` et versions macOS non essayées |
| [[Bash_et_Zsh_les_bases]] | Raccourcis de l'historique non essayés au clavier |
| [[Catalogue_Outils_de_A_a_Z]] | Type et système à confirmer pour les outils non installés |
| [[Catalogue_Pentest_AD_et_mots_de_passe]] | Outils offensifs non exécutés ; traces et numéros d'événements à confirmer sur un domaine de test |
| [[Catalogue_Pentest_web_et_vulnerabilites]] | Seul `sslscan` a été exécuté ; systèmes pris en charge par les autres outils à confirmer |
| [[Catalogue_Pentest_reconnaissance]] | Seul Nmap a été exécuté ; systèmes pris en charge par les autres outils à confirmer |
| [[Catalogue_Reseau_et_diagnostic]] | Commandes marquées ° (modification du réseau, capture, Wi-Fi) non exécutées |
| [[Catalogue_Paquets_et_administration_distante]] | Commandes marquées ° (installation, DISM, gestion à distance entre deux Windows) non exécutées |
| [[Catalogue_Services_taches_journaux]] | Commandes marquées ° (création de services et de tâches sous Windows, export de journaux) non exécutées |
| [[Catalogue_Comptes_et_sessions]] | Commandes marquées ° (création de comptes sous Windows, domaine) non exécutées |
| [[Catalogue_Fichiers_disques_droits]] | Commandes marquées ° (partitions, formatage, `Set-Acl`, restauration de droits) non exécutées |
| [[Catalogue_Systeme_et_processus]] | Commandes marquées ° (arrêt par nom, priorité, redémarrage, `sudo` Windows) non exécutées |
| [[Modes_de_chiffrement_et_AEAD]] | Place d'Encrypt-then-MAC dans l'ISO/IEC 19772 (norme payante, non lue) |
| [[Ports_des_systemes_industriels]] | Ports FL-net et ROC Plus, et ports de constructeurs issus d'une liste de 2011 (ABB, Foxboro, Iconics, OSIsoft, Siemens Spectrum Power TG, SNC, Telvent) |
| [[Siemens_S7_300]] · [[Siemens_S7_400]] | Port de débogage JTAG |
| [[Siemens_S7_1200]] | Processeur, JTAG, envoi Syslog en G1 |
| [[Siemens_S7_1500]] | Processeur, JTAG, blocage après échecs, en-têtes web |
| [[Siemens_LOGO]] | Processeur, JTAG, deux attaques citées par des notes (leurres de 2017-2020, réseaux d'eau de 2021) |
| [[Siemens_S7_200]] · [[Siemens_S7_200_SMART]] | Processeur ; pour le SMART : version la plus récente, web des versions après V2.5, port 20547 |
| [[Siemens_WinAC]] | WinAC MP, date d'arrêt |
| [[Siemens_Vue_d_ensemble]] | Années de lancement de l'ET 200SP CPU et de WinAC |
| [[Schneider_Modicon_M221]] · [[Schneider_Modicon_M241]] · [[Schneider_Modicon_M258]] · [[Schneider_Modicon_M262]] | Port 20547 du M221 (absent des guides), anciens comptes par défaut, processeurs, HTTPS du M258 |
| [[Schneider_Modicon_M340]] · [[Schneider_Modicon_M580]] | Système du M340 ; pour le M580 : processeur, ancien compte par défaut, port 1881 |
| [[Schneider_Modicon_Momentum]] | État d'origine de FTP et TFTP, compte par défaut |
| [[Schneider_Modicon_Quantum]] · [[Schneider_Modicon_Premium]] · [[Schneider_TSX_Micro]] | Comptes d'origine, processeurs, système du Premium, port 20547 |
| [[Schneider_Vue_d_ensemble]] | Années de lancement du TSX Micro, du MC80, du M258 et du Zelio |
| [[Rockwell_PLC5]] · [[Rockwell_SLC500]] | Processeur, fermeture du web et de SNMP ; pour le SLC : mot de passe du programme ; pour le PLC-5 : contrôle du micrologiciel |
| [[Rockwell_MicroLogix_1100]] · [[Rockwell_MicroLogix_1400]] · [[Rockwell_MicroLogix_1500]] | Processeur, authentification du web, statut des 1100 et 1400, Modbus du 1100, bit de refus des connexions du 1400 |
| [[Rockwell_Micro820]] · [[Rockwell_Micro850]] · [[Rockwell_Micro870]] | Processeur seulement |
| [[Rockwell_CompactLogix_5370]] · [[Rockwell_CompactLogix_5380]] · [[Rockwell_ControlLogix_5570]] · [[Rockwell_ControlLogix_5580]] | Web, HTTPS et SNMP d'origine, processeur, composants de CIP Security, module HSM : les manuels de Rockwell refusent l'ouverture automatique |
| [[Rockwell_Vue_d_ensemble]] | Statut du MicroLogix 1100 |

## Systèmes Linux et Windows, par thème
- **Durcir Linux** : [[Durcissement_d_un_serveur_Linux]] · [[SSH_securise]] · [[Systemd_durcissement_des_services]] · [[SELinux]] · [[AppArmor]]
- **Durcir Windows** : [[Durcissement_d_un_poste_Windows]] · [[Comptes_locaux_et_LAPS]] · [[GPO_de_securite]]
- **Administrer Windows** : [[Consoles_et_outils_d_administration_Windows]] · [[Guide_RSAT]] · [[Guide_PowerShell]]
- **Chiffrer les disques** : [[LUKS_chiffrement_de_disque]] · [[BitLocker]]
- **Active Directory** : [[Fondamentaux_Active_Directory]] · [[Modele_d_administration_en_niveaux]] · [[Attaques_courantes_Active_Directory]] · [[Integrer_une_machine_Windows_au_domaine]] · [[Administrer_Active_Directory_en_PowerShell]] · [[Mettre_en_place_RDP_dans_Active_Directory]]
- **Journaux et mises à jour** : [[Journalisation_Linux]] · [[Journaux_d_evenements_Windows]] · [[Gestion_des_correctifs]] · [[Fin_de_support_et_obsolescence]]

## Défense et réponse à incident, par thème
- **Réagir** : [[Premiers_reflexes_rancongiciel]] · [[Gestion_d_un_incident]] · [[Repondre_a_un_rancongiciel]] · [[Compte_compromis]] · [[Hameconnage_traiter_un_signalement]] · [[Fuite_de_donnees]]
- **Détecter** : [[Journalisation_et_centralisation]] · [[SIEM_et_cas_d_usage]] · [[Regles_Sigma]] · [[EDR_et_antivirus]] · [[MITRE_ATT_CK]]
- **Enquêter** : [[Preservation_des_preuves]] · [[Analyse_de_la_memoire_et_du_disque]]
- **Restaurer** : [[Regle_3_2_1_et_sauvegardes_hors_ligne]] · [[Tests_de_restauration]]

## Cloud, conteneurs et VM, par thème
- **Comparer et choisir** : [[Panorama_conteneurs_et_VM]] · [[Niveaux_d_isolation]]
- **Conteneurs** : [[LXC_LXD_Incus]] · [[Docker_bonnes_pratiques]] · [[Securite_des_images_et_du_registre]]
- **Kubernetes** : [[Kubernetes_fondamentaux_de_securite]] · [[Kubernetes_durcissement_du_cluster]] · [[Kubernetes_RBAC_et_comptes_de_service]] · [[Kubernetes_politiques_reseau]]
- **Machines virtuelles** : [[Durcissement_d_une_VM]] · [[Securite_des_hyperviseurs]]
- **Cloud** : [[Identites_et_acces_dans_le_cloud]] · [[Journaux_du_cloud]] · [[Modele_de_responsabilite_partagee]] · [[SecNumCloud_a_quoi_ca_sert]]

## Intelligence artificielle, par thème
- **Applications et agents** : [[Fonctionnement_d_un_LLM]] · [[Injection_d_instructions]] · [[Securiser_un_RAG]] · [[Agents_et_outils_connectes]]
- **Usages** : [[Utiliser_l_IA_au_travail]]

## Messagerie, par thème
- **Authentification du domaine** : [[SPF_autoriser_les_serveurs]] · [[DKIM_signer_les_messages]] · [[DMARC_deployer_jusqu_au_rejet]]
- **Serveurs** : [[Durcir_Exchange_Online]] · [[Durcir_Postfix]]
- **Protocoles** : [[SMTP_fonctionnement]] · [[SMTP_securite]] · [[IMAP_et_POP3]]

## Mobiles, par thème
- **Systèmes** : [[Securite_d_Android]] · [[Securite_d_iOS_et_iPadOS]]
- **Gestion** : [[Gerer_une_flotte_MDM]] · [[Telephone_personnel_au_travail]]
- **Usages** : [[Telephone_perdu_vole_ou_espionne]]

## Sécurité physique, par thème
- **Accès** : [[Zones_et_controle_d_acces]] · [[Badges_et_lecteurs]] · [[Videosurveillance_securite_et_droit]]
- **Locaux et supports** : [[Salle_serveur_energie_climatisation_incendie]] · [[Supports_amovibles_et_mise_au_rebut]]

## Protocoles, par sous-menu
- **IT, vue d'ensemble** : [[Comparatif_des_protocoles_IT]]
- **IT, réseau et routage** : [[ARP_et_ICMP]] · [[OSPF]] · [[BGP]]
- **IT, infrastructure** : [[DNS_fonctionnement]] · [[DNS_et_sa_securite]] · [[DHCP]] · [[NTP_synchronisation_horaire]] · [[SNMP_fonctionnement]] · [[SNMP_securite]] · [[Syslog]]
- **IT, annuaire et authentification** : [[LDAP_fonctionnement]] · [[LDAP_securite]] · [[RADIUS]] · [[TACACS]]
- **IT, administration distante** : [[SSH_fonctionnement]] · [[SSH_securite]] · [[RDP_fonctionnement]] · [[RDP_securite]] · [[WinRM]]
- **IT, communication entre applications** : [[DCOM_fonctionnement]] · [[DCOM_securite_et_evolutions]] · [[DCOM_certificats_et_migration]]
- **IT, fichiers** : [[SMB_fonctionnement]] · [[SMB_securite]] · [[NFS]] · [[FTP_FTPS_et_SFTP]]
- **IT, web, messagerie et voix** : [[HTTP_fonctionnement]] · [[HTTP_securite]] · [[SMTP_fonctionnement]] · [[SMTP_securite]] · [[IMAP_et_POP3]] · [[SIP_et_RTP]]
- **IT, fiches existantes dans d'autres domaines** : [[SSH_securise]] · [[Kerberos_et_NTLM]] · [[TLS_configuration_et_versions]] · [[LDAPS_sur_Active_Directory]] · [[VPN_IPsec]] · [[Wi_Fi_WPA2_WPA3_802_1X]] · [[VLAN_et_trunk_802_1Q]]
- **OT, vue d'ensemble** : [[Comparatif_des_protocoles_OT]] · [[Analyser_le_trafic_OT_avec_Wireshark]] · [[Liaisons_serie_RS232_RS422_RS485_UART]] · [[Ports_des_systemes_industriels]]
- **OT, Modbus** : [[Modbus_fonctionnement]] · [[Modbus_securite]]
- **OT, S7comm** : [[S7comm_fonctionnement]] · [[S7comm_securite]]
- **OT, PROFINET** : [[PROFINET_fonctionnement]] · [[PROFINET_securite]]
- **OT, OPC UA** : [[OPC_UA_fonctionnement]] · [[OPC_UA_securite]]
- **OT, autres protocoles de terrain** : [[PROFIBUS]] · [[EtherNet_IP_et_CIP]] · [[EtherCAT]] · [[CAN_et_CANopen]] · [[Autres_protocoles_constructeurs]]
- **OT, supervision et échanges** : [[OPC_Classic]] · [[MQTT]]
- **OT, énergie** : [[IEC_104_fonctionnement]] · [[IEC_104_securite]] · [[DNP3]] · [[IEC_61850_fonctionnement]] · [[IEC_61850_securite]]
- **OT, bâtiment** : [[BACnet]] · [[KNX]]

## Actifs industriels, par thème
- **Vue d'ensemble** : [[Panorama_des_actifs_industriels]] · [[Durcir_un_automate]] · [[Attaques_sur_les_automates_et_lecons]]
- **Automates Siemens** : [[Siemens_Vue_d_ensemble]] · [[Siemens_LOGO]] · [[Siemens_S7_200]] · [[Siemens_S7_200_SMART]] · [[Siemens_S7_300]] · [[Siemens_S7_400]] · [[Siemens_S7_1200]] · [[Siemens_S7_1500]] · [[Siemens_ET_200SP_CPU]] · [[Siemens_ET_200SP_IM_155_6]] · [[Siemens_ET_200SP_Open_Controller]] · [[Siemens_Software_Controller]] · [[Siemens_Drive_Controller]] · [[Siemens_WinAC]]
- **Automates Schneider** : [[Schneider_Vue_d_ensemble]] · [[Schneider_Zelio_Logic]] · [[Schneider_Modicon_M221]] · [[Schneider_Modicon_M241]] · [[Schneider_Modicon_M251]] · [[Schneider_Modicon_M258]] · [[Schneider_Modicon_M262]] · [[Schneider_Modicon_M340]] · [[Schneider_Modicon_M580]] · [[Schneider_M580_durcissement]] · [[Schneider_Modicon_MC80]] · [[Schneider_Modicon_Momentum]] · [[Schneider_Modicon_Quantum]] · [[Schneider_Modicon_Premium]] · [[Schneider_TSX_Micro]]
- **Automates Rockwell** : [[Rockwell_Vue_d_ensemble]] · [[Rockwell_PLC5]] · [[Rockwell_SLC500]] · [[Rockwell_MicroLogix_1100]] · [[Rockwell_MicroLogix_1400]] · [[Rockwell_MicroLogix_1500]] · [[Rockwell_Micro820]] · [[Rockwell_Micro850]] · [[Rockwell_Micro870]] · [[Rockwell_CompactLogix_5370]] · [[Rockwell_CompactLogix_5380]] · [[Rockwell_ControlLogix_5570]] · [[Rockwell_ControlLogix_5580]]
- **Attaques, par date** : [[Attaque_Maroochy_2000]] · [[Attaque_Stuxnet]] · [[Attaque_Havex_Dragonfly]] · [[Attaque_Acierie_allemande_2014]] · [[Attaque_Ukraine_2015_BlackEnergy]] · [[Attaque_Industroyer]] · [[Attaque_WannaCry_et_industrie]] · [[Attaque_NotPetya]] · [[Attaque_TRITON]] · [[Attaque_LockerGoga_Norsk_Hydro]] · [[Attaque_EKANS_Snake]] · [[Attaque_Oldsmar_2021]] · [[Attaque_Colonial_Pipeline]] · [[Attaque_AcidRain_KA_SAT]] · [[Attaque_Industroyer2]] · [[Attaque_INCONTROLLER_PIPEDREAM]] · [[Attaque_Ukraine_2022_MicroSCADA]] · [[Attaque_Danemark_2023]] · [[Attaque_Unitronics_CyberAv3ngers]] · [[Attaque_Volt_Typhoon]] · [[Attaque_FrostyGoop]] · [[Attaque_Fuxnet]] · [[Attaque_Pologne_2025]] · [[Attaque_Automates_AA26_097A]] · [[Attaque_Siemens_S7_AA26_231A]]
- **Sûreté et robots** : [[Automates_de_securite_SIS]] · [[Robots_industriels]]
- **Supervision et postes** : [[IHM_SCADA_et_historisation]] · [[Stations_d_ingenierie]]

## Guides outils, par usage
- **Analyse reseau** : [[Guide_Wireshark]] · [[Guide_TShark]] · [[Guide_tcpdump]] · [[Guide_Zeek]] · [[Guide_iperf3]]
- **Analyse reseau › Wireshark OT** : [[Wireshark_OT_profil_et_methode]] · [[Wireshark_Modbus]] · [[Wireshark_S7comm]] · [[Wireshark_EtherNet_IP_et_CIP]] · [[Wireshark_DNP3]] · [[Wireshark_PROFINET]] · [[Wireshark_IEC_104]] · [[Wireshark_IEC_61850]] · [[Wireshark_BACnet]] · [[Wireshark_OPC_UA]] · [[Wireshark_EtherCAT]] · [[Wireshark_MQTT]] · [[Wireshark_FINS]] · [[Wireshark_HART_IP]]
- **Decouverte et diagnostic** : [[Guide_Nmap]] · [[Guide_nslookup_et_dig]] · [[Guide_commandes_reseau]] · [[Guide_curl]] · [[Guide_netcat]] · [[Guide_MTR]]
- **SIEM et journaux** : [[Guide_Wazuh]] · [[Guide_Elastic_et_Kibana]] · [[Guide_Splunk]] · [[Guide_Graylog]] · [[Guide_Microsoft_Sentinel]]
- **Detection IDS IPS** : [[Guide_Suricata]] · [[Guide_Snort]] · [[Guide_YARA]] · [[Guide_Fail2ban]] · [[Guide_CrowdSec]]
- **Administration** : [[Guide_OpenSSH]] · [[Guide_PowerShell]] · [[Guide_Sysinternals]] · [[Guide_Git]] · [[Guide_Docker]] · [[Guide_Windows_Server_Core]] · [[Guide_Ansible]] · [[Guide_tmux]] · [[Guide_PuTTY]] · [[Guide_WinSCP]] · [[Guide_RSAT]]
- **Supervision** : [[Guide_Zabbix]] · [[Guide_Prometheus]] · [[Guide_Grafana]] · [[Guide_Centreon]] · [[Guide_GLPI]]
- **Pare feu** : [[Guide_nftables_et_iptables]] · [[Guide_pfSense_et_OPNsense]] · [[Guide_UFW]] · [[Guide_Pare_feu_Windows]]
- **Vulnerabilites et audit** : [[Guide_Nessus]] · [[Guide_OpenVAS_Greenbone]] · [[Guide_PingCastle]] · [[Guide_Lynis]] · [[Guide_Trivy]] · [[Guide_BloodHound]]
- **Forensique** : [[Guide_Volatility_3]] · [[Guide_Autopsy]] · [[Guide_KAPE]] · [[Guide_Velociraptor]] · [[Guide_CyberChef]]
- **Web et tests en lab** : [[Guide_Burp_Suite]] · [[Guide_OWASP_ZAP]]
- **Cryptographie et secrets** : [[Guide_KeePassXC]] · [[Guide_GnuPG]] · [[Guide_Vault]]
- **Catalogue Windows et Linux** : [[Catalogue_Systeme_et_processus]] · [[Catalogue_Fichiers_disques_droits]] · [[Catalogue_Comptes_et_sessions]] · [[Catalogue_Services_taches_journaux]] · [[Catalogue_Paquets_et_administration_distante]] · [[Catalogue_Reseau_et_diagnostic]] · [[Catalogue_Pentest_reconnaissance]] · [[Catalogue_Pentest_web_et_vulnerabilites]] · [[Catalogue_Pentest_AD_et_mots_de_passe]] · [[Catalogue_Outils_de_A_a_Z]]
- **Bash et Zsh** : [[Bash_et_Zsh_les_bases]] · [[Bash_cp_mv_rm]] · [[Bash_grep]] · [[Bash_sed]] · [[Bash_find_et_xargs]] · [[Bash_awk]] · [[Bash_cut_sort_uniq_tr]] · [[Bash_redirections_et_tubes]] · [[Bash_variables_tests_boucles]] · [[Bash_processus_et_taches]]
- **PowerShell en detail** : [[PowerShell_pipeline_et_objets]] · [[PowerShell_fichiers_et_dossiers]] · [[PowerShell_texte_et_expressions_regulieres]] · [[PowerShell_CSV_JSON_XML]] · [[PowerShell_filtrer_trier_regrouper]] · [[PowerShell_variables_boucles_fonctions]] · [[PowerShell_erreurs_et_debogage]]
- **Vim** : [[Guide_Vim]]

## Cryptographie et PKI, par thème
- **Fondamentaux** : [[Principes_fondamentaux_de_la_cryptographie]] · [[Chiffrement_symetrique_et_asymetrique]] · [[Fonctions_de_hachage]] · [[Signature_electronique]] · [[Generation_d_alea]] · [[Modes_de_chiffrement_et_AEAD]] · [[MAC_et_derivation_de_cles]] · [[Echange_de_cles_et_confidentialite_persistante]] · [[Protocoles_cryptographiques]] · [[Attaques_celebres_et_lecons]]
- **Recommandations** : [[Tailles_de_cles_et_algorithmes]] · [[Cryptographie_post_quantique]] · [[Algorithmes_obsoletes_et_audit_cryptographique]] · [[Protection_et_rotation_des_cles]] · [[Chiffrement_des_donnees_au_repos]] · [[OpenPGP_avec_GnuPG]]
- **PKI** : [[PKI_infrastructure_de_gestion_de_cles]] · [[Cycle_de_vie_des_certificats]] · [[Certificat_X509_et_chaine_de_confiance]] · [[Formats_de_certificats_et_conversions]] · [[Monter_une_PKI_avec_OpenSSL]] · [[Revocation_CRL_et_OCSP]] · [[Automatisation_ACME]] · [[Authentification_mutuelle_TLS]] · [[Depannage_des_certificats]] · [[Certificats_en_environnement_industriel]] · [[Renouveler_une_autorite_de_certification]] · [[Types_de_certificats_et_usages]] · [[Magasins_de_confiance_par_systeme]] · [[Creer_un_certificat_selon_l_outil]] · [[Aide_memoire_OpenSSL]]
- **AD_CS** : [[Architecture_et_installation_AD_CS]] · [[Modeles_et_inscription_automatique_AD_CS]] · [[Durcissement_AD_CS]] · [[Exploitation_et_sauvegarde_AD_CS]] · [[LDAPS_sur_Active_Directory]] · [[Modeles_par_defaut_et_OID_AD_CS]] · [[Certificats_RDP_et_802_1X_avec_AD_CS]] · [[Racine_OpenSSL_hors_ligne_et_AD_CS]]
- **Signature** : [[Signature_de_code_et_horodatage]] · [[Signer_des_scripts_PowerShell]] · [[Signer_sous_Linux_Git_et_conteneurs]]
