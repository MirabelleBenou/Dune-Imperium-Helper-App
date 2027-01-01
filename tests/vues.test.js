// Lot v0.2 — tests de la scène du ciel : ses quatre valeurs, aux seuils du quart et des 60 %.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lienLivret, marque, pagesDe, renvoi, scene } from '../js/vues.js'; // Lot v0.10 — marque et pagesDe
// Lot v0.11
import { CASES, SYMBOLES } from '../js/aide.js';
import { PHASES } from '../js/manche.js';
// Lot v0.5
import { DONNEES, miseEnPlace } from '../js/regles.js';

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
    // Lot v0.11
    ['bloodlines', 'fr', 'FR_DUNE_IMPERIUM_BLOODLINES_Rulebook_v2.pdf'],
    ['bloodlines', 'en', 'DUNE_IMPERIUM_BLOODLINES_Rulebook.pdf'],
  ];
  for (const [livret, langue, fichier] of LIVRETS_ATTENDUS) {
    assert.equal(lienLivret(langue, 12, livret), `${CDN}${fichier}#page=12`, `${livret} ${langue}`);
    assert.equal(lienLivret(langue, undefined, livret), `${CDN}${fichier}`, `${livret} ${langue}, sans page`);
  }
  // Sans livret dit, celui du jeu de base.
  assert.equal(lienLivret('fr', 4), `${CDN}FR_DUNE_IMPERIUM_Rules_2021_5_4.pdf#page=4`);
  assert.equal(lienLivret('en'), `${CDN}DUNE_IMPERIUM_Rules_2020_10_26.pdf`);
});

// Lot v0.10 — les pages que montre une étape ou un geste : une par livret d'extension quand la première source en est un.
test('pagesDe : la seule première source du jeu de base, sinon une page par livret d\'extension', () => {
  const de = (...sources) => pagesDe({ sources: sources.map(([livret, page]) => ({ livret, page })) })
    .map(({ livret, page }) => `${livret} ${page}`);
  // La première source est au livret de base, ou à la FAQ : elle seule, même si une extension suit.
  assert.deepEqual(de(['base', 4], ['ix', 3]), ['base 4']);
  assert.deepEqual(de(['faq', 2], ['immortality', 5]), ['faq 2']);
  // Une extension : sa première page citée, et elle seule de son livret ; le livret de base et la FAQ ne suivent pas.
  assert.deepEqual(de(['ix', 3], ['ix', 2], ['base', 4]), ['ix 3']);
  assert.deepEqual(de(['immortality', 5], ['faq', 4], ['base', 4], ['immortality', 3]), ['immortality 5']);
  // Deux extensions : une page chacune, dans l'ordre des sources.
  assert.deepEqual(de(['ix', 3], ['ix', 2], ['immortality', 4], ['immortality', 3], ['base', 4]),
    ['ix 3', 'immortality 4']);
  assert.deepEqual(de(['immortality', 5], ['ix', 3]), ['immortality 5', 'ix 3']);
  // Lot v0.11 — Lignées seule, puis trois extensions : trois pages.
  assert.deepEqual(de(['bloodlines', 3], ['bloodlines', 2], ['base', 4]), ['bloodlines 3']);
  assert.deepEqual(de(['ix', 3], ['immortality', 5], ['bloodlines', 3], ['bloodlines', 2], ['base', 4]),
    ['ix 3', 'immortality 5', 'bloodlines 3']);
});

test('pagesDe : les étapes à trois livrets d\'extension d\'une partie qui prend tout', () => {
  const etapes = miseEnPlace({
    boite: 'base', ix: true, epique: false, immortality: true, onze: false, bloodlines: true, tech: true, joueurs: 3,
  });
  const a = (id) => pagesDe(etapes.find((etape) => etape.id === id)).map(({ livret, page }) => `${livret} ${page}`);
  assert.deepEqual(a('ix-im-bl-tech-intrigues'), ['ix 3', 'immortality 5', 'bloodlines 3']);
  assert.deepEqual(a('ix-im-bl-tech-imperium'), ['ix 3', 'immortality 4', 'bloodlines 3']);
  assert.deepEqual(a('ix-bl-technologies'), ['bloodlines 7', 'ix 3']);
});

// Chaque étape d'une partie avec les deux extensions, à deux puis à trois, et ses pages.
const PAGES_DES_DEUX = `
  base-plateau:base-4 ix-choam:ix-3 im-station:immortality-5 base-mentat:base-4 base-alliances:base-4 ix-conflits:ix-3
  ix-plateau:ix-3 ix-technologies:ix-3 ix-im-intrigues:ix-3+immortality-5 ix-im-imperium:ix-3+immortality-4
  base-reserve:base-4 base-banque:base-5 im-plateau:immortality-4 im-rangee:immortality-4 ix-hagal-couleur:ix-8
  ix-hagal-deck:ix-8 ix-chefs:ix-3 im-paquets:immortality-5 base-eau:base-5 base-couleurs:base-5 base-agents:base-5
  base-score-0:base-5 base-combat:base-5 base-influence:base-5 base-garnison:base-5 ix-cargo:ix-3 ix-cuirasses:ix-3
  im-jetons:immortality-4 im-atomiques:immortality-5 base-reserve-perso:base-5 base-premier:base-5 ix-tessia:ix-2
  ix-hundro:ix-10 base-baron:base-13`;

