---
id: SAV-13-022
titre: "PingCastle - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Vulnerabilites_et_audit
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-27
sources:
  - titre: "PingCastle - README"
    organisme: Netwrix
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/netwrix/pingcastle
  - titre: "PingCastle - Program.cs (options de la ligne de commande)"
    organisme: Netwrix
    version: "page consultée"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/netwrix/pingcastle/master/PingCastle/Program.cs
  - titre: "PingCastle Health Check rules"
    organisme: PingCastle
    version: "moteur 3.3.0.1"
    date: 2024-11-13
    url: https://www.pingcastle.com/PingCastleFiles/ad_hc_rules_list.html
  - titre: "PingCastle - Methodology"
    organisme: PingCastle
    version: "page consultée"
    date: 2026-12-26
    url: https://www.pingcastle.com/methodology/
  - titre: "PingCastle - Download et FAQ"
    organisme: PingCastle
    version: "page consultée"
    date: 2026-12-26
    url: https://www.pingcastle.com/download/
  - titre: "PingCastle 4.1.3 - publication"
    organisme: Netwrix
    version: "4.1.3"
    date: 2026-12-15
    url: https://github.com/netwrix/pingcastle/releases/tag/4.1.3
  - titre: "PingCastle - ReportRiskControls.cs (calcul affiché dans le rapport)"
    organisme: Netwrix
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/netwrix/pingcastle/master/PingCastleCommon/Report/ReportRiskControls.cs
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PingCastle : guide et aide-mémoire

## L'essentiel en 3 lignes
- PingCastle évalue en quelques minutes la sécurité d'un **Active Directory** et produit un rapport HTML noté.
- Il **lit** seulement : un compte ordinaire du domaine suffit, car ses contrôles sont sans privilège [S5].
- La note va de 0 (bien) à 100 (mauvais), et chaque point perdu renvoie à une **règle expliquée**, avec la correction.

## Fonctionnement
### Version et licence
| Point | Valeur |
|---|---|
| Version | 4.1.3 du 15/12/2026 [S6] |
| Usage interne | **Gratuit**, même en entreprise à but lucratif, y compris par un prestataire informatique sous contrat [S1] |
| Usage commercial | Licence payante dès que l'outil sert à vendre une prestation d'audit [S1] |
| Fin de support | Une date s'affiche au démarrage : `2028-01-31` pour la 4.1.2 [S1] |

### Les quatre axes de la note
| Axe [S3] | Contenu | Exemple de règle |
|---|---|---|
| *Stale Objects* | Objets oubliés, vieux systèmes et protocoles | `S-Inactive`, `S-SMB-v1` |
| *Privileged Accounts* | Comptes d'administration, délégations | `P-AdminNum`, `P-ServiceDomainAdmin` |
| *Trusts* | Relations d'approbation | `T-SIDFiltering`, `T-Inactive` |
| *Anomalies* | Réglages faibles, certificats, sauvegarde | `A-LAPS`, `A-Krbtgt` |

La note globale va de 0 à 100, et **plus elle est basse, mieux c'est** [S7]. C'est celle du **plus mauvais** des quatre axes, chacun plafonné à 100 [S7] : corriger les trois autres ne la fait pas bouger.

À côté de la note, une **maturité de 1 à 5**, inspirée du modèle CMMI [S4]. De nombreuses règles renvoient aux points de contrôle Active Directory de l'ANSSI [S3].

## Aide-mémoire
### Menu interactif
Lancer `PingCastle.exe` sans option [S1] :

| Choix | Effet |
|---|---|
| `1-healthcheck` | Évaluer un domaine : **l'usage principal** |
| `2-entraid` | Évaluer Entra ID |
| `3-conso` | Regrouper plusieurs rapports |
| `4-carto` | Carte des domaines reliés |
| `5-scanner` | Contrôles sur les postes |
| `6-export` | Exporter comptes ou ordinateurs |

