---
id: SAV-16-004
titre: Durcir Exchange Online
domaine: 16_Messagerie
sous_domaine: Serveurs
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Deprecation of Basic authentication in Exchange Online"
    organisme: Microsoft
    version: "page du 2026-07-10"
    date: 2026-07-10
    url: https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online
  - titre: "Exchange Online SMTP AUTH Basic Authentication Deprecation Timeline"
    organisme: Microsoft
    version: "billet du 2026-01-27, mis à jour"
    date: 2026-01-27
    url: https://techcommunity.microsoft.com/blog/exchange/updated-exchange-online-smtp-auth-basic-authentication-deprecation-timeline/4489835
  - titre: "Enable or disable SMTP AUTH in Exchange Online"
    organisme: Microsoft
    version: "page du 2026-09-16"
    date: 2026-09-16
    url: https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission
  - titre: "Block legacy authentication with Conditional Access"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication
  - titre: "Deprecation of Exchange Web Services in Exchange Online"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-ews-exchange-online
  - titre: "Introducing more control over Direct Send in Exchange Online"
    organisme: Microsoft
    version: "billet du 2025-04-28, mis à jour le 2026-11-16"
    date: 2025-04-28
    url: https://techcommunity.microsoft.com/blog/exchange/introducing-more-control-over-direct-send-in-exchange-online/4408790
  - titre: "Set up SPF to identify valid email sources for your Microsoft 365 domain"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/email-authentication-spf-configure
  - titre: "How to use DKIM for email in your custom domain"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dkim-configure
  - titre: "Set up DMARC to validate email in Microsoft 365"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure
  - titre: "Control external email forwarding"
    organisme: Microsoft
    version: "page du 2026-08-18"
    date: 2026-08-18
    url: https://learn.microsoft.com/en-us/defender-office-365/outbound-spam-policies-external-email-forwarding
  - titre: "Preset security policies"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/preset-security-policies
  - titre: "Recommendations for Microsoft 365 security settings"
    organisme: Microsoft
    version: "page du 2026-08-10"
    date: 2026-08-10
    url: https://learn.microsoft.com/en-us/defender-office-365/recommended-settings-for-eop-and-office365
  - titre: "Create allowlists"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/defender-office-365/create-safe-sender-lists-in-office-365
  - titre: "Configure How Users Consent to Applications"
    organisme: Microsoft
    version: "page du 2025-06-15"
    date: 2025-06-15
    url: https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-user-consent
  - titre: "Create a shared mailbox"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/microsoft-365/admin/email/create-a-shared-mailbox
  - titre: "Manage mailbox auditing"
    organisme: Microsoft
    version: "page du 2026-06-19"
    date: 2026-06-19
    url: https://learn.microsoft.com/en-us/purview/audit-mailboxes
  - titre: "Email Collection - Email Forwarding Rule (T1114.003)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1114/003/
  - titre: "Hide Artifacts - Email Hiding Rules (T1564.008)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1564/008/
  - titre: "Respond to a compromised email account in Microsoft 365"
    organisme: Microsoft
    version: "page du 2026-07-03"
    date: 2026-07-03
    url: https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account
  - titre: "M365 Secure Configuration Baseline for Exchange Online (SCuBA)"
    organisme: CISA
    version: "branche main, consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "RFC 8301 - Cryptographic Algorithm and Key Usage Update to DKIM"
    organisme: IETF
    version: "RFC 8301"
    date: 2018-01
    url: https://www.rfc-editor.org/rfc/rfc8301.txt
  - titre: "Get-InboxRule"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/exchangepowershell/get-inboxrule
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcir Exchange Online

## L'essentiel en 3 lignes
- Dans Exchange Online, Microsoft tient les serveurs ; **les comptes, les réglages et le DNS restent à votre charge**, et c'est là que passent les attaques.
- Trois priorités : second facteur et fin des **anciennes authentifications**, blocage du **transfert automatique** vers l'extérieur, SPF, DKIM et DMARC en place.
- Appliquer les **stratégies prédéfinies** de Microsoft (Standard, Strict) plutôt qu'une collection de réglages faits main, puis vérifier chaque trimestre.

## Fonctionnement
### Qui fait quoi
| Microsoft | Vous |
|---|---|
| Serveurs, correctifs, disponibilité | Comptes, second facteur, administrateurs |
| Filtrage de base pour toutes les boîtes | Niveau du filtrage, exceptions |
| Signature DKIM du domaine `onmicrosoft.com` | **DKIM de vos propres domaines**, SPF, DMARC |
| Journal d'audit disponible | Le lire, l'exporter, alerter |

