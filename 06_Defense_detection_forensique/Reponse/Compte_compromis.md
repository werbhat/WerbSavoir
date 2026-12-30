---
id: SAV-06-012
titre: Compte compromis - contenir, nettoyer, rendre l'accès
domaine: 06_Defense_detection_forensique
sous_domaine: Reponse
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Respond to a compromised email account"
    organisme: Microsoft
    version: "page du 2026-07-17"
    date: 2026-07-17
    url: https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account
  - titre: "Phishing (T1566)"
    organisme: MITRE ATT&CK
    version: "2.8"
    date: 2026-09-18
    url: https://attack.mitre.org/techniques/T1566/
  - titre: "Brute Force (T1110)"
    organisme: MITRE ATT&CK
    version: "2.8"
    date: 2026-11-03
    url: https://attack.mitre.org/techniques/T1110/
  - titre: "Steal Web Session Cookie (T1539)"
    organisme: MITRE ATT&CK
    version: "1.5"
    date: 2026-11-03
    url: https://attack.mitre.org/techniques/T1539/
  - titre: "Multi-Factor Authentication Request Generation (T1621)"
    organisme: MITRE ATT&CK
    version: "1.2"
    date: 2025-10-24
    url: https://attack.mitre.org/techniques/T1621/
  - titre: "App consent grant investigation"
    organisme: Microsoft
    version: "page du 2026-11-04"
    date: 2026-11-04
    url: https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-app-consent
  - titre: "Valid Accounts (T1078)"
    organisme: MITRE ATT&CK
    version: "3.0"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1078/
  - titre: "Revoke user access in Microsoft Entra ID"
    organisme: Microsoft
    version: "page du 2026-06-19"
    date: 2026-06-19
    url: https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access
  - titre: "Continuous access evaluation in Microsoft Entra"
    organisme: Microsoft
    version: "page du 2026-04-08"
    date: 2026-04-08
    url: https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-continuous-access-evaluation
  - titre: "Token theft playbook"
    organisme: Microsoft
    version: "page du 2026-11-04"
    date: 2026-11-04
    url: https://learn.microsoft.com/en-us/security/operations/token-theft-playbook
  - titre: "Phishing investigation playbook"
    organisme: Microsoft
    version: "page du 2026-11-04"
    date: 2026-11-04
    url: https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-phishing
  - titre: "4625(F) - An account failed to log on"
    organisme: Microsoft
    version: "page du 2026-03-29"
    date: 2026-03-29
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625
  - titre: "L'hameçonnage ou phishing"
    organisme: Cybermalveillance.gouv.fr
    version: "mise à jour du 2026-10-26"
    date: 2026-10-26
    url: https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing
  - titre: "Active Directory Forest Recovery - Reset the krbtgt password"
    organisme: Microsoft
    version: "page du 2025-05-22"
    date: 2025-05-22
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password
  - titre: "Account Manipulation (T1098)"
    organisme: MITRE ATT&CK
    version: "2.8"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1098/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Compte compromis : contenir, nettoyer, rendre l'accès

## L'essentiel en 3 lignes
- **Changer le mot de passe ne suffit pas** : sessions ouvertes, applications autorisées et méthodes MFA ajoutées par l'attaquant survivent [S1].
- L'ordre utile : **bloquer le compte**, **révoquer les sessions**, **retirer les persistances**, puis rendre l'accès [S1].
- Un compte compromis en cache souvent d'autres : repartir de l'adresse IP et de l'application suspectes, pas seulement de l'utilisateur.

## Fonctionnement
### Comment un compte est pris
| Méthode | Technique ATT&CK | Ce que l'on voit dans les journaux |
|---|---|---|
| Hameçonnage | T1566 [S2] | Connexion depuis un lieu nouveau, peu après un clic |
| Pulvérisation de mots de passe : un mot de passe essayé sur beaucoup de comptes | T1110 [S3] | Échecs sur de nombreux comptes depuis une même adresse, puis un succès |
| Réutilisation d'un mot de passe volé ailleurs | T1110 [S3] | Succès du premier coup, sans échec |
| Vol du cookie de session | T1539 [S4] | Session active depuis un autre lieu, MFA indiquée comme déjà faite |
| Fatigue MFA : demandes de validation répétées | T1621 [S5] | Série de demandes refusées, puis une acceptée |
| Application malveillante autorisée par l'utilisateur | Consentement OAuth [S6] | Nouveau consentement, puis lecture de la boîte par une application |

Dans tous les cas, l'attaquant utilise ensuite un **compte valide** (T1078) : rien ne ressemble à un programme malveillant, et l'antivirus ne voit rien [S7].

