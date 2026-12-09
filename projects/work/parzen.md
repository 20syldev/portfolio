---
name: Parzen
description: "Un outil pour construire des règles de découpage de logs en cliquant sur les valeurs, par ZENETYS."
longDescription: "Application web statique, en cours de développement chez ZENETYS, qui aide à écrire les patterns de découpage de logs : à partir d'un bloc d'environ 1000 documents syslog ou journald, on clique sur les valeurs, Parzen propose les champs et leurs types, puis exporte les règles en JSON, YAML, regex, RSYSLOG, Elastic, Logstash ou Grok. Le découpage se fait dans le navigateur, et un système de plugins ajoute des sources comme Elasticsearch."
tags: ["Next.js", "TypeScript", "Syslog", "Patterns"]
---

## À propos {#about}

Parzen aide à construire les règles de découpage (les _patterns_) de logs. On lui donne un bloc d'environ 1000 documents syslog ou journald, on clique sur les valeurs qui comptent, il propose les champs et leurs types, et on exporte les règles obtenues.
C'est une application web statique, développée pour [ZENETYS](https://www.zenetys.com) : le découpage se fait dans le navigateur, sans serveur applicatif. Seule une source activée par un plugin (Elasticsearch, par exemple) contacte le serveur que l'on lui indique.

Le projet est **en cours de développement** (version 0.7.0, la 0.1.0 datant du 1er décembre 2026). Il n'a ni dépôt public ni démo en ligne, c'est pourquoi cette page n'a pas de lien : elle décrit l'outil tel qu'il est aujourd'hui, et elle changera avec lui.

## Pourquoi ce projet ? {#why}

Écrire un pattern de logs est un travail ingrat : la syntaxe est contraignante, chaque équipement écrit ses lignes à sa façon, et il faut tester la règle sur assez de lignes pour qu'elle ne casse pas dès la suivante.
L'idée de départ, une interface qui assiste fortement cette étape, part d'une hypothèse de travail : une plateforme de centralisation de logs (rsyslog et Elasticsearch) où les logs de tous les équipements arrivent d'abord non qualifiés, au format syslog. Parzen en prend un petit échantillon, aide à le découper, puis produit les règles qui permettront une indexation plus fine.

## Comment on s'en sert {#usage}

- **Importer** — un fichier (JSON, liste de documents rangée dans un objet, lignes JSON ou texte brut), choisi ou glissé sur la fenêtre, ou des lignes collées avec `Ctrl+V` ; 1000 lignes au plus sont lues, et la fenêtre dit quand le fichier en contenait plus
- **Choisir un périmètre** — l'outil de périmètre propose, parmi les lignes importées, celles qui se ressemblent et que la règle doit couvrir
- **Cliquer sur les valeurs** — dans le détail d'une ligne, chaque mot devient une colonne que l'on nomme et que l'on type (adresse, nombre, date, MAC, mot, chaîne…) ; des mots voisins se joignent en une colonne (`MESSAGE[1+2]` donne « Accepted publickey »), et un mot déjà découpé se redécoupe ou se coupe en une partie imbriquée
- **Inclure par joker** — sur une valeur, `*` remplace des caractères quelconques (`local4.*`) : l'entonnoir propose « tout ce qui commence ainsi » à partir d'une valeur, le champ de requête accepte un joker saisi à la main (`_HOSTNAME=web*`), le joker s'affiche et se modifie dans l'arbre, et il sert aussi dans les exports (REGEX, GROK, ELASTIC, LOGSTASH, JSON et YAML ; RSYSLOG, dont liblognorm ne sait pas écrire un joker, garde la capture et signale en commentaire que ces valeurs ne sont pas imposées) ; un joker ne peut pas être exclu avec `!=`, il faut écrire la valeur exacte
- **Filtrer et suivre la couverture** — le tableau est virtualisé, les colonnes se réordonnent par glisser-déposer, par menu ou au clavier (`Alt+Maj+←` et `→`), chaque colonne a son menu et son filtre, et le panneau des règles montre ce que la chaîne capture et ce qui reste
- **Exporter** — les règles sortent en JSON, YAML, REGEX, RSYSLOG, ELASTIC, LOGSTASH ou GROK, avec un commentaire d'en-tête en français ou en anglais

