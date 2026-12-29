---
id: SAV-13-035
titre: "Fail2ban - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Detection_IDS_IPS
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "fail2ban-client(1)"
    organisme: Debian
    version: "Debian 13 (1.1.0)"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/fail2ban/fail2ban-client.1.en.html
  - titre: "jail.conf(5)"
    organisme: Debian
    version: "Debian 13 (1.1.0)"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/fail2ban/jail.conf.5.en.html
  - titre: "fail2ban-regex(1)"
    organisme: Debian
    version: "Debian 13 (1.1.0)"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/fail2ban/fail2ban-regex.1.en.html
  - titre: "Fail2Ban - README"
    organisme: Projet Fail2Ban
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/fail2ban/fail2ban/master/README.md
  - titre: "Fail2Ban - config/jail.conf"
    organisme: Projet Fail2Ban
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/fail2ban/fail2ban/master/config/jail.conf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Fail2ban : guide et aide-mémoire

## L'essentiel en 3 lignes
- Fail2ban lit les journaux, compte les échecs par adresse, et **bloque au pare-feu** celles qui en font trop, pour un temps.
- Commandes à connaître : `fail2ban-client status sshd` et `fail2ban-client set sshd unbanip <adresse>`.
- Il réduit le bruit et les essais simples ; il **ne remplace pas** une authentification solide [S4] : clés SSH, second facteur.

## Fonctionnement
### Le trajet
```text
service ──écrit──> journal ──lu par──> Fail2ban ──(filtre : est-ce un échec ? de qui ?)
                                          │  3 échecs en 10 min
                                          ▼
                                       pare-feu : adresse refusée pendant 10 min
```

| Mot | Sens |
|---|---|
| **Filtre** (`filter.d/`) | L'expression qui reconnaît un échec et en tire l'adresse |
| **Action** (`action.d/`) | Ce que l'on fait : nftables, iptables, courriel… |
| **Prison** (*jail*) | Un filtre + une action + un journal + des seuils |

### Installer et choisir où écrire
```bash
apt-get install -y fail2ban
systemctl enable --now fail2ban
fail2ban-client ping          # réponse attendue : pong
```
La dernière version relevée est la **1.1.1** (15/08/2026) ; Debian 13 fournit la **1.1.0**, celle des essais.

**Ne jamais modifier les fichiers `.conf`** : une mise à jour les remplace. On écrit dans des fichiers `.local`, lus après. Ordre de lecture [S2] :
```text
jail.conf  →  jail.d/*.conf  →  jail.local  →  jail.d/*.local      (le dernier lu gagne)
```

### Les réglages d'une prison
| Réglage | Rôle | Valeur d'origine [S5] |
|---|---|---|
| `enabled` | Active la prison | `false` |
| `maxretry` | Échecs tolérés | 5 |
| `findtime` | Période de comptage | 10 min |
| `bantime` | Durée du blocage ; `-1` = définitif | 10 min |
| `ignoreip` | Adresses jamais bloquées | — |
| `ignoreself` | Ses propres adresses épargnées | `true` |
| `usedns` | Que faire d'un nom de machine dans le journal | `warn` |
| `backend` | Façon de lire : `systemd`, `pyinotify`, `polling`, `auto` | `auto` |
| `banaction` | Action du pare-feu | iptables ; **nftables** chez Debian |
| `bantime.increment` | Durée qui augmente à chaque récidive | désactivé |

Durées : `30s`, `10m`, `2h`, `1d`, `1w`.

**Chez Debian**, seule la prison `sshd` est active après l'installation, avec le journal de systemd. Ailleurs, vérifier : une prison lue nulle part ne protège rien.

### L'allongement automatique
`bantime.increment = true` multiplie la durée par 1, 2, 4, 8… à chaque récidive. L'historique est gardé dans une base ; il est nettoyé après `dbpurgeage`, un jour d'origine. Pour des blocages d'une semaine, augmenter cette valeur dans `fail2ban.local`, sinon la récidive est oubliée.

## Aide-mémoire
### Commandes [S1]
| Commande | Effet |
|---|---|
| `fail2ban-client status` | Liste des prisons actives |
| `fail2ban-client status sshd` | Échecs, adresses bloquées |
| `fail2ban-client banned` | Toutes les adresses bloquées |
| `fail2ban-client set sshd unbanip 192.0.2.7` | Débloquer dans une prison |
| `fail2ban-client unban 192.0.2.7` | Débloquer partout |
| `fail2ban-client unban --all` | Tout débloquer |
| `fail2ban-client set sshd banip 192.0.2.7` | Bloquer à la main |
| `fail2ban-client set sshd addignoreip 192.0.2.10` | Épargner jusqu'au redémarrage |
| `fail2ban-client get sshd bantime` | Lire un réglage |
| `fail2ban-client -t` | **Vérifier la configuration** |
| `fail2ban-client reload` | Relire sans perdre les blocages |
| `fail2ban-client -d` | Afficher la configuration réellement chargée |
| `tail -f /var/log/fail2ban.log` | `Found`, `Ban`, `Unban`, `Ignore` |

