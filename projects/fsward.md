---
name: fsward
description: "Met en pause un processus qui supprime trop de fichiers d'un coup, quel que soit l'outil qui l'a lancé."
longDescription: "Démon Linux écrit en Rust avec aya : un petit programme eBPF dans le noyau compte les suppressions de fichiers par utilisateur et, au seuil (1000 en une seconde par défaut), arrête le processus fautif (SIGSTOP). Une notification de bureau montre le dernier fichier supprimé et propose de reprendre ou de tuer, ce qui limite les dégâts d'un agent de code qui s'emballe, d'un script ou d'un rm -rf mal tapé, sans les annuler. Il tourne en service systemd sans root, s'installe par un paquet Debian et sait ignorer des dossiers comme node_modules."
tags: ["Rust", "eBPF", "Linux", "Démon"]
github: "https://github.com/20syldev/fsward"
crates: "https://crates.io/crates/fsward"
---

## À propos {#about}

fsward met en pause un processus à vous qui supprime beaucoup de fichiers d'un coup, quoi qu'il l'ait lancé : un agent de code, un script ou un `rm -rf` mal tapé.
Il ne lit ni les commandes ni l'outil qui les exécute. Il regarde seulement ce qui se passe dans le noyau : un petit programme eBPF compte les suppressions par utilisateur, et quand le compte atteint le seuil en une seconde, il envoie `SIGSTOP` au processus qui supprime, depuis le noyau et sans attendre le démon.
Un démon arrête ensuite le reste de la chaîne, affiche une notification avec le **dernier fichier supprimé** et un bouton **Reprendre** et un bouton **Tuer**, puis applique la réponse.

La **version 0.0.1**, la première, est sortie début décembre 2026, et la **0.4.0** est la dernière. Entre les deux sont venus le service sans root, le paquet Debian, le dernier fichier supprimé dans la notification, la commande `allow` et l'option `--ignore-dir`. Le code est sur [github.com/20syldev/fsward](https://github.com/20syldev/fsward) et le paquet sur [crates.io](https://crates.io/crates/fsward).

## Pourquoi ce projet ? {#why}

Un agent de code qui lance une suppression récursive au mauvais endroit peut perdre des milliers de fichiers en quelques secondes. Surveiller les commandes ne suffit pas : il y en a beaucoup de formes (`rm`, `find -delete`, `xargs rm`, un script, un outil de build).
fsward prend le problème par l'autre bout : peu importe la commande, ce qui compte est le **nombre de fichiers qui disparaissent par seconde**. Un `rm -rf` fou en supprime des milliers, l'activité normale en supprime peu.

Il limite les dégâts, il ne les annule pas : les fichiers supprimés avant la pause sont perdus. Avec le prototype `bpftrace` jetable qui a servi aux premières mesures, un `rm -rf` de 3000 fichiers avec un seuil à 500 s'est arrêté aussitôt, avec 2500 fichiers encore là (voir plus bas).

## Comment ça marche {#how}

- **Le noyau compte** — le programme eBPF est accroché aux appels système `unlinkat`, `unlink` et `rmdir`. Il tient un compteur par utilisateur et par fenêtre (par défaut 1000 suppressions en 1000 ms, pour les utilisateurs d'identifiant 1000 ou plus)
- **Il arrête sur le coup** — au seuil, il envoie `SIGSTOP` au processus qui fait cette suppression et dépose un événement, avec le chemin supprimé, dans un tampon circulaire. Rien n'attend un programme en espace utilisateur, donc le processus est arrêté au seuil, à quelques suppressions près (le compteur n'est pas atomique entre processeurs)
- **Le démon prend la suite** — il arrête un instant plus tard les autres processus du même groupe et du même utilisateur (de quoi est fait `find | xargs rm`), sauf le chef de session, comme un shell ou un terminal, affiche la notification et attend une réponse. Un processus du premier groupe de sa session, qui sur un bureau est la session entière, est arrêté seul
- **La dernière suppression** — la notification, le journal et `fsward status` montrent le fichier dont la suppression a atteint le seuil, de quoi distinguer un dossier de build de ses documents. C'est un fichier du lot, pas la liste de ce qui a été supprimé
- **Reprendre**, sur la notification, continue tous les processus arrêtés et laisse une période de grâce (30 s par défaut) pendant laquelle les suppressions de l'utilisateur ne sont pas comptées, pour qu'un `rm -rf node_modules` voulu passe
- **Tuer** les tue

