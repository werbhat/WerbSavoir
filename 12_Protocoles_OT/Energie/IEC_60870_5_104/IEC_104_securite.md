---
id: SAV-12-020
titre: IEC 60870-5-104 - sécurité
domaine: 12_Protocoles_OT
sous_domaine: Energie/IEC_60870_5_104
niveau: Élevé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Industroyer2 - Industroyer reloaded"
    organisme: ESET Research
    version: "page consultée"
    date: 2022-04-12
    url: https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
  - titre: "Industroyer2 (S1072)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1072/
  - titre: "Industroyer (S0604)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0604/
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "IEC 62351-5:2023 (page de présentation)"
    organisme: IEC
    version: "2023"
    date: 2026-12-26
    url: https://webstore.iec.ch/en/publication/66600
  - titre: "IEC 62351-9:2023 (page de présentation)"
    organisme: IEC
    version: "2023"
    date: 2026-12-26
    url: https://webstore.iec.ch/en/publication/66864
  - titre: "lib60870 - User Guide"
    organisme: MZ Automation
    version: "page consultée"
    date: 2026-12-26
    url: https://github.com/mz-automation/lib60870/blob/master/user_guide.adoc
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# IEC 60870-5-104 : sécurité

## L'essentiel en 3 lignes
- Sans protection, un seul message suffit à **ouvrir un disjoncteur** : l'exercice le montre sur un simulateur.
- Deux codes malveillants ont visé ce protocole en Ukraine : **Industroyer** (2016) et **Industroyer2** (2022) [S1].
- La réponse : cloisonner, n'autoriser que le centre connu, puis passer à **TLS mutuel** (IEC 62351-3).

## Fonctionnement
### Ce que TLS apporte, et ce qu'il n'apporte pas

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Besoin | IEC 104 seul | Avec TLS mutuel (62351-3) | Avec 62351-5 en plus |
|---|---|---|---|
| Savoir qui se connecte | ❌ Non | ✅ **Oui**, par certificat | ✅ Oui |
| Empêcher l'écoute | ❌ Non | ✅ **Oui** | ✅ Oui |
| Empêcher la modification en route | ❌ Non | ✅ **Oui** | ✅ Oui |
| Authentifier au niveau de l'application, même à travers un relais | ❌ Non | ❌ Non | ✅ **Oui** [S5] |
| Limiter les objets commandés par chacun | ❌ Non | ❌ Non | ⚠️ Selon l'équipement |
| Arrêter un centre de conduite **compromis** | ❌ Non | ❌ **Non** | ❌ Non |

La dernière ligne est essentielle : TLS prouve la machine, pas l'intention.

### Les ports
| Port [S4] | Usage |
|---|---|
| 2404 | IEC 104 en clair |
| **19998** | IEC 104 sur TLS |

### Architecture
```text
Centre de conduite          Réseau de transport          Poste
[Serveur frontal] ─ pare-feu ─ (VPN IPsec) ─ pare-feu ─ [Passerelle] ─ [Automates]
      │                                                      │
  sonde IDS                                   liste d'adresses autorisées
```
| Couche | Mesure |
|---|---|
| Transport | Tunnel IPsec entre sites : [[VPN_IPsec]] |
| Session | TLS mutuel si l'équipement le permet |
| Filtrage | Adresse du frontal → poste, TCP 2404 ou 19998, **rien d'autre** |
| Équipement | Adresses autorisées, points commandables limités |
| Procédé | Verrouillages **dans le poste** : un ordre dangereux est refusé, même légitime |

### Règle de pare-feu
```nftables
# nftables, pare-feu du poste : le frontal est 10.20.0.5, la passerelle 10.30.1.10
table inet poste {
  chain traverse {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    ip saddr 10.20.0.5 ip daddr 10.30.1.10 tcp dport { 2404, 19998 } ct state new accept
    log prefix "104-refus " limit rate 5/minute
  }
}
```

### Certificats : ce qui change en exploitation
| Point | Décision à prendre |
|---|---|
| Autorité | Interne, dédiée à la téléconduite |
| Durée | Assez longue pour éviter l'oubli, assez courte pour rester gérable |
| Renouvellement | Procédure **testée**, y compris sur un poste isolé |
| Liste | N'accepter que les certificats **nommés**, pas « tout certificat de l'autorité » |
| Horloge | Exacte, sinon tout est refusé |
| Panne de certificat | Que fait-on ? L'écrire avant |

La gestion des clés est l'objet de l'IEC 62351-9 [S6].

### Détecter
| Signal | Filtre | Pourquoi |
|---|---|---|
| Nouveau client | `tcp.dstport == 2404 && tcp.flags.syn == 1 && !(ip.src == 10.20.0.5)` | Un seul centre est attendu |
| Commande hors manœuvre prévue | `iec60870_asdu.typeid >= 45 && iec60870_asdu.typeid <= 64` | Rapprocher du cahier de quart |
| Réinitialisation | `iec60870_asdu.typeid == 105` | Rarissime |
| Série d'objets inconnus | `iec60870_asdu.causetx == 47` | Quelqu'un **essaie** des adresses |
| Interrogations générales répétées | `iec60870_asdu.typeid == 100` | Reconnaissance |

Une règle Suricata simple alerte sur tout client imprévu :
```suricata
alert tcp !10.20.0.5 any -> 10.30.1.10 2404 (msg:"IEC104 client inattendu"; flags:S; sid:1000104; rev:1;)
```

