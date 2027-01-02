---
id: SAV-11-010
titre: SNMP - sécurité
domaine: 11_Protocoles_IT
sous_domaine: Infrastructure/SNMP
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 3411 - An Architecture for Describing SNMP Management Frameworks"
    organisme: IETF
    version: "STD 62"
    date: 2002-12
    url: https://www.rfc-editor.org/rfc/rfc3411.txt
  - titre: "RFC 3414 - User-based Security Model (USM) for SNMPv3"
    organisme: IETF
    version: "STD 62"
    date: 2002-12
    url: https://www.rfc-editor.org/rfc/rfc3414.txt
  - titre: "RFC 3415 - View-based Access Control Model (VACM) for SNMP"
    organisme: IETF
    version: "STD 62"
    date: 2002-12
    url: https://www.rfc-editor.org/rfc/rfc3415.txt
  - titre: "RFC 7860 - HMAC-SHA-2 Authentication Protocols in USM for SNMPv3"
    organisme: IETF
    version: "RFC 7860"
    date: 2016-04
    url: https://www.rfc-editor.org/rfc/rfc7860.txt
  - titre: "RFC 3826 - The AES Cipher Algorithm in the SNMP User-based Security Model"
    organisme: IETF
    version: "RFC 3826"
    date: 2004-06
    url: https://www.rfc-editor.org/rfc/rfc3826.txt
  - titre: "Reducing the Risk of SNMP Abuse (TA17-156A)"
    organisme: CISA
    version: "page consultée"
    date: 2017-06-05
    url: https://www.cisa.gov/news-events/alerts/2017/06/05/reducing-risk-snmp-abuse
  - titre: "snmpd.conf - manuel"
    organisme: Net-SNMP
    version: "page consultée"
    date: 2026-12-26
    url: https://net-snmp.sourceforge.io/docs/man/snmpd.conf.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SNMP : sécurité

## L'essentiel en 3 lignes
- Une seule configuration à viser : **SNMPv3, authPriv, lecture seule, vue limitée**, depuis la seule supervision.
- La version 3 seule ne suffit pas : il faut aussi **limiter ce qui est lisible** [S6].
- Phrases d'authentification et de chiffrement **différentes**, SHA-256 et AES.

## Fonctionnement
### Les trois niveaux de la version 3

**Légende** : ✅ oui · ⚠️ à éviter · ❌ non · ⛔ interdit

| Niveau [S1] | Identité vérifiée | Chiffré | Usage |
|---|---|---|---|
| `noAuthNoPriv` | ❌ Non | ❌ Non | ⛔ Interdit |
| `authNoPriv` | ✅ Oui | ❌ Non | ⚠️ À éviter |
| **`authPriv`** | ✅ Oui | ✅ **Oui** | ✅ **Le seul à employer** [S6] |

### Les algorithmes
| Rôle | À éviter | À employer |
|---|---|---|
| Authentification | MD5, SHA-1 [S2] | **SHA-256** ou plus [S4] |
| Chiffrement | DES [S2] | **AES-128** [S5] |

AES-192 et AES-256 existent chez les fabricants, sans RFC de même statut : vérifier qu'agent et supervision parlent la même variante.

### Ce que contient le modèle
| Élément | Rôle |
|---|---|
| **USM** [S2] | Utilisateurs, clés, contrôle de l'heure |
| **VACM** [S3] | Qui lit quoi : groupes et **vues** |
| *engineID* | Identifiant **unique** de l'agent, mêlé aux clés |

La clé est calculée à partir de la phrase **et** de l'*engineID* : une clé volée sur un équipement ne sert pas ailleurs, mais une **phrase** volée, si. Deux équipements clonés avec le même *engineID* provoquent des erreurs étranges.

**L'heure** : un message qui s'écarte de plus de **150 secondes** est refusé [S2]. C'est la protection contre le rejeu.

### Configuration Net-SNMP, commentée
| Ligne [S7] | Rôle |
|---|---|
| `agentaddress udp:10.0.0.5:161` | N'écoute que sur l'adresse d'administration |
| `view sup included .1.3.6.1.2.1.1` | Branche visible |
| `createUser supervision SHA-256 "…" AES "…"` | Utilisateur |
| `rouser supervision priv -V sup` | Lecture, chiffrement **obligatoire**, vue `sup` |
| *(absence de)* `rocommunity`, `rwuser` | Rien en v1 ou v2c, rien en écriture |

