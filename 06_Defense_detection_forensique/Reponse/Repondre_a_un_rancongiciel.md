---
id: SAV-06-011
titre: Répondre à un rançongiciel, pas à pas
domaine: 06_Defense_detection_forensique
sous_domaine: Reponse
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "#StopRansomware Guide"
    organisme: CISA
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cisa.gov/stopransomware/ransomware-guide
  - titre: "Rançongiciel ou ransomware : que faire si votre organisation est victime d'une attaque ?"
    organisme: Cybermalveillance.gouv.fr
    version: "mise à jour du 2026-11-23"
    date: 2026-11-23
    url: https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/rancongiciels-ransomwares
  - titre: "Inhibit System Recovery (T1490)"
    organisme: MITRE ATT&CK
    version: "1.6"
    date: 2026-11-04
    url: https://attack.mitre.org/techniques/T1490/
  - titre: "Data Encrypted for Impact (T1486)"
    organisme: MITRE ATT&CK
    version: "1.5"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1486/
  - titre: "Les bons réflexes en cas d'intrusion sur un système d'information"
    organisme: CERT-FR (ANSSI)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cert.ssi.gouv.fr/les-bons-reflexes-en-cas-dintrusion-sur-un-systeme-dinformation/
  - titre: "No More Ransom"
    organisme: No More Ransom (Europol et partenaires)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.nomoreransom.org/fr/index.html
  - titre: "Contact"
    organisme: CERT-FR (ANSSI)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cert.ssi.gouv.fr/contact/
  - titre: "Règlement général sur la protection des données, chapitre IV (articles 33 et 34)"
    organisme: CNIL (texte du règlement (UE) 2016/679)
    version: "règlement (UE) 2016/679"
    date: 2016-04-27
    url: https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4
  - titre: "Guidelines 9/2022 on personal data breach notification under GDPR"
    organisme: CEPD (EDPB)
    version: "2.0"
    date: 2023-03-28
    url: https://www.edpb.europa.eu/system/files/2023-04/edpb_guidelines_202209_personal_data_breach_notification_v2.0_en.pdf
  - titre: "Cyberattaques et remédiation, piloter la remédiation"
    organisme: ANSSI
    version: "page de présentation"
    date: 2024-03-18
    url: https://messervices.cyber.gouv.fr/guides/cyberattaques-et-remediation-piloter-la-remediation
  - titre: "Cyberattaques et remédiation, la remédiation du Tier 0 Active Directory"
    organisme: ANSSI
    version: "page de présentation"
    date: 2024-03-18
    url: https://messervices.cyber.gouv.fr/guides/cyberattaques-et-remediation-la-remediation-du-tier-0-active-directory
  - titre: "Active Directory Forest Recovery - Reset the krbtgt password"
    organisme: Microsoft
    version: "page du 2025-05-22"
    date: 2025-05-22
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password
  - titre: "SP 800-61 Rev. 3 - Incident Response Recommendations and Considerations"
    organisme: NIST
    version: "Rev. 3"
    date: 2025-04
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r3.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Répondre à un rançongiciel, pas à pas

## L'essentiel en 3 lignes
- L'ordre compte : **isoler**, **mettre les sauvegardes à l'abri**, **préserver les preuves**, puis seulement reconstruire [S1] [S2].
- Le chiffrement est la **dernière** étape d'une intrusion : restaurer sans avoir retiré l'attaquant, c'est risquer de tout recommencer [S1].
- Trois horloges tournent en parallèle : plainte sous 72 h si l'on veut être indemnisé par une assurance cyber, notification à la CNIL sous 72 h si des données personnelles sont touchées, reprise de l'activité [S2].

Cette fiche est la suite détaillée de [[Premiers_reflexes_rancongiciel]] : l'une se lit dans les dix premières minutes, celle-ci guide les heures et les jours suivants.

