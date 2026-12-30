---
id: SAV-12-011
titre: Liaisons série - UART, RS-232, RS-422, RS-485
domaine: 12_Protocoles_OT
sous_domaine: Vue_d_ensemble
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RS-422 and RS-485 Standards Overview and System Configurations (SLLA070D)"
    organisme: Texas Instruments
    version: "rév. D"
    date: 2010-05
    url: https://www.ti.com/lit/an/slla070d/slla070d.pdf
  - titre: "Interface Circuits for TIA/EIA-232-F (SLLA037A)"
    organisme: Texas Instruments
    version: "rév. A"
    date: 2002-09
    url: https://www.ti.com/lit/an/slla037a/slla037a.pdf
  - titre: "KeyStone Architecture UART User Guide (SPRUGP1)"
    organisme: Texas Instruments
    version: "page consultée"
    date: 2026-12-26
    url: https://www.ti.com/lit/ug/sprugp1/sprugp1.pdf
  - titre: "MODBUS over Serial Line Specification and Implementation Guide"
    organisme: Modbus Organization
    version: "V1.02"
    date: 2006-12-20
    url: https://www.modbus.org/file/secure/modbusoverserial.pdf
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Rogue Master (T0848)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0848/
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T0814/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Liaisons série : UART, RS-232, RS-422, RS-485

## L'essentiel en 3 lignes
- L'**UART** découpe un octet en bits ; **RS-232, RS-422 et RS-485** définissent les tensions et le câblage. Ce ne sont pas des protocoles de dialogue.
- RS-485 permet de relier **plusieurs appareils** sur une paire : c'est le support de Modbus RTU et de PROFIBUS DP.
- Aucune de ces liaisons n'authentifie ni ne chiffre : la protection est **physique**, et la passerelle vers Ethernet est le vrai point faible.

## Fonctionnement
### Trois étages à ne pas confondre
| Étage | Répond à | Exemples |
|---|---|---|
| Électrique | Quelle tension, combien de fils, combien d'appareils ? | RS-232, RS-422, RS-485 |
| Caractère | Où commence et finit un octet ? | UART : 8N1, 8E1 |
| Dialogue | Qui parle, que veut dire l'octet ? | Modbus RTU, PROFIBUS, protocole constructeur |

« C'est du RS-485 » ne dit donc **pas** quel protocole circule.

### Le caractère, vu par l'UART
```text
repos ──┐   ┌─┐         ┌───────┐ ┌── repos
  (1)   └───┘ └─ … bits ┘ parité └─┘
       départ  0x41, poids faible     arrêt
        (0)    d'abord                 (1)
```
| Élément [S3] | Rôle |
|---|---|
| 1 bit de départ | Réveille le récepteur |
| 5 à 8 bits de données | L'octet, poids faible d'abord |
| Parité, facultative | Détecte **un** bit faux |
| 1, 1,5 ou 2 bits d'arrêt | Marque la fin |

Il n'y a **pas d'horloge** sur le fil : les deux côtés doivent être réglés à l'identique. `8N1` se lit : 8 bits, pas de parité, 1 bit d'arrêt.

### Comparer les supports
| | RS-232 | RS-422 | RS-485 |
|---|---|---|---|
| Signal | Un fil par rapport à la masse | Différence entre deux fils | Idem |
| Appareils | 2 | 1 émetteur, **10 récepteurs** [S1] | **32 charges unitaires**, un seul émetteur à la fois [S1] |
| Niveaux | 0 : +5 à +15 V ; 1 : −5 à −15 V [S2] | Seuil ±200 mV [S1] | Seuil ±200 mV |
| Longueur | 15 à 20 m environ, selon la capacité du câble (2 500 pF) [S2] | Jusqu'à 1 km à faible vitesse [S1] | Même règle |
| Sens | Deux sens à la fois | Un sens par paire | 2 fils : chacun son tour ; 4 fils : deux sens |
| Emploi | Console, vieux appareils | Liaison longue, un maître | **Bus de terrain** |

**Règle pratique** : vitesse (bit/s) × longueur (m) ≤ 10⁸ [S1]. À 500 m, ne pas dépasser 200 kbit/s.

**Pourquoi la paire différentielle ?** Un parasite touche les deux fils de la même façon ; leur différence ne change pas.

