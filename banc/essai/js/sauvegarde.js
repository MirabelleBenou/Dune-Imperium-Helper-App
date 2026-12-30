// Lot banc-v1 — lecture de l'état d'une partie gardé sur l'appareil, pour la mini-application d'essai.
import { permise } from './regles.js';

export const SCHEMA = 1;

// Rend les données au schéma courant, ou lève une exception si le fichier est illisible.
export function lire(objet) {
  if (objet === null || typeof objet !== 'object' || Array.isArray(objet)) {
    throw new Error('partie illisible');
  }
  if (objet.schema !== SCHEMA) throw new Error('schéma inconnu');
  const { boite, brumes, joueurs } = objet.combinaison ?? {};
  const combinaison = { boite, brumes, joueurs };
  if (!permise(combinaison)) throw new Error('combinaison illisible');
  return { schema: SCHEMA, combinaison };
}
