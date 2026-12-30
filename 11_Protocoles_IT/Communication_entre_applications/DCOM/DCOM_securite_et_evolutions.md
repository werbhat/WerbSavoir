---
id: SAV-11-032
titre: DCOM - failles, durcissement et évolutions jusqu'en 2026
domaine: 11_Protocoles_IT
sous_domaine: Communication_entre_applications/DCOM
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
  - titre: "Deprecated features in the Windows client"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "How to manage Kerberos KDC usage of RC4 (CVE-2026-20833)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-01-13
    url: https://support.microsoft.com/en-us/topic/how-to-manage-kerberos-kdc-usage-of-rc4-for-service-account-ticket-issuance-changes-related-to-cve-2026-20833-1ebcda33-720a-4da8-93c1-b0496e1910dc
  - titre: "Advancing Windows security - Disabling NTLM by default"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-01-29
    url: https://techcommunity.microsoft.com/blog/windows-itpro-blog/advancing-windows-security-disabling-ntlm-by-default/4489526
  - titre: "COM and Security Packages"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/win32/com/com-and-security-packages
  - titre: "How to configure RPC dynamic port allocation to work with firewalls"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/configure-rpc-dynamic-port-allocation-with-firewalls
  - titre: "Remote Services - Distributed Component Object Model (T1021.003)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T1021/003/
  - titre: "Industroyer (S0604)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0604/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DCOM : failles, durcissement et évolutions jusqu'en 2026

## L'essentiel en 3 lignes
- Depuis **mars 2023**, Windows refuse les activations DCOM sous le niveau 5, **sans retour possible** [S1].
- Le durcissement continue ailleurs : NTLMv1 supprimé, **RC4 retiré de Kerberos en 2026**, NTLM bientôt désactivé par défaut. DCOM en dépend.
- Une vieille liaison OPC peut donc tomber sans qu'on ait touché à DCOM.

## Fonctionnement
### La faille CVE-2021-26414
Un client pouvait s'authentifier à la connexion (niveau 2), puis échanger des messages **non protégés**. Un intercepteur en profitait pour relayer ou modifier la session. Microsoft a relevé le minimum au niveau 5.

| Date [S1] | Effet |
|---|---|
| 8 juin 2021 | Durcissement livré, inactif |
| 14 juin 2022 | Actif, désactivable par le registre |
| Novembre 2022 à janvier 2023 | Les **clients** Windows relèvent eux-mêmes le niveau, sauf activation anonyme |
| **14 mars 2023** | Obligatoire ; la valeur `RequireIntegrityActivationAuthenticationLevel` n'a plus d'effet |

Conséquence souvent ignorée : la plupart des clients OPC **à jour côté Windows** fonctionnent sans modification. Ceux qui échouent sont sur un Windows non corrigé, un système non Windows, ou en activation anonyme.

### Les évolutions qui touchent DCOM sans le nommer
| Changement | Date | Effet possible sur OPC et DCOM |
|---|---|---|
| NTLMv1 supprimé [S2] | Windows 11 24H2, Server 2025 | Vieux postes refusés |
| NTLM déprécié, toutes versions [S2] | En cours | Fonctionne encore |
| **RC4 : audit** [S3] | 13 janvier 2026 | Événements 201 à 209 sur les contrôleurs de domaine |
| **RC4 : AES par défaut** [S3] | 14 avril 2026 | Un compte de service sans clé AES échoue |
| **RC4 : retour arrière supprimé** [S3] | Juillet 2026 | Exception explicite, compte par compte |
| Kerberos sans contact direct avec le domaine, et pour comptes locaux [S4] | Annoncé pour le second semestre 2026, Windows 11 24H2 et Server 2025 | Remplace des cas où seul NTLM marchait |
| **NTLM désactivé par défaut** [S4] | Prochaine version majeure de Windows | Réactivable par stratégie ; Microsoft annonce une prise en charge intégrée de certains cas, dont l'adresse IP et les comptes locaux |

