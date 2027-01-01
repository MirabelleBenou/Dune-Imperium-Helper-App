// Lot v0.1 — ce que montrent les écrans. Le squelette est dans index.html ; ce module y pose ce qui dépend de la
// partie, de la langue et des réglages. Il n'écoute rien et n'enregistre rien : c'est js/app.js.
import { LANGUES, t } from './i18n.js';
import { LIENS } from './liens.js';
import { AXES, miseEnPlace, vaut } from './regles.js';
import { VERSION } from './version.js';

const $ = (id) => document.getElementById(id);

// Lot v0.3 — el, dessin, dessinerChoix et lienLivret servent aussi à l'aide de jeu (js/vues-aide.js, js/vues-manche.js) :
// ils sont exportés. Lot v0.8 — marque, lienPage et renvoi aussi.
// Lot v0.10 — et pagesDe.

// Crée un élément : `texte` devient textContent, `classe` la classe, les autres propriétés des attributs.
export function el(nom, proprietes = {}, ...enfants) {
  const element = document.createElement(nom);
  for (const [cle, valeur] of Object.entries(proprietes)) {
    if (cle === 'texte') element.textContent = valeur;
    else if (cle === 'classe') element.className = valeur;
    else element.setAttribute(cle, valeur);
  }
  element.append(...enfants);
  return element;
}

// Lot v0.5 — le dessin de chaque choix illustré ; les noms de langue n'en ont pas. Un nombre de joueurs montre autant de
// pions que de joueurs.
const DESSINS_CHOIX = {
  auto: 's-ambiance', jour: 's-soleil', nuit: 's-lune',
  manche: 's-manche', cases: 's-plateau', symboles: 's-symboles', // Lot v0.6 — « Une manche »
};

function illustration(nom, valeur) {
  if (nom === 'n') {
    return [el('span', { classe: 'pions' }, ...Array.from({ length: valeur }, () => dessin('s-pion', '4 2 24 27')))];
  }
  return valeur in DESSINS_CHOIX ? [dessin(DESSINS_CHOIX[valeur], '0 0 48 48')] : [];
}

// Un choix à boutons radio. Les boutons ne se créent qu'une fois : le focus reste sur celui que l'on vient de prendre.
// Lot v0.5 — les dessins non plus ne se recréent pas : seul le mot change.
export function dessinerChoix(id, nom, options, courant) {
  const boite = $(id);
  if (boite.childElementCount === 0) {
    boite.append(...options.map(([valeur]) => el('label', {},
      el('input', { type: 'radio', name: nom, id: `${nom}-${valeur}`, value: valeur }),
      el('span', {}, ...illustration(nom, valeur), el('span', { classe: 'mot' })))));
  }
  options.forEach(([valeur, texte], rang) => {
    const [bouton, etiquette] = boite.children[rang].children;
    bouton.checked = valeur === courant;
    etiquette.querySelector('.mot').textContent = texte;
  });
}

// Lot v0.9 — les deux axes d'Immortalité. Lot v0.11 — et ceux de Lignées.
const etapesDe = ({ boite, ix, epique, immortality, onze, bloodlines, tech, joueurs }) => miseEnPlace(
  { boite, ix, epique, immortality, onze, bloodlines, tech, joueurs });

// Lot v0.2 — la scène du ciel, de 1 à 4, selon la part des étapes cochées : 4 quand toutes le sont, 1 sous le quart,
// 2 sous les 60 %, 3 sinon.
export function scene(faites, total) {
  if (faites === total) return 4;
  const part = faites / total;
  if (part < 0.25) return 1;
  return part < 0.6 ? 2 : 3;
}

// Lot v0.3 — un dessin décoratif, repris d'un <symbol> de la page (index.html) ; `cadre` : sa viewBox, s'il en faut une.
const SVG = 'http://www.w3.org/2000/svg';

export function dessin(symbole, cadre) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  if (cadre !== undefined) svg.setAttribute('viewBox', cadre);
  const reprise = document.createElementNS(SVG, 'use');
  reprise.setAttribute('href', `#${symbole}`);
  svg.append(reprise);
  return svg;
}

// Lot v0.2 — le sceau d'un groupe.
const sceau = (groupe) => el('span', { classe: 'sceau' }, dessin(`s-${groupe}`));

// Lot v0.4 — le tableau du panneau final : un élément vide, dont l'image est un fond que pose css/app.css selon le thème.
const tableau = () => el('div', { classe: 'tableau', 'aria-hidden': 'true' });

// Lot v0.9 — les livrets d'extension : leur adresse a leur code pour préfixe (js/liens.js).
const EXTENSIONS = ['ix', 'immortality', 'bloodlines']; // Lot v0.11 — « bloodlines »

