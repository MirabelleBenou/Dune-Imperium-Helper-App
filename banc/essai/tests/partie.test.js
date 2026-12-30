// Lot banc-v1 — tests de la logique de partie de la mini-application d'essai.
import test from 'node:test';
import assert from 'node:assert/strict';
import { etapesDe, nombreDeJoueurs } from '../js/partie.js';

const partie = { combinaison: { boite: 'verger', brumes: false, joueurs: 3 } };

test('nombreDeJoueurs vaut 0 sans partie, sinon le nombre de la combinaison', () => {
  assert.equal(nombreDeJoueurs(null), 0);
  assert.equal(nombreDeJoueurs(partie), 3);
});

test('etapesDe rend la mise en place de la partie, ou rien', () => {
  assert.deepEqual(etapesDe(null), []);
  assert.deepEqual(etapesDe(partie).map((etape) => etape.id), ['plateau-verger', 'paniers', 'premier-joueur']);
});
