// Lot v0.3 — ce que montre l'écran « Aide de jeu » : les volets, le filtre, les cases et les symboles. Le squelette est
// dans index.html. Il n'écoute rien et n'enregistre rien : c'est js/app.js, qui lui passe la vue
// { volet, quoi, combat, mot }.
// Lot v0.6 — le volet « Une manche » est dessiné par js/vues-manche.js.
// Lot v0.8 — les trois volets suivent la partie : ses boîtes et son nombre de joueurs.
import { chercherCases, chercherSymboles, ICONES, quantite, recherches } from './aide.js';
import { t } from './i18n.js';
import { dessin, dessinerChoix, el, lienLivret, lienPage, marque, renvoi } from './vues.js';
// Lot v0.6
import { dessinerManche } from './vues-manche.js';

const $ = (id) => document.getElementById(id);

// La page du livret qui montre les icônes du jeu.
const PAGE_ICONES = 16;
const PAGE_ICONES_IX = 12; // Lot v0.8 — celle du livret d'Ix
const PAGE_ICONES_IMMORTALITY = 16; // Lot v0.10 — celle du livret d'Immortalité

// Les symboles de l'aide (index.html).
const symbole = (id) => dessin(`y-${id}`, '0 0 32 32');

// Le symbole d'un gain (`faction` : celle de l'Influence gagnée) et celui d'un choix du filtre.
export function dessinDuGain(sorte, faction) {
  if (sorte === 'influence') return `inf-${faction}`;
  return sorte === 'bonus' ? 'faiseur' : sorte;
}

export const dessinDuChoix = (choix) => (choix === 'influence' ? 'choix-1' : choix);

// Un dessin qui se dit aux lecteurs d'écran.
function dessinNomme(id, nom) {
  const svg = symbole(id);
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
  // Lot v0.8
  technologie: t('g.technologie'),
  negociateur: t('g.negociateur'),
  cuirasse: t('g.cuirasse'),
  cargo: n > 1 ? t('g.cargos') : t('g.cargo'),
  recherche: t('g.recherche'), // Lot v0.10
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
  // Lot v0.8
  technologie: t('q.technologie'),
  cargo: t('q.cargo'),
  cuirasse: t('q.cuirasse'),
  recherche: t('q.recherche'), // Lot v0.10
});

const compteCases = (n) => (n === 1 ? t('aide.bilan_un') : t('aide.bilan', { n }));

// ---- Une case --------------------------------------------------------------------------------------

const CHIFFREES = ['solari', 'epice', 'persuasion']; // le nombre s'écrit dans le dessin
const UNIQUES = ['vol', 'espace', 'mentat', 'agent', 'bonus']; // le nom se suffit

// Ce qu'une case coûte ou donne : un dessin, un nombre et un nom. `faction` : celle de l'Influence gagnée.
function jeton(sorte, n, faction) {
  if (n === null) return el('span', { classe: 'jeton' }, el('i', { classe: 'forme' }, symbole(sorte)), t('g.deux_a_cinq'));
  if (CHIFFREES.includes(sorte)) {
    return el('span', { classe: 'jeton' },
      el('i', { classe: `forme ${sorte}` }, symbole(sorte), el('b', { texte: n })), ` ${nomsGains(n)[sorte]}`);
  }
  if (sorte === 'influence') {
    return el('span', { classe: 'jeton' },
      symbole(dessinDuGain(sorte, faction)), `+${n} ${t('g.influence')} ${nomsFactions()[faction]}`);
  }
  if (UNIQUES.includes(sorte)) {
    return el('span', { classe: 'jeton' }, symbole(dessinDuGain(sorte)), nomsGains(n)[sorte]);
  }
  return el('span', { classe: 'jeton' }, symbole(sorte), `${n} ${nomsGains(n)[sorte]}`);
}

// Lot v0.8 — un des deux gains d'un choix. Une Technologie dont le prix baisse (`reduction`, négative) a son dessin et
// son texte ; les autres sont des gains comme les autres.
function jetonAuChoix([sorte, n, reduction]) {
  if (reduction === undefined) return jeton(sorte, n);
  return el('span', { classe: 'jeton' },
    symbole(`${sorte}${reduction}`), t('g.technologie_moins', { n: -reduction }));
}

const rang = (nom, ...jetons) => el('div', { classe: 'rang' },
  el('span', { classe: 'nom', texte: nom }), el('span', { classe: 'jetons' }, ...jetons));

