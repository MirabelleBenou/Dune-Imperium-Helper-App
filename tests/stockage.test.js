// Lot v0.1 — tests du stockage : absent, qui lève ou illisible, il ne gêne jamais l'application.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ecrirePartie, ecrireReglages, lirePartie, lireReglages } from '../js/stockage.js';

const PARTIE = { boite: 'base', joueurs: 4, faites: ['base-plateau', 'base-score-1'] };

const poser = (descripteur) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...descripteur });

// Un faux localStorage : `contenu` est ce qu'il garde ; une panne nomme la méthode qui lève.
function fauxStockage(contenu = {}, panne = null) {
  const lever = (methode) => { if (panne === methode) throw new Error('stockage bloqué'); };
  poser({
    value: {
      getItem(cle) { lever('getItem'); return Object.hasOwn(contenu, cle) ? contenu[cle] : null; },
      setItem(cle, valeur) { lever('setItem'); contenu[cle] = String(valeur); },
    },
  });
  return contenu;
}

function lesQuatreAppelsPassent() {
  assert.equal(lirePartie(), null);
  assert.deepEqual(lireReglages(), { langue: undefined, ambiance: undefined });
  assert.doesNotThrow(() => ecrirePartie(PARTIE));
  assert.doesNotThrow(() => ecrireReglages({ langue: 'en', ambiance: 'nuit' }));
}

afterEach(() => { delete globalThis.localStorage; });

test('la partie et les réglages écrits se relisent, chacun sous sa clé', () => {
  const contenu = fauxStockage();
  ecrirePartie(PARTIE);
  ecrireReglages({ langue: 'en', ambiance: 'nuit' });
  assert.deepEqual(Object.keys(contenu).sort(), ['dih-partie', 'dih-reglages']);
  assert.deepEqual(lirePartie(), PARTIE);
  assert.deepEqual(lireReglages(), { langue: 'en', ambiance: 'nuit' });
});

test('rien de gardé : pas de partie, pas de réglage', () => {
  fauxStockage();
  assert.equal(lirePartie(), null);
  assert.deepEqual(lireReglages(), { langue: undefined, ambiance: undefined });
});

test('un stockage absent ne gêne ni la lecture ni l\'écriture', () => {
  poser({ value: undefined });
  lesQuatreAppelsPassent();
});

test('un stockage dont l\'accès même lève ne gêne pas davantage', () => {
  poser({ get() { throw new Error('accès refusé'); } });
  lesQuatreAppelsPassent();
});

test('un stockage qui lève à la lecture rend « rien de gardé »', () => {
  fauxStockage({ 'dih-partie': '{}', 'dih-reglages': '{"langue":"en"}' }, 'getItem');
  lesQuatreAppelsPassent();
});

test('un stockage qui lève à l\'écriture garde ce qu\'il avait', () => {
  const contenu = fauxStockage({ 'dih-reglages': '{"langue":"fr"}' }, 'setItem');
  assert.doesNotThrow(() => ecrirePartie(PARTIE));
  assert.doesNotThrow(() => ecrireReglages({ langue: 'en' }));
  assert.deepEqual(contenu, { 'dih-reglages': '{"langue":"fr"}' });
});

test('un état illisible rend null et reste intact', () => {
  const illisibles = [
    '{pas du json',
    'null',
    '[]',
    '{"format":"dune-imperium-helper","schema":2,"partie":{}}',
    '{"format":"dune-imperium-helper","schema":1,"partie":{"boite":"base","joueurs":7,"faites":[]}}',
  ];
  for (const brut of illisibles) {
    const contenu = fauxStockage({ 'dih-partie': brut });
    assert.equal(lirePartie(), null, brut);
    assert.deepEqual(contenu, { 'dih-partie': brut });
  }
});

test('des réglages illisibles comptent comme non choisis', () => {
  for (const brut of ['{pas du json', 'null', '3']) {
    fauxStockage({ 'dih-reglages': brut });
    assert.deepEqual(lireReglages(), { langue: undefined, ambiance: undefined }, brut);
  }
});
