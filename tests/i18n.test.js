// Lot v0.1 — tests des dictionnaires : t(), le choix de la langue, FR et EN aux mêmes clés.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { choisirLangue, installerDictionnaires, poserLangue, t } from '../js/i18n.js';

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
