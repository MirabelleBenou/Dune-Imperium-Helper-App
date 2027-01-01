// Lot v0.6 — tests des données d'« Une manche » : leur forme, leurs sources et leurs dessins ; ce qui dépend du nombre de
// joueurs, en français et en anglais, l'ordre des phases et les pages, écrits en clair. Ces tests sont la seule garde de ces données.
// Lot v0.8 — et ce qui dépend des boîtes : les gestes, les lignes, les encadrés et la piste, avec Ix et en Partie Épique.
// Lot v0.10 — de même avec Immortalité et sa variante à 11 points : la fin de partie, les pages et la piste Tleilaxu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CASES } from '../js/aide.js';
import { PHASES } from '../js/manche.js';
import { LIVRETS, vaut } from '../js/regles.js';
import { pagesDe } from '../js/vues.js'; // Lot v0.10

const blocs = PHASES.flatMap((phase) => phase.blocs);
const gestes = blocs.flatMap((bloc) => bloc.gestes);
const phase = (id) => PHASES.find((p) => p.id === id);

// Lot v0.8 — une partie, et ce qu'elle montre des gestes d'un bloc.
// Lot v0.11 — sans Lignées ni son module.
const partie = (joueurs, reste = {}) => (
  { joueurs, ix: false, epique: false, immortality: false, onze: false, bloodlines: false, tech: false, ...reste });
const BASE = partie(3);
const IX = partie(3, { ix: true });
const EPIQUE = partie(3, { ix: true, epique: true });
// Lot v0.10 — les huit sortes de partie, par ce qu'elles prennent.
const SORTES_DE_PARTIE = {
  'sans extension': {},
  'avec Ix': { ix: true },
  'en Partie Épique': { ix: true, epique: true },
  'avec Immortalité': { immortality: true },
  'avec la variante': { immortality: true, onze: true },
  'avec les deux': { ix: true, immortality: true },
  'avec les deux et la variante': { ix: true, immortality: true, onze: true },
  'avec les deux et en Partie Épique': { ix: true, immortality: true, epique: true },
};
const montres = (liste, p) => liste.filter((ligne) => vaut(ligne, p));
const gestesDe = (p) => montres(gestes, p);

// Chaque objet rencontré, à toute profondeur, avec son chemin.
function objets(valeur, chemin) {
  if (valeur === null || typeof valeur !== 'object') return [];
  return [[chemin, valeur], ...Object.entries(valeur).flatMap(([cle, v]) => objets(v, `${chemin}.${cle}`))];
}
const tous = PHASES.flatMap((p) => objets(p, p.id));

const bilingue = (texte, chemin) => {
  for (const langue of ['fr', 'en']) {
    assert.ok(typeof texte?.[langue] === 'string' && texte[langue].trim() !== '', `${chemin} : texte « ${langue} » vide`);
  }
};