// Lot v0.7 — `livret` : « base », le livret du jeu de base, ou « ix », celui de l'extension (Lot v0.9 — ou
// « immortality » ; Lot v0.11 — ou « bloodlines »).
export const lienLivret = (langue, page, livret = 'base') => {
  const adresse = EXTENSIONS.includes(livret) ? LIENS[`${livret}_${langue}`] : LIENS[langue];
  return page === undefined ? adresse : `${adresse}#page=${page}`;
};

// Lot v0.9 — le nom d'une page, livret compris.
function nomPage(page, livret) {
  if (livret === 'ix') return t('table.page_ix', { page });
  if (livret === 'immortality') return t('table.page_immortality', { page });
  if (livret === 'bloodlines') return t('table.page_bloodlines', { page }); // Lot v0.11
  return t('table.page', { page });
}

// Lot v0.8 — le lien d'une page : son texte dit le livret, son adresse est celle de ce livret dans la langue de l'écran.
export const lienPage = (langue, page, livret = 'base') => el('a', {
  classe: 'page', href: lienLivret(langue, page, livret), target: '_blank', rel: 'noopener',
  texte: nomPage(page, livret), // Lot v0.9
});

// Lot v0.9 — à la mise en place, le lien vers un livret d'extension a un texte court ; son nom entier reste dit aux
// lecteurs d'écran.
function lienEtape(langue, page, livret) {
  const lien = lienPage(langue, page, livret);
  if (!EXTENSIONS.includes(livret)) return lien;
  lien.setAttribute('aria-label', lien.textContent);
  // Lot v0.11 — un texte court par livret d'extension.
  lien.textContent = {
    ix: t('table.court_ix', { page }),
    immortality: t('table.court_immortality', { page }),
    bloodlines: t('table.court_bloodlines', { page }),
  }[livret];
  return lien;
}

// Lot v0.9 — les pages que montre une étape : quand sa première source est à un livret d'extension, une par livret
// d'extension cité, la première qu'en citent les sources ; sinon la seule première source.
// Lot v0.10 — les gestes marqués d'« Une manche » montrent les mêmes.
export function pagesDe({ sources }) {
  const [premiere] = sources;
  if (!EXTENSIONS.includes(premiere.livret)) return [premiere];
  return sources.filter(({ livret }, rang) => EXTENSIONS.includes(livret)
    && sources.findIndex((source) => source.livret === livret) === rang);
}

// Lot v0.8 — la marque de ce que change l'extension, devant un titre ou un nom ; son `si` dit d'où elle vient.
// Lot v0.9 — une étape peut en porter deux : celle d'Ix ou de la Partie Épique, puis celle d'Immortalité.
// Lot v0.11 — et une troisième, après elles : celle de Lignées.
export function marque({ si }) {
  const textes = [];
  if (si?.epique) textes.push(t('table.marque_epique'));
  else if (si?.ix) textes.push(t('table.marque_ix'));
  if (si?.immortality || si?.onze) textes.push(t('table.marque_immortality'));
  if (si?.bloodlines || si?.tech) textes.push(t('table.marque_bloodlines')); // Lot v0.11
  return textes.map((texte) => el('span', { classe: 'marque', texte }));
}

// Lot v0.8 — le bouton qui mène à un encadré d'« Une manche » (js/app.js), pour une case ou un symbole qui le nomme.
export function renvoi({ renvoi: encadre }) {
  if (!encadre) return [];
  const textes = {
    cargo: t('aide.renvoi_cargo'),
    technologies: t('aide.renvoi_technologies'),
    // Lot v0.10
    greffe: t('aide.renvoi_greffe'),
    'bene-tleilax': t('aide.renvoi_bene'),
  };
  return [el('button', { classe: 'renvoi', 'data-encadre': encadre, texte: textes[encadre] })];
}

// Lot v0.7 — les boîtes prises : leur dessin et leur nom. Le jeu de base est toujours là.
const boitesPrises = ({ ix, immortality, bloodlines }) => [
  ['s-boite-base', t('boite.base')],
  ...(ix ? [['s-boite-ix', t('boite.ix')]] : []),
  ...(immortality ? [['s-boite-immortality', t('boite.immortality')]] : []), // Lot v0.9
  ...(bloodlines ? [['s-boite-bloodlines', t('boite.bloodlines')]] : []), // Lot v0.11
];

// Lot v0.7 — la ligne de l'accueil : un sceau par boîte prise, puis leurs noms, et la Partie Épique si elle est jouée.
function dessinerLigne(partie) {
  const boites = boitesPrises(partie);
  $('sceaux').replaceChildren(...boites.map(([symbole]) => el('i', {}, dessin(symbole, '0 0 48 48'))));
  const noms = boites.map(([, nom]) => nom);
  if (partie.epique) noms.push(t('partie.epique_court'));
  // Lot v0.9 — la variante, qui se dit autrement à quatre.
  if (partie.onze) noms.push(partie.joueurs === 4 ? t('partie.onze_quatre') : t('partie.onze'));
  if (partie.tech) noms.push(t('partie.tech')); // Lot v0.11
  $('resume').textContent = noms.join(', ');
}

