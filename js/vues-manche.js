// Lot v0.6 — ce que montre le volet « Une manche » de l'aide de jeu : la frise des phases, puis un cadre par phase, selon
// le nombre de joueurs de la partie. La frise est dans index.html. Il n'écoute rien et n'enregistre rien : c'est js/app.js.
import { CASES } from './aide.js';
import { t } from './i18n.js';
import { PHASES, vaut } from './manche.js';
import { dessin, el, lienLivret } from './vues.js';

const $ = (id) => document.getElementById(id);

const sceau = (nom) => el('span', { classe: 'sceau' }, dessin(`s-${nom}`, '0 0 48 48'));
const symbole = (id) => dessin(`y-${id}`, '0 0 32 32');
const lien = (langue, page) => el('a', {
  classe: 'page', href: lienLivret(langue, page), target: '_blank', rel: 'noopener', texte: t('table.page', { page }),
});

// Un paragraphe par ligne de texte qui vaut pour ce nombre de joueurs.
const paragraphes = (lignes, langue, joueurs) => lignes.filter((ligne) => vaut(ligne, joueurs))
  .map((ligne) => el('p', { texte: ligne[langue] }));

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
// redit la sienne que si elle diffère.
function ligneGeste(geste, niveau, pageCourante, langue, joueurs) {
  const corps = el('div', {}, el(niveau, { texte: geste.titre[langue] }));
  if (geste.texte) corps.append(el('p', { texte: geste.texte[langue] }));
  if (geste.rangs) {
    corps.append(el('dl', { classe: 'rangs' }, ...geste.rangs.filter((ligne) => vaut(ligne, joueurs))
      .map(({ rang, prix }) => el('div', {}, el('dt', { texte: rang[langue] }), el('dd', { texte: prix[langue] })))));
  }
  if (geste.lieux) {
    corps.append(el('ul', { classe: 'lieux' }, ...geste.lieux.map((id) => el('li', {},
      symbole('faiseur'), CASES.find((lieu) => lieu.id === id).nom[langue]))));
  }
  if (geste.departage) {
    corps.append(el('ol', { classe: 'departage' }, ...geste.departage.map((critere) => el('li', {},
      symbole(critere.symbole), critere[langue]))));
  }
  corps.append(...paragraphes(geste.apres ?? [], langue, joueurs));
  const { page } = geste.sources.find(({ livret }) => livret === 'base');
  if (page !== pageCourante) corps.append(lien(langue, page));
  return el('li', { classe: 'geste' }, corps);
}

// Un bloc nommé (un tour) a son titre et son lien ; un bloc sans nom n'est que sa liste.
function partieBloc(bloc, pagePhase, langue, joueurs) {
  const niveau = bloc.nom ? 'h4' : 'h3';
  const liste = el('ol', { classe: 'gestes-manche' },
    ...bloc.gestes.map((geste) => ligneGeste(geste, niveau, bloc.page ?? pagePhase, langue, joueurs)));
  if (!bloc.nom) return liste;
  return el('div', { classe: 'bloc' },
    el('h3', {}, symbole(bloc.symbole), bloc.nom[langue], lien(langue, bloc.page)), liste);
}

// Le cadre d'une phase ; `numero` : sa place, que la fin de partie ne dit pas.
function cadre(phase, numero, langue, joueurs) {
  const titre = phase.horsFrise ? phase.nom[langue] : `${numero}. ${phase.nom[langue]}`;
  const section = el('section', { classe: 'groupe cadre phase', id: `phase-${phase.id}` },
    el('header', {}, sceau(phase.sceau), el('h2', { tabindex: '-1', texte: titre }), lien(langue, phase.page)));
  if (phase.intro) section.append(el('p', { classe: 'intro', texte: phase.intro[langue] }));
  if (phase.hagal && vaut(phase.hagal, joueurs)) {
    section.append(el('div', { classe: 'aparte' },
      el('h3', {}, dessin('s-hagal', '0 0 48 48'), t('manche.hagal')),
      ...paragraphes(phase.hagal.lignes, langue, joueurs),
      lien(langue, phase.hagal.page)));
  }
  section.append(el('div', { classe: 'blocs' },
    ...phase.blocs.map((bloc) => partieBloc(bloc, phase.page, langue, joueurs))));
  const memo = paragraphes(phase.memo ?? [], langue, joueurs);
  if (memo.length > 0) {
    section.append(el('div', { classe: 'aparte memo' }, el('h3', { texte: t('manche.memo') }), ...memo));
  }
  return section;
}

export function dessinerManche(langue, joueurs) {
  dessinerFrise(langue);
  $('bilan').textContent = t('manche.pour', { n: joueurs });
  $('fiches').replaceChildren(...PHASES.map((phase, i) => cadre(phase, i + 1, langue, joueurs)));
}
