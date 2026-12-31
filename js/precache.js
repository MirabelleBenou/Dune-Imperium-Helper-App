// Lot v0.1 — le cache hors ligne : son nom suit la version, sa liste couvre les fichiers servis
// (tous sauf tests/, les .md et les LICENSE*). Chemins relatifs à la racine du site.
import { VERSION } from './version.js';

export const CACHE_NAME = 'dih-' + VERSION;

export const PRECACHE = [
  'css/app.css',
  'fonts/alegreya-sans-latin-400-normal.woff2',
  'fonts/alegreya-sans-latin-500-normal.woff2',
  'fonts/alegreya-sans-latin-700-normal.woff2',
  'fonts/federo-latin-400-normal.woff2',
  'i18n/en.json',
  'i18n/fr.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/icon.svg',
  'img/tableau-jour.webp', // Lot v0.4
  'img/tableau-nuit.webp', // Lot v0.4
  'index.html',
  'js/aide.js', // Lot v0.3
  'js/app.js',
  'js/i18n.js',
  'js/liens.js',
  'js/manche.js', // Lot v0.6
  'js/precache.js',
  'js/pwa.js',
  'js/regles.js',
  'js/sauvegarde.js',
  'js/stockage.js',
  'js/version.js',
  'js/vues-aide.js', // Lot v0.3
  'js/vues-manche.js', // Lot v0.6
  'js/vues.js',
  'manifest.webmanifest',
  'sw.js',
];
