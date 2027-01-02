---
titre: Plan du recueil
domaine: 00_Index
niveau: Essentiel
public: débutant
statut: À VALIDER
version: 0.1
date_verification: 2026-12-26
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Plan du recueil

> Étape 1 de la méthode : arborescence et liste des fiches. **Aucune fiche n'est rédigée avant validation.** Ensuite, un dossier à la fois, 5 fiches au plus par lot.

Légende : niveau d'exigence **E** Essentiel · **R** Renforcé · **É** Élevé ; public **D** débutant · **T** technicien · **X** expert.

## 00_Index
| Fiche | Objet |
|---|---|
| `Index.md` | Sommaire général, fiches par domaine, par niveau et par statut |
| `Niveaux_et_statuts.md` | Échelle Essentiel / Renforcé / Élevé, publics, statuts, règles de fiabilité |
| `Glossaire.md` | Termes et sigles (renvois vers les fiches) |
| `Parcours_debutant.md` | Ordre de lecture conseillé pour débuter |

## 01_Reseaux
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Fondamentaux` | Modèle OSI et TCP/IP · Adressage IPv4 et sous-réseaux · IPv6 : bases et sécurité · Ports et protocoles courants | E | D |
| `Commutation` | VLAN et trunk 802.1Q · Sécurité des switchs (port security, DHCP snooping, ARP inspection) · Spanning Tree : risques | E–R | T |
| `Routage_filtrage` | Pare-feu : principes et règles · NAT · Segmentation et zones (DMZ, zones et conduits IEC 62443) | E–R | T |
| `Acces_distant` | VPN IPsec · VPN TLS · Bastion d'administration | R | T |
| `Sans_fil` | Wi-Fi : WPA2 / WPA3, 802.1X | E–R | T |

## 02_Systemes_Linux_Windows_AD
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Windows` | Durcissement d'un poste Windows · Comptes locaux et LAPS · Journaux d'événements utiles | E–R | T |
| `Linux` | Durcissement d'un serveur Linux · SSH sécurisé · Journalisation (journald, auditd) | E–R | T |
| `Active_Directory` | Fondamentaux de l'AD · Modèle d'administration en niveaux (tiering) · GPO de sécurité · Attaques courantes sur l'AD | R–É | T–X |
| `Mises_a_jour` | Gestion des correctifs · Fin de support et obsolescence | E | D–T |

**Ajouts du 2026-12-27**, à la demande de l'utilisateur (fiches SAV-02-013 à SAV-02-017) :

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Linux` | SELinux · AppArmor · systemd : enfermer un service · LUKS : chiffrer un disque | R–É | T |
| `Windows` | BitLocker : chiffrer et récupérer un poste | R | T |

**Complément du 2027-01-02** (fiches SAV-02-018 à SAV-02-021) :

| Sous-dossier | Fiche ajoutée | Niv. | Public |
|---|---|---|---|
| `Active_Directory` | Intégrer une machine Windows au domaine - réseau et jonction en PowerShell | E | T |
| `Active_Directory` | Administrer Active Directory en PowerShell - commandes essentielles | E | T |
| `Active_Directory` | Mettre en place RDP dans Active Directory - quatre niveaux de sécurité | R | T |
| `Windows` | Consoles et outils d'administration de Windows - noms de fichiers (.msc, .cpl, .exe) | E | T |

## 03_Scripts_et_code
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `PowerShell` | Bases de PowerShell pour l'administration · Sécurité de PowerShell (journalisation, modes) | E–R | T |
| `Bash_Python` | Bases de Bash · Python pour l'automatisation | E | T |
| `Developpement_sur` | Gestion des secrets dans le code · Dépendances et chaîne d'approvisionnement logicielle · Revue de code sécurité | R | T–X |

## 04_Identites_et_acces
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Authentification` | Mots de passe et phrases de passe · Authentification multifacteur · Gestionnaire de mots de passe | E | D |
| `Autorisation` | Moindre privilège et séparation des tâches · Comptes à privilèges · Revue des droits | E–R | T |
| `Federation` | SSO, SAML et OpenID Connect · Kerberos et NTLM | R | T–X |

## 05_Securite_web_API
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Web` | OWASP Top 10 (vue d'ensemble) · Injections (SQL, commandes) · XSS et CSP · Sessions et cookies | E–R | T |
| `TLS` | TLS : configuration et versions · Certificats côté serveur | E–R | T |
| `API` | OWASP API Security Top 10 · Authentification des API (jetons, OAuth 2.0) | R | T–X |

## 06_Defense_detection_forensique
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Detection` | Journalisation et centralisation des journaux · SIEM et cas d'usage · EDR et antivirus | R | T |
| `Reponse` | Gestion d'un incident : les étapes · Premiers réflexes face à un rançongiciel | E | D–T |
| `Forensique` | Préservation des preuves · Analyse de la mémoire et du disque : principes | R–É | X |
| `Sauvegardes` | Règle 3-2-1 et sauvegardes hors ligne · Tests de restauration | E | D–T |
| `Referentiels` | MITRE ATT&CK : utiliser la matrice | R | T |

