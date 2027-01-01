// Lot v0.2 — tests de la scène du ciel : ses quatre valeurs, aux seuils du quart et des 60 %.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lienLivret, scene } from '../js/vues.js';
// Lot v0.5
import { DONNEES } from '../js/regles.js';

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

// Lot v0.4 — les dessins de la page : chaque reprise mène à un symbole, et aucun symbole de décor ne reste sans emploi.
test('index.html : chaque <use> mène à un <symbol>, et chaque symbole « a- » sert', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const symboles = [...page.matchAll(/<symbol\b[^>]*?\sid="([^"]+)"/g)].map(([, id]) => id);
  const reprises = [...page.matchAll(/<use\b[^>]*?\shref="#([^"]*)"/g)].map(([, id]) => id);
  assert.ok(reprises.length > 0, 'aucun <use> lu dans la page');
  assert.deepEqual(reprises.filter((id) => !symboles.includes(id)), [], '<use> sans <symbol>');
  assert.deepEqual(symboles.filter((id) => id.startsWith('a-') && !reprises.includes(id)), [], '<symbol> sans emploi');
});

// Lot v0.5 — les dessins que js/vues.js nomme en toutes lettres existent dans la page, et le sceau de chaque groupe
// d'étapes aussi, dont le nom se construit (s-<groupe>).
test('js/vues.js : chaque dessin « s- » nommé ou construit est un <symbol> d\'index.html', () => {
  const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
  const symboles = [...lire('../index.html').matchAll(/<symbol\b[^>]*?\sid="([^"]+)"/g)].map(([, id]) => id);
  const nommes = [...lire('../js/vues.js').matchAll(/(['"`])(s-[a-z0-9-]+)\1/g)].map(([, , id]) => id);
  assert.ok(nommes.length > 0, 'aucun dessin lu dans js/vues.js');
  assert.deepEqual(nommes.filter((id) => !symboles.includes(id)), [], 'dessin sans <symbol>');
  const sceaux = [...new Set(DONNEES.map(({ groupe }) => `s-${groupe}`))];
  assert.ok(sceaux.length > 0, 'aucun groupe lu dans js/regles.js');
  assert.deepEqual(sceaux.filter((id) => !symboles.includes(id)), [], 'sceau de groupe sans <symbol>');
});

// Lot v0.7 — le lien vers un livret : celui de la boîte demandée, dans la langue demandée, à la page demandée. Les
// adresses sont écrites ici : les reprendre de js/liens.js ne verrait pas deux d'entre elles échangées.
test('lienLivret : le livret de la bonne boîte, dans la bonne langue, avec ou sans page', () => {
  const CDN = 'https://d19y2ttatozxjp.cloudfront.net/pdfs/';
  const LIVRETS_ATTENDUS = [
    ['base', 'fr', 'FR_DUNE_IMPERIUM_Rules_2021_5_4.pdf'],
    ['base', 'en', 'DUNE_IMPERIUM_Rules_2020_10_26.pdf'],
    ['ix', 'fr', 'FR_DUNE_IMPERIUM_RISE_OF_IX_Rulebook_22-2-11.pdf'],
    ['ix', 'en', 'DUNE_IMPERIUM_RISE_OF_IX_Rulebook_22-2-11.pdf'],
    // Lot v0.9
    ['immortality', 'fr', 'FR_DUNE_IMPERIUM_IMMORTALITY_Rulebook.pdf'],
    ['immortality', 'en', 'DUNE_IMPERIUM_IMMORTALITY_Rulebook.pdf'],
  ];
  for (const [livret, langue, fichier] of LIVRETS_ATTENDUS) {
    assert.equal(lienLivret(langue, 12, livret), `${CDN}${fichier}#page=12`, `${livret} ${langue}`);
    assert.equal(lienLivret(langue, undefined, livret), `${CDN}${fichier}`, `${livret} ${langue}, sans page`);
  }
  // Sans livret dit, celui du jeu de base.
  assert.equal(lienLivret('fr', 4), `${CDN}FR_DUNE_IMPERIUM_Rules_2021_5_4.pdf#page=4`);
  assert.equal(lienLivret('en'), `${CDN}DUNE_IMPERIUM_Rules_2020_10_26.pdf`);
});
