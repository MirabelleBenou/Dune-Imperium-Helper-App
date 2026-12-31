// Lot v0.1 — tests de l'état d'une partie : ce que lire() refuse, ce qu'elle nettoie, ce que devient une partie
// quand on coche, qu'on change le nombre de joueurs ou les boîtes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { miseEnPlace } from '../js/regles.js';
import { changer, cocher, emballer, lire, partieNeuve, SCHEMA, toutDecocher } from '../js/sauvegarde.js';

// Lot v0.7 — une partie au schéma courant ; `ancien` rend la forme du schéma 1, sans extension.
const table = (partie = {}) => ({ boite: 'base', ix: false, epique: false, joueurs: 3, faites: [], ...partie });

const etat = (partie = {}, reste = {}) => ({
  format: 'dune-imperium-helper',
  schema: 2,
  partie: table(partie),
  ...reste,
});

const ancien = (partie = {}) => ({
  format: 'dune-imperium-helper',
  schema: 1,
  partie: { boite: 'base', joueurs: 3, faites: [], ...partie },
});

const idsDe = ({ boite, ix, epique, joueurs }) => miseEnPlace({ boite, ix, epique, joueurs }).map((etape) => etape.id);

// Gèle un objet et ce qu'il contient : toute modification lèverait une exception.
function geler(objet) {
  Object.values(objet).filter((valeur) => typeof valeur === 'object' && valeur !== null).forEach(geler);
  return Object.freeze(objet);
}

test('un état valable se lit tel quel, dans un objet neuf', () => {
  assert.equal(SCHEMA, 2);
  const source = geler(etat({ joueurs: 2, faites: ['base-plateau', 'hagal-deck'] }));
  const lu = lire(source);
  assert.deepEqual(lu, source);
  assert.notEqual(lu, source);
  assert.notEqual(lu.partie, source.partie);
  assert.notEqual(lu.partie.faites, source.partie.faites);
  const avecIx = geler(etat({ ix: true, epique: true, joueurs: 4, faites: ['ix-choam', 'epique-conflits'] }));
  assert.deepEqual(lire(avecIx), avecIx);
});

// Lot v0.7
test('un état de schéma 1 se lit au schéma 2 : sans extension, les étapes gardées', () => {
  const faites = ['base-plateau', 'base-conflits', 'hagal-deck', 'base-baron'];
  const source = geler(ancien({ joueurs: 2, faites }));
  assert.deepEqual(lire(source), etat({ joueurs: 2, faites }));
  // Le schéma 1 ne connaissait pas d'extension : un champ qui en parlerait ne compte pas.
  assert.deepEqual(lire(ancien({ ix: true, epique: true, faites: ['ix-choam', 'base-conflits'] })), etat({ faites: ['base-conflits'] }));
});

test('lire refuse un schéma 2 sans Ix ou sans Partie Épique dits, en vrai ou faux', () => {
  for (const valeur of [undefined, null, 0, 1, 'true', 'false']) {
    assert.throws(() => lire(etat({ ix: valeur })), /combinaison/, `ix ${valeur}`);
    assert.throws(() => lire(etat({ ix: true, epique: valeur })), /combinaison/, `epique ${valeur}`);
  }
});

test('lire refuse une Partie Épique sans Ix', () => {
  assert.throws(() => lire(etat({ epique: true })), /combinaison/);
});

test('lire refuse ce qui n\'est pas un objet', () => {
  for (const valeur of [null, undefined, 'texte', 3, true, []]) assert.throws(() => lire(valeur), /pas un objet/);
});

test('lire refuse un autre format', () => {
  assert.throws(() => lire(etat({}, { format: 'autre' })), /format/);
  assert.throws(() => lire({ schema: 2, partie: etat().partie }), /format/);
});

test('lire refuse un schéma qui n\'est ni 1 ni 2', () => {
  for (const schema of [0, 3, '1', '2', null, undefined]) assert.throws(() => lire(etat({}, { schema })), /schéma/);
});

