---
id: SAV-02-009
titre: GPO de sécurité
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Active_Directory
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.0
date_verification: 2026-12-27
sources:
  - titre: "Group Policy overview for Windows Server"
    organisme: Microsoft
    version: "page du 2026-04-16"
    date: 2026-04-16
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-overview
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2023-10-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
  - titre: "Windows security baselines"
    organisme: Microsoft
    version: "page du 2025-08-18"
    date: 2025-08-18
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines
  - titre: "Group Policy processing for Windows"
    organisme: Microsoft
    version: "page du 2025-06-16"
    date: 2025-06-16
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-processing
  - titre: "Filtering the Scope of a GPO"
    organisme: Microsoft
    version: "page du 2018-05-31"
    date: 2018-05-31
    url: https://learn.microsoft.com/en-us/previous-versions/windows/desktop/policy/filtering-the-scope-of-a-gpo
  - titre: "Loopback processing of Group Policy"
    organisme: Microsoft
    version: "page du 2026-02-12"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/group-policy/loopback-processing-of-group-policy
  - titre: "Create and Manage Central Store"
    organisme: Microsoft
    version: "page du 2026-02-12"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-client/group-policy/create-and-manage-central-store
  - titre: "Microsoft Security Compliance Toolkit Guide"
    organisme: Microsoft
    version: "page du 2025-08-18"
    date: 2025-08-18
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/security-compliance-toolkit-10
  - titre: "Applying Group Policy troubleshooting guidance"
    organisme: Microsoft
    version: "page du 2026-02-12"
    date: 2026-02-12
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/group-policy/applying-group-policy-troubleshooting-guidance
  - titre: "Domain or Tenant Policy Modification - Group Policy Modification (T1484.001)"
    organisme: MITRE ATT&CK
    version: "2.0"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1484/001/
  - titre: "Unsecured Credentials - Group Policy Preferences (T1552.006)"
    organisme: MITRE ATT&CK
    version: "1.1"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1552/006/
  - titre: "MS14-025 - Vulnerability in Group Policy Preferences could allow elevation of privilege"
    organisme: Microsoft
    version: "MS14-025"
    date: 2014-05-13
    url: https://support.microsoft.com/en-us/topic/ms14-025-vulnerability-in-group-policy-preferences-could-allow-elevation-of-privilege-may-13-2014-60734e15-af79-26ca-ea53-8cd617073c30
  - titre: "MS15-011 - Vulnerability in Group Policy could allow remote code execution"
    organisme: Microsoft
    version: "MS15-011"
    date: 2015-02-10
    url: https://support.microsoft.com/en-us/topic/ms15-011-vulnerability-in-group-policy-could-allow-remote-code-execution-february-10-2015-91b4bda2-945d-455b-ebbb-01d1ec191328
  - titre: "5136(S) - A directory service object was modified"
    organisme: Microsoft
    version: "page du 2021-09-08"
    date: 2021-09-08
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-5136
  - titre: "gpresult"
    organisme: Microsoft
    version: "page du 2024-11-01"
    date: 2024-11-01
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult
---
<!-- WerbSavoir – Développé par @WerbHat -->
# GPO de sécurité

## L'essentiel en 3 lignes
- Une **stratégie de groupe** (GPO) applique des réglages aux utilisateurs et aux machines du domaine [S1]. Le réglage final dépend de l'ordre : local, site, domaine, puis unités d'organisation, **le dernier l'emporte**.
- Les GPO sont un **levier de contrôle** : qui peut modifier une GPO contrôle toutes les machines auxquelles elle s'applique [S2].
- Partir des **lignes de base de Microsoft** [S3], tester sur une unité pilote, sauvegarder, et vérifier le résultat réel avec `gpresult`.

## Fonctionnement
### De quoi est faite une GPO
| Partie | Emplacement | Contenu |
|---|---|---|
| Conteneur | Annuaire : `CN=Policies,CN=System,DC=…` | Nom, version, droits |
| Modèle | Partage `SYSVOL` : `\\domaine\SYSVOL\domaine\Policies\{GUID}` | Réglages, scripts, préférences |

