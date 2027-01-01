// Lot v0.1 — tests des règles : les combinaisons permises, le refus des autres, ce que chaque mise en place contient.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AXES, DONNEES, LIVRETS, miseEnPlace, permise, vaut } from '../js/regles.js';

// Lot v0.7 — une combinaison : sans extension, sauf ce que l'on dit.
const base = (joueurs, reste = {}) => ({ boite: 'base', ix: false, epique: false, joueurs, ...reste });
const ids = (joueurs) => miseEnPlace(base(joueurs)).map((etape) => etape.id);

const REFUSEES = [
  ['un joueur', base(1)],
  ['cinq joueurs', base(5)],
  ['un nombre en texte', base('3')],
  ['une boîte inconnue', base(3, { boite: 'autre' })],
  ['sans boîte', { ix: false, epique: false, joueurs: 3 }],
  ['sans joueurs', { boite: 'base', ix: false, epique: false }],
  // Lot v0.7
  ['sans Ix dit', { boite: 'base', epique: false, joueurs: 3 }],
  ['sans Partie Épique dite', { boite: 'base', ix: false, joueurs: 3 }],
  ['Ix en texte', base(3, { ix: 'oui' })],
  ['la Partie Épique en nombre', base(3, { ix: true, epique: 1 })],
  ['la Partie Épique sans Ix, à deux', base(2, { epique: true })],
  ['la Partie Épique sans Ix, à trois', base(3, { epique: true })],
  ['la Partie Épique sans Ix, à quatre', base(4, { epique: true })],
  ['un axe de trop', { ...base(3), extension: 'autre' }],
  ['vide', {}],
  ['null', null],
  ['rien', undefined],
];

// Lot v0.7 — les neuf combinaisons permises et, pour chacune, ses étapes : [nom, ix, épique, joueurs, les id].
const COMBINAISONS = [
  ['jeu de base à 2', false, false, 2, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    hagal-couleur hagal-deck base-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat
    base-influence base-garnison base-reserve-perso base-premier base-baron`],
  ['jeu de base à 3', false, false, 3, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    base-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison base-reserve-perso base-premier base-baron`],
  ['jeu de base à 4', false, false, 4, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    base-chefs base-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence
    base-garnison base-reserve-perso base-premier base-baron`],
  ['avec Ix à 2', true, false, 2, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-hagal-couleur ix-hagal-deck ix-chefs base-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['avec Ix à 3', true, false, 3, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs base-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia
    ix-hundro base-baron`],
  ['avec Ix à 4', true, false, 4, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs base-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia
    ix-hundro base-baron`],
  ['Partie Épique à 2', true, true, 2, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-hagal-couleur ix-hagal-deck ix-chefs epique-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo ix-cuirasses
    base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique à 3', true, true, 3, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs epique-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue
    base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique à 4', true, true, 4, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs epique-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue
    base-premier ix-tessia ix-hundro base-baron`],
].map(([nom, ix, epique, joueurs, liste]) => ({ nom, combinaison: base(joueurs, { ix, epique }), ids: liste.trim().split(/\s+/) }));

test('les axes : la boîte de base, Ix, la Partie Épique, deux à quatre joueurs', () => {
  assert.deepEqual(AXES, { boite: ['base'], ix: [false, true], epique: [false, true], joueurs: [2, 3, 4] });
});

test('neuf combinaisons sont permises : de deux à quatre joueurs, sans Ix, avec Ix, et en Partie Épique', () => {
  for (const { nom, combinaison } of COMBINAISONS) assert.equal(permise(combinaison), true, nom);
  const toutes = [false, true].flatMap((ix) => [false, true].flatMap((epique) => [2, 3, 4]
    .map((joueurs) => base(joueurs, { ix, epique }))));
  assert.equal(toutes.filter(permise).length, 9);
});

test('chacune des neuf combinaisons a ses étapes, dans l\'ordre de la table', () => {
  for (const { nom, combinaison, ids: attendus } of COMBINAISONS) {
    assert.deepEqual(miseEnPlace(combinaison).map((etape) => etape.id), attendus, nom);
  }
});

// Les étapes d'une même place : sans extension, puis ce qui la remplace.
const REMPLACEMENTS = [
  ['base-conflits', 'ix-conflits', 'epique-conflits'],
  ['base-intrigues', 'ix-intrigues'],
  ['base-imperium', 'ix-imperium'],
  ['hagal-couleur', 'ix-hagal-couleur'],
  ['hagal-deck', 'ix-hagal-deck'],
  ['base-chefs', 'ix-chefs'],
  ['base-paquets', 'epique-paquets'],
  ['base-garnison', 'epique-garnison'],
];

