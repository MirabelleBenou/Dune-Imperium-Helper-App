// Lot v0.1 — tests de l'état d'une partie : ce que lire() refuse, ce qu'elle nettoie, ce que devient une partie
// quand on coche, qu'on change le nombre de joueurs ou les boîtes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { miseEnPlace } from '../js/regles.js';
import { changer, cocher, emballer, lire, partieNeuve, SCHEMA, toutDecocher } from '../js/sauvegarde.js';

// Lot v0.7 — une partie au schéma courant ; `ancien` rend la forme du schéma 1, sans extension.
// Lot v0.9 — `deux` rend la forme du schéma 2, sans Immortalité ni variante.
// Lot v0.11 — le schéma courant est le 4 ; `trois` rend la forme du schéma 3, sans Lignées ni module.
const table = (partie = {}) => ({
  boite: 'base', ix: false, epique: false, immortality: false, onze: false, bloodlines: false, tech: false, joueurs: 3,
  faites: [], ...partie,
});

const etat = (partie = {}, reste = {}) => ({
  format: 'dune-imperium-helper',
  schema: 4,
  partie: table(partie),
  ...reste,
});

const trois = (partie = {}) => ({
  format: 'dune-imperium-helper',
  schema: 3,
  partie: { boite: 'base', ix: false, epique: false, immortality: false, onze: false, joueurs: 3, faites: [], ...partie },
});

const deux = (partie = {}) => ({
  format: 'dune-imperium-helper',
  schema: 2,
  partie: { boite: 'base', ix: false, epique: false, joueurs: 3, faites: [], ...partie },
});

const ancien = (partie = {}) => ({
  format: 'dune-imperium-helper',
  schema: 1,
  partie: { boite: 'base', joueurs: 3, faites: [], ...partie },
});

const idsDe = ({ boite, ix, epique, immortality, onze, bloodlines, tech, joueurs }) => miseEnPlace(
  { boite, ix, epique, immortality, onze, bloodlines, tech, joueurs }).map((etape) => etape.id);

// Gèle un objet et ce qu'il contient : toute modification lèverait une exception.
function geler(objet) {
  Object.values(objet).filter((valeur) => typeof valeur === 'object' && valeur !== null).forEach(geler);
  return Object.freeze(objet);
}

test('un état valable se lit tel quel, dans un objet neuf', () => {
  assert.equal(SCHEMA, 4);
  const source = geler(etat({ joueurs: 2, faites: ['base-plateau', 'hagal-deck'] }));
  const lu = lire(source);
  assert.deepEqual(lu, source);
  assert.notEqual(lu, source);
  assert.notEqual(lu.partie, source.partie);
  assert.notEqual(lu.partie.faites, source.partie.faites);
  const avecIx = geler(etat({ ix: true, epique: true, joueurs: 4, faites: ['ix-choam', 'epique-conflits'] }));
  assert.deepEqual(lire(avecIx), avecIx);
  // Lot v0.9
  const avecTout = geler(etat({ ix: true, immortality: true, onze: true, joueurs: 4, faites: ['im-station', 'onze-score-0'] }));
  assert.deepEqual(lire(avecTout), avecTout);
  // Lot v0.11
  const avecLignees = geler(etat({ bloodlines: true, tech: true, joueurs: 2, faites: ['bl-tri', 'bl-ambassade'] }));
  assert.deepEqual(lire(avecLignees), avecLignees);
});

// Lot v0.7
test('un état de schéma 1 se lit au schéma 4 : sans extension, les étapes gardées', () => {
  const faites = ['base-plateau', 'base-conflits', 'hagal-deck', 'base-baron'];
  const source = geler(ancien({ joueurs: 2, faites }));
  assert.deepEqual(lire(source), etat({ joueurs: 2, faites }));
  // Le schéma 1 ne connaissait pas d'extension : un champ qui en parlerait ne compte pas.
  const deTrop = { ix: true, epique: true, immortality: true, onze: true, bloodlines: true, tech: true };
  assert.deepEqual(lire(ancien({ ...deTrop, faites: ['ix-choam', 'bl-tri', 'base-conflits'] })),
    etat({ faites: ['base-conflits'] }));
});

// Lot v0.9
test('un état de schéma 2 se lit au schéma 4 : sans Immortalité ni variante, Ix et les étapes gardés', () => {
  const faites = ['ix-choam', 'ix-conflits', 'ix-intrigues', 'ix-imperium', 'base-paquets'];
  const source = geler(deux({ ix: true, faites }));
  assert.deepEqual(lire(source), etat({ ix: true, faites }));
  assert.deepEqual(source, deux({ ix: true, faites }));
  assert.deepEqual(lire(deux({ ix: true, epique: true, faites: ['epique-paquets'] })),
    etat({ ix: true, epique: true, faites: ['epique-paquets'] }));
  // Le schéma 2 ne connaissait pas Immortalité : un champ qui en parlerait ne compte pas.
  assert.deepEqual(lire(deux({ immortality: true, onze: true, faites: ['im-station', 'base-imperium'] })),
    etat({ faites: ['base-imperium'] }));
  // Lot v0.11 — ni Lignées.
  assert.deepEqual(lire(deux({ bloodlines: true, tech: true, faites: ['bl-tri', 'base-imperium'] })),
    etat({ faites: ['base-imperium'] }));
});

