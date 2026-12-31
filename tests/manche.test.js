// Lot v0.6 — tests des données d'« Une manche » : leur forme, leurs sources et leurs dessins ; ce qui dépend du nombre de
// joueurs et la page de chaque geste, écrits en clair. Ces tests sont la seule garde de ces données.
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

test('manche : chaque texte est écrit dans les deux langues, à toute profondeur', () => {
  for (const [chemin, objet] of tous) {
    if ('fr' in objet || 'en' in objet) bilingue(objet, chemin);
  }
  // Les textes qui doivent être là.
  for (const p of PHASES) bilingue(p.nom, `${p.id}.nom`);
  for (const geste of gestes) {
    bilingue(geste.titre, 'titre d\'un geste');
    for (const ligne of geste.rangs ?? []) {
      bilingue(ligne.rang, geste.titre.fr);
      bilingue(ligne.prix, geste.titre.fr);
    }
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
  2: ['1re récompense', '2e récompense'],
  3: ['1re récompense', '2e récompense'],
  4: ['1re récompense', '2e récompense', '3e récompense'],
};
const EGALITES = {
  2: ['En tête : personne ne gagne, la 2e à chacun', 'En deuxième : rien'],
  3: ['En tête : personne ne gagne, la 2e à chacun', 'En deuxième : rien'],
  4: ['En tête : personne ne gagne, la 2e à chacun', 'En deuxième : la 3e à chacun', 'En troisième : rien'],
};
const APRES_EGALITE = { 2: null, 3: null, 4: 'À deux en tête, les deux autres se disputent la 3e.' };

test('manche : à deux, trois et quatre, la Maison Hagal, les récompenses et les égalités', () => {
  const sansInsecables = (texte) => texte.replace(/[\u00a0\u202f]/g, ' ');
  const [, recompenses, egalite] = phase('combat').blocs[0].gestes;
  for (const n of [2, 3, 4]) {
    assert.deepEqual(PHASES.filter((p) => p.hagal && vaut(p.hagal, n)).map((p) => p.id), HAGAL[n], `Hagal à ${n}`);
    assert.deepEqual(recompenses.rangs.filter((ligne) => vaut(ligne, n)).map((ligne) => sansInsecables(ligne.prix.fr)),
      RECOMPENSES[n], `récompenses à ${n}`);
    assert.deepEqual(egalite.rangs.filter((ligne) => vaut(ligne, n))
      .map((ligne) => sansInsecables(`${ligne.rang.fr} : ${ligne.prix.fr}`)), EGALITES[n], `égalités à ${n}`);
    const apres = egalite.apres && vaut(egalite.apres, n) ? sansInsecables(egalite.apres.fr) : null;
    assert.equal(apres, APRES_EGALITE[n], `après l'égalité à ${n}`);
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

test('manche : la page de chaque geste et celle de la Maison Hagal', () => {
  const lues = Object.fromEntries(PHASES.map((p) => [p.id, p.blocs.map((bloc) =>
    bloc.gestes.map((geste) => geste.sources.find(({ livret }) => livret === 'base').page))]));
  assert.deepEqual(lues, PAGES);
  for (const p of PHASES.filter((q) => q.hagal)) {
    assert.equal(p.hagal.page, 19, p.id);
    assert.deepEqual(p.hagal.sources, [{ livret: 'base', page: 19 }], p.id);
  }
});
