---
id: SAV-13-067
titre: "Catalogue des outils - table générale de A à Z"
domaine: 13_Guides_outils
sous_domaine: Catalogue_Windows_et_Linux
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Windows commands"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
  - titre: "Deprecated features for Windows client"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "at"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/at
  - titre: "cacls"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cacls
  - titre: "Kali Tools"
    organisme: Kali Linux
    version: "page consultée"
    date: 2026-12-29
    url: https://www.kali.org/tools/
  - titre: "THC-Hydra (dépôt archivé) - dépôt et licence"
    organisme: GitHub, projet THC-Hydra
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/vanhauser-thc/thc-hydra
  - titre: "Code pénal, atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée"
    organisme: Légifrance (via Internet Archive)
    version: "en vigueur au 2025-12-08"
    date: 2026-12-29
    url: https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Remote Access Tools (T1219)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1219/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Catalogue des outils : table générale de A à Z

## L'essentiel en 3 lignes
- **176 entrées** : pour chaque outil, son type, son système, son rôle et la fiche qui l'explique.
- La colonne « Usage » dit à quoi il sert d'abord : administrer, auditer, tester, défendre ou enquêter.
- Un même outil peut servir à plusieurs camps. C'est l'**autorisation** qui fait la différence, pas l'outil.

## Fonctionnement
### Lire la table
| Colonne | Valeurs |
|---|---|
| **Type** | Commande intégrée · commande à installer · logiciel graphique · service |
| **Système** | Windows, Linux, ou les deux. « Intégrée » s'entend sur Windows 11 et Debian 13 |
| **Usage : Adm** | Administration de tous les jours |
| **Usage : Audit** | Contrôler un réglage, sans rien casser |
| **Usage : Test** | Test d'intrusion : **autorisation écrite** obligatoire [S7], voir [[Cadre_legal_et_autorisations]] |
| **Usage : Défense** | Filtrer, détecter, alerter |
| **Usage : Enquête** | Comprendre après un incident |

Quand un outil existe sous les deux systèmes mais s'emploie surtout sur l'un, seul celui-là est cité. Les licences sont dans les fiches détaillées. La liste officielle des commandes de Windows est chez Microsoft [S1] ; pour un nom inconnu trouvé sur un poste, le catalogue de Kali Linux est un bon point de départ [S5].

### Choisir par besoin
| Je veux… | Fiche |
|---|---|
| Savoir ce qui tourne, ce qui ralentit | [[Catalogue_Systeme_et_processus]] |
| Copier, chercher, régler des droits | [[Catalogue_Fichiers_disques_droits]] |
| Gérer des comptes | [[Catalogue_Comptes_et_sessions]] |
| Services, planification, journaux | [[Catalogue_Services_taches_journaux]] |
| Installer, mettre à jour, agir à distance | [[Catalogue_Paquets_et_administration_distante]] |
| Dépanner le réseau | [[Catalogue_Reseau_et_diagnostic]] |
| Savoir ce qu'on voit de nous | [[Catalogue_Pentest_reconnaissance]] |
| Contrôler un site ou des vulnérabilités | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| Contrôler l'annuaire et les mots de passe | [[Catalogue_Pentest_AD_et_mots_de_passe]] |