// Lot v0.11
test('un état de schéma 3 se lit au schéma 4 : sans Lignées ni module, les extensions et les étapes gardées', () => {
  const faites = ['ix-choam', 'im-station', 'ix-conflits', 'ix-technologies', 'ix-im-intrigues', 'ix-im-imperium', 'onze-score-0'];
  const prises = { ix: true, immortality: true, onze: true, joueurs: 4 };
  const source = geler(trois({ ...prises, faites }));
  assert.deepEqual(lire(source), etat({ ...prises, faites }));
  assert.deepEqual(source, trois({ ...prises, faites }));
  // Le schéma 3 ne connaissait pas Lignées : un champ qui en parlerait ne compte pas, même mal dit.
  for (const valeur of [true, 'oui', null]) {
    assert.deepEqual(lire(trois({ bloodlines: valeur, tech: valeur, faites: ['bl-tri', 'base-imperium'] })),
      etat({ faites: ['base-imperium'] }), String(valeur));
  }
});

test('lire refuse un schéma 4 sans Lignées ou sans son module dits, en vrai ou faux, et le module sans Lignées', () => {
  for (const valeur of [undefined, null, 0, 1, 'true', 'false']) {
    assert.throws(() => lire(etat({ bloodlines: valeur })), /combinaison/, `bloodlines ${valeur}`);
    assert.throws(() => lire(etat({ bloodlines: true, tech: valeur })), /combinaison/, `tech ${valeur}`);
  }
  assert.throws(() => lire(etat({ tech: true })), /combinaison/);
  assert.throws(() => lire(etat({ ix: true, immortality: true, tech: true })), /combinaison/);
});

test('lire refuse un schéma 3 sans l\'une des extensions ou la variante dite en vrai ou faux', () => {
  for (const valeur of [undefined, null, 0, 1, 'true', 'false']) {
    assert.throws(() => lire(etat({ ix: valeur })), /combinaison/, `ix ${valeur}`);
    assert.throws(() => lire(etat({ ix: true, epique: valeur })), /combinaison/, `epique ${valeur}`);
    assert.throws(() => lire(etat({ immortality: valeur })), /combinaison/, `immortality ${valeur}`);
    assert.throws(() => lire(etat({ immortality: true, onze: valeur })), /combinaison/, `onze ${valeur}`);
  }
});

test('lire refuse un schéma 2 sans Ix ou sans Partie Épique dits, en vrai ou faux', () => {
  for (const valeur of [undefined, null, 0, 1, 'true', 'false']) {
    assert.throws(() => lire(deux({ ix: valeur })), /combinaison/, `ix ${valeur}`);
    assert.throws(() => lire(deux({ ix: true, epique: valeur })), /combinaison/, `epique ${valeur}`);
  }
});

test('lire refuse une Partie Épique sans Ix, une variante sans Immortalité, et les deux ensemble', () => {
  assert.throws(() => lire(etat({ epique: true })), /combinaison/);
  assert.throws(() => lire(deux({ epique: true })), /combinaison/);
  assert.throws(() => lire(etat({ onze: true })), /combinaison/);
  assert.throws(() => lire(etat({ ix: true, epique: true, immortality: true, onze: true })), /combinaison/);
});

test('lire refuse ce qui n\'est pas un objet', () => {
  for (const valeur of [null, undefined, 'texte', 3, true, []]) assert.throws(() => lire(valeur), /pas un objet/);
});

test('lire refuse un autre format', () => {
  assert.throws(() => lire(etat({}, { format: 'autre' })), /format/);
  assert.throws(() => lire({ schema: 4, partie: etat().partie }), /format/);
});

test('lire refuse un schéma qui n\'est ni 1, ni 2, ni 3, ni 4', () => {
  for (const schema of [0, 5, '1', '2', '3', '4', null, undefined]) assert.throws(() => lire(etat({}, { schema })), /schéma/);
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
  const avant = geler(table({ faites: ['base-plateau', 'base-conflits', 'base-imperium', 'base-score-0'] }));
  const avec = changer(avant, { ix: true });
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
  const retire = changer(epique, { ix: false });
  assert.deepEqual(retire, table({ faites: ['base-plateau', 'base-score-0'] }));
  assert.deepEqual(changer(retire, { ix: true }), table({ ix: true, faites: ['base-plateau', 'base-score-0'] }));
});

test('sans Ix, la Partie Épique ne se prend pas', () => {
  assert.deepEqual(changer(geler(table()), { epique: true }), table());
});