## Risques et attaques
### Industroyer et Industroyer2
| | Industroyer, 2016 | Industroyer2, 2022 |
|---|---|---|
| Protocoles | IEC 101, IEC 104, IEC 61850, OPC DA [S1] | **IEC 104 seul** [S1] |
| Réglages | Fichiers séparés | Inscrits **dans** le programme : adresses IP, stations, objets [S1] |
| Avant d'agir | – | Arrête le logiciel légitime et le **renomme** pour empêcher sa relance [S1] |
| Accompagné de | Effacement | Effaceur CaddyWiper et autres [S1] |

**Trois leçons**
1. L'attaquant connaissait déjà les adresses et les objets : la **liste de points** est un document sensible.
2. L'ordre partait d'une machine légitime du réseau : le filtrage par adresse n'aurait **pas suffi**.
3. L'effacement visait à retarder la reprise : sauvegardes hors ligne et **conduite manuelle** répétée.

| Attaque | Protection principale |
|---|---|
| Faux centre [S8] | Filtrage, TLS mutuel |
| Écoute de l'état du réseau | TLS ou IPsec |
| Homme du milieu | TLS mutuel |
| Centre compromis | Durcissement, verrouillages dans le poste, détection |
| Saturation du serveur | Limite de connexions, filtrage |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) ; zone dédiée, refus par défaut (R101, R102) | Essentiel | Recommandation | [S9] |
| Flux protégés en intégrité et authenticité sur réseau non maîtrisé (R134) | Essentiel | Recommandation | [S9] |
| Adresses autorisées limitées sur l'équipement (R162) | Renforcé | Recommandation | [S9] |
| Tunnel entre sites si TLS n'est pas disponible (R154) | Renforcé | Recommandation | [S9] |
| TLS mutuel selon l'IEC 62351-3, port 19998 | Renforcé | Norme | [S7] [S4] |
| Authentification applicative selon l'IEC 62351-5 | Élevé | Norme | [S5] |
| Seuls les certificats nommés sont acceptés | Élevé | Avis | [S7] |
| Verrouillages de sécurité dans le poste, indépendants du centre (R196) | Renforcé | Recommandation | [S9] |
| Sonde de détection sur l'interconnexion (R139) | Élevé | Recommandation | [S9] |
| Conduite locale manuelle répétée chaque année | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv openssl
python3 -m venv /opt/ot && /opt/ot/bin/pip install c104
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

Reprendre `poste104.py` et `conduite.py` de la fiche [[IEC_104_fonctionnement]].
```bash
export PYTHONWARNINGS=ignore PYTHONUNBUFFERED=1
echo "== 1. En clair : n'importe quel client est obéi"
python poste104.py 4 & sleep 1.5; python conduite.py ouvrir; wait
echo "== 2. TLS mutuel"
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=CA Lab" -keyout ca.key -out ca.crt 2>/dev/null
for n in serveur conduite inconnu; do
  openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=$n" -CA ca.crt -CAkey ca.key \
    -addext basicConstraints=critical,CA:FALSE -keyout $n.key -out $n.crt 2>/dev/null
done
python poste104.py 12 tls & sleep 1.5
echo "- centre connu";                          python conduite.py ouvrir conduite
echo "- autre certificat, MÊME autorité";       python conduite.py fermer inconnu
wait
```

Résultat obtenu :
```text
== 1. En clair : n'importe quel client est obéi
POSTE  en écoute
CLIENT tension 63.2 kV, disjoncteur fermé
POSTE  disjoncteur OUVERT
CLIENT ordre ouvrir accepté
== 2. TLS mutuel
POSTE  en écoute
- centre connu
CLIENT tension 63.2 kV, disjoncteur fermé
POSTE  disjoncteur OUVERT
CLIENT ordre ouvrir accepté
- autre certificat, MÊME autorité
CLIENT connexion refusée
```

**Observé pendant la préparation** : avec cette bibliothèque (c104 3.0.1), des certificats à courbe P-384 ont été refusés, des certificats RSA 3072 bits acceptés. Avant un déploiement, essayer le **couple exact** d'équipements.

**Questions**
1. Le certificat « inconnu » est signé par la bonne autorité. Pourquoi est-il refusé ?
2. Quel scénario d'Industroyer2 ce TLS n'aurait-il pas arrêté ?

*Réponses :* 1. Le poste n'accepte que les certificats de sa liste. 2. Un ordre envoyé depuis la machine du centre, avec son certificat.

## Fiches liées
- [[IEC_104_fonctionnement]]
- [[DNP3]]
- [[IEC_61850_securite]]
- [[VPN_IPsec]]
- [[Guide_nftables_et_iptables]]
- [[Guide_Suricata]]
- [[Wireshark_IEC_104]]

## Sources
- [S1] *Industroyer2: Industroyer reloaded*, ESET Research, version page consultée, 2022-04-12 — https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
- [S2] *Industroyer2 (S1072)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S1072/
- [S3] *Industroyer (S0604)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0604/
- [S4] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S5] *IEC 62351-5:2023 (page de présentation)*, IEC, version 2023, 2026-12-26 — https://webstore.iec.ch/en/publication/66600
- [S6] *IEC 62351-9:2023 (page de présentation)*, IEC, version 2023, 2026-12-26 — https://webstore.iec.ch/en/publication/66864
- [S7] *lib60870 - User Guide*, MZ Automation, version page consultée, 2026-12-26 — https://github.com/mz-automation/lib60870/blob/master/user_guide.adoc
- [S8] *Unauthorized Message: Command Message (T1692.001)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T1692/001/
- [S9] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
