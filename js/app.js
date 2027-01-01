// Lot v0.1 — le démarrage et les gestes : réglages, langue, thème, routes, partie, data-pret, window.__DIH__,
// service worker.
import { chargerDictionnaires, choisirLangue, LANGUES, poserLangue, t, traduirePage } from './i18n.js';
// Lot v0.2
import { ecouterInstallation, etatCourant, installer, surveillerControleur, verifierMisesAJour } from './pwa.js';
import { changer, cocher, lire, partieNeuve, toutDecocher } from './sauvegarde.js';
import { ecrirePartie, ecrireReglages, lirePartie, lireReglages } from './stockage.js';
import {
  dessinerAccueil, dessinerInstallation, dessinerIssue, dessinerProgres, dessinerReglages, dessinerTable,
  dessinerPartie, // Lot v0.7
  dessinerAvis, // Lot v0.11
} from './vues.js';
// Lot v0.3
import { dessinerAide } from './vues-aide.js';
// Lot v0.8
import { choixRevient, recherches, RECHERCHES_DES_BOITES } from './aide.js'; // Lot v0.10, v0.11

const $ = (id) => document.getElementById(id);
const racine = document.documentElement;
const parametres = new URLSearchParams(location.search);
const sombre = window.matchMedia('(prefers-color-scheme: dark)');

const AMBIANCES = ['auto', 'jour', 'nuit'];
const THEMES = ['jour', 'nuit'];
const COULEURS_BARRE = { jour: '#d96a2b', nuit: '#140a16' }; // les mêmes dans index.html

const parmi = (valeurs, valeur) => (valeurs.includes(valeur) ? valeur : null);

let partie = lirePartie() ?? partieNeuve();
const reglages = lireReglages();
// Langue et thème forcés par l'adresse : ils l'emportent sur les réglages sans être enregistrés, jusqu'à ce que
// l'utilisateur en choisisse un autre à l'écran.
let langueForcee = parmi(LANGUES, parametres.get('langue'));
let themeForce = parmi(THEMES, parametres.get('theme'));

const langue = () => langueForcee ?? parmi(LANGUES, reglages.langue) ?? choisirLangue(navigator.language);
const ambiance = () => parmi(AMBIANCES, reglages.ambiance) ?? 'auto';

// ---- Le thème et la langue -------------------------------------------------------------------------

function appliquerTheme() {
  const theme = themeForce ?? parmi(THEMES, ambiance()) ?? (sombre.matches ? 'nuit' : 'jour');
  racine.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = COULEURS_BARRE[theme];
}

function appliquerLangue() {
  poserLangue(langue());
  racine.lang = langue();
  traduirePage();
  // Lot v0.2 — l'annonce d'un bandeau affiché suit la langue.
  if (!$('neuve').hidden) $('annonce').textContent = t('maj.prete');
}

// ---- Les écrans ------------------------------------------------------------------------------------

// Les routes sont des ancres ; une route inconnue mène à l'accueil.
const ACCUEIL = '#/';
// Lot v0.7 — « La partie » est #composer : l'id « partie » est déjà celui de l'accueil.
const ECRANS = { [ACCUEIL]: 'partie', '#/partie': 'composer', '#/mise-en-place': 'table', '#/aide': 'aide', '#/reglages': 'reglages' };
const ecranDemande = () => ECRANS[location.hash] ?? 'partie';
let ecranMontre = null;
// Lot v0.3 — le volet, les choix et la saisie de l'aide de jeu : gardés tant que l'application reste ouverte, jamais
// enregistrés.
// Lot v0.6 — « Une manche » est le volet de départ.
// Lot v0.8 — un renvoi les confie à l'historique, et à lui seul, pour que « Retour » les rende.
const vueAide = { volet: 'manche', quoi: null, combat: false, mot: '' };

function dessiner() {
  if (ecranMontre === 'partie') dessinerAccueil(partie);
  else if (ecranMontre === 'table') dessinerTable(partie, langue());
  else if (ecranMontre === 'composer') dessinerPartie(partie); // Lot v0.7
  else if (ecranMontre === 'aide') {
    dessinerAvis(partie, langue()); // Lot v0.11
    dessinerAide(vueAide, langue(), partie); // Lot v0.3, v0.6, v0.8
  }
  else {
    dessinerReglages(langue(), ambiance());
    // Lot v0.2
    dessinerInstallation(etatCourant());
    dessinerIssue(issue);
  }
}

