// Lot v0.1 — tests des règles : les combinaisons permises, le refus des autres, ce que chaque mise en place contient.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AXES, DONNEES, LIVRETS, miseEnPlace, permise } from '../js/regles.js';

const base = (joueurs) => ({ boite: 'base', joueurs });
const ids = (joueurs) => miseEnPlace(base(joueurs)).map((etape) => etape.id);

const REFUSEES = [
  ['un joueur', base(1)],
  ['cinq joueurs', base(5)],
  ['un nombre en texte', base('3')],
  ['une boîte inconnue', { boite: 'autre', joueurs: 3 }],
  ['sans boîte', { joueurs: 3 }],
  ['sans joueurs', { boite: 'base' }],
  ['un axe de trop', { ...base(3), extension: 'autre' }],
  ['vide', {}],
  ['null', null],
  ['rien', undefined],
];

test('le jeu de base se joue à deux, trois ou quatre', () => {
  assert.deepEqual(AXES, { boite: ['base'], joueurs: [2, 3, 4] });
  for (const joueurs of [2, 3, 4]) assert.equal(permise(base(joueurs)), true, `${joueurs} joueurs`);
});

test('toute autre combinaison est refusée, et sa mise en place lève une exception', () => {
  for (const [nom, combinaison] of REFUSEES) {
    assert.equal(permise(combinaison), false, nom);
    assert.throws(() => miseEnPlace(combinaison), nom);
  }
});

test('une mise en place garde l\'ordre des données et ne prend que les étapes de ce nombre de joueurs', () => {
  for (const joueurs of [2, 3, 4]) {
    assert.deepEqual(miseEnPlace(base(joueurs)), DONNEES.filter((donnee) => donnee.joueurs.includes(joueurs)));
  }
});

test('la Maison Hagal n\'est là qu\'à deux', () => {
  const hagal = ['hagal-couleur', 'hagal-deck'];
  assert.deepEqual(ids(2).filter((id) => hagal.includes(id)), hagal);
  for (const joueurs of [3, 4]) assert.ok(!ids(joueurs).some((id) => hagal.includes(id)), `${joueurs} joueurs`);
});

test('le marqueur Score part de 0 à deux et trois, de 1 à quatre', () => {
  const score = (joueurs) => ids(joueurs).filter((id) => id.startsWith('base-score'));
  assert.deepEqual([score(2), score(3), score(4)], [['base-score-0'], ['base-score-0'], ['base-score-1']]);
});

test('chaque étape a un titre et un texte dans les deux langues, et une page du livret de base', () => {
  for (const { id, titre, texte, sources } of DONNEES) {
    for (const langue of ['fr', 'en']) assert.ok(titre[langue]?.trim() && texte[langue]?.trim(), `${id} (${langue})`);
    assert.ok(sources.some((source) => source.livret === 'base'), id);
    for (const { livret, page } of sources) assert.ok(page >= 1 && page <= LIVRETS[livret].pages, id);
  }
});
