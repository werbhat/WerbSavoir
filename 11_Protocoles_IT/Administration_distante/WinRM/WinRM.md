---
id: SAV-11-020
titre: WinRM et PowerShell à distance
domaine: 11_Protocoles_IT
sous_domaine: Administration_distante/WinRM
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Security Considerations for PowerShell Remoting using WinRM"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/winrm-security
  - titre: "Installation and configuration for Windows Remote Management"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/winrm/installation-and-configuration-for-windows-remote-management
  - titre: "Authentication for remote connections (WinRM)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/winrm/authentication-for-remote-connections
  - titre: "Making the second hop in PowerShell Remoting"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/ps-remoting-second-hop
  - titre: "Overview of Just Enough Administration (JEA)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/jea/overview
  - titre: "Remote Services - Windows Remote Management (T1021.006)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1021/006/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# WinRM et PowerShell à distance

## L'essentiel en 3 lignes
- WinRM permet d'exécuter des commandes **PowerShell à distance** : port 5985 (HTTP) ou 5986 (HTTPS) [S1].
- En domaine, le contenu est **chiffré même sur 5985** grâce à Kerberos ; hors domaine, employer HTTPS.
- Bien réglé, c'est **mieux que RDP** pour administrer : journalisable, et limitable avec **JEA**.

## Fonctionnement
### Comment ça marche
```text
Poste d'administration                              Serveur
Enter-PSSession srv01 ──HTTP 5985, contenu chiffré──► service WinRM ──► wsmprovhost.exe ──► commandes
                         Kerberos : identité prouvée des DEUX côtés
```
| Point | Valeur |
|---|---|
| Norme | WS-Management, sur HTTP |
| Ports [S1] | 5985 HTTP, 5986 HTTPS |
| Droits par défaut [S1] | Groupe des **administrateurs** |
| Activé par défaut | Windows Server 2012 R2 et suivants [S1] |
| Sur un poste | Non : `Enable-PSRemoting` |

**HTTP ne veut pas dire « en clair »** : après l'authentification, PowerShell chiffre les échanges [S1]. Le paramètre `AllowUnencrypted` doit rester à `false`, sa valeur par défaut [S2].

### Quelle authentification ?
| Méthode | Avis |
|---|---|
| **Kerberos** | **Le bon choix** : vérifie aussi le serveur |
| NTLM | Hors domaine ou par adresse IP ; n'authentifie pas le serveur |
| Certificat | Automates, avec HTTPS |
| *Basic* | Mot de passe en clair [S2] : jamais sans HTTPS, mieux vaut jamais |
| **CredSSP** | Laisse le mot de passe sur le serveur [S4] : à éviter |

Se connecter par **nom**, jamais par IP : une adresse IP fait perdre Kerberos.

### `TrustedHosts` : ce que c'est vraiment
Cette liste n'autorise personne à entrer. Elle dit à **votre client** : « accepte de parler à ces machines **sans vérifier leur identité** ». `*` supprime donc une protection de votre côté. Préférer HTTPS avec certificat.

### Commandes
| Besoin | Commande |
|---|---|
| Tester | `Test-WSMan srv01` |
| Session interactive | `Enter-PSSession srv01` |
| Une commande sur plusieurs | `Invoke-Command srv01, srv02 { Get-Service W32Time }` |
| Garder la session | `$s = New-PSSession srv01` |
| Copier | `Copy-Item f.txt -ToSession $s -Destination C:\Temp` |
| Configuration | `winrm get winrm/config` |
| Qui a le droit | `Get-PSSessionConfiguration` |

### Le « second saut »
Depuis `srv01`, l'accès à un partage de `srv02` est refusé : votre identité ne se transmet pas. C'est une **protection**.

| Solution [S4] | Avis |
|---|---|
| Copier le fichier par la session | Simple, souvent suffisant |
| **JEA** avec compte virtuel | Bien |
| Délégation Kerberos **basée sur la ressource** | Bien, à régler précisément |
| CredSSP | À éviter |

### JEA : donner une tâche, pas un compte administrateur
JEA fournit une session qui ne connaît que **quelques commandes**, exécutées sous un compte virtuel, avec transcription [S5].

| Fichier | Contenu |
|---|---|
| `.psrc` | **Quoi** : commandes et paramètres permis |
| `.pssc` | **Qui** : groupes, compte virtuel, journal |

**Pièges** : autoriser `Start-Process`, `Invoke-Expression`, `Add-LocalGroupMember` ou un joker `*` revient à donner tous les droits. Limiter aussi les **valeurs** des paramètres, comme dans l'exercice.

### Passer en HTTPS (hors domaine)
```powershell
# Certificat de l'autorité interne, au nom complet du serveur (non exécuté ici : modifie le système)
$c = Get-ChildItem Cert:\LocalMachine\My | Where-Object Subject -match 'srv01.exemple.fr'
New-Item WSMan:\localhost\Listener -Transport HTTPS -Address * -CertificateThumbPrint $c.Thumbprint
New-NetFirewallRule -DisplayName 'WinRM HTTPS' -LocalPort 5986 -Protocol TCP -Action Allow -RemoteAddress 10.20.0.10
```