// Lot v0.9
test('prendre Immortalité garde les étapes qui restent et oublie celles qu\'elle change ; la retirer aussi', () => {
  const avant = geler(table({ ix: true, faites: ['ix-choam', 'ix-intrigues', 'ix-imperium', 'base-paquets', 'ix-cargo'] }));
  const avec = changer(avant, { immortality: true });
  assert.deepEqual(avec, table({ ix: true, immortality: true, faites: ['ix-choam', 'ix-cargo'] }));
  for (const id of ['ix-im-intrigues', 'ix-im-imperium', 'im-paquets']) assert.ok(idsDe(avec).includes(id), id);
  const cochees = geler(table({ ix: true, immortality: true, faites: ['ix-choam', 'im-station', 'ix-im-imperium', 'im-paquets'] }));
  assert.deepEqual(changer(cochees, { immortality: false }), table({ ix: true, faites: ['ix-choam'] }));
});

test('retirer Immortalité éteint la variante ; la reprendre ne la rallume pas', () => {
  const avec = geler(table({ immortality: true, onze: true, joueurs: 4, faites: ['base-plateau', 'onze-score-0'] }));
  const retire = changer(avec, { immortality: false });
  assert.deepEqual(retire, table({ joueurs: 4, faites: ['base-plateau'] }));
  assert.deepEqual(changer(retire, { immortality: true }), table({ immortality: true, joueurs: 4, faites: ['base-plateau'] }));
});

test('prendre la variante éteint la Partie Épique, et prendre la Partie Épique éteint la variante', () => {
  const epique = geler(table({ ix: true, epique: true, immortality: true, faites: ['ix-choam', 'epique-conflits'] }));
  assert.deepEqual(changer(epique, { onze: true }), table({ ix: true, immortality: true, onze: true, faites: ['ix-choam'] }));
  const onze = geler(table({ ix: true, immortality: true, onze: true, joueurs: 4, faites: ['onze-score-0', 'im-station'] }));
  assert.deepEqual(changer(onze, { epique: true }),
    table({ ix: true, epique: true, immortality: true, joueurs: 4, faites: ['im-station'] }));
});

test('laisser la variante ou la Partie Épique n\'allume pas l\'autre', () => {
  const onze = geler(table({ ix: true, immortality: true, onze: true }));
  assert.deepEqual(changer(onze, { onze: false }), table({ ix: true, immortality: true }));
  const epique = geler(table({ ix: true, epique: true, immortality: true }));
  assert.deepEqual(changer(epique, { epique: false }), table({ ix: true, immortality: true }));
});

test('sans Immortalité, la variante ne se prend pas, et la Partie Épique reste', () => {
  assert.deepEqual(changer(geler(table()), { onze: true }), table());
  const epique = geler(table({ ix: true, epique: true }));
  assert.deepEqual(changer(epique, { onze: true }), table({ ix: true, epique: true }));
});

test('sans Ix, prendre la Partie Épique laisse la variante', () => {
  const onze = geler(table({ immortality: true, onze: true }));
  assert.deepEqual(changer(onze, { epique: true }), table({ immortality: true, onze: true }));
});

// Lot v0.11
test('prendre Lignées garde les étapes qui restent et oublie celles qu\'elle change', () => {
  const faites = ['base-plateau', 'base-conflits', 'base-intrigues', 'base-imperium', 'base-chefs', 'base-baron'];
  const avec = changer(geler(table({ faites })), { bloodlines: true });
  assert.deepEqual(avec, table({ bloodlines: true, faites: ['base-plateau', 'base-conflits', 'base-baron'] }));
  for (const id of ['bl-tri', 'bl-intrigues', 'bl-imperium', 'bl-chefs']) assert.ok(idsDe(avec).includes(id), id);
});

test('prendre le Module Technologies avec Ix remet les tuiles à faire ; le laisser aussi', () => {
  const avant = geler(table({ ix: true, bloodlines: true, faites: ['ix-plateau', 'bl-tri', 'ix-technologies', 'ix-bl-intrigues'] }));
  const avec = changer(avant, { tech: true });
  assert.deepEqual(avec, table({ ix: true, bloodlines: true, tech: true, faites: ['bl-tri', 'ix-plateau'] }));
  assert.ok(idsDe(avec).includes('ix-bl-technologies'));
  const cochees = geler(table({ ix: true, bloodlines: true, tech: true, faites: ['ix-plateau', 'ix-bl-technologies'] }));
  assert.deepEqual(changer(cochees, { tech: false }), table({ ix: true, bloodlines: true, faites: ['ix-plateau'] }));
});

test('retirer Lignées éteint le module et oublie leurs étapes ; la reprendre ne le rallume pas', () => {
  const avec = geler(table({ bloodlines: true, tech: true, faites: ['base-plateau', 'bl-tri', 'bl-technologies', 'base-baron'] }));
  const retire = changer(avec, { bloodlines: false });
  assert.deepEqual(retire, table({ faites: ['base-plateau', 'base-baron'] }));
  assert.deepEqual(changer(retire, { bloodlines: true }), table({ bloodlines: true, faites: ['base-plateau', 'base-baron'] }));
});

test('sans Lignées, le module ne se prend pas ; Lignées laisse les autres boîtes et options comme elles sont', () => {
  assert.deepEqual(changer(geler(table()), { tech: true }), table());
  for (const autres of [{ ix: true, epique: true }, { immortality: true, onze: true }]) {
    assert.deepEqual(changer(geler(table(autres)), { bloodlines: true }), table({ ...autres, bloodlines: true }));
  }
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
