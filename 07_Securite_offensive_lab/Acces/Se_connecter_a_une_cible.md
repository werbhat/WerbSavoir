---
id: SAV-07-008
titre: Se connecter à une cible à distance - SSH, RDP, WinRM, VNC (lab)
domaine: 07_Securite_offensive_lab
sous_domaine: Acces
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-30
sources:
  - titre: "Code pénal, chapitre III - Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée"
    organisme: Légifrance (via Internet Archive)
    version: "en vigueur au 2025-12-08"
    date: 2025-12-08
    url: https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
  - titre: "ssh(1) - OpenSSH remote login client"
    organisme: OpenBSD
    version: "page de manuel consultée"
    date: 2026-12-30
    url: https://man.openbsd.org/ssh
  - titre: "RFC 4252 - The Secure Shell (SSH) Authentication Protocol"
    organisme: IETF
    version: "Standards Track"
    date: 2006-01
    url: https://www.rfc-editor.org/rfc/rfc4252.txt
  - titre: "Use Alternate Authentication Material - Pass the Hash (T1550.002)"
    organisme: MITRE ATT&CK
    version: "Enterprise, consultée le 2026-12-30"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1550/002/
  - titre: "MS-NLMP - NTLM v1 Authentication (NTOWFv1)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-nlmp/464551a8-9fc4-428e-b3d3-bc5bfb2e73a5
  - titre: "Restricted Admin mode for RDP in Windows 8.1 / 2012 R2"
    organisme: Microsoft
    version: "billet archivé, consulté le 2026-12-30"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/archive/blogs/kfalde/restricted-admin-mode-for-rdp-in-windows-8-1-2012-r2
  - titre: "xfreerdp3 - FreeRDP X11 client"
    organisme: Debian (FreeRDP)
    version: "page de manuel consultée"
    date: 2026-12-30
    url: https://manpages.debian.org/testing/freerdp3-x11/xfreerdp3.1.en.html
  - titre: "Installation and Configuration for Windows Remote Management"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-30
    url: https://learn.microsoft.com/en-us/windows/win32/winrm/installation-and-configuration-for-windows-remote-management
  - titre: "evil-winrm - README"
    organisme: Hackplayers
    version: "branche master"
    date: 2026-12-30
    url: https://raw.githubusercontent.com/Hackplayers/evil-winrm/master/README.md
  - titre: "The RFB Protocol"
    organisme: Projet rfbproto
    version: "branche master"
    date: 2026-12-30
    url: https://raw.githubusercontent.com/rfbproto/rfbproto/master/rfbproto.rst
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Se connecter à une cible à distance - SSH, RDP, WinRM, VNC (lab)

## L'essentiel en 3 lignes
- > **Cadre** : ces techniques ne s'emploient qu'en laboratoire isolé, sur des machines qui vous appartiennent ou couvertes par une autorisation écrite (plateforme d'entraînement comme une *box* THM, ou périmètre d'un test autorisé). Se connecter sans droit à un système est puni par le Code pénal [S1]. Aucune adresse ni cible réelle dans cette fiche.
- Se connecter, c'est toujours répondre à **quatre questions** : quel service (port), quel compte, quelle **preuve d'identité** (mot de passe, clé, condensat), et le canal est-il chiffré.
- Le débutant bloque surtout sur la **preuve d'identité** : une clé SSH n'est pas un mot de passe, et un **condensat NTLM** peut remplacer le mot de passe en RDP ou WinRM (*pass-the-hash*), mais jamais en SSH ni en VNC.

## Fonctionnement

### Le schéma commun à tous les accès
Quatre éléments décident si la connexion aboutit. Les retenir évite 90 % des erreurs de débutant.

```mermaid
flowchart LR
  C["Votre machine<br/>(client)"] -->|"1. port TCP"| P["Service<br/>ouvert ?"]
  P -->|"2. identité"| U["Quel compte ?"]
  U -->|"3. preuve"| A["mot de passe<br/>clé / condensat"]
  A -->|"4. canal"| S["Cible<br/>(serveur)"]
```

| Question | SSH | RDP | WinRM | VNC |
|---|---|---|---|---|
| **Port** par défaut | 22 | 3389 | 5985 (HTTP) / 5986 (HTTPS) [S8] | 5900 (+ n° d'écran) |
| **Compte** | utilisateur Unix | compte Windows | compte Windows | aucun compte système |
| **Preuve** | mot de passe **ou** clé | mot de passe **ou** condensat NTLM | mot de passe **ou** condensat NTLM | mot de passe VNC dédié |
| **Canal chiffré ?** | toujours | toujours (TLS) | 5986 oui, 5985 non chiffré au niveau message | **non** par défaut [S10] |
| **Ce qu'on obtient** | terminal | bureau graphique | terminal | bureau graphique |

> **Le condensat NTLM (« le hash »), défini tout de suite.** Windows ne garde pas votre mot de passe en clair, mais son empreinte : le **NT hash** est `MD4` du mot de passe écrit en UTF-16LE [S5]. Comme les protocoles Windows prouvent l'identité **à partir de cette empreinte**, la voler revient à voler le mot de passe : c'est le *pass-the-hash* [S4]. Il n'y a **pas** d'équivalent en SSH (la clé privée est le secret) ni en VNC.

### SSH - mot de passe, puis clé (la *box* d'entraînement)
**Le problème du débutant** : « je tape la commande et ça me demande un mot de passe que je n'ai pas », ou « ça refuse ma clé ».

```mermaid
sequenceDiagram
  participant V as Vous (ssh)
  participant B as Box cible
  V->>B: 1. TCP vers le port 22
  B-->>V: 2. clé d'hôte du serveur
  Note over V: 3. TOFU - on note l'empreinte<br/>dans ~/.ssh/known_hosts
  V->>B: 4. preuve - mot de passe OU signature de la clé privée
  B-->>V: 5. terminal
```

Les étapes, une par une :
1. **Port et compte** : `ssh user@cible` vise le port 22 et le compte `user`. Un autre port se donne avec `-p`. Oublier le compte est l'erreur n° 1 : `ssh cible` tente de se connecter sous **votre** nom local.
2. **Clé d'hôte et TOFU** : à la première connexion, le client affiche l'empreinte de la cible et demande de confirmer. C'est le modèle **TOFU** (*trust on first use*) : on fait confiance à la première rencontre, et l'empreinte est rangée dans `~/.ssh/known_hosts` [S2]. Un avertissement « REMOTE HOST IDENTIFICATION HAS CHANGED » au retour signifie soit que la *box* a été recréée, soit un homme du milieu : on ne répond pas « yes » sans comprendre.
3. **La preuve** : deux voies.
   - **Mot de passe** : fourni par la plateforme d'entraînement.
   - **Clé** : on a créé une paire (`ssh-keygen`), déposé la **publique** sur la cible (`~/.ssh/authorized_keys`), et l'on signe un défi avec la **privée** [S3]. La clé privée **ne part jamais**.
4. **Le piège des droits de la clé** : OpenSSH **refuse** une clé privée lisible par d'autres comptes. Sur une clé récupérée (`id_rsa` d'un CTF), il faut `chmod 600 id_rsa`, puis `ssh -i id_rsa user@cible`. Sinon : « UNPROTECTED PRIVATE KEY FILE ».

> **À retenir** : en SSH, « le hash » ne sert à rien pour se connecter. Ce qui ouvre, c'est le mot de passe **ou** la clé privée.

### RDP - mot de passe, et *pass-the-hash* avec xfreerdp
**Le problème du débutant** : « j'ai récupéré un condensat NTLM, comment je fais un RDP avec, sans le mot de passe ? ».

```mermaid
flowchart LR
  subgraph Classique
    M1["/u:user /p:MotDePasse"] --> R1["NLA / CredSSP<br/>→ bureau"]
  end
  subgraph "Pass-the-hash"
    M2["/u:user /pth:CONDENSAT"] --> RA{"Restricted<br/>Admin activé ?"}
    RA -->|oui| R2["bureau<br/>(sans mot de passe)"]
    RA -->|non| R3["échec"]
  end
```

Les étapes :
1. **Connexion normale** : `xfreerdp3 /v:cible /u:user /p:'MotDePasse'` ouvre le bureau. `/d:domaine` ajoute le domaine ; `/drive` et `/clipboard` partagent un dossier et le presse-papier [S7].
2. **Pass-the-hash** : `xfreerdp3 /v:cible /u:user /pth:CONDENSAT`. La page de manuel est explicite : `/pth` signifie « Pass the hash (restricted admin mode) » [S7].
3. **La condition que tout le monde oublie** : le *pass-the-hash* RDP **n'aboutit que si le mode *Restricted Admin* est activé sur la cible**. Ce mode a été conçu pour que les identifiants de l'administrateur **ne soient pas exposés** à la machine distante [S6] ; son effet de bord est d'accepter une preuve par condensat. Sans lui, `/pth` échoue, et il faut le vrai mot de passe.
4. **Ce que cela apprend côté défense** : un condensat vaut un accès. D'où l'intérêt de limiter les comptes à privilèges, LAPS pour les mots de passe locaux, et Kerberos plutôt que NTLM ([[Comptes_locaux_et_LAPS]], [[Kerberos_et_NTLM]]).

### WinRM - un terminal Windows (evil-winrm)
**Le problème du débutant** : « WinRM, c'est quoi le mot de passe, et pourquoi 5985 et pas 22 ? ».

WinRM est l'implémentation Windows de WS-Management : un **terminal** distant (pas un bureau), sur le port **5985** en clair ou **5986** en TLS [S8]. Le compte doit être administrateur **ou** membre du groupe *Remote Management Users*.

```mermaid
flowchart LR
  E["evil-winrm -i cible -u user"] --> C{"preuve"}
  C -->|"-p MotDePasse"| W["port 5985/5986<br/>→ terminal PowerShell"]
  C -->|"-H CONDENSAT"| W
```

Les étapes :
1. **Par mot de passe** : `evil-winrm -i cible -u user -p 'MotDePasse'`.
2. **Par condensat** : `evil-winrm -i cible -u user -H CONDENSAT`. L'outil annonce le *pass-the-hash* parmi ses fonctions [S9] ; contrairement à RDP, il n'exige **pas** le mode *Restricted Admin*.
3. **Ce que l'on obtient** : une invite PowerShell, pas un bureau. C'est plus léger qu'un RDP et laisse moins de traces graphiques, mais tout passe par des lignes de commande.
4. **Le piège du port** : si 5985/5986 est fermé, WinRM n'est tout simplement pas activé sur la cible ; aucun identifiant n'y changera rien.

### VNC - le bureau, mais un mot de passe à part
**Le problème du débutant** : « mon mot de passe Windows ne marche pas en VNC », et « pourquoi mon mot de passe de 20 caractères est-il refusé après 8 ? ».

VNC (protocole **RFB**) partage l'écran, le clavier et la souris. Il n'utilise **pas** les comptes du système : il a **son propre** mot de passe, réglé sur le serveur VNC.

```mermaid
sequenceDiagram
  participant V as vncviewer
  participant S as Serveur VNC
  V->>S: 1. TCP vers 5900 + n° d'écran
  S-->>V: 2. défi aléatoire de 16 octets
  Note over V: 3. chiffrement DES avec le mot de passe<br/>tronqué à 8 octets
  V->>S: 4. réponse
  S-->>V: 5. bureau (non chiffré par défaut)
```

Points à comprendre [S10] :
1. **Mot de passe dédié, limité à 8 caractères** : l'authentification RFB chiffre un défi avec le mot de passe **comme clé DES**. DES n'utilise que 64 bits, donc **un mot de passe plus long est tronqué à 8 octets**. Taper 20 caractères ne renforce rien au-delà du huitième.
2. **Pas de condensat ici** : la preuve est le mot de passe VNC, pas un NT hash.
3. **Canal en clair** : le protocole de base **ne chiffre pas** le bureau qui transite. On encapsule donc VNC dans un **tunnel SSH** (`ssh -L 5901:localhost:5900 user@cible`), puis l'on pointe le client sur `localhost:5901`.
4. **Écran et port** : l'écran `:1` correspond au port 5901, `:2` à 5902. Viser le mauvais numéro donne « connection refused ».

## Risques et attaques
- **Se tromper de périmètre** : lancer une connexion vers une adresse hors du lab ou hors autorisation est une infraction, même sans dégât (norme) [S1].
- **Répondre « yes » à un changement de clé d'hôte SSH** sans vérifier : accepte un éventuel homme du milieu (avis).
- **Pass-the-hash** : un condensat NTLM volé ouvre RDP (si *Restricted Admin*) ou WinRM sans le mot de passe (technique T1550.002) (norme de référence défensive) [S4].
- **VNC exposé sans tunnel** : bureau et frappe clavier en clair sur le réseau ; mot de passe affaibli par la troncature à 8 octets (recommandation) [S10].
- **WinRM 5985 en clair** : le canal applicatif n'est pas protégé au niveau message ; préférer 5986 (recommandation) [S8].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| N'opérer que sur un périmètre autorisé par écrit | Essentiel | Norme | [S1] |
| Vérifier l'empreinte de clé d'hôte SSH à la première connexion | Essentiel | Recommandation | [S2] |
| Protéger la clé privée SSH (`chmod 600`), ne jamais la transmettre | Essentiel | Recommandation | [S3] |
| Désactiver le mode *Restricted Admin* RDP s'il n'est pas nécessaire | Renforcé | Recommandation | [S6] |
| Préférer WinRM sur 5986 (TLS) à 5985 | Renforcé | Recommandation | [S8] |
| Encapsuler VNC dans un tunnel SSH, mot de passe VNC distinct des comptes | Renforcé | Avis | [S10] |
| Limiter les comptes à privilèges et préférer Kerberos à NTLM | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur).*

## Exercice pratique en lab isolé
> Lab isolé uniquement, **sans cible réelle**. On ne « se connecte » à rien : on reproduit les deux points qui bloquent les débutants — le NT hash (preuve d'identité Windows) et le contrôle des droits d'une clé SSH. La partie 1 tourne **sans réseau** ; la partie 2 ne télécharge que le client SSH, puis travaille en local.

```bash
# 1) Pourquoi « le hash » remplace le mot de passe : NT hash = MD4(UTF-16LE).
#    MD4 absent d'OpenSSL récent : on l'implémente, et on vérifie sur un vecteur connu.
docker run --rm -i --network none python:3-slim python3 - <<'PY'
import struct
def md4(m):
    R=lambda x,n:((x<<n)|(x>>(32-n)))&0xffffffff
    h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476]; ml=len(m); m+=b'\x80'
    while len(m)%64!=56: m+=b'\x00'
    m+=struct.pack('<Q',ml*8)
    for o in range(0,len(m),64):
        X=list(struct.unpack('<16I',m[o:o+64])); a,b,c,d=h
        F=lambda x,y,z:(x&y)|(~x&z); G=lambda x,y,z:(x&y)|(x&z)|(y&z); H=lambda x,y,z:x^y^z
        for k in(0,4,8,12):
            a=R((a+F(b,c,d)+X[k])&0xffffffff,3); d=R((d+F(a,b,c)+X[k+1])&0xffffffff,7)
            c=R((c+F(d,a,b)+X[k+2])&0xffffffff,11); b=R((b+F(c,d,a)+X[k+3])&0xffffffff,19)
        for k in(0,1,2,3):
            a=R((a+G(b,c,d)+X[k]+0x5a827999)&0xffffffff,3); d=R((d+G(a,b,c)+X[k+4]+0x5a827999)&0xffffffff,5)
            c=R((c+G(d,a,b)+X[k+8]+0x5a827999)&0xffffffff,9); b=R((b+G(c,d,a)+X[k+12]+0x5a827999)&0xffffffff,13)
        for k in(0,2,1,3):
            a=R((a+H(b,c,d)+X[k]+0x6ed9eba1)&0xffffffff,3); d=R((d+H(a,b,c)+X[k+8]+0x6ed9eba1)&0xffffffff,9)
            c=R((c+H(d,a,b)+X[k+4]+0x6ed9eba1)&0xffffffff,11); b=R((b+H(c,d,a)+X[k+12]+0x6ed9eba1)&0xffffffff,15)
        h=[(h[i]+v)&0xffffffff for i,v in enumerate((a,b,c,d))]
    return struct.pack('<4I',*h).hex()
assert md4(b'')=='31d6cfe0d16ae931b73c59d7e0c089c0'          # NT hash du mot de passe vide
print('NT(password)     =',md4('password'.encode('utf-16-le')))
print('NT(Password123!) =',md4('Password123!'.encode('utf-16-le')))
PY

# 2) Pourquoi SSH refuse une clé « trop ouverte » : droits de fichier.
#    ssh-keygen -y lit la clé privée hors ligne et applique le même contrôle de droits que ssh.
docker run --rm -i debian:stable-slim sh -c '
apt-get -qq update >/dev/null 2>&1; apt-get -qq install -y openssh-client >/dev/null 2>&1
useradd -m test; su test -c "ssh-keygen -t ed25519 -N \"\" -f /home/test/k >/dev/null"
chmod 644 /home/test/k    # volontairement trop permissif
echo "-- clé en 644 --"; su test -c "ssh-keygen -y -f /home/test/k" 2>&1 | grep -i "UNPROTECTED\|too open\|bad permissions" || echo "(pas de refus)"
chmod 600 /home/test/k
echo "-- clé en 600 --"; su test -c "ssh-keygen -y -f /home/test/k" 2>&1 | grep -iq "ssh-ed25519" && echo "(clé lue : droits acceptés)" || echo "(échec)"
'
```

Vérifié en conteneur jetable le 2026-12-30 : l'assertion `md4(b'')` passe, ce qui confirme l'implémentation ; `NT(password)` vaut `8846f7eaee8fb117ad06bdd830b7586c`, la valeur publique bien connue. En partie 2, la clé en `644` est refusée (« UNPROTECTED PRIVATE KEY FILE... Permissions 0644 ... are too open »), tandis qu'en `600` OpenSSH lit la clé sans se plaindre. Question : pourquoi un condensat NT suffit-il à prouver l'identité en RDP ou WinRM, alors qu'une clé publique SSH, elle, ne prouve rien sans la privée ?

## Fiches liées
- [[Cadre_legal_et_autorisations]]
- [[Monter_un_laboratoire_isole]]
- [[Reconnaissance_et_cartographie]]
- [[SSH_fonctionnement]]
- [[RDP_fonctionnement]]
- [[WinRM]]
- [[Kerberos_et_NTLM]]
- [[Comptes_locaux_et_LAPS]]
- [[Guide_OpenSSH]]

## Sources
- [S1] *Code pénal, chapitre III - Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2025-12-08 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
- [S2] *ssh(1) - OpenSSH remote login client*, OpenBSD, version page de manuel consultée, 2026-12-30 — https://man.openbsd.org/ssh
- [S3] *RFC 4252 - The Secure Shell (SSH) Authentication Protocol*, IETF, version Standards Track, 2006-01 — https://www.rfc-editor.org/rfc/rfc4252.txt
- [S4] *Use Alternate Authentication Material - Pass the Hash (T1550.002)*, MITRE ATT&CK, version Enterprise, consultée le 2026-12-30, 2026-05-12 — https://attack.mitre.org/techniques/T1550/002/
- [S5] *MS-NLMP - NTLM v1 Authentication (NTOWFv1)*, Microsoft, version page consultée, 2026-12-30 — https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-nlmp/464551a8-9fc4-428e-b3d3-bc5bfb2e73a5
- [S6] *Restricted Admin mode for RDP in Windows 8.1 / 2012 R2*, Microsoft, version billet archivé, consulté le 2026-12-30, 2026-12-30 — https://learn.microsoft.com/en-us/archive/blogs/kfalde/restricted-admin-mode-for-rdp-in-windows-8-1-2012-r2
- [S7] *xfreerdp3 - FreeRDP X11 client*, Debian (FreeRDP), version page de manuel consultée, 2026-12-30 — https://manpages.debian.org/testing/freerdp3-x11/xfreerdp3.1.en.html
- [S8] *Installation and Configuration for Windows Remote Management*, Microsoft, version page consultée, 2026-12-30 — https://learn.microsoft.com/en-us/windows/win32/winrm/installation-and-configuration-for-windows-remote-management
- [S9] *evil-winrm - README*, Hackplayers, version branche master, 2026-12-30 — https://raw.githubusercontent.com/Hackplayers/evil-winrm/master/README.md
- [S10] *The RFB Protocol*, Projet rfbproto, version branche master, 2026-12-30 — https://raw.githubusercontent.com/rfbproto/rfbproto/master/rfbproto.rst