Les deux doivent rester cohérents sur chaque contrôleur de domaine. Une GPO qui s'applique une fois sur deux est souvent un problème de réplication.

Chaque GPO a deux moitiés : **Configuration ordinateur**, appliquée au démarrage, et **Configuration utilisateur**, appliquée à l'ouverture de session. On peut désactiver la moitié inutilisée.

Une GPO n'a **aucun effet tant qu'elle n'est pas liée** à un site, un domaine ou une unité d'organisation (UO). Une même GPO peut avoir plusieurs liens : la modifier change tous les endroits à la fois.

### Ordre d'application
```text
1. Stratégie locale de la machine
2. Site
3. Domaine
4. UO parente
5. UO enfant         ◄── appliquée en dernier : l'emporte en cas de conflit
```

- Des réglages différents **s'additionnent** ; seuls les réglages en conflit sont tranchés par l'ordre [S4].
- Sur un même conteneur, le lien d'**ordre le plus petit** (1) l'emporte.
- On cible une UO, jamais un groupe : un groupe ne sert qu'à filtrer.

| Option | Où | Effet |
|---|---|---|
| **Bloquer l'héritage** | Sur l'UO | Ignore les GPO venues d'au-dessus |
| **Appliqué** (*Enforced*) | Sur le lien | Passe malgré le blocage, et l'emporte sur les GPO plus proches de la cible |
| Lien désactivé | Sur le lien | La GPO reste, sans effet ici |

Si plusieurs liens sont « appliqués », c'est le plus **haut** dans l'arborescence qui gagne : l'ordre s'inverse [S4].

### Moments d'application
| Moment | Ce qui se passe |
|---|---|
| Démarrage de la machine | Partie ordinateur |
| Ouverture de session | Partie utilisateur |
| En arrière-plan, postes et serveurs | Toutes les 90 minutes, plus un délai aléatoire de 0 à 30 minutes |
| En arrière-plan, contrôleurs de domaine | Toutes les 5 minutes |

Ces durées sont celles de Microsoft [S4]. À savoir :
- Par défaut, une GPO **inchangée n'est pas réappliquée**. Un réglage modifié à la main sur le poste peut donc rester modifié. Une stratégie permet de forcer la réapplication, partie par partie.
- L'installation de logiciels, la redirection de dossiers et les scripts ne s'exécutent pas en arrière-plan : il faut redémarrer ou rouvrir la session.

### Filtrer les cibles
**Filtrage de sécurité.** Une GPO s'applique à un compte qui a les deux droits *Lecture* et *Appliquer la stratégie de groupe*. Par défaut, *Utilisateurs authentifiés* a les deux [S5].

Pour limiter une GPO à un groupe, on retire *Appliquer* à *Utilisateurs authentifiés* et on l'accorde au groupe, **en laissant la lecture**. Sans droit de lecture pour la machine, la partie utilisateur peut cesser de s'appliquer (avis).

**Filtre WMI.** Une requête évaluée par le poste (version de Windows, portable ou fixe). Une GPO a un seul filtre WMI. Il ralentit l'ouverture de session : à réserver aux cas que les UO ne savent pas traiter.

**Bouclage** (*loopback*). Sur un serveur de bureau à distance ou un poste en libre-service, on veut des réglages utilisateur dictés par **la machine**, quel que soit celui qui se connecte [S6] :

| Mode | Résultat |
|---|---|
| Fusionner | GPO de l'utilisateur, puis celles de la machine, qui l'emportent |
| Remplacer | Seules les GPO de la machine comptent |

### Stratégies et préférences
| | Stratégie | Préférence |
|---|---|---|
| L'utilisateur peut modifier | Non, l'option est grisée | Oui |
| Quand la GPO est retirée | Le réglage disparaît, en général | Il **reste** en place |
| Exemples | Longueur de mot de passe, pare-feu | Lecteurs réseau, raccourcis, clés de registre |