### Essayer un filtre [S3]
| Commande | Effet |
|---|---|
| `fail2ban-regex /var/log/auth.log sshd` | Un journal et un filtre livré |
| `fail2ban-regex systemd-journal sshd` | Le journal de systemd |
| `fail2ban-regex 'ligne' 'expression'` | Une ligne et une expression |
| `--print-all-missed` | Lignes **non** reconnues |
| `--print-all-matched` | Lignes reconnues |
| `-o ip` | Seulement les adresses qui seraient bloquées |

### Écrire un filtre
```ini
# /etc/fail2ban/filter.d/appli.conf
[Definition]
failregex = ^\s*connexion refusee compte=.* ip=<ADDR>$
ignoreregex =
```
| Balise | Reconnaît |
|---|---|
| `<ADDR>` | Une adresse IPv4 ou IPv6 |
| `<HOST>` | Une adresse **ou un nom** |
| `<SUBNET>` | Un réseau |
| `<F-USER>…</F-USER>` | Le nom du compte, réutilisable |

La **date est retirée** de la ligne avant la comparaison : l'expression commence donc après elle.

### Configuration de départ
```ini
# /etc/fail2ban/jail.local
[DEFAULT]
ignoreip = 127.0.0.1/8 ::1 192.0.2.10
bantime  = 1h
findtime = 10m
maxretry = 5
bantime.increment = true
bantime.maxtime   = 1w

[sshd]
enabled = true
backend = systemd
mode    = aggressive

[nginx-http-auth]
enabled = true
```
Puis `fail2ban-client -t && fail2ban-client reload`.

## Cas d'usage commentés
### Prisons utiles
| Service | Prison livrée | Remarque |
|---|---|---|
| SSH | `sshd` | `mode = aggressive` : inclut les connexions coupées avant authentification |
| Nginx, Apache avec mot de passe | `nginx-http-auth`, `apache-auth` | Ne voit pas le formulaire d'une application |
| Messagerie | `postfix`, `dovecot` | Très utile sur un serveur exposé |
| Récidivistes | `recidive` | Lit `fail2ban.log` et bloque longtemps, sur tous les ports |
| Application maison | À écrire | Voir l'exercice |

### Derrière un répartiteur ou un proxy
Le service voit alors l'adresse **du proxy** : Fail2ban le bloquerait, et avec lui tous les utilisateurs.
1. Faire écrire la vraie adresse dans le journal (module `realip` de Nginx, avec la seule adresse du proxy autorisée).
2. Bloquer **sur le proxy** : au pare-feu du serveur, l'adresse du client n'apparaît jamais.
3. Mettre l'adresse du proxy dans `ignoreip`.

### « Je suis bloqué »
```bash
fail2ban-client banned                       # quelle prison ?
fail2ban-client unban 192.0.2.7
grep 192.0.2.7 /var/log/fail2ban.log | tail  # pourquoi ?
```
Prévoir une autre entrée : console de l'hyperviseur, réseau d'administration.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `Have not found any log file for sshd jail` | Pas de `/var/log/auth.log` : tout est dans systemd | `backend = systemd` |
| Prison active, `Total failed: 0` | Filtre qui ne reconnaît rien | `fail2ban-regex … --print-all-missed` |
| Adresse « bloquée » mais qui passe encore | Mauvais port, mauvaise action, ou connexion déjà ouverte | `nft list ruleset`, réglage `port` |
| Tout le monde est bloqué | Adresse du proxy | Voir plus haut |
| Règles perdues après rechargement du pare-feu | Le script du pare-feu a tout effacé | Relancer Fail2ban ensuite |
| Heures décalées, blocages absents | Fuseau du journal différent du système | Aligner les horloges et le fuseau |
| Modifications perdues | Écrites dans `jail.conf` | `jail.local` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Injection dans le journal** | L'attaquant écrit l'adresse d'un autre dans un champ libre (nom de compte) et le fait bloquer | Expression ancrée au début **et** à la fin ; adresse écrite par le service, en dernier |
| Attaque répartie | Mille adresses, un essai chacune : aucun seuil atteint | Clés SSH, second facteur ; [[Guide_CrowdSec]] partage les adresses |
| Essais lents | Moins de `maxretry` par période | `findtime` plus long, prison `recidive` |
| Nom de machine dans le journal | Résolution contrôlée par l'attaquant | `<ADDR>`, `usedns = no` |
| Blocage d'une adresse partagée | Toute une école ou un opérateur mobile privés d'accès | Durée courte, `ignoreip` |
| Blocage de soi-même | Plus d'accès d'administration | `ignoreip`, seconde entrée |
| Faux sentiment de sécurité | Mots de passe laissés actifs | Fail2ban vient **en plus** |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentification solide d'abord : clés ou second facteur | Essentiel | Recommandation | [S4] |
| Réglages dans des fichiers `.local`, jamais dans les `.conf` | Essentiel | Recommandation | [S2] |
| Adresses d'administration dans `ignoreip` | Essentiel | Avis | [S2] |
| Filtre essayé avec `fail2ban-regex`, y compris contre l'injection | Essentiel | Avis | [S3] |
| Durée croissante pour les récidivistes | Renforcé | Avis | [S2] |
| Blocages envoyés au SIEM | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans réseau. Les clients sont des espaces réseau de la même machine.

