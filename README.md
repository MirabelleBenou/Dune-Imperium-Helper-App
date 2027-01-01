# Dune Imperium Helper

**Un compagnon de table pour *Dune: Imperium*, sur tablette et téléphone.**
La mise en place pas à pas, puis l'aide de jeu : les phases d'une manche, ce que coûte et donne chaque case du plateau,
ce que veut dire chaque symbole. Il fonctionne hors ligne, en français et en anglais. Il accompagne le livret, il ne le
remplace pas.

**👉 Ouvrir l'application : <https://mirabellebenou.github.io/Dune-Imperium-Helper-App/>**

*Outil de fan, gratuit et non officiel, pour le jeu de base et les extensions L'Avènement d'Ix, Immortalité et Lignées. — An English summary is [at the end](#in-english).*

---

## Ce que fait l'application

- **La mise en place**, étape par étape, pour deux, trois ou quatre, avec ou sans *L'Avènement d'Ix*, *Immortalité* et *Lignées* : on coche
  ce qui est fait, et la partie reprend où on l'avait laissée.
- **Une manche**, phase par phase, et la fin de partie, selon votre nombre de joueurs et vos boîtes.
- **Les 22 cases du plateau**, avec leur coût et leur gain. Dites ce que vous cherchez, des Solari, des troupes, une carte à piocher :
  la case la plus généreuse vient en premier.
- **Les symboles et les termes** expliqués, 26 pour le jeu de base et 48 avec *L'Avènement d'Ix* et *Immortalité*, avec une recherche.
- **La page du livret** est citée partout, avec un lien vers le livret officiel dans votre langue.
- **De jour comme de nuit** : deux ambiances, ou celle de votre appareil.

## Ce qu'elle ne fait pas

- **Elle ne remplace ni le jeu ni son livret** : il vous faut la boîte pour jouer.
- **Elle ne couvre pas encore les autres extensions**, et son aide de jeu ne connaît pas encore *Lignées*.
- **Elle n'envoie rien sur Internet** : ni compte, ni serveur, ni publicité, ni mesure d'audience. Votre partie et vos réglages restent sur
  votre appareil.

## L'installer sur sa tablette ou son téléphone

L'application s'ouvre dans le navigateur. Installée, elle a son icône sur l'écran d'accueil et marche sans réseau.

| Appareil | Comment faire |
|---|---|
| **Android** | Menu du navigateur › **Installer l'application** ou **Ajouter à l'écran d'accueil**. |
| **iPhone, iPad (Safari)** | Bouton **Partager** › **Sur l'écran d'accueil**. |

Quand une nouvelle version est prête, un bandeau propose de **Recharger** ; les étapes cochées sont gardées.

## Pour les curieux : sous le capot

- **HTML, CSS et JavaScript**, sans framework ni étape de construction : les fichiers du dépôt sont ceux que sert le site.
- **Application web progressive** : un service worker garde tous les fichiers pour le hors-ligne ; aucune requête externe, polices comprises.
- **Les règles** sont des données, chacune avec son livret et sa page, vérifiées par des tests.

**L'essayer chez soi** : servez le dossier par un petit serveur web, par exemple `python3 -m http.server`, puis ouvrez `http://localhost:8000/`.
Les tests se lancent avec `node --test` (Node 22).

L'historique des versions est au [`CHANGELOG.md`](CHANGELOG.md).

---

## Droits, sources et crédits

- ***Dune: Imperium*** est un jeu de **Paul Dennen**, publié par **[Dire Wolf Digital](https://www.direwolfdigital.com/dune-imperium/)** ; l'édition française est
  publiée par **Lucky Duck Games**. *Dune* est une marque de Legendary. Dune Imperium Helper est un **outil de fan, gratuit et non officiel**,
  sans lien avec eux.
- Les **règles** sont reformulées d'après les livrets officiels, le livret anglais faisant foi ; les **noms** des cases et des termes sont ceux du jeu.
  Tous les droits sur ces contenus restent à leurs auteurs et éditeurs.
- Les **dessins et les symboles** sont faits pour l'application : aucune image du jeu n'est reprise. Le tableau de « La table est prête » a été
  généré avec Gemini, une IA de Google ; les personnages, les engins et la forteresse du décor sont tracés d'après ses images.
- Dire Wolf Digital dit ce que les fans peuvent créer autour de ses jeux sur
  **[sa page dédiée, en anglais](https://direwolfdigital.com/fan-art-policy)**.
- **Polices** : Federo (Cyreal) et Alegreya Sans (Huerta Tipográfica), sous SIL Open Font License 1.1 ; leurs licences sont dans `fonts/`.

---

## Licence

Le code de Dune Imperium Helper est un **logiciel libre**, sous licence
**[GNU Affero General Public License 3.0 ou toute version ultérieure](LICENSE)** (AGPL-3.0-or-later).

En clair : chacun peut lire ce code, le reprendre, le modifier et le redistribuer, **à condition que sa version reste libre**, sous la même
licence, **garde les mentions d'auteur**, et que son code source soit proposé à ceux qui l'utilisent, y compris quand elle est servie en ligne.

La licence couvre **le code seulement** : ni les noms et les règles du jeu, dont les droits restent à leurs auteurs et éditeurs, ni les images
du tableau, ni les polices,
qui gardent leur licence OFL.

Copyright © 2026 MirabelleBenou.

---

## In English

**Dune Imperium Helper** is a table companion for *Dune: Imperium* on tablets and phones: step-by-step setup for two, three or four players, with or without
*Rise of Ix*, *Immortality* and *Bloodlines*, the phases of a round, what each of the 22 board spaces costs and gives, and its symbols and terms explained, with search.
It speaks **French and English**, has a **day** and a **night** theme, works **offline** once installed, and keeps your game **on your device**.

It goes with the rulebook and does not replace it. It is a **free, unofficial fan tool**, not affiliated with Dire Wolf Digital, Lucky Duck Games or
Legendary. All drawings and symbols are made for the app; no game artwork is used. The “table is ready” picture was generated with Gemini, an AI by
Google, and the characters, machines and fortress in the scenery are traced from its images.

**Open the app: <https://mirabellebenou.github.io/Dune-Imperium-Helper-App/>**, then use your browser's *Install app* or *Add to Home screen*.

The code is free software under the **[GNU AGPL 3.0 or later](LICENSE)**; the game's names and rules, the “table is ready” pictures and the typefaces keep
their own rights and licences.