## Fonctionnement
### Ce qui s'est passé avant le chiffrement
Le message de rançon est la partie visible. Derrière, on retrouve le plus souvent la même chaîne (synthèse de l'auteur, techniques numérotées par MITRE ATT&CK) :

| Étape | Exemple | Ce qu'il faut chercher |
|---|---|---|
| Entrée | Hameçonnage, VPN ou RDP exposé, compte valide volé | Première connexion anormale, équipement exposé non corrigé [S2] |
| Installation | Programme précurseur, outil d'administration à distance détourné | Services, tâches planifiées, logiciels de prise en main inattendus [S1] |
| Élévation | Vol d'identifiants en mémoire ou dans l'annuaire | Nouveaux comptes, ajouts à `Domain Admins` [S1] |
| Vol de données | Envoi vers un stockage externe (Rclone, Rsync, SFTP…) | Volume sortant inhabituel [S1] |
| Sabotage | Suppression des clichés et des catalogues de sauvegarde (T1490) | `vssadmin`, `wmic`, `wbadmin`, `bcdedit` [S3] |
| Chiffrement | Fichiers rendus illisibles sur les postes et les partages (T1486) | Extensions nouvelles, notes de rançon [S4] |

Conséquence pratique : la **date du chiffrement n'est pas la date de l'intrusion**. Une sauvegarde faite entre les deux contient des données saines mais, peut-être, un système déjà piégé.

### Phase 1, la première heure
1. **Déterminer les systèmes touchés et les isoler.** Si plusieurs machines ou sous-réseaux sont atteints, couper au niveau des commutateurs plutôt que poste par poste [S1].
2. **Couper l'accès à Internet** du réseau attaqué, pour interrompre le pilotage à distance [S2].
3. **Débrancher les sauvegardes** reliées au réseau [S2]. C'est l'action qui conditionne tout le reste.
4. **Communiquer hors du système attaqué** : téléphone, messagerie indépendante. L'attaquant peut lire la messagerie et accélérer s'il se sait découvert ; il faut donc aussi isoler de façon coordonnée [S1].
5. **Ouvrir la main courante** : heure, auteur, action, résultat [S2].
6. **Ne pas rallumer** les machines éteintes qui ont pu être épargnées [S2].

### Éteindre ou laisser allumé ?
Les sources ne disent pas exactement la même chose, et la nuance est utile :

| Source | Position |
|---|---|
| CISA | N'éteindre que si l'on ne peut pas déconnecter la machine, car la mémoire vive et ses preuves sont perdues [S1] |
| Cybermalveillance.gouv.fr | Ne pas éteindre ; mais si le chiffrement est **en cours**, envisager un arrêt, de préférence par une **mise en veille prolongée** [S2] |

Règle de travail proposée (avis) : déconnecter d'abord. Si le chiffrement continue sur un disque local malgré la coupure du réseau, passer en veille prolongée, qui écrit la mémoire sur le disque. Pour une machine virtuelle, prendre un instantané **avec** la mémoire, puis la suspendre.

### Phase 2, comprendre l'étendue
Quatre questions, dans cet ordre :

1. **Quelle machine chiffre ?** Les fichiers d'un partage sont souvent chiffrés par un *autre* poste. Sur le serveur de fichiers, les sessions et les fichiers ouverts le désignent [S1] :

```powershell
Get-SmbSession  | Select-Object ClientComputerName, ClientUserName, NumOpens
Get-SmbOpenFile | Select-Object ClientComputerName, ClientUserName, Path
```

2. **Quel est le premier fichier chiffré ?** Son heure borne le début du chiffrement.
3. **Quelle est la première trace de l'attaquant ?** Remonter les journaux du VPN, de l'annuaire, de l'EDR et du pare-feu.
4. **Des données sont-elles sorties ?** Si oui, l'incident est aussi une [[Fuite_de_donnees|fuite de données]].

Points à chercher en priorité, d'après la liste de la CISA [S1] :

- comptes d'annuaire créés récemment, ou privilèges élevés depuis peu ;
- connexions VPN anormales ;
- usage inattendu de `bcdedit.exe`, `fsutil.exe deletejournal`, `vssadmin.exe`, `wbadmin.exe`, `wmic.exe` ;
- outils de prise en main à distance non prévus, y compris en version portable ;
- exécutions PowerShell ou PsTools inattendues ;
- lecture de la mémoire de LSASS, énumération de l'annuaire ;
- communications de poste à poste inhabituelles ;
- services, tâches planifiées et logiciels apparus récemment.

### Phase 3, préserver les preuves
| Élément | Pourquoi maintenant |
|---|---|
| Mémoire vive d'un échantillon de machines | Perdue à l'extinction [S1] |
| Image disque d'un poste et d'un serveur touchés | Nécessaire à l'enquête ; à défaut, garder les disques [S2] |
| Instantané des volumes cloud | Copie figée avant toute remise en état [S1] |
| Journaux du pare-feu, du VPN, de l'annuaire, du proxy | Ils tournent : allonger la rétention et copier hors ligne [S5] |
| Message de rançon et quelques fichiers chiffrés | Identifient la famille, servent à la plainte et au déchiffrement [S2] |

Conserver aussi les données chiffrées dont on n'a pas de sauvegarde : un outil de déchiffrement peut être publié plus tard. Le site *No More Ransom* identifie la famille et liste les outils existants [S6]. La méthode de collecte est décrite dans [[Preservation_des_preuves]].

### Phase 4, déclarer et se faire aider
| Interlocuteur | Quand | Remarque |
|---|---|---|
| Direction et cellule de crise | Tout de suite | Les coupures touchent l'activité : la décision doit être portée [S5] |
| CERT-FR (3218, joignable 7 j/7 et 24 h/24) | Entités d'importance particulière ou régulées | Les autres organisations sont orientées vers leur CSIRT territorial ou 17Cyber [S5] [S7] |
| Prestataire de réponse à incident | Dès que l'on dépasse ses moyens | Prestataire qualifié PRIS pour un système complexe [S5] |
| Assureur | Le plus tôt possible | Il peut imposer ou proposer des prestataires [S5] |
| Police ou gendarmerie | **Avant** de réinstaller les machines | Délai de 72 h après connaissance de l'attaque pour être indemnisé (loi n° 2023-22 du 24 janvier 2023, article 5, citée par [S2]) |
| CNIL | 72 h au plus tard si possible, si des données personnelles sont touchées et qu'un risque existe | Une **indisponibilité** peut suffire : la perte de la seule copie de données est une violation [S8] [S9] |

Les obligations propres aux entités régulées sont dans [[Directive_NIS2]].

### Payer ou non ?
Le conseil des autorités françaises est de **ne pas payer** : aucune garantie de récupérer les données ni d'éviter leur publication, et un encouragement à recommencer [S2]. *No More Ransom* dit la même chose [S6]. Le paiement ne retire pas non plus l'attaquant du réseau : la reconstruction reste à faire.

### Phase 5, éradiquer
L'ANSSI distingue trois volets de la réponse, menés ensemble : l'**investigation**, la **remédiation** et la **gestion de crise**. Un incident mal remédié peut avoir des effets durables [S10].

1. Fermer la **porte d'entrée** : correctif, accès distant coupé, compte révoqué.
2. Retirer les **persistances** internes (services, tâches, outils) et externes (comptes ajoutés, portes dérobées sur les équipements de périmètre) [S1].
3. Si l'annuaire est touché, considérer que les identifiants du domaine sont connus de l'attaquant. L'ANSSI consacre un guide à la reprise de contrôle du cœur de confiance [S11].
4. Renouveler le mot de passe du compte `krbtgt` **deux fois**, avec au moins **10 heures** entre les deux, soit la durée de vie par défaut des tickets ; attendre plus si cette durée a été augmentée [S12].
5. Renouveler les mots de passe des comptes touchés **après** le nettoyage. Fait trop tôt, le nouveau mot de passe est volé à son tour.

```powershell
# À lancer depuis un poste d'administration sain
$depuis = (Get-Date).AddDays(-30)
Get-ADUser -Filter 'whenCreated -ge $depuis' -Properties whenCreated | Select-Object Name, whenCreated
Get-ADGroupMember 'Domain Admins' -Recursive | Select-Object Name, objectClass
Get-ADUser krbtgt -Properties PasswordLastSet | Select-Object PasswordLastSet
```

### Phase 6, reconstruire et restaurer
1. Établir l'**ordre de reprise** selon les dépendances : sécurité des personnes, annuaire et DNS, sauvegarde, applications critiques, puis le reste. La CISA demande de s'appuyer sur une liste d'actifs critiques établie à l'avance [S1].
2. Créer un **réseau propre** séparé, et n'y admettre que des machines saines [S1].
3. **Réinstaller** depuis des images de référence plutôt que nettoyer [S1] [S2].
4. Choisir la sauvegarde : données antérieures au chiffrement, système antérieur à l'intrusion. Vérifier qu'elle n'est pas infectée [S2].
5. **Corriger** avant de reconnecter, puis remettre en service progressivement, sous surveillance [S2].
6. Prononcer la fin de l'incident selon des critères écrits [S1].

### Phase 7, tirer les leçons
Le NIST intègre l'amélioration à toutes les étapes, sans attendre la fin [S13]. Répondre au minimum à ces questions : par où est-il entré, pourquoi ne l'a-t-on pas vu, qu'est-ce qui a manqué pour restaurer plus vite, quelle règle de détection l'aurait signalé (voir [[Regles_Sigma]]) ?

## Risques et attaques
| Erreur fréquente | Conséquence |
|---|---|
| Restaurer dans l'heure, sans enquête | L'attaquant est toujours là, avec ses comptes [S1] |
| Brancher la sauvegarde pour « vérifier » | Elle est chiffrée à son tour |
| Réinstaller avant la plainte | Preuves techniques perdues [S2] |
| Discuter de la réponse sur la messagerie interne | L'attaquant suit les décisions [S1] |
| Changer les mots de passe depuis un poste compromis | Nouveaux mots de passe volés |
| Changer `krbtgt` une seule fois | L'ancien mot de passe reste dans l'historique du compte, qui en garde deux [S12] |
| Oublier l'exfiltration | Notification absente, chantage découvert dans la presse |

Les attaques ont souvent lieu la nuit ou le week-end, quand personne ne surveille [S2]. Une astreinte ou une supervision externalisée réduit ce délai. Exemples industriels documentés : [[Attaque_LockerGoga_Norsk_Hydro]], [[Attaque_Colonial_Pipeline]], [[Attaque_WannaCry_et_industrie]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Isoler les systèmes touchés, au commutateur si plusieurs sous-réseaux sont atteints | Essentiel | Recommandation | [S1] |
| Déconnecter les sauvegardes du réseau dès l'alerte | Essentiel | Recommandation | [S2] |
| Tenir un registre des événements et des actions | Essentiel | Recommandation | [S2] |
| Déposer plainte avant la réinstallation | Essentiel | Recommandation | [S2] |
| Notifier la CNIL sous 72 h si possible, sauf absence de risque pour les personnes | Essentiel | Norme | [S8] |
| Ne pas payer la rançon | Essentiel | Recommandation | [S2] |
| Utiliser un moyen de communication indépendant du système attaqué | Renforcé | Recommandation | [S1] |
| Capturer la mémoire et le disque d'un échantillon de machines | Renforcé | Recommandation | [S1] |
| Tenir à jour la liste des actifs critiques et de leurs dépendances | Renforcé | Recommandation | [S1] |
| Reconstruire dans un réseau propre et séparé | Renforcé | Recommandation | [S1] |
| Réinitialiser `krbtgt` deux fois, à 10 heures d'intervalle au moins | Renforcé | Recommandation | [S12] |
| Disposer d'un contrat de réponse à incident signé à l'avance | Renforcé | Avis | WerbSavoir |
| Tester chaque année la reconstruction complète de l'annuaire hors ligne | Élevé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Aucun programme malveillant : le script fabrique des fichiers aléatoires dans un dossier vide pour imiter le résultat d'un chiffrement.

Objectif : à partir d'un partage touché, retrouver le début du chiffrement, l'étendue, et choisir la sauvegarde.

1. Dans un dossier vide, créez `prepare.py` puis lancez `python prepare.py`.

```python
import hashlib, os, pathlib
from datetime import datetime, timezone
base = pathlib.Path("partage"); t0 = datetime(2026, 12, 12, 1, 40, tzinfo=timezone.utc).timestamp()
def poser(chemin, contenu, instant):
    f = base / chemin; f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(contenu); os.utime(f, (instant, instant))
texte = ("Compte rendu de reunion, budget et planning.\n" * 200).encode()
alea = lambda n: b"".join(hashlib.sha256(f"{n}-{i}".encode()).digest() for i in range(280))
for i in range(12): poser(f"compta/facture_{i:02}.txt", texte, t0 - 86400 * (i + 1))
for i in range(20): poser(f"rh/dossier_{i:02}.txt.verrou", alea(i), t0 + 7 * i)
for i in range(8):  poser(f"direction/note_{i:02}.txt.verrou", alea(100 + i), t0 + 200 + 7 * i)
poser("direction/photos.zip", alea(999), t0 - 5 * 86400)
for d in ("rh", "direction"): poser(f"{d}/LISEZ_MOI.txt", b"Message fictif de l'exercice.\n", t0 + 300)
```

2. Créez `triage.py` puis lancez `python triage.py`. Il mesure l'**entropie** : un texte ordinaire est prévisible (4 à 5 bits par octet), un fichier chiffré ressemble à du hasard (près de 8).

```python
import collections, math, pathlib
from datetime import datetime, timezone

def entropie(b):
    n = len(b)
    return -sum(c / n * math.log2(c / n) for c in collections.Counter(b).values())

def heure(s):
    return datetime.fromtimestamp(s, timezone.utc).strftime("%Y-%m-%d %H:%M:%S")

touches, a_revoir = [], []
dossiers, textes = collections.Counter(), collections.defaultdict(list)
for f in sorted(p for p in pathlib.Path("partage").rglob("*") if p.is_file()):
    contenu, modifie = f.read_bytes(), f.stat().st_mtime
    textes[contenu].append(f)
    if entropie(contenu) > 7.5:                 # proche du maximum (8 bits par octet)
        if len(f.suffixes) >= 2:                # extension ajoutée : .txt.verrou
            touches.append((modifie, f)); dossiers[f.parent.name] += 1
        else:
            a_revoir.append(f)                  # archive ou image : entropie normale

touches.sort()
print("Fichiers chiffrés par dossier :", dict(dossiers))
print("Premier :", heure(touches[0][0]), touches[0][1].as_posix())
print("Dernier :", heure(touches[-1][0]), touches[-1][1].as_posix())
print("Entropie élevée, extension normale :", [f.as_posix() for f in a_revoir])
for l in textes.values():
    if len({f.parent for f in l}) > 1:
        print("Même texte dans plusieurs dossiers :", [f.as_posix() for f in l])

intrusion = "2026-12-11 09:15:00"               # plus ancienne trace trouvée dans les journaux
for s in ("2026-12-10 22:00:00", "2026-12-11 22:00:00", "2026-12-12 22:00:00"):
    if s > heure(touches[0][0]): avis = "après le chiffrement : inutilisable pour ces fichiers"
    elif s > intrusion: avis = "données saines, système à ne pas restaurer tel quel"
    else: avis = "antérieure à la première trace connue"
    print("Sauvegarde", s, ":", avis)
```

3. Résultat obtenu :

```text
Fichiers chiffrés par dossier : {'direction': 8, 'rh': 20}
Premier : 2026-12-12 01:40:00 partage/rh/dossier_00.txt.verrou
Dernier : 2026-12-12 01:44:09 partage/direction/note_07.txt.verrou
Entropie élevée, extension normale : ['partage/direction/photos.zip']
Même texte dans plusieurs dossiers : ['partage/direction/LISEZ_MOI.txt', 'partage/rh/LISEZ_MOI.txt']
Sauvegarde 2026-12-10 22:00:00 : antérieure à la première trace connue
Sauvegarde 2026-12-11 22:00:00 : données saines, système à ne pas restaurer tel quel
Sauvegarde 2026-12-12 22:00:00 : après le chiffrement : inutilisable pour ces fichiers
```

4. Interprétez :
   - Le chiffrement a duré un peu plus de quatre minutes, sur deux dossiers. `compta` est épargné : pourquoi ? Droits du compte utilisé, ou coupure à temps ?
   - `photos.zip` a une entropie élevée **sans** être chiffré : une archive est déjà compressée. L'entropie seule crée de faux positifs, il faut la croiser avec l'extension et la date.
   - La sauvegarde du 11 décembre au soir contient de bonnes données, mais elle a été faite après la première trace de l'attaquant : on y reprend les **fichiers**, pas le **système**.
5. Limite : ici la date de modification est fiable. Un attaquant peut la falsifier ; dans un cas réel, recouper avec les journaux du serveur de fichiers.
6. Sur table : écrivez l'ordre de reprise de vos cinq services principaux, avec leurs dépendances, puis le nom de la personne qui peut décider de couper Internet un dimanche à 2 h.

L'exercice a été exécuté tel quel, sans réseau. Les commandes PowerShell de la fiche n'ont pas été exécutées, faute de domaine Windows de test.

## Fiches liées
- [[Premiers_reflexes_rancongiciel]]
- [[Gestion_d_un_incident]]
- [[Compte_compromis]]
- [[Fuite_de_donnees]]
- [[Hameconnage_traiter_un_signalement]]
- [[Preservation_des_preuves]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Tests_de_restauration]]
- [[Attaque_NotPetya]]

## Sources
- [S1] *#StopRansomware Guide*, CISA, version consultée le 2026-12-27, 2026-12-27 — https://www.cisa.gov/stopransomware/ransomware-guide
- [S2] *Rançongiciel ou ransomware : que faire si votre organisation est victime d'une attaque ?*, Cybermalveillance.gouv.fr, version mise à jour du 2026-11-23, 2026-11-23 — https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/rancongiciels-ransomwares
- [S3] *Inhibit System Recovery (T1490)*, MITRE ATT&CK, version 1.6, 2026-11-04 — https://attack.mitre.org/techniques/T1490/
- [S4] *Data Encrypted for Impact (T1486)*, MITRE ATT&CK, version 1.5, 2026-05-12 — https://attack.mitre.org/techniques/T1486/
- [S5] *Les bons réflexes en cas d'intrusion sur un système d'information*, CERT-FR (ANSSI), version consultée le 2026-12-27, 2026-12-27 — https://www.cert.ssi.gouv.fr/les-bons-reflexes-en-cas-dintrusion-sur-un-systeme-dinformation/
- [S6] *No More Ransom*, No More Ransom (Europol et partenaires), version consultée le 2026-12-27, 2026-12-27 — https://www.nomoreransom.org/fr/index.html
- [S7] *Contact*, CERT-FR (ANSSI), version consultée le 2026-12-27, 2026-12-27 — https://www.cert.ssi.gouv.fr/contact/
- [S8] *Règlement général sur la protection des données, chapitre IV (articles 33 et 34)*, CNIL (texte du règlement (UE) 2016/679), version règlement (UE) 2016/679, 2016-04-27 — https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4
- [S9] *Guidelines 9/2022 on personal data breach notification under GDPR*, CEPD (EDPB), version 2.0, 2023-03-28 — https://www.edpb.europa.eu/system/files/2023-04/edpb_guidelines_202209_personal_data_breach_notification_v2.0_en.pdf
- [S10] *Cyberattaques et remédiation, piloter la remédiation*, ANSSI, version page de présentation, 2024-03-18 — https://messervices.cyber.gouv.fr/guides/cyberattaques-et-remediation-piloter-la-remediation
- [S11] *Cyberattaques et remédiation, la remédiation du Tier 0 Active Directory*, ANSSI, version page de présentation, 2024-03-18 — https://messervices.cyber.gouv.fr/guides/cyberattaques-et-remediation-la-remediation-du-tier-0-active-directory
- [S12] *Active Directory Forest Recovery - Reset the krbtgt password*, Microsoft, version page du 2025-05-22, 2025-05-22 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password
- [S13] *SP 800-61 Rev. 3 - Incident Response Recommendations and Considerations*, NIST, version Rev. 3, 2025-04 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r3.pdf