```bash
apt-get install -y fail2ban nftables iproute2 python3 curl
```
**`f2b.sh`** : une petite application qui écrit ses refus, deux filtres (un bon, un naïf), une prison à seuils courts.
```bash
# serveur : cette machine (10.9.0.1) ; clients a (10.9.0.2), b (10.9.0.3), admin (10.9.0.9)
ip link add br9 type bridge; ip addr add 10.9.0.1/24 dev br9; ip link set br9 up
for c in a:2 b:3 admin:9; do n=${c%:*}; ip netns add $n; ip link add v$n type veth peer name e0 netns $n; ip link set v$n master br9 up
  ip -n $n addr add 10.9.0.${c#*:}/24 dev e0; ip -n $n link set e0 up; done
cat > /srv/appli.py <<'P'
import http.server, urllib.parse, time
class A(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query); c = q.get("compte", [""])[0]; ok = q.get("mdp") == ["bon"]
        open("/var/log/appli.log", "a").write(f"{time.strftime('%Y-%m-%d %H:%M:%S')} connexion {'acceptee' if ok else 'refusee'} compte={c} ip={self.client_address[0]}\n")
        self.send_response(200 if ok else 401); self.end_headers()
http.server.ThreadingHTTPServer(("10.9.0.1", 8080), A).serve_forever()
P
touch /var/log/appli.log; python3 /srv/appli.py & 
rm -f /etc/fail2ban/jail.d/*
cat > /etc/fail2ban/filter.d/appli.conf <<'F'
[Definition]
# ancrée au début ET à la fin : l'adresse est toujours le dernier champ, écrit par l'application
failregex = ^\s*connexion refusee compte=.* ip=<ADDR>$
F
cat > /etc/fail2ban/filter.d/appli-naif.conf <<'F'
[Definition]
# prend la PREMIÈRE adresse rencontrée : à ne pas faire
failregex = refusee.*?ip=<ADDR>
F
cat > /etc/fail2ban/jail.local <<'F'
[DEFAULT]
ignoreip = 127.0.0.1/8 ::1 10.9.0.9
banaction = nftables
bantime = 10s
bantime.increment = true
findtime = 1m
maxretry = 3
[appli]
enabled = true
backend = polling
logpath = /var/log/appli.log
port = 8080
F
W="curl -s -o /dev/null -m 2 -w %{http_code}"; U=http://10.9.0.1:8080/
sleep 1; mkdir -p /run/fail2ban
echo "== 1. filtre essayé avant usage"
for x in alice bob carole; do ip netns exec a $W "$U?compte=$x"; echo; done >/dev/null; $W "$U?compte=alice&mdp=bon" >/dev/null
fail2ban-regex /var/log/appli.log appli | grep -E '^Lines|Failregex:'
fail2ban-client -t; fail2ban-client start >/dev/null; sleep 2
echo "== 2. a a déjà échoué trois fois"; fail2ban-client status appli
echo "a : $(ip netns exec a $W $U)   b : $(ip netns exec b $W $U?mdp=bon)"
echo "== 3. la règle posée"; nft list ruleset | grep -vE '^$'
sleep 11; echo "== 4. après 10 s : $(ip netns exec a $W "$U?mdp=bon")"
for i in 1 2 3; do ip netns exec a $W "$U?compte=x$i" >/dev/null; done; sleep 2
echo "== 5. deuxième bannissement, plus long"; grep -oE '(Ban|Unban|Increase Ban) .*' /var/log/fail2ban.log
echo "== 6. adresse d'administration épargnée"; for i in 1 2 3 4 5; do ip netns exec admin $W "$U?compte=y$i" >/dev/null; done; sleep 2; echo "admin : $(ip netns exec admin $W "$U?mdp=bon")"; grep -o 'Ignore 10.9.0.9.*' /var/log/fail2ban.log | head -1
echo "== 7. b écrit l'adresse d'un autre dans le nom du compte"
: > essai.log; ip netns exec b $W "$U?compte=z%20ip=203.0.113.50%20" >/dev/null; tail -1 /var/log/appli.log | tee essai.log
for f in appli-naif appli; do echo -n "$f : "; fail2ban-regex -o ip essai.log $f; done
echo "== 8. débannir"; fail2ban-client set appli unbanip 10.9.0.2; echo "a : $(ip netns exec a $W "$U?mdp=bon")"
```
```bash
bash f2b.sh
```
**Résultat obtenu lors de l'essai** (Fail2ban 1.1.0 ; `000` = connexion refusée par le pare-feu)
```text
== 1. filtre essayé avant usage
Failregex: 3 total
Lines: 4 lines, 0 ignored, 3 matched, 1 missed
OK: configuration test is successful
== 2. a a déjà échoué trois fois
Status for the jail: appli
|- Filter
|  |- Currently failed:	0
|  |- Total failed:	3
|  `- File list:	/var/log/appli.log
`- Actions
   |- Currently banned:	1
   |- Total banned:	1
   `- Banned IP list:	10.9.0.2
