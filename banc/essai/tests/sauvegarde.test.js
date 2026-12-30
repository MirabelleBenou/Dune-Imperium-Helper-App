// Lot banc-v1 — tests de la lecture d'un état de partie de la mini-application d'essai.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHEMA, lire } from '../js/sauvegarde.js';

const combinaison = { boite: 'verger', brumes: true, joueurs: 2 };

test('lire rend les données au schéma courant', () => {
  assert.deepEqual(lire({ schema: SCHEMA, combinaison }), { schema: SCHEMA, combinaison });
});

test('lire refuse un schéma inconnu et une combinaison qui ne se joue pas', () => {
  assert.throws(() => lire({ schema: 99, combinaison }));
  assert.throws(() => lire({ schema: SCHEMA, combinaison: { boite: 'riviere', brumes: true, joueurs: 2 } }));
});

test('lire refuse ce qui n\'est pas un objet', () => {
  assert.throws(() => lire(null));
  assert.throws(() => lire([]));
});