### Ligne de commande
| Commande [S2] | Effet |
|---|---|
| `PingCastle.exe --healthcheck --server lab.example` | Évaluer un domaine |
| `PingCastle.exe --healthcheck --server lab.example --user LAB\audit` | Avec un autre compte ; le mot de passe est demandé |
| `PingCastle.exe --healthcheck --server lab.example --protocol LDAP` | Si ADWS (port 9389) est filtré |
| `PingCastle.exe --healthcheck --server lab.example --quota 500` | Limiter la charge : 500 objets par seconde |
| `PingCastle.exe --hc-conso` | Regrouper les rapports XML du dossier |
| `PingCastle.exe --carto` | Carte rapide des domaines voisins |
| `PingCastle.exe --regen-report ad_hc_lab.example.xml` | Refaire le HTML depuis le XML |
| `PingCastle.exe --export-rules` | Exporter la liste des règles |
| `PingCastle.exe --help` | Toutes les options |

Ne **jamais** employer `--password` : le mot de passe reste visible dans l'historique et la liste des processus.

### Fichiers produits
| Fichier | Usage |
|---|---|
| `ad_hc_<domaine>.html` | Rapport à lire |
| `ad_hc_<domaine>.xml` | Données : à garder pour comparer et regrouper |

### Tâche planifiée
```powershell
# Chaque lundi à 7 h, avec un compte de service géré (gMSA)
$a = New-ScheduledTaskAction -Execute 'C:\Outils\PingCastle\PingCastle.exe' `
     -Argument '--healthcheck --server lab.example' -WorkingDirectory 'D:\Audit\PingCastle'
