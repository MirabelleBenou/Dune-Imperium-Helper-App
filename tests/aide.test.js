// Lot v0.3 — tests de l'aide de jeu : ses données et leurs sources, le filtre des cases, la recherche des symboles.
// Lot v0.8 — ce qui suit les boîtes prises : ce qui vaut sans Ix ne bouge pas, ce qui vaut avec Ix est écrit en clair.
// Lot v0.10 — de même avec Immortalité, seule puis avec Ix.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CASES, chercherCases, chercherSymboles, choixRevient, ICONES, quantite, RECHERCHES, RECHERCHES_DES_BOITES, recherches,
  SYMBOLES,
} from '../js/aide.js';
import { PHASES } from '../js/manche.js';
import { LIVRETS, vaut } from '../js/regles.js';
import { dessinDuChoix, dessinDuGain } from '../js/vues-aide.js';

const LANGUES = ['fr', 'en'];
const RESSOURCES = ['solari', 'epice', 'eau'];
const SORTES = [...RESSOURCES, 'troupe', 'carte', 'intrigue', 'influence', 'persuasion', 'vol', 'espace', 'mentat',
  'agent', 'bonus', 'technologie', 'negociateur', 'cuirasse', 'cargo', 'recherche'];

// Lot v0.8 — les deux parties : sans extension, et avec Ix.
// Lot v0.10 — et deux de plus : avec Immortalité, seule ou avec Ix.
// Lot v0.11 — sans Lignées ni son module.
const BASE = { joueurs: 3, ix: false, epique: false, immortality: false, onze: false, bloodlines: false, tech: false };
const IX = { ...BASE, ix: true };
const IM = { ...BASE, immortality: true };
const IX_IM = { ...IX, immortality: true };
// Les huit sortes de partie.
const SORTES_DE_PARTIE = [
  BASE, IX, { ...IX, epique: true }, IM, { ...IM, onze: true }, IX_IM, { ...IX_IM, onze: true },
  { ...IX_IM, epique: true },
];
const casesDe = (partie) => CASES.filter((lieu) => vaut(lieu, partie));
const symbolesDe = (partie) => SYMBOLES.filter((symbole) => vaut(symbole, partie));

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
      assert.ok(pageValable(lieu.sources[0].livret, lieu.page[langue]), `${lieu.id} : page ${langue}`);
    }
    verifierSources(lieu);
    assert.equal(lieu.page.en, lieu.sources[0].page, `${lieu.id} : la page anglaise n'est pas celle de la source`);
  }
});