Un réglage de sécurité se fait donc par **stratégie** (avis).

### Magasin central
Les modèles d'administration (`.admx`, `.adml`) décrivent les options affichées dans l'éditeur. Sans magasin central, chaque administrateur utilise ceux de son propre poste. Le dossier `PolicyDefinitions` placé dans SYSVOL donne la **même version à tous** [S7]. Conservez une copie de l'ancien dossier avant de le mettre à jour.

### Les lignes de base de Microsoft
Le *Security Compliance Toolkit* contient des sauvegardes de GPO prêtes à importer pour chaque version de Windows, et des outils [S8] :

| Outil | Usage |
|---|---|
| Policy Analyzer | Comparer des GPO entre elles ou à l'état d'un poste, repérer doublons et contradictions |
| LGPO | Importer et exporter la stratégie **locale**, utile hors domaine |
| Set Object Security | Poser des droits sur presque tout objet Windows |

Microsoft recommande d'utiliser une configuration standard, connue et testée, plutôt que d'en créer une soi-même [S3].

### Méthode (avis)
1. **Une GPO par objectif**, avec un nom qui dit la cible et l'effet : `POSTES - Pare-feu`, `SERVEURS - Journaux`.
2. Ne pas modifier `Default Domain Policy`, sauf mots de passe, verrouillage et Kerberos. Créer une GPO à part pour le reste.
3. Importer la ligne de base dans une GPO **nouvelle**, et mettre les écarts dans une seconde GPO, prioritaire. La mise à jour suivante devient simple.
4. **Sauvegarder** avant chaque changement.
5. Lier à une UO **pilote**, avec de vrais utilisateurs volontaires, une à deux semaines.
6. Étendre par étapes, noter la date et la raison.
7. Deux fois par an : supprimer les GPO sans lien, vides ou sans propriétaire.

### Commandes utiles
```powershell
gpresult /h C:\Temp\rapport.html            # résultat réel sur ce poste, pour l'utilisateur courant
gpresult /r /scope computer                 # résumé, partie ordinateur (console élevée)
gpupdate /force                             # tout réappliquer

Get-GPO -All | Sort-Object DisplayName
Backup-GPO -All -Path D:\SauvegardeGPO      # sauvegarde de toutes les GPO du domaine
Get-GPOReport -All -ReportType Html -Path D:\gpo.html
Get-GPPermission -Name "POSTES - Pare-feu" -All   # qui peut lire, appliquer, modifier
Get-GPInheritance -Target "OU=Bureaux,DC=labo,DC=test"
```

`Backup-GPO` n'enregistre pas tout ce qui entoure la GPO : notez à part les **liens**, et sauvegardez les filtres WMI séparément (avis).

### Dépanner une GPO qui ne s'applique pas
1. `gpresult /h` : la GPO figure-t-elle parmi les **appliquées** ou les **refusées** ? Le rapport donne la raison du refus.
2. Le compte ou la machine est-il dans la **bonne UO** ? La partie ordinateur vise les machines, la partie utilisateur les personnes.
3. Filtrage de sécurité, filtre WMI, blocage de l'héritage.
4. Faut-il un redémarrage ou une nouvelle session ?
5. Accès au partage : ouvrir `\\domaine\SYSVOL` depuis le poste.
6. Journaux [S9] :

| Journal | À chercher |
|---|---|
| Système | Événement 1058 : fichier de stratégie illisible ; 1030 : échec de récupération |
| `Microsoft-Windows-GroupPolicy/Operational` | Déroulé complet ; filtrer sur l'`ActivityID` de l'événement en erreur |

Les causes habituelles d'un 1058 sont le DNS, le réseau ou la réplication de SYSVOL, plus rarement la GPO elle-même.

## Risques et attaques
### La GPO comme arme
Modifier une GPO liée à tout le domaine permet d'exécuter un programme sur toutes les machines, avec le compte système. MITRE ATT&CK décrit cette technique (T1484.001) : tâche planifiée immédiate, compte créé, protections désactivées, droits d'utilisateur changés [S10]. Des groupes de rançongiciels s'en servent pour distribuer leur programme, voir [[Repondre_a_un_rancongiciel]].

