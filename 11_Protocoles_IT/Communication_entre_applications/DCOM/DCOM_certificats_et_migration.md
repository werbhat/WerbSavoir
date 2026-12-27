---
id: SAV-11-033
titre: DCOM, certificats et migration vers OPC UA
domaine: 11_Protocoles_IT
sous_domaine: Communication_entre_applications/DCOM
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "[MS-WCCE] Windows Client Certificate Enrollment Protocol"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wcce/446a0fca-7f27-4436-965d-191635518466
  - titre: "KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
  - titre: "Certificate security posture assessments (ESC8, ESC11)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates
  - titre: "KB5005413 - Mitigating NTLM Relay Attacks on AD CS"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://support.microsoft.com/en-us/topic/kb5005413-mitigating-ntlm-relay-attacks-on-active-directory-certificate-services-ad-cs-3612b773-4043-4aa9-b23d-b87910cd3429
  - titre: "KB5014754 - Certificate-based authentication changes on Windows domain controllers"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://support.microsoft.com/en-us/topic/kb5014754-certificate-based-authentication-changes-on-windows-domain-controllers-ad2c23b0-15d8-4340-a468-4d4f3b188f16
  - titre: "Windows Secure Boot certificate expiration and CA updates"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-05-18
    url: https://support.microsoft.com/en-us/servicing/os/secure-boot/2025/06/windows-secure-boot-certificate-expiration-and-ca-updates
  - titre: "OPC UA Part 4 - Determining if a Certificate is trusted"
    organisme: OPC Foundation
    version: "1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/Core/Part4/v105/docs/6.1.3
  - titre: "OPC UA Part 12 - Certificate management"
    organisme: OPC Foundation
    version: "1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/specs/OPC-10000-12/7.1
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# DCOM, certificats et migration vers OPC UA

## L'essentiel en 3 lignes
- DCOM s'appuie sur des **comptes Windows**, OPC UA sur des **certificats** : migrer, c'est remplacer un problème de droits par un problème de PKI.
- Quatre sujets de certificats se croisent : l'inscription AD CS **par DCOM**, la connexion par certificat, **Secure Boot 2026**, et les certificats OPC UA.
- La panne type après migration : un certificat **expiré** un dimanche, que personne ne suivait.

## Fonctionnement
### 1. L'inscription de certificats passe par DCOM
Le protocole Windows de demande de certificats est un ensemble d'interfaces **DCOM** [S1]. Conséquences :

| Situation | Effet |
|---|---|
| DCOM désactivé partout | L'inscription automatique cesse, **les certificats expirent plus tard** |
| Autorité dans une autre zone que l'atelier | 135 et ports dynamiques vers l'autorité : à éviter |
| Client trop ancien | Refusé par le durcissement de 2023 [S2] |

L'autorité offre aussi une interface RPC distincte. Sans chiffrement obligatoire, elle est exposée au relais (**ESC11**) ; la protection est active par défaut, mais souvent retirée pour de vieux clients [S3] :
```powershell
certutil -setreg CA\InterfaceFlags +IF_ENFORCEENCRYPTICERTREQUEST
```
L'interface **web** d'inscription a la même faiblesse (**ESC8**) : HTTPS et protection étendue exigés, ou suppression [S4]. Voir [[Durcissement_AD_CS]].

*Avis* : pour l'atelier, une **autorité industrielle séparée**, ou une demande transférée par fichier, évite d'ouvrir DCOM entre zones.

### 2. La connexion par certificat est devenue stricte
Un certificat qui ouvre une session doit être lié au compte de façon **forte**. Le mode de compatibilité a pris fin le **9 septembre 2025** [S5].

| Événement du contrôleur de domaine [S5] | Sens |
|---|---|
| 39 | Certificat valide, mais lien faible avec le compte |
| 40 | Certificat plus ancien que le compte |
| 41 | Identifiant de sécurité différent |

Touchés en atelier : cartes d'opérateur, Wi-Fi et 802.1X par certificat, vieux modèles. Remède : réémettre le certificat, ou le relier explicitement au compte.