## Aide-mémoire
### 0 à C
| Outil | Type | Système | Rôle | Usage | Détail |
|---|---|---|---|---|---|
| 7-Zip | Logiciel graphique | Windows, Linux | Archives | Adm | [[Catalogue_Fichiers_disques_droits]] |
| adduser | Commande à installer | Linux | Créer un compte, avec questions | Adm | [[Catalogue_Comptes_et_sessions]] |
| Advanced IP Scanner | Logiciel graphique | Windows | Inventorier un petit réseau | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| Amass | Commande à installer | Windows, Linux | Cartographier les noms exposés | Test | [[Catalogue_Pentest_reconnaissance]] |
| Angry IP Scanner | Logiciel graphique | Windows, Linux | Inventorier un petit réseau | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| Ansible | Commande à installer | Linux | Configurer beaucoup de machines | Adm | [[Guide_Ansible]] |
| apt | Commande intégrée | Linux | Installer, mettre à jour (Debian) | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| arp | Commande intégrée | Windows | Voisins du réseau local | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| arp-scan | Commande à installer | Linux | Trouver les machines du réseau local | Adm, Test | [[Catalogue_Reseau_et_diagnostic]] |
| attrib | Commande intégrée | Windows | Attributs de fichier | Adm | [[Catalogue_Fichiers_disques_droits]] |
| at (Windows) | Commande intégrée | Windows | Planifier : **dépassée** | Adm | [[Catalogue_Services_taches_journaux]] |
| auditpol | Commande intégrée | Windows | Stratégie d'audit | Audit | [[Catalogue_Comptes_et_sessions]] |
| Autopsy | Logiciel graphique | Windows, Linux | Analyser un disque | Enquête | [[Guide_Autopsy]] |
| Autoruns | Logiciel graphique | Windows | Voir tout ce qui démarre seul | Audit | [[Guide_Sysinternals]] |
| BitLocker (manage-bde) | Commande intégrée | Windows | Chiffrer un disque | Adm | [[BitLocker]] |
| BloodHound | Service | Windows, Linux | Chemins vers les administrateurs | Audit, Test | [[Guide_BloodHound]] |
| btop | Commande à installer | Linux | Suivre processus et ressources | Adm | [[Catalogue_Systeme_et_processus]] |
| Burp Suite | Logiciel graphique | Windows, Linux | Intercepter les échanges web | Test | [[Guide_Burp_Suite]] |
| cacls | Commande intégrée | Windows | Droits : **dépassée**, voir icacls | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Centreon | Service | Linux | Superviser | Adm | [[Guide_Centreon]] |
| Certipy | Commande à installer | Windows, Linux | Modèles de certificats faibles | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| certutil | Commande intégrée | Windows | Empreintes et certificats | Adm | [[Catalogue_Fichiers_disques_droits]] |
| chage | Commande intégrée | Linux | Durée de vie d'un mot de passe | Adm | [[Catalogue_Comptes_et_sessions]] |
| chmod, chown | Commande intégrée | Linux | Droits et propriétaire | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Chocolatey | Commande à installer | Windows | Installer des logiciels | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| CIS-CAT | Logiciel graphique | Windows, Linux | Comparer aux référentiels du CIS | Audit | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| Cockpit | Service | Linux | Gérer un serveur par le navigateur | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| CrowdSec | Service | Windows, Linux | Bloquer des adresses malveillantes | Défense | [[Guide_CrowdSec]] |
| cryptsetup | Commande à installer | Linux | Chiffrer un disque (LUKS) | Adm | [[LUKS_chiffrement_de_disque]] |
| curl | Commande intégrée | Windows, Linux | Interroger un service web | Adm | [[Guide_curl]] |
| CyberChef | Logiciel graphique | Windows, Linux | Décoder, convertir | Enquête | [[Guide_CyberChef]] |

