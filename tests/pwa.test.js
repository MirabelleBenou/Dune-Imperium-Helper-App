// Lot v0.2 — tests de l'installation et des mises à jour : etatInstallation, issueVerification, la première prise de
// contrôle qui n'est pas une nouvelle version, « Vérifier » et « Installer » sur un faux navigateur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { etatInstallation, issueVerification, surveillerControleur, verifierMisesAJour } from '../js/pwa.js';

test('etatInstallation : « installee » quand l\'application est autonome', () => {
  assert.equal(etatInstallation({ autonome: true, evenementDisponible: false }), 'installee');
});

test('etatInstallation : autonome l\'emporte sur l\'événement disponible', () => {
  assert.equal(etatInstallation({ autonome: true, evenementDisponible: true }), 'installee');
});

test('etatInstallation : « proposable » quand le navigateur a donné son événement', () => {
  assert.equal(etatInstallation({ autonome: false, evenementDisponible: true }), 'proposable');
});

test('etatInstallation : « manuelle » sans événement et hors installation', () => {
  assert.equal(etatInstallation({ autonome: false, evenementDisponible: false }), 'manuelle');
});

const saine = { priseEnCharge: true, enLigne: true, erreur: false, nouvelle: false };

test('issueVerification : « a_jour » quand rien de neuf n\'arrive', () => {
  assert.equal(issueVerification(saine), 'a_jour');
});

test('issueVerification : « telechargement » quand une version neuve arrive', () => {
  assert.equal(issueVerification({ ...saine, nouvelle: true }), 'telechargement');
});

test('issueVerification : « impossible » sans service worker inscrit', () => {
  assert.equal(issueVerification({ ...saine, priseEnCharge: false }), 'impossible');
});

test('issueVerification : « impossible » hors ligne', () => {
  assert.equal(issueVerification({ ...saine, enLigne: false }), 'impossible');
});

test('issueVerification : « impossible » quand la mise à jour a été rejetée', () => {
  assert.equal(issueVerification({ ...saine, erreur: true }), 'impossible');
});

test('issueVerification : « impossible » l\'emporte sur « nouvelle »', () => {
  assert.equal(issueVerification({ ...saine, enLigne: false, nouvelle: true }), 'impossible');
  assert.equal(issueVerification({ ...saine, erreur: true, nouvelle: true }), 'impossible');
});

// Pose de faux `window` et `navigator` le temps de `essai`, puis les retire.
async function avecFaux({ window: fenetre, navigator: navigateur }, essai) {
  const avant = ['window', 'navigator'].map((nom) => [nom, Object.getOwnPropertyDescriptor(globalThis, nom)]);
  if (fenetre) Object.defineProperty(globalThis, 'window', { configurable: true, value: fenetre });
  if (navigateur) Object.defineProperty(globalThis, 'navigator', { configurable: true, value: navigateur });
  try {
    return await essai();
  } finally {
    for (const [nom, descripteur] of avant) {
      if (descripteur) Object.defineProperty(globalThis, nom, descripteur);
      else delete globalThis[nom];
    }
  }
}

// `controleur` est celui de la page au départ.
function compterLesNouvellesVersions(controleur, prisesDeControle) {
  const faux = Object.assign(new EventTarget(), { controller: controleur });
  return avecFaux({ navigator: { serviceWorker: faux } }, () => {
    let compte = 0;
    surveillerControleur(() => { compte += 1; });
    for (let i = 0; i < prisesDeControle; i += 1) faux.dispatchEvent(new Event('controllerchange'));
    return compte;
  });
}

test('surveillerControleur : la toute première prise de contrôle ne compte pas', async () => {
  assert.equal(await compterLesNouvellesVersions(null, 1), 0);
  assert.equal(await compterLesNouvellesVersions(null, 2), 1);
});

test('surveillerControleur : sur une page déjà contrôlée, chaque prise de contrôle compte', async () => {
  assert.equal(await compterLesNouvellesVersions({}, 1), 1);
});

// Un faux service worker en cours d'installation, et ce qui le fait changer d'état.
const travailleur = () => Object.assign(new EventTarget(), { state: 'installing' });
function passer(cible, etat) {
  cible.state = etat;
  cible.dispatchEvent(new Event('statechange'));
}

