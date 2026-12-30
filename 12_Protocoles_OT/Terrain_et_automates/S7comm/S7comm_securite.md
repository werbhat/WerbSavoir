---
id: SAV-12-005
titre: S7comm - sécurité et durcissement d'un automate Siemens
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/S7comm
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
  - titre: "SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssa-568427.html
  - titre: "SSB-898115 - Remarks Regarding SSA-568427"
    organisme: Siemens ProductCERT
    version: "V1.0"
    date: 2022-10-11
    url: https://cert-portal.siemens.com/productcert/html/ssb-898115.html
  - titre: "Snap7 - Snap7Client"
    organisme: Projet Snap7
    version: "page consultée"
    date: 2026-12-26
    url: https://snap7.sourceforge.net/snap7_client.html
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
  - titre: "PLC-Blaster (S1006)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1006/
  - titre: "Program Download (T0843)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0843/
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
# S7comm : sécurité et durcissement d'un automate Siemens

## L'essentiel en 3 lignes
- Qui atteint le port 102 peut lire, écrire, **remplacer le programme** ou **arrêter** l'automate, selon la protection réglée sur la CPU.
- S7-1200 et S7-1500 : passer à **TIA Portal V17 et au micrologiciel associé**, puis n'autoriser que la **communication sécurisée** [S2].
- S7-300, S7-400 et matériel non migrable : **cloisonner, filtrer les fonctions, surveiller les écarts** [S1].

## Fonctionnement
### Trois niveaux de risque sur un même port
| Action | Fonction | Conséquence possible |
|---|---|---|
| Lire | `0x04`, `0x1D` à `0x1F` | Connaissance du procédé, vol du programme |
| Écrire une variable | `0x05` | Consigne ou sortie modifiée |
| Agir sur la CPU | `0x1A` à `0x1C`, `0x28`, `0x29` | Programme remplacé, automate arrêté |

L'objectif : que **seule la console de programmation** puisse faire la troisième, et seulement lors d'une intervention.

### La faiblesse de clé des S7-1200 et S7-1500
Publiée par Siemens le 11 octobre 2022, score CVSS 9,3 [S2].