`createUser` se place de préférence dans le fichier d'état de l'agent, service arrêté : l'agent remplace alors la phrase par une clé calculée.

### Équipement réseau, principe (type IOS)
```cisco
snmp-server view SUP system included
snmp-server view SUP ifMIB included
snmp-server group GSUP v3 priv read SUP access 10
snmp-server user supervision GSUP v3 auth sha256 <phrase1> priv aes 128 <phrase2>
access-list 10 permit 10.0.0.20
no snmp-server community public
```
La syntaxe varie selon les versions : à contrôler dans la notice de votre équipement.

### Passer de v2c à v3 sans coupure
1. Lister les équipements qui répondent en v2c, et **qui** les interroge.
2. Créer l'utilisateur v3 et la vue ; tester une lecture.
3. Basculer la supervision, équipement par équipement.
4. Observer une semaine : reste-t-il du v2c dans une capture ?
5. **Supprimer** les communautés. Sans cette étape, rien n'est gagné.

### L'équipement ne sait faire que v2c
| Mesure | Effet |
|---|---|
| Réseau d'administration séparé | Écoute difficile |
| Liste d'une seule adresse | Interrogation limitée |
| Communauté longue, unique par équipement | Fuite contenue |
| Vue réduite, lecture seule | Peu à lire |
| Date de remplacement écrite | Fin de l'exception |

### Vérifier
| Contrôle | Commande |
|---|---|
| v2c refusé | `snmpget -v2c -c public …` doit expirer |
| Chiffrement obligatoire | `-l authNoPriv` doit échouer |
| Vue limitée | Un OID hors vue : `No Such Object` |
| Rien n'écoute ailleurs | `ss -lnup \| grep 161` |

## Risques et attaques

**Légende** : ✅ non, ou sans danger · ⚠️ en partie ou sous condition · ❌ oui, point faible

| Attaque | Encore possible en v3 ? | Parade |
|---|---|---|
| Lire le mot de passe sur le réseau | ✅ Non | – |
| Deviner la phrase à partir d'une capture | ❌ **Oui**, hors ligne, si elle est courte | 16 caractères aléatoires au moins |
| Deviner un nom d'utilisateur | ❌ Oui, les réponses diffèrent | Filtrage |
| Rejouer un ordre | ✅ Non au-delà de 150 s | Horloge |
| Modifier la configuration | ⚠️ Si l'écriture est permise | Lecture seule |
| Lire les processus, les comptes | ⚠️ Si la vue est large | Vue réduite |
| Vol des phrases dans l'outil de supervision | ❌ **Oui** | Protéger ce serveur comme un serveur d'administration |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| SNMPv3 en `authPriv`, seule version active | Essentiel | Recommandation | [S6] |
| Phrases d'authentification et de chiffrement différentes | Essentiel | Recommandation | [S6] |
| Vue limitée au nécessaire | Renforcé | Recommandation | [S6] [S3] |
| SHA-256 et AES | Renforcé | Norme | [S4] [S5] |
| Liste d'adresses autorisées | Essentiel | Recommandation | [S6] |
| Réseau d'administration séparé (mesure 28) | Essentiel | Recommandation | [S8] [S6] |
| Serveur de supervision durci et sauvegardé | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y snmp snmpd tshark tcpdump
mkdir -p ~/lab && cd ~/lab
```

```bash
cat > v3.conf <<'EOF'
agentaddress udp:127.0.0.1:161
sysName  sw-bureau-01
# Ce que la supervision a le droit de voir
view sup included .1.3.6.1.2.1.1
view sup included .1.3.6.1.2.1.2
view sup included .1.3.6.1.2.1.31
createUser supervision SHA-256 "Phrase-auth-lab-1" AES "Phrase-priv-lab-2"
rouser supervision priv -V sup
EOF
chmod 600 v3.conf; snmpd -C -c v3.conf 2>/dev/null; sleep 1
tcpdump -i lo -w s.pcap -U udp port 161 2>/dev/null & sleep 1
N=.1.3.6.1.2.1.1.5.0; v3() { snmpget -v3 -t1 -r0 -On -u supervision "$@" 127.0.0.1 $N 2>&1 | grep -v "^Reason\|^Failed\|^$"; }
echo "== 1. authPriv";              v3 -l authPriv -a SHA-256 -A Phrase-auth-lab-1 -x AES -X Phrase-priv-lab-2
echo "== 2. Sans chiffrement";      v3 -l authNoPriv -a SHA-256 -A Phrase-auth-lab-1
echo "== 3. Mauvaise phrase";       v3 -l authPriv -a SHA-256 -A Phrase-fausse-1 -x AES -X Phrase-priv-lab-2
echo "== 4. SNMP v2c";              snmpget -v2c -c public -t1 -r0 127.0.0.1 $N 2>&1
echo "== 5. Hors de la vue (processus)"; snmpwalk -v3 -t1 -r0 -On -u supervision -l authPriv -a SHA-256 -A Phrase-auth-lab-1 -x AES -X Phrase-priv-lab-2 127.0.0.1 .1.3.6.1.2.1.25.4.2.1.2 2>&1 | head -2
sleep 1; echo "== 6. Sur le réseau"; tshark -n -r s.pcap -T fields -e snmp.msgUserName -e _ws.col.info 2>/dev/null | head -8
```

Résultat obtenu :
```text
== 1. authPriv
.1.3.6.1.2.1.1.5.0 = STRING: "sw-bureau-01"
== 2. Sans chiffrement
Error in packet
== 3. Mauvaise phrase
snmpget: Authentication failure (incorrect password, community or key)
== 4. SNMP v2c
Timeout: No Response from 127.0.0.1.
== 5. Hors de la vue (processus)
.1.3.6.1.2.1.25.4.2.1.2 = No Such Object available on this agent at this OID
== 6. Sur le réseau
	get-request
	report 1.3.6.1.6.3.15.1.1.4.0
