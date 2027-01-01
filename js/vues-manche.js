// Lot v0.6 — ce que montre le volet « Une manche » de l'aide de jeu : la frise des phases, puis un cadre par phase, selon
// le nombre de joueurs de la partie. La frise est dans index.html. Il n'écoute rien et n'enregistre rien : c'est js/app.js.
// Lot v0.8 — et selon les boîtes prises : la marque de ce qui change, les encadrés repliés, la piste d'Expédition.
// Lot v0.10 — et la piste Tleilaxu.
import { CASES } from './aide.js';
import { t } from './i18n.js';
import { PHASES } from './manche.js';
import { vaut } from './regles.js'; // Lot v0.8
import { dessin, el, lienPage, marque, pagesDe } from './vues.js';

const $ = (id) => document.getElementById(id);

const sceau = (nom) => el('span', { classe: 'sceau' }, dessin(`s-${nom}`, '0 0 48 48'));
const symbole = (id) => dessin(`y-${id}`, '0 0 32 32');

// Un paragraphe par ligne de texte qui vaut pour cette partie. Lot v0.8 — `tete`, quand la ligne en a une, vient en
// gras, suivie d'un point. Lot v0.10 — `dessin`, quand elle en a un, vient avant.
const paragraphes = (lignes, langue, partie) => lignes.filter((ligne) => vaut(ligne, partie))
  .map((ligne) => el('p', {},
    ...(ligne.dessin ? [symbole(ligne.dessin)] : []),
    ...(ligne.tete ? [el('b', { texte: `${ligne.tete[langue]}. ` })] : []),
    ligne[langue]));

// Lot v0.10 — les liens de pages d'un geste marqué ou d'un encadré, ensemble.
const liensPages = (langue, pages) => el('span', { classe: 'pages' },
  ...pages.map(({ livret, page }) => lienPage(langue, page, livret)));

// Les boutons de la frise ne se créent qu'une fois : un changement de langue ne change que les mots.
function dessinerFrise(langue) {
  const frise = $('frise');
  if (frise.childElementCount === 0) {
    frise.append(...PHASES.map((phase) => el('button', { 'data-phase': phase.id, classe: phase.horsFrise ? 'large' : '' },
      sceau(phase.sceau), el('span', { classe: 'mot' }), el('span', { classe: 'mot-long' }))));
  }
  frise.setAttribute('aria-label', t('manche.frise'));
  PHASES.forEach((phase, i) => {
    const [, court, long] = frise.children[i].children;
    court.textContent = (phase.court ?? phase.nom)[langue];
    long.textContent = phase.nom[langue];
  });
}

// Un geste. `niveau` : la balise de son titre ; `pageCourante` : celle de son bloc, à défaut de sa phase — le geste ne
// redit la sienne que si elle diffère. Lot v0.8 — un geste marqué montre toujours son lien.
// Lot v0.10 — une page par livret d'extension que citent ses sources, comme à la mise en place (pagesDe).
function ligneGeste(geste, niveau, pageCourante, langue, partie) {
  const marques = marque(geste);
  const corps = el('div', {}, el(niveau, {}, ...marques, geste.titre[langue]));
  if (geste.texte) corps.append(el('p', { texte: geste.texte[langue] }));
  if (geste.rangs) {
    corps.append(el('dl', { classe: 'rangs' }, ...geste.rangs.filter((ligne) => vaut(ligne, partie))
      .map(({ rang, prix }) => el('div', {}, el('dt', { texte: rang[langue] }), el('dd', { texte: prix[langue] })))));
  }
  if (geste.lieux) {
    corps.append(el('ul', { classe: 'lieux' }, ...geste.lieux.map((id) => el('li', {},
      symbole('faiseur'), CASES.find((lieu) => lieu.id === id).nom[langue]))));
  }
  if (geste.departage) {
    corps.append(el('ol', { classe: 'departage' }, ...geste.departage.filter((critere) => vaut(critere, partie))
      .map((critere) => el('li', {}, symbole(critere.symbole), critere[langue]))));
  }
  corps.append(...paragraphes(geste.apres ?? [], langue, partie));
  if (marques.length > 0) corps.append(liensPages(langue, pagesDe(geste)));
  else {
    const { livret, page } = geste.sources.find((source) => source.livret === 'base');
    if (page !== pageCourante) corps.append(lienPage(langue, page, livret));
  }
  return el('li', { classe: 'geste' }, corps);
}

// Un bloc nommé (un tour) a son titre et son lien ; un bloc sans nom n'est que sa liste.
function partieBloc(bloc, pagePhase, langue, partie) {
  const niveau = bloc.nom ? 'h4' : 'h3';
  const liste = el('ol', { classe: 'gestes-manche' }, ...bloc.gestes.filter((geste) => vaut(geste, partie))
    .map((geste) => ligneGeste(geste, niveau, bloc.page ?? pagePhase, langue, partie)));
  if (!bloc.nom) return liste;
  return el('div', { classe: 'bloc' },
    el('h3', {}, symbole(bloc.symbole), bloc.nom[langue], lienPage(langue, bloc.page)), liste);
}

