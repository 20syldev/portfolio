---
name: Pokédex
description: "Un Pokédex avec équipes, comparateur, quiz et boosters, en PHP et Docker puis en Next.js."
longDescription: "Pokédex de poche en deux versions : une application PHP, MariaDB et Docker construite en trois jours pendant une formation, puis une vitrine web Next.js qui reprend son habillage et l'étend aux 1 025 Pokémon, avec faiblesses, évolutions, comparateur, analyse d'équipe, quiz et boosters. Mobile d'abord, vérifié selon les règles WCAG 2.2 niveau AA."
tags: ["PHP", "Docker", "PokéAPI", "Next.js", "MariaDB"]
github: "https://github.com/20syldev/pokedex"
demo: "https://dex.sylvain.sh"
---

## À propos {#about}

Le Pokédex est un projet en deux versions, qui partagent le même habillage : une **application PHP** et sa **vitrine web**, en ligne sur [dex.sylvain.sh](https://dex.sylvain.sh).

L'application est née d'un exercice de formation construit en trois jours : JavaScript le lundi, PHP et MariaDB le mardi, Docker le mercredi.
Elle liste les 151 premiers Pokémon, avec une recherche, une fiche détaillée et une équipe de six enregistrée dans une base de données, et elle peut charger ensuite les 1 025 Pokémon.
La vitrine reprend ce design et l'étend à toutes les générations, sans compte et sans serveur applicatif.

## L'application PHP {#app}

L'application tourne en local ou dans des conteneurs, avec une seule commande : `docker compose up -d --build`.

- **Liste** — recherche par nom ou numéro sans tenir compte des accents, filtres par type, génération et rareté, tri par numéro, nom, statistiques, taille ou poids, et choix gardés dans l'adresse de la page
- **Fiche détaillée** — statistiques, types, faiblesses et résistances de chaque Pokémon
- **Équipe de six** — pour chaque type d'attaque, le nombre de membres faibles, résistants ou immunisés, et jusqu'à trois Pokémon qui couvrent les faiblesses
- **Comparateur** — deux ou trois Pokémon côte à côte, avec un verdict et les statistiques en graphique et en tableau, à une adresse qui se partage
- **Français et anglais** — un commutateur FR / EN garde le choix dans un cookie, et un script vérifie qu'aucun texte ne manque dans l'une des deux langues
- **Comptes facultatifs** — avec `POKEDEX_ACCOUNTS=1`, chacun crée un compte sans adresse e-mail et ne voit que ses propres équipes : mots de passe hachés avec bcrypt, jeton CSRF sur chaque formulaire, cookie `HttpOnly` et frein après dix essais ratés

L'image de l'application est publiée sur Docker Hub et sur GHCR, sans base de données : elle fonctionne avec le `compose.yaml` du dépôt.

## La vitrine web {#showcase}

La vitrine est un site statique sur GitHub Pages, qui fonctionne entièrement dans le navigateur. Son code vit sur la branche `next` du dépôt, celui de l'application PHP sur `master`.
Les données des 1 025 Pokémon viennent de [PokéAPI](https://pokeapi.co) et sont stockées dans le dépôt, si bien que rien n'est demandé à un serveur.

- **Liste de 1 025 Pokémon** — recherche, filtres et tri sur une grille virtualisée, et palette de recherche avec `Ctrl K`
- **Fiches** — statistiques, faiblesses, résistances et chaînes d'évolution
- **Équipe** — une équipe de six avec son analyse, des suggestions, un lien de partage et un export en image
- **Comparateur** — deux ou trois Pokémon côte à côte
- **Quiz** — « Qui est ce Pokémon ? » en quatre modes, dont un défi du jour
- **Boosters et collection** — des pièces par jour pour ouvrir des boosters et remplir sa collection
- **Hautes herbes** — une grande carte à fouiller pour trouver des pièces, 400 par jour au plus
- **Thème clair, sombre ou système** — réglé sur le système par défaut

![La page Mon équipe avec six Pokémon : la composition, puis le verdict, la couverture d'attaque, les statistiques moyennes et le tableau de défense par type](/images/projects/pokedex/team)

Le comparateur place jusqu'à trois Pokémon côte à côte, avec un verdict, un radar et un tableau où la meilleure valeur de chaque statistique est marquée, et la page Jeux réunit le solde de pièces, le quiz, les hautes herbes et les boosters.

![Le comparateur avec Dracaufeu, Tortank et Florizarre : leurs faiblesses, le verdict, puis le radar et le tableau des statistiques](/images/projects/pokedex/compare)
![La page Jeux avec le solde de pièces, le quiz Pokémon, les hautes herbes et les boosters](/images/projects/pokedex/games)

Les captures viennent du vrai site, sans les illustrations des Pokémon, qui appartiennent à leurs ayants droit.

## Design et accessibilité {#design}

L'habillage s'appelle « Dex signé » : une coque de Pokédex rouge, du papier crème, les polices Bricolage Grotesque pour les titres et Outfit pour le texte, une icône par type, un P en forme de signet pour marque et une carte qui signe l'auteur.
Il est adapté du [Pokédex de Ricardo Schiniegoski](https://www.figma.com/community/file/979132880663340794), sous licence CC BY 4.0, et pensé **mobile d'abord**, de 320 à 1280 px.

Les contrastes sont vérifiés par un script pour chaque couple de couleurs, en clair et en sombre, selon les règles **WCAG 2.2 niveau AA**.
Sur téléphone, une barre d'onglets est collée en bas de l'écran, les cibles tactiles font au moins 44 px et le mouvement réduit est respecté.
Les polices sont auto-hébergées, sans aucune requête vers Google Fonts.

## Stack technique {#tech}

L'application est écrite en **PHP** 8.3 avec une base **MariaDB**, servie par Apache dans **Docker**, et ses tests tournent dans le navigateur (28 sur 28 avec Docker).
La vitrine est développée avec **Next.js** en export statique, **React** 19, **TypeScript** strict, **Tailwind CSS** v4 et shadcn/ui, avec des tests Vitest pour la logique pure.

Quatre workflows GitHub Actions s'occupent du reste, deux par branche :

- **Contrôles de l'application** (`master`) — syntaxe de tous les fichiers PHP, textes complets en français et en anglais, construction de l'image Docker puis une visite complète avec les comptes activés
- **Image Docker** (`master`) — l'image est construite, interrogée avec une base jetable, puis publiée sur GHCR
- **Contrôles de la vitrine** (`next`) — types, lint, mise en forme, tests, contrastes et build statique
- **Pages** (`next`) — la vitrine est construite et déployée à chaque envoi sur `next`

Le code est publié sous licence **MIT**. Les données et les images viennent de PokéAPI, et Pokémon est une marque de Nintendo, Game Freak et The Pokémon Company : le projet sert uniquement à l'apprentissage.