test('chaque case a une icône et des sortes de gain connues', () => {
  for (const lieu of CASES) {
    assert.ok(ICONES.includes(lieu.icone), `${lieu.id} : icône ${lieu.icone}`);
    for (const [sorte, n] of [...lieu.gains, ...(lieu.choix ?? [])]) {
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

// Lot v0.3 — le tableau de contrôle des 22 cases, écrit en clair :
// icône | Combat | coût | gains | requis | échange | vente (Épice Solari) | Contrôle | page fr/en | note
const TABLEAU = {
  'conspirer':
    'empereur | - | epice 4 | influence 1, solari 5, troupe 2, intrigue 1 | - | - | - | - | p. 17/17 | -',
  'richesse':
    'empereur | - | - | influence 1, solari 2 | - | - | - | - | p. 18/18 | -',
  'long-courrier':
    'guilde | combat | epice 6 | influence 1, troupe 5, eau 2 | - | - | - | - | p. 18/17 | -',
  'espace-plisse':
    'guilde | - | - | influence 1, espace 1 | - | - | - | - | p. 17/17 | note',
  'selection-genetique':
    'bene | - | epice 2 | influence 1 | - | echange | - | - | p. 18/18 | note',
  'secrets':
    'bene | - | - | influence 1, intrigue 1, vol 1 | - | - | - | - | p. 18/18 | note',
  'guerriers-endurcis':
    'fremen | combat | eau 1 | influence 1, troupe 2 | - | - | - | - | p. 17/17 | -',
  'distilles':
    'fremen | combat | - | influence 1, eau 1 | - | - | - | - | p. 17/18 | -',
  'haut-conseil':
    'landsraad | - | solari 5 | persuasion 2 | - | - | - | - | p. 18/17 | note',
  'hall-oratoire':
    'landsraad | - | - | troupe 1, persuasion 1 | - | - | - | - | p. 18/17 | note',
  'mentat':
    'landsraad | - | solari 2 | carte 1, mentat 1 | - | - | - | - | p. 18/18 | note',
  'rallier-troupes':
    'landsraad | - | solari 4 | troupe 4 | - | - | - | - | p. 18/18 | -',
  'maitre-armes':
    'landsraad | - | solari 8 | agent 1 | - | - | - | - | p. 18/18 | note',
  'arrakeen':
    'cite | combat | - | troupe 1, carte 1 | - | - | - | solari 1 | p. 17/17 | -',
  'carthag':
    'cite | combat | - | troupe 1, intrigue 1 | - | - | - | solari 1 | p. 17/17 | -',
  'station-recherche':
    'cite | combat | eau 2 | carte 3 | - | - | - | - | p. 18/18 | -',
  'sietch-tabr':
    'cite | combat | - | troupe 1, eau 1 | requis fremen | - | - | - | p. 18/18 | -',
  'vendre-melange':
    'commerce | - | epice au choix | - | - | - | 2 6, 3 8, 4 10, 5 12 | - | p. 18/18 | note',
  'conclure-contrat':
    'commerce | - | - | solari 3 | - | - | - | - | p. 17/18 | -',
  'bassin-imperial':
    'commerce | combat | - | epice 1, bonus 1 | - | - | - | epice 1 | p. 17/18 | -',
  'bassin-hagga':
    'commerce | combat | eau 1 | epice 2, bonus 1 | - | - | - | - | p. 17/17 | -',
  'grande-etendue':
    'commerce | combat | eau 2 | epice 3, bonus 1 | - | - | - | - | p. 17/17 | -',
};

const paires = (liste) => liste.map(([a, b]) => `${a} ${b}`).join(', ');

const decrire = (lieu) => [
  lieu.icone,
  lieu.combat ? 'combat' : '-',
  lieu.cout ? `${lieu.cout[0]} ${lieu.cout[1] ?? 'au choix'}` : '-',
  paires(lieu.gains) || '-',
  lieu.requis ? `requis ${lieu.requis}` : '-',
  lieu.echange ? 'echange' : '-',
  paires(lieu.vente ?? []) || '-',
  lieu.controle ? paires([lieu.controle]) : '-',
  `p. ${lieu.page.fr}/${lieu.page.en}`,
  lieu.note ? 'note' : '-',
].join(' | ');

test('les 22 cases sont celles du tableau de contrôle, dans son ordre', () => {
  assert.deepEqual(casesDe(BASE).map(({ id }) => id), Object.keys(TABLEAU));
  for (const lieu of casesDe(BASE)) assert.equal(decrire(lieu), TABLEAU[lieu.id], lieu.id);
});

// Lot v0.8 — les quatre cases de l'extension, au même format ; puis les gains au choix et le renvoi.
const TABLEAU_IX = {
  'negociation-technologie': [
    'landsraad | - | - | persuasion 1 | - | - | - | - | p. 12/12 | note', 'technologie 1 -1, negociateur 1', 'technologies'],
  'cuirasse': [
    'landsraad | - | solari 3 | cuirasse 1, technologie 1 | - | - | - | - | p. 12/12 | note', '-', 'technologies'],
  'contrebande': [
    'commerce | - | - | solari 1, cargo 1 | - | - | - | - | p. 12/12 | note', '-', 'cargo'],
  'expedition-interstellaire': [
    'commerce | - | - | cargo 2 | requis guilde | - | - | - | p. 12/12 | note', '-', 'cargo'],
};

test('les quatre cases de l\'extension sont celles du tableau de contrôle', () => {
  const neuves = CASES.filter((lieu) => lieu.si?.ix);
  assert.deepEqual(neuves.map(({ id }) => id), Object.keys(TABLEAU_IX));
  for (const lieu of neuves) {
    const choix = (lieu.choix ?? []).map((gain) => gain.join(' ')).join(', ') || '-';
    assert.deepEqual([decrire(lieu), choix, lieu.renvoi], TABLEAU_IX[lieu.id], lieu.id);
    assert.equal(lieu.sources[0].livret, 'ix', lieu.id);
  }
});

const IDS_CASES_IX = [
  'conspirer', 'richesse', 'long-courrier', 'espace-plisse', 'selection-genetique', 'secrets', 'guerriers-endurcis',
  'distilles', 'haut-conseil', 'negociation-technologie', 'mentat', 'cuirasse', 'maitre-armes', 'arrakeen', 'carthag',
  'station-recherche', 'sietch-tabr', 'contrebande', 'expedition-interstellaire', 'bassin-imperial', 'bassin-hagga',
  'grande-etendue',
];

test('avec Ix, les 22 cases, une par une', () => {
  assert.equal(IDS_CASES_IX.length, 22);
  assert.deepEqual(casesDe(IX).map(({ id }) => id), IDS_CASES_IX);
});

const IDS_SYMBOLES = [
  'acquerir', 'espace', 'agent', 'alliance', 'controle', 'carte', 'intrigue', 'lien', 'enjeu', 'requis',
  'influence', 'choix', 'perdre', 'faiseur', 'mentat', 'cout', 'persuasion', 'rappel', 'ressources', 'repli',
  'anneau', 'vol', 'epee', 'detruire', 'troupe', 'pv',
];

test('les 26 symboles sont là, dans leur ordre', () => {
  assert.equal(IDS_SYMBOLES.length, 26);
  assert.deepEqual(symbolesDe(BASE).map(({ id }) => id), IDS_SYMBOLES);
});

// Lot v0.8
const IDS_SYMBOLES_IX = [
  'acquerir-ix', 'espace', 'agent', 'alliance', 'controle-ix', 'carte', 'intrigue', 'lien', 'enjeu', 'requis',
  'influence', 'choix', 'perdre', 'faiseur', 'mentat', 'cout', 'persuasion', 'rappel', 'ressources', 'repli',
  'anneau', 'vol', 'epee-ix', 'detruire', 'troupe', 'pv', 'technologie', 'negociateur', 'cargo', 'dividendes',
  'cuirasse', 'unite', 'defausser', 'decharger', 'infiltration', 'retourner', 'repere-ix', 'carte-epique',
];

test('avec Ix, les 38 symboles, un par un', () => {
  assert.equal(IDS_SYMBOLES_IX.length, 38);
  assert.deepEqual(symbolesDe(IX).map(({ id }) => id), IDS_SYMBOLES_IX);
});

test('chaque renvoi mène à un encadré qui existe', () => {
  const encadres = PHASES.flatMap((phase) => phase.encadres ?? []);
  const renvois = [...CASES, ...SYMBOLES].filter(({ renvoi }) => renvoi);
  assert.ok(renvois.length > 0, 'aucun renvoi lu');
  for (const item of renvois) {
    const encadre = encadres.find((candidat) => candidat.id === item.renvoi);
    assert.ok(encadre, `${item.id} : encadré ${item.renvoi} absent`);
    // Lot v0.10 — le renvoi et son encadré se montrent dans les mêmes parties.
    for (const partie of SORTES_DE_PARTIE) {
      assert.equal(vaut(encadre, partie), vaut(item, partie), `${item.id} : ${JSON.stringify(partie)}`);
    }
  }
});

test('chaque dessin que l\'écran demande existe dans index.html', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const demandes = new Set([
    // Ce que l'écran pose de lui-même : le Combat, le requis, le coût d'un échange, les deux ressources d'une vente.
    'combat', 'i-fremen', 'i-guilde', 'detruire', 'cout', 'carte', 'epice', 'solari',
    ...ICONES.map((icone) => `i-${icone}`),
    ...CASES.flatMap((lieu) => [
      ...lieu.gains.map(([sorte]) => dessinDuGain(sorte, lieu.icone)),
      ...[lieu.cout, lieu.controle].filter(Boolean).map(([sorte]) => sorte),
      // Lot v0.8 — un gain au choix a son dessin ; un prix baissé change de dessin.
      ...(lieu.choix ?? []).map(([sorte, , reduction]) => `${sorte}${reduction ?? ''}`),
    ]),
    ...recherches(IX_IM).map(dessinDuChoix),
    ...SYMBOLES.flatMap((symbole) => symbole.dessins),
  ]);
  const absents = [...demandes].filter((id) => !page.includes(`<symbol id="y-${id}"`));
  assert.deepEqual(absents, []);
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

const resultat = (quoi, combat, partie = BASE) => chercherCases(quoi, combat, partie)
  .map((lieu) => `${lieu.id} ${quantite(lieu, quoi)}`).join(', ');

test('le filtre propose dix choix', () => {
  assert.deepEqual(RECHERCHES, Object.keys(FILTRE));
  assert.deepEqual(recherches(BASE), Object.keys(FILTRE));
});

for (const [quoi, [toutes, combat]] of Object.entries(FILTRE)) {
  test(`le filtre « ${quoi} », avec et sans Combat`, () => {
    assert.equal(resultat(quoi, false), toutes);
    assert.equal(resultat(quoi, true), combat);
  });
}

// Lot v0.8 — avec Ix : trois choix de plus, et les cases de l'extension à la place de celles qu'elle recouvre.
const FILTRE_IX = {
  solari: ['conspirer 5, richesse 2, contrebande 1', ''],
  epice: FILTRE.epice,
  eau: FILTRE.eau,
  troupe: [
    'long-courrier 5, conspirer 2, guerriers-endurcis 2, arrakeen 1, carthag 1, sietch-tabr 1',
    'long-courrier 5, guerriers-endurcis 2, arrakeen 1, carthag 1, sietch-tabr 1',
  ],
  carte: FILTRE.carte,
  intrigue: FILTRE.intrigue,
  influence: FILTRE.influence,
  persuasion: ['haut-conseil 2, negociation-technologie 1', ''],
  agent: FILTRE.agent,
  detruire: FILTRE.detruire,
  technologie: ['negociation-technologie 1, cuirasse 1', ''],
  cargo: ['expedition-interstellaire 2, contrebande 1', ''],
  cuirasse: ['cuirasse 1', ''],
};

test('avec Ix, le filtre propose treize choix', () => {
  assert.deepEqual(recherches(IX), Object.keys(FILTRE_IX));
  assert.equal(recherches(IX).length, 13);
});

for (const [quoi, [toutes, combat]] of Object.entries(FILTRE_IX)) {
  test(`avec Ix, le filtre « ${quoi} », avec et sans Combat`, () => {
    assert.equal(resultat(quoi, false, IX), toutes);
    assert.equal(resultat(quoi, true, IX), combat);
  });
}

test('sans choix, les cases gardent leur ordre', () => {
  for (const partie of [BASE, IX]) {
    assert.deepEqual(chercherCases(null, false, partie), casesDe(partie));
    assert.deepEqual(chercherCases(null, true, partie), casesDe(partie).filter((lieu) => lieu.combat));
  }
});

test('filtrer ne change pas l\'ordre des données', () => {
  const ordre = CASES.map(({ id }) => id);
  for (const quoi of recherches(IX)) chercherCases(quoi, false, IX);
  assert.deepEqual(CASES.map(({ id }) => id), ordre);
});

const trouves = (saisie, langue, partie = BASE) => chercherSymboles(saisie, langue, partie).map(({ id }) => id);

// [saisie, langue, résultat dans l'ordre]
const SAISIES = [
  ['épées', 'fr', 'epee'],
  ['RESERVE', 'fr', 'controle detruire espace perdre persuasion troupe'],
  ['reserve', 'en', 'espace persuasion detruire'],
  ['troupes', 'fr', 'perdre repli troupe controle epee'],
  ['agents', 'fr', 'agent rappel anneau faiseur mentat troupe'],
  ['agent conflit', 'fr', 'mentat troupe'],
  // Un seul mot dans le nom ne fait pas passer devant : « Rappeler un Agent » reste derrière « Mentat ».
  ['agent manche', 'fr', 'mentat rappel'],
  ['eau', 'fr', 'ressources'],
  ['PV', 'fr', 'pv'],
  ['VP', 'en', 'pv'],
  ['victory points', 'en', 'pv'],
  ['d‘intrigue', 'fr', 'intrigue vol'],
  ['losange', 'fr', 'influence choix persuasion'],
  ['trash', 'fr', 'detruire'],
  ['carte fremen', 'fr', 'lien'],
  ['fremen', 'en', 'lien influence'],
  ['zzz', 'fr', ''],
];

for (const [saisie, langue, attendu] of SAISIES) {
  test(`la recherche « ${saisie} » (${langue})`, () => {
    assert.equal(trouves(saisie, langue).join(' '), attendu);
  });
}

test('la recherche ignore la forme de l\'apostrophe', () => {
  for (const apostrophe of ['\'', '’', '‘', 'ʼ']) {
    assert.deepEqual(trouves(`d${apostrophe}intrigue`, 'fr'), ['intrigue', 'vol'], apostrophe);
  }
});

// Lot v0.8
const SAISIES_IX = [
  ['cuirassé', 'fr', 'cuirasse controle-ix epee-ix unite'],
  ['tuile', 'fr', 'retourner acquerir-ix technologie negociateur'],
  ['cargo', 'fr', 'cargo dividendes'],
  ['freighter', 'en', 'cargo'],
  ['unité', 'fr', 'unite cuirasse'],
  ['ix', 'en', 'repere-ix technologie cuirasse cargo negociateur unite'],
  ['épées', 'fr', 'epee-ix'],
  ['acheter', 'fr', 'acquerir-ix technologie persuasion'],
  ['buy', 'en', 'acquerir-ix technologie persuasion negociateur'],
  ['négocier', 'fr', 'negociateur'],
  ['engrenage', 'fr', 'technologie negociateur'],
  ['gear', 'en', 'technologie negociateur'],
  ['bouclier', 'fr', 'cargo'],
  ['shield', 'en', 'cargo'],
  ['infiltrer', 'fr', 'infiltration'],
];

for (const [saisie, langue, attendu] of SAISIES_IX) {
  test(`avec Ix, la recherche « ${saisie} » (${langue})`, () => {
    assert.equal(trouves(saisie, langue, IX).join(' '), attendu);
  });
}

test('une saisie vide rend tous les symboles, dans l\'ordre alphabétique de la langue', () => {
  for (const partie of [BASE, IX]) {
    for (const langue of LANGUES) {
      const noms = chercherSymboles('  ', langue, partie).map(({ nom }) => nom[langue]);
      assert.equal(noms.length, symbolesDe(partie).length);
      assert.deepEqual(noms, [...noms].sort((a, b) => a.localeCompare(b, langue)));
    }
  }
});

test('le bonus de Contrôle ne s\'ajoute pas, deux gains de la même sorte s\'additionnent', () => {
  const lieu = { gains: [['eau', 1], ['troupe', 1], ['eau', 2]], controle: ['eau', 5] };
  assert.equal(quantite(lieu, 'eau'), 3);
  assert.equal(quantite(lieu, 'solari'), 0);
});

// Lot v0.10 — avec Immortalité, seule puis avec Ix : les cases et les symboles, un par un.
const IDS_CASES_IM = [
  'conspirer', 'richesse', 'long-courrier', 'espace-plisse', 'selection-genetique', 'secrets', 'guerriers-endurcis',
  'distilles', 'haut-conseil', 'hall-oratoire', 'mentat', 'rallier-troupes', 'maitre-armes', 'arrakeen', 'carthag',
  'station-recherche-im', 'sietch-tabr', 'vendre-melange', 'conclure-contrat', 'bassin-imperial', 'bassin-hagga',
  'grande-etendue',
];
const IDS_CASES_IX_IM = [
  'conspirer', 'richesse', 'long-courrier', 'espace-plisse', 'selection-genetique', 'secrets', 'guerriers-endurcis',
  'distilles', 'haut-conseil', 'negociation-technologie', 'mentat', 'cuirasse', 'maitre-armes', 'arrakeen', 'carthag',
  'station-recherche-im', 'sietch-tabr', 'contrebande', 'expedition-interstellaire', 'bassin-imperial', 'bassin-hagga',
  'grande-etendue',
];
const IDS_SYMBOLES_IM = [
  'acquerir', 'espace', 'agent', 'alliance', 'controle', 'carte', 'intrigue', 'lien', 'enjeu', 'requis',
  'influence', 'choix', 'perdre', 'faiseur', 'mentat', 'cout', 'persuasion-im', 'rappel', 'ressources', 'repli',
  'anneau', 'vol', 'epee', 'detruire', 'troupe-im', 'pv', 'specimen', 'recherche', 'tleilaxu', 'marqueur', 'greffe',
  'combat-carte', 'detruire-intrigue', 'atomiques', 'forces-reconquises', 'repere-im',
];
const IDS_SYMBOLES_IX_IM = [
  'acquerir-ix', 'espace', 'agent', 'alliance', 'controle-ix', 'carte', 'intrigue', 'lien', 'enjeu', 'requis',
  'influence', 'choix', 'perdre', 'faiseur', 'mentat', 'cout', 'persuasion-im', 'rappel', 'ressources', 'repli',
  'anneau', 'vol', 'epee-ix', 'detruire', 'troupe-im', 'pv', 'technologie', 'negociateur', 'cargo', 'dividendes',
  'cuirasse', 'unite', 'defausser', 'decharger', 'infiltration', 'retourner', 'repere-ix', 'carte-epique',
  'specimen', 'recherche', 'tleilaxu', 'marqueur', 'greffe', 'combat-carte-ix', 'detruire-intrigue', 'atomiques',
  'forces-reconquises', 'repere-im',
];

test('avec Immortalité, seule puis avec Ix : les 22 cases, une par une', () => {
  assert.deepEqual([IDS_CASES_IM.length, IDS_CASES_IX_IM.length], [22, 22]);
  assert.deepEqual(casesDe(IM).map(({ id }) => id), IDS_CASES_IM);
  assert.deepEqual(casesDe(IX_IM).map(({ id }) => id), IDS_CASES_IX_IM);
});

test('avec Immortalité, seule puis avec Ix : 36 puis 48 symboles, un par un', () => {
  assert.deepEqual([IDS_SYMBOLES_IM.length, IDS_SYMBOLES_IX_IM.length], [36, 48]);
  assert.deepEqual(symbolesDe(IM).map(({ id }) => id), IDS_SYMBOLES_IM);
  assert.deepEqual(symbolesDe(IX_IM).map(({ id }) => id), IDS_SYMBOLES_IX_IM);
});

test('la Station de Recherche d\'Immortalité est au tableau de contrôle', () => {
  const lieu = CASES.find(({ id }) => id === 'station-recherche-im');
  assert.equal(decrire(lieu), 'cite | combat | eau 2 | carte 2, recherche 1 | - | - | - | - | p. 16/16 | -');
  assert.equal(lieu.renvoi, 'bene-tleilax');
  assert.equal(lieu.sources[0].livret, 'immortality');
});

// Avec Immortalité : un choix de plus, et la Station de Recherche changée ; le reste comme sans elle.
const AVEC_IM = {
  carte: [
    'selection-genetique 2, station-recherche-im 2, mentat 1, arrakeen 1',
    'station-recherche-im 2, arrakeen 1',
  ],
  recherche: ['station-recherche-im 1', 'station-recherche-im 1'],
};
const FILTRE_IM = { ...FILTRE, ...AVEC_IM };
const FILTRE_IX_IM = { ...FILTRE_IX, ...AVEC_IM };

test('avec Immortalité, le filtre propose onze choix, quatorze avec Ix', () => {
  assert.deepEqual(recherches(IM), Object.keys(FILTRE_IM));
  assert.deepEqual(recherches(IX_IM), Object.keys(FILTRE_IX_IM));
  assert.deepEqual([recherches(IM).length, recherches(IX_IM).length], [11, 14]);
  assert.deepEqual(RECHERCHES_DES_BOITES, { ix: ['technologie', 'cargo', 'cuirasse'], immortality: ['recherche'] });
});

for (const [nom, partie, filtre] of [['Immortalité', IM, FILTRE_IM], ['Ix et Immortalité', IX_IM, FILTRE_IX_IM]]) {
  for (const [quoi, [toutes, combat]] of Object.entries(filtre)) {
    test(`avec ${nom}, le filtre « ${quoi} », avec et sans Combat`, () => {
      assert.equal(resultat(quoi, false, partie), toutes);
      assert.equal(resultat(quoi, true, partie), combat);
    });
  }
}

// [saisie, langue, résultat dans l'ordre, la partie]
const SAISIES_IM = [
  ['tleilaxu', 'fr', 'tleilaxu forces-reconquises persuasion-im specimen', IM],
  ['adn', 'fr', 'marqueur', IM],
  ['greffe', 'fr', 'greffe', IM],
  ['specimen', 'en', 'specimen persuasion-im forces-reconquises', IM],
  ['recherche', 'fr', 'recherche marqueur', IM],
  ['rangée', 'fr', 'atomiques forces-reconquises persuasion-im', IM],
  ['cuirassé', 'fr', '', IM],
  ['cuirassé', 'fr', 'cuirasse combat-carte-ix controle-ix epee-ix unite', IX_IM],
];

for (const [saisie, langue, attendu, partie] of SAISIES_IM) {
  test(`avec Immortalité${partie.ix ? ' et Ix' : ''}, la recherche « ${saisie} » (${langue})`, () => {
    assert.equal(trouves(saisie, langue, partie).join(' '), attendu);
  });
}

test('avec Immortalité, sans choix, les cases gardent leur ordre, et la recherche vide rend tout', () => {
  for (const partie of [IM, IX_IM]) {
    assert.deepEqual(chercherCases(null, false, partie), casesDe(partie));
    assert.deepEqual(chercherCases(null, true, partie), casesDe(partie).filter((lieu) => lieu.combat));
    for (const langue of LANGUES) {
      assert.equal(chercherSymboles('', langue, partie).length, symbolesDe(partie).length, langue);
    }
  }
});

// Lot v0.11 — au retour d'un renvoi, le choix mis de côté à l'instant 100 revient ou non.
test('choixRevient : le choix revient si la partie l\'offre et si sa boîte n\'a pas quitté la table depuis', () => {
  const jamais = { ix: 0, immortality: 0 };
  // Rien de choisi.
  assert.equal(choixRevient(null, IX_IM, jamais, 100), false);
  // Un choix du jeu de base revient toujours, quoi que fassent les boîtes.
  assert.equal(choixRevient('solari', BASE, jamais, 100), true);
  assert.equal(choixRevient('solari', BASE, { ix: 150, immortality: 150 }, 100), true);
  // Un choix d'extension que la partie n'offre plus.
  assert.equal(choixRevient('cargo', BASE, jamais, 100), false);
  assert.equal(choixRevient('recherche', IX, jamais, 100), false);
  // La boîte est là, et n'est pas partie depuis ; elle l'avait quittée avant, ou jamais.
  assert.equal(choixRevient('cargo', IX, jamais, 100), true);
  assert.equal(choixRevient('cargo', IX, { ix: 99, immortality: 0 }, 100), true);
  // Partie depuis puis revenue : le choix est oublié ; au même instant aussi.
  assert.equal(choixRevient('cargo', IX, { ix: 101, immortality: 0 }, 100), false);
  assert.equal(choixRevient('cargo', IX, { ix: 100, immortality: 0 }, 100), false);
  // Seul le départ de sa boîte l'oublie.
  assert.equal(choixRevient('cargo', IX_IM, { ix: 0, immortality: 150 }, 100), true);
  assert.equal(choixRevient('recherche', IX_IM, { ix: 150, immortality: 0 }, 100), true);
  assert.equal(choixRevient('recherche', IX_IM, { ix: 0, immortality: 150 }, 100), false);
});