Le lien avec OPC est une **déduction** : DCOM s'appuie sur Kerberos ou NTLM [S5]. Les pages de Microsoft citées ne parlent pas d'OPC. À vérifier sur une maquette.

### Qui est exposé ?
| Situation courante en atelier | Mécanisme | Risque |
|---|---|---|
| Deux postes **hors domaine**, même compte et même mot de passe | NTLM | **À tester** avant la désactivation |
| Connexion par adresse IP | NTLM | À tester ; passer au nom dès maintenant |
| Compte de service ancien, jamais modifié | Peut n'avoir que des clés RC4 | **Déjà réalisé** depuis avril 2026 : changer son mot de passe crée les clés AES |
| Vieux Windows conservé pour OPC | NTLMv1, niveau 2 | Déjà refusé par un serveur récent |
| Domaine, noms, comptes récents | Kerberos AES | Faible |

### Diagnostic par les événements
| Événement | Journal, machine | Sens |
|---|---|---|
| **10036** [S1] | Système, serveur | Client refusé : compte et adresse fournis |
| 10037 [S1] | Système, client | Niveau trop bas, fixé par l'application |
| 10038 [S1] | Système, client | Niveau par défaut trop bas |
| 201 à 209 [S3] | Système, contrôleur de domaine | Dépendance à RC4 |
| 4624, *NTLM* | Sécurité, serveur | Sessions encore en NTLM |

| Symptôme | Piste |
|---|---|
| Panne après la mise à jour du **serveur** | 10036 : client non corrigé |
| Panne générale après avril 2026 | RC4, événements 201 à 209 |
| `0x80070005` | Droits, ou niveau refusé |
| `0x800706BA` | Port 135 ou plage dynamique |
| Lecture correcte, pas d'abonnement | Rappel bloqué vers le client |

### Durcir ce qui reste
| | Réglage | Détail |
|---|---|---|
| 1 | Comptes | Un compte de service par application, sans droit d'administration, clés AES |
| 2 | Droits | Lancement et accès pour **ce** compte, sur **ce** composant ; ni « Tout le monde » ni « ANONYMOUS LOGON » |
| 3 | Niveau | 6 si client et serveur l'acceptent |
| 4 | Noms | Se connecter par nom, dans un domaine **industriel** séparé |
| 5 | Ports | Plage réduite [S6] : valeurs `Ports`, `PortsInternetAvailable`, `UseInternetPorts` sous `HKLM\Software\Microsoft\Rpc\Internet`, puis redémarrage |
| 6 | Pare-feu | 135 et cette plage, entre deux adresses seulement |
| 7 | Surveillance | 10036, activation depuis une machine inattendue |

Au point 5, Microsoft conseille au moins une centaine de ports au-dessus de 5000. DCOM ne traverse **pas** la traduction d'adresses [S6].

### Fausses solutions
| Tentation | Pourquoi non |
|---|---|
| Désinstaller le correctif | Rouvre la faille, bloque tous les suivants |
| Remettre l'ancienne valeur de registre | Sans effet depuis mars 2023 |
| « Tout le monde » en contrôle total | Tout poste du réseau peut écrire |
| Même compte administrateur sur tous les postes | Un poste pris, tous pris |
| Geler Windows Update | La dette grandit, le jour de la panne aussi |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Relais d'authentification | Niveau faible, NTLM | Niveau 5 ou 6, Kerberos |
| **Déplacement de machine en machine** [S7] | Compte administrateur volé | Pare-feu entre postes, comptes séparés |
| Énumération des serveurs OPC | Accès au réseau | Cloisonnement : Industroyer l'a fait [S8] |
| Mot de passe de service retrouvé hors ligne | Ticket en RC4 [S3] | AES, mot de passe long et aléatoire |
| Écriture de consignes | Droits trop larges | Lecture seule |

