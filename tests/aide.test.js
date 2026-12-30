// Lot v0.3 — tests de l'aide de jeu : ses données et leurs sources, le filtre des cases, la recherche des symboles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES, chercherCases, chercherSymboles, ICONES, quantite, RECHERCHES, SYMBOLES } from '../js/aide.js';
import { LIVRETS } from '../js/regles.js';

const LANGUES = ['fr', 'en'];
const RESSOURCES = ['solari', 'epice', 'eau'];
const SORTES = [...RESSOURCES, 'troupe', 'carte', 'intrigue', 'influence', 'persuasion', 'vol', 'espace', 'mentat',
  'agent', 'bonus'];

const rempli = (texte) => typeof texte === 'string' && texte.trim() !== '';
const pageValable = (livret, page) => Number.isInteger(page) && page >= 1 && page <= LIVRETS[livret].pages;

function verifierSources({ id, sources }) {
  assert.ok(sources.length > 0, `${id} : sans source`);
  for (const { livret, page } of sources) {
    assert.ok(Object.hasOwn(LIVRETS, livret), `${id} : livret inconnu ${livret}`);
    assert.ok(pageValable(livret, page), `${id} : page ${page} absente du livret ${livret}`);
  }
}

test('les identifiants sont uniques', () => {
  for (const liste of [CASES, SYMBOLES]) {
    assert.equal(new Set(liste.map(({ id }) => id)).size, liste.length);
  }
});

test('chaque case a ses noms, ses notes, ses sources et sa page dans les deux langues', () => {
  for (const lieu of CASES) {
    for (const langue of LANGUES) {
      assert.ok(rempli(lieu.nom[langue]), `${lieu.id} : nom ${langue}`);
      if (lieu.note) assert.ok(rempli(lieu.note[langue]), `${lieu.id} : note ${langue}`);
      assert.ok(pageValable('base', lieu.page[langue]), `${lieu.id} : page ${langue}`);
    }
    verifierSources(lieu);
    assert.equal(lieu.page.en, lieu.sources[0].page, `${lieu.id} : la page anglaise n'est pas celle de la source`);
  }
});

test('chaque case a une icône et des sortes de gain connues', () => {
  for (const lieu of CASES) {
    assert.ok(ICONES.includes(lieu.icone), `${lieu.id} : icône ${lieu.icone}`);
    for (const [sorte, n] of lieu.gains) {
      assert.ok(SORTES.includes(sorte), `${lieu.id} : gain ${sorte}`);
      assert.ok(Number.isInteger(n) && n > 0, `${lieu.id} : ${sorte} ${n}`);
    }
    for (const paire of [lieu.cout, lieu.controle].filter(Boolean)) {
      assert.ok(RESSOURCES.includes(paire[0]), `${lieu.id} : ressource ${paire[0]}`);
    }
  }
});

test('chaque symbole a ses dessins, son nom, son texte et ses sources', () => {
  for (const symbole of SYMBOLES) {
    assert.ok(symbole.dessins.length > 0, `${symbole.id} : sans dessin`);
    for (const langue of LANGUES) {
      assert.ok(rempli(symbole.nom[langue]), `${symbole.id} : nom ${langue}`);
      assert.ok(rempli(symbole.texte[langue]), `${symbole.id} : texte ${langue}`);
    }
    assert.equal(typeof symbole.mots, 'string', `${symbole.id} : mots`);
    verifierSources(symbole);
  }
});

// Pour chaque choix : les cases et leur quantité, dans l'ordre ; puis celles de Combat.
const FILTRE = {
  solari: [
    'vendre-melange 12, conspirer 5, conclure-contrat 3, richesse 2',
    '',
  ],
  epice: [
    'grande-etendue 3, bassin-hagga 2, bassin-imperial 1',
    'grande-etendue 3, bassin-hagga 2, bassin-imperial 1',
  ],
  eau: [
    'long-courrier 2, distilles 1, sietch-tabr 1',
    'long-courrier 2, distilles 1, sietch-tabr 1',
  ],
  troupe: [
    'long-courrier 5, rallier-troupes 4, conspirer 2, guerriers-endurcis 2, hall-oratoire 1, arrakeen 1, carthag 1, sietch-tabr 1',
    'long-courrier 5, guerriers-endurcis 2, arrakeen 1, carthag 1, sietch-tabr 1',
  ],
  carte: [
    'station-recherche 3, selection-genetique 2, mentat 1, arrakeen 1',
    'station-recherche 3, arrakeen 1',
  ],
  intrigue: [
    'conspirer 1, secrets 1, carthag 1',
    'carthag 1',
  ],
  influence: [
    'conspirer 1, richesse 1, long-courrier 1, espace-plisse 1, selection-genetique 1, secrets 1, guerriers-endurcis 1, distilles 1',
    'long-courrier 1, guerriers-endurcis 1, distilles 1',
  ],
  persuasion: [
    'haut-conseil 2, hall-oratoire 1',
    '',
  ],
  agent: [
    'mentat 1, maitre-armes 1',
    '',
  ],
  detruire: [
    'selection-genetique 1',
    '',
  ],
};

const resultat = (quoi, combat) => chercherCases(quoi, combat).map((lieu) => `${lieu.id} ${quantite(lieu, quoi)}`).join(', ');

test('le filtre propose dix choix', () => {
  assert.deepEqual(RECHERCHES, Object.keys(FILTRE));
});

for (const [quoi, [toutes, combat]] of Object.entries(FILTRE)) {
  test(`le filtre « ${quoi} », avec et sans Combat`, () => {
    assert.equal(resultat(quoi, false), toutes);
    assert.equal(resultat(quoi, true), combat);
  });
}

test('sans choix, les cases gardent leur ordre', () => {
  assert.deepEqual(chercherCases(null, false), CASES);
  assert.deepEqual(chercherCases(null, true), CASES.filter((lieu) => lieu.combat));
});

test('filtrer ne change pas l\'ordre des données', () => {
  const ordre = CASES.map(({ id }) => id);
  for (const quoi of RECHERCHES) chercherCases(quoi, false);
  assert.deepEqual(CASES.map(({ id }) => id), ordre);
});

const trouves = (saisie, langue) => chercherSymboles(saisie, langue).map(({ id }) => id);

test('la recherche ignore les accents et la casse, et lit les mots voisins', () => {
  assert.deepEqual(trouves('epee', 'fr'), ['epee']);
  assert.deepEqual(trouves('RESERVE', 'fr'), ['controle', 'detruire', 'espace', 'perdre', 'persuasion', 'troupe']);
  assert.deepEqual(trouves('losange', 'fr'), ['influence', 'choix', 'persuasion']);
  assert.deepEqual(trouves('trash', 'fr'), ['detruire']);
  assert.deepEqual(trouves('carte fremen', 'fr'), ['lien']);
  assert.deepEqual(trouves('fremen', 'en'), ['lien', 'influence']);
  assert.deepEqual(trouves('zzz', 'fr'), []);
});

test('la recherche ignore la forme de l\'apostrophe', () => {
  const attendu = trouves('d’intrigue', 'fr');
  assert.ok(attendu.includes('vol'));
  assert.deepEqual(trouves('d\'intrigue', 'fr'), attendu);
});

test('une saisie vide rend tous les symboles, dans l\'ordre alphabétique de la langue', () => {
  for (const langue of LANGUES) {
    const noms = chercherSymboles('  ', langue).map(({ nom }) => nom[langue]);
    assert.equal(noms.length, SYMBOLES.length);
    assert.deepEqual(noms, [...noms].sort((a, b) => a.localeCompare(b, langue)));
  }
});
