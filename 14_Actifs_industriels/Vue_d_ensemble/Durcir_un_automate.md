---
id: SAV-14-002
titre: Durcir un automate - méthode commune
domaine: 14_Actifs_industriels
sous_domaine: Vue_d_ensemble
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2026-07-22"
    date: 2026-04-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
  - titre: "Top 20 Secure PLC Coding Practices"
    organisme: plc-security.com
    version: "1.0"
    date: 2021-06-15
    url: https://plc-security.com/content/Top_20_Secure_PLC_Coding_Practices_V1.0.pdf
  - titre: "Program Upload (T0845)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T0845/
  - titre: "Program Download (T0843)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0843/
  - titre: "Modify Program (T0889)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T0889/
  - titre: "Change Operating Mode (T0858)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0858/
  - titre: "Modify Parameter (T0836)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0836/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcir un automate : méthode commune

## L'essentiel en 3 lignes
- Dix étapes valables pour toutes les marques, de l'exposition réseau jusqu'au programme lui-même.
- La mesure la moins chère est la plus efficace : **commutateur sur RUN**, clé rangée [S2].
- Un automate durci dont personne n'a **essayé la restauration** n'est pas protégé.

## Fonctionnement
### Les dix étapes
| | Étape | Comment vérifier |
|---|---|---|
| 1 | Retirer tout accès depuis Internet, modems compris | Règles du pare-feu, contrat 4G |
| 2 | Copier le programme **réel** de l'automate et le comparer à la référence | Zéro écart |
| 3 | Mettre à jour unité centrale **et** modules réseau | Versions relevées |
| 4 | Changer les mots de passe d'usine | Essai de l'ancien |
| 5 | Protéger lecture et écriture du programme | Essai depuis la console |
| 6 | Fermer les services inutiles : FTP, TFTP, web, SNMP | Relevé des ports, à l'arrêt |
| 7 | Limiter les adresses autorisées | Essai depuis une autre adresse |
| 8 | Activer la communication chiffrée si elle existe | Capture |
| 9 | **Commutateur sur RUN** | Visuel, puis alarme |
| 10 | Envoyer les journaux, surveiller les changements | Alerte d'essai reçue |

L'ordre compte : vérifier le programme **avant** de verrouiller. Passer sur RUN fige ce qui est chargé, y compris une logique malveillante [S2].

### Ce que chaque famille permet

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Famille | Communication protégée | Correctifs | Fiche |
|---|---|---|---|
| Siemens S7-1200, S7-1500 | ✅ TLS, TIA Portal V17 et plus | ✅ Oui | [[Siemens_S7_1200]], [[Siemens_S7_1500]] |
| Siemens S7-300, S7-400 | ❌ Non | ⚠️ Limités | [[Siemens_S7_300]], [[Siemens_S7_400]] |
| Schneider M580, M340 | ⚠️ Selon modèle et module | ✅ Oui | [[Schneider_Modicon_M580]], [[Schneider_Modicon_M340]] |
| Schneider M241, M251, M262 | ⚠️ Selon modèle | ✅ Oui | [[Schneider_Modicon_M241]], [[Schneider_Modicon_M251]], [[Schneider_Modicon_M262]] |
| Rockwell ControlLogix 5580, CompactLogix 5380 | ✅ CIP Security | ✅ Oui | [[Rockwell_ControlLogix_5580]], [[Rockwell_CompactLogix_5380]] |
| Matériel ancien, toutes marques | ❌ Non | ❌ Non | Isoler, remplacer |

### Protéger ce qui ne peut pas l'être
```text
[Supervision] ──► [Pare-feu industriel : une adresse, un port, lecture seule] ──► [Vieil automate]
                                 ▲
[Station d'ingénierie] ── règle fermée, ouverte pour l'intervention ──┘
```
Un pare-feu qui comprend le protocole peut laisser passer la lecture et refuser l'écriture ou le téléchargement de programme.

### Écrire un programme qui se défend [S3]
| Pratique | Exemple |
|---|---|
| Suivre les changements de mode | Alarme si l'automate quitte RUN |
| Contrôler l'intégrité du code | Somme de contrôle comparée à la référence |
| Vérifier les saisies **dans l'automate** | Consigne de 0 à 95, même si l'IHM envoie 200 |
| Surveiller les paires | « Ouvert » et « fermé » vrais ensemble : défaut |
| Vraisemblance physique | Un niveau ne passe pas de 10 à 90 % en une seconde |
| Fermer les ports et protocoles inutiles | |
| Définir l'état sûr au redémarrage | Pompe arrêtée, pas « dernier état » |
| Afficher temps de cycle, durée de marche, arrêts, mémoire | Une dérive trahit un ajout |

Ces règles protègent aussi des **erreurs**, sans matériel nouveau.

### Comparer, régulièrement
1. Lire le programme de l'automate, commutateur sur la position nécessaire, en présence de l'exploitant.
2. Comparer à la référence, **blocs réutilisables compris** : c'est là que la modification s'est cachée en 2026 [S2].
3. Expliquer chaque écart ou restaurer.
4. Mettre à jour la référence, son empreinte et sa date ; ranger hors ligne.

### Intervention d'un prestataire
| Avant | Pendant | Après |
|---|---|---|
| Demande écrite, créneau | Accompagné ou enregistré | Accès refermé |
| Copie de l'état initial | Une seule console, contrôlée | Comparaison avant et après |
| Clé remise | Clé sur REM le temps utile | **Clé sur RUN, rendue** |

