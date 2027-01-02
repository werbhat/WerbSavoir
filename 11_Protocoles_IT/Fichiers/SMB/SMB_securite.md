---
id: SAV-11-022
titre: SMB - sécurité
domaine: 11_Protocoles_IT
sous_domaine: Fichiers/SMB
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "SMBv1 is not installed by default in Windows"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/smbv1-not-installed-by-default-in-windows
  - titre: "Detect, enable, and disable SMBv1, SMBv2, and SMBv3 in Windows"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/detect-enable-and-disable-smbv1-v2-v3
  - titre: "Overview of SMB signing"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-signing-overview
  - titre: "Control SMB signing behavior"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-signing
  - titre: "What's new in Windows 11, version 24H2"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/whats-new/whats-new-windows-11-version-24h2
  - titre: "SMB security enhancements"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-security
  - titre: "Secure SMB Traffic in Windows Server"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-secure-traffic
  - titre: "SMB over QUIC"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-over-quic
  - titre: "SMB authentication rate limiter"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/configure-smb-authentication-rate-limiter
  - titre: "Block NTLM connections on SMB"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-ntlm-blocking
  - titre: "How to enable insecure guest logons in SMB2 and SMB3"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/storage/file-server/enable-insecure-guest-logons-smb2-and-smb3
  - titre: "smb.conf - manuel"
    organisme: Samba
    version: "page consultée"
    date: 2026-12-26
    url: https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html
  - titre: "Microsoft Security Bulletin MS17-010 - Critical"
    organisme: Microsoft
    version: "page consultée"
    date: 2017-03-14
    url: https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
  - titre: "Remote Services - SMB/Windows Admin Shares (T1021.002)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1021/002/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SMB : sécurité

## L'essentiel en 3 lignes
- Cinq actions : **supprimer SMB 1**, **signer**, **chiffrer** le sensible, **fermer 445 entre postes**, **réduire les droits**.
- La signature bloque le **relais** : sans elle, l'authentification d'une victime peut être rejouée vers un serveur.
- Les réglages par défaut diffèrent beaucoup selon la version de Windows : les vérifier, ne pas les supposer.

## Fonctionnement
### Signature et chiffrement
| | Signature | Chiffrement |
|---|---|---|
| Empêche | Modification, **relais** | Lecture, modification, relais |
| Depuis | SMB 2 | SMB 3.0 |
| Algorithmes récents | AES-GMAC | AES-128-GCM ; AES-256-GCM avec Windows 11 et Server 2022 [S6] |
| Se règle | Client et serveur | Par serveur **ou** par partage |

### Signature exigée par défaut : l'état réel

**Légende** : ✅ oui · ❌ non · ❔ non confirmé

| Système | Entrant | Sortant |
|---|---|---|
| Contrôleur de domaine [S3] | ✅ Oui | – |
| Windows 11 24H2 Entreprise, Pro, Éducation [S4] | ✅ Oui | ✅ Oui |
| Windows 11 24H2 **Famille** | ❔ **Sources divergentes** | ❔ **Sources divergentes** |
| Windows Server 2025 [S4] | ❌ **Non** | ✅ Oui |
| Versions antérieures | ❔ À vérifier et à imposer | ❔ À vérifier et à imposer |

**Divergence** : pour l'édition Famille, la page sur la signature dit que rien n'est exigé [S4], alors que la page des nouveautés de la 24H2 inclut cette édition [S5]. Trancher par la commande ci-dessous, sur la machine elle-même.
```powershell
Get-SmbServerConfiguration | Select-Object RequireSecuritySignature, EncryptData, RejectUnencryptedAccess, EnableSMB1Protocol
Get-SmbClientConfiguration | Select-Object RequireSecuritySignature
```
`EnableSecuritySignature` ne sert à **rien** depuis SMB 2 [S3] : seul « exiger » compte.

### Durcir un serveur Windows
```powershell
# À essayer en test : un ancien copieur ou NAS peut cesser de fonctionner
Set-SmbServerConfiguration -RequireSecuritySignature $true
Set-SmbShare -Name compta -EncryptData $true
Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol
```
Commandes non exécutées ici. `RejectUnencryptedAccess` refuse les clients qui ne savent pas chiffrer.