Voir aussi [[Modele_de_responsabilite_partagee]].

### Se connecter pour administrer
```powershell
Install-Module ExchangeOnlineManagement -Scope CurrentUser
Connect-ExchangeOnline -UserPrincipalName admin@bon.test
```
Utiliser un compte d'administration séparé, sans boîte aux lettres d'usage courant, avec un second facteur résistant au hameçonnage : voir [[Comptes_a_privileges]] et [[Authentification_multifacteur]].

Les commandes de cette fiche viennent de la documentation de Microsoft. Elles n'ont **pas** été exécutées sur un abonnement réel. Lire d'abord la valeur (`Get-…`), noter l'état initial, puis modifier (`Set-…`).

### 1. Fermer les anciennes portes
**Authentification de base.** Elle envoie le mot de passe à chaque requête et contourne le second facteur. Microsoft l'a supprimée pour ActiveSync, POP, IMAP, EWS, PowerShell à distance et Outlook ; personne ne peut la réactiver [S1]. Il reste **SMTP AUTH**, utilisé par des copieurs et des applications.

| Échéance annoncée pour SMTP AUTH avec mot de passe [S2] | Effet |
|---|---|
| Fin décembre 2026 ou janvier 2027 | Désactivé par défaut dans les organisations existantes ; un administrateur peut encore le réactiver |
| Organisations créées ensuite | Indisponible par défaut, OAuth attendu |
| Second semestre 2027 | Annonce de la date de retrait définitif |

Ce calendrier a déjà été repoussé : le relire avant de planifier.

```powershell
# Fermer pour toute l'organisation, rouvrir seulement où c'est nécessaire
Get-TransportConfig | Format-List SmtpClientAuthenticationDisabled
Set-TransportConfig -SmtpClientAuthenticationDisabled $true
Get-CASMailbox -ResultSize Unlimited | Where-Object { $_.SmtpClientAuthenticationDisabled -eq $false }
Set-CASMailbox -Identity copieur@bon.test -SmtpClientAuthenticationDisabled $false
```
Le réglage d'une boîte l'emporte sur celui de l'organisation [S3]. Avec les paramètres de sécurité par défaut d'Entra ID, SMTP AUTH est déjà coupé.

Bloquer aussi les authentifications anciennes avec une stratégie d'**accès conditionnel**, d'abord en mode rapport, en gardant un compte de secours exclu [S4].

**EWS.** Cette ancienne interface de programmation est en cours d'arrêt dans Exchange Online ; Microsoft avait annoncé octobre 2026 et publie un calendrier mis à jour [S5]. Recenser les applications qui l'utilisent.

### 2. Faire envoyer les copieurs et les applications
| Méthode | Authentification | Destinataires | Avis |
|---|---|---|---|
| Relais par **connecteur** | Certificat ou adresse IP | Internes et externes | Bon choix pour un site avec adresse fixe |
| Microsoft Graph ou SMTP avec OAuth | Jeton | Internes et externes | Bon choix pour une application |
| SMTP AUTH avec mot de passe | Mot de passe | Internes et externes | À quitter |
| **Envoi direct** (*Direct Send*) | **Aucune** | Internes seulement | À fermer |

L'**envoi direct** laisse n'importe qui se présenter à votre organisation, sans compte, avec une adresse **de votre domaine**. Le message ressemble à un courriel interne. Un réglage le refuse ; il n'est pas activé par défaut [S6] :
```powershell
Get-OrganizationConfig | Format-List RejectDirectSend
Set-OrganizationConfig -RejectDirectSend $true
```
Les messages refusés reçoivent `550 5.7.68 ... Direct Send not allowed`. Avant de l'activer, recenser les copieurs et services concernés, et leur créer un connecteur, de préférence par certificat [S6].

### 3. Authentifier vos domaines
| Élément | Dans Microsoft 365 |
|---|---|
| [[SPF_autoriser_les_serveurs]] | `v=spf1 include:spf.protection.outlook.com -all`, plus vos autres sources [S7] |
| [[DKIM_signer_les_messages]] | **Pas de signature à votre nom** tant que vous ne l'activez pas [S8] |
| [[DMARC_deployer_jusqu_au_rejet]] | À publier, y compris pour le domaine `onmicrosoft.com` [S9] |

