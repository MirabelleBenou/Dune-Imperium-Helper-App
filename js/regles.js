// Lot v0.1 — les règles : les livrets, les étapes de mise en place avec leurs sources, les combinaisons permises.
// Ce module s'importe dans Node : ni DOM, ni stockage.

// Le nombre de pages de chaque livret : « base », le livret du jeu de base ; « faq », la foire aux questions.
// Lot v0.7 — « ix », le livret de l'extension L'Avènement d'Ix.
export const LIVRETS = {
  base: { pages: 20 },
  faq: { pages: 4 },
  ix: { pages: 12 },
  // Lot v0.9 — « immortality », le livret de l'extension Immortalité.
  immortality: { pages: 16 },
  // Lot v0.11 — « bloodlines », le livret de l'extension Lignées.
  bloodlines: { pages: 12 },
};

// Lot v0.9 — les decks Intrigue et Imperium reçoivent des cartes de plusieurs boîtes : leur étape se compose. Pour
// chaque deck : son titre, sa phrase quand aucune boîte n'ajoute rien, celle du mélange quand des cartes s'ajoutent, et
// ce que chaque boîte apporte, une ligne par boîte, dans l'ordre de la table.
const IX = { fr: 'L’Avènement d’Ix', en: 'Rise of Ix' };
const IMMORTALITE = { fr: 'Immortalité', en: 'Immortality' };
// Lot v0.11 — Lignées et son Module Technologies, qui ajoute ses cartes à part.
const LIGNEES = { fr: 'Lignées', en: 'Bloodlines' };
const MODULE_TECHNOLOGIES = { fr: 'Module Technologies', en: 'Tech Module' };

// La phrase propre d'une boîte, pour le deck Imperium.
const IMPERIUM_IX = {
  fr: 'Les cartes Contrôler l’Épice n’en font pas partie.',
  en: 'The Control the Spice cards are not among them.',
};
const IMPERIUM_IMMORTALITE = {
  fr: 'Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium.',
  en: 'Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs.',
};

const AJOUTER = {
  fr: 'Ajouter d’abord les cartes ci-dessous.',
  en: 'First add the cards below.',
};