### Qui emploie encore SMB 1 ?
1. Activer l'audit : `Set-SmbServerConfiguration -AuditSmb1Access $true` [S2].
2. Attendre un cycle complet : fin de mois, sauvegarde, copieurs.
3. Lire l'événement 3000 du journal `SMBServer/Audit` [S2].
4. Corriger ou isoler, puis désinstaller.

### Pare-feu
| Flux 445 | Décision [S7] |
|---|---|
| Internet → entreprise | **Bloquer** |
| Entreprise → Internet | **Bloquer** : évite d'envoyer une empreinte NTLM dehors |
| Poste → poste | Bloquer |
| Poste → serveurs de fichiers, contrôleurs | Autoriser |
| Administration → tout | Autoriser depuis les postes dédiés |

### Protections récentes
| Fonction | Apport |
|---|---|
| Ralentissement des échecs [S9] | 2 secondes entre deux essais NTLM ratés, sur Server 2025 et 11 24H2 |
| Refus de NTLM côté client [S10] | N'envoie pas d'empreinte à un serveur inconnu |
| Invité refusé [S11] | Par défaut sur les versions récentes |
| **SMB sur QUIC** [S8] | Accès extérieur chiffré, sans VPN ; à activer volontairement |

### Samba
| Ligne [S12] | Effet |
|---|---|
| `server min protocol = SMB3_11` | Dialecte minimal |
| `server signing = mandatory` | Signature exigée |
| `server smb encrypt = required` | Chiffrement exigé |
| `map to guest = Never` | Pas d'invité |
| `restrict anonymous = 2` | Pas d'énumération |
| `valid users = @compta` | Groupe autorisé |

### Contre les rançongiciels
| Mesure | Pourquoi |
|---|---|
| Pas de lecteur réseau en écriture « pour tous » | Limite ce qui sera chiffré |
| Clichés instantanés **et** sauvegarde hors ligne | Les clichés sont effacés par l'attaquant |
| Alerte sur volume de fichiers renommés | Arrêt rapide |
| Fichiers leurres | Alerte précoce |

## Risques et attaques
| Attaque | Mécanisme | Parade |
|---|---|---|
| **Relais NTLM** | L'authentification d'une victime est transmise ailleurs | **Signature exigée**, Kerberos |
| Partages d'administration [S14] | Compte volé, `ADMIN$` | 445 fermé entre postes, mots de passe locaux uniques |
| Failles de SMB 1 [S13] | Exécution de code à distance | Suppression |
| Empreinte envoyée dehors | Lien `\\serveur-inconnu\…` dans un document | 445 sortant bloqué, NTLM refusé |
| Énumération | Session anonyme | `restrict anonymous` |
| Vol de données | Droits trop larges | Moindre privilège, audit |