### Mot de passe, session, jeton : trois choses différentes
C'est le point qui explique la plupart des échecs de remédiation. Exemple de Microsoft Entra ID [S8] :

| Élément | Durée de vie | Effet d'un changement de mot de passe |
|---|---|---|
| Jeton d'accès | 1 heure par défaut | Reste valable jusqu'à son expiration, sauf évaluation continue |
| Jeton d'actualisation | Longue | À révoquer explicitement |
| Cookie de session de l'application | Fixée par **l'application** | Entra ID ne peut pas le révoquer directement |

L'**évaluation continue de l'accès** réduit ce délai pour Exchange, SharePoint et Teams : désactivation du compte, changement de mot de passe et révocation des jetons sont pris en compte presque en temps réel, avec un délai pouvant aller jusqu'à 15 minutes [S9]. Les autres applications gardent leur propre session : il faut la couper **dans chaque application**.

### Étape 1, qualifier l'alerte
Signes relevés par Microsoft pour une boîte compromise [S1] :

- messages disparus ou supprimés ;
- règle de boîte qui transfère vers l'extérieur, ou qui déplace vers *Notes*, *Courrier indésirable* ou *Flux RSS* ;
- messages inconnus dans les éléments envoyés ou supprimés ;
- fiche de contact modifiée (téléphone, nom) ;
- verrouillages répétés, envoi bloqué, signature inhabituelle.

Avant de conclure, éliminer les explications banales : voyage, VPN, partage de connexion, nouveau téléphone. **Appeler** l'utilisateur, ne pas lui écrire : l'attaquant lit peut-être la boîte.

### Étape 2, contenir
Compte Microsoft 365 ou Entra ID [S1] [S8] :

```powershell
Connect-MgGraph -Scopes "User.ReadWrite.All","User.RevokeSessions.All","Device.ReadWrite.All"
$u = Get-MgUser -Search "UserPrincipalName:'alice@example.org'" -ConsistencyLevel eventual
Update-MgUser -UserId $u.Id -AccountEnabled:$false      # 1. bloquer
Revoke-MgUserSignInSession -UserId $u.Id                # 2. révoquer les jetons d'actualisation
Get-MgUserRegisteredDevice -UserId $u.Id -All |         # 3. bloquer ses appareils enregistrés
  ForEach-Object { Update-MgDevice -DeviceId $_.Id -AccountEnabled:$false }
```

Compte Active Directory [S8] :

```powershell
Disable-ADAccount -Identity alice
$m1 = Read-Host -AsSecureString "Mot de passe provisoire"
$m2 = Read-Host -AsSecureString "Mot de passe définitif"
Set-ADAccountPassword -Identity alice -Reset -NewPassword $m1
Set-ADAccountPassword -Identity alice -Reset -NewPassword $m2
```

Pourquoi deux fois ? Pour limiter le *pass-the-hash*, en particulier quand la réplication des mots de passe est lente [S8]. Pour un compte synchronisé, le changement se fait dans l'annuaire local [S1].

> Désactiver un compte peut arrêter un service. Mesurer l'effet avant d'agir sur un compte de service ou de direction [S10]. Pour un compte de service, prévoir le nouveau secret et le redémarrage dans le même créneau.

Compte Linux, équivalent local :

```bash
usermod --lock --expiredate 1 alice      # bloque le mot de passe et le compte, donc aussi les clés SSH
loginctl terminate-user alice            # ferme les sessions ouvertes
crontab -l -u alice                      # tâches laissées en place
ls -l ~alice/.ssh/authorized_keys        # clés ajoutées
```

### Étape 3, retirer les persistances
À vérifier une par une ; c'est la liste de Microsoft, complétée [S1] :

| Persistance | Vérification | Correction |
|---|---|---|
| Méthode MFA ajoutée | Méthodes d'authentification du compte | Retirer celles que l'utilisateur ne reconnaît pas |
| Mot de passe d'application | Informations de sécurité du compte | Supprimer : il **n'est pas** révoqué par le changement de mot de passe |
| Application autorisée | Consentements de l'utilisateur | **Désactiver** plutôt que supprimer : supprimée, elle peut revenir au prochain consentement [S6] |
| Transfert de la boîte | `Get-Mailbox` | Vider les champs de transfert |
| Règles de boîte, même cachées | `Get-InboxRule -IncludeHidden` | Supprimer |
| Rôle d'administration ajouté | Attributions de rôle | Retirer |
| Appareil enregistré | Appareils du compte | Désactiver, puis supprimer après l'enquête |
| Délégation sur une autre boîte | Droits de la boîte | Retirer |

