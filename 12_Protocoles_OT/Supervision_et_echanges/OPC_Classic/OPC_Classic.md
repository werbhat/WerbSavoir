---
id: SAV-12-017
titre: OPC Classic (DA, HDA, A&E) et DCOM
domaine: 12_Protocoles_OT
sous_domaine: Supervision_et_echanges/OPC_Classic
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "OPC Classic"
    organisme: OPC Foundation
    version: "page consultée"
    date: 2026-12-26
    url: https://opcfoundation.org/about/opc-technologies/opc-classic/
  - titre: "KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)"
    organisme: Microsoft
    version: "page consultée"
    date: 2023-03-20
    url: https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
  - titre: "Default dynamic port range for TCP/IP"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/default-dynamic-port-range-tcpip-chang
  - titre: "Industroyer2 - Industroyer reloaded"
    organisme: ESET Research
    version: "page consultée"
    date: 2022-04-12
    url: https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OPC Classic (DA, HDA, A&E) et DCOM

## L'essentiel en 3 lignes
- OPC Classic relie automates et supervision **sous Windows**, au moyen de **COM/DCOM** [S1].
- Difficile à filtrer : après le port 135, Windows choisit un port **dynamique** dans une large plage.
- La cible est la migration vers [[OPC_UA_fonctionnement|OPC UA]] ; en attendant : une seule machine, un tunnel, ou des ports fixes.

## Fonctionnement
### Trois spécifications
| Sigle [S1] | Contenu |
|---|---|
| **OPC DA** | Valeurs en temps réel, avec heure et **qualité** |
| **OPC HDA** | Historique |
| **OPC A&E** | Alarmes et événements |

La *qualité* compte autant que la valeur : une donnée « mauvaise » ou « incertaine » ne doit pas être affichée comme bonne.

### Pourquoi DCOM pose problème
```text
Client OPC                                 Serveur OPC
   │  TCP 135 : « où est ce composant ? »      │
   │ ────────────────────────────────────────► │
   │ ◄──────────────  « port 51 234 »          │
   │  TCP 51 234 : lecture des valeurs         │
   │ ◄──────────────────────────────────────►  │
   │ ◄── le serveur RAPPELLE le client (abonnement)
```
| Difficulté | Conséquence |
|---|---|
| Port tiré au hasard, 49152 à 65535 par défaut [S3] | Règle de pare-feu trop large |
| Rappel du serveur vers le client | Ouverture dans **les deux sens** |
| Comptes Windows des deux côtés | Souvent réglé avec « Tout le monde » |
| Traduction d'adresses | Ne fonctionne pas |
| Dépendance à Windows | Vieilles versions conservées |

### Le durcissement DCOM de Microsoft
| Date [S2] | Effet |
|---|---|
| 8 juin 2021 | Durcissement disponible, inactif |
| 14 juin 2022 | Actif, désactivable |
| **14 mars 2023** | Actif, **sans retour possible** |

Le niveau d'authentification doit être au moins *Packet Integrity* (niveau 5) [S2]. Un vieux client OPC peut cesser de fonctionner après mise à jour.

| Événement, journal *Système* [S2] | Côté | Sens |
|---|---|---|
| 10036 | Serveur | Un client trop faible a été refusé : nom et adresse fournis |
| 10037 | Client | Niveau trop bas, fixé par l'application |
| 10038 | Client | Niveau trop bas, valeur par défaut |

**Ne pas désinstaller le correctif** : mettre à jour le client, ou employer un tunnel.

### Architectures

**Légende** : ✅ bon choix · ⚠️ sous condition · ⛔ à éviter

| Solution | Sécurité | Effort |
|---|---|---|
| DCOM à travers un pare-feu | ⛔ **À éviter** | Fort |
| Client et serveur sur la **même machine** | ⚠️ Bonne, si elle est cloisonnée | Faible |
| **Tunnel OPC** : un petit logiciel de chaque côté, un seul port, chiffré | ✅ Bonne | Moyen |
| **Passerelle OPC UA** devant l'ancien serveur | ✅ Très bonne | Moyen |
| Remplacement par OPC UA | ✅ La cible | Fort |

```text
Zone automate                       DMZ             Zone gestion
[Serveur OPC DA + passerelle UA] ──► TCP 4840 ──►  [Client OPC UA]
   DCOM reste DANS la machine         signé, chiffré
```

### Plan de migration
1. Lister serveurs, clients, versions, comptes, données lues **et écrites**.
2. Regrouper client et serveur quand c'est possible.
3. Installer la passerelle UA, en lecture seule d'abord.
4. Basculer un client à la fois ; comparer les valeurs pendant une semaine.
5. Désactiver l'accès DCOM distant.