### 3. Secure Boot : les certificats de 2011 ont expiré en 2026
| Certificat de 2011 [S6] | Expiré le | Remplaçant |
|---|---|---|
| KEK | 24 juin 2026 | KEK 2K CA 2023 |
| UEFI CA (tiers) | 27 juin 2026 | UEFI CA 2023, Option ROM UEFI CA 2023 |
| Windows Production PCA | **19 octobre 2026** | Windows UEFI CA 2023 |

Un PC industriel non mis à jour **démarre toujours**, et les correctifs ordinaires s'installent ; il ne reçoit plus les nouvelles protections du **démarrage** [S6]. Les machines hors ligne n'ont pas pu se mettre à jour seules : les recenser, puis suivre la procédure de Microsoft et du constructeur. Ne pas désactiver Secure Boot pour « régler » le sujet.

### 4. Les certificats d'OPC UA
Chaque application a **son** certificat ; chaque application tient **sa** liste de confiance [S7].

| Contrôle [S7] | Si échec |
|---|---|
| Structure, signature | Refus **toujours** |
| Chaîne jusqu'à une autorité connue | Refus |
| Présence dans la liste de confiance | Refus tant qu'un administrateur n'a pas approuvé |
| Dates de validité, nom | Un administrateur peut choisir d'ignorer, avec trace |

| Modèle de confiance | Pour | Contre |
|---|---|---|
| Auto-signés, échangés à la main | Simple à trois | Ingérable à trente |
| **Autorité interne** | On approuve l'autorité, pas chaque appareil | Une PKI à tenir, liste de révocation à diffuser |
| **Gestionnaire central** (GDS) [S8] | Renouvellement automatisé | Nouveau serveur critique |

Avec un gestionnaire : en mode *pull*, l'application vient chercher ses certificats ; en mode *push*, le gestionnaire les dépose dans le serveur [S8].

**Le piège de « tout accepter »** : beaucoup de logiciels proposent d'approuver automatiquement les certificats inconnus. C'est pratique pour l'essai et équivaut, en production, à ne rien contrôler.

### Migrer : quatre chemins
| Chemin | DCOM restant | Certificats à gérer | Pour |
|---|---|---|---|
| Client et serveur sur la même machine | Local | Aucun | Petit site |
| **Tunnel OPC** | Local, à chaque bout | Ceux du tunnel | Logiciels impossibles à remplacer |
| **Passerelle OPC UA** sur le serveur ancien | Local | Passerelle et clients | Transition |
| OPC UA natif | Aucun | Tous | Cible |

Un tunnel est un produit commercial : vérifier qu'il chiffre, qu'il **authentifie**, et que ces options sont activées.

### Plan de migration
| | Étape | Preuve |
|---|---|---|
| 1 | Capturer le port 135 pendant une semaine | Liste réelle des clients |
| 2 | Relever comptes, niveaux, données lues et écrites | Tableau |
| 3 | Choisir l'autorité et la durée des certificats | Décision écrite |
| 4 | Installer la passerelle, **lecture seule** | Valeurs identiques une semaine |
| 5 | Exiger *Sign & Encrypt*, supprimer *None* | Essai refusé sans sécurité |
| 6 | Basculer client par client | |
| 7 | Fermer 135 et la plage dynamique | Capture vide |
| 8 | Inscrire chaque échéance au **calendrier de maintenance** | Alerte à 90 jours |

### Choisir la durée
| Durée | Pour | Contre |
|---|---|---|
| 1 an | Compromission limitée | Impossible à la main |
| 2 à 3 ans | Suit les arrêts annuels | |
| 10 ans et plus | « Tranquille » | Algorithme dépassé, clé volée longtemps valable, personne ne saura renouveler |