// L'élément qui a le focus le montre-t-il ? Oui quand on se sert du clavier, non au doigt ou à la souris. Un titre
// d'écran ne compte pas : il n'a le focus que parce que afficher() le lui a donné.
function focusVisible() {
  try {
    return document.activeElement.matches(':focus-visible:not(h1)');
  } catch {
    return false;
  }
}

function afficher() {
  const premier = ecranMontre === null;
  const auClavier = focusVisible();
  ecranMontre = ecranDemande();
  // Lot v0.2 — la réponse à « Vérifier » ne survit pas aux réglages.
  if (ecranMontre !== 'reglages') {
    issue = null;
    dessinerIssue(issue);
  }
  dessiner();
  for (const ecran of Object.values(ECRANS)) $(ecran).hidden = ecran !== ecranMontre;
  $('panne').hidden = true;
  // Lot v0.3 — un écran où l'on revient se retrouve là où on l'avait laissé ; ouvert en avant, il commence en haut.
  const y = history.state?.y ?? 0;
  window.scrollTo(0, y);
  // L'élément touché vient de disparaître : le focus passe au premier bouton de l'écran au clavier, à son titre sinon.
  // Au clavier il doit se voir : si ce bouton est plus bas que la fenêtre (téléphone couché), l'écran défile jusqu'à lui.
  if (!premier) $(ecranMontre).querySelector(auClavier ? 'button' : 'h1').focus({ preventScroll: !auClavier || y > 0 });
  history.replaceState({ ...history.state, y: window.scrollY }, '');
  racine.dataset.pret = '1';
}

// Chaque écran ouvert par un bouton est une entrée de l'historique, qui se souvient qu'on vient d'ici : « Retour » est
// alors le bouton retour du navigateur. Ouvert par son adresse, il ramène à l'accueil.
function ouvrir(ancre) {
  history.replaceState({ ...history.state, y: window.scrollY }, ''); // Lot v0.3 — le défilement de l'écran quitté
  history.pushState({ depuisIci: true }, '', ancre);
  afficher();
}

function revenir() {
  if (history.state?.depuisIci) {
    history.back();
    return;
  }
  history.replaceState(null, '', ACCUEIL);
  afficher();
}

// ---- Lot v0.3 — l'aide de jeu : après un geste, le résultat se voit --------------------------------

// Un compte des cases passé au-dessus de la zone visible revient en haut, sous le ciel. Sinon, un choix que l'on vient
// d'activer (`active`) fait défiler du strict nécessaire pour montrer la première case. Le focus ne bouge pas.
function montrerResultat(active) {
  const bilan = $('bilan').getBoundingClientRect();
  const ciel = $('aide').querySelector('.ciel').getBoundingClientRect();
  // La zone visible commence sous le ciel collant ; couché en grand, le ciel est dans l'autre colonne et ne couvre rien.
  const haut = ciel.right > bilan.left ? Math.max(ciel.bottom, 0) : 0;
  if (bilan.top < haut) $('bilan').scrollIntoView({ block: 'start' });
  else if (active) $('fiches').querySelector('.lieu')?.scrollIntoView({ block: 'nearest' });
}

// ---- Lot v0.6 — la frise d'« Une manche » -----------------------------------------------------------

// La phase vient en haut — la feuille de style réserve la place du ciel et de la frise — et son titre prend le focus.
function allerPhase(id) {
  const phase = $(`phase-${id}`);
  phase.scrollIntoView({ block: 'start' });
  phase.querySelector('h2').focus({ preventScroll: true });
}

// ---- Lot v0.8 — le renvoi d'une case ou d'un symbole vers un encadré, et le retour -------------------