```powershell
# La clé fait 1024 bits si l'on ne précise pas KeySize
New-DkimSigningConfig -DomainName bon.test -KeySize 2048 -Enabled $false
Get-DkimSigningConfig -Identity bon.test | Format-List Selector1CNAME,Selector2CNAME
# publier les deux CNAME dans le DNS, attendre, puis :
Set-DkimSigningConfig -Identity bon.test -Enabled $true
```
Lire les CNAME affichés, ne pas les deviner : leur format a changé en mai 2025 pour les nouveaux domaines [S8].

### 4. Empêcher le transfert automatique
Un attaquant qui entre dans une boîte crée une règle qui copie tout vers l'extérieur. Il garde ainsi l'accès au courrier après le changement du mot de passe.

```powershell
Get-HostedOutboundSpamFilterPolicy | Format-List Name,AutoForwardingMode
Set-HostedOutboundSpamFilterPolicy -Identity Default -AutoForwardingMode Off
Get-RemoteDomain | Format-Table DomainName,AutoForwardEnabled
```
La valeur par défaut `Automatic` signifie *Off* dans la plupart des organisations, mais peut encore signifier *On* dans les plus anciennes [S10]. La fixer à `Off` supprime le doute. Pour un besoin réel, créer une stratégie à part, limitée aux personnes concernées.

Deux autres réglages à contrôler, car ils échappent aux règles de boîte :
```powershell
Get-Mailbox -ResultSize Unlimited | Where-Object { $_.ForwardingSmtpAddress -or $_.ForwardingAddress } |
  Format-Table PrimarySmtpAddress,ForwardingSmtpAddress,ForwardingAddress,DeliverToMailboxAndForward
Get-TransportRule | Format-Table Name,State,Priority,RedirectMessageTo,BlindCopyTo
```

### 5. Régler le filtrage
Activer les **stratégies de sécurité prédéfinies** : Standard pour tous, Strict pour les personnes les plus visées (direction, finances, administrateurs). Microsoft met à jour leur contenu [S11].

**Légende** : ✅ protège · ⚠️ protection légère · ❌ ne protège pas

| Réglage [S12] | Par défaut | Standard | Strict |
|---|---|---|---|
| Pièces jointes de types dangereux | ✅ Bloquées | ✅ Bloquées | ✅ Bloquées |
| Seuil de courrier en nombre | 7 | 6 | 5 |
| Indésirable quasi certain | ⚠️ Dossier Indésirable | ✅ Quarantaine | ✅ Quarantaine |
| Usurpation détectée par analyse | ⚠️ Dossier Indésirable | ⚠️ Dossier Indésirable | ✅ Quarantaine |
| Conseil « premier contact » | ❌ Non | ✅ **Oui** | ✅ **Oui** |
| Respect du DMARC de l'expéditeur | ✅ Oui | ✅ Oui | ✅ Oui |
| *Defender :* seuil de hameçonnage | 1 | 3 | 4 |
| *Defender :* imitation d'une personne ou d'un domaine | ❌ Aucune action | ✅ Quarantaine | ✅ Quarantaine |
| *Defender :* l'utilisateur peut passer outre l'alerte d'un lien | ❌ Oui (protection intégrée) | ✅ **Non** | ✅ **Non** |

Les lignes *Defender* demandent une licence Defender pour Office 365. La protection contre l'imitation d'une personne exige de **désigner** ces personnes, 350 au plus par stratégie prédéfinie [S11].

**Exceptions.** Une liste de domaines « autorisés » fait sauter le filtrage pour tous les messages qui prétendent en venir, y compris les faux. Passer par la liste d'autorisation et de blocage du locataire, méthode que Microsoft classe en premier [S13], avec une date de fin.

**Marquer l'extérieur.**
```powershell
Set-ExternalInOutlook -Enabled $true
```

### 6. Applications et consentement
Une application malveillante peut demander l'accès à la boîte par une fenêtre Microsoft authentique. L'utilisateur accepte ; l'attaquant n'a ni mot de passe ni second facteur à voler, et changer le mot de passe ne suffit pas à le chasser. Restreindre le **consentement des utilisateurs** aux applications d'éditeurs vérifiés et à des droits faibles, ou le réserver aux administrateurs [S14]. Revoir la liste des applications autorisées tous les trimestres.

### 7. Boîtes partagées et délégations
- Une boîte partagée a un compte derrière elle : sa connexion directe doit rester **bloquée**, ce qui est le cas des nouvelles boîtes partagées [S15].
- Donner l'accès à des personnes nommées, jamais un mot de passe commun.
- Revoir les droits `FullAccess` et `SendAs` : voir [[Revue_des_droits]].

