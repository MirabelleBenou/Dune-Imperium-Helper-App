// Lot v0.6 — tests des données d'« Une manche » : leur forme, leurs sources et leurs dessins ; ce qui dépend du nombre de
// joueurs, en français et en anglais, l'ordre des phases et les pages, écrits en clair. Ces tests sont la seule garde de ces données.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CASES } from '../js/aide.js';
import { PHASES, vaut } from '../js/manche.js';
import { LIVRETS } from '../js/regles.js';

const blocs = PHASES.flatMap((phase) => phase.blocs);
const gestes = blocs.flatMap((bloc) => bloc.gestes);
const phase = (id) => PHASES.find((p) => p.id === id);

// Chaque objet rencontré, à toute profondeur, avec son chemin.
function objets(valeur, chemin) {
  if (valeur === null || typeof valeur !== 'object') return [];
  return [[chemin, valeur], ...Object.entries(valeur).flatMap(([cle, v]) => objets(v, `${chemin}.${cle}`))];
}
const tous = PHASES.flatMap((p) => objets(p, p.id));

const bilingue = (texte, chemin) => {
  for (const langue of ['fr', 'en']) {
    assert.ok(typeof texte?.[langue] === 'string' && texte[langue].trim() !== '', `${chemin} : texte « ${langue} » vide`);
  }
};