### D à G
| Outil | Type | Système | Rôle | Usage | Détail |
|---|---|---|---|---|---|
| dig | Commande à installer | Linux | Interroger le DNS | Adm | [[Guide_nslookup_et_dig]] |
| diskpart | Commande intégrée | Windows | Partitions | Adm | [[Catalogue_Fichiers_disques_droits]] |
| dism | Commande intégrée | Windows | Fonctions et réparation de Windows | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| dmidecode | Commande à installer | Linux | Matériel et BIOS | Adm | [[Catalogue_Systeme_et_processus]] |
| DNSRecon | Commande à installer | Windows, Linux | Contrôler une zone DNS | Test | [[Catalogue_Pentest_reconnaissance]] |
| Docker | Service | Windows, Linux | Conteneurs | Adm | [[Guide_Docker]] |
| dpkg | Commande intégrée | Linux | Paquets Debian, un par un | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| driverquery | Commande intégrée | Windows | Pilotes | Adm | [[Catalogue_Systeme_et_processus]] |
| Elastic et Kibana | Service | Windows, Linux | Chercher dans les journaux | Défense | [[Guide_Elastic_et_Kibana]] |
| ethtool | Commande à installer | Linux | Réglages d'une carte réseau | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| Everything | Logiciel graphique | Windows | Trouver un fichier par son nom | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Fail2ban | Service | Linux | Bloquer après plusieurs échecs | Défense | [[Guide_Fail2ban]] |
| feroxbuster | Commande à installer | Windows, Linux | Pages oubliées d'un site | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| ffuf | Commande à installer | Windows, Linux | Pages oubliées d'un site | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| find | Commande intégrée | Linux | Chercher des fichiers | Adm | [[Catalogue_Fichiers_disques_droits]] |
| findstr | Commande intégrée | Windows | Chercher un texte | Adm | [[Catalogue_Fichiers_disques_droits]] |
| FreeRDP | Commande à installer | Linux | Écran d'un Windows | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| Get-CimInstance | Commande intégrée | Windows | Tout l'inventaire, **remplace wmic** | Adm | [[Catalogue_Systeme_et_processus]] |
| Get-NetTCPConnection | Commande intégrée | Windows | Connexions et ports | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| Get-WinEvent | Commande intégrée | Windows | Lire les journaux | Adm | [[Catalogue_Services_taches_journaux]] |
| Git | Commande à installer | Windows, Linux | Versions de fichiers | Adm | [[Guide_Git]] |
| Glances | Commande à installer | Windows, Linux | Vue d'ensemble d'une machine | Adm | [[Catalogue_Systeme_et_processus]] |
| GLPI | Service | Linux | Parc et demandes | Adm | [[Guide_GLPI]] |
| GnuPG | Commande à installer | Windows, Linux | Signer, chiffrer | Adm | [[Guide_GnuPG]] |
| Gobuster | Commande à installer | Windows, Linux | Pages et sous-domaines | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| GParted | Logiciel graphique | Linux | Partitions | Adm | [[Catalogue_Fichiers_disques_droits]] |
| gpresult | Commande intégrée | Windows | Stratégies appliquées | Audit | [[Catalogue_Comptes_et_sessions]] |
| Grafana | Service | Windows, Linux | Tableaux de bord | Adm | [[Guide_Grafana]] |
| Graylog | Service | Linux | Centraliser les journaux | Défense | [[Guide_Graylog]] |
| grep | Commande intégrée | Linux | Chercher un texte | Adm | [[Catalogue_Fichiers_disques_droits]] |

### H à L
| Outil | Type | Système | Rôle | Usage | Détail |
|---|---|---|---|---|---|
| HardeningKitty | Commande à installer | Windows | Contrôler le durcissement | Audit | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| hashcat | Commande à installer | Windows, Linux | Essais de mots de passe hors ligne | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| htop | Commande à installer | Linux | Suivre les processus | Adm | [[Catalogue_Systeme_et_processus]] |
| httpx | Commande à installer | Windows, Linux | Interroger des adresses web | Test | [[Catalogue_Pentest_reconnaissance]] |
| Hydra (THC-Hydra) | Commande à installer | Linux | Essais de mots de passe en ligne, **archivé** | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| icacls | Commande intégrée | Windows | Droits des fichiers | Adm | [[Catalogue_Fichiers_disques_droits]] |
| ifconfig | Commande à installer | Linux | Adresses : **dépassée**, voir ip | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| Impacket | Commande à installer | Windows, Linux | Protocoles de Windows en Python | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| ip | Commande intégrée | Linux | Adresses, routes, voisins | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| ipconfig | Commande intégrée | Windows | Adresses, DNS | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| iperf3 | Commande à installer | Windows, Linux | Mesurer un débit | Adm | [[Guide_iperf3]] |
| John the Ripper | Commande à installer | Windows, Linux | Essais de mots de passe hors ligne | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| journalctl | Commande intégrée | Linux | Lire le journal de systemd | Adm | [[Catalogue_Services_taches_journaux]] |
| KAPE | Commande à installer | Windows | Collecter des traces | Enquête | [[Guide_KAPE]] |
| KeePassXC | Logiciel graphique | Windows, Linux | Coffre de mots de passe | Adm | [[Guide_KeePassXC]] |
| klist | Commande intégrée | Windows | Tickets Kerberos | Adm | [[Catalogue_Comptes_et_sessions]] |
| lnav | Commande à installer | Linux | Lire plusieurs journaux | Adm | [[Catalogue_Services_taches_journaux]] |
| lsblk | Commande intégrée | Linux | Disques | Adm | [[Catalogue_Fichiers_disques_droits]] |
| lsof | Commande à installer | Linux | Fichiers ouverts | Adm | [[Catalogue_Systeme_et_processus]] |
| Lynis | Commande à installer | Linux | Contrôler une machine Linux | Audit | [[Guide_Lynis]] |