- **Avant TIA Portal V17**, la protection reposait sur une **clé privée commune** à toute une famille de CPU.
- Une attaque **hors ligne contre un seul automate** permet de la découvrir [S3].
- Avec cette clé, deux attaques sont possibles [S3] : **extraire** les secrets du projet (clés, mots de passe d'accès) ; **s'interposer** entre l'automate et ses pupitres pour lire et modifier les échanges.

**La correction** [S3] : un mot de passe propre à chaque automate protège les données confidentielles, et les échanges avec console et pupitres passent par **TLS 1.3**.

| Famille | Micrologiciel minimal [S3] |
|---|---|
| S7-1200 | V4.5.0 |
| S7-1500 | V2.9.2 |
| Drive Controller | V2.9.2 |
| S7-1500 Software Controller, ET 200SP Open Controller 2 | V21.9 |
| PLCSIM Advanced | V4.0 |

Ce sont les minimums de 2022 pour **cette** faiblesse : installer la version actuelle prise en charge et consulter les avis récents de Siemens.

### Migrer, étape par étape
**Mettre à jour le micrologiciel ne suffit pas** [S3].
1. Sauvegarder le projet et le programme en service ; vérifier qu'ils sont identiques.
2. Planifier un **arrêt** et prévoir le retour arrière avec l'exploitation.
3. Mettre à jour pupitres et consoles : ceux d'avant V17 ne savent pas dialoguer en TLS.
4. Mettre à jour le micrologiciel de la CPU.
5. Migrer le projet en V17 ou plus et **changer la version de la CPU dans la configuration matérielle**.
6. Définir le **mot de passe de protection des données de configuration**, le conserver au coffre.
7. Choisir **« Only allow secure PG/PC and HMI communication »** [S2].
8. Charger la configuration, puis tester chaque pupitre.

**Le piège :** réactiver la communication ancienne « pour un vieux pupitre » réduit fortement la sécurité de l'automate, prévient Siemens [S3]. Remplacer ou isoler ce pupitre.

### Régler la CPU
| Réglage | Choix conseillé | Source |
|---|---|---|
| Accès à la CPU et aux blocs | Protégé par authentification | R162 [S1] |
| Accès **PUT/GET** | Désactivé, sauf besoin écrit | Avis |
| Serveur web, autres services inutilisés | Désactivés | R156 [S1] |
| Ports Ethernet inutilisés | Désactivés | R182 [S1] |
| Adresses autorisées | Liste limitée, si la CPU le permet | R162 [S1] |
| Programmation à distance | Désactivée hors intervention | R162 [S1] |
| Commutateur de mode en façade | Clé retirée, armoire fermée | Avis |

**Rappel :** l'accès par le S7 de base à un S7-1500 exige le niveau d'accès **complet** et PUT/GET autorisé [S4]. Un outil tiers qui le réclame impose donc d'affaiblir l'automate pour tout le réseau.

### Cloisonner
```text
Supervision ──┐
              ├─▶ pare-feu ─▶ automates          102 : supervision, en permanence
Console ──────┘   (102)                          102 : console, pendant l'intervention
Bureautique ──✕
```
```bash
table inet s7 {
  chain transit {
    type filter hook forward priority 0; policy drop;
    ct state established,related accept
    ip saddr 192.168.10.21 ip daddr 192.168.20.0/24 tcp dport 102 accept comment "supervision"
    # A n'activer que pendant une intervention planifiee :
    # ip saddr 192.168.10.40 ip daddr 192.168.20.10 tcp dport 102 accept comment "console"
    tcp dport 102 log prefix "S7-REFUS " counter drop
  }
}
```
Cette règle ne distingue pas lecture et téléchargement. Pour aller plus loin, un pare-feu industriel filtre les **fonctions** ; avec TLS, il ne les voit plus : c'est alors l'automate qui doit contrôler les droits.

### Détecter
| Événement | Filtre | Réaction |
|---|---|---|
| Téléchargement ou commande | `s7comm.param.func in {0x1a, 0x1b, 0x1c, 0x28}` | Rapprocher d'une intervention planifiée |
| Arrêt de la CPU | `s7comm.param.func == 0x29` | **Alerte immédiate** |
| Écriture par une adresse inattendue | `s7comm.param.func == 0x05` et source inconnue | **Alerte immédiate** |
| Nouvelle machine sur le port 102 | Écart à la liste | Enquête |
| Une machine contacte beaucoup d'automates | Nombre de destinations | Recherche d'automates en cours |

Côté automate : journaliser les passages marche et arrêt et les changements de paramètres (R206), vérifier régulièrement l'intégrité du programme et surveiller le **temps de cycle** (R166) [S1]. Un programme modifié change souvent sa durée d'exécution.

### Sauvegarder pour pouvoir réparer
- Programme, configuration matérielle, projets des pupitres et micrologiciels : une copie **hors ligne**, voir [[Regle_3_2_1_et_sauvegardes_hors_ligne]].
- Mots de passe de la CPU et du projet au coffre : sans eux, la remise en service peut exiger un effacement complet (avis).
- **Tester** la restauration sur un automate de rechange.

## Risques et attaques
| Cas | Ce qui s'est passé | Leçon |
|---|---|---|
| **Stuxnet** (découvert en 2010) [S5] | Remplacement, sur le poste d'ingénierie, de la bibliothèque `s7otbxdx.dll` qui dialogue avec l'automate : les blocs malveillants étaient **masqués au programmeur** | Le poste d'ingénierie est aussi critique que l'automate ; vérifier le programme par un **moyen indépendant** |
| **PLC-Blaster** (maquette de recherche, 2016) [S6] | Un ver tourne **dans** l'automate, cherche d'autres S7 sur le port 102, arrête le programme, se copie, redémarre l'automate | Bloquer le dialogue entre automates qui n'en ont pas besoin |

| Technique MITRE | Traduction concrète | Parade |
|---|---|---|
| Téléchargement de programme (T0843) [S7] | Nouveau bloc chargé | Protection de la CPU, console dédiée, comparaison régulière |
| Changement de mode (T0858) [S8] | Passage en arrêt | Protection de la CPU, alerte |
| Modification d'un paramètre (T0836) [S9] | Écriture dans un DB | Bornes dans le programme, filtrage |

**Erreurs fréquentes** (avis)
- Croire l'automate « protégé par mot de passe » sans avoir vérifié le **niveau** réellement chargé.
- Mettre à jour le micrologiciel sans migrer le projet.
- Laisser le portable du prestataire se brancher directement dans l'armoire.
- Même mot de passe sur tous les automates du site.
- Projet TIA Portal sur un partage ouvert : il contient de quoi préparer une attaque.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct entre Internet et l'automate (R122, R123) | Essentiel | Recommandation | [S1] |
| Filtrer le port 102 entre zones, refus par défaut (R102) | Essentiel | Recommandation | [S1] |
| Console de programmation dédiée, hors Internet, dans un local maîtrisé (R190) | Essentiel | Recommandation | [S1] |
| Désactiver comptes par défaut et services inutiles (R156) | Essentiel | Recommandation | [S1] |
| Vérifier intégrité et authenticité des programmes livrés (R165) | Essentiel | Recommandation | [S1] |
| TIA Portal V17 ou plus **et** micrologiciel associé, projet migré et rechargé | Renforcé | Recommandation | [S2] |
| N'autoriser que la communication sécurisée PG/PC et HMI | Renforcé | Recommandation | [S2] |
| Protéger par authentification l'accès à la CPU et aux blocs (R162) | Renforcé | Recommandation | [S1] |
| Journaliser marche, arrêt et changements de paramètres (R206) | Renforcé | Recommandation | [S1] |
| VPN et filtrage applicatif pour les S7 non sécurisables (R154) | Renforcé | Recommandation | [S1] |
| Vérifier régulièrement l'intégrité du programme (R166) | Élevé | Recommandation | [S1] |
| Automate certifié, puis qualifié pour la classe la plus critique (R163, R164) | Élevé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout tourne sur **une** machine Linux de test (root), avec des automates **simulés**. Ne jamais lancer ces essais vers un automate réel : une simple écriture agit sur une machine physique.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark tcpdump iproute2 nftables openssl
python3 -m venv /opt/ot && /opt/ot/bin/pip install python-snap7
export PATH=/opt/ot/bin:$PATH; mkdir -p ~/lab && cd ~/lab
```

Objectif : trois machines virtuelles réseau (automate, supervision, poste inconnu). On apprend le trafic normal, on **détecte l'écart**, puis on filtre. Reprendre `automate_s7.py` de [[S7comm_fonctionnement]].

**`poste.py`**
```python
import sys, snap7
c = snap7.client.Client()
try:
    c.connect("192.168.50.10", 0, 1)
    print("lecture DB1.DBW0 =", int.from_bytes(c.db_read(1, 0, 2), "big"))
    if "ecrire" in sys.argv: c.db_write(1, 2, bytearray((650).to_bytes(2, "big"))); print("consigne écrite")
except Exception as e: print("échec :", type(e).__name__, e)
```

**`ecarts.py`**
```python
import subprocess, collections
ATTENDU = {("192.168.50.21", "0xf0"), ("192.168.50.21", "0x04")}      # la supervision lit, rien d'autre
s = subprocess.run(["tshark", "-r", "/tmp/s7.pcap", "-Y", "s7comm.header.rosctr==1", "-T", "fields",
                    "-e", "ip.src", "-e", "s7comm.param.func"], capture_output=True, text=True).stdout
for k, n in sorted(collections.Counter(tuple(l.split("\t")) for l in s.splitlines()).items()):
    print("attendu" if k in ATTENDU else "ÉCART  ", *k, f"x{n}")
```

```bash
ip link add br0 type bridge; ip link set br0 up
for p in "automate 10" "supervision 21" "maintenance 66"; do set -- $p
  ip netns add $1; ip link add v$2 type veth peer name eth0 netns $1; ip link set v$2 master br0 up
  ip -n $1 addr add 192.168.50.$2/24 dev eth0; ip -n $1 link set eth0 up; ip -n $1 link set lo up; done
ip netns exec automate python3 automate_s7.py & sleep 2
ip netns exec automate tcpdump -i eth0 -w /tmp/s7.pcap tcp port 102 2>/dev/null & sleep 1
ip netns exec supervision python3 poste.py; ip netns exec maintenance python3 poste.py ecrire
sleep 1; kill %2; sleep 1; python3 ecarts.py
ip netns exec automate nft -f - <<'N'
table inet s7 {
  chain entree {
    type filter hook input priority 0; policy accept;
    tcp dport 102 ip saddr 192.168.50.21 accept
    tcp dport 102 counter drop
  }
}
N
echo "--- après filtrage"
ip netns exec supervision python3 poste.py; timeout 12 ip netns exec maintenance python3 poste.py
ip netns exec automate nft list ruleset | grep counter
```
**Résultat obtenu lors de l'essai**
```text
attendu 192.168.50.21 0x04 x1
attendu 192.168.50.21 0xf0 x1
ÉCART   192.168.50.66 0x04 x1
ÉCART   192.168.50.66 0x05 x1
ÉCART   192.168.50.66 0xf0 x1
--- après filtrage
lecture DB1.DBW0 = 215
échec : S7ConnectionError TCP connection failed: timed out
```
**À observer**
- Avant le filtrage, le poste inconnu écrit **sans mot de passe** : l'automate simulé, comme un automate laissé en accès complet, ne pose aucune question.
- La détection tient en une liste de couples *(source, fonction)*. C'est possible parce que le trafic industriel est répétitif.
- Ici, le filtre est placé sur l'automate, faute de pare-feu dans la maquette. En réalité, il va sur un **équipement séparé**.

**Questions**
1. Le poste de supervision est compromis et se met à écrire. La liste le détecte-t-elle ? Et le filtre ?
2. Quelle ligne ajouter à `ATTENDU` pour autoriser la supervision à écrire ? Qu'y perd-on ?
3. Avec TLS, que devient ce script ?

*Réponses :* 1. La liste oui (fonction `0x05` inattendue), le filtre non. 2. `("192.168.50.21", "0x05")` ; on ne distingue plus une écriture légitime d'une écriture malveillante. 3. Il ne voit plus les fonctions : il faut les journaux de l'automate.

*Limite : exercice exécuté sur un simulateur. Les réglages de CPU et la migration TIA Portal viennent des documents cités et n'ont pas été exécutés.*

## Fiches liées
- [[Durcir_un_automate]]
- [[Siemens_S7_1200]]
- [[Siemens_S7_1500]]
- [[Siemens_S7_300]]
- [[Siemens_S7_400]]
- [[S7comm_fonctionnement]]
- [[Comparatif_des_protocoles_OT]]
- [[Modbus_securite]]
- [[Segmentation_et_zones]]
- [[IEC_62443_industriel]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Gestion_des_correctifs]]
- [[Gestion_d_un_incident]]
- [[Wireshark_S7comm]]

## Sources
- [S1] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S2] *SSA-568427 - Weak Key Protection Vulnerability in SIMATIC S7-1200 and S7-1500 CPU Families*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssa-568427.html
- [S3] *SSB-898115 - Remarks Regarding SSA-568427*, Siemens ProductCERT, version V1.0, 2022-10-11 — https://cert-portal.siemens.com/productcert/html/ssb-898115.html
- [S4] *Snap7 - Snap7Client*, Projet Snap7, version page consultée, 2026-12-26 — https://snap7.sourceforge.net/snap7_client.html
- [S5] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S6] *PLC-Blaster (S1006)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S1006/
- [S7] *Program Download (T0843)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0843/
- [S8] *Change Operating Mode (T0858)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0858/
- [S9] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0836/