// Chaque renvoi ajoute une entrée à l'historique, à la même adresse ; `rang` compte celles qui précèdent la courante, ce
// qui distingue « Retour » de « Suivant ».
let rang = history.state?.rang ?? 0;
// Lot v0.10 — quand chaque extension a quitté la table pour la dernière fois.
// Lot v0.11 — chacune de celles qui apportent des choix au filtre.
const departs = Object.fromEntries(Object.keys(RECHERCHES_DES_BOITES).map((boite) => [boite, 0]));

// Ce qui désigne un renvoi quelle que soit la langue : l'id de sa case, ou le premier dessin de son symbole.
function cleRenvoi(bouton) {
  const hote = bouton.closest('li');
  return hote.id || hote.querySelector('use').getAttribute('href');
}

// « Une manche » se montre, l'encadré nommé s'ouvre et vient en haut de ce qui se voit — la feuille de style réserve la
// place du ciel et de la frise — et son titre prend le focus. L'entrée que l'on quitte retient ce qu'on y voyait.
function allerEncadre(bouton) {
  const { volet, quoi, combat, mot } = vueAide;
  const vue = { volet, quoi, combat, mot, quand: Date.now() };
  history.replaceState({ ...history.state, y: window.scrollY, vue, renvoi: cleRenvoi(bouton) }, '');
  rang += 1;
  history.pushState({ depuisIci: true, rang }, '');
  vueAide.volet = 'manche';
  dessiner();
  const encadre = $(`encadre-${bouton.dataset.encadre}`);
  encadre.open = true;
  encadre.scrollIntoView({ block: 'start' });
  encadre.querySelector('summary').focus({ preventScroll: true });
}

// « Retour » et « Suivant » entre deux entrées de l'aide de jeu. Vers ou depuis un autre écran, « popstate » part aussi,
// avant « hashchange » : il ne touche à rien, afficher() s'en charge.
function reprendre() {
  const etat = history.state;
  const quitte = rang;
  rang = etat?.rang ?? 0;
  if (ecranMontre !== 'aide' || ecranDemande() !== 'aide' || rang === quitte) return;
  // « Suivant » : « Une manche », depuis le haut.
  if (rang > quitte) {
    vueAide.volet = 'manche';
    dessiner();
    window.scrollTo(0, 0);
    return;
  }
  // Une entrée que rien n'a quittée par un renvoi n'a rien à rendre.
  if (!etat?.vue) return;
  const { volet, quoi, combat, mot, quand } = etat.vue;
  const garde = choixRevient(quoi, partie, departs, quand); // Lot v0.11
  Object.assign(vueAide, { volet, quoi: garde ? quoi : null, combat, mot });
  $('mot').value = mot;
  dessiner();
  const rendre = () => window.scrollTo(0, etat.y);
  rendre();
  // Après un rechargement, une police que « Une manche » n'avait pas demandée arrive ensuite et déplace la page.
  const ici = rang;
  document.fonts.ready.then(() => {
    if (rang === ici && ecranMontre === 'aide' && vueAide.volet === volet) rendre();
  });
  const renvoi = [...$('fiches').querySelectorAll('.renvoi')].find((bouton) => cleRenvoi(bouton) === etat.renvoi);
  (renvoi ?? $('aide').querySelector('h1')).focus({ preventScroll: true });
}

// ---- Lot v0.2 — les mises à jour -------------------------------------------------------------------

let neuve = false; // une nouvelle version a pris la main : elle attend un rechargement
let issue = null; // ce que montrent les réglages sous « Vérifier les mises à jour » ; null : rien
let verificationEnCours = false;

// Le bandeau ne prend jamais le focus ; #annonce le dit aux lecteurs d'écran.
function montrerNeuve() {
  racine.dataset.neuve = '1';
  $('annonce').textContent = t('maj.prete');
  $('neuve').hidden = false;
}

// Une version prête se dit par le bandeau, et sous « Vérifier » quand les réglages sont affichés.
function annoncerNeuve() {
  montrerNeuve();
  if (ecranMontre === 'reglages') {
    issue = 'prete';
    dessinerIssue(issue);
  }
}

