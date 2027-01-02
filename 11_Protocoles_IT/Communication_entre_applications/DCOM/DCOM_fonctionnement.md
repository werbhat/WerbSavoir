---
id: SAV-11-031
titre: DCOM - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Communication_entre_applications/DCOM
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "[MS-DCOM] Distributed Component Object Model Remote Protocol"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-dcom/4a893f3d-bd29-48cd-9f43-d9777a4415b0
  - titre: "COM authentication level constants"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/com/com-authentication-level-constants
  - titre: "COM impersonation level constants"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/com/com-impersonation-level-constants
  - titre: "COM and Security Packages"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/com/com-and-security-packages
  - titre: "Schannel (COM)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/com/schannel
  - titre: "Setting Machine-Wide Security Using DCOMCNFG"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/com/setting-machine-wide-security-using-dcomcnfg
  - titre: "KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
  - titre: "[MS-WCCE] Windows Client Certificate Enrollment Protocol"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wcce/446a0fca-7f27-4436-965d-191635518466
  - titre: "Remote Services - Distributed Component Object Model (T1021.003)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1021/003/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DCOM : fonctionnement

## L'essentiel en 3 lignes
- DCOM permet à un programme Windows d'utiliser un **composant d'une autre machine** comme s'il était local.
- Il repose sur RPC : port **135** pour trouver le composant, puis un port **variable** pour lui parler.
- En usine, il vit surtout à travers **OPC Classic** ; ailleurs, il sert à WMI et à la demande de certificats Windows.

## Fonctionnement
### De COM à DCOM
| | Portée |
|---|---|
| **COM** | Entre programmes d'une même machine |
| **DCOM** [S1] | Entre machines, par appels de procédure à distance (RPC) |

| Terme | Rôle |
|---|---|
| **CLSID** | Identifiant unique du composant |
| **AppID** | Regroupe les réglages de sécurité d'une application |
| Interface, IID | Liste de fonctions offertes |
| Activation | Demander la **création** du composant à distance |
| Localisateur de points de terminaison | Service du port 135 : indique le port réel |
| Rappel | Le serveur appelle à son tour le client : abonnement OPC |

### Un appel, étape par étape
```text
Client                                             Serveur
 │ 1. TCP 135 : ouverture, niveau d'authentification  │
 │ ─────────────────────────────────────────────────► │
 │ 2. « active le composant {CLSID} »                 │  droits de lancement vérifiés
 │ ◄── « il répond sur le port 49 812 » ───────────── │
 │ 3. TCP 49 812 : appels de fonctions ─────────────► │  droits d'accès vérifiés
 │ ◄── 4. rappel vers le client, autre port ───────── │  le client devient serveur
```
L'étape 4 explique pourquoi un simple pare-feu échoue : il faut ouvrir **dans les deux sens**.

### Les niveaux d'authentification [S2]
| Niveau | Nom | Garantie |
|---|---|---|
| 1 | *None* | Aucune |
| 2 | *Connect* | Identité vérifiée à la connexion seulement |
| 3 | *Call* | Au début de chaque appel |
| 4 | *Packet* | Origine de chaque paquet |
| **5** | *Packet Integrity* | + **non modifié** : minimum exigé depuis 2023 [S7] |
| **6** | *Packet Privacy* | + **chiffré** |

Le niveau 5 empêche la modification, **pas la lecture**. Pour la confidentialité, il faut le 6.

### Les niveaux d'emprunt d'identité [S3]
| Niveau | Le serveur peut… |
|---|---|
| Anonyme | Rien savoir du client |
| Identifier | Connaître le client, contrôler ses droits |
| **Emprunter l'identité** | Agir comme lui, localement |
| Déléguer | Agir comme lui **sur d'autres machines** : à éviter |

### Qui prouve l'identité ? [S4]
| Mécanisme | Emploi | Avenir |
|---|---|---|
| **Kerberos** | Machines d'un même domaine, désignées par leur **nom** | À privilégier |
| **NTLM** | Hors domaine, compte local, connexion **par adresse IP** | En voie de disparition |
| Négociation | Essaie Kerberos, puis NTLM | Cas courant |
| Schannel (certificats) | Prévu par COM, limité à SSL et TLS 1.0 d'après sa documentation [S5] | **Ne pas employer** |

**DCOM n'utilise donc pas de certificat en pratique.** Ses liens avec les certificats sont indirects : voir [[DCOM_certificats_et_migration]].

### Où se règlent les droits [S6]
`dcomcnfg` › *Services de composants* › *Ordinateurs* › *Poste de travail* › *Configuration DCOM*.

| Réglage | Question posée |
|---|---|
| Autorisations de lancement et d'activation | Qui peut **démarrer** le composant, localement ou à distance ? |
| Autorisations d'accès | Qui peut **appeler** ses fonctions ? |
| Limites de la machine | Plafond pour tous les composants |
| Identité | Sous quel compte tourne-t-il ? |