test('manche : les phases ont des id uniques', () => {
  const ids = PHASES.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('manche : les phases sont dans l\'ordre d\'une manche, puis la fin de partie', () => {
  assert.deepEqual(PHASES.map((p) => p.id), ['debut', 'tours', 'combat', 'faiseurs', 'rappel', 'final']);
});

test('manche : chaque texte est écrit dans les deux langues, à toute profondeur', () => {
  for (const [chemin, objet] of tous) {
    if ('fr' in objet || 'en' in objet) bilingue(objet, chemin);
  }
  // Les textes qui doivent être là.
  for (const p of PHASES) {
    bilingue(p.nom, `${p.id}.nom`);
    if (p.hagal) assert.ok(p.hagal.lignes?.length > 0, `${p.id}.hagal : aucune ligne`);
    for (const ligne of [...(p.hagal?.lignes ?? []), ...(p.memo ?? [])]) bilingue(ligne, `${p.id} : une ligne`);
  }
  for (const geste of gestes) {
    bilingue(geste.titre, 'titre d\'un geste');
    for (const ligne of geste.rangs ?? []) {
      bilingue(ligne.rang, geste.titre.fr);
      bilingue(ligne.prix, geste.titre.fr);
    }
    if (geste.apres) assert.ok(Array.isArray(geste.apres) && geste.apres.length > 0, `${geste.titre.fr} : apres`);
    for (const ligne of geste.apres ?? []) bilingue(ligne, `${geste.titre.fr} : apres`);
  }
});

test('manche : chaque source cite une page d\'un livret, et chaque geste le livret de base', () => {
  const sources = tous.flatMap(([chemin, objet]) => (objet.sources ?? []).map((source) => [chemin, source]));
  assert.ok(sources.length > 0, 'aucune source lue');
  for (const [chemin, { livret, page }] of sources) {
    assert.ok(Object.hasOwn(LIVRETS, livret), `${chemin} : livret inconnu ${livret}`);
    assert.ok(Number.isInteger(page) && page >= 1 && page <= LIVRETS[livret].pages, `${chemin} : page ${page}`);
  }
  for (const geste of gestes) {
    assert.ok(geste.sources?.some(({ livret }) => livret === 'base'), `${geste.titre.fr} : sans source « base »`);
  }
});

test('manche : chaque lieu est une case du plateau, chaque dessin un <symbol> d\'index.html', () => {
  const cases = CASES.map(({ id }) => id);
  const lieux = gestes.flatMap((geste) => geste.lieux ?? []);
  assert.ok(lieux.length > 0, 'aucun lieu lu');
  assert.deepEqual(lieux.filter((id) => !cases.includes(id)), [], 'lieu inconnu');

  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const symboles = [...page.matchAll(/<symbol\b[^>]*?\sid="([^"]+)"/g)].map(([, id]) => id);
  const dessins = [
    ...PHASES.map((p) => `s-${p.sceau}`),
    ...blocs.filter((bloc) => bloc.nom).map((bloc) => `y-${bloc.symbole}`),
    ...gestes.flatMap((geste) => (geste.departage ?? []).map(({ symbole }) => `y-${symbole}`)),
  ];
  assert.deepEqual(dessins.filter((id) => !symboles.includes(id)), [], 'dessin sans <symbol>');
});

// Ce que l'écran montre selon le nombre de joueurs.
const HAGAL = { 2: ['tours', 'combat'], 3: [], 4: [] };
const RECOMPENSES = {
  fr: {
    2: ['1re récompense', '2e récompense'],
    3: ['1re récompense', '2e récompense'],
    4: ['1re récompense', '2e récompense', '3e récompense'],
  },
  en: {
    2: ['1st reward', '2nd reward'],
    3: ['1st reward', '2nd reward'],
    4: ['1st reward', '2nd reward', '3rd reward'],
  },
};
// « rang → prix »
const EGALITES_FR = {
  peu: ['En tête → personne ne gagne, la 2e à chaque ex æquo', 'En deuxième → rien'],
  quatre: ['En tête → personne ne gagne, la 2e à chaque ex æquo', 'En deuxième → la 3e à chaque ex æquo', 'En troisième → rien'],
};
const EGALITES_EN = {
  peu: ['For first → no one wins, the 2nd to each tied player', 'For second → nothing'],
  quatre: [
    'For first → no one wins, the 2nd to each tied player',
    'For second → the 3rd to each tied player',
    'For third → nothing',
  ],
};
const EGALITES = {
  fr: { 2: EGALITES_FR.peu, 3: EGALITES_FR.peu, 4: EGALITES_FR.quatre },
  en: { 2: EGALITES_EN.peu, 3: EGALITES_EN.peu, 4: EGALITES_EN.quatre },
};
const APRES_EGALITE = {
  fr: {
    2: ['Si deux sont en tête, personne d’autre ne reçoit rien.'],
    3: ['Si deux sont en tête, personne d’autre ne reçoit rien.'],
    4: ['Si deux sont en tête, la 3e se joue entre les deux autres.'],
  },
  en: {
    2: ['If two share the lead, no one else receives anything.'],
    3: ['If two share the lead, no one else receives anything.'],
    4: ['If two share the lead, the 3rd is still open to the other two.'],
  },
};

test('manche : à deux, trois et quatre, la Maison Hagal, les récompenses et les égalités, dans les deux langues', () => {
  const sansInsecables = (texte) => texte.replace(/[\u00a0\u202f]/g, ' ');
  const [, recompenses, egalite] = phase('combat').blocs[0].gestes;
  for (const n of [2, 3, 4]) {
    const siennes = (lignes) => lignes.filter((ligne) => vaut(ligne, n));
    assert.deepEqual(PHASES.filter((p) => p.hagal && vaut(p.hagal, n)).map((p) => p.id), HAGAL[n], `Hagal à ${n}`);
    for (const langue of ['fr', 'en']) {
      assert.deepEqual(siennes(recompenses.rangs).map((ligne) => sansInsecables(ligne.prix[langue])),
        RECOMPENSES[langue][n], `récompenses à ${n}, ${langue}`);
      assert.deepEqual(siennes(egalite.rangs).map((ligne) => sansInsecables(`${ligne.rang[langue]} → ${ligne.prix[langue]}`)),
        EGALITES[langue][n], `égalités à ${n}, ${langue}`);
      assert.deepEqual(siennes(egalite.apres).map((ligne) => sansInsecables(ligne[langue])),
        APRES_EGALITE[langue][n], `après l'égalité à ${n}, ${langue}`);
    }
  }
});

// La page du livret de base de chaque geste, phase par phase et bloc par bloc.
const PAGES = {
  debut: [[8, 10, 8]],
  tours: [[9, 9, 9, 10], [11, 11, 11, 11]],
  combat: [[12, 12, 12, 12]],
  faiseurs: [[13]],
  rappel: [[13, 13, 13]],
  final: [[13, 13, 13]],
};
// La page que dit l'en-tête de chaque phase, puis celle de chaque tour.
const PAGES_PHASES = { debut: 8, tours: 8, combat: 12, faiseurs: 13, rappel: 13, final: 13 };
const PAGES_TOURS = [9, 11];

test('manche : la page de chaque geste et celle de la Maison Hagal', () => {
  const lues = Object.fromEntries(PHASES.map((p) => [p.id, p.blocs.map((bloc) =>
    bloc.gestes.map((geste) => geste.sources.find(({ livret }) => livret === 'base').page))]));
  assert.deepEqual(lues, PAGES);
  // « Rappelez Agents et Mentat » cite deux pages : la première est celle qui s'affiche.
  assert.deepEqual(phase('rappel').blocs[0].gestes[1].sources,
    [{ livret: 'base', page: 13 }, { livret: 'base', page: 16 }]);
  for (const p of PHASES.filter((q) => q.hagal)) {
    assert.equal(p.hagal.page, 19, p.id);
    assert.deepEqual(p.hagal.sources, [{ livret: 'base', page: 19 }], p.id);
  }
});

test('manche : la page de chaque phase et de chaque tour', () => {
  assert.deepEqual(Object.fromEntries(PHASES.map((p) => [p.id, p.page])), PAGES_PHASES);
  assert.deepEqual(phase('tours').blocs.map((bloc) => bloc.page), PAGES_TOURS);
});