*Avis* : durée légèrement supérieure à **deux arrêts de maintenance**, pour qu'un renouvellement manqué ne coupe pas la production.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Certificat expiré** | Supervision aveugle | Suivi, alerte à 90 puis 30 jours |
| Horloge fausse sur un automate | Certificat valide refusé | NTP interne : [[NTP_synchronisation_horaire]] |
| Même clé copiée sur plusieurs appareils | Un vol les compromet tous | Une clé par appareil |
| Approbation automatique | Faux serveur accepté | La désactiver |
| Liste de révocation injoignable | Refus, ou contrôle abandonné | La publier dans la zone |
| Relais vers l'autorité (ESC8, ESC11) [S3] | Prise de contrôle du domaine | Chiffrement exigé |
| Clé privée lisible sur la station | Imitation | Droits, disque chiffré |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| OPC UA privilégié (R155) | Renforcé | Recommandation | [S9] |
| Pas de DCOM entre deux zones ; tunnel ou passerelle (R154) | Renforcé | Recommandation | [S9] |
| Chiffrement exigé sur l'interface RPC de l'autorité | Essentiel | Recommandation | [S3] |
| HTTPS et protection étendue sur l'inscription web | Essentiel | Recommandation | [S4] |
| Lien fort entre certificat et compte | Essentiel | Norme | [S5] |
| Certificats Secure Boot de 2023 déployés | Renforcé | Recommandation | [S6] |
| Certificats approuvés avant usage, jamais automatiquement | Essentiel | Norme | [S7] |
| Échéances suivies avec les arrêts de maintenance | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y openssl python3
mkdir -p ~/lab && cd ~/lab
```

**`audit_certificats.py`**
```python
# audit_certificats.py dossier : certificats d'application OPC UA (.pem), à la date du jour
import datetime, pathlib, re, subprocess, sys
def x(f, *o): return subprocess.run(["openssl", "x509", "-in", f, "-noout", *o], capture_output=True, text=True).stdout
cles = {}
for f in sorted(pathlib.Path(sys.argv[1]).glob("*.pem")):
    t, a = x(f, "-text"), []
    fin = datetime.datetime.strptime(x(f, "-enddate").strip().split("=")[1], "%b %d %H:%M:%S %Y %Z")
    j = (fin - datetime.datetime.now()).days
    if j < 0: a.append(f"EXPIRÉ depuis {-j} j")
    elif j < 90: a.append(f"expire dans {j} j")
    bits = int(re.search(r"Public-Key: \((\d+) bit", t)[1])
    if "rsaEncryption" in t and bits < 2048: a.append(f"RSA {bits} bits")
    if "sha1" in x(f, "-text").split("Signature Algorithm:")[1].split("\n")[0]: a.append("signé en SHA-1")
    if "URI:" not in t: a.append("pas d'URI d'application")
    if x(f, "-subject")[8:] == x(f, "-issuer")[7:]: a.append("auto-signé : confiance à donner un par un")
    p = x(f, "-pubkey")
    if p in cles: a.append(f"MÊME CLÉ que {cles[p]}")
    cles.setdefault(p, f.stem); print(f"{f.stem:12} : {' ; '.join(a) or 'correct'}")
```

```bash
mkdir -p pki certs; openssl req -x509 -newkey rsa:3072 -nodes -days 3650 -subj "/CN=AC atelier LAB" -keyout pki/ac.key -out pki/ac.pem 2>/dev/null
emettre() { # nom jours : certificat d'application signé par l'autorité
  openssl req -newkey rsa:3072 -nodes -subj "/CN=$1" -keyout pki/$1.key -out pki/$1.csr 2>/dev/null
  printf 'subjectAltName=URI:urn:lab:%s,DNS:%s.lab.test\nkeyUsage=critical,digitalSignature,nonRepudiation,keyEncipherment,dataEncipherment\nextendedKeyUsage=serverAuth,clientAuth\n' $1 $1 > pki/$1.ext
  openssl x509 -req -in pki/$1.csr -CA pki/ac.pem -CAkey pki/ac.key -CAcreateserial -days $2 -sha256 -extfile pki/$1.ext -out certs/$1.pem 2>/dev/null; }