```powershell
Get-Mailbox alice@example.org | Format-List Forwarding*Address,DeliverTo*
Get-InboxRule -Mailbox alice@example.org -IncludeHidden |
  Format-List Name,Enabled,RedirectTo,Forward*,Identity
```

Garder une **copie** de chaque élément avant de le supprimer : le nom de la règle ou l'identifiant de l'application sert à chercher les autres victimes.

### Étape 4, mesurer l'étendue
1. **Pivoter** : quels autres comptes ont utilisé la même adresse IP, le même agent, la même application ?
2. **Lister les accès** : messages lus, fichiers téléchargés, applications ouvertes entre la première connexion suspecte et le blocage.
3. **Chercher la suite** : messages envoyés aux collègues ou aux clients, demandes de changement de RIB.
4. **Remonter à l'origine** : si c'est un message, appliquer [[Hameconnage_traiter_un_signalement]] ; si c'est un poste infecté, l'isoler **avant** de donner le nouveau mot de passe.

Les journaux d'Entra ID ne sont gardés que 30 ou 90 jours selon la licence : les exporter dès le début [S11]. Voir aussi [[Journaux_du_cloud]].

Sur Windows, l'événement **4625** décrit un échec d'ouverture de session. Champs utiles : le type d'ouverture (`3` réseau, `10` bureau à distance), l'adresse source et le sous-statut, par exemple `0xC000006A` pour un mot de passe faux [S12].

### Étape 5, rendre l'accès
- Donner le nouveau mot de passe **de vive voix** ou en personne, jamais par la messagerie touchée [S1].
- Réenregistrer la MFA avec l'utilisateur présent, si possible avec une méthode **résistante à l'hameçonnage** : voir [[Authentification_multifacteur]].
- Faire changer le mot de passe partout où il était réutilisé [S13].
- Surveiller le compte plusieurs semaines.
- Prévenir les correspondants qui ont reçu des messages frauduleux.
- Si la boîte contenait des données personnelles, évaluer la violation : voir [[Fuite_de_donnees]].

### Cas des comptes à privilèges
Un administrateur compromis change l'échelle : on ne traite plus un compte, mais le système. Il faut examiner toutes ses actions, les comptes qu'il a créés et, si le domaine a pu être atteint, réinitialiser `krbtgt` deux fois, à 10 heures d'intervalle au moins [S14]. La marche à suivre rejoint alors [[Repondre_a_un_rancongiciel]].

## Risques et attaques
| Situation | Pourquoi c'est un piège |
|---|---|
| « On a changé le mot de passe, c'est réglé » | L'application autorisée continue de lire la boîte |
| MFA active, donc compte jugé sain | Un cookie volé contient une MFA déjà validée ; le vol de session contourne certaines MFA [S4] |
| Un seul compte examiné | La pulvérisation vise tout l'annuaire [S3] |
| Règle de boîte supprimée sans copie | L'indice qui relie les victimes disparaît |
| Réponse envoyée par courriel à la victime | Lue par l'attaquant |
| Compte de service exclu de l'enquête « pour ne rien casser » | C'est souvent celui qui a le plus de droits et pas de MFA |

La modification du compte lui-même (droits, clés, appareils) est la technique T1098, qui sert à garder l'accès [S15].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Désactiver le compte pendant l'enquête | Essentiel | Recommandation | [S1] |
| Révoquer les sessions, en plus du mot de passe | Essentiel | Recommandation | [S8] |
| Vérifier règles, transferts, MFA, applications et rôles | Essentiel | Recommandation | [S1] |
| Ne pas transmettre le nouveau mot de passe par la messagerie | Essentiel | Recommandation | [S1] |
| Changer le mot de passe sur tous les services où il était réutilisé | Essentiel | Recommandation | [S13] |
| Réinitialiser deux fois un mot de passe Active Directory compromis | Renforcé | Recommandation | [S8] |
| Désactiver, plutôt que supprimer, une application malveillante | Renforcé | Recommandation | [S6] |
| Exporter les journaux d'identité vers un stockage long | Renforcé | Recommandation | [S11] |
| Bloquer le transfert automatique vers l'extérieur | Renforcé | Avis | WerbSavoir |
| Réserver le consentement des applications aux administrateurs | Renforcé | Avis | WerbSavoir |
| MFA résistante à l'hameçonnage pour les administrateurs | Renforcé | Recommandation | [S1] |
| Prévoir un compte d'administration de secours, hors de la fédération et surveillé | Élevé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Journal entièrement fictif ; adresses réservées à la documentation.

