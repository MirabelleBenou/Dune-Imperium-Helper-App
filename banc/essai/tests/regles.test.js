// Lot banc-v1 — tests des règles du jeu fictif.
import test from 'node:test';
import assert from 'node:assert/strict';
import { miseEnPlace, permise } from '../js/regles.js';

test('la rivière ne se joue pas avec les brumes', () => {
  assert.equal(permise({ boite: 'riviere', brumes: true, joueurs: 2 }), false);
  assert.equal(permise({ boite: 'riviere', brumes: false, joueurs: 2 }), true);
});

test('la mise en place commence par le plateau de la boîte et finit par le premier joueur', () => {
  const ids = miseEnPlace({ boite: 'riviere', brumes: false, joueurs: 3 }).map((etape) => etape.id);
  assert.equal(ids[0], 'plateau-riviere');
  assert.equal(ids.at(-1), 'premier-joueur');
});
