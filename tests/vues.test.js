// Lot v0.2 — tests de la scène du ciel : ses quatre valeurs, aux seuils du quart et des 60 %.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scene } from '../js/vues.js';

// [étapes cochées, scène attendue]
const CAS = {
  // Le quart tombe à 5 sur 20, les 60 % à 12 sur 20.
  20: [[0, 1], [4, 1], [5, 2], [11, 2], [12, 3], [19, 3], [20, 4]],
  // À 22 étapes les seuils tombent entre deux étapes : 5,5 et 13,2.
  22: [[0, 1], [5, 1], [6, 2], [13, 2], [14, 3], [21, 3], [22, 4]],
};

for (const [total, cas] of Object.entries(CAS)) {
  test(`scene : les seuils à ${total} étapes`, () => {
    for (const [faites, attendue] of cas) {
      assert.equal(scene(faites, Number(total)), attendue, `${faites} sur ${total}`);
    }
  });
}
