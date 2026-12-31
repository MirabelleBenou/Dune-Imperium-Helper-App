// Lot v0.1 — tests des dictionnaires : t(), le choix de la langue, FR et EN aux mêmes clés.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { choisirLangue, installerDictionnaires, poserLangue, t } from '../js/i18n.js';
// Lot v0.5
import * as aide from '../js/aide.js';
import * as regles from '../js/regles.js';
// Lot v0.6
import * as manche from '../js/manche.js';

const dictionnaire = (langue) => JSON.parse(readFileSync(new URL(`../i18n/${langue}.json`, import.meta.url), 'utf8'));

test('t rend le texte de la langue courante', () => {
  installerDictionnaires({ fr: { mot: 'bonjour' }, en: { mot: 'hello' } });
  poserLangue('fr');
  assert.equal(t('mot'), 'bonjour');
  poserLangue('en');
  assert.equal(t('mot'), 'hello');
});

test('t remplace chaque marqueur, partout où il apparaît', () => {
  installerDictionnaires({ fr: { compte: '{a} sur {b}, oui {a}' } });
  poserLangue('fr');
  assert.equal(t('compte', { a: 0, b: 20 }), '0 sur 20, oui 0');
});

test('t rend la clé elle-même quand elle est inconnue', () => {
  installerDictionnaires({ fr: {} });
  poserLangue('fr');
  assert.equal(t('absente'), 'absente');
});

test('la langue de l\'appareil si elle est anglaise ou française, le français sinon', () => {
  for (const code of ['en', 'en-US', 'EN-gb']) assert.equal(choisirLangue(code), 'en', code);
  for (const code of ['fr', 'fr-CA', 'de', 'es-ES', '', undefined, null]) assert.equal(choisirLangue(code), 'fr', String(code));
});

test('les dictionnaires FR et EN ont les mêmes clés, les mêmes marqueurs, aucun texte vide', () => {
  const fr = dictionnaire('fr');
  const en = dictionnaire('en');
  assert.deepEqual(Object.keys(fr).sort(), Object.keys(en).sort());
  const marqueurs = (texte) => (texte.match(/\{\w+\}/g) ?? []).sort();
  for (const cle of Object.keys(fr)) {
    assert.ok(fr[cle].trim() !== '' && en[cle].trim() !== '', `${cle} vide`);
    assert.deepEqual(marqueurs(fr[cle]), marqueurs(en[cle]), `${cle} : marqueurs différents`);
  }
});

// Lot v0.5 — en français, l'espace devant « : ; ? ! » et à l'intérieur des guillemets est insécable.
test('aucun texte français n\'a d\'espace ordinaire devant : ; ? ! » ni après «', () => {
  // Les textes des données : toute chaîne rangée sous une clé « fr », à n'importe quelle profondeur.
  const textesFr = (valeur, sousFr = false) => {
    if (typeof valeur === 'string') return sousFr ? [valeur] : [];
    if (valeur === null || typeof valeur !== 'object') return [];
    return Object.entries(valeur).flatMap(([cle, v]) => textesFr(v, sousFr || cle === 'fr'));
  };
  const sources = {
    'i18n/fr.json': Object.values(dictionnaire('fr')),
    'js/regles.js': textesFr({ ...regles }),
    'js/aide.js': textesFr({ ...aide }),
    'js/manche.js': textesFr({ ...manche }), // Lot v0.6
  };
  for (const [fichier, textes] of Object.entries(sources)) {
    assert.ok(textes.length > 0, `aucun texte français lu dans ${fichier}`);
    assert.deepEqual(textes.filter((texte) => / [:;?!»]|« /.test(texte)), [], `espace ordinaire dans ${fichier}`);
  }
});