// Lance `verifierMisesAJour` sur une inscription dont update() fait `miseAJour`.
function verifier(miseAJour, { enLigne = true, inscrit = true, ...options } = {}) {
  const inscription = { installing: null, waiting: null };
  inscription.update = () => miseAJour(inscription);
  const serviceWorker = { getRegistration: async () => (inscrit ? inscription : undefined) };
  return avecFaux({ navigator: { onLine: enLigne, serviceWorker } }, () => verifierMisesAJour(options));
}

const rienDeNeuf = async () => {};

test('verifierMisesAJour : « a_jour » quand update() ne trouve rien', async () => {
  assert.equal(await verifier(rienDeNeuf), 'a_jour');
});

test('verifierMisesAJour : « telechargement » quand une version s\'installe', async () => {
  const issue = await verifier(async (inscription) => { inscription.installing = travailleur(); });
  assert.equal(issue, 'telechargement');
});

test('verifierMisesAJour : « impossible » sans inscription, hors ligne, ou quand update() est rejetée', async () => {
  assert.equal(await verifier(rienDeNeuf, { inscrit: false }), 'impossible');
  assert.equal(await verifier(rienDeNeuf, { enLigne: false }), 'impossible');
  assert.equal(await verifier(async () => { throw new Error('réseau'); }), 'impossible');
});

test('verifierMisesAJour : « impossible » au terme du délai, et la réponse tardive ne suit rien', async () => {
  const neuf = travailleur();
  let repondre;
  let echecs = 0;
  const issue = await verifier((inscription) => new Promise((fini) => {
    repondre = () => {
      inscription.installing = neuf;
      fini();
    };
  }), { delai: 5, surEchec: () => { echecs += 1; } });
  assert.equal(issue, 'impossible');
  repondre();
  await new Promise((fini) => setImmediate(fini));
  passer(neuf, 'redundant');
  assert.equal(echecs, 0);
});

test('verifierMisesAJour : une installation abandonnée appelle surEchec', async () => {
  const neuf = travailleur();
  let echecs = 0;
  await verifier(async (inscription) => { inscription.installing = neuf; }, { surEchec: () => { echecs += 1; } });
  assert.equal(echecs, 0);
  passer(neuf, 'redundant');
  assert.equal(echecs, 1);
});

test('verifierMisesAJour : une version qui a été prête puis remplacée n\'est pas un échec', async () => {
  const neuf = travailleur();
  let echecs = 0;
  await verifier(async (inscription) => { inscription.installing = neuf; }, { surEchec: () => { echecs += 1; } });
  for (const etat of ['installed', 'activating', 'activated', 'redundant']) passer(neuf, etat);
  assert.equal(echecs, 0);
});

// Propose l'installation puis touche « Installer » ; rend l'état qui suit. Chaque appel prend son propre exemplaire du
// module (`cas`) : ce qu'il a retenu d'un essai ne passe pas au suivant.
async function installerAvec(cas, proprietes) {
  const pwa = await import(`../js/pwa.js?cas=${cas}`);
  const fenetre = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: false }) });
  return avecFaux({ window: fenetre, navigator: {} }, async () => {
    pwa.ecouterInstallation(() => {});
    const evenement = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), proprietes);
    fenetre.dispatchEvent(evenement);
    assert.equal(pwa.etatCourant(), 'proposable');
    await pwa.installer();
    return pwa.etatCourant();
  });
}

test('installer : acceptée, l\'application est tenue pour installée', async () => {
  assert.equal(await installerAvec('acceptee', { prompt: async () => ({ outcome: 'accepted' }) }), 'installee');
  const ancien = { prompt: async () => {}, userChoice: Promise.resolve({ outcome: 'accepted' }) };
  assert.equal(await installerAvec('acceptee-userchoice', ancien), 'installee');
});

test('installer : refusée, l\'état repasse à « manuelle »', async () => {
  assert.equal(await installerAvec('refusee', { prompt: async () => ({ outcome: 'dismissed' }) }), 'manuelle');
});

test('installer : prompt() qui lève laisse « manuelle »', async () => {
  assert.equal(await installerAvec('levee', { prompt: async () => { throw new Error('refus'); } }), 'manuelle');
});