// Lot v0.7 — l'écran « La partie ». La boîte de base est prise et fixe, dans la page ; les boutons ne sont pas recréés :
// le focus reste sur celui que l'on vient de toucher.
export function dessinerPartie({ ix, epique, immortality, onze, bloodlines, tech }) {
  $('b-ix').checked = ix;
  $('options-ix').hidden = !ix;
  $('epique').setAttribute('aria-pressed', String(epique));
  // Lot v0.9
  $('b-immortality').checked = immortality;
  $('options-immortality').hidden = !immortality;
  $('onze').setAttribute('aria-pressed', String(onze));
  // Lot v0.11
  $('b-bloodlines').checked = bloodlines;
  $('options-bloodlines').hidden = !bloodlines;
  $('tech').setAttribute('aria-pressed', String(tech));
}

// Lot v0.11 — l'avis de l'aide de jeu, qui ne couvre pas encore Lignées : il n'est là que si la boîte est prise, et mène
// à la page du livret. Son titre et son texte sont dans la page, où il reste ouvert tant qu'on ne le ferme pas.
const PAGE_AVIS = 4;

export function dessinerAvis({ bloodlines }, langue) {
  $('avis').hidden = !bloodlines;
  const lien = $('avis-livret');
  lien.href = lienLivret(langue, PAGE_AVIS, 'bloodlines');
  lien.textContent = t('table.page_bloodlines', { page: PAGE_AVIS });
}

export function dessinerAccueil(partie) {
  dessinerLigne(partie); // Lot v0.7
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

function ligneEtape(etape, partie, langue) {
  const faite = partie.faites.includes(etape.id);
  const corps = el('span', {},
    el('b', {}, ...marque(etape), etape.titre[langue]),
    el('span', { classe: 'detail', texte: etape.texte[langue] }));
  // Lot v0.11 — les lignes de l'étape qui valent pour la partie : la tête en gras, ou un intertitre sans elle.
  if (etape.lignes) {
    corps.append(el('span', { classe: 'lignes' }, ...etape.lignes.filter((ligne) => vaut(ligne, partie))
      .map((ligne) => (ligne.tete
        ? el('span', {}, el('b', { texte: ligne.tete[langue] }), ` ${ligne[langue]}`)
        : el('span', { classe: 'inter', texte: ligne[langue] })))));
  }
  // Lot v0.9 — les lignes de plus au texte, puis les cartes que chaque boîte ajoute à un deck.
  corps.append(...(etape.notes ?? []).filter((note) => vaut(note, partie))
    .map((note) => el('span', { classe: 'detail', texte: note[langue] })));
  if (etape.ajouts) {
    corps.append(el('span', { classe: 'pile' }, ...etape.ajouts.map(({ cartes, boite }) => el('span', {},
      el('b', { texte: t('table.cartes', { n: cartes }) }), boite[langue]))));
  }
  if (etape.pile) {
    corps.append(el('span', { classe: 'pile' }, ...etape.pile.map(({ cartes, niveau }) => el('span', {},
      el('b', { texte: cartes > 1 ? t('table.cartes', { n: cartes }) : t('table.carte_une', { n: cartes }) }),
      t('table.conflit', { niveau })))));
  }
  const coche = el('input', { type: 'checkbox', id: etape.id });
  coche.checked = faite;
  // Lot v0.7 — le lien ouvre le livret de la première source (Lot v0.9 — et ceux des autres extensions citées).
  return el('li', { classe: faite ? 'etape faite' : 'etape' },
    el('label', {}, coche, corps),
    el('span', { classe: 'livrets' }, ...pagesDe(etape).map(({ livret, page }) => lienEtape(langue, page, livret))));
}

export function dessinerTable(partie, langue) {
  const etapes = etapesDe(partie);
  const sections = titresGroupes()
    .map(([groupe, titre]) => [groupe, titre, etapes.filter((etape) => etape.groupe === groupe)])
    .filter(([, , siennes]) => siennes.length > 0)
    .map(([groupe, titre, siennes]) => el('section', { classe: 'groupe cadre', id: `g-${groupe}` },
      el('header', {}, sceau(groupe), el('h2', { texte: titre }), el('p', { id: `c-${groupe}` })),
      el('ol', {}, ...siennes.map((etape) => ligneEtape(etape, partie, langue)))));
  $('liste').replaceChildren(
    ...sections,
    el('div', { classe: 'prete cadre', id: 'prete' },
      tableau(),
      // Lot v0.3 — le bouton qui ouvre l'aide de jeu. Lot v0.6 — au volet « Une manche ».
      el('div', { classe: 'annonce' }, el('h2', { texte: t('table.prete') }), el('p', { texte: t('table.prete_detail') }),
        // Lot v0.7 — la Partie Épique va plus loin.
        ...(partie.epique ? [el('p', { texte: t('table.prete_epique') })] : []),
        // Lot v0.9 — la variante à 11 points aussi.
        ...(partie.onze ? [el('p', {
          texte: partie.joueurs === 4 ? t('table.prete_onze_quatre') : t('table.prete_onze'),
        })] : []),
        el('button', { classe: 'clair', 'data-va': '#/aide', 'data-volet': 'manche', texte: t('manche.ouvrir') }))),
    el('button', { classe: 'contour', id: 'remise', texte: t('table.decocher') }),
    el('div', { classe: 'cadre question', id: 'confirme', role: 'group', 'aria-labelledby': 'question' },
      el('p', { id: 'question', texte: t('table.confirmer') }),
      el('div', { classe: 'gestes' },
        el('button', { classe: 'plein', id: 'oui', texte: t('table.confirmer_oui') }),
        el('button', { classe: 'nu', id: 'non', texte: t('table.confirmer_non') }))));
  dessinerProgres(partie);
}

// Ce qui bouge à chaque étape cochée : les comptes, l'astre, la scène du ciel, l'annonce de fin, « Tout décocher ».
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
    $(`g-${groupe}`).classList.toggle('complet', valeurs.faites === valeurs.total);
  }
  // Lot v0.2 — la scène du ciel.
  const numero = scene(faites, total);
  $('ciel').dataset.scene = numero;
  $('ciel').classList.toggle('fini', numero === 4);
  $('prete').hidden = faites < total;
  $('remise').hidden = faites === 0;
  $('confirme').hidden = true;
}