Choisir un type précis pour une colonne remplace ses valeurs incluses par « n'importe quelle valeur de ce type », avec une alerte qui permet d'annuler. Les analyses d'une source de plugin sont enregistrées dans le navigateur (huit au plus), pas celles d'un fichier importé ou de lignes collées. Une analyse enregistrée se renomme sur place et se supprime avec un « Annuler ».
La palette de commandes, une liste de raccourcis, un bouton Analyses dans l'en-tête, un tutoriel de première arrivée que l'on peut passer, les thèmes clair et sombre et l'interface en français et en anglais complètent l'ensemble. La mise en page s'adapte aux écrans courts et aux téléphones, et une fois la première image affichée, l'application prépare ses calculs (formes, propositions de périmètre) par petites tranches quand le navigateur est au repos, pour ne pas retarder le premier affichage.

## Le moteur {#engine}

Le découpage est fait par un moteur écrit en TypeScript, **sans React ni Next** : il lit une ligne (analyse, mots, chemins, types, dates), exécute la chaîne de règles, calcule les formes qui reviennent et produit les exports. Il n'écrit aucun texte d'interface : les libellés, les erreurs et les avertissements sont des clés de messages que l'interface traduit.
Les exports RSYSLOG écrivent les valeurs incluses dans des règles liblognorm, des littéraux pour une valeur et une alternative pour plusieurs, jusqu'à 8 ; au-delà, ou quand les lignes JSON écrivent la valeur avec leurs propres échappements, la capture reste et un commentaire dit que les valeurs ne sont pas imposées, et pourquoi. Les valeurs exclues ne sont jamais reportées dans la règle, liblognorm n'ayant pas de négation.
Un test de parité compare le moteur à son ancienne version JavaScript quand elle est disponible, et chaque différence voulue y est déclarée fonction par fonction.

## Les plugins {#plugins}

Parzen reste un outil générique : une source propre à une infrastructure est un plugin, jamais du code du cœur.

- **Un contrat typé** — un plugin a un identifiant, un libellé, une icône, un formulaire décrit par des champs (texte, mot de passe, URL, nombre, liste, zone de texte, interrupteur, durée, plage de temps) que le cœur dessine avec ses propres composants, et une fonction `load` qui renvoie des documents à plat ; il peut aussi ajouter des formats d'export
- **Deux plugins officiels** — `example` (des documents inventés, avec un export CSV) et `elastic`, une source Elasticsearch ou OpenSearch appelée depuis le navigateur (index, requête Lucene ou DSL, plage de temps, correspondance des champs ECS), avec un petit proxy Node facultatif pour les clusters sans CORS
- **Robustesse** — chaque manifeste est vérifié au chargement, chaque appel passe par une garde et chaque rendu par une barrière d'erreur ; un manifeste invalide est écarté au chargement, une défaillance attendue s'affiche traduite et toute autre désactive la source jusqu'au rechargement de la page, avec sa raison, sans gêner le reste
- **Secrets** — gardés dans le navigateur seulement si on le demande, jamais enregistrés dans une analyse, et un champ d'adresse refuse les identifiants

Sans plugin activé, rien n'apparaît dans l'interface, pas même grisé.

## Stack technique {#tech}

L'application est écrite en **TypeScript** strict avec **Next.js 16** (routeur App, export statique pour GitHub Pages) et **React 19**, avec **Tailwind CSS v4**, **shadcn/ui** (Radix), Lucide, **next-intl** pour le français et l'anglais et **@tanstack/react-virtual** pour le tableau.
Les tests tournent avec **Vitest**, Testing Library et jsdom pour les composants : on teste ce que fait l'utilisateur, avec les libellés lus dans les catalogues, sans instantané. Le projet est contrôlé par ESLint v9 et Prettier, avec des conventions dont certaines sont vérifiées par le linter (noms de fichiers, ordre des imports, pas de `title` natif) et les autres tenues à la main (commentaires, caractères ASCII).
