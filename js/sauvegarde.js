// Lot v0.1 — l'état d'une partie : sa forme enregistrée, sa lecture, et ce qui la change.
// Ce module s'importe dans Node : ni DOM, ni stockage. Aucune fonction ne modifie ce qu'elle reçoit.
import { miseEnPlace, permise } from './regles.js';

// Lot v0.7 — le schéma 2 ajoute `ix` et `epique` ; le schéma 1 se lit encore, comme une partie sans extension.
export const SCHEMA = 2;
const FORMAT = 'dune-imperium-helper';

const estObjet = (valeur) => valeur !== null && typeof valeur === 'object' && !Array.isArray(valeur);

// Lot v0.7 — ce qu'une partie dit de la table : un champ par axe des règles.
const combinaisonDe = ({ boite, ix, epique, joueurs }) => ({ boite, ix, epique, joueurs });

// Les id de `faites` que porte la mise en place de cette combinaison, sans doublon, dans son ordre.
function garderConnues(partie, faites) {
  return miseEnPlace(combinaisonDe(partie)).map((etape) => etape.id).filter((id) => faites.includes(id));
}

// Un état enregistré → le même au schéma courant, neuf et nettoyé ; lève une exception s'il est illisible.
export function lire(objet) {
  if (!estObjet(objet)) throw new Error('état illisible : pas un objet');
  if (objet.format !== FORMAT) throw new Error('état illisible : format inconnu');
  if (objet.schema !== 1 && objet.schema !== SCHEMA) throw new Error('état illisible : schéma inconnu');
  if (!estObjet(objet.partie)) throw new Error('état illisible : partie absente');
  // Lot v0.7 — une partie de schéma 1 n'avait pas d'extension.
  const combinaison = combinaisonDe(objet.schema === 1 ? { ...objet.partie, ix: false, epique: false } : objet.partie);
  const { faites } = objet.partie;
  if (!permise(combinaison)) throw new Error('état illisible : combinaison non permise');
  if (!Array.isArray(faites)) throw new Error('état illisible : étapes absentes');
  return emballer({ ...combinaison, faites: garderConnues(combinaison, faites) });
}

// Une partie → la forme enregistrée.
export function emballer(partie) {
  return { format: FORMAT, schema: SCHEMA, partie };
}

export function partieNeuve() {
  return { boite: 'base', ix: false, epique: false, joueurs: 3, faites: [] };
}

// Lot v0.7 — changer la table : `quoi` porte `joueurs`, `ix` ou `epique`. Les étapes cochées qui existent encore sont
// gardées, les autres oubliées. Retirer Ix éteint la Partie Épique ; la reprendre ne la rallume pas.
export function changer(partie, quoi) {
  const suivante = { ...partie, ...quoi };
  if (!suivante.ix) suivante.epique = false;
  return { ...suivante, faites: garderConnues(suivante, partie.faites) };
}

// Coche (`faite` vrai) ou décoche une étape.
export function cocher(partie, id, faite) {
  const autres = partie.faites.filter((autre) => autre !== id);
  return { ...partie, faites: garderConnues(partie, faite ? [...autres, id] : autres) };
}

export function toutDecocher(partie) {
  return { ...partie, faites: [] };
}