MITRE conseille de **désactiver DCOM** là où il est inutile, de garder le pare-feu Windows actif et de restreindre chaque composant [S7].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Pas de DCOM entre deux zones ; tunnel ou passerelle (R154) | Renforcé | Recommandation | [S9] |
| Correctifs Windows en place sur clients et serveurs | Essentiel | Norme | [S1] |
| Événements 10036 à 10038 surveillés | Essentiel | Recommandation | [S1] |
| Événements 201 à 209 traités, comptes de service en AES | Essentiel | Recommandation | [S3] |
| Inventaire des usages de NTLM et plan de sortie | Renforcé | Recommandation | [S4] |
| DCOM limité ou désactivé, composant par composant | Renforcé | Recommandation | [S7] |
| Plage de ports réduite si DCOM traverse un pare-feu | Renforcé | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-scapy tshark
mkdir -p ~/lab && cd ~/lab
```

**`dcom.py`**
```python
# dcom.py : fabrique dcom.pcap, des ouvertures de session DCOM (aucun trafic émis)
import struct, uuid
from scapy.all import IP, TCP, Raw, wrpcap
SRV, trames, t = "10.60.0.10", [], [1000.0]
ACTIV = uuid.UUID("000001a0-0000-0000-c000-000000000046")   # activation d'un composant à distance
NDR = uuid.UUID("8a885d04-1ceb-11c9-9fe8-08002b104860")
def bind(client, port, auth=None):
    corps = struct.pack("<HHIBBH", 4280, 4280, 0, 1, 0, 0) + struct.pack("<HBB", 0, 1, 0)
    corps += ACTIV.bytes_le + struct.pack("<HH", 0, 0) + NDR.bytes_le + struct.pack("<I", 2)
    jeton = b""
    if auth:
        typ, niveau = auth
        jeton = b"NTLMSSP\0" + struct.pack("<II", 1, 0xe2088297) + b"\0" * 16 if typ == 10 else b"\x60\x28" + b"\0" * 40
        corps += struct.pack("<BBBBI", typ, niveau, 0, 0, 1)
    tete = struct.pack("<BBBB4sHHI", 5, 0, 11, 3, b"\x10\0\0\0", 16 + len(corps) + len(jeton), len(jeton), 1)
    t[0] += 1; p = IP(src=client, dst=SRV) / TCP(sport=port, dport=135, flags="PA", seq=1, ack=1) / Raw(tete + corps + jeton)
    p.time = t[0]; trames.append(p)
bind("10.60.0.21", 50001, (9, 5))     # supervision récente : négociation Kerberos/NTLM, intégrité
bind("10.60.0.22", 50002, (16, 6))    # Kerberos, chiffrement
bind("10.60.0.23", 50003, (10, 2))    # vieux client OPC : NTLM, « connexion » seulement
bind("10.60.0.23", 50004, (10, 2))
bind("10.60.0.24", 50005)             # anonyme
bind("192.168.5.40", 50006, (10, 5))  # hors de la zone industrielle
wrpcap("dcom.pcap", trames)
```

**`audit_dcom.py`**
```python
# audit_dcom.py capture.pcap réseau_autorisé : niveau et type d'authentification de chaque client DCOM
import collections, ipaddress, subprocess, sys
NIV = {1: "aucune", 2: "connexion", 3: "appel", 4: "paquet", 5: "intégrité", 6: "chiffrement"}
TYP = {9: "négociée", 10: "NTLM", 16: "Kerberos"}
zone = ipaddress.ip_network(sys.argv[2]); vus = collections.Counter()
o = subprocess.run(["tshark", "-n", "-r", sys.argv[1], "-Y", "dcerpc.pkt_type == 11", "-T", "fields", "-E", "separator=|",
     "-e", "ip.src", "-e", "dcerpc.auth_type", "-e", "dcerpc.auth_level"], capture_output=True, text=True).stdout