### M à O
| Outil | Type | Système | Rôle | Usage | Détail |
|---|---|---|---|---|---|
| masscan | Commande à installer | Linux | Balayer de grandes plages | Test | [[Catalogue_Pentest_reconnaissance]] |
| Meld | Logiciel graphique | Windows, Linux | Comparer des fichiers | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Metasploit Framework | Commande à installer | Windows, Linux | Prouver une exploitation, en laboratoire | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| Microsoft Sentinel | Service | Nuage | Chercher et alerter | Défense | [[Guide_Microsoft_Sentinel]] |
| Mimikatz | Commande à installer | Windows | Secrets en mémoire : **à détecter** | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| mstsc | Logiciel graphique intégré | Windows | Écran d'un Windows | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| MTR | Commande à installer | Linux | Chemin et pertes | Adm | [[Guide_MTR]] |
| naabu | Commande à installer | Windows, Linux | Balayage de ports | Test | [[Catalogue_Pentest_reconnaissance]] |
| ncdu | Commande à installer | Linux | Ce qui remplit le disque | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Nessus | Service | Windows, Linux | Vulnérabilités connues | Audit | [[Guide_Nessus]] |
| netcat (nc) | Commande à installer | Linux | Tester un port | Adm | [[Guide_netcat]] |
| NetExec | Commande à installer | Windows, Linux | Vérifier un compte sur un parc | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| netsh | Commande intégrée | Windows | Réseau, Wi-Fi, redirections | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| netstat | Commande intégrée | Windows | Connexions et ports | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| net user, net localgroup | Commande intégrée | Windows | Comptes et groupes | Adm | [[Catalogue_Comptes_et_sessions]] |
| nftables (nft) | Commande à installer | Linux | Pare-feu | Défense | [[Guide_nftables_et_iptables]] |
| Nikto | Commande à installer | Windows, Linux | Oublis d'un serveur web | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| Nmap | Commande à installer | Windows, Linux | Ports et versions | Audit, Test | [[Guide_Nmap]] |
| nslookup | Commande intégrée | Windows | Interroger le DNS | Adm | [[Guide_nslookup_et_dig]] |
| Nuclei | Commande à installer | Windows, Linux | Contrôles par modèles | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| OpenSCAP | Commande à installer | Linux | Comparer à un profil | Audit | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| OpenSSH | Commande et service | Windows, Linux | Accès distant | Adm | [[Guide_OpenSSH]] |
| OpenVAS (Greenbone) | Service | Linux | Vulnérabilités connues | Audit | [[Guide_OpenVAS_Greenbone]] |