export function dessinerReglages(langue, ambiance) {
  // Le nom d'une langue s'écrit dans cette langue : il ne se traduit pas.
  dessinerChoix('langues', 'l', [['fr', 'Français'], ['en', 'English']], langue);
  dessinerChoix('ambiances', 'a', [['auto', t('reglages.auto')], ['jour', t('reglages.jour')], ['nuit', t('reglages.nuit')]], ambiance);
  // Lot v0.7 — le livret de base dans les deux langues, puis celui d'Ix (Lot v0.9 — et celui d'Immortalité ; Lot v0.11 —
  // et celui de Lignées).
  const livrets = [
    ['base', { fr: t('reglages.livret_fr'), en: t('reglages.livret_en') }],
    ['ix', { fr: t('reglages.livret_ix_fr'), en: t('reglages.livret_ix_en') }],
    ['immortality', { fr: t('reglages.livret_immortality_fr'), en: t('reglages.livret_immortality_en') }], // Lot v0.9
    ['bloodlines', { fr: t('reglages.livret_bloodlines_fr'), en: t('reglages.livret_bloodlines_en') }], // Lot v0.11
  ];
  $('liens').replaceChildren(...livrets.flatMap(([livret, titres]) => LANGUES.map((code) => el('li', {},
    el('a', { href: lienLivret(code, undefined, livret), target: '_blank', rel: 'noopener', texte: titres[code] })))));
  // Lot v0.4 — les deux liens de « Droits et sources ».
  const droits = [[LIENS.code, t('droits.lien_code')], [LIENS.fans, t('droits.lien_fans')]];
  $('liens-droits').replaceChildren(...droits.map(([adresse, texte]) => el('li', {},
    el('a', { href: adresse, target: '_blank', rel: 'noopener', texte }))));
  $('version').textContent = t('reglages.version', { version: VERSION });
}

// Lot v0.2 — la section « L'application » des réglages : l'état d'installation, et « Installer » quand le navigateur le
// propose. Un bouton qui disparaît avec le focus le laisse au titre de l'écran.
export function dessinerInstallation(etat) {
  const textes = {
    installee: t('installation.installee'),
    proposable: t('installation.proposable'),
    manuelle: t('installation.manuelle'),
  };
  $('installation').textContent = textes[etat];
  const bouton = $('installer');
  const avaitLeFocus = document.activeElement === bouton;
  bouton.hidden = etat !== 'proposable';
  if (bouton.hidden && avaitLeFocus) $('reglages').querySelector('h1').focus({ preventScroll: true });
}

// Lot v0.2 — la réponse à « Vérifier les mises à jour » ; `issue` à null vide la ligne.
export function dessinerIssue(issue) {
  const textes = {
    verification: t('maj.verification'),
    a_jour: t('maj.a_jour'),
    telechargement: t('maj.telechargement'),
    impossible: t('maj.impossible'),
    prete: t('maj.prete'),
  };
  $('issue').textContent = issue === null ? '' : textes[issue];
}