a : 000   b : 200
== 3. la règle posée
table inet f2b-table {
	set addr-set-appli {
		type ipv4_addr
		elements = { 10.9.0.2 }
	}
	chain f2b-chain {
		type filter hook input priority filter - 1; policy accept;
		tcp dport 8080 ip saddr @addr-set-appli reject with icmp port-unreachable
	}
}
== 4. après 10 s : 200
== 5. deuxième bannissement, plus long
Ban 10.9.0.2
Unban 10.9.0.2
Ban 10.9.0.2
Increase Ban 10.9.0.2 (2 # 20s -> 2026-12-27 15:40:19)
== 6. adresse d'administration épargnée
admin : 200
Ignore 10.9.0.9 by ip
== 7. b écrit l'adresse d'un autre dans le nom du compte
2026-12-27 15:40:03 connexion refusee compte=z ip=203.0.113.50  ip=10.9.0.3
appli-naif : 203.0.113.50
appli : 10.9.0.3
== 8. débannir
1
a : 200
```
**Questions**
1. Pourquoi l'application répond-elle `000` à `a` et `200` à `b` ?
2. Combien de temps dure le deuxième blocage, et pourquoi ?
3. À l'étape 7, qui a fait l'échec ? Qui serait bloqué par le filtre naïf ?
4. Quelles deux précautions rendent le filtre `appli` sûr ?
5. `a` change d'adresse à chaque essai. Que fait Fail2ban ?

*Réponses :* 1. L'adresse de `a` est dans l'ensemble `addr-set-appli`, refusé par le pare-feu ; les autres clients ne sont pas touchés. 2. 20 secondes au lieu de 10 : `bantime.increment` double la durée. 3. C'est `b` (10.9.0.3) ; le filtre naïf bloquerait 203.0.113.50, une adresse **qui n'a rien fait**, choisie par `b`. 4. L'expression va jusqu'à la fin de la ligne (`$`), et l'adresse y est écrite en dernier par l'application, après tout champ libre. 5. Rien : chaque adresse reste sous le seuil. Seule une authentification solide protège.

## Fiches liées
- [[Guide_CrowdSec]]
- [[Guide_OpenSSH]]
- [[Guide_nftables_et_iptables]]
- [[Journalisation_et_centralisation]]
- [[Guide_Wazuh]]
- [[Guide_UFW]]

## Sources
- [S1] *fail2ban-client(1)*, Debian, version Debian 13 (1.1.0), 2026-12-27 — https://manpages.debian.org/trixie/fail2ban/fail2ban-client.1.en.html
- [S2] *jail.conf(5)*, Debian, version Debian 13 (1.1.0), 2026-12-27 — https://manpages.debian.org/trixie/fail2ban/jail.conf.5.en.html
- [S3] *fail2ban-regex(1)*, Debian, version Debian 13 (1.1.0), 2026-12-27 — https://manpages.debian.org/trixie/fail2ban/fail2ban-regex.1.en.html
- [S4] *Fail2Ban - README*, Projet Fail2Ban, version branche master, 2026-12-27 — https://raw.githubusercontent.com/fail2ban/fail2ban/master/README.md
- [S5] *Fail2Ban - config/jail.conf*, Projet Fail2Ban, version branche master, 2026-12-27 — https://raw.githubusercontent.com/fail2ban/fail2ban/master/config/jail.conf