function gains(lieu) {
  const liste = lieu.gains.map(([sorte, n]) => jeton(sorte, n, lieu.icone));
  // Lot v0.8 — les deux gains dont on prend l'un viennent en tête.
  if (lieu.choix) {
    const [un, autre] = lieu.choix.map(jetonAuChoix);
    liste.unshift(un, el('span', { classe: 'ou', texte: t('aide.ou') }), autre);
  }
  // Les échanges se lisent en une phrase : leurs dessins et leurs nombres sont cachés aux lecteurs d'écran.
  if (lieu.echange) {
    liste.push(
      el('span', { classe: 'jeton echange', 'aria-hidden': 'true' },
        symbole('detruire'), `1 ${t('g.detruite')}`, symbole('cout'),
        el('span', { classe: 'jeton' }, symbole('carte'), `2 ${t('g.cartes')}`)),
      el('span', { classe: 'lu', texte: t('g.echange') }));
  }
  if (lieu.vente) {
    liste.push(el('span', { classe: 'vente' }, ...lieu.vente.map(([epice, solari]) => el('span', {},
      el('span', { classe: 'lu', texte: t('g.vente', { epice, solari }) }),
      el('i', { classe: 'forme epice', 'aria-hidden': 'true' }, symbole('epice'), el('b', { texte: epice })),
      el('span', { classe: 'vers', 'aria-hidden': 'true', texte: '→' }),
      el('i', { classe: 'forme solari', 'aria-hidden': 'true' }, symbole('solari'), el('b', { texte: solari }))))));
  }
  return liste;
}

// Lot v0.8 — l'Influence qu'une case demande : son dessin et son texte, selon la Faction.
function influenceRequise(faction) {
  const textes = { fremen: t('aide.requis_fremen'), guilde: t('aide.requis_guilde') };
  return el('span', { classe: 'jeton' }, symbole(`i-${faction}`), textes[faction]);
}

function fiche(lieu, langue) {
  const corps = el('div', {},
    el('div', { classe: 'tete' },
      ...marque(lieu), // Lot v0.8
      el('h3', { texte: lieu.nom[langue] }),
      ...(lieu.combat ? [el('span', { classe: 'combat' }, symbole('combat'), t('aide.combat'))] : []),
      lienPage(langue, lieu.page[langue], lieu.sources[0].livret)));
  if (lieu.requis) corps.append(rang(t('aide.requis'), influenceRequise(lieu.requis)));
  if (lieu.cout) corps.append(rang(t('aide.cout'), jeton(...lieu.cout)));
  corps.append(rang(t('aide.gain'), ...gains(lieu)));
  if (lieu.controle) {
    corps.append(rang(t('aide.controle'), jeton(...lieu.controle), el('span', { classe: 'aqui', texte: t('aide.a_qui') })));
  }
  if (lieu.note) corps.append(el('p', { classe: 'note', texte: lieu.note[langue] }));
  corps.append(...renvoi(lieu)); // Lot v0.8
  return el('li', { classe: 'lieu', id: `case-${lieu.id}` },
    dessinNomme(`i-${lieu.icone}`, nomsIcones()[lieu.icone]), corps);
}

// ---- Les volets « Cases » et « Symboles » ----------------------------------------------------------

// Les boutons du filtre ne se créent qu'une fois : le focus reste sur celui que l'on vient de toucher.
// Lot v0.8 — ceux des extensions, en fin de liste, viennent et repartent avec elles.
// Lot v0.10 — une extension qui part quand l'autre reste fait changer de choix à un bouton déjà là.
function dessinerPuces({ quoi, combat }, choixOfferts) {
  const boite = $('quoi');
  while (boite.childElementCount > choixOfferts.length) boite.lastElementChild.remove();
  boite.append(...choixOfferts.slice(boite.childElementCount)
    .map((choix) => el('button', { classe: 'puce', 'data-quoi': choix })));
  if ($('combat').childElementCount === 0) $('combat').append(el('button', { classe: 'puce', 'data-combat': '' }));
  const poser = (bouton, image, texte, active) => {
    bouton.setAttribute('aria-pressed', active);
    bouton.replaceChildren(symbole(image), texte);
  };
  const noms = nomsRecherches();
  choixOfferts.forEach((choix, i) => {
    boite.children[i].dataset.quoi = choix; // Lot v0.10
    poser(boite.children[i], dessinDuChoix(choix), noms[choix], choix === quoi);
  });
  poser($('combat').firstElementChild, 'combat', t('aide.combat_seul'), combat);
}