### Câbler un bus RS-485
```text
[120 Ω]──┬────────┬────────┬────────┬──[120 Ω]
       maître  esclave 1 esclave 2 esclave 3
          └ polarisation : à UN seul endroit
```
| Règle | Pourquoi |
|---|---|
| Une ligne, pas une étoile | Éviter les échos |
| Terminaison aux **deux extrémités** seulement [S4] | Idem ; jamais sur une dérivation |
| Dérivations courtes : 20 m au plus pour Modbus [S4] | Idem |
| Polarisation en un seul point [S4] | Fixer l'état quand personne n'émet |
| Fil commun relié | Garder les tensions dans la plage |
| Blindage à la terre selon la règle du site | Parasites |

Les bornes « A » et « B » sont **inversées** chez certains fabricants : si rien ne répond, permuter les deux fils est le premier essai.

### Vitesse et temps
Un caractère `8E1` occupe **11 bits**. À 19 200 bit/s : 573 µs. En Modbus RTU, un silence de 3,5 caractères sépare deux trames [S4], soit 2 ms environ : une passerelle ou un convertisseur USB trop lent peut couper une trame en deux.

### Convertir vers USB ou Ethernet
| Appareil | Usage | Attention |
|---|---|---|
| Convertisseur USB | Diagnostic | Pilote, isolation galvanique |
| **Serveur de port série** | Rendre une liaison accessible par IP | Expose l'équipement au réseau |
| Passerelle Modbus | RTU vers TCP | Idem : voir [[Modbus_securite]] |

### Diagnostic
| Symptôme | Cause probable | Vérifier |
|---|---|---|
| Rien ne passe | A et B inversés, vitesse | Permuter, relire la notice |
| Caractères absurdes | Vitesse différente | Exercice ci-dessous |
| Erreurs de parité | Format différent | 8N1 contre 8E1 |
| Marche avec un appareil, pas avec dix | Terminaison, polarisation | Mesurer 60 Ω environ entre A et B, **hors tension** |
| Erreurs au démarrage d'un moteur | Parasites | Chemin de câble, blindage |
| Une station sur deux répond | Deux adresses identiques | Débrancher une par une |

Sous Linux : `stty -F /dev/ttyUSB0 19200 cs8 parenb -parodd -cstopb` règle 19 200 bit/s en 8E1 ; `dmesg | grep tty` montre le port détecté.

## Risques et attaques
| Attaque | Condition | Conséquence |
|---|---|---|
| Écoute du bus | Accès au câble | Lecture de toutes les valeurs |
| Appareil ajouté qui se fait passer pour le maître [S6] | Accès au câble | Ordres forgés [S5] |
| Émission continue | Accès au câble | Bus muet [S7] |
| Serveur de port série joignable | Accès **réseau** | Tout ce qui précède, à distance |
| Console série ouverte | Accès à l'armoire | Réglages, parfois sans mot de passe |

**Le CRC et la parité ne sont pas une sécurité.** Ils détectent le bruit. Qui modifie la trame recalcule le CRC : l'exercice le montre.