### Diagnostic
| Message | Piste |
|---|---|
| « ne peut pas traiter la demande… TrustedHosts » | Connexion par IP ou hors domaine |
| Accès refusé | Pas administrateur ; droits de la configuration de session |
| Délai dépassé | Pare-feu, service arrêté |
| « Le nom principal de service est introuvable » | Nom, SPN en double |
| Fonctionne puis « accès refusé » vers un partage | Second saut |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Progression latérale** [S6] | Compte administrateur volé, WinRM ouvert entre postes | Pare-feu : seulement depuis l'administration |
| Relais NTLM | NTLM accepté | Kerberos seul |
| Mot de passe laissé par CredSSP | CredSSP actif | Désactiver |
| Commandes cachées | Pas de journal | Journal PowerShell |
| Échappement de JEA | Commande trop puissante | Revue des rôles |

### Détecter
| Événement | Journal | Sens |
|---|---|---|
| **4104** | PowerShell/Operational | Texte des scripts exécutés |
| 4624 type **3** | Sécurité | Connexion réseau |
| Processus enfant de `wsmprovhost.exe` | 4688 ou Sysmon 1 | **Commande lancée à distance** |
| 91 | WinRM/Operational | Session créée |

Un poste de comptabilité qui ouvre 5985 vers un autre poste est une **alerte haute**.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S7] |
| WinRM accessible seulement depuis les postes ou serveurs d'administration | Essentiel | Recommandation | [S6] |
| Kerberos en domaine ; HTTPS ailleurs | Essentiel | Recommandation | [S1] |
| `AllowUnencrypted` et *Basic* désactivés | Essentiel | Recommandation | [S2] |
| CredSSP désactivé | Essentiel | Recommandation | [S4] |
| Journal des blocs de script et transcription, envoyés au SIEM | Renforcé | Avis | — |
| JEA pour les tâches déléguées | Renforcé | Recommandation | [S5] |
| Service désactivé où il ne sert pas | Renforcé | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Le script **crée des fichiers** dans le dossier courant ; il n'installe rien et n'ouvre aucun port. À lancer dans Windows PowerShell 5.1.

**`role_jea.ps1`**
```powershell
# 1. Ce que l'équipe a le droit de faire
New-Item -ItemType Directory -Force JeaServices\RoleCapabilities | Out-Null
New-PSRoleCapabilityFile -Path JeaServices\RoleCapabilities\Redemarrage.psrc -VisibleCmdlets 'Get-Service',
  @{ Name='Restart-Service'; Parameters=@{ Name='Name'; ValidateSet='Spooler','W32Time' } }
# 2. Qui obtient ce rôle, et sous quelle identité
New-PSSessionConfigurationFile -Path Redemarrage.pssc -SessionType RestrictedRemoteServer -RunAsVirtualAccount `
  -TranscriptDirectory 'C:\Journaux\JEA' -RoleDefinitions @{ 'EXEMPLE\Support-N1' = @{ RoleCapabilities='Redemarrage' } }
# 3. Contrôle du fichier, sans rien installer
Test-PSSessionConfigurationFile -Path Redemarrage.pssc
Get-Content Redemarrage.pssc | Select-String '^(SessionType|RunAsVirtualAccount|TranscriptDirectory|RoleDefinitions)'
(Import-PowerShellDataFile JeaServices\RoleCapabilities\Redemarrage.psrc).VisibleCmdlets | ForEach-Object { if ($_ -is [hashtable]) { "$($_.Name) limité à : $($_.Parameters.ValidateSet -join ', ')" } else { $_ } }
```

Résultat obtenu sur Windows 11 (extrait) :
```text
True
SessionType = 'RestrictedRemoteServer'
TranscriptDirectory = 'C:\Journaux\JEA'
RunAsVirtualAccount = $true
RoleDefinitions = @{
Get-Service
Restart-Service limité à : Spooler, W32Time
```

**Ce que l'exercice ne couvre pas** : l'enregistrement du point d'accès (`Register-PSSessionConfiguration`) et une connexion réelle, à faire entre deux VM de test.

**Questions**
1. L'équipe pourrait-elle redémarrer le service d'annuaire ?
2. Pourquoi un compte virtuel plutôt qu'un compte de service ?
3. Que se passerait-il en ajoutant `Start-Process` au rôle ?

*Réponses :* 1. Non : seulement `Spooler` et `W32Time`. 2. Il n'a pas de mot de passe et disparaît avec la session. 3. L'équipe pourrait lancer n'importe quel programme en administrateur.

## Fiches liées
- [[Guide_Windows_Server_Core]]
- [[Guide_PowerShell]]
- [[RDP_securite]]
- [[SSH_fonctionnement]]
- [[Kerberos_et_NTLM]]
- [[Modele_d_administration_en_niveaux]]

## Sources
- [S1] *Security Considerations for PowerShell Remoting using WinRM*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/winrm-security
- [S2] *Installation and configuration for Windows Remote Management*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/winrm/installation-and-configuration-for-windows-remote-management
- [S3] *Authentication for remote connections (WinRM)*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/winrm/authentication-for-remote-connections
- [S4] *Making the second hop in PowerShell Remoting*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/ps-remoting-second-hop
- [S5] *Overview of Just Enough Administration (JEA)*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/jea/overview
- [S6] *Remote Services: Windows Remote Management (T1021.006)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1021/006/
- [S7] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