Taper `fsward resume` dans un terminal continue aussi les processus, mais sans période de grâce : n'importe quel programme peut le lancer, ils sont donc arrêtés de nouveau après autant de suppressions. `sudo fsward resume` la donne, ce qui sert sur une machine sans notifications.
Une pause se termine aussi quand son délai est écoulé ou quand tous ses processus ont disparu : un outil qui lance des commandes peut en détruire une dès que son appel rend la main, et le démon s'en aperçoit en moins de 2 s. La notification se ferme avec la pause, quel que soit celui qui a répondu.
Quand le démon s'arrête, il continue tout ce qu'il avait mis en pause, et s'il meurt sans le faire, `fsward release` continue ce qu'il a laissé.

## Les seuils {#defaults}

Le seuil par défaut vient de mesures sur une seule machine (Linux Mint, noyau 6.8), avec un prototype `bpftrace` jetable :

| Mesure                                                   | Résultat                               |
| -------------------------------------------------------- | -------------------------------------- |
| `rm -rf` de 3000 fichiers avec une pause à 500           | arrêté aussitôt, 2500 fichiers restent |
| Coût du comptage sur 100000 suppressions (un essai)      | 5,10 s sans, 5,52 s avec (+8 %)        |
| Suppressions en arrière-plan hors des builds             | environ 200 par seconde au plus        |
| Un build Next.js                                         | 522 par seconde, une fois              |
| `xargs -n 50 rm`, compté par processus / par utilisateur | non attrapé / attrapé                  |

Le compte est **par utilisateur** et non par processus, parce que `xargs -n 50 rm` lance un nouveau `rm` tous les 50 fichiers et n'atteindrait jamais le seuil autrement.
Certains outils dépassent quand même 1000 par seconde : une suite de tests qui supprime ses 10000 fichiers temporaires d'un coup l'a fait en environ 1,5 s, et cela ressemble exactement à un `rm` emballé. Aucun seuil ne les sépare, d'où `--dry-run`, qui montre ce qui serait mis en pause sur sa propre machine avant de se fier au défaut, et `--ignore-dir` pour les dossiers qu'on supprime sans y penser.

## Utilisation {#usage}

Le démon charge le programme noyau et se lance en service (voir plus bas), ou à la main :

```bash
sudo fsward run --object /usr/local/lib/fsward/fsward-ebpf
```

- **`--threshold`, `--window-ms`, `--min-uid`** — le seuil (1000), la fenêtre (1000 ms) et le plus petit utilisateur surveillé (1000)
- **`--grace-s`** — la période de grâce après le bouton Reprendre (30 s)
- **`--timeout-s` et `--on-timeout`** — le délai d'une pause sans réponse (0, jamais) et ce qui se passe ensuite, `resume` ou `kill`
- **`--no-group`** — ne met en pause que le processus qui a franchi le seuil
- **`--dry-run`** — n'arrête rien et écrit dans le journal ce qui aurait été mis en pause, avec la part des suppressions faites par le processus lui-même et le fichier qu'il supprimait
- **`--ignore-dir`** — les noms de dossiers dont le contenu n'est pas compté
- **`--no-notify` et `--tty`** — sans notification, ou avec un message écrit aussi sur le terminal des processus arrêtés

Depuis n'importe quel terminal du même utilisateur, quand quelque chose est en pause :

```bash
fsward status          # ce qui est en pause
fsward resume 12345    # le laisser continuer, jusqu'au prochain seuil
fsward kill 12345      # le tuer, avec les processus mis en pause avec lui
```

Avant un grand ménage que l'on connaît, on l'autorise au lieu de se faire arrêter au milieu :