$d = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 07:00
$p = New-ScheduledTaskPrincipal -UserId 'LAB\gmsa-audit$' -LogonType Password
Register-ScheduledTask -TaskName 'PingCastle' -Action $a -Trigger $d -Principal $p
```
L'éditeur conseille un contrôle **chaque semaine** [S4]. Le compte n'a besoin d'aucun droit d'administration : seulement d'écrire dans le dossier de sortie.

## Lire le rapport
### Règles à regarder d'abord
| Règle [S3] | Constat | Correction |
|---|---|---|
| `P-AdminNum` | Trop d'administrateurs | Retirer, déléguer finement |
| `P-ServiceDomainAdmin` | Compte à mot de passe permanent dans *Domain Admins* | gMSA, droits réduits |
| `P-Kerberoasting` | Compte d'administration avec un SPN | Retirer le SPN, ou gMSA |
| `P-UnconstrainedDelegation` | Délégation sans contrainte | Délégation contrainte |
| `P-SchemaAdmin` | Groupe non vide | Le vider hors intervention |
| `P-RecycleBin` | Corbeille AD inactive | L'activer |
| `S-NoPreAuth` | Comptes sans pré-authentification Kerberos | La rétablir |
| `S-PwdNeverExpires` | Mots de passe permanents | gMSA ou renouvellement |
| `S-SMB-v1`, `S-OldNtlm` | Vieux protocoles actifs | Les désactiver après mesure des usages |
| `A-Krbtgt` | Mot de passe `krbtgt` ancien | Deux changements **espacés** |
| `A-LAPS` | LAPS absent | [[Comptes_locaux_et_LAPS]] |
| `A-DCLdapSign`, `A-SMB2SignatureNotRequired` | Signature non exigée | L'exiger, après essai |
| `A-NoGPOLLMNR` | LLMNR actif | Le couper par stratégie de groupe |
| `A-CertTempCustomSubject` | Modèle de certificat dangereux | [[Durcissement_AD_CS]] |
| `A-BackupMetadata` | Pas de sauvegarde récente | Sauvegarder, tester |
| `T-SIDFiltering` | Filtrage des SID absent | L'activer |

### Méthode en cinq passages
1. Lire la page de synthèse, noter les quatre axes.
2. Trier : ce qui donne le contrôle du domaine, puis ce qui se corrige sans risque.
3. Pour chaque règle : qui est concerné, quel usage réel, quel retour arrière ?
4. Corriger **un point à la fois**, en commençant par un groupe pilote.
5. Relancer et comparer.

### Corrections faciles et corrections risquées
| Peu risquées | À préparer |
|---|---|
| Corbeille AD, vider *Schema Admins*, désactiver les comptes dormants | Signature LDAP, arrêt de NTLM, changement de `krbtgt`, filtrage des SID |

### Dépannage
| Symptôme | Cause | Action |
|---|---|---|
| Alerte de l'antivirus | Outil de sécurité, surtout la fonction *scanner* [S5] | Vérifier la signature, exception limitée au dossier |
| Échec de connexion | ADWS filtré | `--protocol LDAP` |
| Très lent | Grand domaine, lien lent | `--quota`, lancer près du contrôleur |
| Note inchangée après correction | Autre axe dominant | Lire les quatre notes |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Rapport diffusé largement | **Plan d'attaque** de votre annuaire | Accès restreint, chiffrement, durée de garde |
| Course à la note | On corrige le facile, pas le grave | Trier par conséquence |
| Outil copié d'un site tiers | Programme piégé | Site officiel, signature vérifiée |
| Compte d'administration utilisé pour l'audit | Identifiants exposés | Compte ordinaire |
| Même outil employé par un attaquant | Reconnaissance rapide | Surveiller les lectures massives de l'annuaire |

Un compte ordinaire voit **tout ce que voit le rapport** : un attaquant ayant piégé un seul poste peut obtenir le même.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Évaluation de l'annuaire à fréquence fixe, chaque semaine selon l'éditeur | Renforcé | Recommandation | [S4] |
| Audit lancé avec un compte sans privilège | Essentiel | Recommandation | [S5] |
| Rapports à accès restreint, chiffrés au repos | Essentiel | Avis | — |
| Signature du programme vérifiée avant usage | Essentiel | Recommandation | [S5] |
| Suivi des écarts dans le temps, avec responsable et date | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : un contrôleur de domaine **de test** et un poste membre.

**À VÉRIFIER : exercice non exécuté** (aucun domaine Active Directory de test disponible). Il est écrit d'après la documentation et le code source cités.

1. Vérifier la signature : `Get-AuthenticodeSignature .\PingCastle.exe`.
2. Depuis le poste, avec un compte ordinaire : `PingCastle.exe --healthcheck --server lab.example`.
3. Noter les quatre axes et les cinq premières règles.
4. Créer trois défauts : un compte de test sans pré-authentification Kerberos, un compte dans *Schema Admins*, un mot de passe permanent.
5. Relancer, retrouver les règles `S-NoPreAuth`, `P-SchemaAdmin`, `S-PwdNeverExpires`.
6. Activer la corbeille AD, retirer les trois défauts, relancer.

**Questions**
1. Pourquoi un compte ordinaire suffit-il ?
2. La note globale a-t-elle bougé après l'étape 6 ? Pourquoi ?

*Réponses attendues :* 1. L'annuaire est lisible par tout compte authentifié. 2. Pas forcément : un seul défaut grave peut fixer la note d'un axe.

## Fiches liées
- [[Fondamentaux_Active_Directory]]
- [[Attaques_courantes_Active_Directory]]
- [[Kerberos_et_NTLM]]
- [[Comptes_locaux_et_LAPS]]
- [[Durcissement_AD_CS]]
- [[Guide_PowerShell]]
- [[Guide_BloodHound]]
- [[Catalogue_Pentest_AD_et_mots_de_passe]]

## Sources
- [S1] *PingCastle - README*, Netwrix, version page consultée, 2026-12-26 — https://github.com/netwrix/pingcastle
- [S2] *PingCastle - Program.cs (options de la ligne de commande)*, Netwrix, version page consultée, 2026-12-26 — https://raw.githubusercontent.com/netwrix/pingcastle/master/PingCastle/Program.cs
- [S3] *PingCastle Health Check rules*, PingCastle, version moteur 3.3.0.1, 2024-11-13 — https://www.pingcastle.com/PingCastleFiles/ad_hc_rules_list.html
- [S4] *PingCastle - Methodology*, PingCastle, version page consultée, 2026-12-26 — https://www.pingcastle.com/methodology/
- [S5] *PingCastle - Download et FAQ*, PingCastle, version page consultée, 2026-12-26 — https://www.pingcastle.com/download/
- [S6] *PingCastle 4.1.3 - publication*, Netwrix, version 4.1.3, 2026-12-15 — https://github.com/netwrix/pingcastle/releases/tag/4.1.3
- [S7] *PingCastle - ReportRiskControls.cs (calcul affiché dans le rapport)*, Netwrix, version branche master, 2026-12-27 — https://raw.githubusercontent.com/netwrix/pingcastle/master/PingCastleCommon/Report/ReportRiskControls.cs
