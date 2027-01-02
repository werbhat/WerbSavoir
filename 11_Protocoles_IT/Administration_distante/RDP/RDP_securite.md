---
id: SAV-11-019
titre: RDP - sécurité
domaine: 11_Protocoles_IT
sous_domaine: Administration_distante/RDP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Remote Services - Remote Desktop Protocol (T1021.001)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1021/001/
  - titre: "Remote Credential Guard"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/remote-credential-guard
  - titre: "Remote Service Session Hijacking - RDP Hijacking (T1563.002)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1563/002/
  - titre: "Midnight Blizzard conducts large-scale spear-phishing campaign using RDP files"
    organisme: Microsoft
    version: "page consultée"
    date: 2024-10-29
    url: https://www.microsoft.com/en-us/security/blog/2024/10/29/midnight-blizzard-conducts-large-scale-spear-phishing-campaign-using-rdp-files/
  - titre: "Enable Remote Desktop on your PC"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/clients/remote-desktop-allow-access
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# RDP : sécurité

## L'essentiel en 3 lignes
- RDP est une porte d'entrée classique des rançongiciels : **mot de passe deviné ou volé**, puis progression de machine en machine [S1].
- Quatre règles : pas d'Internet, **NLA**, second facteur, et **ne pas laisser ses identifiants** sur la machine visitée.
- Nouveau danger : le fichier `.rdp` reçu par courriel, qui **offre vos disques** à un inconnu [S4].

## Fonctionnement
### Le problème des identifiants laissés derrière soi
Une session RDP ordinaire dépose sur le serveur de quoi vous imiter. Si ce serveur est compromis, votre compte l'est aussi.

**Légende** : ✅ protégé · ❌ exposé

| | RDP ordinaire | *Restricted Admin* | *Remote Credential Guard* |
|---|---|---|---|
| Identifiants envoyés | ❌ **Oui** | ✅ Non | ✅ Non [S2] |
| Identité pour rebondir plus loin | La vôtre | Celle de la **machine** | La vôtre, demandes renvoyées à votre poste [S2] |
| Kerberos obligatoire | Non | Non | **Oui**, pas de repli NTLM [S2] |
| Faut-il être administrateur du serveur ? | Non | Oui | Non |
| Emploi conseillé | Utilisateurs | Dépannage d'une machine suspecte | **Administration courante** |

```powershell
mstsc /remoteGuard /v:srv01.exemple.fr
```
Le serveur doit l'accepter : valeur `DisableRestrictedAdmin` à 0 [S2], ou la stratégie équivalente. Attention, *Restricted Admin* permet aussi une connexion avec une **empreinte volée** : à réserver aux serveurs d'administration protégés.

Une session ouverte par *Remote Credential Guard* protège le secret, mais un attaquant déjà présent sur le serveur peut agir **pendant** la session.

### Donner un accès depuis l'extérieur
| Solution | Avis |
|---|---|
| Port 3389 ouvert | **Jamais** |
| Autre port | Non : trouvé en quelques heures |
| Liste d'adresses | Insuffisant seul |
| **VPN avec second facteur**, puis RDP | Bien |
| **Passerelle RDP** en HTTPS, second facteur | Bien ; à corriger très vite |
| **Bastion** avec enregistrement | Le mieux pour l'administration : [[Bastion_d_administration]] |

### Réglages à imposer par stratégie
*Configuration ordinateur › Modèles d'administration › Composants Windows › Services Bureau à distance*

| Réglage | Valeur |
|---|---|
| Authentification au niveau du réseau | Activée |
| Couche de sécurité | SSL (TLS) |
| Niveau de chiffrement | Élevé |
| Redirection des lecteurs, du presse-papiers | Désactivée sauf besoin |
| Fin d'une session déconnectée | 1 à 4 heures [S1] |
| Durée d'inactivité | 15 à 30 minutes |
| Demander toujours le mot de passe | Activé |

Et par droits d'utilisateur : « **Interdire** l'ouverture de session par les services Bureau à distance » pour les comptes de service et les administrateurs du domaine sur les machines ordinaires.