Objectif : partir d'une connexion suspecte, trouver les autres victimes et les persistances.

1. Créez `connexions.jsonl` :

```json
{"t":"2026-12-14T07:58:00Z","type":"connexion","compte":"alice","ip":"192.0.2.10","pays":"FR","resultat":"ok","mfa":"faite","session":"s1"}
{"t":"2026-12-14T08:03:00Z","type":"connexion","compte":"bob","ip":"192.0.2.11","pays":"FR","resultat":"ok","mfa":"faite","session":"s2"}
{"t":"2026-12-14T08:20:00Z","type":"connexion","compte":"alice","ip":"203.0.113.50","pays":"XX","resultat":"ok","mfa":"jeton","session":"s3"}
{"t":"2026-12-14T08:22:00Z","type":"mfa_ajoutee","compte":"alice","ip":"203.0.113.50","detail":"application d'authentification","session":"s3"}
{"t":"2026-12-14T08:25:00Z","type":"regle_boite","compte":"alice","ip":"203.0.113.50","detail":"objet contient facture -> dossier Flux RSS","session":"s3"}
{"t":"2026-12-14T08:31:00Z","type":"consentement","compte":"alice","ip":"203.0.113.50","detail":"application Lecteur PDF Pro, Mail.Read offline_access","session":"s3"}
{"t":"2026-12-14T09:02:00Z","type":"connexion","compte":"carla","ip":"203.0.113.50","pays":"XX","resultat":"echec","mfa":"-","session":"-"}
{"t":"2026-12-14T09:02:20Z","type":"connexion","compte":"david","ip":"203.0.113.50","pays":"XX","resultat":"echec","mfa":"-","session":"-"}
{"t":"2026-12-14T09:02:40Z","type":"connexion","compte":"bob","ip":"203.0.113.50","pays":"XX","resultat":"echec","mfa":"-","session":"-"}
{"t":"2026-12-14T09:03:00Z","type":"connexion","compte":"emma","ip":"203.0.113.50","pays":"XX","resultat":"ok","mfa":"non demandée","session":"s4"}
{"t":"2026-12-14T09:40:00Z","type":"motdepasse_change","compte":"alice","ip":"192.0.2.10","detail":"par le support"}
{"t":"2026-12-14T10:05:00Z","type":"lecture_boite","compte":"alice","ip":"203.0.113.50","detail":"application Lecteur PDF Pro, 412 messages","session":"app"}
```

2. Créez `enquete.py`, puis lancez `python enquete.py` :

```python
import collections, json
from datetime import datetime
ev = [json.loads(l) for l in open("connexions.jsonl", encoding="utf-8")]
h = lambda e: datetime.fromisoformat(e["t"])
print("1. Changement de pays en moins de 2 heures"); dernier = {}; suspectes = set()
for e in ev:
    if e["type"] != "connexion" or e["resultat"] != "ok": continue
    p = dernier.get(e["compte"])
    if p and p["pays"] != e["pays"] and (h(e) - h(p)).total_seconds() < 7200:
        print(f"   {e['compte']} : {p['pays']} puis {e['pays']} en {(h(e)-h(p)).seconds // 60} min, session {e['session']}, MFA : {e['mfa']}"); suspectes.add(e["ip"])
    dernier[e["compte"]] = e
print("2. Pivot sur les adresses suspectes :", sorted(suspectes)); vus = collections.defaultdict(list)
for e in ev:
    if e["ip"] in suspectes: vus[e["compte"]].append(e)
for c, l in vus.items():
    ok = any(e["type"] != "connexion" or e["resultat"] == "ok" for e in l)
    print(f"   {c} : {'COMPROMIS' if ok else 'visé, échec'} ({len(l)} événements)")
print("3. Persistance à retirer")
for e in ev:
    if e["ip"] in suspectes and e["type"] in ("mfa_ajoutee", "regle_boite", "consentement"): print("  ", e["compte"], "|", e["type"], "|", e["detail"])
print("4. Activité après le changement de mot de passe")
chg = {e["compte"]: h(e) for e in ev if e["type"] == "motdepasse_change"}
for e in ev:
    if e["ip"] in suspectes and e["compte"] in chg and h(e) > chg[e["compte"]]: print("  ", e["t"], e["compte"], e["type"], "|", e["detail"])
```

3. Résultat obtenu :

