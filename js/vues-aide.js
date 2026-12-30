// Lot v0.3 — ce que montre l'écran « Aide de jeu » : les volets, le filtre, les cases et les symboles. Le squelette est
// dans index.html. Il n'écoute rien et n'enregistre rien : c'est js/app.js, qui lui passe la vue
// { volet, quoi, combat, mot }.
import { chercherCases, chercherSymboles, ICONES, quantite, RECHERCHES } from './aide.js';
import { t } from './i18n.js';
import { dessinerChoix, el, lienLivret } from './vues.js';

const $ = (id) => document.getElementById(id);
const SVG = 'http://www.w3.org/2000/svg';

// La page du livret qui montre les icônes du jeu.
const PAGE_ICONES = 16;

// Un symbole de la page (index.html), caché aux lecteurs d'écran.
function dessin(id) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', '0 0 32 32');
  const reprise = document.createElementNS(SVG, 'use');
  reprise.setAttribute('href', `#y-${id}`);
  svg.append(reprise);
  return svg;
}

// Un dessin qui se dit aux lecteurs d'écran.
function dessinNomme(id, nom) {
  const svg = dessin(id);
  svg.removeAttribute('aria-hidden');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', nom);
  return svg;
}

// ---- Les textes ------------------------------------------------------------------------------------
// Les clés s'écrivent en toutes lettres : aucune n'est construite.

const nomsIcones = () => ({
  empereur: t('ic.empereur'),
  guilde: t('ic.guilde'),
  bene: t('ic.bene'),
  fremen: t('ic.fremen'),
  landsraad: t('ic.landsraad'),
  cite: t('ic.cite'),
  commerce: t('ic.commerce'),
});

const nomsFactions = () => ({
  empereur: t('f.empereur'),
  guilde: t('f.guilde'),
  bene: t('f.bene'),
  fremen: t('f.fremen'),
});

const nomsGains = (n) => ({
  solari: t('g.solari'),
  epice: t('g.epice'),
  eau: t('g.eau'),
  troupe: n > 1 ? t('g.troupes') : t('g.troupe'),
  carte: n > 1 ? t('g.cartes') : t('g.carte'),
  intrigue: t('g.intrigue'),
  persuasion: t('g.persuasion'),
  vol: t('g.vol'),
  espace: t('g.espace'),
  mentat: t('g.mentat'),
  agent: t('g.agent'),
  bonus: t('g.bonus'),
});

const nomsRecherches = () => ({
  solari: t('q.solari'),
  epice: t('q.epice'),
  eau: t('q.eau'),
  troupe: t('q.troupe'),
  carte: t('q.carte'),
  intrigue: t('q.intrigue'),
  influence: t('q.influence'),
  persuasion: t('q.persuasion'),
  agent: t('q.agent'),
  detruire: t('q.detruire'),
});

const compteCases = (n) => (n === 1 ? t('aide.bilan_un') : t('aide.bilan', { n }));

// ---- Une case --------------------------------------------------------------------------------------

const CHIFFREES = ['solari', 'epice', 'persuasion']; // le nombre s'écrit dans le dessin
const UNIQUES = ['vol', 'espace', 'mentat', 'agent', 'bonus']; // le nom se suffit

// Ce qu'une case coûte ou donne : un dessin, un nombre et un nom. `faction` : celle de l'Influence gagnée.
function jeton(sorte, n, faction) {
  if (n === null) return el('span', { classe: 'jeton' }, el('i', { classe: 'forme' }, dessin(sorte)), t('g.deux_a_cinq'));
  if (CHIFFREES.includes(sorte)) {
    return el('span', { classe: 'jeton' },
      el('i', { classe: `forme ${sorte}` }, dessin(sorte), el('b', { texte: n })), ` ${nomsGains(n)[sorte]}`);
  }
  if (sorte === 'influence') {
    return el('span', { classe: 'jeton' },
      dessin(`inf-${faction}`), `+${n} ${t('g.influence')} ${nomsFactions()[faction]}`);
  }
  if (UNIQUES.includes(sorte)) {
    return el('span', { classe: 'jeton' }, dessin(sorte === 'bonus' ? 'faiseur' : sorte), nomsGains(n)[sorte]);
  }
  return el('span', { classe: 'jeton' }, dessin(sorte), `${n} ${nomsGains(n)[sorte]}`);
}

const rang = (nom, ...jetons) => el('div', { classe: 'rang' },
  el('span', { classe: 'nom', texte: nom }), el('span', { classe: 'jetons' }, ...jetons));

function gains(lieu) {
  const liste = lieu.gains.map(([sorte, n]) => jeton(sorte, n, lieu.icone));
  if (lieu.echange) {
    liste.push(el('span', { classe: 'jeton echange' },
      dessin('detruire'), `1 ${t('g.detruite')}`, dessin('cout'),
      el('span', { classe: 'jeton' }, dessin('carte'), `2 ${t('g.cartes')}`)));
  }
  if (lieu.vente) {
    liste.push(el('span', { classe: 'vente' }, ...lieu.vente.map(([epice, solari]) => el('span', {},
      el('i', { classe: 'forme epice' }, dessin('epice'), el('b', { texte: epice })),
      el('span', { classe: 'vers', texte: '→' }),
      el('i', { classe: 'forme solari' }, dessin('solari'), el('b', { texte: solari }))))));
  }
  return liste;
}