**Un bus série n'est pas « isolé » par nature.** Dès qu'une passerelle le relie au réseau, il hérite de tous les risques du réseau, sans aucune de ses protections. Une sonde Ethernet ne voit pas non plus ce qui circule sur le bus.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Équipements et câbles dans des locaux ou armoires à accès maîtrisé (R184) | Renforcé | Recommandation | [S8] |
| Fonction de console de programmation encadrée (R190) | Essentiel | Recommandation | [S8] |
| Passerelles série dans une zone filtrée, jamais joignables d'Internet (R101, R123) | Essentiel | Recommandation | [S8] |
| Mots de passe par défaut des passerelles changés | Essentiel | Avis | — |
| Mesures compensatoires pour un protocole qui ne peut être sécurisé (R154) | Renforcé | Recommandation | [S8] |
| Contrôle de cohérence des valeurs dans l'automate (R196) | Renforcé | Recommandation | [S8] |
| Ports de console inutilisés désactivés ou condamnés (R182) | Essentiel | Recommandation | [S8] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**`serie.py`**
```python
# serie.py : un caractère sur le fil, les erreurs de réglage, puis les limites du CRC
def bits(o, parite="N", stop=1):
    d = [o >> i & 1 for i in range(8)]                       # poids faible d'abord
    p = {"N": [], "E": [sum(d) % 2], "O": [1 - sum(d) % 2]}[parite]
    return [0] + d + p + [1] * stop                          # 0 = départ, 1 = arrêt
def crc(t):
    c = 0xFFFF
    for o in t:
        c ^= o
        for _ in range(8): c = c >> 1 ^ 0xA001 if c & 1 else c >> 1
    return c.to_bytes(2, "little")
def relire(fil, pas):                                        # échantillonne au milieu de chaque bit, à la vitesse du récepteur
    d = [fil[min(int((i + 1.5) * pas), len(fil) - 1)] for i in range(8)]
    return sum(b << i for i, b in enumerate(d)), fil[min(int(9.5 * pas), len(fil) - 1)] == 1

print("0x41 en 8N1 :", *bits(0x41)); print("0x41 en 8E1 :", *bits(0x41, "E"))
fil = [b for b in bits(0x41) + [1] * 10 for _ in range(16)]  # 16 échantillons par bit
for v, pas in (("9600, même vitesse", 16), ("9800, écart de 2 %", 15.68), ("19200, deux fois trop vite", 8), ("4800, deux fois trop lent", 32)):
    o, ok = relire(fil, pas); print(f"  récepteur à {v:28} -> 0x{o:02X}", "bit d'arrêt correct" if ok else "ERREUR DE TRAME")
print("Temps d'un caractère 8E1 à 19200 bit/s :", round(11 / 19200 * 1e6), "µs ; silence de 3,5 caractères :", round(3.5 * 11 / 19200 * 1e6), "µs")
def valide(t): return crc(t[:-2]) == t[-2:]
ordre = bytes.fromhex("0106000a0258"); trame = ordre + crc(ordre)
print("Trame d'origine            ", trame.hex(" "), valide(trame))
bruit = bytearray(trame); bruit[4] ^= 0x10
print("Un bit abîmé par le bruit  ", bruit.hex(" "), valide(bytes(bruit)))
faux = bytes.fromhex("0106000a7530"); faux += crc(faux)
print("Valeur changée, CRC refait ", faux.hex(" "), valide(faux))
```

```bash
python3 serie.py
```

Résultat obtenu :
```text
0x41 en 8N1 : 0 1 0 0 0 0 0 1 0 1
0x41 en 8E1 : 0 1 0 0 0 0 0 1 0 0 1
  récepteur à 9600, même vitesse           -> 0x41 bit d'arrêt correct
  récepteur à 9800, écart de 2 %           -> 0x41 bit d'arrêt correct
  récepteur à 19200, deux fois trop vite   -> 0x06 ERREUR DE TRAME
  récepteur à 4800, deux fois trop lent    -> 0xFC bit d'arrêt correct
Temps d'un caractère 8E1 à 19200 bit/s : 573 µs ; silence de 3,5 caractères : 2005 µs
Trame d'origine             01 06 00 0a 02 58 a9 52 True
Un bit abîmé par le bruit   01 06 00 0a 12 58 a9 52 False
Valeur changée, CRC refait  01 06 00 0a 75 30 8f 4c True
```

**Questions**
1. Le récepteur à 4800 bit/s ne signale aucune erreur, mais lit un octet faux. Pourquoi est-ce gênant ?
2. Quel écart de vitesse reste sans effet dans l'exemple ?
3. Que prouve la dernière ligne ?

*Réponses :* 1. Une vitesse fausse ne provoque pas toujours d'erreur : il faut comparer avec une valeur connue. 2. 2 %. 3. Un CRC correct ne prouve pas l'origine de l'ordre.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[Modbus_fonctionnement]]
- [[Modbus_securite]]
- [[PROFIBUS]]
- [[CAN_et_CANopen]]

## Sources
- [S1] *RS-422 and RS-485 Standards Overview and System Configurations (SLLA070D)*, Texas Instruments, version rév. D, 2010-05 — https://www.ti.com/lit/an/slla070d/slla070d.pdf
- [S2] *Interface Circuits for TIA/EIA-232-F (SLLA037A)*, Texas Instruments, version rév. A, 2002-09 — https://www.ti.com/lit/an/slla037a/slla037a.pdf
- [S3] *KeyStone Architecture UART User Guide (SPRUGP1)*, Texas Instruments, version page consultée, 2026-12-26 — https://www.ti.com/lit/ug/sprugp1/sprugp1.pdf
- [S4] *MODBUS over Serial Line Specification and Implementation Guide*, Modbus Organization, version V1.02, 2006-12-20 — https://www.modbus.org/file/secure/modbusoverserial.pdf
- [S5] *Unauthorized Message: Command Message (T1692.001)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T1692/001/
- [S6] *Rogue Master (T0848)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0848/
- [S7] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/T0814/
- [S8] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