Préférer les réglages du **composant** à ceux de la machine : élargir le réglage général expose tous les autres.

### Qui s'en sert encore ?

**Légende** : ✅ remplaçable · ⚠️ souvent remplaçable · ❌ encore nécessaire · ⛔ à interdire

| Usage | Peut-on s'en passer ? |
|---|---|
| **OPC DA, HDA, A&E** : [[OPC_Classic]] | ✅ Oui : OPC UA, tunnel |
| WMI à distance | ✅ Oui : WinRM, voir [[WinRM]] |
| Inscription de certificats AD CS [S8] | ❌ Non, si inscription automatique classique |
| Consoles d'administration anciennes | ⚠️ Souvent |
| Office piloté à distance | ⛔ À interdire |

## Risques et attaques
DCOM donne, à un compte autorisé, la possibilité d'**exécuter du code à distance** : MITRE le classe parmi les techniques de déplacement entre machines [S9]. Par défaut, seuls les administrateurs peuvent activer un composant à distance ; les réglages « Tout le monde », faits pour qu'OPC marche, suppriment cette barrière.

| Risque | Cause |
|---|---|
| Composant activable par tous | Droits élargis pendant un dépannage |
| Large plage de ports ouverte | Ports dynamiques |
| Session lisible | Niveau 5 sans chiffrement |
| Compte à privilèges | Identité du composant réglée sur un administrateur |

Failles, durcissement et évolutions : [[DCOM_securite_et_evolutions]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Pas de DCOM entre deux zones ; tunnel ou passerelle (R154) | Renforcé | Recommandation | [S10] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S10] |
| Niveau 5 au minimum, 6 si possible | Essentiel | Norme | [S7] |
| Droits réglés composant par composant | Essentiel | Recommandation | [S9] |
| DCOM désactivé là où il ne sert pas | Renforcé | Recommandation | [S9] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Ces commandes **lisent** le registre d'un poste Windows de test, sans rien modifier.

```powershell
$o = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Ole'
"DCOM actif : $($o.EnableDCOM)"
"Niveau par défaut défini : $(if ($null -eq $o.LegacyAuthenticationLevel) {'non (défaut de Windows)'} else {$o.LegacyAuthenticationLevel})"
$a = Get-ChildItem 'HKLM:\SOFTWARE\Classes\AppID' | Where-Object PSChildName -like '{*'
"Applications déclarées : $(@($a).Count)"
foreach ($v in 'LaunchPermission','AccessPermission','AuthenticationLevel') {
  "- avec $v propre : $(@($a | Where-Object { $_.GetValueNames() -contains $v }).Count)" }
```

Résultat obtenu sur Windows 11 :
```text
DCOM actif : Y
Niveau par défaut défini : non (défaut de Windows)
Applications déclarées : 532
- avec LaunchPermission propre : 274
- avec AccessPermission propre : 240
- avec AuthenticationLevel propre : 31
```

**Questions**
1. Un poste neuf compte plus de 500 applications DCOM. Que risque-t-on à élargir le réglage général ?
2. Une supervision se connecte à `10.60.0.10` plutôt qu'à `SRV-OPC`. Quel mécanisme sera choisi ?
3. Le niveau 5 suffit-il si les recettes de fabrication sont secrètes ?

*Réponses :* 1. Toutes celles sans réglage propre s'ouvrent d'un coup. 2. En général NTLM : Kerberos a besoin d'un nom. 3. Non, il faut le niveau 6 ou un tunnel chiffré.

## Fiches liées
- [[DCOM_securite_et_evolutions]]
- [[DCOM_certificats_et_migration]]
- [[OPC_Classic]]
- [[Kerberos_et_NTLM]]
- [[WinRM]]

## Sources
- [S1] *[MS-DCOM] Distributed Component Object Model Remote Protocol*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-dcom/4a893f3d-bd29-48cd-9f43-d9777a4415b0
- [S2] *COM authentication level constants*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/com/com-authentication-level-constants
- [S3] *COM impersonation level constants*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/com/com-impersonation-level-constants
- [S4] *COM and Security Packages*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/com/com-and-security-packages
- [S5] *Schannel (COM)*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/com/schannel
- [S6] *Setting Machine-Wide Security Using DCOMCNFG*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/com/setting-machine-wide-security-using-dcomcnfg
- [S7] *KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)*, Microsoft, version page consultée, 2026-12-26 — https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
- [S8] *[MS-WCCE] Windows Client Certificate Enrollment Protocol*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wcce/446a0fca-7f27-4436-965d-191635518466
- [S9] *Remote Services: Distributed Component Object Model (T1021.003)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1021/003/
- [S10] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