// Lot v0.8 — la piste d'Expédition, du haut vers le départ, dans l'ordre des données ; au départ, le Cargo.
const piste = (etages, langue) => el('ol', { classe: 'piste' }, ...etages.map(({ etage, dessins, gains }) => el('li', {},
  el('span', { classe: 'case' }, etage === 0 ? symbole('cargo') : String(etage)),
  el('span', { classe: 'gains' }, ...dessins.map(symbole), gains[langue]))));

// Lot v0.10 — la piste Tleilaxu, de gauche à droite : le numéro de chaque case et ses dessins. Sa légende, sous elle, dit
// tout : les lecteurs d'écran la passent.
const rail = (cases) => el('ol', { classe: 'rail', 'aria-hidden': 'true' }, ...cases.map((dessins, i) => el('li', {},
  String(i + 1), el('span', { classe: 'case' }, ...dessins.map(symbole)))));

// Lot v0.8 — un encadré d'une phase, fermé tant qu'on ne l'ouvre pas.
// Lot v0.10 — ses liens : les `pages` de son livret, à défaut sa première source.
function encadreReplie(encadre, langue, partie) {
  const [premiere] = encadre.sources;
  const pages = encadre.pages?.map((page) => ({ livret: premiere.livret, page })) ?? [premiere];
  return el('details', { classe: 'encadre', id: `encadre-${encadre.id}` },
    el('summary', {}, symbole(encadre.symbole), ...marque(encadre), encadre.nom[langue]),
    el('div', { classe: 'dedans' },
      ...paragraphes(encadre.lignes, langue, partie),
      ...(encadre.piste ? [piste(encadre.piste, langue)] : []),
      ...(encadre.rail ? [rail(encadre.rail)] : []),
      ...paragraphes(encadre.apres ?? [], langue, partie),
      liensPages(langue, pages)));
}

// Lot v0.8 — la Maison Hagal, avec l'extension, renvoie aussi à son livret : la première page qu'en citent les sources.
function liensHagal({ page, sources }, langue, { ix }) {
  const liens = [lienPage(langue, page)];
  if (ix) liens.push(' ', lienPage(langue, sources.find(({ livret }) => livret === 'ix').page, 'ix'));
  return liens;
}

// Le cadre d'une phase ; `numero` : sa place, que la fin de partie ne dit pas.
function cadre(phase, numero, langue, partie) {
  const titre = phase.horsFrise ? phase.nom[langue] : `${numero}. ${phase.nom[langue]}`;
  const section = el('section', { classe: 'groupe cadre phase', id: `phase-${phase.id}` },
    el('header', {}, sceau(phase.sceau), el('h2', { tabindex: '-1', texte: titre }), lienPage(langue, phase.page)));
  if (phase.intro) section.append(el('p', { classe: 'intro', texte: phase.intro[langue] }));
  if (phase.hagal && vaut(phase.hagal, partie)) {
    section.append(el('div', { classe: 'aparte' },
      el('h3', {}, dessin('s-hagal', '0 0 48 48'), t('manche.hagal')),
      ...paragraphes(phase.hagal.lignes, langue, partie),
      ...liensHagal(phase.hagal, langue, partie)));
  }
  section.append(el('div', { classe: 'blocs' },
    ...phase.blocs.map((bloc) => partieBloc(bloc, phase.page, langue, partie))));
  // Lot v0.8
  const encadres = (phase.encadres ?? []).filter((encadre) => vaut(encadre, partie));
  if (encadres.length > 0) {
    section.append(el('div', { classe: 'encadres' }, ...encadres.map((encadre) => encadreReplie(encadre, langue, partie))));
  }
  const memo = paragraphes(phase.memo ?? [], langue, partie);
  if (memo.length > 0) {
    section.append(el('div', { classe: 'aparte memo' }, el('h3', { texte: t('manche.memo') }), ...memo));
  }
  return section;
}

// Lot v0.10 — pour qui vaut la manche montrée : le nombre de joueurs, et les extensions prises, Ix puis Immortalité.
function bilan(langue, { joueurs, ix, immortality }) {
  const noms = [...(ix ? [t('boite.ix')] : []), ...(immortality ? [t('boite.immortality')] : [])];
  if (noms.length === 0) return t('manche.pour', { n: joueurs });
  return t('manche.pour_avec', { n: joueurs, boites: new Intl.ListFormat(langue).format(noms) });
}

export function dessinerManche(langue, partie) {
  dessinerFrise(langue);
  $('bilan').textContent = bilan(langue, partie);
  // Lot v0.8 — un encadré ouvert le reste quand la manche se redessine.
  const ouverts = [...$('fiches').querySelectorAll('.encadre[open]')].map(({ id }) => id);
  $('fiches').replaceChildren(...PHASES.map((phase, i) => cadre(phase, i + 1, langue, partie)));
  for (const id of ouverts) $(id)?.setAttribute('open', '');
}