test('pagesDe : chaque étape d\'une partie avec les deux extensions', () => {
  const lire = (joueurs) => miseEnPlace(
    { boite: 'base', ix: true, epique: false, immortality: true, onze: false, bloodlines: false, tech: false, joueurs })
    .map((etape) => `${etape.id}:${pagesDe(etape).map(({ livret, page }) => `${livret}-${page}`).join('+')}`);
  const attendues = PAGES_DES_DEUX.trim().split(/\s+/);
  assert.deepEqual(lire(2), attendues);
  assert.deepEqual(lire(3), attendues.filter((ligne) => !ligne.startsWith('ix-hagal')));
});

// La marque se teste sans page : un élément de quelques lignes suffit, et sans dictionnaire t() rend la clé.
globalThis.document = { createElement: () => ({ append() {}, setAttribute() {} }) };

test('marque : chaque valeur de `si` qui compte, et l\'ordre quand il y en a deux', () => {
  const textes = (si) => marque({ si }).map(({ className, textContent }) => `${className} ${textContent}`);
  const IX = 'marque table.marque_ix';
  const EPIQUE = 'marque table.marque_epique';
  const IMMORTALITE = 'marque table.marque_immortality';
  const LIGNEES = 'marque table.marque_bloodlines'; // Lot v0.11
  assert.deepEqual(textes(undefined), []);
  assert.deepEqual(textes({ ix: false, epique: false, immortality: false, onze: false }), []);
  assert.deepEqual(textes({ ix: true }), [IX]);
  assert.deepEqual(textes({ epique: true }), [EPIQUE]);
  assert.deepEqual(textes({ ix: true, epique: true }), [EPIQUE]);
  assert.deepEqual(textes({ immortality: true }), [IMMORTALITE]);
  assert.deepEqual(textes({ onze: true }), [IMMORTALITE]);
  assert.deepEqual(textes({ immortality: true, onze: true }), [IMMORTALITE]);
  assert.deepEqual(textes({ ix: false, immortality: true }), [IMMORTALITE]);
  assert.deepEqual(textes({ ix: true, immortality: false }), [IX]);
  assert.deepEqual(textes({ ix: true, immortality: true }), [IX, IMMORTALITE]);
  assert.deepEqual(textes({ epique: true, immortality: true }), [EPIQUE, IMMORTALITE]);
  // Lot v0.11 — Lignées ou son module, toujours après les autres.
  assert.deepEqual(textes({ ix: false, bloodlines: false, tech: false }), []);
  assert.deepEqual(textes({ bloodlines: true }), [LIGNEES]);
  assert.deepEqual(textes({ tech: true }), [LIGNEES]);
  assert.deepEqual(textes({ bloodlines: true, tech: true }), [LIGNEES]);
  assert.deepEqual(textes({ ix: true, tech: false }), [IX]);
  assert.deepEqual(textes({ bloodlines: true, ix: true }), [IX, LIGNEES]);
  assert.deepEqual(textes({ bloodlines: true, immortality: true }), [IMMORTALITE, LIGNEES]);
  assert.deepEqual(textes({ ix: true, immortality: true, bloodlines: true, tech: true }), [IX, IMMORTALITE, LIGNEES]);
  assert.deepEqual(textes({ epique: true, onze: true, tech: true }), [EPIQUE, IMMORTALITE, LIGNEES]);
});

// Lot v0.11 — le bouton d'un renvoi n'a de texte que si la vue connaît l'encadré : sans dictionnaire, ce texte est la clé,
// que les deux dictionnaires doivent porter.
test('renvoi : un texte existe dans i18n pour chaque renvoi que portent les données', () => {
  const textes = (langue) => JSON.parse(readFileSync(new URL(`../i18n/${langue}.json`, import.meta.url), 'utf8'));
  const renvois = [...new Set([...CASES, ...SYMBOLES, ...DONNEES,
    ...PHASES.flatMap((p) => p.blocs.flatMap((bloc) => bloc.gestes))].map((donnee) => donnee.renvoi).filter(Boolean))];
  assert.ok(renvois.length > 0, 'aucun renvoi lu');
  for (const nom of renvois) {
    const [bouton] = renvoi({ renvoi: nom });
    for (const langue of ['fr', 'en']) {
      assert.ok(textes(langue)[bouton.textContent]?.trim(), `${nom} (${langue}) : ${bouton.textContent}`);
    }
  }
});