for l in o.splitlines():
    ip, typ, niv = l.split("|"); vus[ip, int(typ or 0), int(niv or 1)] += 1
for (ip, typ, niv), n in sorted(vus.items(), key=lambda x: x[0][2]):
    a = []
    if niv < 5: a.append("REFUSÉ par un Windows à jour (événement 10036)")
    if typ == 10: a.append("dépend de NTLM, en voie de disparition")
    if niv == 5: a.append("intègre mais lisible")
    if ipaddress.ip_address(ip) not in zone: a.append("HORS ZONE")
    print(f"{ip:14} x{n} {TYP.get(typ, 'aucune'):9} niveau {niv} ({NIV[niv]}) : {' ; '.join(a) or 'correct'}")
```

```bash
python3 dcom.py
python3 audit_dcom.py dcom.pcap 10.60.0.0/24
```

Résultat obtenu :
```text
10.60.0.24     x1 aucune    niveau 1 (aucune) : REFUSÉ par un Windows à jour (événement 10036)
10.60.0.23     x2 NTLM      niveau 2 (connexion) : REFUSÉ par un Windows à jour (événement 10036) ; dépend de NTLM, en voie de disparition
10.60.0.21     x1 négociée  niveau 5 (intégrité) : intègre mais lisible
192.168.5.40   x1 NTLM      niveau 5 (intégrité) : dépend de NTLM, en voie de disparition ; intègre mais lisible ; HORS ZONE
10.60.0.22     x1 Kerberos  niveau 6 (chiffrement) : correct
```

**Ce que l'exercice ne couvre pas** : la capture est **fabriquée** ; aucun serveur OPC n'a été installé, et les commandes de réglage Windows n'ont pas été exécutées. Sur une vraie capture du port 135, le même script s'utilise tel quel, **avec autorisation**.

**Questions**
1. Lequel de ces clients tombera en panne le premier, et lequel plus tard ?
2. Pourquoi `192.168.5.40` est-il le plus urgent, alors que son niveau est accepté ?
3. Un Kerberos de niveau 6 est-il à l'abri du retrait de RC4 ?

*Réponses :* 1. `10.60.0.23` et l'anonyme sont déjà refusés ; les clients NTLM sont à tester avant la désactivation de NTLM. 2. Il vient d'une autre zone : un flux DCOM ne devrait pas la franchir. 3. Pas forcément : cela dépend des clés du compte de service.

## Fiches liées
- [[DCOM_fonctionnement]]
- [[DCOM_certificats_et_migration]]
- [[OPC_Classic]]
- [[Kerberos_et_NTLM]]
- [[Journaux_d_evenements_Windows]]
- [[Gestion_des_correctifs]]

## Sources
- [S1] *KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)*, Microsoft, version page consultée, 2026-12-26 — https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
- [S2] *Deprecated features in the Windows client*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S3] *How to manage Kerberos KDC usage of RC4 (CVE-2026-20833)*, Microsoft, version page consultée, 2026-01-13 — https://support.microsoft.com/en-us/topic/how-to-manage-kerberos-kdc-usage-of-rc4-for-service-account-ticket-issuance-changes-related-to-cve-2026-20833-1ebcda33-720a-4da8-93c1-b0496e1910dc
- [S4] *Advancing Windows security: Disabling NTLM by default*, Microsoft, version page consultée, 2026-01-29 — https://techcommunity.microsoft.com/blog/windows-itpro-blog/advancing-windows-security-disabling-ntlm-by-default/4489526
- [S5] *COM and Security Packages*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows/win32/com/com-and-security-packages
- [S6] *How to configure RPC dynamic port allocation to work with firewalls*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/configure-rpc-dynamic-port-allocation-with-firewalls
- [S7] *Remote Services: Distributed Component Object Model (T1021.003)*, MITRE ATT&CK, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T1021/003/
- [S8] *Industroyer (S0604)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0604/
- [S9] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