function dessinerCases({ quoi, combat }, langue, partie) {
  const trouvees = chercherCases(quoi, combat, partie);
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
  // Lot v0.8 — avec l'extension, les cuirassés se déploient aussi.
  const texteRegle = partie.ix ? t('aide.combat_regle_ix') : t('aide.combat_regle');
  const regle = combat && n > 0 ? [el('p', { classe: 'regle' }, symbole('combat'), texteRegle)] : [];
  if (quoi !== null) {
    // Lot v0.5 — la liste filtrée a son cadre ; sans résultat, pas de cadre vide.
    $('fiches').replaceChildren(...regle, ...(n > 0 ? [el('div', { classe: 'cadre' }, liste(trouvees))] : []));
    return;
  }
  const noms = nomsIcones();
  $('fiches').replaceChildren(...regle, ...ICONES
    .map((icone) => [icone, trouvees.filter((lieu) => lieu.icone === icone)])
    .filter(([, siennes]) => siennes.length > 0)
    .map(([icone, siennes]) => el('section', { classe: `groupe cadre ic-${icone}` },
      el('header', {},
        el('span', { classe: 'sceau' }, symbole(`i-${icone}`)),
        el('h2', { texte: noms[icone] }),
        el('p', { texte: compteCases(siennes.length) })),
      liste(siennes))));
}

function dessinerSymboles({ mot }, langue, partie) {
  const trouves = chercherSymboles(mot, langue, partie);
  const n = trouves.length;
  let bilan = t('aide.sym', { n });
  if (n === 0) bilan = t('aide.sym_zero');
  else if (n === 1) bilan = t('aide.sym_un');
  $('bilan').textContent = bilan;
  // Lot v0.5 — la liste et le lien vers le livret sont dans un même cadre.
  // Lot v0.8 — avec l'extension, un second lien mène aux icônes de son livret.
  const voirIx = partie.ix ? [' ', el('a', {
    href: lienLivret(langue, PAGE_ICONES_IX, 'ix'), target: '_blank', rel: 'noopener',
    texte: t('aide.voir_ix', { page: PAGE_ICONES_IX }),
  })] : [];
  // Lot v0.10
  const voirImmortality = partie.immortality ? [' ', el('a', {
    href: lienLivret(langue, PAGE_ICONES_IMMORTALITY, 'immortality'), target: '_blank', rel: 'noopener',
    texte: t('aide.voir_immortality', { page: PAGE_ICONES_IMMORTALITY }),
  })] : [];
  $('fiches').replaceChildren(el('div', { classe: 'cadre' },
    el('ul', { classe: 'symboles' }, ...trouves.map((item) => el('li', { classe: item.dessins.length > 1 ? 'large' : '' },
      el('span', { classe: 'dessins' }, ...item.dessins.map(symbole)),
      el('div', {}, el('h3', {}, ...marque(item), item.nom[langue]), el('p', { texte: item.texte[langue] }),
        ...renvoi(item))))),
    el('p', { classe: 'voir' }, el('a', {
      href: lienLivret(langue, PAGE_ICONES), target: '_blank', rel: 'noopener', texte: t('aide.voir', { page: PAGE_ICONES }),
    }), ...voirIx, ...voirImmortality)));
}

// Le champ de recherche est dans la page : il n'est jamais recréé, sa saisie y reste.
// Lot v0.6 — trois volets. Lot v0.8 — `partie` : la partie en cours, que suivent les trois.
export function dessinerAide(vue, langue, partie) {
  const choix = recherches(partie);
  dessinerChoix('volets', 'v',
    [['manche', t('manche.titre')], ['cases', t('aide.cases')], ['symboles', t('aide.symboles')]], vue.volet);
  $('frise').hidden = vue.volet !== 'manche';
  $('filtres').hidden = vue.volet !== 'cases';
  $('recherche').hidden = vue.volet !== 'symboles';
  dessinerPuces(vue, choix);
  if (vue.volet === 'manche') dessinerManche(langue, partie);
  else if (vue.volet === 'cases') dessinerCases(vue, langue, partie);
  else dessinerSymboles(vue, langue, partie);
}