| Point d'entrée | Pourquoi c'est grave |
|---|---|
| Droits de modification trop larges sur une GPO liée aux serveurs sensibles [S2] | Un compte ordinaire devient administrateur de ces serveurs |
| Droit de **lier** une GPO à une UO sensible | Une GPO hostile peut y être attachée |
| Script lancé par GPO depuis un partage modifiable [S2] | Il suffit de remplacer le script |
| Secrets écrits dans des scripts ou préférences [S2] | SYSVOL est lisible par tout compte du domaine |
| Groupe `Group Policy Creator Owners` peu surveillé | Ses membres créent des GPO |
| Membre d'un niveau inférieur qui administre une GPO du Tier 0 | Le cloisonnement en niveaux est contourné |

### Mots de passe dans les préférences
Les préférences permettaient d'enregistrer un mot de passe, dans un attribut `cpassword` protégé par une clé que Microsoft a rendue publique. Tout compte du domaine peut lire le fichier et retrouver le mot de passe (T1552.006) [S11].

La mise à jour MS14-025 empêche d'en **créer** de nouveaux dans les lecteurs réseau, comptes locaux, tâches planifiées, services et sources de données. Elle ne supprime pas ceux qui existent [S12]. Il faut donc chercher, supprimer la préférence **et changer le mot de passe**. Pour les comptes locaux, la solution est [[Comptes_locaux_et_LAPS]].

### Interception sur le réseau
Un poste télécharge ses stratégies et ses scripts depuis SYSVOL et NETLOGON. Un attaquant capable de se faire passer pour le contrôleur peut en fournir de faux. MS15-011 a introduit les **chemins UNC renforcés** ; Microsoft recommande au minimum [S13] :

| Chemin | Valeur |
|---|---|
| `\\*\NETLOGON` | `RequireMutualAuthentication=1, RequireIntegrity=1` |
| `\\*\SYSVOL` | `RequireMutualAuthentication=1, RequireIntegrity=1` |

Réglage : *Configuration ordinateur › Modèles d'administration › Réseau › Fournisseur réseau › Chemins d'accès UNC renforcés*. La mise à jour seule ne suffit pas : il faut configurer la stratégie.

### Détection
| Signal | Source |
|---|---|
| Objet de l'annuaire modifié sous `CN=Policies,CN=System`, attribut `versionNumber` ou `gPCMachineExtensionNames` | Événement 5136 ; exige l'audit des modifications **et** une règle d'audit sur l'objet [S14] |
| Attribut `gPLink` modifié sur une UO, un domaine ou un site | Événement 5136 |
| Fichier nouveau dans SYSVOL : `ScheduledTasks.xml`, script | Audit des accès aux fichiers |
| Même tâche planifiée créée sur de nombreuses machines en peu de temps | Journaux des postes, voir [[Journaux_d_evenements_Windows]] |
| Écart avec la dernière sauvegarde des GPO | Comparaison des rapports `Get-GPOReport` |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Créer une unité organisationnelle dédiée au Tier 0 (R58) | Élevé | Recommandation | [S2] |
| Restreindre les stratégies applicables à cette unité (R59) : héritage bloqué, `Default Domain Policy` liée avec la priorité la plus basse, GPO dédiées, modifiables par les seuls administrateurs du Tier 0 | Élevé | Recommandation | [S2] |
| Ne **pas** bloquer l'héritage sur l'UO par défaut `Domain Controllers` | Élevé | Recommandation | [S2] |
| Aucun mot de passe dans les scripts ou stratégies du Tier 0 (R31, R32) | Renforcé | Recommandation | [S2] |
| Appliquer les lignes de base de sécurité et tester avant généralisation | Renforcé | Recommandation | [S3] |
| Durcir les chemins UNC vers SYSVOL et NETLOGON | Renforcé | Recommandation | [S13] |
| Chercher et supprimer les `cpassword`, puis changer les mots de passe | Essentiel | Recommandation | [S12] |
| Sauvegarder les GPO avant chaque changement | Essentiel | Avis | WerbSavoir |
| Revoir chaque semestre les droits de modification et de liaison | Renforcé | Avis | WerbSavoir |
| Journaliser et alerter sur les modifications de GPO | Renforcé | Avis | WerbSavoir |