supervision	encryptedPDU: privKey Unknown
supervision	encryptedPDU: privKey Unknown
	get-request
	report 1.3.6.1.6.3.15.1.1.4.0
supervision	get-request 1.3.6.1.2.1.1.5.0
supervision	get-response 1.3.6.1.2.1.1.5.0
```

**Questions**
1. Que voit-on encore en clair en `authPriv` ?
2. Les deux dernières lignes montrent l'essai 2. Que révèlent-elles ?
3. Pourquoi l'erreur 3 est-elle explicite, alors que v2c se tait ?

*Réponses :* 1. Le nom de l'utilisateur. 2. Sans chiffrement, la demande est lisible, même refusée. 3. Le protocole v3 prévoit un message d'erreur ; un attaquant s'en sert aussi, d'où le filtrage.

## Fiches liées
- [[SNMP_fonctionnement]]
- [[Guide_Zabbix]]
- [[Modele_d_administration_en_niveaux]]
- [[Pare_feu_principes_et_regles]]
- [[Guide_Centreon]]

## Sources
- [S1] *RFC 3411 - An Architecture for Describing SNMP Management Frameworks*, IETF, version STD 62, 2002-12 — https://www.rfc-editor.org/rfc/rfc3411.txt
- [S2] *RFC 3414 - User-based Security Model (USM) for SNMPv3*, IETF, version STD 62, 2002-12 — https://www.rfc-editor.org/rfc/rfc3414.txt
- [S3] *RFC 3415 - View-based Access Control Model (VACM) for SNMP*, IETF, version STD 62, 2002-12 — https://www.rfc-editor.org/rfc/rfc3415.txt
- [S4] *RFC 7860 - HMAC-SHA-2 Authentication Protocols in USM for SNMPv3*, IETF, version RFC 7860, 2016-04 — https://www.rfc-editor.org/rfc/rfc7860.txt
- [S5] *RFC 3826 - The AES Cipher Algorithm in the SNMP User-based Security Model*, IETF, version RFC 3826, 2004-06 — https://www.rfc-editor.org/rfc/rfc3826.txt
- [S6] *Reducing the Risk of SNMP Abuse (TA17-156A)*, CISA, version page consultée, 2017-06-05 — https://www.cisa.gov/news-events/alerts/2017/06/05/reducing-risk-snmp-abuse
- [S7] *snmpd.conf - manuel*, Net-SNMP, version page consultée, 2026-12-26 — https://net-snmp.sourceforge.io/docs/man/snmpd.conf.html
- [S8] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
