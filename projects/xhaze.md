---
name: xhaze
description: "Un petit verrouilleur d'écran X11, sûr : l'écran se floute, le pointeur devient un cadenas, on tape son mot de passe."
longDescription: "Verrouilleur d'écran pour X11 écrit en C : aucune invite, aucun thème, aucun fichier de configuration. L'écran est flouté et le pointeur devient un cadenas dont la couleur dit où l'on en est. Il verrouille les entrées avant de dessiner quoi que ce soit, refuse de verrouiller s'il ne tient pas tous les périphériques, vérifie le mot de passe par PAM dans un processus à part pour qu'un plantage ne déverrouille jamais, et se règle sur n'importe quelle disposition de clavier. Il s'installe depuis un PPA sur Ubuntu et Linux Mint."
tags: ["C", "X11", "PAM", "Sécurité"]
github: "https://github.com/20syldev/xhaze"
launchpad: "https://launchpad.net/~20syldev/+archive/ubuntu/xhaze"
---

## À propos {#about}

xhaze est un petit verrouilleur d'écran pour X11, avec une idée simple : il n'y a rien à régler. On lance `xhaze`, l'écran est flouté et le pointeur devient un cadenas, on tape son mot de passe, on appuie sur Entrée.

```bash
xhaze        # verrouille, écran flouté
xhaze -b     # verrouille, écran noir
xhaze -t     # verrouille les entrées seulement, l'écran reste visible
```

