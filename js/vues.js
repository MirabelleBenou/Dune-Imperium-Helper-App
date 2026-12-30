// Lot v0.1 — ce que montrent les trois écrans. Le squelette est dans index.html ; ce module y pose ce qui dépend de la
// partie, de la langue et des réglages. Il n'écoute rien et n'enregistre rien : c'est js/app.js.
import { LANGUES, t } from './i18n.js';
import { LIENS } from './liens.js';
import { AXES, miseEnPlace } from './regles.js';
import { VERSION } from './version.js';

const $ = (id) => document.getElementById(id);

// Crée un élément : `texte` devient textContent, `classe` la classe, les autres propriétés des attributs.
function el(nom, proprietes = {}, ...enfants) {
  const element = document.createElement(nom);
  for (const [cle, valeur] of Object.entries(proprietes)) {
    if (cle === 'texte') element.textContent = valeur;
    else if (cle === 'classe') element.className = valeur;
    else element.setAttribute(cle, valeur);
  }
  element.append(...enfants);
  return element;
}

// Un choix à boutons radio. Les boutons ne se créent qu'une fois : le focus reste sur celui que l'on vient de prendre.
function dessinerChoix(id, nom, options, courant) {
  const boite = $(id);
  if (boite.childElementCount === 0) {
    boite.append(...options.map(([valeur]) => el('label', {},
      el('input', { type: 'radio', name: nom, id: `${nom}-${valeur}`, value: valeur }), el('span'))));
  }
  options.forEach(([valeur, texte], rang) => {
    const [bouton, etiquette] = boite.children[rang].children;
    bouton.checked = valeur === courant;
    etiquette.textContent = texte;
  });
}

const etapesDe = ({ boite, joueurs }) => miseEnPlace({ boite, joueurs });

const lienLivret = (langue, page) => (page === undefined ? LIENS[langue] : `${LIENS[langue]}#page=${page}`);

export function dessinerAccueil(partie) {
  dessinerChoix('joueurs', 'n', AXES.joueurs.map((n) => [n, t('accueil.joueurs', { n })]), partie.joueurs);
  $('aller').textContent = partie.faites.length > 0 ? t('accueil.reprendre') : t('accueil.preparer');
}

// Les groupes, dans l'ordre de l'écran.
const titresGroupes = () => [
  ['plateau', t('groupe.plateau')],
  ['bord', t('groupe.bord')],
  ['hagal', t('groupe.hagal')],
  ['chacun', t('groupe.chacun')],
  ['fin', t('groupe.fin')],
];

function ligneEtape(etape, faite, langue) {
  const corps = el('span', {},
    el('b', { texte: etape.titre[langue] }),
    el('span', { classe: 'detail', texte: etape.texte[langue] }));
  if (etape.pile) {
    corps.append(el('span', { classe: 'pile' }, ...etape.pile.map(({ cartes, niveau }) => el('span', {},
      el('b', { texte: cartes > 1 ? t('table.cartes', { n: cartes }) : t('table.carte_une', { n: cartes }) }),
      t('table.conflit', { niveau })))));
  }
  const coche = el('input', { type: 'checkbox', id: etape.id });
  coche.checked = faite;
  const { page } = etape.sources.find((source) => source.livret === 'base');
  return el('li', { classe: faite ? 'etape faite' : 'etape' },
    el('label', {}, coche, corps),
    el('a', { classe: 'page', href: lienLivret(langue, page), target: '_blank', rel: 'noopener', texte: t('table.page', { page }) }));
}

export function dessinerTable(partie, langue) {
  const etapes = etapesDe(partie);
  const sections = titresGroupes()
    .map(([groupe, titre]) => [groupe, titre, etapes.filter((etape) => etape.groupe === groupe)])
    .filter(([, , siennes]) => siennes.length > 0)
    .map(([groupe, titre, siennes]) => el('section', { classe: 'groupe' },
      el('header', {}, el('h2', { texte: titre }), el('p', { id: `c-${groupe}` })),
      el('ol', {}, ...siennes.map((etape) => ligneEtape(etape, partie.faites.includes(etape.id), langue)))));
  $('liste').replaceChildren(
    ...sections,
    el('div', { classe: 'prete', id: 'prete' },
      el('h2', { texte: t('table.prete') }), el('p', { texte: t('table.prete_detail') })),
    el('p', { style: 'margin-top:20px' }, el('button', { classe: 'nu', id: 'remise', texte: t('table.decocher') })),
    el('div', { id: 'confirme', role: 'group', 'aria-labelledby': 'question' },
      el('p', { id: 'question', style: 'margin-bottom:12px', texte: t('table.confirmer') }),
      el('div', { classe: 'gestes' },
        el('button', { classe: 'plein', id: 'oui', texte: t('table.confirmer_oui') }),
        el('button', { classe: 'nu', id: 'non', texte: t('table.confirmer_non') }))));
  dessinerProgres(partie);
}

// Ce qui bouge à chaque étape cochée : les comptes, l'astre, l'annonce de fin, « Tout décocher ».
export function dessinerProgres(partie) {
  const etapes = etapesDe(partie);
  const nombreFaites = (liste) => liste.filter((etape) => partie.faites.includes(etape.id)).length;
  const faites = nombreFaites(etapes);
  const total = etapes.length;
  const part = faites / total;
  $('compte').textContent = faites > 1 ? t('table.compte_plusieurs', { faites, total }) : t('table.compte_un', { faites, total });
  $('ciel').style.setProperty('--p', part);
  $('ciel').style.setProperty('--h', Math.sin(Math.PI * part).toFixed(3));
  for (const groupe of new Set(etapes.map((etape) => etape.groupe))) {
    const siennes = etapes.filter((etape) => etape.groupe === groupe);
    const valeurs = { faites: nombreFaites(siennes), total: siennes.length };
    $(`c-${groupe}`).textContent = valeurs.faites === valeurs.total ? t('groupe.fait') : t('groupe.compte', valeurs);
  }
  $('prete').hidden = faites < total;
  $('remise').hidden = faites === 0;
  $('confirme').hidden = true;
}

export function dessinerReglages(langue, ambiance) {
  // Le nom d'une langue s'écrit dans cette langue : il ne se traduit pas.
  dessinerChoix('langues', 'l', [['fr', 'Français'], ['en', 'English']], langue);
  dessinerChoix('ambiances', 'a', [['auto', t('reglages.auto')], ['jour', t('reglages.jour')], ['nuit', t('reglages.nuit')]], ambiance);
  const titres = { fr: t('reglages.livret_fr'), en: t('reglages.livret_en') };
  $('liens').replaceChildren(...LANGUES.map((code) => el('li', {},
    el('a', { href: lienLivret(code), target: '_blank', rel: 'noopener', texte: titres[code] }))));
  $('version').textContent = t('reglages.version', { version: VERSION });
}
