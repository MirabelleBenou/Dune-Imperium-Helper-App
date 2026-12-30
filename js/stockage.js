// Lot v0.1 — ce que l'appareil garde, dans localStorage : la partie et les réglages. Seul ce module y touche, avec le
// court script de index.html qui pose le thème avant le premier affichage.
// Un stockage absent, plein ou qui lève ne gêne rien : l'application marche alors sans garder.
import { emballer, lire } from './sauvegarde.js';

const CLE_PARTIE = 'dih-partie';
const CLE_REGLAGES = 'dih-reglages';

function lireCle(cle) {
  try {
    return JSON.parse(localStorage.getItem(cle));
  } catch {
    return null;
  }
}

function ecrireCle(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // rien n'est gardé, l'application continue
  }
}

// La partie gardée, ou null si rien n'est lisible. Une valeur illisible reste en place : seule une écriture la remplace.
export function lirePartie() {
  try {
    return lire(lireCle(CLE_PARTIE)).partie;
  } catch {
    return null;
  }
}

export function ecrirePartie(partie) {
  ecrireCle(CLE_PARTIE, emballer(partie));
}

// Les réglages choisis : `langue` et `ambiance`, absents tant que l'utilisateur ne les a pas choisis.
export function lireReglages() {
  const reglages = lireCle(CLE_REGLAGES);
  return { langue: reglages?.langue, ambiance: reglages?.ambiance };
}

export function ecrireReglages({ langue, ambiance }) {
  ecrireCle(CLE_REGLAGES, { langue, ambiance });
}