### Le pare-feu Windows
```powershell
# N'accepter RDP que depuis le bastion (à lancer en administrateur, sur une machine de test)
Set-NetFirewallRule -DisplayGroup 'Remote Desktop' -RemoteAddress 10.20.0.10
Get-NetFirewallRule -DisplayGroup 'Remote Desktop' | Get-NetFirewallAddressFilter
```
Sur un Windows en français, le groupe s'appelle « Bureau à distance ». Commande non exécutée ici : elle modifie le pare-feu.

### Fichiers `.rdp` piégés
En octobre 2024, Microsoft a décrit une campagne qui envoyait des fichiers `.rdp` **signés** à des milliers de personnes [S4]. L'ouverture connectait le poste à un serveur de l'attaquant, avec disques, presse-papiers et périphériques.

| Parade | Où |
|---|---|
| Bloquer la pièce jointe `.rdp` | Passerelle de messagerie |
| Bloquer 3389 **sortant** vers Internet | Pare-feu |
| Interdire les fichiers `.rdp` non signés ou d'éditeur inconnu | Stratégie de groupe |
| Expliquer | « Un vrai support n'envoie pas de fichier de connexion » |

### Détecter
| Événement | Lecture |
|---|---|
| 4625 en série, puis 4624 type 10 | Mot de passe **trouvé** |
| 4624 type 10 depuis un poste ordinaire | Progression latérale |
| 1149 depuis une adresse inconnue | Accès réseau réussi |
| 4778 / 4779 | Reconnexion, déconnexion |
| `tscon.exe` lancé par le compte Système | Reprise de la session d'autrui [S3] |
| Port 3389 sortant | Fichier piégé |

Requêtes prêtes à l'emploi : [[Guide_Wazuh]], [[Guide_Splunk]].

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Essais de mots de passe | Port exposé | Pas d'exposition, verrouillage, second facteur |
| Identifiants achetés | Mot de passe seul | Second facteur |
| Vol d'identifiants sur un serveur | RDP ordinaire | *Remote Credential Guard*, niveaux |
| **Détournement d'une session déconnectée** [S3] | Droits Système sur le serveur | Fermer les sessions |
| Faille non corrigée | Service exposé | Correctifs, NLA |
| Fichier `.rdp` | Courriel | Blocage |
| Faux serveur | Certificat ignoré | Autorité interne |

**Première vérification après un incident** : lister les ouvertures de session de type 10 sur trente jours, machine par machine.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S6] |
| RDP jamais accessible depuis Internet ; passerelle ou VPN | Essentiel | Recommandation | [S1] |
| NLA exigée | Essentiel | Recommandation | [S5] |
| Second facteur pour tout accès distant | Essentiel | Recommandation | [S1] |
| *Remote Credential Guard* pour l'administration | Renforcé | Recommandation | [S2] |
| Durée limitée des sessions | Essentiel | Recommandation | [S1] |
| Pièces jointes `.rdp` et RDP sortant bloqués | Essentiel | Recommandation | [S4] |
| Service désactivé s'il ne sert pas | Essentiel | Recommandation | [S1] |
| Enregistrement des sessions d'administration | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Aucune connexion RDP n'est ouverte : on **lit** des fichiers inventés. Python 3 suffit.

```bash
python3 --version; mkdir -p ~/lab && cd ~/lab
```

**`sain.rdp`**
```ini
full address:s:srv-fichiers.exemple.test
username:s:EXEMPLE\alice.adm
authentication level:i:1
enablecredsspsupport:i:1
redirectclipboard:i:0
redirectprinters:i:0
drivestoredirect:s:
prompt for credentials:i:1
```

**`recu_par_courriel.rdp`**
```ini
full address:s:support-exemple.invalid
authentication level:i:0
enablecredsspsupport:i:0
redirectclipboard:i:1
redirectprinters:i:1
redirectsmartcards:i:1
redirectwebauthn:i:1
drivestoredirect:s:*
remoteapplicationmode:i:1
remoteapplicationname:s:Test de sécurité
remoteapplicationprogram:s:||outil
```