```bash
fsward allow 2m && rm -rf node_modules   # 90s, 5m... 15m au plus
fsward allow off                         # protégé de nouveau, sans attendre
```

`allow` ne fait rien tout seul : une notification demande de confirmer et dit quels programmes l'ont demandé, si bien que lancer la commande ne suffit pas à un agent de code. Sans clic sur Autoriser en 60 s, la commande échoue, ce qui rend le `&&` sûr. Tant que l'autorisation dure, **rien** de ce que l'utilisateur supprime n'est compté, dans aucun programme, et `fsward status` donne le temps restant.

La socket de contrôle est ouverte à tous, mais le démon demande au noyau qui appelle et ne laisse répondre que le propriétaire des processus arrêtés (ou root). Sans démon, `resume` et `kill` envoient simplement le signal.
La langue de la notification et des réponses des commandes, erreurs comprises, suit la locale (français ou anglais) ou `FSWARD_LANG`. Le journal reste en anglais, et ce qu'une commande écrit hors d'un terminal aussi, comme `fsward release` lancé par le service.

## Les dossiers ignorés {#ignored}

Certains dossiers sont supprimés tout le temps et ne coûtent rien à refaire. `--ignore-dir` prend leurs noms, séparés par des virgules : ce qui est dans un dossier de ce nom exact, à n'importe quelle profondeur, n'est pas compté, mais le dossier lui-même l'est. Le démon n'ignore rien tant qu'on ne le demande pas, mais le paquet Debian le demande pour vous : un navigateur vide son cache d'un coup, et un outil qui met le navigateur en pause à son premier nettoyage ne reste pas installé. Sa liste est `node_modules`, `.next`, `Code Cache`, `GPUCache`, `Cache` et `cache2`, et se change dans `/etc/default/fsward`.

Ce n'est pas gratuit, et les limites sont écrites :

- **Plus rien n'est compté sous ces noms** — ni pause, ni notification, ni ligne de journal, et n'importe quel programme à vous peut y déplacer des fichiers avant de les supprimer
- **Un projet petit ne s'arrête plus** — la fenêtre ne s'étire pas, et un projet qui a moins de fichiers hors des dossiers ignorés que le seuil est supprimé sans pause
- **Un nom ne dit rien du contenu** — `dist` ou `build` contiennent parfois des fichiers que l'on a écrits
- **Chaque suppression coûte plus** — dans des machines virtuelles sur `tmpfs`, un `rm -rf` de 200000 fichiers a pris 30 à 60 % de plus avec l'option
- **Il faut plus du noyau** — BTF, `CONFIG_KPROBE_EVENTS` et `CONFIG_SECURITY_PATH` ; quand les noms ne peuvent pas être appliqués, le démon le dit dans le journal et compte tout comme sans l'option

En contrepartie, avec l'option le noyau compte au moment où il retire l'entrée, ce qui attrape aussi les suppressions faites par `io_uring` ou par des programmes 32 bits, qui échappent au comptage sans elle.

## Installation {#install}