test('lire refuse une partie absente ou une combinaison non permise', () => {
  for (const partie of [undefined, null, []]) assert.throws(() => lire(etat({}, { partie })), /partie/);
  for (const joueurs of [1, 5, '3', undefined]) {
    assert.throws(() => lire(etat({ joueurs })), /combinaison/);
    assert.throws(() => lire(ancien({ joueurs })), /combinaison/);
  }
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

test('une partie neuve : le jeu de base à trois, sans extension, rien de coché', () => {
  assert.deepEqual(partieNeuve(), table());
});

test('de trois à quatre, l\'étape du score redevient à faire ; revenir à trois ne la recoche pas', () => {
  const toutes = idsDe(table());
  const aTrois = geler(table({ faites: toutes }));
  const sansScore = toutes.filter((id) => id !== 'base-score-0');
  const aQuatre = changer(aTrois, { joueurs: 4 });
  assert.deepEqual(aQuatre, table({ joueurs: 4, faites: sansScore }));
  assert.deepEqual(changer(aQuatre, { joueurs: 3 }), table({ faites: sansScore }));
});

test('de deux à trois, la Maison Hagal s\'oublie et le reste demeure', () => {
  const aDeux = geler(table({ joueurs: 2, faites: ['base-plateau', 'hagal-couleur', 'base-score-0'] }));
  assert.deepEqual(changer(aDeux, { joueurs: 3 }).faites, ['base-plateau', 'base-score-0']);
});

// Lot v0.7
test('prendre Ix garde les étapes qui restent et oublie celles que l\'extension change', () => {
  const sans = geler(table({ faites: ['base-plateau', 'base-conflits', 'base-imperium', 'base-score-0'] }));
  const avec = changer(sans, { ix: true });
  assert.deepEqual(avec, table({ ix: true, faites: ['base-plateau', 'base-score-0'] }));
  assert.ok(idsDe(avec).includes('ix-conflits') && !idsDe(avec).includes('base-conflits'));
});

test('prendre la Partie Épique garde les étapes qui restent et oublie celles qu\'elle change', () => {
  const avecIx = geler(table({ ix: true, faites: ['ix-choam', 'ix-conflits', 'base-paquets', 'base-garnison', 'ix-cargo'] }));
  const epique = changer(avecIx, { epique: true });
  assert.deepEqual(epique, table({ ix: true, epique: true, faites: ['ix-choam', 'ix-cargo'] }));
  const laissee = changer(geler(table({ ix: true, epique: true, faites: ['ix-choam', 'epique-paquets'] })), { epique: false });
  assert.deepEqual(laissee, table({ ix: true, faites: ['ix-choam'] }));
});

test('retirer Ix éteint la Partie Épique et oublie leurs étapes ; reprendre Ix ne la rallume pas', () => {
  const epique = geler(table({ ix: true, epique: true, faites: ['base-plateau', 'ix-choam', 'epique-conflits', 'base-score-0'] }));
  const sans = changer(epique, { ix: false });
  assert.deepEqual(sans, table({ faites: ['base-plateau', 'base-score-0'] }));
  assert.deepEqual(changer(sans, { ix: true }), table({ ix: true, faites: ['base-plateau', 'base-score-0'] }));
});

test('sans Ix, la Partie Épique ne se prend pas', () => {
  assert.deepEqual(changer(geler(table()), { epique: true }), table());
});

test('cocher et décocher rendent une partie neuve, étapes dans l\'ordre', () => {
  const partie = geler(table({ faites: ['base-mentat'] }));
  assert.deepEqual(cocher(partie, 'base-plateau', true).faites, ['base-plateau', 'base-mentat']);
  assert.deepEqual(cocher(partie, 'base-mentat', true).faites, ['base-mentat']);
  assert.deepEqual(cocher(partie, 'base-mentat', false).faites, []);
  assert.deepEqual(toutDecocher(partie), table());
  // Lot v0.7 — une étape d'extension se coche à sa place.
  const avecIx = geler(table({ ix: true, faites: ['base-mentat'] }));
  assert.deepEqual(cocher(avecIx, 'ix-choam', true).faites, ['ix-choam', 'base-mentat']);
});