**`audit_rdp.py`**
```python
# Lit des fichiers .rdp SANS les ouvrir et signale les réglages dangereux
import sys, pathlib
INTERNE = (".exemple.test",)
R = [("authentication level", lambda v: v != "1", "le serveur n'est pas vérifié avec certitude"), ("enablecredsspsupport", lambda v: v == "0", "NLA désactivée"),
     ("drivestoredirect", lambda v: v != "", "vos DISQUES sont offerts au serveur"), ("redirectclipboard", lambda v: v == "1", "presse-papiers partagé"),
     ("redirectsmartcards", lambda v: v == "1", "carte à puce utilisable à distance"), ("redirectwebauthn", lambda v: v == "1", "clé de sécurité utilisable à distance"),
     ("remoteapplicationmode", lambda v: v == "1", "une fenêtre distante imite un programme local"), ("password 51", lambda v: True, "mot de passe enregistré")]
for f in map(pathlib.Path, sys.argv[1:]):
    b = f.read_bytes(); t = b.decode("utf-16" if b[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig")
    d = {l.split(":", 2)[0].lower(): l.split(":", 2)[2].strip() for l in t.splitlines() if l.count(":") >= 2}
    a = [m for c, k, m in R if c in d and k(d[c])]; s = d.get("full address", "?")
    if not s.split(":")[0].endswith(INTERNE): a.insert(0, "serveur EXTÉRIEUR")
    if "signature" not in d: a.append("fichier non signé")
    print(f"{f.name} -> {s} : {len(a)} point(s)"); [print("   -", x) for x in a]
```

```bash
python3 audit_rdp.py sain.rdp recu_par_courriel.rdp
```

Résultat obtenu :
```text
sain.rdp -> srv-fichiers.exemple.test : 1 point(s)
   - fichier non signé
recu_par_courriel.rdp -> support-exemple.invalid : 9 point(s)
   - serveur EXTÉRIEUR
   - le serveur n'est pas vérifié avec certitude
   - NLA désactivée
   - vos DISQUES sont offerts au serveur
   - presse-papiers partagé
   - carte à puce utilisable à distance
   - clé de sécurité utilisable à distance
   - une fenêtre distante imite un programme local
   - fichier non signé
```

Pour un audit de vos propres machines, en lecture seule :
```powershell
$k='HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server'
[pscustomobject]@{ Ouvert = (gp $k).fDenyTSConnections -eq 0
  NLA = (gp "$k\WinStations\RDP-Tcp").UserAuthentication -eq 1
  Port = (gp "$k\WinStations\RDP-Tcp").PortNumber }
```

**Questions**
1. Quel réglage du second fichier est le plus grave ?
2. Une signature valide suffirait-elle à le rendre sûr ?
3. Quelle règle de pare-feu l'aurait neutralisé, même ouvert ?

*Réponses :* 1. `drivestoredirect:s:*` : tous les disques sont lisibles par le serveur. 2. Non : ceux de la campagne étaient signés. 3. Le blocage de 3389 en sortie.

## Fiches liées
- [[RDP_fonctionnement]]
- [[Bastion_d_administration]]
- [[Modele_d_administration_en_niveaux]]
- [[WinRM]]
- [[Certificats_RDP_et_802_1X_avec_AD_CS]]

## Sources
- [S1] *Remote Services: Remote Desktop Protocol (T1021.001)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1021/001/
- [S2] *Remote Credential Guard*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/security/identity-protection/remote-credential-guard
- [S3] *Remote Service Session Hijacking: RDP Hijacking (T1563.002)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1563/002/
- [S4] *Midnight Blizzard conducts large-scale spear-phishing campaign using RDP files*, Microsoft, version page consultée, 2024-10-29 — https://www.microsoft.com/en-us/security/blog/2024/10/29/midnight-blizzard-conducts-large-scale-spear-phishing-campaign-using-rdp-files/
- [S5] *Enable Remote Desktop on your PC*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/clients/remote-desktop-allow-access
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