// Appelé quand un nouveau service worker prend la main. Une fois suffit : écarté par « Plus tard », le bandeau ne
// revient pas de lui-même avant le prochain chargement. Avant le premier écran, c'est demarrer() qui l'annonce.
function versionPrete() {
  if (neuve) return;
  neuve = true;
  if (ecranMontre !== null) annoncerNeuve();
}

// Le téléchargement annoncé a échoué : « se télécharge » ne reste pas à l'écran.
function installationEchouee() {
  if (issue !== 'telechargement') return;
  issue = 'impossible';
  dessinerIssue(issue);
}

// « Vérifier les mises à jour ». Une version déjà prête se redit sans rien demander au réseau. Une seule vérification
// à la fois ; sa réponse ne s'écrit que si elle est encore attendue (les réglages quittés, ou une version devenue
// prête entre-temps, l'ont rendue sans objet).
async function verifier() {
  if (neuve) {
    annoncerNeuve();
    return;
  }
  issue = 'verification';
  dessinerIssue(issue);
  if (verificationEnCours) return;
  verificationEnCours = true;
  const reponse = await verifierMisesAJour({ surEchec: installationEchouee });
  verificationEnCours = false;
  if (issue !== 'verification') return;
  issue = reponse;
  dessinerIssue(issue);
}

// « Plus tard » : le bandeau se retire, le focus passe au titre de l'écran, sans le faire défiler.
function differer() {
  $('neuve').hidden = true;
  $('annonce').textContent = '';
  delete racine.dataset.neuve;
  $(ecranMontre).querySelector('h1').focus({ preventScroll: true });
}

// ---- Les gestes ------------------------------------------------------------------------------------

function garderPartie(nouvelle) {
  // Lot v0.8 — un choix propre à une extension est oublié quand elle quitte la table. Lot v0.10 — chacune la sienne.
  for (const boite of Object.keys(departs)) {
    if (partie[boite] && !nouvelle[boite]) departs[boite] = Date.now();
  }
  if (!recherches(nouvelle).includes(vueAide.quoi)) vueAide.quoi = null;
  partie = nouvelle;
  ecrirePartie(partie);
}

// Lit un état enregistré (déjà décodé), l'enregistre et redessine ; rejette s'il est illisible.
async function importer(objet) {
  garderPartie(lire(objet).partie);
  dessiner();
}

