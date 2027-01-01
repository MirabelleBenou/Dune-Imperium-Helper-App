// Lot v0.1 — tests des règles : les combinaisons permises, le refus des autres, ce que chaque mise en place contient.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AXES, DONNEES, LIVRETS, miseEnPlace, permise, vaut } from '../js/regles.js';

// Lot v0.7 — une combinaison : sans extension, sauf ce que l'on dit.
const base = (joueurs, reste = {}) => (
  { boite: 'base', ix: false, epique: false, immortality: false, onze: false, joueurs, ...reste });
// Lot v0.9 — la même, sans l'un de ses axes.
const sans = (axe) => Object.fromEntries(Object.entries(base(3)).filter(([nom]) => nom !== axe));
const ids = (joueurs) => miseEnPlace(base(joueurs)).map((etape) => etape.id);

const REFUSEES = [
  ['un joueur', base(1)],
  ['cinq joueurs', base(5)],
  ['un nombre en texte', base('3')],
  ['une boîte inconnue', base(3, { boite: 'autre' })],
  ['sans boîte', sans('boite')],
  ['sans joueurs', sans('joueurs')],
  // Lot v0.7
  ['sans Ix dit', sans('ix')],
  ['sans Partie Épique dite', sans('epique')],
  // Lot v0.9
  ['sans Immortalité dite', sans('immortality')],
  ['sans variante dite', sans('onze')],
  ['Immortalité en texte', base(3, { immortality: 'oui' })],
  ['la variante en nombre', base(3, { immortality: true, onze: 1 })],
  ['la variante sans Immortalité, à deux', base(2, { onze: true })],
  ['la variante sans Immortalité, à trois', base(3, { onze: true })],
  ['la variante sans Immortalité, à quatre', base(4, { ix: true, onze: true })],
  ['la variante en Partie Épique, à deux', base(2, { ix: true, epique: true, immortality: true, onze: true })],
  ['la variante en Partie Épique, à trois', base(3, { ix: true, epique: true, immortality: true, onze: true })],
  ['la variante en Partie Épique, à quatre', base(4, { ix: true, epique: true, immortality: true, onze: true })],
  ['la Partie Épique avec Immortalité mais sans Ix', base(3, { epique: true, immortality: true })],
  ['Ix en texte', base(3, { ix: 'oui' })],
  ['la Partie Épique en nombre', base(3, { ix: true, epique: 1 })],
  ['la Partie Épique sans Ix, à deux', base(2, { epique: true })],
  ['la Partie Épique sans Ix, à trois', base(3, { epique: true })],
  ['la Partie Épique sans Ix, à quatre', base(4, { epique: true })],
  ['un axe de trop', { ...base(3), extension: 'autre' }],
  ['vide', {}],
  ['null', null],
  ['rien', undefined],
];

