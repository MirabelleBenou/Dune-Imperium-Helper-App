// Lot banc-v1 — les règles d'un jeu fictif (des lanternes dans un verger ou au bord d'une rivière), pour
// éprouver les instruments du banc. Deux boîtes de base, une extension, de deux à quatre joueurs.

export const LIVRETS = {
  verger: { pages: 8 },
  brumes: { pages: 4 },
};

export const DONNEES = [
  {
    id: 'plateau-verger',
    texte: { fr: 'Posez le plateau du verger au milieu de la table.', en: 'Place the orchard board in the middle of the table.' },
    sources: [{ livret: 'verger', page: 2 }],
  },
  {
    id: 'plateau-riviere',
    texte: { fr: 'Posez le plateau de la rivière au milieu de la table.', en: 'Place the river board in the middle of the table.' },
    sources: [{ livret: 'verger', page: 3 }],
  },
  {
    id: 'paniers',
    texte: { fr: 'Chaque joueur prend un panier.', en: 'Each player takes a basket.' },
    sources: [{ livret: 'verger', page: 4 }],
  },
  {
    id: 'graines-a-deux',
    texte: { fr: 'À deux joueurs, retirez les graines bleues.', en: 'With two players, remove the blue seeds.' },
    sources: [{ livret: 'verger', page: 5 }],
  },
  {
    id: 'brouillard',
    texte: { fr: 'Posez les trois lanternes voilées près du plateau.', en: 'Place the three veiled lanterns next to the board.' },
    sources: [{ livret: 'brumes', page: 1 }],
  },
  {
    id: 'premier-joueur',
    texte: { fr: 'Choisissez qui commence comme vous voulez.', en: 'Choose who goes first however you like.' },
    nonPrecise: true,
  },
];

export const AXES = {
  boite: ['verger', 'riviere'],
  brumes: [false, true],
  joueurs: [2, 3, 4],
};

// L'extension des brumes ne se joue qu'avec la boîte du verger.
export function permise(c) {
  return AXES.boite.includes(c.boite) && AXES.brumes.includes(c.brumes) && AXES.joueurs.includes(c.joueurs)
    && !(c.brumes && c.boite === 'riviere');
}

export function miseEnPlace(c) {
  if (!permise(c)) throw new Error('combinaison non permise');
  const ids = [`plateau-${c.boite}`, 'paniers'];
  if (c.joueurs === 2) ids.push('graines-a-deux');
  if (c.brumes) ids.push('brouillard');
  ids.push('premier-joueur');
  return ids.map((id) => DONNEES.find((donnee) => donnee.id === id));
}
