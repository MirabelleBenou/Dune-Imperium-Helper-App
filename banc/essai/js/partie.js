// Lot banc-v1 — logique pure de la mini-application d'essai (sans écran, donc testable).
import { miseEnPlace } from './regles.js';

export function nombreDeJoueurs(etat) {
  return etat === null ? 0 : etat.combinaison.joueurs;
}

export function etapesDe(etat) {
  return etat === null ? [] : miseEnPlace(etat.combinaison);
}