### 8. Garder des traces
L'audit des boîtes est actif par défaut [S16]. Vérifier que personne ne l'a coupé (`AuditDisabled` doit valoir `False`) et qu'aucun compte n'est exclu :
```powershell
Get-OrganizationConfig | Format-List AuditDisabled
Get-MailboxAuditBypassAssociation -ResultSize Unlimited | Where-Object AuditBypassEnabled
```
L'événement `MailItemsAccessed` aide à savoir quels messages ont été lus lors d'une compromission [S16]. Exporter les journaux vers un outil central : voir [[Journalisation_et_centralisation]].

## Risques et attaques
| Attaque | Signe | Mesure |
|---|---|---|
| Mot de passe volé ou deviné | Connexion depuis un pays ou un appareil inhabituel | Second facteur, accès conditionnel |
| **Vol de session** par page relais | Second facteur réussi, puis connexion d'ailleurs | Second facteur résistant au hameçonnage |
| Consentement piégé | Nouvelle application avec droits sur le courrier | Consentement restreint |
| **Règle de transfert** [S17] | Règle récente, nom vide ou « . » | `AutoForwardingMode Off`, alerte |
| **Règle de dissimulation** [S18] | Réponses rangées dans « Flux RSS » ou supprimées | Revue des règles |
| Message « interne » par envoi direct | Pas de connexion, adresse interne | `RejectDirectSend` |
| Détournement de facture | Changement de compte bancaire | Rappel sur un numéro connu |

Les règles malveillantes ont deux usages : faire **sortir** le courrier et **cacher** les réponses de la victime. Microsoft cite les dossiers *Notes*, *Courrier indésirable* et *Flux RSS* comme cachettes courantes [S19].

### Une boîte est compromise : l'ordre des gestes
1. **Désactiver le compte**, ou à défaut changer le mot de passe.
2. **Révoquer les sessions** : `Revoke-MgUserSignInSession -UserId …`.
3. Retirer les moyens de second facteur et les appareils inconnus.
4. Retirer les **applications** autorisées par le compte.
5. Retirer rôles d'administration, **transferts et règles** ajoutés.
6. Chercher ce qui a été lu et envoyé ; prévenir les correspondants.

Cette suite est celle de Microsoft [S19]. Oublier les étapes 3 à 5 laisse l'attaquant revenir. Copier règles et journaux **avant** de supprimer : voir [[Compte_compromis]] et [[Preservation_des_preuves]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Second facteur pour tous, résistant au hameçonnage pour les administrateurs | Essentiel | Recommandation | [S19] |
| Authentifications anciennes bloquées | Essentiel | Recommandation | [S4] |
| SMTP AUTH désactivé par défaut | Essentiel | Recommandation | [S20] [S3] |
| Transfert automatique externe désactivé | Essentiel | Recommandation | [S20] |
| SPF, DKIM et DMARC pour chaque domaine | Essentiel | Recommandation | [S20] [S21] |
| DKIM en 2048 bits | Essentiel | Norme | [S22] |
| Stratégie prédéfinie Standard | Essentiel | Recommandation | [S12] |
| Stratégie prédéfinie Strict pour les personnes visées | Renforcé | Recommandation | [S12] |
| Messages externes signalés | Essentiel | Recommandation | [S20] |
| Audit des boîtes actif, sans exclusion | Essentiel | Recommandation | [S20] |
| Agendas et contacts non partagés avec tous les domaines | Essentiel | Recommandation | [S20] |
| Envoi direct refusé | Renforcé | Avis | — |
| Consentement aux applications restreint | Renforcé | Recommandation | [S14] |
| Revue des règles et transferts, chaque mois | Renforcé | Avis | — |

Le référentiel de la CISA est écrit pour l'administration américaine, où il s'impose. Ailleurs, c'est un bon guide. Son outil **ScubaGear** compare un abonnement au référentiel, en lecture seule ; il n'a pas été essayé ici.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, avec **PowerShell 7**, sur Windows ou Linux. Aucun abonnement Microsoft 365 n'est nécessaire : les règles de boîte sont fictives.

But : repérer, dans un export, les règles créées par un attaquant.