const DECKS = {
  intrigues: {
    titre: { fr: 'Le deck Intrigue', en: 'The Intrigue Deck' },
    seul: {
      fr: 'Mélangé, face cachée.',
      en: 'Shuffled, face down.',
    },
    melange: {
      fr: 'Mélanger le tout, face cachée.',
      en: 'Shuffle it all, face down.',
    },
    boites: [
      { axe: 'ix', prefixe: 'ix', boite: IX, cartes: 17, sources: [{ livret: 'ix', page: 3 }] },
      { axe: 'immortality', prefixe: 'im', boite: IMMORTALITE, cartes: 15, sources: [{ livret: 'immortality', page: 5 }] },
      // Lot v0.11
      { axe: 'bloodlines', prefixe: 'bl', boite: LIGNEES, cartes: 10, sources: [{ livret: 'bloodlines', page: 3 }, { livret: 'bloodlines', page: 2 }] },
      { axe: 'tech', avec: 'bloodlines', prefixe: 'tech', boite: MODULE_TECHNOLOGIES, cartes: 2, sources: [{ livret: 'bloodlines', page: 6 }] },
    ],
  },
  imperium: {
    titre: { fr: 'Le deck Imperium et sa Rangée', en: 'The Imperium Deck and Row' },
    seul: {
      fr: 'Mélanger le deck, le poser face cachée, puis en aligner 5 cartes face visible.',
      en: 'Shuffle the deck, set it face down, then line up 5 of its cards face up.',
    },
    melange: {
      fr: 'Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
      en: 'Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    },
    boites: [
      { axe: 'ix', prefixe: 'ix', boite: IX, cartes: 35, phrase: IMPERIUM_IX, sources: [{ livret: 'ix', page: 3 }, { livret: 'ix', page: 2 }] },
      { axe: 'immortality', prefixe: 'im', boite: IMMORTALITE, cartes: 30, phrase: IMPERIUM_IMMORTALITE, sources: [{ livret: 'immortality', page: 4 }, { livret: 'immortality', page: 3 }, { livret: 'immortality', page: 8 }] },
      // Lot v0.11
      { axe: 'bloodlines', prefixe: 'bl', boite: LIGNEES, cartes: 18, sources: [{ livret: 'bloodlines', page: 3 }, { livret: 'bloodlines', page: 2 }] },
      { axe: 'tech', avec: 'bloodlines', prefixe: 'tech', boite: MODULE_TECHNOLOGIES, cartes: 2, sources: [{ livret: 'bloodlines', page: 6 }] },
    ],
  },
};

// Lot v0.9 — une étape par ensemble de boîtes : aucune, la première, la deuxième, les deux, et ainsi de suite. Son `id`
// joint les préfixes des boîtes prises (« base » sans boîte), son `si` dit de chaque boîte si elle est là.
// Lot v0.11 — une ligne qui porte `avec` n'entre dans un ensemble qu'avec la boîte qu'elle nomme.
function composer(deck) {
  const { titre, seul, melange, boites } = DECKS[deck];
  const ensembles = boites.reduce((avant, boite) => [...avant, ...avant
    .filter((prises) => !boite.avec || prises.some(({ axe }) => axe === boite.avec)) // Lot v0.11
    .map((prises) => [...prises, boite])], [[]]);
  return ensembles.map((prises) => {
    const phrases = [AJOUTER, ...prises.map(({ phrase }) => phrase).filter(Boolean), melange];
    const livrets = [...prises.flatMap(({ sources }) => sources), { livret: 'base', page: 4 }];
    return {
      id: `${prises.map(({ prefixe }) => prefixe).join('-') || 'base'}-${deck}`,
      groupe: 'bord',
      joueurs: [2, 3, 4],
      si: Object.fromEntries(boites.map((boite) => [boite.axe, prises.includes(boite)])),
      titre,
      texte: prises.length === 0 ? seul
        : { fr: phrases.map(({ fr }) => fr).join(' '), en: phrases.map(({ en }) => en).join(' ') },
      ...(prises.length === 0 ? {} : { ajouts: prises.map(({ cartes, boite }) => ({ cartes, boite })) }),
      sources: livrets,
    };
  });
}

// Lot v0.9 — ce qu'Immortalité change au deck Maison Hagal : rien, et c'est à dire.
const NOTE_HAGAL = {
  si: { immortality: true },
  fr: 'Les 4 cartes Hagal d’Immortalité restent dans la boîte : elles ne servent qu’en solo. Pas de jeton Maison Hagal sur le plateau Bene Tleilax.',
  en: 'The 4 Hagal cards from Immortality stay in the box: they are for solo games only. No House Hagal token on the Bene Tleilax board.',
  sources: [{ livret: 'immortality', page: 13 }, { livret: 'immortality', page: 3 }],
};

// Lot v0.11 — les cartes Maison Hagal de Lignées, qui ne vont pas toutes au deck.
const NOTE_HAGAL_BL = {
  si: { bloodlines: true },
  fr: 'Les 6 cartes Hagal de Lignées restent à part : 4 ne servent qu’en solo, et les 2 Sietch de Tuek seulement si quelqu’un joue Esmar Tuek.',
  en: 'Keep the 6 Hagal cards from Bloodlines aside: 4 are for solo games only, and the 2 Tuek’s Sietch cards only if someone plays Esmar Tuek.',
  sources: [{ livret: 'bloodlines', page: 8 }],
};

// Lot v0.11 — les Commandeurs Sardaukar : le texte selon le nombre de cases à garnir, et les lignes communes.
const TITRE_COMMANDEURS = { fr: 'Commandeurs Sardaukar', en: 'Sardaukar Commanders' };
const CINQ_CASES = {
  fr: 'Prendre les 7 en plastique ou les 7 en bois, jamais des deux sortes. Un sur chacune de ces 5 cases, en laissant la place d’un Agent. Un autre près du plateau, où sera la banque, pour la carte Standard Sardaukar. Le dernier retourne dans la boîte.',
  en: 'Take the 7 plastic ones or the 7 wooden ones, never a mix. One on each of these 5 spaces, with room left for an Agent. Another goes beside the board, where the bank will be, for the Sardaukar Standard card. The last one goes back in the box.',
};
const SIX_CASES = {
  fr: 'Prendre les 7 en plastique ou les 7 en bois, jamais des deux sortes. Un sur chacune de ces 6 cases, en laissant la place d’un Agent. Le dernier près du plateau, où sera la banque, pour la carte Standard Sardaukar.',
  en: 'Take the 7 plastic ones or the 7 wooden ones, never a mix. One on each of these 6 spaces, with room left for an Agent. The last one goes beside the board, where the bank will be, for the Sardaukar Standard card.',
};
const EMPEREUR = { tete: { fr: 'Empereur :', en: 'Emperor:' }, fr: 'Conspirer, Richesse', en: 'Conspire, Wealth' };
const GUILDE = { tete: { fr: 'Guilde Spatiale :', en: 'Spacing Guild:' }, fr: 'Espace Plissé', en: 'Foldspace' };

// Lot v0.11 — ce que Lignées dit du deck Conflit et du choix du Dirigeant.
const NOTE_CONFLITS = {
  si: { bloodlines: true },
  fr: 'Les 2 cartes Conflit de Lignées n’y entrent pas.',
  en: 'The 2 Conflict cards from Bloodlines stay out of it.',
  sources: [{ livret: 'bloodlines', page: 3 }],
};
const NOTE_YRKOON = {
  si: { bloodlines: true },
  fr: 'Le Timonier Y’rkoon part sans eau, et sans Chevalière dans son deck : 9 cartes au lieu de 10.',
  en: 'Steersman Y’rkoon starts without water, and without the Signet Ring in his deck: 9 cards, not 10.',
  sources: [{ livret: 'bloodlines', page: 2 }],
};
const NOTE_KOTA = {
  si: { tech: true },
  fr: 'Avec le Module Technologies, Kota Odax d’Ix se joue aussi.',
  en: 'With the Tech Module, Kota Odax of Ix is available too.',
  sources: [{ livret: 'bloodlines', page: 6 }],
};

// Lot v0.12 — les Dirigeants qui ne partent pas avec les ressources de tout le monde. Ces règles se lisent sur la carte
// du Dirigeant ; la source citée est la page du livret qui le nomme.
const NOTE_RABBAN = {
  fr: 'Glossu « La Bête » Rabban prend aussi 1 Épice et 1 Solari.',
  en: 'Glossu “The Beast” Rabban also takes 1 spice and 1 Solari.',
  sources: [{ livret: 'base', page: 4 }],
};
const NOTE_YUNA = {
  si: { ix: true },
  fr: '« Princesse » Yuna Moritani ne prend pas d’eau.',
  en: '“Princess” Yuna Moritani takes no water.',
  sources: [{ livret: 'faq', page: 3 }],
};
const NOTE_YRKOON_EAU = {
  si: { bloodlines: true },
  fr: 'Le Timonier Y’rkoon ne prend pas d’eau.',
  en: 'Steersman Y’rkoon takes no water.',
  sources: [{ livret: 'bloodlines', page: 2 }],
};

// Lot v0.11 — les Dirigeants de Lignées qui se préparent : le titre, le texte et les lignes communes aux deux étapes.
const TITRE_DIRIGEANTS = { fr: 'Les Dirigeants de Lignées, s’ils sont en jeu', en: 'Bloodlines Leaders, if in play' };
const TEXTE_DIRIGEANTS = {
  fr: 'Préparer seulement ceux que l’on a pris ; en cas de doute, leur carte fait foi. Aucun d’eux ? Cocher et passer.',
  en: 'Prepare only the ones in play; if in doubt, go by their card. None of these? Check this off and move on.',
};
const DIRIGEANTS = [
  {
    tete: { fr: 'Chani :', en: 'Chani:' },
    fr: 'le jeton Tactique sur la piste de sa carte, à la case du nombre de joueurs.',
    en: 'the Tactics token on the track of her card, on the space for your number of players.',
  },
  {
    tete: { fr: 'Esmar Tuek :', en: 'Esmar Tuek:' },
    fr: 'la case Sietch de Tuek, près du plateau.',
    en: 'the Tuek’s Sietch space, near the board.',
    joueurs: [3, 4],
  },
  {
    tete: { fr: 'Esmar Tuek :', en: 'Esmar Tuek:' },
    fr: 'la case Sietch de Tuek, près du plateau, et les 2 cartes Hagal Sietch de Tuek, à mélanger au deck Maison Hagal.',
    en: 'the Tuek’s Sietch space, near the board, and the 2 Tuek’s Sietch cards, to shuffle into the House Hagal deck.',
    joueurs: [2],
  },
  {
    tete: { fr: 'Timonier Y’rkoon :', en: 'Steersman Y’rkoon:' },
    fr: 'ni eau, ni Chevalière dans son deck. Sur 5 cartes Navigation tirées au hasard parmi ses 9, en garder 4, face cachée le long du bord supérieur de sa carte : la première à jouer au numéro 1, la dernière au 4. Ranger les 5 autres dans la boîte.',
    en: 'no water, and no Signet Ring in his deck. Out of 5 Navigation cards drawn at random from his 9, keep 4, face down along the top edge of his card: the first to play at number 1, the last at 4. Put the other 5 back in the box.',
  },
  {
    tete: { fr: 'Piter De Vries :', en: 'Piter De Vries:' },
    fr: 'mélanger ses 12 Intrigues Tordues et les poser en pile près de soi, face cachée, à part du deck Intrigue.',
    en: 'shuffle his 12 Twisted Intrigue cards and set them near you in a face-down stack, apart from the Intrigue Deck.',
  },
];

// Une étape par donnée, dans l'ordre où l'on installe la table. `joueurs` : les nombres de joueurs concernés ;
// `pile` : la composition d'une pile, de haut en bas ; `sources` : le livret et la page.
// Lot v0.7 — `si` : ce que la combinaison doit porter, axe par axe, pour que l'étape soit là ; sans `si`, elle est là
// quelles que soient les boîtes. L'écran montre la page de la première source ; quand c'est celle d'un livret d'extension,
// une page par livret d'extension que citent les sources.
// Lot v0.8 — `joueurs` et `si` se lisent par vaut(), ici comme dans l'aide de jeu.
// Lot v0.9 — `ajouts` : les cartes que chaque boîte met dans un deck ; `notes` : des lignes de plus au texte, chacune
// avec son `si`. Les étapes des decks composés viennent de composer(), à leur rang.
// Lot v0.11 — `lignes` : des lignes sous le texte ; `tete` vient en gras, une ligne sans `tete` est un intertitre ;
// `joueurs` et `si` s'y lisent par vaut() ; elles ne changent rien à l'`id`.
export const DONNEES = [
  {
    id: 'base-plateau',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le plateau', en: 'The board' },
    texte: {
      fr: 'Au centre, à portée de tout le monde.',
      en: 'In the middle, within everyone’s reach.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'ix-choam',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Le plateau de la CHOM', en: 'The CHOAM overlay' },
    texte: {
      fr: 'À poser sur le coin en haut à droite du plateau, par-dessus les anciennes zones Landsraad et CHOM.',
      en: 'Lay it on the board’s top right corner, over the old Landsraad and CHOAM areas.',
    },
    sources: [{ livret: 'ix', page: 3 }],
  },
  // Lot v0.9
  {
    id: 'im-station',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    si: { immortality: true },
    titre: { fr: 'La Station de Recherche', en: 'The Research Station' },
    texte: {
      fr: 'Recouvrir cette case avec le petit plateau d’Immortalité.',
      en: 'Cover that board space with the overlay from Immortality.',
    },
    sources: [{ livret: 'immortality', page: 5 }],
  },
  {
    id: 'base-mentat',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le Mentat', en: 'The Mentat' },
    texte: {
      fr: 'Couché sur sa case, dans la zone du Landsraad.',
      en: 'Lying down on its space, in the Landsraad area.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'base-alliances',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    titre: { fr: 'Les 4 jetons Alliance', en: 'The 4 Alliance tokens' },
    texte: {
      fr: 'Un sur chaque piste d’Influence, à l’endroit marqué : Empereur, Guilde Spatiale, Bene Gesserit, Fremen.',
      en: 'One on the marked spot of each Influence track: Emperor, Spacing Guild, Bene Gesserit, Fremen.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  // Lot v0.11
  {
    id: 'bl-commandeurs',
    groupe: 'plateau',
    joueurs: [2, 3],
    si: { bloodlines: true, ix: false },
    titre: TITRE_COMMANDEURS,
    texte: CINQ_CASES,
    lignes: [
      EMPEREUR,
      GUILDE,
      {
        tete: { fr: 'Landsraad :', en: 'Landsraad:' },
        fr: 'Haut Conseil, Rallier des Troupes',
        en: 'High Council, Rally Troops',
      },
    ],
    sources: [{ livret: 'bloodlines', page: 3 }],
  },
  {
    id: 'bl-commandeurs-quatre',
    groupe: 'plateau',
    joueurs: [4],
    si: { bloodlines: true, ix: false },
    titre: TITRE_COMMANDEURS,
    texte: SIX_CASES,
    lignes: [
      EMPEREUR,
      GUILDE,
      {
        tete: { fr: 'Landsraad :', en: 'Landsraad:' },
        fr: 'Haut Conseil, Rallier des Troupes, Hall de l’Oratoire',
        en: 'High Council, Rally Troops, Hall of Oratory',
      },
    ],
    sources: [{ livret: 'bloodlines', page: 3 }],
  },
  {
    id: 'base-conflits',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    si: { ix: false },
    titre: { fr: 'Le deck Conflit', en: 'The Conflict Deck' },
    texte: {
      fr: 'Mélanger chaque niveau à part, puis empiler face cachée, de haut en bas comme ci-dessous. Ranger les cartes en trop sans les regarder.',
      en: 'Shuffle each level separately, then stack face down, top to bottom as below. Put the spare cards away without looking.',
    },
    pile: [{ cartes: 1, niveau: 'I' }, { cartes: 5, niveau: 'II' }, { cartes: 4, niveau: 'III' }],
    sources: [{ livret: 'base', page: 4 }],
    notes: [NOTE_CONFLITS], // Lot v0.11
  },
  {
    id: 'ix-conflits',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    si: { ix: true, epique: false },
    titre: { fr: 'Le deck Conflit', en: 'The Conflict Deck' },
    texte: {
      fr: 'Joindre les 4 cartes de L’Avènement d’Ix, chacune à son niveau. Mélanger chaque niveau à part, puis empiler face cachée, de haut en bas comme ci-dessous. Ranger les cartes en trop sans les regarder ; cette fois, il reste aussi une carte III.',
      en: 'Add the 4 cards from Rise of Ix, each to its own level. Shuffle each level separately, then stack face down, top to bottom as below. Put the spare cards away without looking; this time, one level III card is left over too.',
    },
    pile: [{ cartes: 1, niveau: 'I' }, { cartes: 5, niveau: 'II' }, { cartes: 4, niveau: 'III' }],
    sources: [{ livret: 'ix', page: 3 }, { livret: 'ix', page: 2 }, { livret: 'base', page: 4 }],
    notes: [NOTE_CONFLITS], // Lot v0.11
  },
  {
    id: 'epique-conflits',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    si: { epique: true },
    titre: { fr: 'Le deck Conflit', en: 'The Conflict Deck' },
    texte: {
      fr: 'Joindre la carte II et la carte III de L’Avènement d’Ix à celles du jeu de base, et laisser toutes les cartes I dans la boîte. Mélanger chaque niveau à part, puis empiler face cachée, de haut en bas comme ci-dessous. Ranger les cartes II en trop sans les regarder.',
      en: 'Add the one level II card and the one level III card from Rise of Ix to those of the base game, and leave every level I card in the box. Shuffle each level separately, then stack face down, top to bottom as below. Put the spare level II cards away without looking.',
    },
    pile: [{ cartes: 5, niveau: 'II' }, { cartes: 5, niveau: 'III' }],
    sources: [{ livret: 'ix', page: 10 }, { livret: 'ix', page: 2 }, { livret: 'base', page: 4 }],
  },
  // Lot v0.11
  {
    id: 'bl-tri',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { bloodlines: true },
    titre: { fr: 'Trier la boîte Lignées', en: 'Sort the Bloodlines box' },
    texte: {
      fr: 'Sans le jeu Insurrection, une partie de la boîte ne sert pas. À faire une fois ; aux parties suivantes, refaire les tas du bas, cocher et passer.',
      en: 'Without the Uprising game, part of the box has no use. Do this once; in later games, make the piles at the bottom again, check it off and move on.',
    },
    lignes: [
      {
        fr: 'À ranger pour de bon :',
        en: 'To put away for good:',
      },
      {
        tete: { fr: 'Rond noir cerclé de rouge :', en: 'Black disc ringed in red:' },
        fr: 'le Module de la CHOM, soit 5 cartes Imperium, 1 Intrigue, 1 tuile Technologie et les 8 Contrats.',
        en: 'the CHOAM Module, that is 5 Imperium cards, 1 Intrigue card, 1 Tech tile and the 8 Contracts.',
      },
      {
        tete: { fr: '7 cartes Imperium :', en: '7 Imperium cards:' },
        fr: 'Conseil Voilé, Éliminer les Alliés, les 2 Formation au Renseignement, Guerre Sainte, Montrer le Chemin, Observateur d’Arrakis.',
        en: 'Arrakis Observer, Shrouded Counsel, Eliminate Allies, both Intelligence Training cards, Holy War, Pointing the Way.',
      },
      {
        tete: { fr: '5 cartes Intrigue :', en: '5 Intrigue cards:' },
        fr: 'Faux Ordres, Saisir Arrakis, Information Privilégiée, Unité Dormante, Ondulations sur le Sable.',
        en: 'Grasp Arrakis, False Orders, Insider Information, Sleeper Unit, Ripples in the Sand.',
      },
      {
        tete: { fr: '5 tuiles Technologie :', en: '5 Tech tiles:' },
        fr: 'Armes Interdites, Analyse de Données Avancée, Flotte d’Ornis, Drones Espions, Panoptique.',
        en: 'Forbidden Weapons, Advanced Data Analysis, Ornithopter Fleet, Spy Drones, Panopticon.',
      },
      {
        tete: { fr: '3 Dirigeants :', en: '3 Leaders:' },
        fr: 'Liet Kynes, Gaius Helen Mohiam, Comte Hasimir Fenring.',
        en: 'Liet Kynes, Gaius Helen Mohiam, Count Hasimir Fenring.',
      },
      {
        tete: { fr: 'Et aussi :', en: 'Also:' },
        fr: 'les 2 Compétences Féroce, les 2 cartes Conflit, les 6 cartes Rival, et la carte Navigation aux 2 cylindres gris, le symbole d’un Espion.',
        en: 'the 2 Fierce Skills, the 2 Conflict cards, the 6 Rival cards, and the Navigation card with 2 gray cylinders, the symbol for a Spy.',
      },
      {
        fr: 'À garder en tas :',
        en: 'To keep in piles:',
      },
      {
        tete: { fr: 'Engrenage devant le nom :', en: 'Cog before the name:' },
        fr: 'le Module Technologies, soit 2 cartes Imperium, 2 cartes Intrigue et la Dirigeante Kota Odax d’Ix.',
        en: 'the Tech Module, that is 2 Imperium cards, 2 Intrigue cards and the Leader Kota Odax of Ix.',
      },
      {
        tete: { fr: 'Portrait de Piter De Vries :', en: 'Piter De Vries’s portrait:' },
        fr: 'ses 12 Intrigues Tordues. Elles ne vont pas dans le deck Intrigue.',
        en: 'his 12 Twisted Intrigue cards. They do not go in the Intrigue Deck.',
      },
      {
        tete: { fr: '6 cartes Maison Hagal :', en: '6 House Hagal cards:' },
        fr: 'seulement à deux joueurs ou en solo.',
        en: 'only for two players or a solo game.',
      },
    ],
    sources: [
      { livret: 'bloodlines', page: 3 },
      { livret: 'bloodlines', page: 2 },
      { livret: 'bloodlines', page: 6 },
      { livret: 'bloodlines', page: 8 },
    ],
  },
  {
    id: 'ix-plateau',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Le plateau Ix', en: 'The Ix board' },
    texte: {
      fr: 'À côté du plateau de jeu.',
      en: 'Beside the game board.',
    },
    sources: [{ livret: 'ix', page: 3 }],
  },
  // Lot v0.11
  {
    id: 'ix-bl-commandeurs-quatre',
    groupe: 'bord',
    joueurs: [4],
    si: { bloodlines: true, ix: true },
    titre: TITRE_COMMANDEURS,
    texte: SIX_CASES,
    lignes: [
      EMPEREUR,
      GUILDE,
      { tete: { fr: 'Landsraad :', en: 'Landsraad:' }, fr: 'Haut Conseil', en: 'High Council' },
      {
        tete: { fr: 'Plateau Ix :', en: 'Ix board:' },
        fr: 'Cuirassé, Négociation de Technologie',
        en: 'Dreadnought, Tech Negotiation',
      },
    ],
    sources: [{ livret: 'bloodlines', page: 7 }, { livret: 'bloodlines', page: 3 }],
  },
  {
    id: 'ix-bl-commandeurs',
    groupe: 'bord',
    joueurs: [2, 3],
    si: { bloodlines: true, ix: true },
    titre: TITRE_COMMANDEURS,
    texte: CINQ_CASES,
    lignes: [
      EMPEREUR,
      GUILDE,
      { tete: { fr: 'Landsraad :', en: 'Landsraad:' }, fr: 'Haut Conseil', en: 'High Council' },
      { tete: { fr: 'Plateau Ix :', en: 'Ix board:' }, fr: 'Cuirassé', en: 'Dreadnought' },
    ],
    sources: [{ livret: 'bloodlines', page: 7 }, { livret: 'bloodlines', page: 3 }],
  },
  {
    id: 'ix-technologies',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { ix: true, tech: false },
    titre: { fr: 'Les 18 tuiles Technologie', en: 'The 18 Tech tiles' },
    texte: {
      fr: 'Mélangées face cachée, en 3 piles de 6 sur les 3 emplacements vides, à droite du plateau Ix. Retourner la première de chaque pile.',
      en: 'Shuffled face down, in 3 stacks of 6 on the 3 empty spots, on the right of the Ix board. Turn the top one of each stack face up.',
    },
    sources: [{ livret: 'ix', page: 3 }],
  },
  // Lot v0.11
  {
    id: 'bl-ambassade',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { tech: true, ix: false },
    titre: { fr: 'Le plateau Ambassade d’Ix', en: 'The Ixian Embassy board' },
    texte: {
      fr: 'À côté du plateau de jeu.',
      en: 'Beside the game board.',
    },
    sources: [{ livret: 'bloodlines', page: 6 }],
  },
  {
    id: 'bl-technologies',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { tech: true, ix: false },
    titre: { fr: '12 tuiles Technologie', en: '12 Tech tiles' },
    texte: {
      fr: 'Celles que le tri a laissées. Mélangées face cachée, en 3 piles de 4 sur l’Ambassade d’Ix. Retourner la première de chaque pile.',
      en: 'Those left after sorting. Shuffled face down, in 3 stacks of 4 on the Ixian Embassy. Turn the top one of each stack face up.',
    },
    sources: [{ livret: 'bloodlines', page: 6 }],
  },
  {
    id: 'ix-bl-technologies',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { tech: true, ix: true },
    titre: { fr: '30 tuiles Technologie', en: '30 Tech tiles' },
    texte: {
      fr: 'Les 18 de L’Avènement d’Ix et les 12 que le tri a laissées dans Lignées. Mélangées face cachée, en 3 piles de 10 sur les 3 emplacements vides, à droite du plateau Ix. Retourner la première de chaque pile. Le plateau Ambassade d’Ix reste dans la boîte.',
      en: 'The 18 from Rise of Ix and the 12 left after sorting Bloodlines. Shuffled face down, in 3 stacks of 10 on the 3 empty spots, on the right of the Ix board. Turn the top one of each stack face up. The Ixian Embassy board stays in the box.',
    },
    sources: [{ livret: 'bloodlines', page: 7 }, { livret: 'bloodlines', page: 6 }, { livret: 'ix', page: 3 }],
  },
  {
    id: 'bl-competences',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { bloodlines: true },
    titre: { fr: '12 Compétences de Commandeur', en: '12 Commander Skills' },
    texte: {
      fr: 'Mélangées face cachée, en une pile près du plateau. En étaler 4 face visible.',
      en: 'Shuffled face down, in one stack near the board. Lay 4 of them out face up.',
    },
    sources: [{ livret: 'bloodlines', page: 3 }],
  },
  ...composer('intrigues'), // Lot v0.9
  ...composer('imperium'), // Lot v0.9
  {
    id: 'base-reserve',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    titre: { fr: 'Les 3 piles de la Réserve', en: 'The 3 Reserve stacks' },
    texte: {
      fr: 'À côté de la Rangée : Contact d’Arrakis, L’Épice Doit Couler, Espace Plissé.',
      en: 'Next to the Row: Arrakis Liaison, The Spice Must Flow, Foldspace.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'base-banque',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    titre: { fr: 'La banque', en: 'The bank' },
    texte: {
      fr: 'Solari, Épice et eau. S’il en manque en cours de partie, un autre jeton fait l’affaire.',
      en: 'Solari, spice and water. If you run short during play, any other token will do.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  // Lot v0.9
  {
    id: 'im-plateau',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { immortality: true },
    titre: { fr: 'Le plateau Bene Tleilax', en: 'The Bene Tleilax board' },
    texte: {
      fr: 'Au-dessus de la Rangée Imperium et de la Réserve. En haut, sur la piste Tleilaxu, couvrir le « 2 » gris, 4 cases après le départ, de 2 Épice prises à la banque.',
      en: 'Above the Imperium Row and the Reserve. On the Tleilaxu track, along the top, cover the gray “2”, 4 spaces past the start, with 2 spice taken from the bank.',
    },
    sources: [{ livret: 'immortality', page: 4 }, { livret: 'immortality', page: 7 }],
  },
  {
    id: 'im-rangee',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { immortality: true },
    titre: { fr: 'La Rangée Tleilaxu', en: 'The Tleilaxu Row' },
    texte: {
      fr: 'Une seconde rangée, plus haut que la Rangée Imperium. De gauche à droite : les 18 cartes Tleilaxu, mélangées, en deck face cachée ; 2 cartes de ce deck, face visible ; Forces Reconquises ; puis le plateau Bene Tleilax. Faute de place, les installer ailleurs, près de la Rangée Imperium.',
      en: 'A second row, further up than the Imperium Row. From left to right: the 18 Tleilaxu cards, shuffled into a face-down deck; 2 cards from it, face up; Reclaimed Forces; then the Bene Tleilax board. Short on space? Set them elsewhere, close to the Imperium Row.',
    },
    sources: [{ livret: 'immortality', page: 4 }, { livret: 'immortality', page: 5 }],
  },
  {
    id: 'hagal-couleur',
    groupe: 'hagal',
    joueurs: [2],
    si: { ix: false },
    titre: { fr: 'Sa couleur et ses cubes', en: 'Its color and cubes' },
    texte: {
      fr: 'Un cube en bas de chaque piste d’Influence, les autres dans sa réserve avec ses 3 Agents. Aucune troupe en garnison.',
      en: 'One cube at the bottom of each Influence track, the rest in its supply with its 3 Agents. No troops in its garrison.',
    },
    sources: [{ livret: 'base', page: 19 }],
  },
  {
    id: 'hagal-deck',
    groupe: 'hagal',
    joueurs: [2],
    si: { ix: false },
    titre: { fr: 'Le deck Maison Hagal', en: 'The House Hagal deck' },
    texte: {
      fr: 'Retirer les 3 cartes Arrakeen marquées « 1J » dans le coin. Mélanger les autres et les poser près de sa réserve.',
      en: 'Take out the 3 Arrakeen cards marked “1P” in the corner. Shuffle the rest and set them near its supply.',
    },
    sources: [{ livret: 'base', page: 19 }],
    notes: [NOTE_HAGAL, NOTE_HAGAL_BL], // Lot v0.9, v0.11
  },
  {
    id: 'ix-hagal-couleur',
    groupe: 'hagal',
    joueurs: [2],
    si: { ix: true },
    titre: { fr: 'Sa couleur et ses pièces', en: 'Its color and pieces' },
    texte: {
      fr: 'Un cube en bas de chaque piste d’Influence, les autres dans sa réserve avec ses 3 Agents et ses 2 cuirassés. Son Cargo en bas de la piste d’Expédition. Aucune troupe en garnison.',
      en: 'One cube at the bottom of each Influence track, the others in its supply with its 3 Agents and 2 dreadnoughts. Its Freighter at the bottom of the Shipping track. No troops in its garrison.',
    },
    sources: [{ livret: 'ix', page: 8 }, { livret: 'ix', page: 3 }, { livret: 'base', page: 19 }],
  },
  {
    id: 'ix-hagal-deck',
    groupe: 'hagal',
    joueurs: [2],
    si: { ix: true },
    titre: { fr: 'Le deck Maison Hagal', en: 'The House Hagal deck' },
    texte: {
      fr: 'Retirer les 2 Hall de l’Oratoire, les 2 Rallier des Troupes et les 3 Arrakeen marquées « 1J ». Ajouter les 9 cartes de L’Avènement d’Ix, sauf les 4 marquées « 1J ». Mélanger les 29 cartes et les poser près de sa réserve. Garder à portée les 2 cartes de référence Rival.',
      en: 'Take out the 2 Hall of Oratory, the 2 Rally Troops and the 3 Arrakeen marked “1P”. Add the 9 cards from Rise of Ix, except the 4 marked “1P”. Shuffle the 29 cards and set them near its supply. Keep the 2 Rival reference cards at hand.',
    },
    sources: [{ livret: 'ix', page: 8 }, { livret: 'ix', page: 2 }, { livret: 'base', page: 19 }, { livret: 'faq', page: 1 }],
    notes: [NOTE_HAGAL, NOTE_HAGAL_BL], // Lot v0.9, v0.11
  },
  {
    id: 'base-chefs',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { ix: false, bloodlines: false },
    titre: { fr: 'Un Dirigeant', en: 'A Leader' },
    texte: {
      fr: 'Au choix ou au hasard. Pour une première partie, en prendre un à une seule icône.',
      en: 'Chosen or drawn at random. For a first game, take one with a single icon.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'ix-chefs',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { ix: true, bloodlines: false },
    titre: { fr: 'Un Dirigeant', en: 'A Leader' },
    texte: {
      fr: 'Au choix ou au hasard, parmi ceux du jeu de base et de L’Avènement d’Ix. Pour une première partie, en prendre un à une seule icône.',
      en: 'Chosen or drawn at random, from the base game and Rise of Ix. For a first game, take one with a single icon.',
    },
    sources: [{ livret: 'ix', page: 3 }, { livret: 'base', page: 4 }],
  },
  // Lot v0.11
  {
    id: 'bl-chefs',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { bloodlines: true, ix: false },
    titre: { fr: 'Un Dirigeant', en: 'A Leader' },
    texte: {
      fr: 'Au choix ou au hasard, parmi ceux du jeu de base et de Lignées. Pour une première partie, en prendre un à une seule icône.',
      en: 'Chosen or drawn at random, from the base game and Bloodlines. For a first game, take one with a single icon.',
    },
    sources: [{ livret: 'bloodlines', page: 3 }, { livret: 'base', page: 4 }],
    notes: [NOTE_YRKOON, NOTE_KOTA],
  },
  {
    id: 'ix-bl-chefs',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { bloodlines: true, ix: true },
    titre: { fr: 'Un Dirigeant', en: 'A Leader' },
    texte: {
      fr: 'Au choix ou au hasard, parmi ceux du jeu de base, de L’Avènement d’Ix et de Lignées. Pour une première partie, en prendre un à une seule icône.',
      en: 'Chosen or drawn at random, from the base game, Rise of Ix and Bloodlines. For a first game, take one with a single icon.',
    },
    sources: [{ livret: 'ix', page: 3 }, { livret: 'bloodlines', page: 3 }, { livret: 'base', page: 4 }],
    notes: [NOTE_YRKOON, NOTE_KOTA],
  },
  {
    id: 'base-paquets',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { epique: false, immortality: false },
    titre: { fr: 'Le deck de départ', en: 'The starting deck' },
    texte: {
      fr: '10 cartes, mélangées, face cachée à gauche du Dirigeant.',
      en: '10 cards, shuffled, face down to the left of the Leader.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'epique-paquets',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { epique: true, immortality: false },
    titre: { fr: 'Le deck de départ', en: 'The starting deck' },
    texte: {
      fr: 'Remplacer 1 carte Dune, la Planète des Sables par la carte Contrôler l’Épice. 10 cartes, mélangées, face cachée à gauche du Dirigeant.',
      en: 'Swap 1 Dune, the Desert Planet card for the Control the Spice card. 10 cards, shuffled, face down to the left of the Leader.',
    },
    sources: [{ livret: 'ix', page: 10 }, { livret: 'base', page: 5 }],
  },
  // Lot v0.9
  {
    id: 'im-paquets',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { immortality: true, epique: false },
    titre: { fr: 'Le deck de départ', en: 'The starting deck' },
    texte: {
      fr: 'Ranger les 2 cartes Dune, la Planète des Sables dans la boîte ; 2 Expérimentation les remplacent. 10 cartes, mélangées, face cachée à gauche du Dirigeant.',
      en: 'Put both Dune, the Desert Planet cards back in the box; 2 Experimentation take their place. 10 cards, shuffled, face down to the left of the Leader.',
    },
    sources: [{ livret: 'immortality', page: 5 }, { livret: 'base', page: 5 }],
  },
  {
    id: 'im-epique-paquets',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { immortality: true, epique: true },
    titre: { fr: 'Le deck de départ', en: 'The starting deck' },
    texte: {
      fr: 'Ranger les 2 cartes Dune, la Planète des Sables dans la boîte ; 2 Expérimentation les remplacent. 10 cartes, mélangées, face cachée à gauche du Dirigeant. Sa carte Contrôler l’Épice ne remplace rien : elle commence dans sa propre défausse.',
      en: 'Put both Dune, the Desert Planet cards back in the box; 2 Experimentation take their place. 10 cards, shuffled, face down to the left of the Leader. Your Control the Spice card replaces nothing: it starts in your own discard pile.',
    },
    sources: [{ livret: 'immortality', page: 12 }, { livret: 'immortality', page: 5 }, { livret: 'base', page: 5 }],
  },
  {
    id: 'base-eau',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: '1 eau', en: '1 water' },
    texte: {
      fr: 'À prendre à la banque.',
      en: 'Taken from the bank.',
    },
    sources: [{ livret: 'base', page: 5 }],
    notes: [NOTE_RABBAN, NOTE_YUNA, NOTE_YRKOON_EAU], // Lot v0.12
  },
  {
    id: 'base-couleurs',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: 'Une couleur', en: 'A color' },
    texte: {
      fr: 'Prendre tout le matériel de cette couleur.',
      en: 'Take every component in that color.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'base-agents',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: 'Les Agents', en: 'The Agents' },
    texte: {
      fr: '2 sur le Dirigeant. Le troisième, le Maître d’Armes, attend à côté du plateau.',
      en: '2 on the Leader. The third, the Swordmaster, waits next to the board.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'base-score-0',
    groupe: 'chacun',
    joueurs: [2, 3],
    titre: { fr: 'Le marqueur Score', en: 'The Score marker' },
    texte: {
      fr: 'Un disque sur la case 0.',
      en: 'A disc on space 0.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'base-score-1',
    groupe: 'chacun',
    joueurs: [4],
    si: { onze: false },
    titre: { fr: 'Le marqueur Score', en: 'The Score marker' },
    texte: {
      fr: 'Un disque sur la case 1 : à quatre, tout le monde part avec 1 point.',
      en: 'A disc on space 1: with four players, everyone starts with 1 point.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  // Lot v0.9
  {
    id: 'onze-score-0',
    groupe: 'chacun',
    joueurs: [4],
    si: { onze: true },
    titre: { fr: 'Le marqueur Score', en: 'The Score marker' },
    texte: {
      fr: 'Un disque sur la case 0, même à quatre : avec la variante, personne ne part avec 1 point.',
      en: 'A disc on space 0, even with four players: with the variant, nobody starts with 1 point.',
    },
    sources: [{ livret: 'immortality', page: 12 }],
  },
  {
    id: 'base-combat',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le marqueur Combat', en: 'The Combat marker' },
    texte: {
      fr: 'Sur la case 0 de la piste de Combat, le côté « +20 » caché.',
      en: 'On space 0 of the Combat track, with the “+20” side hidden.',
    },
    sources: [{ livret: 'base', page: 5 }, { livret: 'base', page: 11 }],
  },
  {
    id: 'base-influence',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: '4 cubes d’Influence', en: '4 Influence cubes' },
    texte: {
      fr: 'Un en bas de la piste de chaque Faction.',
      en: 'One at the bottom of each Faction’s track.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'base-garnison',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { epique: false },
    titre: { fr: '3 troupes en garnison', en: '3 troops in the garrison' },
    texte: {
      fr: '3 cubes dans le cercle du plateau le plus proche de soi.',
      en: '3 cubes in the circle on the board closest to you.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'epique-garnison',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { epique: true },
    titre: { fr: '5 troupes en garnison', en: '5 troops in the garrison' },
    texte: {
      fr: '5 cubes, au lieu de 3, dans le cercle du plateau le plus proche de soi.',
      en: '5 cubes, not 3, in the circle on the board closest to you.',
    },
    sources: [{ livret: 'ix', page: 10 }, { livret: 'base', page: 5 }],
  },
  {
    id: 'ix-cargo',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Le Cargo', en: 'The Freighter' },
    texte: {
      fr: 'Le disque de L’Avènement d’Ix, tout en bas de la piste d’Expédition.',
      en: 'The disc from Rise of Ix, at the very bottom of the Shipping track.',
    },
    sources: [{ livret: 'ix', page: 3 }],
  },
  {
    id: 'ix-cuirasses',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: '2 cuirassés', en: '2 dreadnoughts' },
    texte: {
      fr: 'Dans sa réserve, pas en garnison.',
      en: 'In your supply, not in the garrison.',
    },
    sources: [{ livret: 'ix', page: 3 }],
  },
  // Lot v0.9
  {
    id: 'im-jetons',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { immortality: true },
    titre: { fr: 'Les jetons Tleilaxu et Recherche', en: 'The Tleilaxu and research tokens' },
    texte: {
      fr: 'Les 2 disques d’Immortalité de sa couleur, sur le plateau Bene Tleilax : un au départ de chaque piste, sur son bord gauche.',
      en: 'The 2 Immortality discs in your color, on the Bene Tleilax board: one at the start of each track, along its left edge.',
    },
    sources: [{ livret: 'immortality', page: 4 }],
  },
  {
    id: 'im-atomiques',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { immortality: true },
    titre: { fr: 'Les Atomiques Familiaux', en: 'The Family Atomics' },
    texte: {
      fr: 'Un jeton dans sa réserve. Il ne sert qu’une fois par partie.',
      en: 'One token in your supply. It works only once per game.',
    },
    sources: [{ livret: 'immortality', page: 5 }, { livret: 'immortality', page: 12 }],
  },
  {
    id: 'base-reserve-perso',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: 'La réserve', en: 'The supply' },
    texte: {
      fr: 'Tout le reste devant soi, à la vue de tous.',
      en: 'Everything else in front of you, where all can see it.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'epique-intrigue',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { epique: true },
    titre: { fr: '1 carte Intrigue', en: '1 Intrigue card' },
    texte: {
      fr: 'À piocher et à garder secrète. Si le Vicomte Hundro Moritani est en jeu, sa capacité Renseignement ne sert qu’une fois toutes ces cartes piochées.',
      en: 'Drawn and kept secret. If Viscount Hundro Moritani is in play, his Intelligence ability comes only after all these draws.',
    },
    sources: [{ livret: 'ix', page: 10 }, { livret: 'base', page: 16 }],
  },
  {
    id: 'base-premier',
    groupe: 'fin',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le marqueur Premier Joueur', en: 'The First Player marker' },
    texte: {
      fr: 'Tirer au sort qui le prend.',
      en: 'Draw lots for who takes it.',
    },
    sources: [{ livret: 'base', page: 5 }],
  },
  {
    id: 'ix-tessia',
    groupe: 'fin',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Tessia Vernius, si elle est en jeu', en: 'Tessia Vernius, if in play' },
    texte: {
      fr: 'Sortir ses 4 jetons Fouineur et suivre sa carte. Sans Tessia, cocher et passer.',
      en: 'Take out her 4 Snooper tokens and follow her card. Without Tessia, check this off and move on.',
    },
    sources: [{ livret: 'ix', page: 2 }],
  },
  // Lot v0.8
  {
    id: 'ix-hundro',
    groupe: 'fin',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Le Vicomte Hundro Moritani, s’il est en jeu', en: 'Viscount Hundro Moritani, if in play' },
    texte: {
      fr: 'Regarder en secret les 2 premières cartes Intrigue du deck, en garder 1 et reposer l’autre dessus. Sans le Vicomte, cocher et passer.',
      en: 'Secretly look at the top 2 Intrigue cards, keep 1 and put the other back on top. Without the Viscount, check this off and move on.',
    },
    sources: [{ livret: 'ix', page: 10 }],
  },
  // Lot v0.11
  {
    id: 'bl-dirigeants',
    groupe: 'fin',
    joueurs: [2, 3, 4],
    si: { bloodlines: true, tech: false },
    titre: TITRE_DIRIGEANTS,
    texte: TEXTE_DIRIGEANTS,
    lignes: DIRIGEANTS,
    sources: [
      { livret: 'bloodlines', page: 12 },
      { livret: 'bloodlines', page: 2 },
      { livret: 'bloodlines', page: 3 },
      { livret: 'bloodlines', page: 8 },
    ],
  },
  {
    id: 'bl-tech-dirigeants',
    groupe: 'fin',
    joueurs: [2, 3, 4],
    si: { bloodlines: true, tech: true },
    titre: TITRE_DIRIGEANTS,
    texte: TEXTE_DIRIGEANTS,
    lignes: [
      ...DIRIGEANTS,
      {
        tete: { fr: 'Kota Odax d’Ix :', en: 'Kota Odax of Ix:' },
        fr: 'sous les 3 piles de Technologies, regarder en secret la dernière tuile de chacune ; une au choix va sur sa carte, face cachée, les autres restent en place.',
        en: 'under the 3 Tech stacks, secretly look at the last tile of each; one of your choice goes on her card, face down, and the others stay where they are.',
      },
    ],
    sources: [
      { livret: 'bloodlines', page: 12 },
      { livret: 'bloodlines', page: 2 },
      { livret: 'bloodlines', page: 3 },
      { livret: 'bloodlines', page: 8 },
      { livret: 'bloodlines', page: 6 },
    ],
  },
  {
    id: 'base-baron',
    groupe: 'fin',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le Baron Harkonnen, s’il est en jeu', en: 'Baron Harkonnen, if in play' },
    texte: {
      fr: 'Choisir en secret 2 de ses 4 jetons et les poser sur le Dirigeant, Faction cachée. Ranger les 2 autres sans les montrer. Sans le Baron, cocher et passer.',
      en: 'Secretly choose 2 of his 4 tokens and place them on the Leader, Faction side down. Put the other 2 away unseen. Without the Baron, check this off and move on.',
    },
    sources: [{ livret: 'base', page: 13 }, { livret: 'faq', page: 1 }],
  },
];

// Lot v0.8 — ce qui vaut pour une partie, pour toute ligne qui s'affiche : sans `joueurs`, elle vaut pour tous les
// nombres, sinon pour ceux qu'elle nomme ; et chaque axe de `si`, s'il y en a, a dans la partie la valeur dite.
export const vaut = ({ joueurs, si }, partie) => (joueurs === undefined || joueurs.includes(partie.joueurs))
  && Object.entries(si ?? {}).every(([axe, valeur]) => partie[axe] === valeur);

export const AXES = {
  boite: ['base'],
  ix: [false, true],
  epique: [false, true],
  immortality: [false, true], // Lot v0.9
  onze: [false, true],
  bloodlines: [false, true], // Lot v0.11
  tech: [false, true], // Lot v0.11
  joueurs: [2, 3, 4],
};

// La combinaison porte-t-elle exactement les axes, chacun avec une valeur connue ? Le jeu de base se joue à deux,
// trois ou quatre.
// Lot v0.7 — la Partie Épique ne se joue qu'avec Ix.
// Lot v0.9 — la variante à 11 points ne se joue qu'avec Immortalité, et pas en Partie Épique.
// Lot v0.11 — le Module Technologies ne se joue qu'avec Lignées ; Lignées se joue avec tout le reste.
export function permise(combinaison) {
  if (combinaison === null || typeof combinaison !== 'object') return false;
  const axes = Object.entries(AXES);
  return Object.keys(combinaison).length === axes.length
    && axes.every(([axe, valeurs]) => valeurs.includes(combinaison[axe]))
    && (combinaison.ix || !combinaison.epique)
    && (!combinaison.onze || (combinaison.immortality && !combinaison.epique))
    && (!combinaison.tech || combinaison.bloodlines); // Lot v0.11
}

// Les étapes d'une combinaison, dans l'ordre de DONNEES ; lève une exception si elle n'est pas permise.
export function miseEnPlace(combinaison) {
  if (!permise(combinaison)) throw new Error('combinaison non permise');
  return DONNEES.filter((donnee) => vaut(donnee, combinaison)); // Lot v0.8
}
