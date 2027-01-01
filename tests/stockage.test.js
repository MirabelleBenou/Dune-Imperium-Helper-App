// Lot v0.1 — tests du stockage : absent, qui lève ou illisible, il ne gêne jamais l'application.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { ecrirePartie, ecrireReglages, lirePartie, lireReglages } from '../js/stockage.js';

// Lot v0.7 — la partie porte les boîtes et la Partie Épique.
// Lot v0.9 — Immortalité et sa variante à 11 points aussi.
// Lot v0.11 — Lignées et son module aussi.
const PARTIE = {
  boite: 'base', ix: true, epique: false, immortality: true, onze: true, bloodlines: true, tech: true, joueurs: 4,
  faites: ['base-plateau', 'ix-choam', 'bl-tri', 'onze-score-0'],
};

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
  // Lot v0.7
  assert.equal(JSON.parse(contenu['dih-partie']).schema, 4);
});

// Lot v0.7
test('une partie de schéma 1 déjà gardée se relit sans extension, et reste telle quelle jusqu\'à l\'écriture suivante', () => {
  const brut = '{"format":"dune-imperium-helper","schema":1,"partie":{"boite":"base","joueurs":3,"faites":["base-conflits"]}}';
  const contenu = fauxStockage({ 'dih-partie': brut });
  const partie = lirePartie();
  assert.deepEqual(partie,
    {
      boite: 'base', ix: false, epique: false, immortality: false, onze: false, bloodlines: false, tech: false, joueurs: 3,
      faites: ['base-conflits'],
    });
  assert.deepEqual(contenu, { 'dih-partie': brut });
  ecrirePartie(partie);
  assert.equal(JSON.parse(contenu['dih-partie']).schema, 4);
});

// Lot v0.9
test('une partie de schéma 2 déjà gardée se relit sans Immortalité, et reste telle quelle jusqu\'à l\'écriture suivante', () => {
  const brut = '{"format":"dune-imperium-helper","schema":2,"partie":{"boite":"base","ix":true,"epique":false,"joueurs":3,"faites":["ix-imperium"]}}';
  const contenu = fauxStockage({ 'dih-partie': brut });
  const partie = lirePartie();
  assert.deepEqual(partie,
    {
      boite: 'base', ix: true, epique: false, immortality: false, onze: false, bloodlines: false, tech: false, joueurs: 3,
      faites: ['ix-imperium'],
    });
  assert.deepEqual(contenu, { 'dih-partie': brut });
  ecrirePartie(partie);
  assert.equal(JSON.parse(contenu['dih-partie']).schema, 4);
});

// Lot v0.11
test('une partie de schéma 3 déjà gardée se relit sans Lignées, et reste telle quelle jusqu\'à l\'écriture suivante', () => {
  const brut = '{"format":"dune-imperium-helper","schema":3,"partie":{"boite":"base","ix":true,"epique":false,"immortality":true,"onze":true,"joueurs":4,"faites":["ix-im-imperium","onze-score-0"]}}';
  const contenu = fauxStockage({ 'dih-partie': brut });
  const partie = lirePartie();
  assert.deepEqual(partie, {
    boite: 'base', ix: true, epique: false, immortality: true, onze: true, bloodlines: false, tech: false, joueurs: 4,
    faites: ['ix-im-imperium', 'onze-score-0'],
  });
  assert.deepEqual(contenu, { 'dih-partie': brut });
  ecrirePartie(partie);
  assert.equal(JSON.parse(contenu['dih-partie']).schema, 4);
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
    // Lot v0.7 — un schéma inconnu, une partie sans ses boîtes, une Partie Épique sans Ix.
    // Lot v0.9 — un schéma 3 sans ses champs neufs, une variante sans Immortalité.
    // Lot v0.11 — un schéma 4 sans ses champs neufs, ou dont le module est là sans Lignées ; un schéma 5.
    '{"format":"dune-imperium-helper","schema":5,"partie":{"boite":"base","ix":false,"epique":false,"immortality":false,"onze":false,"bloodlines":false,"tech":false,"joueurs":3,"faites":[]}}',
    '{"format":"dune-imperium-helper","schema":4,"partie":{"boite":"base","ix":false,"epique":false,"immortality":false,"onze":false,"bloodlines":false,"tech":true,"joueurs":3,"faites":[]}}',
    '{"format":"dune-imperium-helper","schema":4,"partie":{"boite":"base","ix":false,"epique":false,"immortality":false,"onze":false,"joueurs":3,"faites":[]}}',
    '{"format":"dune-imperium-helper","schema":3,"partie":{"boite":"base","ix":false,"epique":false,"joueurs":3,"faites":[]}}',
    '{"format":"dune-imperium-helper","schema":3,"partie":{"boite":"base","ix":false,"epique":false,"immortality":false,"onze":true,"joueurs":3,"faites":[]}}',
    '{"format":"dune-imperium-helper","schema":2,"partie":{"boite":"base","joueurs":3,"faites":[]}}',
    '{"format":"dune-imperium-helper","schema":2,"partie":{"boite":"base","ix":false,"epique":true,"joueurs":3,"faites":[]}}',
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