**`regles.csv`**
```text
MailboxOwnerId,Name,Enabled,ForwardTo,RedirectTo,ForwardAsAttachmentTo,DeleteMessage,MoveToFolder,MarkAsRead,SubjectContainsWords,BodyContainsWords,SubjectOrBodyContainsWords
alice,Lettres d'information,True,,,,False,Lectures,False,newsletter,,
bob,.,True,,,,False,RSS Feeds,True,,,facture virement iban
chloe,Copie,True,"""perso"" [SMTP:chloe.perso@courriel.test]",,,False,,False,,,
david,Équipe,True,"""paie"" [SMTP:paie@bon.test]",,,False,,False,,,
emma,..,True,,,,True,,True,,,piratage phishing
farid,Vieux projets,True,,,,False,Archive,False,projet 2019,,
gina,Alertes,False,,"""x"" [SMTP:x@pirate.test]",,True,,True,,,
```

**`Test-ReglesBoite.ps1`** ; enregistrer en UTF-8
```powershell
# Test-ReglesBoite.ps1 : signale les règles de boîte typiques d'un compte volé
# Entrée : objets de Get-InboxRule, ou lignes d'un export CSV portant les mêmes noms de propriétés
param([Parameter(ValueFromPipeline)]$Regle, [string[]]$Domaines = @('bon.test'))
begin {
    $cachette = 'RSS|Notes|Junk|Indésirable|Archive|Historique|Conversation History|Supprimés|Deleted'
    $argent   = 'facture|invoice|virement|payment|paiement|iban|rib|mot de passe|password|piratage|hack|phish|sécurité'
}
process {
    $s = @()
    $cibles = @($Regle.ForwardTo) + @($Regle.RedirectTo) + @($Regle.ForwardAsAttachmentTo) | Where-Object { $_ }
    foreach ($c in $cibles) {
        if ($c -match '([\w.+-]+)@([\w.-]+)' -and $Domaines -notcontains $Matches[2]) { $s += "3:envoi externe vers $($Matches[0])" }
    }
    $mots = "$($Regle.SubjectContainsWords) $($Regle.BodyContainsWords) $($Regle.SubjectOrBodyContainsWords)"
    if ($mots -match $argent)                      { $s += "2:mots sensibles ($($Matches[0]))" }
    if ("$($Regle.DeleteMessage)" -eq 'True')      { $s += '2:supprime les messages' }
    if ("$($Regle.MoveToFolder)" -match $cachette) { $s += "2:range dans « $($Regle.MoveToFolder) »" }
    if ("$($Regle.MarkAsRead)" -eq 'True')         { $s += '1:marque comme lu' }
    if ("$($Regle.Name)" -match '^[\W_]*.?$')      { $s += '1:nom vide ou réduit à un signe' }
    $note = ($s | ForEach-Object { [int]$_.Split(':')[0] } | Measure-Object -Sum).Sum
    if ($note -ge 3) {
        [pscustomobject]@{ Note = $note; Boite = $Regle.MailboxOwnerId; Regle = $Regle.Name; Active = $Regle.Enabled
                           Motifs = ($s | ForEach-Object { $_.Substring(2) }) -join ' ; ' }
    }
}
```

```powershell
Import-Csv regles.csv | ./Test-ReglesBoite.ps1 | Sort-Object Note -Descending | Format-List
```

Résultat obtenu :
```text
Note   : 6
Boite  : bob
Regle  : .
Active : True
Motifs : mots sensibles (facture) ; range dans « RSS Feeds » ; marque comme lu
         ; nom vide ou réduit à un signe

Note   : 6
Boite  : emma
Regle  : ..
Active : True
Motifs : mots sensibles (piratage) ; supprime les messages ; marque comme lu ;
         nom vide ou réduit à un signe

Note   : 6
Boite  : gina
Regle  : Alertes
Active : False
Motifs : envoi externe vers x@pirate.test ; supprime les messages ; marque
         comme lu

Note   : 3
Boite  : chloe
Regle  : Copie
Active : True
Motifs : envoi externe vers chloe.perso@courriel.test
```

- *Équipe* transfère vers un collègue et *Vieux projets* vers les archives : elles restent sous le seuil.
- *Alertes* est désactivée mais ressort quand même : c'est la trace d'un passage.
- *Copie* est peut-être une simple maladresse de Chloé, mais des données sortent : à traiter.

**Sur un vrai abonnement** (non essayé ici), avec l'accord de votre organisation, car on lit des réglages personnels :
```powershell
Get-Mailbox -ResultSize Unlimited | ForEach-Object { Get-InboxRule -Mailbox $_.PrimarySmtpAddress -IncludeHidden } |
  ./Test-ReglesBoite.ps1 -Domaines 'votre-domaine.fr' | Export-Csv suspects.csv -NoTypeInformation
```
`-IncludeHidden` montre aussi les règles cachées [S23]. Un destinataire interne peut y apparaître sans adresse lisible : le script ne le signale alors pas.