### Si DCOM doit rester
| Réglage | Où |
|---|---|
| Réduire la plage de ports | `dcomcnfg` › *Propriétés* › *Protocoles par défaut*, puis pare-feu |
| Compte dédié, droits de lancement et d'accès limités | `dcomcnfg`, sur **ce** composant seulement |
| Niveau *Intégrité des paquets* ou mieux | Client et serveur |
| Aucune entrée « Tout le monde » ou « ANONYMOUS LOGON » | Droits d'accès |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Fonctionne en local, pas à distance | Pare-feu, droits DCOM |
| Lecture oui, abonnement non | Rappel serveur vers client bloqué |
| « Accès refusé », `0x80070005` | Compte ou droits |
| « Serveur RPC non disponible », `0x800706BA` | Port 135 ou plage dynamique |
| Panne juste après une mise à jour | Événements 10036 à 10038 |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Plage dynamique ouverte | Exposition de **tous** les services RPC de Windows | Tunnel, ports fixes |
| Droits « Tout le monde » | Écriture par n'importe quel compte | Compte dédié |
| Vieux Windows gardé pour OPC | Failles non corrigées | Isoler, migrer |
| Correctif DCOM retiré | Faille CVE-2021-26414 rouverte | Mettre le client à jour |
| Énumération des points OPC par un code malveillant | Cartographie du procédé, comme l'a fait Industroyer avec OPC DA [S4] | Cloisonner, surveiller |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) ; zone dédiée, refus par défaut (R101, R102) | Essentiel | Recommandation | [S5] |
| Protocoles sécurisés et interopérables privilégiés : OPC UA (R155) | Renforcé | Recommandation | [S5] |
| Pas de DCOM entre deux zones ; tunnel ou passerelle (R154) | Renforcé | Recommandation | [S5] |
| Durcissement DCOM actif, événements 10036 à 10038 surveillés | Essentiel | Recommandation | [S2] |
| Compte dédié, sans droit d'administration | Essentiel | Avis | — |
| Lecture seule pour les clients de gestion | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Les commandes suivantes **lisent** des réglages, sans rien modifier ; à lancer sur votre poste Windows de test, dans PowerShell.

```powershell
# 1. DCOM est-il actif ?
(Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Ole').EnableDCOM
# 2. Clients trop faibles refusés depuis 30 jours
$f = @{ LogName='System'; Id=10036,10037,10038; StartTime=(Get-Date).AddDays(-30) }
@(Get-WinEvent -FilterHashtable $f -ErrorAction SilentlyContinue).Count
# 3. Plage de ports que le pare-feu devrait ouvrir
netsh int ipv4 show dynamicport tcp
# 4. Service qui répond sur le port 135
Get-NetTCPConnection -LocalPort 135 -State Listen | Select-Object LocalAddress, OwningProcess
```

Résultat obtenu sur Windows 11 (extrait) :
```text
Y
0
Port de démarrage   : 49152
Nombre de ports     : 16384
LocalAddress OwningProcess
::                    2208
0.0.0.0               2208
```

**Ce que l'exercice ne couvre pas** : aucun serveur OPC Classic n'a été installé.

**Questions**
1. Combien de ports faudrait-il ouvrir pour DCOM sans réglage ?
2. L'événement 10036 apparaît sur le serveur. Quelle machine faut-il corriger ?
3. Pourquoi une passerelle UA **sur la même machine** que le serveur DA est-elle préférable ?

*Réponses :* 1. Toute la plage affichée, soit 16 384 ports, dans les deux sens. 2. Le client, dont l'adresse est dans le message. 3. DCOM ne traverse plus le réseau.

## Fiches liées
- [[OPC_UA_fonctionnement]]
- [[OPC_UA_securite]]
- [[Comparatif_des_protocoles_OT]]
- [[Guide_PowerShell]]
- [[DCOM_fonctionnement]]
- [[DCOM_securite_et_evolutions]]
- [[DCOM_certificats_et_migration]]

## Sources
- [S1] *OPC Classic*, OPC Foundation, version page consultée, 2026-12-26 — https://opcfoundation.org/about/opc-technologies/opc-classic/
- [S2] *KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)*, Microsoft, version page consultée, 2023-03-20 — https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
- [S3] *Default dynamic port range for TCP/IP*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/default-dynamic-port-range-tcpip-chang
- [S4] *Industroyer2: Industroyer reloaded*, ESET Research, version page consultée, 2022-04-12 — https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