**Attention à une GPO « appliquée » à la racine** : elle atteint aussi l'UO du Tier 0, malgré le blocage de l'héritage. Le guide de l'ANSSI le signale [S2]. Celui qui la modifie contrôle le Tier 0.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Dans le domaine de test de [[Fondamentaux_Active_Directory]], une fois `samba -D` lancé, l'unité `Bureaux` et le compte `alice` créés.

### 1. Créer, lier, regarder
```sh
echo 'Labo-2026-Test!' | kinit administrator >/dev/null 2>&1
H="-H ldap://dc.labo.test --use-kerberos=required"
samba-tool gpo create Postes $H </dev/null | tail -1
G=$(samba-tool gpo listall $H | awk '/^GPO/{g=$3} /display name/ && /Postes/{print g}')
samba-tool gpo setlink "OU=Bureaux,DC=labo,DC=test" "$G" $H | head -1
samba-tool gpo list alice $H
# Qui peut modifier la GPO ? (DA : admins du domaine, EA : admins de l'entreprise, SY : système)
samba-tool dsacl get --objectdn="CN=$G,CN=Policies,CN=System,DC=labo,DC=test" | tr '(' '\n' | grep WDWO
```

1. Quelles GPO s'appliquent à `alice`, et dans quel ordre sont-elles listées ?
2. Un groupe ordinaire figure-t-il parmi ceux qui peuvent modifier la GPO ? Que pourrait-il faire ?
3. Sur un poste Windows de test, `gpresult /h rapport.html` donne le résultat réellement appliqué [S15].

### 2. Hériter, bloquer, forcer
```sh
B="DC=labo,DC=test"; C="OU=Caisses,OU=Bureaux,$B"
samba-tool ou create "$C" $H; samba-tool user move alice "$C" $H
samba-tool gpo create Socle $H </dev/null | tail -1
S=$(samba-tool gpo listall $H | awk '/^GPO/{g=$3} /display name/ && /Socle/{print g}')
samba-tool gpo setlink "$B" "$S" $H >/dev/null
echo "--- héritage normal";   samba-tool gpo list alice $H
samba-tool gpo setinheritance "$C" block $H
echo "--- héritage bloqué";   samba-tool gpo list alice $H
samba-tool gpo dellink "$B" "$S" $H >/dev/null
samba-tool gpo setlink "$B" "$S" --enforce $H >/dev/null
echo "--- Socle appliquée";   samba-tool gpo list alice $H
```

```text
--- héritage normal
GPOs for user alice
    Postes {45F19474-…}
    Socle {034E56AD-…}
    Default Domain Policy {31B2F340-…}
--- héritage bloqué
GPOs for user alice
--- Socle appliquée
GPOs for user alice
    Socle {034E56AD-…}
```

La liste commence par la GPO la plus proche de l'utilisateur. Le blocage écarte tout, même `Default Domain Policy` ; seule la GPO « appliquée » passe.

### 3. Chercher un mot de passe oublié
On dépose un fichier factice, puis on le cherche comme le ferait un auditeur.

```sh
P=/var/lib/samba/sysvol/labo.test/Policies/ESSAI/Machine/Preferences/Groups; mkdir -p "$P"
echo '<Groups><User name="admin-local"><Properties userName="admin-local" cpassword="VALEUR-FICTIVE"/></User></Groups>' > "$P/Groups.xml"
grep -rlis 'cpassword="[^"]' /var/lib/samba/sysvol --include='*.xml'
rm -r /var/lib/samba/sysvol/labo.test/Policies/ESSAI
```

