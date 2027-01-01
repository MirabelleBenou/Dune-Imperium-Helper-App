// Lot v0.1 — l'état d'une partie : sa forme enregistrée, sa lecture, et ce qui la change.
// Ce module s'importe dans Node : ni DOM, ni stockage. Aucune fonction ne modifie ce qu'elle reçoit.
import { miseEnPlace, permise } from './regles.js';

// Lot v0.7 — le schéma 2 ajoute `ix` et `epique` ; le schéma 1 se lit encore, comme une partie sans extension.
// Lot v0.9 — le schéma 3 ajoute `immortality` et `onze` ; les schémas 1 et 2 se lisent encore, sans ce qu'ils ne
// connaissaient pas.
// Lot v0.11 — le schéma 4 ajoute `bloodlines` et `tech` ; les schémas 1 à 3 se lisent encore, de même.
export const SCHEMA = 4;
const FORMAT = 'dune-imperium-helper';

const estObjet = (valeur) => valeur !== null && typeof valeur === 'object' && !Array.isArray(valeur);

// Lot v0.7 — ce qu'une partie dit de la table : un champ par axe des règles.
const combinaisonDe = ({ boite, ix, epique, immortality, onze, bloodlines, tech, joueurs }) => (
  { boite, ix, epique, immortality, onze, bloodlines, tech, joueurs });

// Lot v0.9 — les schémas lus et, pour chacun, la valeur des champs qu'il ne connaissait pas : elle l'emporte sur ce que
// l'état en dirait.
const INCONNUS = {
  1: { ix: false, epique: false, immortality: false, onze: false, bloodlines: false, tech: false },
  2: { immortality: false, onze: false, bloodlines: false, tech: false },
  3: { bloodlines: false, tech: false }, // Lot v0.11
  [SCHEMA]: {},
};

// Les id de `faites` que porte la mise en place de cette combinaison, sans doublon, dans son ordre.
function garderConnues(partie, faites) {
  return miseEnPlace(combinaisonDe(partie)).map((etape) => etape.id).filter((id) => faites.includes(id));
}

// Un état enregistré → le même au schéma courant, neuf et nettoyé ; lève une exception s'il est illisible.
export function lire(objet) {
  if (!estObjet(objet)) throw new Error('état illisible : pas un objet');
  if (objet.format !== FORMAT) throw new Error('état illisible : format inconnu');
  if (![1, 2, 3, SCHEMA].includes(objet.schema)) throw new Error('état illisible : schéma inconnu'); // Lot v0.9, v0.11
  if (!estObjet(objet.partie)) throw new Error('état illisible : partie absente');
  // Lot v0.7 — une partie d'un schéma ancien se lit sans les extensions que ce schéma ne connaissait pas.
  const combinaison = combinaisonDe({ ...objet.partie, ...INCONNUS[objet.schema] }); // Lot v0.9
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
  return {
    boite: 'base', ix: false, epique: false, immortality: false, onze: false, bloodlines: false, tech: false, joueurs: 3,
    faites: [],
  };
}

// Lot v0.7 — changer la table : `quoi` porte `joueurs`, `ix`, `epique`, `immortality`, `onze`, `bloodlines` ou `tech`.
// Les étapes cochées qui existent encore sont gardées, les autres oubliées. Retirer Ix éteint la Partie Épique ; la
// reprendre ne la rallume pas.
// Lot v0.9 — de même, retirer Immortalité éteint la variante à 11 points. La variante et la Partie Épique s'excluent :
// prendre l'une éteint l'autre.
// Lot v0.11 — retirer Lignées éteint le Module Technologies ; la reprendre ne le rallume pas.
export function changer(partie, quoi) {
  const suivante = { ...partie, ...quoi };
  if (!suivante.ix) suivante.epique = false;
  // Lot v0.9
  if (!suivante.immortality) suivante.onze = false;
  if (!suivante.bloodlines) suivante.tech = false; // Lot v0.11
  if (quoi.onze && suivante.onze) suivante.epique = false;
  if (quoi.epique && suivante.epique) suivante.onze = false;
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