## Risques et attaques
| Attaque | Technique | Parade |
|---|---|---|
| Vol du programme | T0845, *Program Upload* [S4] | Protection en lecture, filtrage |
| Chargement d'un programme | T0843, *Program Download* [S5] | **RUN**, mot de passe |
| Modification partielle | T0889 [S6] | Comparaison |
| Passage en arrêt ou en programmation | T0858 [S7] | RUN, alarme de mode |
| Changement de consigne | T0836 [S8] | Bornes dans l'automate |

Attention au sens anglais : *upload* **lit** l'automate, *download* **écrit** dedans.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S1] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S1] |
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S1] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S1] |
| Comptes par défaut et services inutiles désactivés (R156) | Essentiel | Recommandation | [S1] |
| Adresses autorisées limitées sur l'automate (R162) | Renforcé | Recommandation | [S1] |
| Contrôle de plage dans l'automate (R196) | Renforcé | Recommandation | [S1] |
| Changements de paramètres et de mode journalisés (R206) | Renforcé | Recommandation | [S1] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S2] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S2] |
| Bonnes pratiques de programmation appliquées au neuf | Renforcé | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**`reference.L5X`**
```xml
<RSLogix5000Content><Controller Name="POMPAGE">
<AddOnInstructionDefinitions><AddOnInstructionDefinition Name="SecuritePompe" Revision="1.2">
<Routines><Routine Name="Logic"><RLLContent><Rung Number="0"><Text>XIC(NiveauBas)OTE(ArretPompe);</Text></Rung></RLLContent></Routine></Routines>
</AddOnInstructionDefinition></AddOnInstructionDefinitions>
<Programs><Program Name="Principal"><Routines><Routine Name="Main"><RLLContent>
<Rung Number="0"><Text>XIC(Marche)XIO(ArretPompe)OTE(Pompe);</Text></Rung>
<Rung Number="1"><Text>GRT(Niveau,90)OTE(AlarmeHaute);</Text></Rung>
</RLLContent></Routine></Routines></Program></Programs></Controller></RSLogix5000Content>
```

**`lu_sur_automate.L5X`**
```xml
<RSLogix5000Content ExportDate="lundi"><Controller Name="POMPAGE">
<AddOnInstructionDefinitions><AddOnInstructionDefinition Name="SecuritePompe" Revision="1.2">
<Routines><Routine Name="Logic"><RLLContent><Rung Number="0"><Text>XIC(NiveauBas)AFI()OTE(ArretPompe);</Text></Rung></RLLContent></Routine></Routines>
</AddOnInstructionDefinition></AddOnInstructionDefinitions>
<Programs><Program Name="Principal"><Routines><Routine Name="Main"><RLLContent>
<Rung Number="0"><Text>XIC(Marche)XIO(ArretPompe)OTE(Pompe);</Text></Rung>
</RLLContent></Routine></Routines></Program></Programs></Controller></RSLogix5000Content>
```

**`compare_l5x.py`**
```python
# compare_l5x.py référence.L5X lu.L5X : différences de logique, réseau par réseau (dates d'export ignorées)
import sys, xml.etree.ElementTree as E
def logique(f):
    d = {}
    for genre, nom in (("AOI", "AddOnInstructionDefinition"), ("Programme", "Program")):
        for b in E.parse(f).iter(nom):
            for r in b.iter("Routine"):
                for g in r.iter("Rung"): d[genre, b.get("Name"), r.get("Name"), int(g.get("Number"))] = g.findtext("Text").strip()
    return d
a, b = logique(sys.argv[1]), logique(sys.argv[2])
for k in sorted(a.keys() | b.keys()):
    if a.get(k) != b.get(k):
        print(f"{k[0]} {k[1]} / {k[2]}, réseau {k[3]}\n  référence : {a.get(k, '(absent)')}\n  automate  : {b.get(k, '(SUPPRIMÉ)')}")
print("identiques" if a == b else f"{sum(a.get(k) != b.get(k) for k in a.keys() | b.keys())} écart(s) : ne pas remettre en marche sans explication")
```

```bash
python3 compare_l5x.py reference.L5X lu_sur_automate.L5X
```

Résultat obtenu :
```text
AOI SecuritePompe / Logic, réseau 0
  référence : XIC(NiveauBas)OTE(ArretPompe);
  automate  : XIC(NiveauBas)AFI()OTE(ArretPompe);
Programme Principal / Main, réseau 1
  référence : GRT(Niveau,90)OTE(AlarmeHaute);
  automate  : (SUPPRIMÉ)
2 écart(s) : ne pas remettre en marche sans explication
```

Les deux fichiers sont fabriqués, au format d'export XML des automates Logix, simplifié. Pour une autre marque, employer la comparaison de l'outil constructeur, ou un export texte.

**Questions**
1. `AFI()` est une instruction toujours fausse. Que devient l'arrêt de la pompe ?
2. L'IHM affichera-t-elle une anomalie ?
3. Pourquoi ignorer la date d'export ?

*Réponses :* 1. Il ne se déclenche plus : la protection contre la marche à sec est neutralisée. 2. Non : l'alarme de niveau haut a aussi disparu. 3. Elle change à chaque export ; la signaler cacherait les vrais écarts.

## Fiches liées
- [[Panorama_des_actifs_industriels]]
- [[Attaques_sur_les_automates_et_lecons]]
- [[Stations_d_ingenierie]]
- [[IEC_62443_industriel]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Modbus_securite]]

## Sources
- [S1] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S2] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S3] *Top 20 Secure PLC Coding Practices*, plc-security.com, version 1.0, 2021-06-15 — https://plc-security.com/content/Top_20_Secure_PLC_Coding_Practices_V1.0.pdf
- [S4] *Program Upload (T0845)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T0845/
- [S5] *Program Download (T0843)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0843/
- [S6] *Modify Program (T0889)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T0889/
- [S7] *Change Operating Mode (T0858)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0858/
- [S8] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0836/