### P à R
| Outil | Type | Système | Rôle | Usage | Détail |
|---|---|---|---|---|---|
| pathping | Commande intégrée | Windows | Chemin et pertes | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| PEASS-ng | Commande à installer | Windows, Linux | Voies d'élévation de privilèges | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| pfSense, OPNsense | Système complet | — | Pare-feu réseau | Défense | [[Guide_pfSense_et_OPNsense]] |
| PingCastle | Commande à installer | Windows | Contrôler Active Directory | Audit | [[Guide_PingCastle]] |
| pktmon | Commande intégrée | Windows | Capturer le trafic | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| pnputil | Commande intégrée | Windows | Pilotes ajoutés | Adm | [[Catalogue_Systeme_et_processus]] |
| PowerShell | Commande intégrée | Windows, Linux | Administrer, automatiser | Adm | [[Guide_PowerShell]] |
| Process Explorer | Logiciel graphique | Windows | Arbre des processus | Adm, Enquête | [[Guide_Sysinternals]] |
| Prometheus | Service | Windows, Linux | Mesures | Adm | [[Guide_Prometheus]] |
| Prowler | Commande à installer | Windows, Linux | Réglages d'un nuage | Audit | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| ps | Commande intégrée | Linux | Processus | Adm | [[Catalogue_Systeme_et_processus]] |
| Purple Knight | Logiciel graphique | Windows | Contrôler Active Directory | Audit | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| PuTTY | Logiciel graphique | Windows | Session SSH ou série | Adm | [[Guide_PuTTY]] |
| Responder | Commande à installer | Linux | Fausses réponses de noms : **à détecter** | Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| robocopy | Commande intégrée | Windows | Copier un dossier entier | Adm | [[Catalogue_Fichiers_disques_droits]] |
| RSAT | Logiciel graphique | Windows | Administrer un domaine | Adm | [[Guide_RSAT]] |
| rsync | Commande à installer | Linux | Synchroniser | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Rufus | Logiciel graphique | Windows | Clé USB de démarrage | Adm | [[Catalogue_Fichiers_disques_droits]] |
| RustDesk | Logiciel graphique | Windows, Linux | Aide à distance | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| RustScan | Commande à installer | Windows, Linux | Balayage de ports | Test | [[Catalogue_Pentest_reconnaissance]] |

### S
| Outil | Type | Système | Rôle | Usage | Détail |
|---|---|---|---|---|---|
| sc.exe | Commande intégrée | Windows | Services | Adm | [[Catalogue_Services_taches_journaux]] |
| schtasks | Commande intégrée | Windows | Tâches planifiées | Adm | [[Catalogue_Services_taches_journaux]] |
| Scoop | Commande à installer | Windows | Installer sans droits élevés | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| ScoutSuite | Commande à installer | Windows, Linux | Réglages d'un nuage | Audit | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| Seatbelt | Commande à installer | Windows | Relevé de sécurité d'un poste | Audit, Test | [[Catalogue_Pentest_AD_et_mots_de_passe]] |
| setfacl | Commande à installer | Linux | Droits fins | Adm | [[Catalogue_Fichiers_disques_droits]] |
| sfc | Commande intégrée | Windows | Réparer les fichiers de Windows | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| smartctl | Commande à installer | Windows, Linux | Santé des disques | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Snort | Service | Windows, Linux | Détecter une intrusion réseau | Défense | [[Guide_Snort]] |
| Splunk | Service | Windows, Linux | Chercher dans les journaux | Défense | [[Guide_Splunk]] |
| sqlmap | Commande à installer | Windows, Linux | Confirmer une injection SQL, en laboratoire | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| ss | Commande intégrée | Linux | Connexions et ports | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| sslscan | Commande à installer | Windows, Linux | Contrôler TLS | Audit | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| SSLyze | Commande à installer | Windows, Linux | Contrôler TLS | Audit | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| strace | Commande à installer | Linux | Appels système d'un programme | Adm | [[Catalogue_Systeme_et_processus]] |
| subfinder | Commande à installer | Windows, Linux | Sous-domaines, en passif | Test | [[Catalogue_Pentest_reconnaissance]] |
| sudo | Intégrée (W 24H2), à installer (L) | Windows, Linux | Élever une commande | Adm | [[Catalogue_Comptes_et_sessions]] |
| Suricata | Service | Windows, Linux | Détecter une intrusion réseau | Défense | [[Guide_Suricata]] |
| Sysmon | Service | Windows | Journal détaillé des processus | Défense | [[Guide_Sysinternals]] |
| systemctl | Commande intégrée | Linux | Services | Adm | [[Catalogue_Services_taches_journaux]] |
| systeminfo | Commande intégrée | Windows | Fiche d'un poste | Adm | [[Catalogue_Systeme_et_processus]] |
| System Informer | Logiciel graphique | Windows | Processus et services | Adm | [[Catalogue_Systeme_et_processus]] |