function ecouter() {
  window.addEventListener('hashchange', afficher);
  window.addEventListener('popstate', reprendre); // Lot v0.8
  sombre.addEventListener('change', appliquerTheme);

  $('joueurs').addEventListener('change', (evenement) => {
    garderPartie(changer(partie, { joueurs: Number(evenement.target.value) }));
    dessiner();
  });
  // Lot v0.7 — la boîte d'Ix ; la Partie Épique est un bouton, pris plus bas avec les autres.
  $('b-ix').addEventListener('change', (evenement) => {
    garderPartie(changer(partie, { ix: evenement.target.checked }));
    dessiner();
  });
  // Lot v0.9 — la boîte d'Immortalité ; sa variante est un bouton, comme la Partie Épique.
  $('b-immortality').addEventListener('change', (evenement) => {
    garderPartie(changer(partie, { immortality: evenement.target.checked }));
    dessiner();
  });
  // Lot v0.11 — la boîte de Lignées ; son Module Technologies est un bouton, pris plus bas avec les autres.
  $('b-bloodlines').addEventListener('change', (evenement) => {
    garderPartie(changer(partie, { bloodlines: evenement.target.checked }));
    dessiner();
  });
  $('langues').addEventListener('change', (evenement) => {
    langueForcee = null;
    reglages.langue = evenement.target.value;
    ecrireReglages(reglages);
    appliquerLangue();
    dessiner();
  });
  $('ambiances').addEventListener('change', (evenement) => {
    themeForce = null;
    reglages.ambiance = evenement.target.value;
    ecrireReglages(reglages);
    appliquerTheme();
  });
  $('liste').addEventListener('change', ({ target }) => {
    garderPartie(cocher(partie, target.id, target.checked));
    target.closest('.etape').classList.toggle('faite', target.checked);
    dessinerProgres(partie);
  });
  // Lot v0.3 — les volets et la recherche de l'aide de jeu.
  $('volets').addEventListener('change', (evenement) => {
    vueAide.volet = evenement.target.value;
    dessiner();
    montrerResultat(false);
  });
  $('mot').addEventListener('input', (evenement) => {
    vueAide.mot = evenement.target.value;
    dessiner();
    montrerResultat(false);
  });
  // Entrée ferme le clavier du téléphone.
  $('mot').addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Enter') evenement.target.blur();
  });

  document.addEventListener('click', (evenement) => {
    const bouton = evenement.target.closest('button');
    if (bouton === null) return;
    // Lot v0.6 — un bouton qui mène à un volet précis de l'aide le choisit avant de l'ouvrir.
    if (bouton.dataset.volet !== undefined) vueAide.volet = bouton.dataset.volet;
    if (bouton.dataset.va !== undefined) ouvrir(bouton.dataset.va);
    else if (bouton.dataset.retour !== undefined) revenir();
    else if (bouton.dataset.phase !== undefined) allerPhase(bouton.dataset.phase); // Lot v0.6
    else if (bouton.dataset.encadre !== undefined) allerEncadre(bouton); // Lot v0.8
    // Lot v0.3 — le filtre des cases : toucher le choix actif le retire, en toucher un autre le remplace.
    else if (bouton.dataset.quoi !== undefined) {
      vueAide.quoi = vueAide.quoi === bouton.dataset.quoi ? null : bouton.dataset.quoi;
      dessiner();
      montrerResultat(vueAide.quoi !== null);
    } else if (bouton.dataset.combat !== undefined) {
      vueAide.combat = !vueAide.combat;
      dessiner();
      montrerResultat(vueAide.combat);
    }
    // Lot v0.7 — la Partie Épique se prend et se laisse.
    else if (bouton.id === 'epique') {
      garderPartie(changer(partie, { epique: !partie.epique }));
      dessiner();
    }
    // Lot v0.9 — la variante à 11 points de même.
    else if (bouton.id === 'onze') {
      garderPartie(changer(partie, { onze: !partie.onze }));
      dessiner();
    }
    // Lot v0.11 — le Module Technologies de même.
    else if (bouton.id === 'tech') {
      garderPartie(changer(partie, { tech: !partie.tech }));
      dessiner();
    }
    // Lot v0.2 — l'installation et les mises à jour.
    else if (bouton.id === 'installer') installer();
    else if (bouton.id === 'verifier') verifier();
    else if (bouton.id === 'recharger') location.reload();
    else if (bouton.id === 'plustard') differer();
    else if (bouton.id === 'remise') {
      $('confirme').hidden = false;
      $('oui').focus();
      bouton.hidden = true;
    } else if (bouton.id === 'non') {
      $('remise').hidden = false;
      $('remise').focus();
      $('confirme').hidden = true;
    } else if (bouton.id === 'oui') {
      garderPartie(toutDecocher(partie));
      history.replaceState({ ...history.state, y: 0 }, ''); // Lot v0.3 — tout décocher repart du haut
      afficher();
    }
  });
}

// ---- Le démarrage ----------------------------------------------------------------------------------

async function demarrer() {
  // Le navigateur ne rétablit pas l'ancien défilement : chaque écran s'ouvre en haut.
  history.scrollRestoration = 'manual';
  appliquerTheme();
  // Lot v0.2 — ces deux écoutes se posent avant toute attente : le navigateur peut parler tôt.
  ecouterInstallation(() => {
    if (ecranMontre === 'reglages') dessinerInstallation(etatCourant());
  });
  surveillerControleur(versionPrete);
  await chargerDictionnaires();
  appliquerLangue();
  ecouter();
  afficher();
  if (neuve) annoncerNeuve(); // Lot v0.2
  window.__DIH__ = { importer };
}
// Un échec n'est pas rattrapé ici : index.html l'entend et montre l'écran de repli.
demarrer();

if ('serviceWorker' in navigator) {
  // updateViaCache « none » : les modules que sw.js importe ne passent pas par le cache HTTP.
  navigator.serviceWorker.register('sw.js', { type: 'module', updateViaCache: 'none' })
    .catch((erreur) => console.warn('hors ligne indisponible', erreur));
}