Le cadenas change de couleur : **blanc** quand c'est verrouillé, **bleu** pendant la frappe, **ambre** pendant la vérification et **rouge** quand le mot de passe est faux. Il n'y a ni champ de saisie, ni texte, ni horloge.
Le projet est publié sous licence **BSD-3-Clause**. Les versions **0.1.0** et **0.2.0** sont sorties début décembre 2026, et la 0.2.0 ajoute le flou. Le code est sur [github.com/20syldev/xhaze](https://github.com/20syldev/xhaze) et le paquet sur le [PPA](https://launchpad.net/~20syldev/+archive/ubuntu/xhaze).

![On tape xhaze dans un terminal : l'écran se floute et le pointeur devient son cadenas, blanc verrouillé, bleu à la frappe, ambre à la vérification, rouge quand le mot de passe est faux, puis l'écran se déverrouille et le prompt revient](/images/projects/xhaze/hero)

## Pourquoi un de plus ? {#why}

Un verrouilleur d'écran est un programme dont la seule mission est de ne pas se tromper : s'il plante, s'il rate un clavier ou s'il laisse passer une touche, l'écran n'est plus verrouillé. xhaze est écrit autour de ce que l'on attend d'un tel outil :

- **Les entrées d'abord** — il verrouille les entrées avant de dessiner quoi que ce soit, et **refuse de verrouiller** (code de sortie 1) quand un périphérique ne peut pas être saisi, au lieu de laisser un faux verrou
- **Un plantage ne déverrouille jamais** — PAM tourne dans un processus enfant à durée de vie courte pour chaque tentative ; si un module plante ou se bloque (limite de 30 s), la tentative échoue et l'écran reste verrouillé
- **Tous les périphériques sont tenus** — tous les claviers et pointeurs, les écrans tactiles et les périphériques flottants (XInput 2.2), y compris ceux que l'on branche pendant le verrouillage
- **Pas de setuid** — le mot de passe est gardé en mémoire verrouillée (au mieux : un avertissement s'affiche si le verrouillage échoue) et effacé après chaque tentative, et les core dumps sont désactivés
- **Petit** — environ 2000 lignes de C (commentaires compris, environ 1300 de code), qui ne dépendent que de xcb, xkbcommon et PAM

## Le flou {#blur}

Le flou est la partie qu'un verrouilleur est tenté de mal faire, parce qu'il faut capturer l'écran. xhaze le fait dans cet ordre : les entrées sont saisies d'abord, puis **un processus séparé** prend l'image et la floute. S'il échoue ou s'il met plus d'une seconde, l'écran est couvert en noir. xhaze n'écrit jamais l'image sur le disque. Quand l'écran s'agrandit pendant le verrouillage, l'image est répétée pour le remplir.

Le flou cache le texte de taille ordinaire, mais on devine encore les couleurs, la forme des fenêtres et les très grands textes : `-b` cache tout.

## Le clavier {#keyboard}

Le mot de passe se tape comme sur le bureau, grâce à xkbcommon : AZERTY, touches mortes (`^` puis `e` donne `ê`) et AltGr (`€`) fonctionnent, donc un mot de passe avec accents ou symboles passe. `Retour arrière` efface le dernier caractère, `Échap` ou `Ctrl+U` efface tout. Les changements de disposition pendant le verrouillage sont suivis.

## Installation {#install}

Depuis le [PPA](https://launchpad.net/~20syldev/+archive/ubuntu/xhaze), sur Ubuntu 22.04, 24.04 et 26.04 et sur Linux Mint 21 et 22, en amd64 et en arm64 :

```bash
sudo add-apt-repository ppa:20syldev/xhaze
sudo apt update
sudo apt install xhaze
```

Le paquet installe le programme, la page de manuel, la complétion bash et le service PAM `/etc/pam.d/xhaze`. xhaze **refuse de démarrer sans ce fichier**, pour qu'un fichier manquant ne puisse jamais vous enfermer dehors.
On peut aussi le compiler (`make` puis `sudo make install`) ; sur Arch ou Fedora, il faut remplacer le contenu de `pam/xhaze` par `auth include system-auth`.

Pour verrouiller à l'inactivité et avant la mise en veille, il s'accorde avec `xss-lock`, y compris son délai de veille : l'inhibiteur n'est relâché qu'une fois l'écran verrouillé.

```bash
xss-lock --transfer-sleep-lock -- xhaze
```

Pendant les essais d'une version compilée, le README conseille de garder une sortie : `( sleep 60; pkill -x xhaze ) & ./xhaze`.

## Les limites {#limits}

xhaze dit ce qu'il ne fait pas, comme sa page de manuel :

- **Le flou n'est pas un masque** — les couleurs, la forme des fenêtres et les très grands textes restent devinables, d'où `-b`
- **Un processus du même utilisateur peut le tuer** — comme pour tout verrouilleur X11, et on peut passer à un autre terminal virtuel ; pour terminer la session si xhaze meurt, on le lance avec `xhaze || loginctl terminate-session "$XDG_SESSION_ID"`
- **Les événements bruts restent lisibles** — n'importe quel client X peut lire les événements d'entrée de XInput 2, ce qui est une limite de X11
- **`-t` laisse tout voir** — les notifications et les fenêtres ouvertes se lisent par-dessus l'épaule

## Stack technique {#tech}

Le programme est écrit en **C**, avec **xcb** pour parler à X11, **xkbcommon** pour les claviers et **PAM** pour le mot de passe, et se construit avec un simple `make`. Il est découpé en modules (`auth`, `keys`, `lock`, `blur`, `render` et le point d'entrée) et fournit une page de manuel et une complétion bash.
Les tests sont de deux sortes : des tests unitaires des dispositions de clavier et du flou, puis des tests d'intégration sur un affichage Xvfb privé avec un service PAM de test, qui couvrent un mauvais mot de passe, un processus PAM qui plante, les signaux, le branchement de périphériques, les changements de disposition, les touches d'édition, le refus d'une saisie, ce que chaque mode laisse à l'écran, et un processus de flou qui meurt, se bloque ou échoue. Les tests unitaires et le binaire testé par l'intégration sont compilés avec AddressSanitizer et UndefinedBehaviorSanitizer, et l'intégration continue les lance à chaque poussée sur master et à chaque pull request.
Le paquet est construit pour le PPA sur Launchpad, pour chacune des séries d'Ubuntu prises en charge.