### T à Z
| Outil | Type | Système | Rôle | Usage | Détail |
|---|---|---|---|---|---|
| takeown | Commande intégrée | Windows | Devenir propriétaire | Adm | [[Catalogue_Fichiers_disques_droits]] |
| taskkill, tasklist | Commande intégrée | Windows | Processus | Adm | [[Catalogue_Systeme_et_processus]] |
| tcpdump | Commande à installer | Linux | Capturer le trafic | Adm | [[Guide_tcpdump]] |
| Test-NetConnection | Commande intégrée | Windows | Tester un port | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| testssl.sh | Commande à installer | Linux | Contrôler TLS | Audit | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| theHarvester | Commande à installer | Linux | Informations publiées | Test | [[Catalogue_Pentest_reconnaissance]] |
| tmux | Commande à installer | Linux | Session qui survit à la coupure | Adm | [[Guide_tmux]] |
| tracert, traceroute | Intégrée (W), à installer (L) | Windows, Linux | Chemin | Adm | [[Catalogue_Reseau_et_diagnostic]] |
| Trivy | Commande à installer | Windows, Linux | Images et dépôts de code | Audit | [[Guide_Trivy]] |
| TShark | Commande à installer | Windows, Linux | Analyser une capture en console | Adm | [[Guide_TShark]] |
| UFW | Commande à installer | Linux | Pare-feu simple | Défense | [[Guide_UFW]] |
| useradd, usermod | Commande intégrée | Linux | Comptes | Adm | [[Catalogue_Comptes_et_sessions]] |
| Vault | Service | Windows, Linux | Coffre à secrets | Adm | [[Guide_Vault]] |
| Velociraptor | Service | Windows, Linux | Enquêter sur un parc | Enquête | [[Guide_Velociraptor]] |
| Volatility 3 | Commande à installer | Windows, Linux | Analyser la mémoire | Enquête | [[Guide_Volatility_3]] |
| Wazuh | Service | Windows, Linux | Surveiller et alerter | Défense | [[Guide_Wazuh]] |
| wevtutil | Commande intégrée | Windows | Journaux d'événements | Adm | [[Catalogue_Services_taches_journaux]] |
| WhatWeb | Commande à installer | Linux | Technologies d'un site | Test | [[Catalogue_Pentest_reconnaissance]] |
| whoami | Commande intégrée | Windows, Linux | Compte et droits actuels | Adm | [[Catalogue_Comptes_et_sessions]] |
| WinDirStat | Logiciel graphique | Windows | Ce qui remplit le disque | Adm | [[Catalogue_Fichiers_disques_droits]] |
| Windows Admin Center | Service | Windows | Serveurs Windows par le navigateur | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| winget | Commande intégrée | Windows | Installer, mettre à jour | Adm | [[Catalogue_Paquets_et_administration_distante]] |
| WinSCP | Logiciel graphique | Windows | Transférer des fichiers | Adm | [[Guide_WinSCP]] |
| Wireshark | Logiciel graphique | Windows, Linux | Analyser le trafic | Adm, Enquête | [[Guide_Wireshark]] |
| wmic | Commande intégrée | Windows | Inventaire : **retirée** | Adm | [[Catalogue_Systeme_et_processus]] |
| WPScan | Commande à installer | Linux | Contrôler un WordPress | Test | [[Catalogue_Pentest_web_et_vulnerabilites]] |
| YARA | Commande à installer | Windows, Linux | Reconnaître un fichier malveillant | Enquête | [[Guide_YARA]] |
| Zabbix | Service | Linux | Superviser | Adm | [[Guide_Zabbix]] |
| ZAP | Logiciel graphique | Windows, Linux | Contrôler un site | Audit, Test | [[Guide_OWASP_ZAP]] |
| Zeek | Service | Linux | Journaliser le trafic réseau | Défense | [[Guide_Zeek]] |