test('une étape et ce qui la remplace : jamais les deux, jamais aucune', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    const presentes = miseEnPlace(combinaison).map((etape) => etape.id);
    for (const famille of REMPLACEMENTS) {
      // La Maison Hagal n'est là qu'à deux.
      const attendu = famille[0].startsWith('hagal') && combinaison.joueurs !== 2 ? 0 : 1;
      assert.equal(famille.filter((id) => presentes.includes(id)).length, attendu, `${nom} : ${famille.join(', ')}`);
    }
  }
});

test('le deck Conflit : 1, 5 et 4 cartes ; en Partie Épique, 5 de niveau II et 5 de niveau III', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    const piles = miseEnPlace(combinaison).filter((etape) => etape.pile).map((etape) => etape.pile);
    const attendue = combinaison.epique
      ? [{ cartes: 5, niveau: 'II' }, { cartes: 5, niveau: 'III' }]
      : [{ cartes: 1, niveau: 'I' }, { cartes: 5, niveau: 'II' }, { cartes: 4, niveau: 'III' }];
    assert.deepEqual(piles, [attendue], nom);
  }
});

// La page qu'ouvre le lien d'une étape d'extension ; les autres « ix- » sont à la page 3.
const PAGES_IX = { 'ix-tessia': 2, 'ix-hagal-couleur': 8, 'ix-hagal-deck': 8, 'ix-hundro': 10 };

test('la première source : le livret d\'Ix, à sa page, pour une étape d\'extension ; le livret de base pour les autres', () => {
  for (const { id, sources: [premiere] } of DONNEES) {
    if (id.startsWith('ix-')) assert.deepEqual(premiere, { livret: 'ix', page: PAGES_IX[id] ?? 3 }, id);
    else if (id.startsWith('epique-')) assert.deepEqual(premiere, { livret: 'ix', page: 10 }, id);
    else assert.equal(premiere.livret, 'base', id);
  }
});

test('toute autre combinaison est refusée, et sa mise en place lève une exception', () => {
  for (const [nom, combinaison] of REFUSEES) {
    assert.equal(permise(combinaison), false, nom);
    assert.throws(() => miseEnPlace(combinaison), nom);
  }
});

test('une mise en place garde l\'ordre des données et ne prend que les étapes de ce nombre de joueurs et de ces boîtes', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    assert.deepEqual(miseEnPlace(combinaison), DONNEES.filter((donnee) => donnee.joueurs.includes(combinaison.joueurs)
      && Object.entries(donnee.si ?? {}).every(([axe, valeur]) => combinaison[axe] === valeur)), nom);
  }
});

// Lot v0.8
test('vaut : les nombres de joueurs nommés, et chaque axe de `si`', () => {
  const partie = { boite: 'base', ix: true, epique: false, joueurs: 3 };
  const CAS = [
    [{}, true],
    [{ joueurs: [2, 3] }, true],
    [{ joueurs: [4] }, false],
    [{ joueurs: [] }, false],
    [{ si: {} }, true],
    [{ si: { ix: true } }, true],
    [{ si: { ix: false } }, false],
    [{ si: { ix: true, epique: false } }, true],
    [{ si: { ix: true, epique: true } }, false],
    [{ si: { ix: true }, joueurs: [2] }, false],
    [{ si: { ix: false }, joueurs: [3] }, false],
    [{ si: { ix: true }, joueurs: [3] }, true],
  ];
  for (const [ligne, attendu] of CAS) assert.equal(vaut(ligne, partie), attendu, JSON.stringify(ligne));
});

test('la Maison Hagal n\'est là qu\'à deux', () => {
  const hagal = ['hagal-couleur', 'hagal-deck'];
  assert.deepEqual(ids(2).filter((id) => hagal.includes(id)), hagal);
  for (const joueurs of [3, 4]) assert.ok(!ids(joueurs).some((id) => hagal.includes(id)), `${joueurs} joueurs`);
});

test('le marqueur Score part de 0 à deux et trois, de 1 à quatre', () => {
  const score = (joueurs) => ids(joueurs).filter((id) => id.startsWith('base-score'));
  assert.deepEqual([score(2), score(3), score(4)], [['base-score-0'], ['base-score-0'], ['base-score-1']]);
});

test('chaque étape a un titre et un texte dans les deux langues, et des pages qui existent', () => {
  for (const { id, titre, texte, sources } of DONNEES) {
    for (const langue of ['fr', 'en']) assert.ok(titre[langue]?.trim() && texte[langue]?.trim(), `${id} (${langue})`);
    assert.ok(sources.length > 0, id);
    for (const { livret, page } of sources) assert.ok(page >= 1 && page <= LIVRETS[livret].pages, id);
  }
});