### Détecter
| Événement | Sens |
|---|---|
| **5140** / 5145 | Accès à un partage / à un fichier précis |
| 4624 type 3 de poste à poste | Progression latérale |
| 7045 | **Service installé** : souvent juste après un accès à `ADMIN$` |
| 3000, `SMBServer/Audit` | SMB 1 employé |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| SMB 1 désinstallé partout | Essentiel | Recommandation | [S1] |
| 445 bloqué depuis et vers Internet, et entre postes | Essentiel | Recommandation | [S7] |
| Signature exigée, côté client **et** serveur | Essentiel | Recommandation | [S3] |
| Chiffrement des partages sensibles | Renforcé | Recommandation | [S6] |
| Accès invité et anonyme interdits | Essentiel | Recommandation | [S11] |
| NTLM réduit puis refusé | Renforcé | Recommandation | [S10] |
| Accès aux partages sensibles journalisé | Renforcé | Avis | — |
| SMB sur QUIC plutôt que 445 pour un accès extérieur | Élevé | Recommandation | [S8] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y samba smbclient tshark tcpdump
mkdir -p ~/lab && cd ~/lab
```

Reprendre `samba.sh` de la fiche [[SMB_fonctionnement]].
```bash
C() { smbclient -s smb.conf "$@" 2>&1 | grep -oE "NT_\w+|budget 2027|protocol negotiation failed.*|bonjour" | sort -u | head -2; }
essais() {
  bash samba.sh $1; tcpdump -i lo -w $1.pcap -U port 445 2>/dev/null & sleep 1
  echo "- invité lit « public »       : $(C -N //127.0.0.1/public -c 'get note.txt -')"
  echo "- ancien dialecte SMB 1      : $(C -U alice%Mdp-lab-alice --option='client min protocol=NT1' --option='client max protocol=NT1' //127.0.0.1/compta -c 'get budget.txt -')"
  echo "- alice, chiffrement demandé : $(C -U alice%Mdp-lab-alice --client-protection=encrypt //127.0.0.1/compta -c 'get budget.txt -')"
  echo "- alice, sans le demander    : $(C -U alice%Mdp-lab-alice --client-protection=sign //127.0.0.1/compta -c 'get budget.txt -')"
  sleep 1; pkill -x tcpdump; sleep .3
  echo "- « budget 2027 » lisible sur le réseau : $(tshark -n -r $1.pcap -Y 'frame contains "budget 2027"' 2>/dev/null | wc -l) trame(s)"
}
echo "== Serveur ouvert"; essais ouvert
echo "== Serveur durci"; essais durci
echo "== Journal : qui a essayé ?"; grep -hoE "user \[.* status .NT_[A-Z_]+." smbd.log* | sed -E 's/ at \[.*(status)/ \1/' | sort | uniq -c | tail -5
```

Résultat obtenu :
```text
== Serveur ouvert
- invité lit « public »       : bonjour
- ancien dialecte SMB 1      : budget 2027
- alice, chiffrement demandé : budget 2027
- alice, sans le demander    : budget 2027
- « budget 2027 » lisible sur le réseau : 2 trame(s)
== Serveur durci
- invité lit « public »       : NT_STATUS_ACCESS_DENIED
- ancien dialecte SMB 1      : NT_STATUS_INVALID_NETWORK_RESPONSE
- alice, chiffrement demandé : budget 2027
- alice, sans le demander    : budget 2027
- « budget 2027 » lisible sur le réseau : 0 trame(s)
== Journal : qui a essayé ?
      5 user [WORKGROUP]\[alice] status [NT_STATUS_OK]
      2 user [WORKGROUP]\[root] status [NT_STATUS_NO_SUCH_USER]
      1 user []\[] status [NT_STATUS_OK]
```

**Questions**
1. Dans le serveur durci, le client « sans le demander » réussit. Est-ce une faille ?
2. Avec le serveur ouvert, l'une des lectures d'alice est chiffrée. Pourquoi n'est-ce pas suffisant ?
3. Le journal montre `root` sans compte. D'où vient cet essai ?

*Réponses :* 1. Non : le serveur **impose** le chiffrement, la capture ne montre rien. 2. Cela dépend du bon vouloir du client. 3. De l'essai « invité », que le client envoie sous le nom de l'utilisateur local.

## Fiches liées
- [[SMB_fonctionnement]]
- [[Kerberos_et_NTLM]]
- [[Modele_d_administration_en_niveaux]]
- [[Pare_feu_principes_et_regles]]

## Sources
- [S1] *SMBv1 is not installed by default in Windows*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/smbv1-not-installed-by-default-in-windows
- [S2] *Detect, enable, and disable SMBv1, SMBv2, and SMBv3 in Windows*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/troubleshoot/detect-enable-and-disable-smbv1-v2-v3
- [S3] *Overview of SMB signing*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-signing-overview
- [S4] *Control SMB signing behavior*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-signing
- [S5] *What's new in Windows 11, version 24H2*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/whats-new/whats-new-windows-11-version-24h2
- [S6] *SMB security enhancements*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-security
- [S7] *Secure SMB Traffic in Windows Server*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-secure-traffic
- [S8] *SMB over QUIC*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-over-quic
- [S9] *SMB authentication rate limiter*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/configure-smb-authentication-rate-limiter
- [S10] *Block NTLM connections on SMB*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-ntlm-blocking
- [S11] *How to enable insecure guest logons in SMB2 and SMB3*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/storage/file-server/enable-insecure-guest-logons-smb2-and-smb3
- [S12] *smb.conf - manuel*, Samba, version page consultée, 2026-12-26 — https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html
- [S13] *Microsoft Security Bulletin MS17-010 - Critical*, Microsoft, version page consultée, 2017-03-14 — https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
- [S14] *Remote Services: SMB/Windows Admin Shares (T1021.002)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1021/002/
