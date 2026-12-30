---
id: SAV-12-009
titre: PROFINET - sécurité et cloisonnement de cellule
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/PROFINET
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "PROFINET - The Easy Way to PROFINET"
    organisme: PROFIBUS & PROFINET International
    version: "brochure"
    date: 2024-11
    url: https://www.profibus.com/fileadmin/user_upload/PROFINET_Technology_The_Easy_Way_engl_Nov2024.pdf
  - titre: "IT security extensions for PROFINET"
    organisme: K.-H. Niemann
    version: "page consultée"
    date: 2026-12-26
    url: https://d-nb.info/1255182679/34
  - titre: "Display Filter Reference - PROFINET DCP"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/p/pn_dcp.html
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PROFINET : sécurité et cloisonnement de cellule

## L'essentiel en 3 lignes
- PROFINET d'origine **ne vérifie aucune identité** : la cellule réseau est la première protection.
- Trois **classes de sécurité** existent : robustesse, puis intégrité et authenticité, puis confidentialité [S1].
- En attendant du matériel compatible : **un port, un appareil connu ; une cellule, un pare-feu ; toute commande DCP `Set` surveillée**.

## Fonctionnement
### Quelles données protéger ?
L'étude de K.-H. Niemann hiérarchise les besoins [S2] :

| Élément | Intégrité, authenticité | Confidentialité |
|---|---|---|
| Entrées-sorties cycliques | **Élevé** | Faible : on tire rarement parti d'une valeur isolée |
| Configuration | Élevé | Moyen |
| Clés privées | Élevé | **Élevé** |

D'où l'ordre des classes : l'authenticité d'abord, le secret ensuite.

### Les trois classes de sécurité
| Classe | Contenu [S1] [S2] | Pour qui |
|---|---|---|
| **1 – Robustesse** | DCP en lecture seule possible, SNMP durci, fichiers GSD **signés** | Cellule isolée derrière un pare-feu |
| **2 – Intégrité et authenticité** | Messages protégés par cryptographie, certificats X.509 ; configuration confidentielle | Installations où la cellule ne peut pas être bien isolée |
| **3 – Confidentialité** | Classe 2 et données d'entrées-sorties secrètes | Recettes ou cadences révélant un savoir-faire |

**À demander au fournisseur, par écrit :** quelle classe, avec quelle version de micrologiciel, et **qui gère les certificats** pendant la vie de la machine. La disponibilité réelle varie selon les produits : vérifier sur la fiche technique.

### La cellule, protection de base
```text
        Supervision, historisation
                 │
          ┌──────┴──────┐
          │  pare-feu   │  autorise : S7comm ou OPC UA vers l'automate
          └──────┬──────┘  refuse : tout le reste
     ┌───────────┴──────────── cellule « four » (VLAN 20) ───┐
     │ automate ── commutateur ── E/S ── variateur ── pupitre │
     └────────────────────────────────────────────────────────┘
```
- PROFINET RT **ne franchit pas** un routeur : l'attaquant doit être **dans** la cellule. La bonne question devient : *qui peut y entrer ?*
- Réponse habituelle : une prise libre, le portable d'un prestataire, une borne Wi-Fi, un pupitre Windows relié à deux réseaux.

### Durcir le commutateur
| Réglage | Effet | Attention |
|---|---|---|
| Ports libres désactivés | Pas de branchement sauvage | Prévoir une procédure de maintenance |
| Une seule adresse MAC par port | Bloque un appareil étranger | **À lever lors d'un remplacement** |
| 802.1X | Identité vérifiée | Peu d'appareils de terrain le prennent en charge (avis) |
| Liste blanche MAC (MAB) | Compromis | Une adresse MAC **se copie** |
| Blocage des trames DCP aux frontières de cellule | Pas de renommage depuis l'extérieur | Fonction propre à certains commutateurs |
| Limitation des diffusions | Protège le temps réel | Seuil trop bas = coupures |

Voir [[Securite_des_switchs]].

### Filtrer sur un pont Linux
Un pont transparent peut n'accepter PROFINET que de l'automate connu. Syntaxe des règles contrôlée avec `nft -c` dans une table `inet` ; la famille `bridge` elle-même n'a **pas** été essayée (absente du noyau du laboratoire) :
```bash
table bridge cellule {
  set pn_autorises { type ether_addr; elements = { 02:00:00:00:00:01, 02:00:00:00:00:10 } }
  chain transit {
    type filter hook forward priority 0; policy accept;
    ether type 0x8892 ether saddr != @pn_autorises log prefix "PN-REFUS " counter drop
  }
}
```
Ne pas l'insérer dans une cellule en service : le pont ajoute un délai et un point de panne.

### Changer un appareil sans affaiblir
1. Vérifier la référence et la version du remplaçant.
2. Ouvrir une intervention : qui, quand, quel port.
3. Lever la limite MAC **de ce port seulement**.
4. Brancher, nommer, vérifier l'échange cyclique.
5. Remettre la limite avec la nouvelle adresse, mettre à jour l'inventaire.
6. Fermer l'intervention.

### Détecter
| Signe | Filtre | Interprétation |
|---|---|---|
| `Set` hors intervention | `pn_dcp.service_id == 4 && pn_dcp.service_type == 0` | **Alerte haute** |
| Nouvelle adresse MAC en `0x8892` | Écart à la liste | Appareil ajouté ou intrus |
| Recherches répétées | `pn_dcp.service_id == 5` en rafale | Outil d'inventaire ou exploration |
| Deux réponses à une même recherche | Deux sources, même nom | Doublon ou usurpation |
| Trous dans le compteur de cycle | Analyse du flux RT | Charge, câble ou perturbation |