**Ajouts du 2026-12-27**, à la demande de l'utilisateur (fiches SAV-06-011 à SAV-06-015) :

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Reponse` | Répondre à un rançongiciel, pas à pas · Compte compromis · Hameçonnage : traiter un signalement · Fuite de données | R | T |
| `Detection` | Règles Sigma : écrire, tester, convertir | R | T |

## 07_Securite_offensive_lab
> **Cadre** : uniquement en laboratoire isolé, sur des systèmes dont vous avez l'autorisation écrite. Accéder ou se maintenir sans droit dans un système est puni (Code pénal, art. 323-1 et suivants).

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Cadre` | Cadre légal et autorisations · Monter un laboratoire isolé | E | D–T |
| `Methode` | Déroulé d'un test d'intrusion · Reconnaissance et cartographie (lab) · Rédiger un rapport de test | R | T–X |
| `Exercices` | Exploitation d'une vulnérabilité connue en lab · Élévation de privilèges en lab | É | X |
| `Acces` | Se connecter à une cible - SSH, RDP, WinRM, VNC (lab) | R | T |

## 08_Cloud_conteneurs_VM
> Section renommée et complétée le 26/12/2026 à la demande de l'utilisateur (sous-dossier `Virtualisation`, LXC/LXD/Incus, Podman).

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Cloud` | Modèle de responsabilité partagée · Identités et accès dans le cloud · SecNumCloud : à quoi ça sert | R | T |
| `Virtualisation` | Panorama des conteneurs et des VM · Niveaux d'isolation · Durcissement d'une VM · Sécurité des hyperviseurs | E–É | T |
| `Conteneurs` | LXC, LXD et Incus · Docker et Podman : bonnes pratiques et durcissement · Kubernetes : fondamentaux de sécurité | R–É | T–X |

**Ajouts du 2026-12-27**, à la demande de l'utilisateur (fiches SAV-08-011 à SAV-08-015) :

| Sous-dossier | Fiches ajoutées | Niv. | Public |
|---|---|---|---|
| `Conteneurs` | Kubernetes, durcissement du cluster · Kubernetes, RBAC et comptes de service · Kubernetes, politiques réseau · Sécurité des images et du registre | R–É | T–X |
| `Cloud` | Journaux du cloud (AWS, Azure, Google Cloud) | R | T |

## 09_Cryptographie_PKI
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Fondamentaux` | Chiffrement symétrique et asymétrique · Fonctions de hachage · Signature électronique | E | D–T |
| `Recommandations` | Tailles de clés et algorithmes recommandés (dont avis ANSSI du 18/12/2026 — **À VÉRIFIER**) · Cryptographie post-quantique : où en est-on | R | T–X |
| `PKI` | Infrastructure de gestion de clés (PKI) · Cycle de vie des certificats | R | T |

**Ajouts du 2026-12-26**, à la demande de l'utilisateur (fiches SAV-09-008 à SAV-09-030) :

| Sous-dossier | Fiches ajoutées | Niv. | Public |
|---|---|---|---|
| `Fondamentaux` | Génération d'aléa · Modes de chiffrement et AEAD · MAC et dérivation de clés · Échange de clés et confidentialité persistante | E–R | T |
| `Recommandations` | Algorithmes obsolètes et audit · Protection et rotation des clés · Chiffrement des données au repos · OpenPGP avec GnuPG | E–R | T |
| `PKI` | Certificat X.509 et chaîne de confiance · Formats et conversions · Monter une PKI avec OpenSSL · Révocation (CRL, OCSP) · Automatisation ACME · Authentification mutuelle TLS · Dépannage · Certificats en environnement industriel | E–R | T |
| `AD_CS` | Architecture et installation · Modèles et inscription automatique · Durcissement · Exploitation et sauvegarde · LDAPS sur Active Directory | E–É | T–X |
| `Signature` | Signature de code et horodatage · Signer des scripts PowerShell | R | T |

**Compléments du 2026-12-26** (fiches SAV-09-031 à SAV-09-041), pour les sujets absents des fiches existantes :

| Sous-dossier | Fiches ajoutées | Niv. | Public |
|---|---|---|---|
| `Fondamentaux` | Principes fondamentaux · Protocoles cryptographiques · Attaques célèbres et leçons | E–R | D–T |
| `PKI` | Types de certificats et usages · Magasins de confiance par système · Créer un certificat selon l'outil · Aide-mémoire OpenSSL · Renouveler une autorité de certification | E–É | T–X |
| `AD_CS` | Modèles par défaut et OID · Certificats RDP et 802.1X | R | T–X |
| `Signature` | Signer sous Linux, dans Git et pour les conteneurs | R | T |