Sur Debian, Ubuntu et Linux Mint, le `.deb` de la [dernière release](https://github.com/20syldev/fsward/releases/latest) met le démon dans `/usr/bin`, le programme noyau dans `/usr/lib/fsward` et le service en place, puis le démarre :

```bash
sha256sum -c fsward_0.4.0_amd64.deb.sha256
sudo apt install ./fsward_0.4.0_amd64.deb
```

Installer un paquet plus récent redémarre le service, et le retirer l'arrête d'abord, ce qui continue ce qu'il avait mis en pause. Sur les autres distributions, l'archive de la release contient un démon statique pour Linux x86_64, le programme noyau et le fichier de service :

```bash
sha256sum -c fsward-0.4.0-x86_64-linux.tar.gz.sha256
tar -xzf fsward-0.4.0-x86_64-linux.tar.gz
cd fsward-0.4.0-x86_64-linux
sudo install -m 755 fsward /usr/local/bin/fsward
sudo install -D -m 644 fsward-ebpf /usr/local/lib/fsward/fsward-ebpf
sudo install -m 644 fsward.service /etc/systemd/system/fsward.service
sudo systemctl daemon-reload
sudo systemctl enable --now fsward
```

`cargo install fsward` n'installe que le démon : le programme noyau ne fait pas partie du paquet, il faut le prendre dans la release ou le compiler.

Le service **ne tourne pas en root** : `DynamicUser=yes` lui donne un utilisateur jetable, et il ne garde que les capacités dont il a besoin (`CAP_BPF`, `CAP_PERFMON`, `CAP_DAC_READ_SEARCH`, `CAP_KILL`, `CAP_SYS_PTRACE`, et `CAP_SETUID` et `CAP_SETGID` pour la notification). Elles sont toutes abandonnées avant que le programme de notification démarre sous votre identité. `ExecStopPost` lance `fsward release`, si bien qu'un plantage ne laisse rien de gelé.
Il faut Linux 5.8 ou plus (pour le tampon circulaire BPF), et pour la notification `notify-send` 0.8 ou plus, `setpriv`, `stdbuf` et `gdbus`. Sur certains noyaux plus anciens, quand `kernel.perf_event_paranoid` vaut 4, le service refuse de démarrer : le README donne l'exemple d'un noyau Ubuntu 6.8.0-38 où il suffit de mettre à jour.

## Les limites {#limits}

fsward est un filet de sécurité contre les accidents, pas une défense contre un processus qui voudrait le contourner. Ses limites sont écrites dans le README plutôt que cachées :

- **Une suppression lente passe** — `find -exec rm {} \;` a retiré 3000 fichiers à environ 240 par seconde, sous un seuil de 500
- **Une suppression voulue s'arrête aussi** — `rm -rf node_modules` est pausé, rien ne le sépare d'une erreur, sauf vous ou un nom ignoré
- **La grâce vaut pour tout l'utilisateur** — pendant 30 s après le bouton Reprendre, ou le temps d'un `allow`, rien de ce qu'il supprime n'est compté
- **`fsward resume` ne demande rien** — un programme qui se reprend lui-même sans cesse passe quand même, un seuil à la fois, avec une notification à chaque pause
- **La confirmation de `allow` se contourne** — un programme qui simule des clics ou truque les notifications de votre session s'en sort
- **Le groupe peut en arrêter plus que prévu** — un script shell qui lance ses commandes dans son propre groupe est arrêté en entier, et un agent qui ne donne pas de groupe à ses commandes est arrêté avec elles
- **Pas d'exceptions par programme** — on ne peut exclure du compte que des dossiers par leur nom : le démon ne connaît un chemin qu'une fois le processus arrêté, et un shell signale une commande arrêtée même si elle reprend aussitôt, ce qui casserait `rm -rf build && make`
- **Le chemin est dans le journal** — lisible par les administrateurs, et visible dans la liste des processus par les autres utilisateurs tant que la notification est ouverte
- **Peu de machines testées** — Linux Mint, noyau 6.8, et des machines virtuelles Ubuntu pour `--ignore-dir`

## Stack technique {#tech}

L'outil est écrit en **Rust** (édition 2024) avec **aya** pour charger et piloter le programme eBPF, **tokio** pour la boucle d'événements et **clap** pour la ligne de commande. Le dépôt contient trois paquets : `common` (les types partagés entre le noyau et le démon) et `daemon` (le paquet publié, avec `common`) forment l'espace de travail principal, et `ebpf` est un espace de travail séparé, parce qu'il vise `bpfel-unknown-none` et demande la chaîne nightly et `bpf-linker`.
L'intégration continue passe `cargo fmt --check`, `cargo clippy -D warnings` et `cargo test`. Quand une release est publiée, un second workflow relance ces contrôles, vérifie que le tag correspond à la version du `Cargo.toml`, publie sur crates.io et construit l'archive et le paquet Debian.
Le démon est sous licence **MIT** et le programme noyau sous **MIT OR GPL-2.0-only**.
