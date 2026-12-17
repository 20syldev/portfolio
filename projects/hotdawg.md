---
name: hotdawg
description: "Un moniteur système pour le terminal, avec un chien en pixels qui garde son calme pendant que la pièce prend feu."
longDescription: "Outil en ligne de commande qui affiche les cœurs, la charge, la mémoire, la température, les disques, le réseau, les plus gros processus et les serveurs qui écoutent sur un port, dans une interface plein écran. Un chien en pixels trône au milieu, un café à la main, pendant que le sol prend feu à mesure que la machine chauffe. Écrit en TypeScript pour Node.js, sans aucune dépendance, il lit /proc et /sys directement."
tags: ["Node.js", "TypeScript", "Linux", "TUI"]
github: "https://github.com/20syldev/hotdawg"
---

## À propos {#about}

hotdawg est un moniteur système pour le terminal, un peu pour rire. Son slogan, _Hot dawg, can you cook one on your laptop?_, dit à peu près tout : il montre les cœurs, la charge, la mémoire, la température, les disques, le réseau, les plus gros processus et les serveurs qui écoutent sur un port, et un chien en pixels trône au milieu de tout cela avec son café, sans broncher.
Plus la machine chauffe, plus le sol prend feu autour de lui.
Il se lance sans installation avec `npx hotdawg`, ne dépend de rien, lit `/proc` et `/sys` directement et pèse assez peu pour rester ouvert dans un coin.
Le code est sur [github.com/20syldev/hotdawg](https://github.com/20syldev/hotdawg).

![La machine passe du calme au chaud puis au critique, et le chien et les flammes suivent](/images/projects/hotdawg/hero)

## L'humeur {#mood}

Le chien et l'en-tête suivent l'état de la machine, et le texte suit le chien. Les seuils par défaut sont ceux-ci :

- **Calme** — tout est sous les seuils : `all good`, une pastille verte et un chien qui cligne des yeux au-dessus de son café
- **Chaud** — température à partir de 75 °C, charge à partir de 70 % ou mémoire à partir de 80 % : `this is fine.`, une pastille ambre, des joues rouges, de la sueur et de la fumée
- **Critique** — température à partir de 90 °C, charge ou mémoire à partir de 95 % : `this is NOT fine`, une bannière rouge qui clignote, de hautes flammes et des yeux écarquillés

![Les trois humeurs : tout va bien, c'est fine, ce n'est PAS fine](/images/projects/hotdawg/moods.svg)

L'humeur ne vacille pas au bord d'un seuil : pour redescendre, les mesures doivent passer de 3 °C (ou 5 points) sous la limite. Les seuils de température se règlent avec `--hot-temp` et `--crit-temp`.
Dans un terminal plus petit que 70x28, il n'y a plus de chien ni de bannière : l'humeur se lit alors seulement dans la pastille et dans la phrase.

## Utilisation {#usage}

L'outil se lance avec ce qu'on a déjà sous la main : `npx hotdawg`, `bunx hotdawg@latest` ou `pnpm dlx hotdawg`.

```bash
npx hotdawg                       # l'interface
npx hotdawg --once                # affiche une image et quitte
npx hotdawg --json                # affiche les mesures en JSON et quitte
npx hotdawg --interval 2000       # mesure toutes les 2 secondes
npx hotdawg --no-anim             # animations coupées : plus léger, plus agréable en SSH
npx hotdawg --hot-temp 65 --crit-temp 80
npx hotdawg --theme light         # une palette claire, sans interroger le terminal
```

Depuis un clone, `npm install` construit aussi `dist/`, et `npm link` place `hotdawg` dans le `PATH`.

## Les onglets {#tabs}

Six onglets se parcourent avec les flèches, `tab` ou les touches `1` à `6` :

- **Vue d'ensemble** — le pouls, dont les pics montent aussi haut que la charge, une barre par cœur, la mémoire et la température, puis, à partir de 92 colonnes, une colonne avec la console de barres, le réseau, la batterie et les plus gros processus
- **CPU** — le modèle, une tuile d'historique par cœur, la fréquence et la température
- **Mémoire** — utilisée, en cache et libre dans une seule barre, le swap, l'historique et les plus gros processus
- **Disque** — une jauge par disque monté, et les débits de lecture et d'écriture en deux courbes
- **Réseau** — la réception au-dessus, l'envoi en dessous, avec les pics, puis chaque interface et ses totaux
- **Processus** — un tableau avec une barre par processus, triable, puis les ports TCP sur lesquels écoutent vos propres processus, avec un `kill` qui demande d'abord confirmation

![L'onglet CPU : une tuile par cœur avec sa charge et son historique, puis la fréquence et la température](/images/projects/hotdawg/cpu.svg)

![L'onglet réseau : ce qui entre monte, ce qui sort pend depuis la même ligne](/images/projects/hotdawg/network.svg)

Les captures sont dessinées à partir de la vraie interface, sur une machine inventée.

La vue d'ensemble affiche ce qui tient : quand le terminal est court ou étroit, le moins important part en premier (les plus gros processus, puis la batterie, puis le réseau), et la console se réduit à trois lignes.
Les charges des cœurs, la charge globale, les débits du réseau et du disque et le GPU sont lissés sur environ 2 secondes : un cœur qui travaille par à-coups ne saute pas de 0 à 100 % à chaque mesure et l'humeur ne vacille pas. La température, la mémoire, la fréquence et la batterie ne sont pas lissées. `--json` affiche les mesures brutes.

## Les ports à l'écoute {#ports}

L'onglet Processus répond à la question « qu'est-ce qui tourne encore sur le 3000 ? ».

![L'onglet processus : une barre par processus, la ligne sélectionnée en surbrillance, et dessous les ports sur lesquels écoutent vos propres processus](/images/projects/hotdawg/processes.svg)

Un processus qui écoute affiche son plus petit port dans une colonne `:PORT` du tableau, et une section « Ports à l'écoute » liste une ligne par processus :

- **Ses ports** et une **commande courte** qui nomme le lanceur plutôt que l'ouvrier (`next dev`, pas `next-server`)
- **La mémoire** du processus et de ses enfants directs, et **depuis quand** il tourne
- **Le dossier du projet** et **qui l'a lancé** : un terminal VS Code, Cursor ou Windsurf, Claude Code, tmux, screen, SSH, un service systemd

Un serveur dont le lanceur a disparu, sans plus personne en face, est marqué « resté seul » en ambre : ce sont ceux à regarder en premier.
La ligne sous la liste fait le bilan, avec le nombre de ports, le nombre de serveurs restés seuls et la mémoire retenue, celle de chaque processus n'étant comptée qu'une fois.

Seuls vos propres processus sont listés, et les aides de VS Code, Cursor, Windsurf et VSCodium sont écartées. Comme le reste des données, tout vient de `/proc` : cette partie ne fonctionne que sous Linux.
Quand le terminal est court, le moins intéressant part en premier : les lignes en plus, puis « lancé par », puis le projet, puis la section se réduit à sa ligne de bilan, puis il ne reste que le tableau.

Avec `--json`, la clé `listeners` liste ces processus par plus petit port : `pid`, `ports`, `name`, `mem` (en octets), `shared`, `since` (en secondes), `project`, `tool` et `alone`. Elle est vide, et `available.ports` vaut `false`, hors Linux.

## Les touches {#keys}

- **Onglets** — `←` `→` ou `tab` pour le suivant, `shift+tab` pour le précédent, `1` à `6` pour aller à un onglet, clic sur un onglet pour l'ouvrir
- **Processus** — `↑` `↓`, `PgUp` et `PgDn` ou la molette déplacent la sélection dans la liste qui a le focus, `l` passe du tableau à la liste des ports, `s` fait tourner le tri du tableau entre CPU, mémoire et nom, `k` termine le processus ou le serveur choisi (`SIGTERM`) après une confirmation (`y` ou `o`, toute autre touche annule)
- **Général** — `p` met en pause, `?` affiche l'aide, `q` ou `Ctrl+C` quitte

## L'alerte de mise à jour {#update}

À la fermeture de l'interface, une ligne laisse l'état dans lequel la machine a fini, de la couleur de sa dernière humeur et dans la langue de l'interface. Quand une version plus récente existe, une seconde ligne la signale :

```
hotdawg  all good, see you next time.
         La 1.1.0 est disponible, vous avez la 1.0.0 : npm i -g hotdawg@latest
```

C'est le seul appel réseau de l'outil. Pendant que l'interface est ouverte, il demande au registre npm (`https://registry.npmjs.org/hotdawg/latest`) la dernière version, au plus toutes les 12 heures, et garde la réponse dans `$XDG_CACHE_HOME/hotdawg/update.json` (`~/.cache` par défaut).
La requête ne contient rien sur vous ni sur votre machine, elle ne retarde ni le démarrage ni la sortie, et elle est abandonnée si elle n'est pas terminée à temps : si l'on quitte avant la réponse, il n'y a pas d'alerte cette fois-là.
Rien n'est demandé avec `--once` ou `--json`, sous `npx`, en intégration continue, ni quand `NO_UPDATE_NOTIFIER` est défini.

## Les options {#options}

- **`--once`** — affiche une image et quitte, à la taille du terminal, sinon selon `COLUMNS` et `LINES`, sinon en 100x34 ; `HOTDAWG_TAB=1..6` choisit l'onglet
- **`--json`** — affiche les mesures en JSON et quitte
- **`--interval <ms>`** — temps entre deux mesures, 1000 par défaut et 250 au minimum
- **`--no-anim`** — coupe les animations : le pouls n'avance que d'un temps par mesure et les flammes restent figées
- **`--hot-temp <°C>` et `--crit-temp <°C>`** — températures des humeurs chaude (75 par défaut) et critique (90)
- **`--lang <fr|en>`** — langue de l'interface
- **`--theme <dark|light>`** — palette à utiliser, au lieu de demander son fond au terminal
- **`-h` et `-v`** — affichent l'aide et la version

L'environnement règle le reste :

- **`HOTDAWG_LANG=fr|en`** — langue de l'interface ; par défaut le français sur un système en français (`LC_ALL`, `LC_MESSAGES`, puis `LANG`), sinon l'anglais
- **`HOTDAWG_THEME=dark|light`** — comme `--theme`, l'option l'emportant
- **`HOTDAWG_ASCII=1`** — dessine l'interface avec des caractères ASCII seulement, ce qui est aussi automatique sur `TERM=linux`
- **`NO_UPDATE_NOTIFIER=1`** — ne cherche jamais de nouvelle version
- **`NO_COLOR` et `FORCE_COLOR`** — coupent ou forcent les couleurs

Les couleurs suivent le terminal : vraies couleurs, 256 ou 16 couleurs, ou aucune. Le fond est demandé au terminal (OSC 11, puis `COLORFGBG`) et un fond clair reçoit une palette plus sombre. `--theme dark` ou `--theme light` évite cette question et choisit la palette.

## Ce qu'il lit {#reads}

Tout vient du noyau. La seule chose qui quitte la machine est la recherche de mise à jour décrite plus haut, et la seule chose écrite est son petit cache :

- **Charge et cœurs** — `/proc/stat` et `/proc/loadavg`
- **Mémoire et swap** — `/proc/meminfo`
- **Réseau** — `/proc/net/dev` et les adresses du module `os`
- **Disques** — `/proc/diskstats`, `/proc/mounts` et `statfs`
- **Processus** — `/proc/<pid>/stat`, lu seulement quand un onglet les montre
- **Ports à l'écoute** — `/proc/net/tcp`, `/proc/net/tcp6` et `/proc/<pid>/{fd,cmdline,cwd,environ,cgroup}` de vos propres processus
- **Température** — `/sys/class/thermal` et `/sys/class/hwmon`, avec `k10temp` ou `coretemp` de préférence
- **Fréquence et GPU** — `/sys/devices/system/cpu/*/cpufreq` et `/sys/class/drm` (AMD)
- **Batterie** — `/sys/class/power_supply`

Sur un autre système, le module `os` donne la charge et la mémoire, et ce qu'il ne peut pas donner (température, réseau, disque, processus, ports à l'écoute, fréquence, GPU et batterie) est marqué comme indisponible plutôt qu'inventé.

## Un outil léger {#weight}

Les mesures sont prises une fois par seconde, et l'animation tourne à quatre images par seconde, sur la vue d'ensemble et partout où le chien apparaît : la vapeur, le clignement et les flammes bougent de quelques pixels à la fois.
Une image est comparée à la précédente pour n'écrire que les lignes qui ont changé. La liste des processus est ce qui coûte le plus : elle n'est lue que lorsqu'elle est affichée, au plus toutes les 2 secondes (5 sur la vue d'ensemble), et les threads du noyau sont ignorés entre deux lectures complètes.
Les ports à l'écoute ne sont lus que sur l'onglet Processus, au plus toutes les 2 secondes et pour vos seuls processus : la première lecture, qui cherche le propriétaire de chaque socket, prend une fraction de seconde.
`--no-anim` et un `--interval` plus long l'allègent encore.

Mesuré sur un portable (i7-8565U) pendant qu'il travaillait sur autre chose, donc à prendre comme un ordre de grandeur : 75 à 85 Mo de mémoire jusqu'à un terminal de 126x40, dont 40 pour Node lui-même, et 125 Mo en 200x60. Le processeur dépend de la taille du terminal : 2 à 5 % d'un cœur en 100x34 (l'onglet Processus étant le plus coûteux), 3 à 5 % en 126x40 et environ 7 % en 200x60 avec l'animation, environ moitié moins avec `--no-anim`.

## Stack technique {#tech}

L'outil est écrit en **TypeScript** strict pour **Node.js** 22.12 ou plus, sans aucune dépendance à l'exécution : l'interface plein écran, le dessin du chien en pixels, les couleurs, la souris et la détection du fond du terminal sont écrits à la main, et la langue se lit dans `src/i18n`.
Les tests tournent avec le lanceur intégré de Node (`node --test`), qui demande Node 22.18 ou plus pour lire le TypeScript, le projet est contrôlé par ESLint et Prettier, et les captures de l'interface sont régénérées depuis la vraie vue, avec une vérification qu'elles sont à jour.
L'intégration continue passe `npm run check` et les tests à chaque poussée et à chaque pull request.
Quand une release GitHub est publiée, un second workflow relance les contrôles, vérifie que le tag correspond à la version du `package.json`, puis publie le paquet sur npm avec une attestation de provenance.
Le projet est publié sous licence **BSD-3-Clause**.
