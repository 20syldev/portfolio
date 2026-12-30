---
name: Portfolio
description: Mon site web, avec des informations sur mes projets.
longDescription: "Site web portfolio bilingue (français et anglais) développé avec Next.js 16, Tailwind CSS 4 et Radix UI. Design responsive avec mode clair/sombre, animations fluides, centre d'aide, easter eggs et modes de personnalisation avancés."
tags: ["Next.js", "Radix UI", "Tailwind CSS", "TypeScript", "MD"]
github: "https://github.com/20syldev/portfolio"
demo: "https://sylvain.sh"
---

## À propos {#about}

Ce site a été créé pour faire une présentation claire et professionnelle de mes projets et de mes compétences.
Vous pouvez y trouver des informations sur mon parcours, mes compétences et mes expériences.
Au-delà d'un simple portfolio, il embarque de nombreuses fonctionnalités de personnalisation, des animations interactives et quelques secrets à découvrir.
Il existe en français et en anglais, et son code est sur [github.com/20syldev/portfolio](https://github.com/20syldev/portfolio).

## Fonctionnalités {#features}

Le design utilise **Next.js 16** (App Router) avec **Tailwind CSS 4** et **Radix UI** pour les composants.

**Navigation :**

- **Défilement 2D** : navigation horizontale entre 3 onglets (Accueil, Projets, Parcours) et verticale entre les sections
- Support **molette**, **touches fléchées** du clavier, balayage au pavé tactile et, hors de l'onglet Accueil, **swipe tactile**
- **Indicateurs de section** : pastilles verticales qui s'allongent selon la section active
- **Transitions de page** instantanées avec un glissement vers le haut à chaque changement de route

**Personnalisation :**

- **9 polices** disponibles (dont Lexend, recommandée pour la dyslexie) avec prévisualisation en temps réel
- **Taille de police globale** ajustable de 80 % à 180 % via un curseur
- **Thème** clair, sombre ou automatique selon les préférences système
- Tous les réglages persistent entre les visites via `localStorage`

**Accessibilité :**

- **Raccourcis clavier** complets (listés via `Alt + /`)
- **Mode sans animations** respectant également `prefers-reduced-motion`
- Police Lexend conçue pour les personnes dyslexiques

## Un design moderne {#design}

Le site propose un mode clair et sombre, que vous pouvez choisir manuellement ou activer automatiquement en fonction des préférences de votre appareil.

**Animations et transitions :**

- **Barre de navigation flottante** : une pastille de verre sur toutes les pages, qui devient plus opaque quand le contenu défile dessous, réfracte l'arrière-plan sur Chrome de bureau et se glisse hors de l'écran quand une page défile vers le bas sur téléphone
- **Animations en cascade** : les éléments enfants apparaissent en décalé, créant un effet de vague à l'entrée
- **Bordures animées** : les projets récents ou mis à jour affichent un dégradé en rotation continue
- **Effet de brillance** sur le nom de l'auteur, qui traverse le texte en boucle
- **Soulignement directionnel** sur les liens : il glisse vers la droite au survol et repart dans la même direction

**Détails UI :**

- Scrollbars personnalisées (couleur, opacité) pour les thèmes clair et sombre
- Couleur de sélection de texte en **violet** sur tout le site
- **Lenis** pour un défilement fluide avec une courbe d'easing exponentielle

## Interactions et physique {#interactions}

Le logo de la page d'accueil est entièrement **interactif et draggable** avec un moteur physique complet :

- **Ressort** de rappel vers le centre avec raideur et amortissement réalistes
- **Rebonds** sur les 4 bords de la fenêtre avec conservation partielle de l'énergie
- **Rotation pendulaire** pendant le déplacement, avec retour progressif à zéro à la release
- **Historique de vélocité** sur 80 ms pour un lancer réaliste au relâchement

Autour du logo, des **étincelles** en forme d'étoile à 4 branches apparaissent périodiquement, se dispersent puis s'estompent. Elles s'arrêtent pendant le déplacement du logo.

La description en hero utilise un **effet de rotation 3D** : plusieurs variantes de texte défilent toutes les 5 secondes avec une animation `rotateX` en cascade, et la largeur de chaque mot se réajuste en douceur.

## Easter eggs {#easter-eggs}

Le site cache plusieurs secrets à découvrir — certains sont évidents, d'autres beaucoup moins.

**Pluie de Matrix :**
Saisir le **code Konami** (↑ ↑ ↓ ↓ ← → ← → B A) déclenche une pluie de caractères japonais et hexadécimaux en vert, façon Matrix. Le thème passe automatiquement en sombre. Sur mobile, il existe d'autres façons de le déclencher...

**Trou noir :**
Si vous parvenez à faire rebondir le logo sur les **4 bords** de la fenêtre rapidement, les éléments de la page sont aspirés vers un point, le thème bascule, puis un écran de victoire apparaît. Sur écran tactile, un geste avec **5 doigts** sur le logo produit le même effet.

**Palette de commandes :**
En cherchant votre prénom dans la palette (`Ctrl + K`), vous pourriez avoir une surprise... si vous vous appelez Sylvain.

**Police cachée :**
Un **double-clic** sur le nom "Sylvain L." dans la barre de navigation ouvre directement le sélecteur de police. Cliquer sur le même nom dans la section hero fonctionne aussi.

## Modes spéciaux {#modes}

Trois modes peuvent être activés à la volée via des raccourcis clavier :

- **`Alt + X` — Mode X-Ray** : ajoute des contours colorés sur chaque élément du DOM, avec une couleur différente par niveau d'imbrication. Un badge "X-RAY" apparaît en bas de l'écran.
- **`Alt + C` — Curseur personnalisé** : remplace le curseur système par un point et un anneau qui suit avec un léger décalage, créant un effet de traînée fluide.
- **`Alt + M` — Mode sans animations** : coupe instantanément toutes les animations et transitions du site, y compris les sparkles et la physique du logo.

## Palette de commandes {#command}

La palette de commandes (`Ctrl + K` ou `Cmd + K`) permet d'accéder rapidement à toutes les pages et fonctionnalités :

- **Navigation** vers les sections, les projets et les pages internes
- **Personnalisation** (thème, police, taille, curseur, animations)
- **Raccourcis clavier** : liste complète accessible via `Alt + /`
- **Documentation aléatoire** : un bouton dé relance une suggestion au hasard parmi toute la doc
- **Langue** : un groupe dédié ouvre la même page dans l'autre langue
- En défilant dans la palette, la mise en page **s'élargit** et passe en deux colonnes
- Au survol d'un projet ou d'une doc, une **carte de prévisualisation** apparaît à droite

## Deux langues {#languages}

Le français reste à la racine du site et l'anglais vit sous `/en`. Chaque page a son jumeau : les projets, les guides de l'aide et les articles de veille sont des fichiers markdown qui ont chacun leur version anglaise.
Le lien de langue du pied de page et le groupe Langue de la palette mènent au jumeau de la page où l'on se trouve, et le choix est mémorisé.

Un navigateur qui demande l'anglais sans demander le français est envoyé une seule fois de l'accueil français vers `/en`, avec un petit message pour revenir. Celui qui demande les deux reste sur le site français, et les robots ne sont jamais redirigés.
La génération échoue quand un jumeau s'écarte de sa page française : mêmes sections et ancres, mêmes blocs de code, mêmes tableaux, mêmes images et mêmes liens.

## Pages et routes {#routes}

Certaines routes ne sont pas accessibles depuis la navigation principale, mais restent utilisables directement par URL :

- `/contact` : ouvre la fenêtre de contact directement, pratique pour partager le lien (`/me` y renvoie)
- `/cv` : affiche le CV en HTML, et sa version PDF est générée à partir de la même page à chaque déploiement
- `/stats` : page de métriques en direct — latence API, FPS, temps de chargement, mémoire JS, nombre de nœuds DOM
- `/help` : le centre d'aide, avec plus de cent guides sur Git, SSH, GPG, pfSense, la cryptographie et bien d'autres sujets
- `/tech`, `/certifications`, `/badges`, `/completion`, `/labs`, `/articles` et `/contributions` : les technologies et les réalisations
- `/discord`, `/git`, `/status` et chaque identifiant de projet (`/moxon`, `/docs`...)

## Performance et référencement {#seo}

Le site est un export statique, servi par GitHub Pages. PageSpeed Insights donne 100 en performances, accessibilité, bonnes pratiques et SEO sur les pages testées, sur mobile comme sur ordinateur.
Chaque page déclare son adresse canonique et son jumeau dans l'autre langue, le plan du site liste les deux versions, et après chaque déploiement les pages qui ont changé sont envoyées à [IndexNow](https://www.indexnow.org), pour que Bing, Yandex et les autres moteurs compatibles les connaissent aussitôt.