La sonde se branche sur un **TAP** ou un port miroir de la cellule : depuis la supervision, on ne voit rien de tout cela. Voir [[Analyser_le_trafic_OT_avec_Wireshark]].

## Risques et attaques
| Attaque | Effet | Parade |
|---|---|---|
| Renommer un appareil par DCP | Machine qui ne redémarre pas | DCP en lecture seule (classe 1), contrôle des ports |
| Changer son adresse IP | Perte du paramétrage et du diagnostic | Idem |
| Usurper un appareil ou l'automate | Fausses mesures, fausses sorties | Classe 2 ; contrôle des ports |
| Surcharger le segment | Chien de garde, arrêt | Cellule isolée, limitation des diffusions |
| Fichier GSD modifié | Mauvaise configuration | GSD signés, téléchargés chez le fabricant |

**Erreurs fréquentes** (avis)
- Croire l'automate protégé parce que le **port 102** est filtré, alors que la cellule est ouverte.
- Relier deux cellules par un simple câble « pour dépanner ».
- Pupitre à deux cartes réseau : il **contourne** le pare-feu.
- Prendre la classe de conformité CC-C pour un niveau de sécurité.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zone dédiée et filtrage à sa frontière (R101, R102) | Essentiel | Recommandation | [S4] |
| Ports inutilisés désactivés (R182) | Essentiel | Recommandation | [S4] |
| Automate de sécurité séparé des automates standards (R112) | Renforcé | Recommandation | [S4] |
| Filtrage MAC des flux non IP (R113) | Renforcé | Recommandation | [S4] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Renforcé | Recommandation | [S4] |
| Classe de sécurité 1 : DCP limité, GSD signés | Renforcé | Recommandation | [S1] |
| Classe de sécurité 2 si la cellule ne peut pas être isolée | Élevé | Recommandation | [S2] |
| Classe de sécurité 3 seulement si les données cycliques sont un secret | Élevé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

**Limite :** réglages de commutateurs et classes de sécurité décrits d'après les documents cités, sans essai sur matériel. La norme complète, payante, n'a pas été lue.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark
python3 -m venv /opt/ot && /opt/ot/bin/pip install scapy
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

Objectif : repérer dans une capture le renommage non autorisé. Reprendre `profinet.py` de [[PROFINET_fonctionnement]] pour créer `pn.pcap`.

**`surveille_pn.py`**
```python
import subprocess
AUTOMATE = "02:00:00:00:00:01"; CONNUS = {AUTOMATE, "02:00:00:00:00:10"}
def lire(filtre, *champs):
    cmd = ["tshark", "-r", "pn.pcap", "-Y", filtre, "-T", "fields"] + [x for c in champs for x in ("-e", c)]
    return [l.split("\t") for l in subprocess.run(cmd, capture_output=True, text=True).stdout.splitlines()]
for (mac,) in {tuple(x) for x in lire("eth.type==0x8892", "eth.src")}:
    if mac not in CONNUS: print("ALERTE  appareil PROFINET inconnu :", mac)
for t, src, dst, nom in lire("pn_dcp.service_id==4 && pn_dcp.service_type==0", "frame.time_relative", "eth.src", "eth.dst", "pn_dcp.suboption_device_nameofstation"):
    print("ALERTE  DCP Set" if src != AUTOMATE else "info    DCP Set", f"à {float(t):.3f} s :", src, "->", dst, "nouveau nom :", nom)
```
```bash
python3 profinet.py && python3 surveille_pn.py
```
**Résultat obtenu lors de l'essai**
```text
ALERTE  appareil PROFINET inconnu : 02:00:00:00:00:66
ALERTE  DCP Set à 0.020 s : 02:00:00:00:00:66 -> 02:00:00:00:00:10 nouveau nom : autre-nom
```
**Questions**
1. L'attaquant copie l'adresse MAC de l'automate. Que voit encore le script ?
2. Quelle classe de sécurité aurait empêché ce renommage ? Laquelle l'aurait rendu **impossible à usurper** ?
3. Où placer la sonde pour voir cette trame ?

*Réponses :* 1. Plus rien d'anormal : seule l'heure, hors intervention, reste suspecte. 2. La classe 1 avec DCP en lecture seule ; la classe 2 authentifie l'émetteur. 3. Dans la cellule, sur un port miroir ou un TAP.

## Fiches liées
- [[PROFINET_fonctionnement]]
- [[Securite_des_switchs]]
- [[Segmentation_et_zones]]
- [[S7comm_securite]]
- [[IEC_62443_industriel]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Wireshark_PROFINET]]

## Sources
- [S1] *PROFINET - The Easy Way to PROFINET*, PROFIBUS & PROFINET International, version brochure, 2024-11 — https://www.profibus.com/fileadmin/user_upload/PROFINET_Technology_The_Easy_Way_engl_Nov2024.pdf
- [S2] *IT security extensions for PROFINET*, K.-H. Niemann, version page consultée, 2026-12-26 — https://d-nb.info/1255182679/34
- [S3] *Display Filter Reference: PROFINET DCP*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/p/pn_dcp.html
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