**Complément du 2026-12-31** (fiche SAV-09-042) :

| Sous-dossier | Fiche ajoutée | Niv. | Public |
|---|---|---|---|
| `AD_CS` | AD CS avec une racine OpenSSL hors ligne (racine Linux hors ligne qui signe l'AC d'émission d'entreprise) | R | T |

## 10_Gouvernance_risques
| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Cadres` | ISO/IEC 27001 et 27002 · Directive NIS2 · IEC 62443 pour l'industriel | E | D–T |
| `Risques` | EBIOS Risk Manager : principes · Appréciation des risques : vocabulaire | E–R | T |
| `Pratiques` | Guide d'hygiène informatique de l'ANSSI · Politique de sécurité (PSSI) · Sensibilisation des utilisateurs · Gestion des fournisseurs | E | D–T |

## 11_Protocoles_IT
> Section ajoutée le 26/12/2026 à la demande de l'utilisateur : un sous-menu par protocole. DNS, DHCP et NTP viennent de `01_Reseaux/Services`. Deux fiches (fonctionnement, sécurité) pour les protocoles marqués **×2**.

| Sous-dossier | Protocoles | Niv. | Public |
|---|---|---|---|
| `Vue_d_ensemble` | Comparatif des protocoles IT | E | D |
| `Reseau_et_routage` | ARP et ICMP · OSPF · BGP | E–R | T |
| `Infrastructure` | DNS **×2** · DHCP · NTP · SNMP **×2** · Syslog | E–R | T |
| `Annuaire_authentification` | LDAP **×2** · RADIUS · TACACS+ | R | T |
| `Administration_distante` | SSH **×2** · RDP **×2** · WinRM | R | T |
| `Communication_entre_applications` | DCOM **×3** | R | T–X |
| `Fichiers` | SMB **×2** · NFS · FTP, FTPS et SFTP | R | T |
| `Web_messagerie_voix` | HTTP **×2** · SMTP **×2** · IMAP et POP3 · SIP et RTP | E–R | T |

## 12_Protocoles_OT
> Section ajoutée le 26/12/2026 à la demande de l'utilisateur : un sous-menu par protocole.

| Sous-dossier | Protocoles | Niv. | Public |
|---|---|---|---|
| `Vue_d_ensemble` | Comparatif des protocoles OT · Liaisons série (RS-232, RS-422, RS-485, UART) · Analyser le trafic OT avec Wireshark · Ports des systèmes industriels (ajoutée le 29/12/2026) | E–R | D–T |
| `Terrain_et_automates` | Modbus **×2** · S7comm **×2** · PROFINET **×2** · PROFIBUS · EtherNet/IP (CIP) · EtherCAT · CAN et CANopen · Autres protocoles constructeurs (HART-IP, FINS, MELSEC, CODESYS, GE-SRTP, Niagara Fox) | E–R | T |
| `Supervision_et_echanges` | OPC UA **×2** · OPC Classic · MQTT | R | T |
| `Energie` | IEC 60870-5-104 **×2** · DNP3 · IEC 61850 **×2** | R–É | T–X |
| `Batiment` | BACnet · KNX | R | T |

## 13_Guides_outils
> Section ajoutée le 26/12/2026 à la demande de l'utilisateur : un guide par outil, avec aide-mémoire et exemples de requêtes. La première vague (27 guides) est à rédiger d'abord. État au 27/12/2026 : première vague rédigée ; deuxième vague commencée (Zeek, iperf3, curl, netcat, MTR, YARA, Fail2ban, CrowdSec, Graylog, Microsoft Sentinel, Ansible, tmux, PuTTY, WinSCP, RSAT, Prometheus, Grafana, Centreon, GLPI, UFW, Pare-feu Windows, Lynis, Trivy, BloodHound, KAPE, Velociraptor, CyberChef, GnuPG, Vault).

| Sous-dossier | Première vague | Ensuite |
|---|---|---|
| `Analyse_reseau` | Wireshark · TShark · tcpdump | Zeek · iperf3 |
| `Decouverte_et_diagnostic` | Nmap · nslookup et dig · Commandes réseau Windows et Linux | curl · netcat · MTR |
| `Analyse_reseau/Wireshark_OT` (ajouté le 29/12/2026) | Profil et méthode · Modbus · S7comm · EtherNet/IP et CIP · DNP3 · PROFINET · IEC 104 · IEC 61850 · BACnet · OPC UA · EtherCAT · MQTT · FINS · HART-IP | — |
| `SIEM_et_journaux` | Wazuh · Elastic et Kibana · Splunk | Graylog · Microsoft Sentinel · Sigma |
| `Detection_IDS_IPS` | Suricata · Snort | YARA · CrowdSec · Fail2ban |
| `Administration` | OpenSSH · PowerShell · Sysinternals · Git · Docker · Windows Server Core | Ansible · tmux · PuTTY et WinSCP · RSAT |
| `Supervision` | Zabbix | Grafana et Prometheus · Centreon · GLPI |
| `Pare_feu` | nftables et iptables · pfSense et OPNsense | UFW · Pare-feu Windows |
| `Vulnerabilites_et_audit` | Nessus · OpenVAS (Greenbone) · PingCastle | Lynis · Trivy · BloodHound |
| `Forensique` | Volatility 3 · Autopsy | KAPE · Velociraptor · CyberChef |
| `Web_et_tests_en_lab` | Burp Suite · OWASP ZAP | Metasploit · Hashcat (cadre légal rappelé, laboratoire isolé) |
| `Cryptographie_et_secrets` | KeePassXC | GnuPG · Vault |
| `Catalogue_Windows_et_Linux` (ajouté le 29/12/2026) | CMD, PowerShell et Linux côte à côte : Système et processus · Fichiers, disques et droits · Comptes et sessions · Services, tâches et journaux · Paquets et administration à distance · Réseau et diagnostic · Pentest (3 fiches, cadre légal rappelé) · Table des outils de A à Z | — |
| `Bash_et_Zsh` (ajouté le 29/12/2026) | Bases et différences · cp, mv, rm · grep · sed · find et xargs · awk · cut, sort, uniq, tr · Redirections et tubes · Variables, tests et boucles · Processus et tâches | — |
| `PowerShell_en_detail` (ajouté le 29/12/2026) | Pipeline et objets · Fichiers et dossiers · Texte et expressions régulières · CSV, JSON, XML · Filtrer, trier, regrouper · Variables, boucles et fonctions · Erreurs et débogage | — |
| `Vim` (ajouté le 29/12/2026) | Vim | — |

## 14_Actifs_industriels
> Section ajoutée le 26/12/2026 à la demande de l'utilisateur : fiches par **équipement** (les protocoles restent en section 12).

| Sous-dossier | Fiches | Ensuite |
|---|---|---|
| `Vue_d_ensemble` | Panorama des actifs · Durcir un automate · Attaques et leçons | |
| `Automates` | **Une fiche par automate** : Siemens **×14** · Schneider **×15** · Rockwell **×13** (vues d'ensemble et durcissement compris) | CODESYS et WAGO · Omron · Phoenix Contact · Beckhoff · Mitsubishi |
| `Attaques` | **Un article par attaque**, de Maroochy (2000) à AA26-231A (2026) : **×25** | Nouvelles attaques documentées |
| `Surete_et_robots` | Automates de sûreté (SIS) · Robots industriels | Variateurs · Commandes numériques |
| `Supervision_et_postes` | IHM, SCADA et historisation · Stations d'ingénierie | Passerelles et entrées-sorties déportées |

## 15_Intelligence_artificielle
> Section ajoutée le 27/12/2026 à la demande de l'utilisateur : modèles de langage, applications et usages.

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Applications_et_agents` | Fonctionnement et risques d'un modèle de langage · Injection d'instructions · Sécuriser une recherche documentaire (RAG) · Agents et outils connectés | E à R | technicien |
| `Usages` | Utiliser l'IA au travail | E | débutant |

## 16_Messagerie
> Section ajoutée le 27/12/2026 à la demande de l'utilisateur : authentifier et durcir la messagerie (les protocoles SMTP, IMAP et POP3 restent en section 11).

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Authentification_du_domaine` | SPF · DKIM · DMARC : déployer jusqu'au rejet | E à R | technicien |
| `Serveurs` | Durcir Exchange Online · Durcir un serveur Postfix | E à R | technicien |

## 17_Mobiles
> Section ajoutée le 27/12/2026 à la demande de l'utilisateur : téléphones et tablettes, personnels ou d'entreprise.

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Systemes` | Sécurité d'Android · Sécurité d'iOS et iPadOS | E à R | technicien |
| `Gestion` | Gérer une flotte (MDM) · Téléphone personnel au travail | E à R | technicien |
| `Usages` | Téléphone perdu, volé ou espionné | E | débutant |

## 18_Securite_physique
> Section ajoutée le 27/12/2026 à la demande de l'utilisateur : locaux, accès, salles techniques et supports.

| Sous-dossier | Fiches | Niv. | Public |
|---|---|---|---|
| `Acces` | Zones et contrôle d'accès · Badges et lecteurs : technologies et faiblesses · Vidéosurveillance : sécurité et droit | E à R | technicien |
| `Locaux_et_supports` | Salle serveur : énergie, climatisation, incendie · Supports, clés USB et mise au rebut | E à R | technicien |