// Lot v0.7 — les combinaisons permises et, pour chacune, ses étapes : [nom, boîtes et variante, joueurs, les id].
// Lot v0.9 — vingt-quatre, avec Immortalité et sa variante à 11 points.
const COMBINAISONS = [
  ['jeu de base à 2', {}, 2, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    hagal-couleur hagal-deck base-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat
    base-influence base-garnison base-reserve-perso base-premier base-baron`],
  ['jeu de base à 3', {}, 3, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    base-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison base-reserve-perso base-premier base-baron`],
  ['jeu de base à 4', {}, 4, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    base-chefs base-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence
    base-garnison base-reserve-perso base-premier base-baron`],
  ['avec Ix à 2', { ix: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-hagal-couleur ix-hagal-deck ix-chefs base-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['avec Ix à 3', { ix: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs base-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia
    ix-hundro base-baron`],
  ['avec Ix à 4', { ix: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs base-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia
    ix-hundro base-baron`],
  ['Partie Épique à 2', { ix: true, epique: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-hagal-couleur ix-hagal-deck ix-chefs epique-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo ix-cuirasses
    base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique à 3', { ix: true, epique: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs epique-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue
    base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique à 4', { ix: true, epique: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs epique-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue
    base-premier ix-tessia ix-hundro base-baron`],
  ['avec Immortalité à 2', { immortality: true }, 2, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee hagal-couleur hagal-deck base-chefs im-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso
    base-premier base-baron`],
  ['avec Immortalité à 3', { immortality: true }, 3, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['avec Immortalité à 4', { immortality: true }, 4, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['Immortalité, 11 points à 2', { immortality: true, onze: true }, 2, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee hagal-couleur hagal-deck base-chefs im-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso
    base-premier base-baron`],
  ['Immortalité, 11 points à 3', { immortality: true, onze: true }, 3, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['Immortalité, 11 points à 4', { immortality: true, onze: true }, 4, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents onze-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['Ix et Immortalité à 2', { ix: true, immortality: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck
    ix-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité à 3', { ix: true, immortality: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité à 4', { ix: true, immortality: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents base-score-1 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité, 11 points à 2', { ix: true, immortality: true, onze: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck
    ix-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité, 11 points à 3', { ix: true, immortality: true, onze: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité, 11 points à 4', { ix: true, immortality: true, onze: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents onze-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique et Immortalité à 2', { ix: true, epique: true, immortality: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck
    ix-chefs im-epique-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    epique-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier
    ix-tessia ix-hundro base-baron`],
  ['Partie Épique et Immortalité à 3', { ix: true, epique: true, immortality: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-epique-paquets
    base-eau base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo
    ix-cuirasses im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro
    base-baron`],
  ['Partie Épique et Immortalité à 4', { ix: true, epique: true, immortality: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-epique-paquets
    base-eau base-couleurs base-agents base-score-1 base-combat base-influence epique-garnison ix-cargo
    ix-cuirasses im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro
    base-baron`],
].map(([nom, reste, joueurs, liste]) => ({ nom, combinaison: base(joueurs, reste), ids: liste.trim().split(/\s+/) }));

test('les axes : la boîte de base, Ix, la Partie Épique, Immortalité, la variante à 11 points, deux à quatre joueurs', () => {
  assert.deepEqual(AXES, {
    boite: ['base'], ix: [false, true], epique: [false, true], immortality: [false, true], onze: [false, true], joueurs: [2, 3, 4],
  });
});

test('vingt-quatre combinaisons sont permises : la Partie Épique demande Ix, la variante Immortalité, et elles s\'excluent', () => {
  assert.equal(COMBINAISONS.length, 24);
  for (const { nom, combinaison } of COMBINAISONS) assert.equal(permise(combinaison), true, nom);
  const deux = [false, true];
  const toutes = deux.flatMap((ix) => deux.flatMap((epique) => deux.flatMap((immortality) => deux
    .flatMap((onze) => [2, 3, 4].map((joueurs) => base(joueurs, { ix, epique, immortality, onze }))))));
  assert.equal(toutes.length, 48);
  assert.equal(toutes.filter(permise).length, 24);
});

test('chacune des vingt-quatre combinaisons a ses étapes, dans l\'ordre de la table', () => {
  for (const { nom, combinaison, ids: attendus } of COMBINAISONS) {
    assert.deepEqual(miseEnPlace(combinaison).map((etape) => etape.id), attendus, nom);
  }
});

// Les étapes d'une même place : sans extension, puis ce qui la remplace.
const REMPLACEMENTS = [
  ['base-conflits', 'ix-conflits', 'epique-conflits'],
  ['base-intrigues', 'ix-intrigues', 'im-intrigues', 'ix-im-intrigues'],
  ['base-imperium', 'ix-imperium', 'im-imperium', 'ix-im-imperium'],
  ['hagal-couleur', 'ix-hagal-couleur'],
  ['hagal-deck', 'ix-hagal-deck'],
  ['base-chefs', 'ix-chefs'],
  ['base-paquets', 'epique-paquets', 'im-paquets', 'im-epique-paquets'],
  ['base-garnison', 'epique-garnison'],
  ['base-score-0', 'base-score-1', 'onze-score-0'],
];

test('une étape et ce qui la remplace : jamais les deux, jamais aucune', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    const presentes = miseEnPlace(combinaison).map((etape) => etape.id);
    for (const famille of REMPLACEMENTS) {
      // La Maison Hagal n'est là qu'à deux.
      const attendu = famille[0].startsWith('hagal') && combinaison.joueurs !== 2 ? 0 : 1;
      assert.equal(famille.filter((id) => presentes.includes(id)).length, attendu, `${nom} : ${famille.join(', ')}`);
    }
  }
});

test('le deck Conflit : 1, 5 et 4 cartes ; en Partie Épique, 5 de niveau II et 5 de niveau III', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    const piles = miseEnPlace(combinaison).filter((etape) => etape.pile).map((etape) => etape.pile);
    const attendue = combinaison.epique
      ? [{ cartes: 5, niveau: 'II' }, { cartes: 5, niveau: 'III' }]
      : [{ cartes: 1, niveau: 'I' }, { cartes: 5, niveau: 'II' }, { cartes: 4, niveau: 'III' }];
    assert.deepEqual(piles, [attendue], nom);
  }
});

// La page qu'ouvre le lien d'une étape d'extension ; les autres « ix- » sont à la page 3.
const PAGES_IX = { 'ix-tessia': 2, 'ix-hagal-couleur': 8, 'ix-hagal-deck': 8, 'ix-hundro': 10 };
// Lot v0.9 — les étapes d'Immortalité, et la page de son livret.
const PAGES_IMMORTALITE = {
  'im-station': 5, 'im-intrigues': 5, 'im-paquets': 5, 'im-atomiques': 5,
  'im-imperium': 4, 'im-plateau': 4, 'im-rangee': 4, 'im-jetons': 4,
  'im-epique-paquets': 12, 'onze-score-0': 12,
};

test('la première source : le livret de l\'extension, à sa page, pour une étape d\'extension ; le livret de base pour les autres', () => {
  for (const id of Object.keys(PAGES_IMMORTALITE)) assert.ok(DONNEES.some((donnee) => donnee.id === id), id);
  for (const { id, sources: [premiere] } of DONNEES) {
    if (id.startsWith('ix-')) assert.deepEqual(premiere, { livret: 'ix', page: PAGES_IX[id] ?? 3 }, id);
    else if (id.startsWith('epique-')) assert.deepEqual(premiere, { livret: 'ix', page: 10 }, id);
    else if (id in PAGES_IMMORTALITE) assert.deepEqual(premiere, { livret: 'immortality', page: PAGES_IMMORTALITE[id] }, id);
    else assert.equal(premiere.livret, 'base', id);
  }
});

// Lot v0.9 — les huit étapes des decks Intrigue et Imperium, composées : leur texte, les cartes que chaque boîte ajoute
// ([nombre, boîte en français, en anglais]) et leurs sources, écrits en clair.
const COMPOSEES = {
  'base-intrigues': {
    fr: 'Mélangé, face cachée.',
    en: 'Shuffled, face down.',
    ajouts: null,
    sources: 'base:4',
  },
  'ix-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix']],
    sources: 'ix:3 base:4',
  },
  'im-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[15, 'Immortalité', 'Immortality']],
    sources: 'immortality:5 base:4',
  },
  'ix-im-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix'], [15, 'Immortalité', 'Immortality']],
    sources: 'ix:3 immortality:5 base:4',
  },
  'base-imperium': {
    fr: 'Mélanger le deck, le poser face cachée, puis en aligner 5 cartes face visible.',
    en: 'Shuffle the deck, set it face down, then line up 5 of its cards face up.',
    ajouts: null,
    sources: 'base:4',
  },
  'ix-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix']],
    sources: 'ix:3 ix:2 base:4',
  },
  'im-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[30, 'Immortalité', 'Immortality']],
    sources: 'immortality:4 immortality:3 immortality:8 base:4',
  },
  'ix-im-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix'], [30, 'Immortalité', 'Immortality']],
    sources: 'ix:3 ix:2 immortality:4 immortality:3 immortality:8 base:4',
  },
};

// Lot v0.10 — le titre de chaque deck ; les huit étapes sont au bord du plateau.
const TITRES_COMPOSES = {
  intrigues: { fr: 'Le deck Intrigue', en: 'The Intrigue Deck' },
  imperium: { fr: 'Le deck Imperium et sa Rangée', en: 'The Imperium Deck and Row' },
};

test('les decks composés : le titre et le groupe de chacune des huit étapes', () => {
  for (const id of Object.keys(COMPOSEES)) {
    const etape = DONNEES.find((donnee) => donnee.id === id);
    assert.deepEqual([etape.titre, etape.groupe], [TITRES_COMPOSES[id.split('-').at(-1)], 'bord'], id);
  }
});

test('les decks composés : le texte, les cartes ajoutées et les sources de chacune des huit étapes', () => {
  for (const [id, attendu] of Object.entries(COMPOSEES)) {
    const etape = DONNEES.find((donnee) => donnee.id === id);
    assert.ok(etape, id);
    assert.deepEqual(etape.texte, { fr: attendu.fr, en: attendu.en }, id);
    assert.deepEqual(etape.ajouts?.map(({ cartes, boite }) => [cartes, boite.fr, boite.en]) ?? null, attendu.ajouts, id);
    assert.equal(etape.sources.map(({ livret, page }) => `${livret}:${page}`).join(' '), attendu.sources, id);
    const prefixes = id.split('-').slice(0, -1);
    assert.deepEqual(etape.si, { ix: prefixes.includes('ix'), immortality: prefixes.includes('im') }, id);
  }
});

test('les notes : la Maison Hagal seule en porte, avec Immortalité, aux pages 13 et 3 de son livret', () => {
  const notees = DONNEES.filter((donnee) => donnee.notes);
  assert.deepEqual(notees.map(({ id }) => id), ['hagal-deck', 'ix-hagal-deck']);
  for (const { id, notes } of notees) {
    assert.equal(notes.length, 1, id);
    const [note] = notes;
    assert.ok(note.fr.trim() && note.en.trim(), id);
    assert.deepEqual(note.sources, [{ livret: 'immortality', page: 13 }, { livret: 'immortality', page: 3 }], id);
    assert.equal(vaut(note, base(2, { immortality: true })), true, id);
    assert.equal(vaut(note, base(2)), false, id);
  }
});

test('toute autre combinaison est refusée, et sa mise en place lève une exception', () => {
  for (const [nom, combinaison] of REFUSEES) {
    assert.equal(permise(combinaison), false, nom);
    assert.throws(() => miseEnPlace(combinaison), nom);
  }
});

test('une mise en place garde l\'ordre des données et ne prend que les étapes de ce nombre de joueurs et de ces boîtes', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    assert.deepEqual(miseEnPlace(combinaison), DONNEES.filter((donnee) => donnee.joueurs.includes(combinaison.joueurs)
      && Object.entries(donnee.si ?? {}).every(([axe, valeur]) => combinaison[axe] === valeur)), nom);
  }
});

// Lot v0.8
test('vaut : les nombres de joueurs nommés, et chaque axe de `si`', () => {
  const partie = { boite: 'base', ix: true, epique: false, joueurs: 3 };
  const CAS = [
    [{}, true],
    [{ joueurs: [2, 3] }, true],
    [{ joueurs: [4] }, false],
    [{ joueurs: [] }, false],
    [{ si: {} }, true],
    [{ si: { ix: true } }, true],
    [{ si: { ix: false } }, false],
    [{ si: { ix: true, epique: false } }, true],
    [{ si: { ix: true, epique: true } }, false],
    [{ si: { ix: true }, joueurs: [2] }, false],
    [{ si: { ix: false }, joueurs: [3] }, false],
    [{ si: { ix: true }, joueurs: [3] }, true],
  ];
  for (const [ligne, attendu] of CAS) assert.equal(vaut(ligne, partie), attendu, JSON.stringify(ligne));
});

test('la Maison Hagal n\'est là qu\'à deux', () => {
  const hagal = ['hagal-couleur', 'hagal-deck'];
  assert.deepEqual(ids(2).filter((id) => hagal.includes(id)), hagal);
  for (const joueurs of [3, 4]) assert.ok(!ids(joueurs).some((id) => hagal.includes(id)), `${joueurs} joueurs`);
});

test('le marqueur Score part de 0 à deux et trois, de 1 à quatre', () => {
  const score = (joueurs) => ids(joueurs).filter((id) => id.startsWith('base-score'));
  assert.deepEqual([score(2), score(3), score(4)], [['base-score-0'], ['base-score-0'], ['base-score-1']]);
  // Lot v0.9 — avec la variante, 0 à quatre aussi.
  const onze = (joueurs) => miseEnPlace(base(joueurs, { immortality: true, onze: true }))
    .map(({ id }) => id).filter((id) => id.includes('score'));
  assert.deepEqual([onze(2), onze(3), onze(4)], [['base-score-0'], ['base-score-0'], ['onze-score-0']]);
});

test('chaque étape a un titre et un texte dans les deux langues, et des pages qui existent', () => {
  for (const { id, titre, texte, sources } of DONNEES) {
    for (const langue of ['fr', 'en']) assert.ok(titre[langue]?.trim() && texte[langue]?.trim(), `${id} (${langue})`);
    assert.ok(sources.length > 0, id);
    for (const { livret, page } of sources) assert.ok(page >= 1 && page <= LIVRETS[livret].pages, id);
  }
});
