// Lot v0.2 — l'installation et les mises à jour : l'état d'installation, l'événement gardé, le bouton « Installer »,
// la surveillance du contrôleur du service worker, la vérification des mises à jour.
// Ce module s'importe dans Node : rien n'y touche window, document ou navigator au chargement.

// L'état d'installation : « installee » l'emporte, puis « proposable » (le navigateur sait installer d'un geste),
// sinon « manuelle » (les réglages disent le geste à faire dans le menu).
export function etatInstallation({ autonome, evenementDisponible }) {
  if (autonome) return 'installee';
  if (evenementDisponible) return 'proposable';
  return 'manuelle';
}

// L'issue d'une vérification : « impossible » (pas de service worker inscrit, hors ligne, ou mise à jour rejetée),
// sinon « telechargement » si une version neuve arrive, sinon « a_jour ».
export function issueVerification({ priseEnCharge, enLigne, erreur, nouvelle }) {
  if (!priseEnCharge || !enLigne || erreur) return 'impossible';
  return nouvelle ? 'telechargement' : 'a_jour';
}

const MODES_AUTONOMES = ['standalone', 'fullscreen', 'minimal-ui'];

// Au-delà, une vérification restée sans réponse vaut « impossible ».
const DELAI_VERIFICATION = 15000;

let evenementGarde = null;
let installeeSignalee = false;
let surChangementEtat = () => {};

// L'application tourne-t-elle installée (hors de l'onglet du navigateur) ?
function estAutonome() {
  try {
    return MODES_AUTONOMES.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches)
      || navigator.standalone === true;
  } catch {
    return false;
  }
}

// L'état d'installation d'ici et maintenant.
export function etatCourant() {
  return etatInstallation({
    autonome: installeeSignalee || estAutonome(),
    evenementDisponible: evenementGarde !== null,
  });
}

// L'écoute, posée au démarrage : `rappel` est appelé à chaque changement d'état.
export function ecouterInstallation(rappel) {
  surChangementEtat = rappel;
  window.addEventListener('beforeinstallprompt', (evenement) => {
    evenement.preventDefault();
    evenementGarde = evenement;
    surChangementEtat();
  });
  window.addEventListener('appinstalled', () => {
    evenementGarde = null;
    installeeSignalee = true;
    surChangementEtat();
  });
}

// Le bouton « Installer » : propose l'installation, puis oublie l'événement (il ne sert qu'une fois). Acceptée,
// l'application est tenue pour installée sans attendre « appinstalled ».
export async function installer() {
  const evenement = evenementGarde;
  if (evenement === null) return;
  evenementGarde = null;
  try {
    // Selon le navigateur, la réponse vient de prompt() ou de userChoice.
    const choix = (await evenement.prompt()) ?? (await evenement.userChoice);
    if (choix?.outcome === 'accepted') installeeSignalee = true;
  } catch {
    // la proposition a échoué : l'état repasse à « manuelle »
  }
  surChangementEtat();
}

// Appelle `surNouvelleVersion` quand une version neuve prend la main sur une page déjà contrôlée :
// la prise de contrôle du tout premier service worker ne compte pas.
export function surveillerControleur(surNouvelleVersion) {
  if (!navigator.serviceWorker) return;
  let avaitControleur = navigator.serviceWorker.controller !== null;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (avaitControleur) surNouvelleVersion();
    avaitControleur = true;
  });
}

// Suit l'installation de la version trouvée : `surEchec` si elle est abandonnée sans avoir jamais été prête.
function suivreInstallation(travailleur, surEchec) {
  let prete = false;
  travailleur.addEventListener('statechange', () => {
    if (travailleur.state === 'activating' || travailleur.state === 'activated') prete = true;
    else if (travailleur.state === 'redundant' && !prete) surEchec();
  });
}

// « Vérifier les mises à jour » : rend l'issue (« impossible », « telechargement » ou « a_jour »), « impossible »
// aussi quand rien ne répond dans le délai. `surEchec` est appelé si le téléchargement annoncé échoue ensuite.
// On n'appelle update() ni sans service worker inscrit, ni hors ligne.
export async function verifierMisesAJour({ delai = DELAI_VERIFICATION, surEchec = () => {} } = {}) {
  let depassee = false;
  let minuterie;
  const terme = new Promise((fini) => {
    minuterie = setTimeout(() => {
      depassee = true;
      fini('impossible');
    }, delai);
  });
  const chercher = async () => {
    let inscription = null;
    try {
      if (navigator.serviceWorker) inscription = (await navigator.serviceWorker.getRegistration()) ?? null;
    } catch {
      inscription = null;
    }
    const priseEnCharge = inscription !== null;
    const enLigne = navigator.onLine;
    let erreur = false;
    let nouvelle = false;
    if (priseEnCharge && enLigne) {
      try {
        await inscription.update();
        const trouvee = inscription.installing || inscription.waiting;
        nouvelle = Boolean(trouvee);
        // Une réponse arrivée après le terme ne s'affiche plus : rien n'est à suivre.
        if (trouvee && !depassee) suivreInstallation(trouvee, surEchec);
      } catch {
        erreur = true;
      }
    }
    return issueVerification({ priseEnCharge, enLigne, erreur, nouvelle });
  };
  try {
    return await Promise.race([chercher(), terme]);
  } finally {
    clearTimeout(minuterie);
  }
}
