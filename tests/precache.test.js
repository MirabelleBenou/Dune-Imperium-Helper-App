// Lot v0.1 — tests du cache hors ligne : son nom suit la version, sa liste est exactement celle des fichiers servis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { CACHE_NAME, PRECACHE } from '../js/precache.js';
import { VERSION } from '../js/version.js';

const RACINE = new URL('../', import.meta.url);
// Ce que le site ne sert pas hors ligne : les tests, et l'outillage quand on est dans le dépôt.
const DOSSIERS_IGNORES = ['tests', 'banc', 'node_modules'];

function fichiers(dossier = '') {
  return readdirSync(new URL(dossier, RACINE), { withFileTypes: true }).flatMap((entree) => {
    if (entree.name.startsWith('.')) return [];
    if (entree.isDirectory()) {
      return dossier === '' && DOSSIERS_IGNORES.includes(entree.name) ? [] : fichiers(`${dossier}${entree.name}/`);
    }
    return entree.name.endsWith('.md') || entree.name.startsWith('LICENSE') ? [] : [`${dossier}${entree.name}`];
  });
}

test('PRECACHE est exactement la liste des fichiers à couvrir', () => {
  assert.deepEqual([...PRECACHE].sort(), fichiers().sort());
});

test('le nom du cache suit la version', () => {
  assert.equal(CACHE_NAME, `dih-${VERSION}`);
});
