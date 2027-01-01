// Lot v0.1 — les règles : les livrets, les étapes de mise en place avec leurs sources, les combinaisons permises.
// Ce module s'importe dans Node : ni DOM, ni stockage.

// Le nombre de pages de chaque livret : « base », le livret du jeu de base ; « faq », la foire aux questions.
// Lot v0.7 — « ix », le livret de l'extension L'Avènement d'Ix.
export const LIVRETS = {
  base: { pages: 20 },
  faq: { pages: 4 },
  ix: { pages: 12 },
};

// Une étape par donnée, dans l'ordre où l'on installe la table. `joueurs` : les nombres de joueurs concernés ;
// `pile` : la composition d'une pile, de haut en bas ; `sources` : le livret et la page.
// Lot v0.7 — `si` : ce que la combinaison doit porter, axe par axe, pour que l'étape soit là ; sans `si`, elle est là
// quelles que soient les boîtes. La première source est celle que montre l'écran.
// Lot v0.8 — `joueurs` et `si` se lisent par vaut(), ici comme dans l'aide de jeu.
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
    si: { ix: false },
    titre: { fr: 'Le deck Conflit', en: 'The Conflict Deck' },
    texte: {
      fr: 'Mélanger chaque niveau à part, puis empiler face cachée, de haut en bas comme ci-dessous. Ranger les cartes en trop sans les regarder.',
      en: 'Shuffle each level separately, then stack face down, top to bottom as below. Put the spare cards away without looking.',
    },
    pile: [{ cartes: 1, niveau: 'I' }, { cartes: 5, niveau: 'II' }, { cartes: 4, niveau: 'III' }],
    sources: [{ livret: 'base', page: 4 }],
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
  {
    id: 'ix-technologies',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Les 18 tuiles Technologie', en: 'The 18 Tech tiles' },
    texte: {
      fr: 'Mélangées face cachée, en 3 piles de 6 sur les 3 emplacements vides, à droite du plateau Ix. Retourner la première de chaque pile.',
      en: 'Shuffled face down, in 3 stacks of 6 on the 3 empty spots, on the right of the Ix board. Turn the top one of each stack face up.',
    },
    sources: [{ livret: 'ix', page: 3 }],
  },
  {
    id: 'base-intrigues',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { ix: false },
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
    si: { ix: false },
    titre: { fr: 'Le deck Imperium et sa Rangée', en: 'The Imperium Deck and Row' },
    texte: {
      fr: 'Mélanger le deck, le poser face cachée, puis en aligner 5 cartes face visible.',
      en: 'Shuffle the deck, set it face down, then line up 5 of its cards face up.',
    },
    sources: [{ livret: 'base', page: 4 }],
  },
  {
    id: 'ix-intrigues',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Le deck Intrigue', en: 'The Intrigue Deck' },
    texte: {
      fr: 'Avec les 17 cartes de L’Avènement d’Ix. Mélangé, face cachée.',
      en: 'With the 17 cards from Rise of Ix. Shuffled, face down.',
    },
    sources: [{ livret: 'ix', page: 3 }, { livret: 'base', page: 4 }],
  },
  {
    id: 'ix-imperium',
    groupe: 'bord',
    joueurs: [2, 3, 4],
    si: { ix: true },
    titre: { fr: 'Le deck Imperium et sa Rangée', en: 'The Imperium Deck and Row' },
    texte: {
      fr: 'Ajouter d’abord les 35 cartes de L’Avènement d’Ix ; les cartes Contrôler l’Épice n’en font pas partie. Mélanger le deck, le poser face cachée, puis en aligner 5 cartes face visible.',
      en: 'Add the 35 cards from Rise of Ix first; the Control the Spice cards are not among them. Shuffle the deck, set it face down, then line up 5 of its cards face up.',
    },
    sources: [{ livret: 'ix', page: 3 }, { livret: 'ix', page: 2 }, { livret: 'base', page: 4 }],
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
  },
  {
    id: 'base-chefs',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { ix: false },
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
    si: { ix: true },
    titre: { fr: 'Un Dirigeant', en: 'A Leader' },
    texte: {
      fr: 'Au choix ou au hasard, parmi ceux des deux boîtes. Pour une première partie, en prendre un à une seule icône.',
      en: 'Chosen or drawn at random, from both boxes. For a first game, take one with a single icon.',
    },
    sources: [{ livret: 'ix', page: 3 }, { livret: 'base', page: 4 }],
  },
  {
    id: 'base-paquets',
    groupe: 'chacun',
    joueurs: [2, 3, 4],
    si: { epique: false },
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
    si: { epique: true },
    titre: { fr: 'Le deck de départ', en: 'The starting deck' },
    texte: {
      fr: 'Remplacer 1 carte Dune, la Planète des Sables par la carte Contrôler l’Épice. 10 cartes, mélangées, face cachée à gauche du Dirigeant.',
      en: 'Swap 1 Dune, the Desert Planet card for the Control the Spice card. 10 cards, shuffled, face down to the left of the Leader.',
    },
    sources: [{ livret: 'ix', page: 10 }, { livret: 'base', page: 5 }],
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
  joueurs: [2, 3, 4],
};

// La combinaison porte-t-elle exactement les axes, chacun avec une valeur connue ? Le jeu de base se joue à deux,
// trois ou quatre.
// Lot v0.7 — la Partie Épique ne se joue qu'avec Ix.
export function permise(combinaison) {
  if (combinaison === null || typeof combinaison !== 'object') return false;
  const axes = Object.entries(AXES);
  return Object.keys(combinaison).length === axes.length
    && axes.every(([axe, valeurs]) => valeurs.includes(combinaison[axe]))
    && (combinaison.ix || !combinaison.epique);
}

// Les étapes d'une combinaison, dans l'ordre de DONNEES ; lève une exception si elle n'est pas permise.
export function miseEnPlace(combinaison) {
  if (!permise(combinaison)) throw new Error('combinaison non permise');
  return DONNEES.filter((donnee) => vaut(donnee, combinaison)); // Lot v0.8
}
