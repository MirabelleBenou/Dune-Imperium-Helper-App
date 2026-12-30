// Lot v0.1 — l'état d'une partie : sa forme enregistrée, sa lecture, et ce qui la change.
// Ce module s'importe dans Node : ni DOM, ni stockage. Aucune fonction ne modifie ce qu'elle reçoit.
import { miseEnPlace, permise } from './regles.js';

export const SCHEMA = 1;
const FORMAT = 'dune-imperium-helper';

const estObjet = (valeur) => valeur !== null && typeof valeur === 'object' && !Array.isArray(valeur);

// Les id de `faites` que porte la mise en place de cette combinaison, sans doublon, dans son ordre.
function garderConnues({ boite, joueurs }, faites) {
  return miseEnPlace({ boite, joueurs }).map((etape) => etape.id).filter((id) => faites.includes(id));
}

// Un état enregistré → le même au schéma courant, neuf et nettoyé ; lève une exception s'il est illisible.
export function lire(objet) {
  if (!estObjet(objet)) throw new Error('état illisible : pas un objet');
  if (objet.format !== FORMAT) throw new Error('état illisible : format inconnu');
  if (objet.schema !== SCHEMA) throw new Error('état illisible : schéma inconnu');
  if (!estObjet(objet.partie)) throw new Error('état illisible : partie absente');
  const { boite, joueurs, faites } = objet.partie;
  if (!permise({ boite, joueurs })) throw new Error('état illisible : combinaison non permise');
  if (!Array.isArray(faites)) throw new Error('état illisible : étapes absentes');
  return emballer({ boite, joueurs, faites: garderConnues({ boite, joueurs }, faites) });
}

// Une partie → la forme enregistrée.
export function emballer(partie) {
  return { format: FORMAT, schema: SCHEMA, partie };
}

export function partieNeuve() {
  return { boite: 'base', joueurs: 3, faites: [] };
}

// Changer le nombre de joueurs garde les étapes cochées qui existent encore, et oublie les autres.
export function changerJoueurs(partie, joueurs) {
  return { ...partie, joueurs, faites: garderConnues({ boite: partie.boite, joueurs }, partie.faites) };
}

// Coche (`faite` vrai) ou décoche une étape.
export function cocher(partie, id, faite) {
  const autres = partie.faites.filter((autre) => autre !== id);
  return { ...partie, faites: garderConnues(partie, faite ? [...autres, id] : autres) };
}

export function toutDecocher(partie) {
  return { ...partie, faites: [] };
}