Sous Windows, l'équivalent est `findstr /S /I /M cpassword \\labo.test\SYSVOL\labo.test\Policies\*.xml`.

### 4. Remettre en état
```sh
samba-tool gpo setinheritance "$C" inherit $H
samba-tool user move alice "OU=Bureaux,$B" $H; samba-tool ou delete "$C" $H
samba-tool gpo del "$S" $H; samba-tool gpo del "$G" $H
```

**Questions complémentaires**
1. Un administrateur de l'unité `Caisses` peut-il se protéger d'une GPO « appliquée » au niveau du domaine ?
2. Le fichier de l'étape 3 aurait-il été lisible par `alice` ?
3. Vous supprimez la préférence qui contenait un `cpassword`. Pourquoi le problème n'est-il pas réglé ?

Partie Samba exécutée les 2026-12-26 et 2026-12-27. Les commandes Windows (`gpresult`, PowerShell, `findstr`) sont décrites d'après leur documentation, non exécutées.

## Fiches liées
- [[Fondamentaux_Active_Directory]]
- [[Modele_d_administration_en_niveaux]]
- [[Attaques_courantes_Active_Directory]]
- [[Durcissement_d_un_poste_Windows]]
- [[Comptes_locaux_et_LAPS]]
- [[Journaux_d_evenements_Windows]]
- [[BitLocker]]
- [[Repondre_a_un_rancongiciel]]

## Sources
- [S1] *Group Policy overview for Windows Server*, Microsoft, version page du 2026-04-16, 2026-04-16 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-overview
- [S2] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
- [S3] *Windows security baselines*, Microsoft, version page du 2025-08-18, 2025-08-18 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines
- [S4] *Group Policy processing for Windows*, Microsoft, version page du 2025-06-16, 2025-06-16 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-processing
- [S5] *Filtering the Scope of a GPO*, Microsoft, version page du 2018-05-31, 2018-05-31 — https://learn.microsoft.com/en-us/previous-versions/windows/desktop/policy/filtering-the-scope-of-a-gpo
- [S6] *Loopback processing of Group Policy*, Microsoft, version page du 2026-02-12, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/group-policy/loopback-processing-of-group-policy
- [S7] *Create and Manage Central Store*, Microsoft, version page du 2026-02-12, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-client/group-policy/create-and-manage-central-store
- [S8] *Microsoft Security Compliance Toolkit Guide*, Microsoft, version page du 2025-08-18, 2025-08-18 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/security-compliance-toolkit-10
- [S9] *Applying Group Policy troubleshooting guidance*, Microsoft, version page du 2026-02-12, 2026-02-12 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/group-policy/applying-group-policy-troubleshooting-guidance
- [S10] *Domain or Tenant Policy Modification: Group Policy Modification (T1484.001)*, MITRE ATT&CK, version 2.0, 2026-05-12 — https://attack.mitre.org/techniques/T1484/001/
- [S11] *Unsecured Credentials: Group Policy Preferences (T1552.006)*, MITRE ATT&CK, version 1.1, 2026-05-12 — https://attack.mitre.org/techniques/T1552/006/
- [S12] *MS14-025: Vulnerability in Group Policy Preferences could allow elevation of privilege*, Microsoft, version MS14-025, 2014-05-13 — https://support.microsoft.com/en-us/topic/ms14-025-vulnerability-in-group-policy-preferences-could-allow-elevation-of-privilege-may-13-2014-60734e15-af79-26ca-ea53-8cd617073c30
- [S13] *MS15-011: Vulnerability in Group Policy could allow remote code execution*, Microsoft, version MS15-011, 2015-02-10 — https://support.microsoft.com/en-us/topic/ms15-011-vulnerability-in-group-policy-could-allow-remote-code-execution-february-10-2015-91b4bda2-945d-455b-ebbb-01d1ec191328
- [S14] *5136(S): A directory service object was modified*, Microsoft, version page du 2021-09-08, 2021-09-08 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-5136
- [S15] *gpresult*, Microsoft, version page du 2024-11-01, 2024-11-01 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult
