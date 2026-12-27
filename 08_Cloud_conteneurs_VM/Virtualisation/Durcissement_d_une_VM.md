---
id: SAV-08-009
titre: Durcir une machine virtuelle et son hôte
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Virtualisation
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "ReCyF en pratique - Architectures sécurisées"
    organisme: ANSSI
    version: "1.0"
    date: 2026-09
    url: https://messervices.cyber.gouv.fr/documents-guides/Fiche_Architectures-securisees_Protection_VF.pdf
  - titre: "QEMU - Security"
    organisme: Projet QEMU
    version: "page consultée"
    date: 2026-12-26
    url: https://www.qemu.org/docs/master/system/security.html
  - titre: "Plan for Hyper-V security in Windows Server"
    organisme: Microsoft
    version: "page du 01/11/2024"
    date: 2024-11-01
    url: https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/plan/plan-hyper-v-security-in-windows-server
  - titre: "Sécurisation d'une infrastructure VMware (ANSSI-BP-103)"
    organisme: ANSSI
    version: "1.0"
    date: 2024-04-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-fondamentaux-securisation_infrastructure_vmware_v1-0.pdf
  - titre: "Problématiques de sécurité associées à la virtualisation des systèmes d'information (DAT-NT-011)"
    organisme: ANSSI
    version: "1.1"
    date: 2013-09-26
    url: https://messervices.cyber.gouv.fr/documents-guides/NP_Virtualisation_NoteTech_v1-1.pdf
  - titre: "libvirt - Domain XML format"
    organisme: Projet libvirt
    version: "page consultée"
    date: 2026-12-26
    url: https://libvirt.org/formatdomain.html
  - titre: "libvirt - Network Filters"
    organisme: Projet libvirt
    version: "page consultée"
    date: 2026-12-26
    url: https://libvirt.org/formatnwfilter.html
  - titre: "libvirt - QEMU/KVM hypervisor driver"
    organisme: Projet libvirt
    version: "page consultée"
    date: 2026-12-26
    url: https://libvirt.org/drvqemu.html
  - titre: "Generation 2 virtual machine security features"
    organisme: Microsoft
    version: "page du 01/07/2025"
    date: 2025-07-01
    url: https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/learn-more/generation-2-virtual-machine-security-settings-for-hyper-v
  - titre: "QEMU/KVM Virtual Machines"
    organisme: Proxmox
    version: "page consultée"
    date: 2026-12-26
    url: https://pve.proxmox.com/pve-docs/chapter-qm.html
  - titre: "Set-VMFirmware"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmfirmware
  - titre: "Set-VMKeyProtector"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmkeyprotector
  - titre: "Enable-VMTPM"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/hyper-v/enable-vmtpm
  - titre: "Set-VMNetworkAdapter"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmnetworkadapter
  - titre: "Set-VMProcessor"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmprocessor
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcir une machine virtuelle et son hôte

## L'essentiel en 3 lignes
- La VM apporte l'isolation logique la plus robuste [S1], à condition de réduire les **périphériques émulés** et de protéger l'hôte.
- Trois couches à durcir : l'**hyperviseur**, la **définition de la VM** et le **système invité**.
- L'hyperviseur est aussi sensible que la plus sensible de ses VM.

## Fonctionnement
### Où se trouve la surface d'attaque
Depuis la VM, un attaquant ne voit pas les appels système de l'hôte. Il voit du **matériel virtuel** : disque, carte réseau, carte graphique, contrôleur USB. Un défaut dans l'un de ces périphériques émulés peut donner l'exécution de code dans le processus QEMU, donc sur l'hôte [S2]. D'où deux règles :
1. **retirer** tout périphérique inutile ;
2. **confiner** le processus qui porte la VM, pour qu'un échappement ne mène à rien.

### Couche 1 : l'hôte
| Mesure | Pourquoi | Source |
|---|---|---|
| Rien d'autre que la virtualisation sur l'hôte | Chaque logiciel ajouté est une porte vers toutes les VM | [S3] |
| Correctifs de l'hyperviseur, du microprogramme et des pilotes | Les échappements se corrigent là | [S3][S4] |
| Administration sur une carte réseau physique dédiée (R6) | Une VM ne doit jamais joindre l'administration | [S4] |
| Stockage, sauvegarde et migration cloisonnés (R5) | La migration transporte la mémoire des VM | [S4] |
| Hôtes ou grappes dédiés par zone de confiance (R8, R22) | Un échappement reste dans la zone | [S4] |
| Annuaire d'administration indépendant (R21) | La chute de l'annuaire bureautique ne donne pas les hyperviseurs | [S4] |
| Authentification multifacteur (R29) et droits par rôle (R27) | Un compte volé ne suffit pas | [S4] |
| Équipe d'administration de l'hyperviseur distincte de celle des VM (R7) | Séparation des tâches | [S5] |

Les références R5 à R29 visent VMware ; le principe vaut pour Proxmox, Hyper-V ou KVM (avis). Voir aussi [[Securite_des_hyperviseurs]].

### Couche 2 : la définition de la VM (KVM et libvirt)
Modèle minimal, sans écran, son, USB ni ballon mémoire :
```xml
<domain type='kvm'>
  <name>vm-durcie</name>
  <memory unit='MiB'>2048</memory>
  <vcpu>2</vcpu>
  <os firmware='efi'>
    <type arch='x86_64' machine='q35'>hvm</type>
    <firmware>
      <feature enabled='yes' name='secure-boot'/>
      <feature enabled='yes' name='enrolled-keys'/>
    </firmware>
    <boot dev='hd'/>
  </os>
  <features><acpi/><apic/><smm state='on'/></features>
  <cpu mode='host-model'><feature policy='disable' name='vmx'/></cpu>
  <devices>
    <disk type='file' device='disk'>
      <driver name='qemu' type='qcow2'/>
      <source file='/var/lib/libvirt/images/vm-durcie.qcow2'/>
      <target dev='vda' bus='virtio'/>
    </disk>
    <controller type='usb' model='none'/>
    <interface type='network'>
      <source network='zone-lab'/>
      <model type='virtio'/>
      <filterref filter='clean-traffic'/>
      <port isolated='yes'/>
    </interface>
    <console type='pty'/>
    <tpm model='tpm-crb'><backend type='emulator' version='2.0'/></tpm>
    <rng model='virtio'><backend model='random'>/dev/urandom</backend></rng>
    <memballoon model='none'/>
  </devices>
  <seclabel type='dynamic' model='apparmor' relabel='yes'/>
</domain>
```

| Ligne | Effet |
|---|---|
| `type='kvm'` | Indispensable : sans accélérateur matériel, QEMU **n'offre aucune garantie d'isolation** [S2] |
| `machine='q35'` | Type couvert par la politique de sécurité de QEMU [S2] |
| `secure-boot`, `enrolled-keys` | Démarrage limité aux chargeurs signés [S6] |
| `vmx` désactivé | Pas de virtualisation imbriquée. Sur AMD, le nom est `svm` |
| `usb model='none'`, pas de `graphics` ni `sound` | Moins de périphériques émulés |
| `clean-traffic` | Filtre fourni par libvirt contre l'usurpation d'adresses [S7] |
| `port isolated` | Deux VM isolées du même pont ne se parlent pas [S6] |
| `tpm` émulé | Permet le chiffrement du disque lié à la VM ; demande `swtpm` sur l'hôte [S6] |
| `seclabel` | Un profil **par VM** (sVirt) : une VM échappée n'atteint pas le disque des autres [S8]. Sur RHEL et Fedora : `model='selinux'` |

Contrôler avant de créer : `virt-xml-validate vm-durcie.xml domain`, puis `virsh define vm-durcie.xml`.

Sur l'hôte, vérifier le confinement du processus :
```bash
ps -o user,label,cmd -C qemu-system-x86_64 | cut -c1-120   # utilisateur non root et profil AppArmor ou SELinux
P=$(pgrep -f 'guest=vm-durcie' | head -1); grep -E 'Seccomp|CapEff' /proc/$P/status
```
QEMU doit tourner en utilisateur ordinaire, et son option `--sandbox` retire les appels système inutiles [S2].

### Couche 2 bis : Hyper-V
```powershell
# VM de génération 2 : microprogramme UEFI, Secure Boot actif par défaut
Set-VMFirmware -VMName "VM10" -EnableSecureBoot On
# TPM virtuel, pour BitLocker dans l'invité
Set-VMKeyProtector -VMName "VM10" -NewLocalKeyProtector
Enable-VMTPM -VMName "VM10"
# Réseau : pas d'usurpation, pas de faux serveur DHCP ni de faux routeur
Set-VMNetworkAdapter -VMName "VM10" -MacAddressSpoofing Off -DhcpGuard On -RouterGuard On
# Pas de virtualisation imbriquée
Set-VMProcessor -VMName "VM10" -ExposeVirtualizationExtensions $false
```
Syntaxe contrôlée dans la référence Microsoft [S11][S12][S13][S14][S15].
- Pour un invité **Linux**, choisir le modèle Secure Boot « Microsoft UEFI Certificate Authority » [S9].
- **VM blindée** (shielded) : état et migration chiffrés, console et PowerShell Direct coupés [S9]. Utile quand l'administrateur de l'hôte ne doit pas lire la VM.
- Avec un TPM virtuel local, la VM **ne démarre pas** sur un autre hôte sans mise à jour du protecteur de clé [S9]. Le prévoir dans le plan de reprise.
- N'utilisez pas l'attribution directe de périphérique (DDA) sans besoin précis [S3].