test('manche : les phases ont des id uniques', () => {
  const ids = PHASES.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('manche : les phases sont dans l\'ordre d\'une manche, puis la fin de partie', () => {
  assert.deepEqual(PHASES.map((p) => p.id), ['debut', 'tours', 'combat', 'faiseurs', 'rappel', 'final']);
});

test('manche : chaque texte est écrit dans les deux langues, à toute profondeur', () => {
  for (const [chemin, objet] of tous) {
    if ('fr' in objet || 'en' in objet) bilingue(objet, chemin);
  }
  // Les textes qui doivent être là.
  for (const p of PHASES) {
    bilingue(p.nom, `${p.id}.nom`);
    if (p.hagal) assert.ok(p.hagal.lignes?.length > 0, `${p.id}.hagal : aucune ligne`);
    for (const ligne of [...(p.hagal?.lignes ?? []), ...(p.memo ?? [])]) bilingue(ligne, `${p.id} : une ligne`);
  }
  for (const geste of gestes) {
    bilingue(geste.titre, 'titre d\'un geste');
    for (const ligne of geste.rangs ?? []) {
      bilingue(ligne.rang, geste.titre.fr);
      bilingue(ligne.prix, geste.titre.fr);
    }
    if (geste.apres) assert.ok(Array.isArray(geste.apres) && geste.apres.length > 0, `${geste.titre.fr} : apres`);
    for (const ligne of geste.apres ?? []) bilingue(ligne, `${geste.titre.fr} : apres`);
  }
});

test('manche : chaque source cite une page d\'un livret, et chaque geste du jeu de base le livret de base', () => {
  const sources = tous.flatMap(([chemin, objet]) => (objet.sources ?? []).map((source) => [chemin, source]));
  assert.ok(sources.length > 0, 'aucune source lue');
  for (const [chemin, { livret, page }] of sources) {
    assert.ok(Object.hasOwn(LIVRETS, livret), `${chemin} : livret inconnu ${livret}`);
    assert.ok(Number.isInteger(page) && page >= 1 && page <= LIVRETS[livret].pages, `${chemin} : page ${page}`);
  }
  for (const geste of gestes) assert.ok(geste.sources?.length > 0, `${geste.titre.fr} : sans source`);
  for (const geste of gestesDe(BASE)) {
    assert.ok(geste.sources.some(({ livret }) => livret === 'base'), `${geste.titre.fr} : sans source « base »`);
  }
});

test('manche : chaque lieu est une case du plateau, chaque dessin un <symbol> d\'index.html', () => {
  const cases = CASES.map(({ id }) => id);
  const lieux = gestes.flatMap((geste) => geste.lieux ?? []);
  assert.ok(lieux.length > 0, 'aucun lieu lu');
  assert.deepEqual(lieux.filter((id) => !cases.includes(id)), [], 'lieu inconnu');

  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const symboles = [...page.matchAll(/<symbol\b[^>]*?\sid="([^"]+)"/g)].map(([, id]) => id);
  const dessins = [
    ...PHASES.map((p) => `s-${p.sceau}`),
    ...blocs.filter((bloc) => bloc.nom).map((bloc) => `y-${bloc.symbole}`),
    ...gestes.flatMap((geste) => (geste.departage ?? []).map(({ symbole }) => `y-${symbole}`)),
    // Lot v0.8 — les encadrés et leur piste ; au départ de la piste, le Cargo.
    ...PHASES.flatMap((p) => p.encadres ?? []).flatMap((encadre) => [
      `y-${encadre.symbole}`,
      ...(encadre.piste ?? []).flatMap((etage) => etage.dessins.map((id) => `y-${id}`)),
    ]),
    'y-cargo',
    // Lot v0.10 — le dessin d'une ligne d'encadré et ceux de la piste Tleilaxu.
    ...PHASES.flatMap((p) => p.encadres ?? []).flatMap((encadre) => [
      ...encadre.lignes.filter((ligne) => ligne.dessin).map((ligne) => `y-${ligne.dessin}`),
      ...(encadre.rail ?? []).flat().map((id) => `y-${id}`),
    ]),
  ];
  assert.deepEqual(dessins.filter((id) => !symboles.includes(id)), [], 'dessin sans <symbol>');
});

// Ce que l'écran montre selon le nombre de joueurs.
const HAGAL = { 2: ['tours', 'combat'], 3: [], 4: [] };
const RECOMPENSES = {
  fr: {
    2: ['1re récompense', '2e récompense'],
    3: ['1re récompense', '2e récompense'],
    4: ['1re récompense', '2e récompense', '3e récompense'],
  },
  en: {
    2: ['1st reward', '2nd reward'],
    3: ['1st reward', '2nd reward'],
    4: ['1st reward', '2nd reward', '3rd reward'],
  },
};
// « rang → prix »
const EGALITES_FR = {
  peu: ['En tête → personne ne gagne, la 2e à chaque ex æquo', 'En deuxième → rien'],
  quatre: ['En tête → personne ne gagne, la 2e à chaque ex æquo', 'En deuxième → la 3e à chaque ex æquo', 'En troisième → rien'],
};
const EGALITES_EN = {
  peu: ['For first → no one wins, the 2nd to each tied player', 'For second → nothing'],
  quatre: [
    'For first → no one wins, the 2nd to each tied player',
    'For second → the 3rd to each tied player',
    'For third → nothing',
  ],
};
const EGALITES = {
  fr: { 2: EGALITES_FR.peu, 3: EGALITES_FR.peu, 4: EGALITES_FR.quatre },
  en: { 2: EGALITES_EN.peu, 3: EGALITES_EN.peu, 4: EGALITES_EN.quatre },
};
const APRES_EGALITE = {
  fr: {
    2: ['Si deux sont en tête, personne d’autre ne reçoit rien.'],
    3: ['Si deux sont en tête, personne d’autre ne reçoit rien.'],
    4: ['Si deux sont en tête, la 3e se joue entre les deux autres.'],
  },
  en: {
    2: ['If two share the lead, no one else receives anything.'],
    3: ['If two share the lead, no one else receives anything.'],
    4: ['If two share the lead, the 3rd is still open to the other two.'],
  },
};

test('manche : à deux, trois et quatre, la Maison Hagal, les récompenses et les égalités, dans les deux langues', () => {
  const sansInsecables = (texte) => texte.replace(/[\u00a0\u202f]/g, ' ');
  const [, recompenses, egalite] = montres(phase('combat').blocs[0].gestes, BASE);
  for (const n of [2, 3, 4]) {
    const siennes = (lignes) => montres(lignes, partie(n));
    assert.deepEqual(PHASES.filter((p) => p.hagal && vaut(p.hagal, partie(n))).map((p) => p.id), HAGAL[n], `Hagal à ${n}`);
    for (const langue of ['fr', 'en']) {
      assert.deepEqual(siennes(recompenses.rangs).map((ligne) => sansInsecables(ligne.prix[langue])),
        RECOMPENSES[langue][n], `récompenses à ${n}, ${langue}`);
      assert.deepEqual(siennes(egalite.rangs).map((ligne) => sansInsecables(`${ligne.rang[langue]} → ${ligne.prix[langue]}`)),
        EGALITES[langue][n], `égalités à ${n}, ${langue}`);
      assert.deepEqual(siennes(egalite.apres).map((ligne) => sansInsecables(ligne[langue])),
        APRES_EGALITE[langue][n], `après l'égalité à ${n}, ${langue}`);
    }
  }
});

// La page du livret de base de chaque geste, phase par phase et bloc par bloc.
const PAGES = {
  debut: [[8, 10, 8]],
  tours: [[9, 9, 9, 10], [11, 11, 11, 11]],
  combat: [[12, 12, 12, 12]],
  faiseurs: [[13]],
  rappel: [[13, 13, 13]],
  final: [[13, 13, 13]],
};
// La page que dit l'en-tête de chaque phase, puis celle de chaque tour.
const PAGES_PHASES = { debut: 8, tours: 8, combat: 12, faiseurs: 13, rappel: 13, final: 13 };
const PAGES_TOURS = [9, 11];

test('manche : la page de chaque geste et celle de la Maison Hagal', () => {
  const lues = Object.fromEntries(PHASES.map((p) => [p.id, p.blocs.map((bloc) =>
    montres(bloc.gestes, BASE).map((geste) => geste.sources.find(({ livret }) => livret === 'base').page))]));
  assert.deepEqual(lues, PAGES);
  // « Rappelez Agents et Mentat » cite deux pages : la première est celle qui s'affiche.
  assert.deepEqual(montres(phase('rappel').blocs[0].gestes, BASE)[1].sources,
    [{ livret: 'base', page: 13 }, { livret: 'base', page: 16 }]);
  for (const p of PHASES.filter((q) => q.hagal)) {
    assert.equal(p.hagal.page, 19, p.id);
    assert.deepEqual(p.hagal.sources[0], { livret: 'base', page: 19 }, p.id);
    // Lot v0.8 — avec Ix, le second lien prend la première page citée du livret d'Ix.
    assert.deepEqual(p.hagal.sources.find(({ livret }) => livret === 'ix'), { livret: 'ix', page: 8 }, p.id);
  }
});

test('manche : la page de chaque phase et de chaque tour', () => {
  assert.deepEqual(Object.fromEntries(PHASES.map((p) => [p.id, p.page])), PAGES_PHASES);
  assert.deepEqual(phase('tours').blocs.map((bloc) => bloc.page), PAGES_TOURS);
});

// Lot v0.8 — les gestes de chaque partie, phase par phase ; « Ix » et « Épique » disent la marque.
// Lot v0.10 — « Immo » aussi, seule ou après l'une des deux autres.
const marque = ({ si }) => (si?.epique ? 'Épique · ' : si?.ix ? 'Ix · ' : '')
  + (si?.immortality || si?.onze ? 'Immo · ' : '');
const liste = (p) => Object.fromEntries(PHASES.map((q) => [q.id, q.blocs.flatMap((bloc) => montres(bloc.gestes, p))
  .map((geste) => `${marque(geste)}${geste.titre.fr}`)]));

const GESTES_BASE = {
  debut: ['Révélez un Conflit', 'Défendez votre lieu', 'Piochez 5 cartes'],
  tours: [
    'Jouez une carte', 'Envoyez un Agent', 'Appliquez les effets', 'Déployez vos troupes',
    'Révélez votre main', 'Appliquez et achetez', 'Réglez votre force', 'Défaussez',
  ],
  combat: ['Jouez vos Intrigues Combat', 'Prenez les récompenses', 'En cas d’égalité', 'Videz le Conflit'],
  faiseurs: ['Posez l’Épice'],
  rappel: ['Vérifiez la fin', 'Rappelez Agents et Mentat', 'Passez le marqueur Premier Joueur'],
  final: ['Jouez vos Intrigues Fin de Partie', 'Comptez les Points de Victoire', 'Départagez une égalité'],
};

const GESTES_IX = {
  debut: ['Révélez un Conflit', 'Ix · Défendez votre lieu', 'Piochez 5 cartes', 'Ix · Redressez vos tuiles'],
  tours: [
    'Jouez une carte', 'Ix · Envoyez un Agent', 'Appliquez les effets', 'Ix · Déployez vos unités',
    'Révélez votre main', 'Ix · Appliquez et achetez', 'Ix · Réglez votre force', 'Ix · Rangez vos cartes',
  ],
  combat: [
    'Ix · Jouez vos Intrigues Combat', 'Ix · Prenez les récompenses', 'En cas d’égalité',
    'Ix · Posez le cuirassé vainqueur', 'Ix · Videz le Conflit', 'Ix · Reprenez les cuirassés posés',
  ],
  faiseurs: ['Posez l’Épice'],
  rappel: ['Vérifiez la fin', 'Rappelez Agents et Mentat', 'Passez le marqueur Premier Joueur'],
  final: ['Jouez vos Intrigues Fin de Partie', 'Ix · Comptez les Points de Victoire', 'Départagez une égalité'],
};

const GESTES_EPIQUE = {
  ...GESTES_IX,
  rappel: ['Épique · Vérifiez la fin', 'Rappelez Agents et Mentat', 'Passez le marqueur Premier Joueur'],
};

test('manche : les gestes sans Ix, avec Ix et en Partie Épique, à deux, trois et quatre', () => {
  for (const n of [2, 3, 4]) {
    assert.deepEqual(liste(partie(n)), GESTES_BASE, `sans Ix à ${n}`);
    assert.deepEqual(liste(partie(n, { ix: true })), GESTES_IX, `avec Ix à ${n}`);
    assert.deepEqual(liste(partie(n, { ix: true, epique: true })), GESTES_EPIQUE, `Partie Épique à ${n}`);
  }
  // 22 gestes sans Ix, 25 avec.
  assert.deepEqual([BASE, IX, EPIQUE].map((p) => gestesDe(p).length), [22, 25, 25]);
});

test('manche : jamais l\'ancien et le neuf ensemble', () => {
  for (const p of Object.values(SORTES_DE_PARTIE).flatMap((reste) => [2, 3, 4].map((n) => partie(n, reste)))) {
    for (const bloc of blocs) {
      const titres = montres(bloc.gestes, p).map((geste) => geste.titre.fr);
      assert.equal(new Set(titres).size, titres.length, titres.join(', '));
    }
    const rangement = montres(phase('tours').blocs[1].gestes, p).map((geste) => geste.titre.fr)
      .filter((titre) => ['Défaussez', 'Rangez vos cartes'].includes(titre));
    assert.equal(rangement.length, 1);
  }
});

// La première source d'un geste marqué : c'est elle que l'écran montre, toujours.
test('manche : la page de chaque geste marqué', () => {
  const pages = gestesDe(EPIQUE).filter((geste) => marque(geste) !== '')
    .map(({ titre, sources: [{ livret, page }] }) => `${titre.fr} : ${livret} ${page}`);
  assert.deepEqual(pages, [
    'Défendez votre lieu : ix 6', 'Redressez vos tuiles : ix 4', 'Envoyez un Agent : ix 7', 'Déployez vos unités : ix 6',
    'Appliquez et achetez : ix 4', 'Réglez votre force : ix 6', 'Rangez vos cartes : ix 7',
    'Jouez vos Intrigues Combat : ix 6', 'Prenez les récompenses : ix 4', 'Posez le cuirassé vainqueur : ix 6',
    'Videz le Conflit : ix 6', 'Reprenez les cuirassés posés : ix 6', 'Vérifiez la fin : ix 10',
    'Comptez les Points de Victoire : ix 4',
  ]);
});

// Le début de chaque ligne de la Maison Hagal, à deux, et ce qui distingue les lignes que l'extension réécrit.
const hagal = (id, p) => montres(phase(id).hagal.lignes, p).map(({ fr }) => fr);
const debuts = (lignes) => lignes.map((fr) => fr.split(/[,;:.]/)[0].trim());

test('manche : à deux, les lignes de la Maison Hagal, sans Ix et avec Ix', () => {
  const sans = partie(2);
  const avec = partie(2, { ix: true });
  assert.deepEqual(debuts(hagal('tours', sans)), [
    'Après chaque tour Agent du Premier Joueur', 'Retournez une carte Hagal', 'Sur une case de Combat',
    'Quand elle récolte de l’Épice', 'Paquet vide',
  ]);
  assert.deepEqual(debuts(hagal('tours', avec)), [
    'Après chaque tour Agent du Premier Joueur', 'Retournez une carte Hagal', 'Sur une case de Combat',
    'Quand elle récolte de l’Épice', 'Carte Cuirassé', 'Carte à deux cases', 'Son Cargo monte d’une case par symbole', 'À égalité d’Influence',
    'Paquet vide',
  ]);
  assert.match(hagal('tours', sans)[2], /nouvelles troupes vont au Conflit, avec jusqu’à 2 de sa garnison\s; ailleurs/);
  assert.match(hagal('tours', avec)[2], /nouvelles unités .* les cuirassés d’abord/);
  assert.deepEqual(debuts(hagal('combat', sans)), ['Avant les Intrigues', 'Elle peut gagner le Conflit']);
  assert.deepEqual(debuts(hagal('combat', avec)),
    ['Avant les Intrigues', 'Elle peut gagner le Conflit', 'Si elle gagne avec un cuirassé engagé']);
  assert.match(hagal('combat', sans)[0], /une troupe engagée/);
  assert.match(hagal('combat', avec)[0], /une unité engagée/);
});

test('manche : la fin de partie à 10 points, ou à 12 en Partie Épique, jamais les deux', () => {
  const seuils = (p) => {
    const rappel = phase('rappel');
    const textes = [...montres(rappel.blocs[0].gestes, p).map((geste) => geste.texte), ...montres(rappel.memo, p)];
    return textes.flatMap(({ fr, en }) => [...`${fr} ${en}`.matchAll(/\b1[02]\b/g)].map(([n]) => n));
  };
  assert.deepEqual(seuils(BASE), ['10', '10', '10', '10']);
  assert.deepEqual(seuils(IX), ['10', '10', '10', '10']);
  assert.deepEqual(seuils(EPIQUE), ['12', '12', '12', '12']);
});

test('manche : avec Ix, le départage commence par la tuile Chaumurky et compte les troupes sans les cuirassés', () => {
  const criteres = (p) => montres(gestesDe(p).find((geste) => geste.departage).departage, p).map(({ fr }) => fr);
  assert.deepEqual(criteres(BASE), ['Épice', 'Solari', 'eau', 'troupes en garnison']);
  assert.deepEqual(criteres(IX), [
    'la tuile Chaumurky, si l’un des ex æquo l’a', 'Épice', 'Solari', 'eau', 'troupes en garnison, sans les cuirassés',
  ]);
});

test('manche : les deux encadrés des Tours, avec Ix seulement', () => {
  const encadres = (p) => PHASES.flatMap((q) => montres(q.encadres ?? [], p).map((encadre) => `${q.id} ${encadre.id}`));
  assert.deepEqual(encadres(BASE), []);
  assert.deepEqual(encadres(IX), ['tours cargo', 'tours technologies']);
  assert.deepEqual(encadres(EPIQUE), ['tours cargo', 'tours technologies']);
});

test('manche : les quatre étages de la piste d\'Expédition, du haut vers le départ', () => {
  const [cargo] = phase('tours').encadres;
  assert.deepEqual(cargo.piste.map(({ etage, dessins, gains }) => `${etage} | ${dessins.join(' ')} | ${gains.fr}`), [
    '3 | technologie-2 | acheter une Technologie, 2 Épice de moins',
    '2 | troupe choix-1 | 2 troupes et 1 Influence au choix',
    '1 | dividendes epice | les Dividendes ou 2 Épice',
    '0 |  | le départ, sans récompense',
  ]);
});

// Lot v0.10 — avec Immortalité : les gestes de chaque phase, seule, avec Ix, et en Partie Épique.
const GESTES_IM = {
  debut: GESTES_BASE.debut,
  tours: [
    'Immo · Jouez une carte', 'Envoyez un Agent', 'Immo · Appliquez les effets', 'Immo · Déployez vos troupes',
    'Révélez votre main', 'Appliquez et achetez', 'Immo · Prenez des cartes Tleilaxu', 'Réglez votre force', 'Défaussez',
  ],
  combat: GESTES_BASE.combat,
  faiseurs: GESTES_BASE.faiseurs,
  rappel: GESTES_BASE.rappel,
  final: GESTES_BASE.final,
};
const GESTES_IX_IM = {
  debut: GESTES_IX.debut,
  tours: [
    'Immo · Jouez une carte', 'Ix · Envoyez un Agent', 'Immo · Appliquez les effets', 'Ix · Immo · Déployez vos unités',
    'Révélez votre main', 'Ix · Appliquez et achetez', 'Immo · Prenez des cartes Tleilaxu', 'Ix · Réglez votre force',
    'Ix · Rangez vos cartes',
  ],
  combat: GESTES_IX.combat,
  faiseurs: GESTES_IX.faiseurs,
  rappel: GESTES_IX.rappel,
  final: GESTES_IX.final,
};
const GESTES_EPIQUE_IM = { ...GESTES_IX_IM, rappel: GESTES_EPIQUE.rappel };
// La variante ne change que la vérification de la fin.
const avecVariante = (gestesSans) => ({
  ...gestesSans, rappel: ['Immo · Vérifiez la fin', 'Rappelez Agents et Mentat', 'Passez le marqueur Premier Joueur'],
});

test('manche : les gestes avec Immortalité, seule, avec la variante, avec Ix et en Partie Épique', () => {
  for (const n of [2, 3, 4]) {
    const siens = (nom) => liste(partie(n, SORTES_DE_PARTIE[nom]));
    assert.deepEqual(siens('avec Immortalité'), GESTES_IM, `Immortalité à ${n}`);
    assert.deepEqual(siens('avec la variante'), avecVariante(GESTES_IM), `variante à ${n}`);
    assert.deepEqual(siens('avec les deux'), GESTES_IX_IM, `les deux à ${n}`);
    assert.deepEqual(siens('avec les deux et la variante'), avecVariante(GESTES_IX_IM), `les deux, variante, à ${n}`);
    assert.deepEqual(siens('avec les deux et en Partie Épique'), GESTES_EPIQUE_IM, `les deux, Épique, à ${n}`);
  }
  assert.deepEqual(Object.values(SORTES_DE_PARTIE).map((reste) => gestesDe(partie(3, reste)).length),
    [22, 25, 25, 23, 23, 26, 26, 26]);
});

// Les pages que montre chaque geste marqué : une par livret d'extension qu'il cite.
const pagesMarquees = (p) => gestesDe(p).filter((geste) => marque(geste) !== '')
  .map((geste) => `${geste.titre.fr} : ${pagesDe(geste).map(({ livret, page }) => `${livret} ${page}`).join(', ')}`);

test('manche : avec Immortalité, les pages de chaque geste marqué', () => {
  assert.deepEqual(pagesMarquees(partie(3, { immortality: true, onze: true })), [
    'Jouez une carte : immortality 10', 'Appliquez les effets : immortality 10',
    'Déployez vos troupes : immortality 16', 'Prenez des cartes Tleilaxu : immortality 8',
    'Vérifiez la fin : immortality 12',
  ]);
  assert.deepEqual(pagesMarquees(partie(3, { ix: true, immortality: true })), [
    'Défendez votre lieu : ix 6', 'Redressez vos tuiles : ix 4', 'Jouez une carte : immortality 10',
    'Envoyez un Agent : ix 7', 'Appliquez les effets : immortality 10', 'Déployez vos unités : ix 6, immortality 16',
    'Appliquez et achetez : ix 4', 'Prenez des cartes Tleilaxu : immortality 8', 'Réglez votre force : ix 6',
    'Rangez vos cartes : ix 7', 'Jouez vos Intrigues Combat : ix 6', 'Prenez les récompenses : ix 4',
    'Posez le cuirassé vainqueur : ix 6', 'Videz le Conflit : ix 6', 'Reprenez les cuirassés posés : ix 6',
    'Comptez les Points de Victoire : ix 4',
  ]);
});

test('manche : 10, 11 ou 12 points, jamais deux à la fois, dans les huit sortes de partie', () => {
  const ATTENDUS = {
    'sans extension': [10, 10, 10],
    'avec Ix': [10, 10, 10],
    'en Partie Épique': [12, 12, 12],
    'avec Immortalité': [10, 10, 10],
    'avec la variante': [11, 11, 10],
    'avec les deux': [10, 10, 10],
    'avec les deux et la variante': [11, 11, 10],
    'avec les deux et en Partie Épique': [12, 12, 12],
  };
  for (const [nom, reste] of Object.entries(SORTES_DE_PARTIE)) {
    [2, 3, 4].forEach((n, i) => {
      const p = partie(n, reste);
      const rappel = phase('rappel');
      const verifications = montres(rappel.blocs[0].gestes, p).filter((geste) => geste.titre.fr === 'Vérifiez la fin');
      const memo = montres(rappel.memo, p);
      assert.deepEqual([verifications.length, memo.length], [1, 1], `${nom} à ${n}`);
      for (const langue of ['fr', 'en']) {
        const seuils = [verifications[0].texte, memo[0]]
          .flatMap((texte) => [...texte[langue].matchAll(/\b1[012]\b/g)].map(([seuil]) => Number(seuil)));
        assert.deepEqual(seuils, [ATTENDUS[nom][i], ATTENDUS[nom][i]], `${nom} à ${n}, ${langue}`);
      }
    });
  }
});

test('manche : les encadrés de chaque sorte de partie, avec les pages qu\'ils montrent', () => {
  const IX_SEUL = ['cargo : ix 5', 'technologies : ix 4'];
  const IM_SEUL = ['greffe : immortality 10 11', 'bene-tleilax : immortality 8 9 6 7'];
  const ATTENDUS = {
    'sans extension': [],
    'avec Ix': IX_SEUL,
    'en Partie Épique': IX_SEUL,
    'avec Immortalité': IM_SEUL,
    'avec la variante': IM_SEUL,
    'avec les deux': [...IX_SEUL, ...IM_SEUL],
    'avec les deux et la variante': [...IX_SEUL, ...IM_SEUL],
    'avec les deux et en Partie Épique': [...IX_SEUL, ...IM_SEUL],
  };
  for (const [nom, reste] of Object.entries(SORTES_DE_PARTIE)) {
    const lus = montres(phase('tours').encadres, partie(3, reste)).map(({ id, sources: [premiere], pages }) =>
      `${id} : ${premiere.livret} ${(pages ?? [premiere.page]).join(' ')}`);
    assert.deepEqual(lus, ATTENDUS[nom], nom);
  }
  assert.deepEqual(PHASES.filter((p) => p.id !== 'tours').flatMap((p) => p.encadres ?? []), []);
});

test('manche : les sept cases de la piste Tleilaxu, depuis la première', () => {
  const { rail, lignes } = phase('tours').encadres.find(({ id }) => id === 'bene-tleilax');
  assert.deepEqual(rail.map((dessins, i) => `${i + 1} | ${dessins.join(' ')}`), [
    '1 | ', '2 | intrigue', '3 | ', '4 | pv epice', '5 | ', '6 | intrigue', '7 | pv',
  ]);
  assert.deepEqual(lignes.filter((ligne) => ligne.dessin).map((ligne) => `${ligne.tete.fr} : ${ligne.dessin}`),
    ['Au premier Marqueur : marqueur-1', 'Au second : marqueur-2']);
});

// Lot v0.11
test('manche : aucun encadré ne porte `page`, que rien ne lit : ses liens viennent de `pages` ou de sa première source', () => {
  const encadres = PHASES.flatMap((p) => p.encadres ?? []);
  assert.equal(encadres.length, 4);
  assert.deepEqual(encadres.filter((encadre) => 'page' in encadre).map(({ id }) => id), []);
});

test('manche : la légende de la piste Tleilaxu parle de ses sept cases, en disant celles qui ne donnent rien', () => {
  const { rail, apres } = phase('tours').encadres.find(({ id }) => id === 'bene-tleilax');
  const vides = rail.flatMap((dessins, i) => (dessins.length === 0 ? [i + 1] : []));
  assert.deepEqual(vides, [1, 3, 5]);
  assert.ok(apres[0].fr.startsWith('Cases 1, 3 et 5\u00a0: rien. Cases 2 et 6\u00a0: 1 Intrigue. '), apres[0].fr);
  assert.ok(apres[0].en.startsWith('Spaces 1, 3 and 5: nothing. Spaces 2 and 6: 1 Intrigue card. '), apres[0].en);
  for (const langue of ['fr', 'en']) {
    // Chaque case, de 1 à 7, est nommée dans une des listes « Cases … : ».
    const nommees = [...apres[0][langue].matchAll(/(?:Cases|Spaces) ([^:\u00a0]+)[\u00a0]?:/g)]
      .flatMap(([, liste]) => liste.match(/\d/g).map(Number));
    assert.deepEqual(nommees.sort((a, b) => a - b), rail.map((_, i) => i + 1), langue);
  }
});
