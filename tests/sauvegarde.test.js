// Lot v0.1 — tests de l'état d'une partie : ce que lire() refuse, ce qu'elle nettoie, ce que devient une partie
// quand on coche ou qu'on change le nombre de joueurs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { miseEnPlace } from '../js/regles.js';
import { changerJoueurs, cocher, emballer, lire, partieNeuve, SCHEMA, toutDecocher } from '../js/sauvegarde.js';

const etat = (partie = {}, reste = {}) => ({
  format: 'dune-imperium-helper',
  schema: 1,
  partie: { boite: 'base', joueurs: 3, faites: [], ...partie },
  ...reste,
});

// Gèle un objet et ce qu'il contient : toute modification lèverait une exception.
function geler(objet) {
  Object.values(objet).filter((valeur) => typeof valeur === 'object' && valeur !== null).forEach(geler);
  return Object.freeze(objet);
}

test('un état valable se lit tel quel, dans un objet neuf', () => {
  assert.equal(SCHEMA, 1);
  const source = geler(etat({ joueurs: 2, faites: ['base-plateau', 'hagal-deck'] }));
  const lu = lire(source);
  assert.deepEqual(lu, source);
  assert.notEqual(lu, source);
  assert.notEqual(lu.partie, source.partie);
  assert.notEqual(lu.partie.faites, source.partie.faites);
});

test('lire refuse ce qui n\'est pas un objet', () => {
  for (const valeur of [null, undefined, 'texte', 3, true, []]) assert.throws(() => lire(valeur), /pas un objet/);
});

test('lire refuse un autre format', () => {
  assert.throws(() => lire(etat({}, { format: 'autre' })), /format/);
  assert.throws(() => lire({ schema: 1, partie: etat().partie }), /format/);
});

test('lire refuse un schéma qui n\'est pas 1', () => {
  for (const schema of [0, 2, '1', null, undefined]) assert.throws(() => lire(etat({}, { schema })), /schéma/);
});

test('lire refuse une partie absente ou une combinaison non permise', () => {
  for (const partie of [undefined, null, []]) assert.throws(() => lire(etat({}, { partie })), /partie/);
  for (const joueurs of [1, 5, '3', undefined]) assert.throws(() => lire(etat({ joueurs })), /combinaison/);
  for (const boite of ['autre', undefined]) assert.throws(() => lire(etat({ boite })), /combinaison/);
});

test('lire refuse des étapes qui ne sont pas un tableau', () => {
  for (const faites of [undefined, null, 'base-plateau', { 0: 'base-plateau' }]) {
    assert.throws(() => lire(etat({ faites })), /étapes/);
  }
});

test('lire ne garde que les étapes de la combinaison, sans doublon, dans l\'ordre, sans toucher à l\'objet reçu', () => {
  const faites = ['base-baron', 'inconnue', 'hagal-deck', 'base-score-1', 'base-plateau', 7, null, 'base-plateau', 'base-score-0'];
  const source = geler(etat({ faites }));
  assert.deepEqual(lire(source).partie.faites, ['base-plateau', 'base-score-0', 'base-baron']);
  assert.deepEqual(source, etat({ faites }));
});

test('une partie emballée se relit', () => {
  const partie = cocher(partieNeuve(), 'base-mentat', true);
  assert.deepEqual(lire(JSON.parse(JSON.stringify(emballer(partie)))).partie, partie);
});

test('une partie neuve : le jeu de base à trois, rien de coché', () => {
  assert.deepEqual(partieNeuve(), { boite: 'base', joueurs: 3, faites: [] });
});

test('de trois à quatre, l\'étape du score redevient à faire ; revenir à trois ne la recoche pas', () => {
  const toutes = miseEnPlace({ boite: 'base', joueurs: 3 }).map((etape) => etape.id);
  const aTrois = geler({ boite: 'base', joueurs: 3, faites: toutes });
  const sansScore = toutes.filter((id) => id !== 'base-score-0');
  const aQuatre = changerJoueurs(aTrois, 4);
  assert.deepEqual(aQuatre, { boite: 'base', joueurs: 4, faites: sansScore });
  assert.deepEqual(changerJoueurs(aQuatre, 3), { boite: 'base', joueurs: 3, faites: sansScore });
});

test('de deux à trois, la Maison Hagal s\'oublie et le reste demeure', () => {
  const aDeux = geler({ boite: 'base', joueurs: 2, faites: ['base-plateau', 'hagal-couleur', 'base-score-0'] });
  assert.deepEqual(changerJoueurs(aDeux, 3).faites, ['base-plateau', 'base-score-0']);
});

test('cocher et décocher rendent une partie neuve, étapes dans l\'ordre', () => {
  const partie = geler({ boite: 'base', joueurs: 3, faites: ['base-mentat'] });
  assert.deepEqual(cocher(partie, 'base-plateau', true).faites, ['base-plateau', 'base-mentat']);
  assert.deepEqual(cocher(partie, 'base-mentat', true).faites, ['base-mentat']);
  assert.deepEqual(cocher(partie, 'base-mentat', false).faites, []);
  assert.deepEqual(toutDecocher(partie), { boite: 'base', joueurs: 3, faites: [] });
});