**Questions**
1. Pourquoi changer le mot de passe de Bob ne suffit-il pas ?
2. `AutoForwardingMode Off` aurait-il arrêté la règle d'Emma ?
3. Pourquoi un `include` SPF correct n'empêche-t-il pas l'abus de l'envoi direct ?

*Réponses :* 1. La règle, les sessions ouvertes et les applications autorisées lui survivent. 2. Non : elle ne transfère rien, elle supprime les alertes. 3. Le message arrive quand même ; SPF échoue, mais le tri dépend ensuite du filtrage et de votre DMARC.

## Fiches liées
- [[SPF_autoriser_les_serveurs]]
- [[DKIM_signer_les_messages]]
- [[DMARC_deployer_jusqu_au_rejet]]
- [[Compte_compromis]]
- [[Hameconnage_traiter_un_signalement]]
- [[Authentification_multifacteur]]
- [[SSO_SAML_OpenID_Connect]]
- [[Revue_des_droits]]
- [[SMTP_securite]]
- [[Gerer_une_flotte_MDM]]

## Sources
- [S1] *Deprecation of Basic authentication in Exchange Online*, Microsoft, version page du 2026-07-10, 2026-07-10 — https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online
- [S2] *Exchange Online SMTP AUTH Basic Authentication Deprecation Timeline*, Microsoft, version billet du 2026-01-27, mis à jour, 2026-01-27 — https://techcommunity.microsoft.com/blog/exchange/updated-exchange-online-smtp-auth-basic-authentication-deprecation-timeline/4489835
- [S3] *Enable or disable SMTP AUTH in Exchange Online*, Microsoft, version page du 2026-09-16, 2026-09-16 — https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/authenticated-client-smtp-submission
- [S4] *Block legacy authentication with Conditional Access*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication
- [S5] *Deprecation of Exchange Web Services in Exchange Online*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-ews-exchange-online
- [S6] *Introducing more control over Direct Send in Exchange Online*, Microsoft, version billet du 2025-04-28, mis à jour le 2026-11-16, 2025-04-28 — https://techcommunity.microsoft.com/blog/exchange/introducing-more-control-over-direct-send-in-exchange-online/4408790
- [S7] *Set up SPF to identify valid email sources for your Microsoft 365 domain*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/email-authentication-spf-configure
- [S8] *How to use DKIM for email in your custom domain*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dkim-configure
- [S9] *Set up DMARC to validate email in Microsoft 365*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure
- [S10] *Control external email forwarding*, Microsoft, version page du 2026-08-18, 2026-08-18 — https://learn.microsoft.com/en-us/defender-office-365/outbound-spam-policies-external-email-forwarding
- [S11] *Preset security policies*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/preset-security-policies
- [S12] *Recommendations for Microsoft 365 security settings*, Microsoft, version page du 2026-08-10, 2026-08-10 — https://learn.microsoft.com/en-us/defender-office-365/recommended-settings-for-eop-and-office365
- [S13] *Create allowlists*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/defender-office-365/create-safe-sender-lists-in-office-365
- [S14] *Configure How Users Consent to Applications*, Microsoft, version page du 2025-06-15, 2025-06-15 — https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-user-consent
- [S15] *Create a shared mailbox*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/microsoft-365/admin/email/create-a-shared-mailbox
- [S16] *Manage mailbox auditing*, Microsoft, version page du 2026-06-19, 2026-06-19 — https://learn.microsoft.com/en-us/purview/audit-mailboxes
- [S17] *Email Collection: Email Forwarding Rule (T1114.003)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/techniques/T1114/003/
- [S18] *Hide Artifacts: Email Hiding Rules (T1564.008)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/techniques/T1564/008/
- [S19] *Respond to a compromised email account in Microsoft 365*, Microsoft, version page du 2026-07-03, 2026-07-03 — https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account
- [S20] *M365 Secure Configuration Baseline for Exchange Online (SCuBA)*, CISA, version branche main, consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/cisagov/ScubaGear/main/PowerShell/ScubaGear/baselines/exo.md
- [S21] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S22] *RFC 8301 - Cryptographic Algorithm and Key Usage Update to DKIM*, IETF, version RFC 8301, 2018-01 — https://www.rfc-editor.org/rfc/rfc8301.txt
- [S23] *Get-InboxRule*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/exchangepowershell/get-inboxrule