### Ce qui remplace quoi
| Ancien | État | À la place |
|---|---|---|
| `wmic` | Retirée de Windows 11 24H2 et suivants [S2] | `Get-CimInstance` |
| `at` (Windows) | Dépassée [S3] | `schtasks`, `Register-ScheduledTask` |
| `cacls` | Dépassée [S4] | `icacls` |
| `telnet` (client Windows) | Obsolète, sera retiré [S2] | `Test-NetConnection -Port` |
| `Get-WmiObject` | Absente de PowerShell 7 | `Get-CimInstance` |
| `Get-EventLog` | Absente de PowerShell 7 | `Get-WinEvent` |
| `ifconfig`, `route`, `arp` (Linux) | Plus installées par défaut | `ip` |
| `netstat` (Linux) | Plus installée par défaut | `ss` |
| THC-Hydra | Dépôt archivé le 01/12/2026 [S6] | — |

## Cas d'usage commentés
### Un nom inconnu apparaît dans un inventaire
1. Le chercher ici, puis dans le catalogue de Kali.
2. Qui l'a installé, quand, depuis où ?
3. Usage « Test » sans mission en cours : traiter comme un incident, voir [[Gestion_d_un_incident]].
4. Usage « Adm » sur un poste ordinaire : demander la raison. Les outils d'aide à distance sont un cas fréquent [S9].

### Une trousse de départ
| Pour | Windows | Linux |
|---|---|---|
| Administrer | PowerShell, Sysinternals, `winget` | `systemctl`, `journalctl`, `htop`, `tmux` |
| Dépanner le réseau | `Test-NetConnection`, Wireshark | `ss`, `mtr`, `tcpdump` |
| Accéder à distance | OpenSSH, RSAT | OpenSSH |
| Contrôler | PingCastle, HardeningKitty | Lynis, Trivy |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Dix outils pour le même besoin | Essais jamais désinstallés | En choisir un, l'écrire, retirer les autres |
| Outil téléchargé sur un site inconnu | Premier résultat d'un moteur de recherche | Site du projet, `winget` ou `apt` |
| Outil abandonné encore employé | Personne ne suit | Vérifier la date de la dernière version une fois par an |

## Risques et attaques
- **Chaque outil installé agrandit la surface d'attaque**, surtout s'il tourne en service.
- **Outils légitimes détournés** : ils passent plus facilement qu'un programme malveillant. On surveille donc l'**usage**, pas seulement la présence.
- **Faux installeurs** : les noms connus (Wireshark, PuTTY, 7-Zip…) servent d'appât.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Niveau de sécurité minimal sur tout le parc (mesure 14) | Essentiel | Recommandation | [S8] |
| Autorisation écrite pour tout outil d'usage « Test » | Essentiel | Norme | [S7] |
| Liste des outils autorisés, par métier | Renforcé | Avis | — |
| Outils de test absents des serveurs de production | Renforcé | Avis | — |
| Origine et signature vérifiées avant installation | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** le type et le système ont été relevés sur Windows 11 et Debian 13, dans les fiches liées ou sur la page du projet. **À VÉRIFIER** : tous les outils de la table n'ont pas été installés sur les deux systèmes.

## Exercice pratique en lab isolé
> Lab isolé uniquement : les deux scripts ne font que lire. À essayer d'abord sur une machine de test.

But : savoir quels outils du catalogue sont présents sur une machine, et d'où ils viennent.