```text
1. Changement de pays en moins de 2 heures
   alice : FR puis XX en 22 min, session s3, MFA : jeton
2. Pivot sur les adresses suspectes : ['203.0.113.50']
   alice : COMPROMIS (5 événements)
   carla : visé, échec (1 événements)
   david : visé, échec (1 événements)
   bob : visé, échec (1 événements)
   emma : COMPROMIS (1 événements)
3. Persistance à retirer
   alice | mfa_ajoutee | application d'authentification
   alice | regle_boite | objet contient facture -> dossier Flux RSS
   alice | consentement | application Lecteur PDF Pro, Mail.Read offline_access
4. Activité après le changement de mot de passe
   2026-12-14T10:05:00Z alice lecture_boite | application Lecteur PDF Pro, 412 messages
```

4. Interprétez :
   - **Alice** : la MFA est notée `jeton`, sans nouvelle validation. C'est le signe d'une session volée, pas d'un mot de passe deviné.
   - **Emma** n'avait rien signalé. Seul le pivot sur l'adresse IP la fait apparaître : la MFA ne lui a pas été demandée.
   - Le support a changé le mot de passe d'Alice à 9 h 40, et la boîte est encore lue à 10 h 05, par l'application autorisée. **C'est la leçon de la fiche.**
5. Écrivez, dans l'ordre, les actions pour Alice et pour Emma. Sont-elles identiques ?
6. Limite : le critère « deux pays en moins de deux heures » produit des faux positifs avec les VPN et les réseaux mobiles. Quelle liste d'exceptions prévoir, et qui la valide ?

L'exercice a été exécuté tel quel, sans réseau. Les commandes PowerShell viennent de la documentation de Microsoft et n'ont pas été exécutées, faute de locataire de test. Côté Linux, seule la commande `usermod` a été vérifiée, dans un conteneur jetable.

## Fiches liées
- [[Gestion_d_un_incident]]
- [[Hameconnage_traiter_un_signalement]]
- [[Fuite_de_donnees]]
- [[Repondre_a_un_rancongiciel]]
- [[Authentification_multifacteur]]
- [[Journaux_du_cloud]]
- [[Regles_Sigma]]
- [[MITRE_ATT_CK]]
- [[Durcir_Exchange_Online]]
- [[Telephone_perdu_vole_ou_espionne]]

## Sources
- [S1] *Respond to a compromised email account*, Microsoft, version page du 2026-07-17, 2026-07-17 — https://learn.microsoft.com/en-us/defender-office-365/responding-to-a-compromised-email-account
- [S2] *Phishing (T1566)*, MITRE ATT&CK, version 2.8, 2026-09-18 — https://attack.mitre.org/techniques/T1566/
- [S3] *Brute Force (T1110)*, MITRE ATT&CK, version 2.8, 2026-11-03 — https://attack.mitre.org/techniques/T1110/
- [S4] *Steal Web Session Cookie (T1539)*, MITRE ATT&CK, version 1.5, 2026-11-03 — https://attack.mitre.org/techniques/T1539/
- [S5] *Multi-Factor Authentication Request Generation (T1621)*, MITRE ATT&CK, version 1.2, 2025-10-24 — https://attack.mitre.org/techniques/T1621/
- [S6] *App consent grant investigation*, Microsoft, version page du 2026-11-04, 2026-11-04 — https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-app-consent
- [S7] *Valid Accounts (T1078)*, MITRE ATT&CK, version 3.0, 2026-05-12 — https://attack.mitre.org/techniques/T1078/
- [S8] *Revoke user access in Microsoft Entra ID*, Microsoft, version page du 2026-06-19, 2026-06-19 — https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access
- [S9] *Continuous access evaluation in Microsoft Entra*, Microsoft, version page du 2026-04-08, 2026-04-08 — https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-continuous-access-evaluation
- [S10] *Token theft playbook*, Microsoft, version page du 2026-11-04, 2026-11-04 — https://learn.microsoft.com/en-us/security/operations/token-theft-playbook
- [S11] *Phishing investigation playbook*, Microsoft, version page du 2026-11-04, 2026-11-04 — https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-phishing
- [S12] *4625(F): An account failed to log on*, Microsoft, version page du 2026-03-29, 2026-03-29 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625
- [S13] *L'hameçonnage ou phishing*, Cybermalveillance.gouv.fr, version mise à jour du 2026-10-26, 2026-10-26 — https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing
- [S14] *Active Directory Forest Recovery - Reset the krbtgt password*, Microsoft, version page du 2025-05-22, 2025-05-22 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password
- [S15] *Account Manipulation (T1098)*, MITRE ATT&CK, version 2.8, 2026-05-12 — https://attack.mitre.org/techniques/T1098/