function fiche(lieu, langue) {
  const page = lieu.page[langue];
  const corps = el('div', {},
    el('div', { classe: 'tete' },
      el('h3', { texte: lieu.nom[langue] }),
      ...(lieu.combat ? [el('span', { classe: 'combat' }, dessin('combat'), t('aide.combat'))] : []),
      el('a', { classe: 'page', href: lienLivret(langue, page), target: '_blank', rel: 'noopener', texte: t('table.page', { page }) })));
  if (lieu.requis) {
    corps.append(rang(t('aide.requis'), el('span', { classe: 'jeton' }, dessin('i-fremen'), t('aide.requis_fremen'))));
  }
  if (lieu.cout) corps.append(rang(t('aide.cout'), jeton(...lieu.cout)));
  corps.append(rang(t('aide.gain'), ...gains(lieu)));
  if (lieu.controle) {
    corps.append(rang(t('aide.controle'), jeton(...lieu.controle), el('span', { classe: 'aqui', texte: t('aide.a_qui') })));
  }
  if (lieu.note) corps.append(el('p', { classe: 'note', texte: lieu.note[langue] }));
  return el('li', { classe: 'lieu', id: `case-${lieu.id}` },
    dessinNomme(`i-${lieu.icone}`, nomsIcones()[lieu.icone]), corps);
}

// ---- Les deux volets -------------------------------------------------------------------------------

// Les boutons du filtre ne se créent qu'une fois : le focus reste sur celui que l'on vient de toucher.
function dessinerPuces({ quoi, combat }) {
  if ($('quoi').childElementCount === 0) {
    $('quoi').append(...RECHERCHES.map((choix) => el('button', { classe: 'puce', 'data-quoi': choix })));
    $('combat').append(el('button', { classe: 'puce', 'data-combat': '' }));
  }
  const poser = (bouton, image, texte, active) => {
    bouton.setAttribute('aria-pressed', active);
    bouton.replaceChildren(dessin(image), texte);
  };
  const noms = nomsRecherches();
  RECHERCHES.forEach((choix, i) => {
    poser($('quoi').children[i], choix === 'influence' ? 'choix-1' : choix, noms[choix], choix === quoi);
  });
  poser($('combat').firstElementChild, 'combat', t('aide.combat_seul'), combat);
}

function dessinerCases({ quoi, combat }, langue) {
  const trouvees = chercherCases(quoi, combat);
  const n = trouvees.length;
  let bilan = t('aide.toutes');
  if (n === 0) bilan = t('aide.bilan_zero');
  else if (quoi !== null || combat) {
    // « la plus généreuse d'abord » ne se dit que si les quantités diffèrent.
    const inegales = quoi !== null && quantite(trouvees[0], quoi) !== quantite(trouvees[n - 1], quoi);
    bilan = inegales ? t('aide.bilan_tri', { n }) : compteCases(n);
  }
  $('bilan').textContent = bilan;

  const liste = (lieux) => el('ul', {}, ...lieux.map((lieu) => fiche(lieu, langue)));
  const regle = combat && n > 0 ? [el('p', { classe: 'regle' }, dessin('combat'), t('aide.combat_regle'))] : [];
  if (quoi !== null) {
    $('fiches').replaceChildren(...regle, liste(trouvees));
    return;
  }
  const noms = nomsIcones();
  $('fiches').replaceChildren(...regle, ...ICONES
    .map((icone) => [icone, trouvees.filter((lieu) => lieu.icone === icone)])
    .filter(([, siennes]) => siennes.length > 0)
    .map(([icone, siennes]) => el('section', { classe: `groupe ic-${icone}` },
      el('header', {},
        el('span', { classe: 'sceau' }, dessin(`i-${icone}`)),
        el('h2', { texte: noms[icone] }),
        el('p', { texte: compteCases(siennes.length) })),
      liste(siennes))));
}

function dessinerSymboles({ mot }, langue) {
  const trouves = chercherSymboles(mot, langue);
  const n = trouves.length;
  let bilan = t('aide.sym', { n });
  if (n === 0) bilan = t('aide.sym_zero');
  else if (n === 1) bilan = t('aide.sym_un');
  $('bilan').textContent = bilan;
  $('fiches').replaceChildren(
    el('ul', { classe: 'symboles' }, ...trouves.map((symbole) => el('li', { classe: symbole.dessins.length > 1 ? 'large' : '' },
      el('span', { classe: 'dessins' }, ...symbole.dessins.map(dessin)),
      el('div', {}, el('h3', { texte: symbole.nom[langue] }), el('p', { texte: symbole.texte[langue] }))))),
    el('p', { classe: 'voir' }, el('a', {
      href: lienLivret(langue, PAGE_ICONES), target: '_blank', rel: 'noopener', texte: t('aide.voir', { page: PAGE_ICONES }),
    })));
}

// Le champ de recherche est dans la page : il n'est jamais recréé, sa saisie y reste.
export function dessinerAide(vue, langue) {
  dessinerChoix('volets', 'v', [['cases', t('aide.cases')], ['symboles', t('aide.symboles')]], vue.volet);
  const cases = vue.volet === 'cases';
  $('filtres').hidden = !cases;
  $('recherche').hidden = cases;
  dessinerPuces(vue);
  if (cases) dessinerCases(vue, langue);
  else dessinerSymboles(vue, langue);
}