**Linux**
```bash
# outils.sh : quels outils du catalogue sont sur cette machine, et d'où viennent-ils ?
for o in ip ss ifconfig nmap tcpdump curl whatweb lynis hashcat wireshark; do
  c=$(command -v $o) && printf '%-10s présent  %s\n' $o "$(dpkg -S "$(readlink -f $c)" 2>/dev/null | cut -d: -f1)" || printf '%-10s absent\n' $o
done
echo "== outils de test présents sur un serveur : à justifier"
dpkg-query -W -f '${Package}\n' nmap hydra john hashcat sqlmap nikto wireshark whatweb 2>/dev/null
```
**Résultat obtenu lors de l'essai** (conteneur Debian 13 préparé pour les exercices de ce catalogue)
```text
ip         présent  iproute2
ss         présent  iproute2
ifconfig   présent  net-tools
nmap       présent  nmap
tcpdump    présent  tcpdump
curl       présent  curl
whatweb    présent  whatweb
lynis      présent  lynis
hashcat    absent
wireshark  absent
== outils de test présents sur un serveur : à justifier
nmap
whatweb
```

**Windows**
```powershell
# outils.ps1 : même question sous Windows (lecture seule)
'wmic','at','cacls','robocopy','telnet','pktmon','curl' | ForEach-Object {
  $c = Get-Item "$env:windir\System32\$_.exe", "$env:windir\System32\wbem\$_.exe" -ErrorAction SilentlyContinue
  if ($c) { '{0,-9} présent  {1}' -f $_, (Get-AuthenticodeSignature $c[0].FullName).Status } else { '{0,-9} absent' -f $_ }
}
'== équivalents PowerShell'
'Get-CimInstance','Register-ScheduledTask','Get-NetTCPConnection','Test-NetConnection' | ForEach-Object { '{0,-24} {1}' -f $_, (Get-Command $_).ModuleName }
```
**Résultat obtenu lors de l'essai** (Windows 11, PowerShell 5.1)
```text
wmic      absent
at        présent  Valid
cacls     présent  Valid
robocopy  présent  Valid
telnet    absent
pktmon    présent  Valid
curl      présent  Valid
== équivalents PowerShell
Get-CimInstance          CimCmdlets
Register-ScheduledTask   ScheduledTasks
Get-NetTCPConnection     NetTCPIP
Test-NetConnection       NetTCPIP
```

**Questions**
1. `nmap` est présent sur un serveur web. Est-ce grave ?
2. Pourquoi vérifier la signature d'un programme de `System32` ?
3. Un outil copié dans un dossier personnel serait-il vu par le script Linux ?

*Réponses :*
1. À justifier. Il n'a pas d'utilité pour servir des pages, et il aiderait un intrus.
2. Un programme remplacé garde son nom, mais perd sa signature valide.
3. Non : le script ne regarde que le `PATH` et les paquets. Il faut une recherche de fichiers, ou un agent de surveillance.

## Fiches liées
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Fichiers_disques_droits]]
- [[Catalogue_Comptes_et_sessions]]
- [[Catalogue_Services_taches_journaux]]
- [[Catalogue_Paquets_et_administration_distante]]
- [[Catalogue_Reseau_et_diagnostic]]
- [[Catalogue_Pentest_reconnaissance]]
- [[Catalogue_Pentest_web_et_vulnerabilites]]
- [[Catalogue_Pentest_AD_et_mots_de_passe]]
- [[Bash_et_Zsh_les_bases]]
- [[Guide_Vim]]

## Sources
- [S1] *Windows commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
- [S2] *Deprecated features for Windows client*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S3] *at*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/at
- [S4] *cacls*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cacls
- [S5] *Kali Tools*, Kali Linux, version page consultée, 2026-12-29 — https://www.kali.org/tools/
- [S6] *THC-Hydra (dépôt archivé) - dépôt et licence*, GitHub, projet THC-Hydra, version page consultée, 2026-12-29 — https://github.com/vanhauser-thc/thc-hydra
- [S7] *Code pénal, atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2026-12-29 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
- [S8] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S9] *Remote Access Tools (T1219)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1219/