### Couche 2 ter : Proxmox et VMware
- **Proxmox** : microprogramme OVMF, TPM virtuel, type de processeur commun à la grappe plutôt que `host` si les VM migrent [S10]. Le pare-feu se règle par carte.
- **VMware** : Secure Boot systématique et modules signés (R35), SSH désactivé et mode verrouillé (R34), étiquette VLAN posée par le commutateur virtuel et **jamais** dans la VM (R38), TLS pour vMotion (R37) [S4].

### Couche 3 : le système invité
Une VM se durcit **comme un serveur physique** : voir [[Durcissement_d_un_serveur_Linux]] et [[Durcissement_d_un_poste_Windows]]. Points propres à la VM :
- outils invités (agent QEMU, VMware Tools, services d'intégration) à jour, et limités aux fonctions utiles ;
- presse-papiers et dossiers partagés coupés sur un serveur ;
- **modèle de VM** sans clés SSH d'hôte, sans identifiant machine, sans compte oublié ;
- synchronisation horaire par **une seule** source, voir [[NTP_synchronisation_horaire]].

### Instantanés, clones et sauvegardes
| Objet | Contient | Précaution |
|---|---|---|
| Instantané avec mémoire | Clés et mots de passe présents en mémoire | Durée courte, accès réservé |
| Disque virtuel | Tout le contenu, lisible hors de la VM | Chiffrement, droits stricts sur le stockage |
| Clone | Mêmes clés et identifiants que l'original | Régénérer clés SSH, identifiant machine, certificats |
| VM éteinte | Un système non corrigé | L'ANSSI demande la mise à niveau quel que soit l'état [S5] |

Un instantané **n'est pas une sauvegarde** : il dépend du même stockage. Voir [[Regle_3_2_1_et_sauvegardes_hors_ligne]].

### Quand l'hôte lui-même n'est pas de confiance
Les processeurs récents chiffrent la mémoire de la VM pour la soustraire à l'hyperviseur : **AMD SEV, SEV-ES et SEV-SNP** ; Intel propose TDX. libvirt sait demander SEV et TDX [S6]. Proxmox qualifie SEV-ES et SEV-SNP de très expérimentaux, sans passage PCI [S10]. À réserver à un besoin établi par l'analyse de risques.

### Liste de contrôle
- [ ] Hôte dédié, à jour, administré sur un réseau séparé
- [ ] VM de sensibilité homogène par hôte ou grappe
- [ ] KVM actif (jamais d'émulation pure pour isoler)
- [ ] UEFI et Secure Boot, TPM virtuel si chiffrement
- [ ] Périphériques inutiles retirés, imbrication coupée
- [ ] Filtrage anti-usurpation sur la carte virtuelle
- [ ] Profil AppArmor ou SELinux par VM vérifié
- [ ] Instantanés datés et supprimés, disques chiffrés, restauration testée

## Risques et attaques
| Risque | Exemple | Parade |
|---|---|---|
| Échappement par un périphérique émulé | Contrôleur ou carte graphique 3D | Moins de périphériques, confinement, correctifs |
| Prise de l'administration | Interface joignable depuis une VM | Réseau dédié, authentification multifacteur |
| Vol de disque virtuel | Copie d'un fichier `.qcow2`, `.vhdx` ou `.vmdk` d'un contrôleur de domaine | Droits, chiffrement, supervision des copies |
| VM oubliée | Machine éteinte depuis un an puis rallumée | Inventaire, mise à jour avant reconnexion |
| Chiffrement massif | Un rançongiciel frappe l'hôte et toutes ses VM | Annuaire séparé, sauvegardes hors ligne |
| Accélération 3D partagée | Grande surface d'attaque : QEMU la réserve aux invités de confiance [S2] | La désactiver |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mettre à jour au plus vite le socle de virtualisation (R1) | Essentiel | Recommandation | [S4] |
| Cloisonner l'administration de l'hyperviseur des VM (R4, R6) | Essentiel | Recommandation | [S4] |
| Dédier grappes et stockage par niveau de sensibilité (R22) | Renforcé | Recommandation | [S4] |
| Exécuter QEMU sans root et confiné (AppArmor ou SELinux, seccomp) | Essentiel | Recommandation | [S2] |
| Activer Secure Boot, n'attribuer que les périphériques nécessaires | Renforcé | Recommandation | [S3] |
| Sauvegarder l'infrastructure de virtualisation et les VM (R49, R50) | Essentiel | Recommandation | [S4] |
| VM blindées ou mémoire chiffrée | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `libvirt-clients`, `libvirt-daemon`, `qemu-system-x86`. Aucune VM n'est démarrée.

```bash
# 1. Valider la définition durcie de la fiche contre le schéma officiel
virt-xml-validate vm-durcie.xml domain            # attendu : vm-durcie.xml validates

# 2. Mesurer la surface : combien de périphériques QEMU sait-il émuler ?
qemu-system-x86_64 -device help | grep -c name

# 3. Observer le bac à sable seccomp de QEMU
qemu-system-x86_64 -sandbox on,obsolete=deny,elevateprivileges=deny,spawn=deny,resourcecontrol=deny \
  -machine none -display none -S & sleep 2
grep -E "Seccomp" /proc/$!/status; kill $!
```

Résultats obtenus le 2026-12-26 (QEMU 10.0.13) : définition valide, **431** périphériques connus, filtre seccomp actif (`Seccomp: 2`).

1. Comparez ces 431 périphériques à la poignée du modèle : que gagne-t-on à partir d'une définition minimale ?
2. Exportez une de vos VM (`virsh dumpxml nom`) et listez ce qui pourrait disparaître.

*Non exécuté : démarrage réel de la VM, commandes Hyper-V, Proxmox et VMware ; elles viennent des documentations citées.*

## Fiches liées
- [[Panorama_conteneurs_et_VM]]
- [[Niveaux_d_isolation]]
- [[Securite_des_hyperviseurs]]
- [[LXC_LXD_Incus]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Durcissement_d_un_serveur_Linux]]
- [[LUKS_chiffrement_de_disque]]

## Sources
- [S1] *ReCyF en pratique - Architectures sécurisées*, ANSSI, version 1.0, 2026-09 — https://messervices.cyber.gouv.fr/documents-guides/Fiche_Architectures-securisees_Protection_VF.pdf
- [S2] *QEMU - Security*, Projet QEMU, version page consultée, 2026-12-26 — https://www.qemu.org/docs/master/system/security.html
- [S3] *Plan for Hyper-V security in Windows Server*, Microsoft, version page du 01/11/2024, 2024-11-01 — https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/plan/plan-hyper-v-security-in-windows-server
- [S4] *Sécurisation d'une infrastructure VMware (ANSSI-BP-103)*, ANSSI, version 1.0, 2024-04-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-fondamentaux-securisation_infrastructure_vmware_v1-0.pdf
- [S5] *Problématiques de sécurité associées à la virtualisation des systèmes d'information (DAT-NT-011)*, ANSSI, version 1.1, 2013-09-26 — https://messervices.cyber.gouv.fr/documents-guides/NP_Virtualisation_NoteTech_v1-1.pdf
- [S6] *libvirt - Domain XML format*, Projet libvirt, version page consultée, 2026-12-26 — https://libvirt.org/formatdomain.html
- [S7] *libvirt - Network Filters*, Projet libvirt, version page consultée, 2026-12-26 — https://libvirt.org/formatnwfilter.html
- [S8] *libvirt - QEMU/KVM hypervisor driver*, Projet libvirt, version page consultée, 2026-12-26 — https://libvirt.org/drvqemu.html
- [S9] *Generation 2 virtual machine security features*, Microsoft, version page du 01/07/2025, 2025-07-01 — https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/learn-more/generation-2-virtual-machine-security-settings-for-hyper-v
- [S10] *QEMU/KVM Virtual Machines*, Proxmox, version page consultée, 2026-12-26 — https://pve.proxmox.com/pve-docs/chapter-qm.html
- [S11] *Set-VMFirmware*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmfirmware
- [S12] *Set-VMKeyProtector*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmkeyprotector
- [S13] *Enable-VMTPM*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/hyper-v/enable-vmtpm
- [S14] *Set-VMNetworkAdapter*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmnetworkadapter
- [S15] *Set-VMProcessor*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/hyper-v/set-vmprocessor
