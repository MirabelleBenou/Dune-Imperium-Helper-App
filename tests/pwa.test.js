// Lot v0.2 — tests de l'installation et des mises à jour : etatInstallation, issueVerification, et la première prise de
// contrôle, qui n'est pas une nouvelle version.
import test from 'node:test';
import assert from 'node:assert/strict';
import { etatInstallation, issueVerification, surveillerControleur } from '../js/pwa.js';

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

// Un faux service worker, posé sur navigator le temps d'un test : `controleur` est celui de la page au départ.
function compterLesNouvellesVersions(controleur, prisesDeControle) {
  const faux = Object.assign(new EventTarget(), { controller: controleur });
  const avant = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { serviceWorker: faux } });
  try {
    let compte = 0;
    surveillerControleur(() => { compte += 1; });
    for (let i = 0; i < prisesDeControle; i += 1) faux.dispatchEvent(new Event('controllerchange'));
    return compte;
  } finally {
    Object.defineProperty(globalThis, 'navigator', avant);
  }
}

test('surveillerControleur : la toute première prise de contrôle ne compte pas', () => {
  assert.equal(compterLesNouvellesVersions(null, 1), 0);
  assert.equal(compterLesNouvellesVersions(null, 2), 1);
});

test('surveillerControleur : sur une page déjà contrôlée, chaque prise de contrôle compte', () => {
  assert.equal(compterLesNouvellesVersions({}, 1), 1);
});
