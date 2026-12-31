// Lot v0.1 — les règles : les livrets, les étapes de mise en place avec leurs sources, les combinaisons permises.
// Ce module s'importe dans Node : ni DOM, ni stockage.

// Le nombre de pages de chaque livret : « base », le livret du jeu de base ; « faq », la foire aux questions.
export const LIVRETS = {
  base: { pages: 20 },
  faq: { pages: 4 },
};

// Une étape par donnée, dans l'ordre où l'on installe la table. `joueurs` : les nombres de joueurs concernés ;
// `pile` : la composition d'une pile, de haut en bas ; `sources` : le livret et la page.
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
  {
    id: 'base-conflits',
    groupe: 'plateau',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le deck Conflit', en: 'The Conflict Deck' },
    texte: {
      fr: 'Mélanger chaque niveau à part, puis empiler face cachée, de haut en bas comme ci-dessous. Ranger les cartes en trop sans les regarder.',
      en: 'Shuffle each level separately, then stack face down, top to bottom as below. Put the spare cards away without looking.',
    },
    pile: [{ cartes: 1, niveau: 'I' }, { cartes: 5, niveau: 'II' }, { cartes: 4, niveau: 'III' }],
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'base-intrigues',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le deck Intrigue', en: 'The Intrigue Deck' },
    texte: {
      fr: 'Mélangé, face cachée.',
      en: 'Shuffled, face down.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'base-imperium',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le deck Imperium et sa Rangée', en: 'The Imperium Deck and Row' },
    texte: {
      fr: 'Mélanger le deck, le poser face cachée, puis en aligner 5 cartes face visible.',
      en: 'Shuffle the deck, set it face down, then line up 5 of its cards face up.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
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
  {
    id: 'hagal-couleur',
    groupe: 'hagal',
    joueurs: [2],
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
    titre: { fr: 'Le deck Maison Hagal', en: 'The House Hagal deck' },
    texte: {
      fr: 'Retirer les 3 cartes Arrakeen marquées « 1J » dans le coin. Mélanger les autres et les poser près de sa réserve.',
      en: 'Take out the 3 Arrakeen cards marked “1P” in the corner. Shuffle the rest and set them near its supply.',
    },
    sources: [{ livret: 'base', page: 19 }],
  },
  {
    id: 'base-chefs',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: 'Un Dirigeant', en: 'A Leader' },
    texte: {
      fr: 'Au choix ou au hasard. Pour une première partie, en prendre un à une seule icône.',
      en: 'Chosen or drawn at random. For a first game, take one with a single icon.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'base-paquets',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    titre: { fr: 'Le deck de départ', en: 'The starting deck' },
    texte: {
      fr: '10 cartes, mélangées, face cachée à gauche du Dirigeant.',
      en: '10 cards, shuffled, face down to the left of the Leader.',
    },
    sources: [{ livret: 'base', page: 5 }],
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
    titre: { fr: 'Le marqueur Score', en: 'The Score marker' },
    texte: {
      fr: 'Un disque sur la case 1 : à quatre, tout le monde part avec 1 point.',
      en: 'A disc on space 1: with four players, everyone starts with 1 point.',
    },
    sources: [{ livret: 'base', page: 5 }],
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
    titre: { fr: '3 troupes en garnison', en: '3 troops in the garrison' },
    texte: {
      fr: '3 cubes dans le cercle du plateau le plus proche de soi.',
      en: '3 cubes in the circle on the board closest to you.',
    },
    sources: [{ livret: 'base', page: 5 }],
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

export const AXES = {
  boite: ['base'],
  joueurs: [2, 3, 4],
};

// La combinaison porte-t-elle exactement les axes, chacun avec une valeur connue ? Le jeu de base se joue à deux,
// trois ou quatre : aucune autre restriction.
export function permise(combinaison) {
  if (combinaison === null || typeof combinaison !== 'object') return false;
  const axes = Object.entries(AXES);
  return Object.keys(combinaison).length === axes.length
    && axes.every(([axe, valeurs]) => valeurs.includes(combinaison[axe]));
}

// Les étapes d'une combinaison, dans l'ordre de DONNEES ; lève une exception si elle n'est pas permise.
export function miseEnPlace(combinaison) {
  if (!permise(combinaison)) throw new Error('combinaison non permise');
  return DONNEES.filter((donnee) => donnee.joueurs.includes(combinaison.joueurs));
}