emettre passerelle 730; emettre supervision 40
openssl req -x509 -newkey rsa:1024 -nodes -sha1 -days 3650 -subj "/CN=vieux" -keyout pki/v.key -out certs/vieux.pem 2>/dev/null
openssl req -x509 -newkey rsa:2048 -nodes -not_before 20230101000000Z -not_after 20250101000000Z -subj "/CN=ihm1" -addext subjectAltName=URI:urn:lab:ihm1 -keyout pki/ihm.key -out certs/ihm1.pem 2>/dev/null
openssl req -x509 -key pki/ihm.key -days 3650 -subj "/CN=ihm2" -addext subjectAltName=URI:urn:lab:ihm2 -out certs/ihm2.pem 2>/dev/null
python3 audit_certificats.py certs
echo "== Un certificat hors de la liste de confiance"
for c in passerelle ihm2; do openssl verify -CAfile pki/ac.pem certs/$c.pem 2>&1 | tail -1; done
```

Résultat obtenu :
```text
ihm1         : EXPIRÉ depuis 725 j ; auto-signé : confiance à donner un par un
ihm2         : auto-signé : confiance à donner un par un ; MÊME CLÉ que ihm1
passerelle   : correct
supervision  : expire dans 39 j
vieux        : RSA 1024 bits ; signé en SHA-1 ; pas d'URI d'application ; auto-signé : confiance à donner un par un
== Un certificat hors de la liste de confiance
certs/passerelle.pem: OK
error certs/ihm2.pem: verification failed
```

Le nombre de jours dépend de la date d'exécution.

Sur un poste Windows, pour les échéances du magasin de l'ordinateur (lecture seule) :
```powershell
Get-ChildItem Cert:\LocalMachine\My | Sort-Object NotAfter | Select-Object NotAfter, Subject
```

**Ce que l'exercice ne couvre pas** : aucune autorité AD CS ni aucun serveur OPC UA n'a été configuré ; `certutil -setreg` n'a pas été exécuté.

**Questions**
1. `ihm2` est valide dix ans. Pourquoi est-il quand même à remplacer ?
2. `supervision` a été signé par l'autorité. Que se passera-t-il dans 40 jours ?
3. Pourquoi ne pas désactiver DCOM d'un coup sur les postes du domaine ?

*Réponses :* 1. Il partage la clé de `ihm1`, et il est auto-signé. 2. Les partenaires le refuseront, sauf s'ils ignorent les dates : la supervision s'arrête. 3. L'inscription automatique de certificats passe par DCOM ; ils expireraient en silence.

## Fiches liées
- [[DCOM_securite_et_evolutions]]
- [[DCOM_fonctionnement]]
- [[OPC_Classic]]
- [[OPC_UA_securite]]
- [[Durcissement_AD_CS]]
- [[Cycle_de_vie_des_certificats]]

## Sources
- [S1] *[MS-WCCE] Windows Client Certificate Enrollment Protocol*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-wcce/446a0fca-7f27-4436-965d-191635518466
- [S2] *KB5004442 - Manage changes for Windows DCOM Server Security Feature Bypass (CVE-2021-26414)*, Microsoft, version page consultée, 2026-12-26 — https://support.microsoft.com/en-us/topic/kb5004442-manage-changes-for-windows-dcom-server-security-feature-bypass-cve-2021-26414-f1400b52-c141-43d2-941e-37ed901c769c
- [S3] *Certificate security posture assessments (ESC8, ESC11)*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates
- [S4] *KB5005413 - Mitigating NTLM Relay Attacks on AD CS*, Microsoft, version page consultée, 2026-12-26 — https://support.microsoft.com/en-us/topic/kb5005413-mitigating-ntlm-relay-attacks-on-active-directory-certificate-services-ad-cs-3612b773-4043-4aa9-b23d-b87910cd3429
- [S5] *KB5014754 - Certificate-based authentication changes on Windows domain controllers*, Microsoft, version page consultée, 2026-12-26 — https://support.microsoft.com/en-us/topic/kb5014754-certificate-based-authentication-changes-on-windows-domain-controllers-ad2c23b0-15d8-4340-a468-4d4f3b188f16
- [S6] *Windows Secure Boot certificate expiration and CA updates*, Microsoft, version page consultée, 2026-05-18 — https://support.microsoft.com/en-us/servicing/os/secure-boot/2025/06/windows-secure-boot-certificate-expiration-and-ca-updates
- [S7] *OPC UA Part 4 - Determining if a Certificate is trusted*, OPC Foundation, version 1.05, 2026-12-26 — https://reference.opcfoundation.org/Core/Part4/v105/docs/6.1.3
- [S8] *OPC UA Part 12 - Certificate management*, OPC Foundation, version 1.05, 2026-12-26 — https://reference.opcfoundation.org/specs/OPC-10000-12/7.1
- [S9] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
