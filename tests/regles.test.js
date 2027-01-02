// Lot v0.1 — tests des règles : les combinaisons permises, le refus des autres, ce que chaque mise en place contient.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AXES, DONNEES, LIVRETS, miseEnPlace, permise, vaut } from '../js/regles.js';

// Lot v0.7 — une combinaison : sans extension, sauf ce que l'on dit. Lot v0.11 — sans Lignées ni son module non plus.
const base = (joueurs, reste = {}) => ({
  boite: 'base', ix: false, epique: false, immortality: false, onze: false, bloodlines: false, tech: false, joueurs, ...reste,
});
// Lot v0.9 — la même, sans l'un de ses axes.
const sans = (axe) => Object.fromEntries(Object.entries(base(3)).filter(([nom]) => nom !== axe));
const ids = (joueurs) => miseEnPlace(base(joueurs)).map((etape) => etape.id);

const REFUSEES = [
  ['un joueur', base(1)],
  ['cinq joueurs', base(5)],
  ['un nombre en texte', base('3')],
  ['une boîte inconnue', base(3, { boite: 'autre' })],
  ['sans boîte', sans('boite')],
  ['sans joueurs', sans('joueurs')],
  // Lot v0.7
  ['sans Ix dit', sans('ix')],
  ['sans Partie Épique dite', sans('epique')],
  // Lot v0.9
  ['sans Immortalité dite', sans('immortality')],
  ['sans variante dite', sans('onze')],
  ['Immortalité en texte', base(3, { immortality: 'oui' })],
  ['la variante en nombre', base(3, { immortality: true, onze: 1 })],
  ['la variante sans Immortalité, à deux', base(2, { onze: true })],
  ['la variante sans Immortalité, à trois', base(3, { onze: true })],
  ['la variante sans Immortalité, à quatre', base(4, { ix: true, onze: true })],
  ['la variante en Partie Épique, à deux', base(2, { ix: true, epique: true, immortality: true, onze: true })],
  ['la variante en Partie Épique, à trois', base(3, { ix: true, epique: true, immortality: true, onze: true })],
  ['la variante en Partie Épique, à quatre', base(4, { ix: true, epique: true, immortality: true, onze: true })],
  ['la Partie Épique avec Immortalité mais sans Ix', base(3, { epique: true, immortality: true })],
  ['Ix en texte', base(3, { ix: 'oui' })],
  ['la Partie Épique en nombre', base(3, { ix: true, epique: 1 })],
  ['la Partie Épique sans Ix, à deux', base(2, { epique: true })],
  ['la Partie Épique sans Ix, à trois', base(3, { epique: true })],
  ['la Partie Épique sans Ix, à quatre', base(4, { epique: true })],
  // Lot v0.11
  ['sans Lignées dite', sans('bloodlines')],
  ['sans module dit', sans('tech')],
  ['Lignées en texte', base(3, { bloodlines: 'oui' })],
  ['le module en nombre', base(3, { bloodlines: true, tech: 1 })],
  ['le module sans Lignées, à deux', base(2, { tech: true })],
  ['le module sans Lignées, à trois', base(3, { tech: true })],
  ['le module sans Lignées, à quatre', base(4, { tech: true })],
  ['le module sans Lignées, avec Ix et Immortalité', base(3, { ix: true, immortality: true, tech: true })],
  ['un axe de trop', { ...base(3), extension: 'autre' }],
  ['vide', {}],
  ['null', null],
  ['rien', undefined],
];

// Lot v0.7 — les combinaisons permises et, pour chacune, ses étapes : [nom, boîtes et variante, joueurs, les id].
// Lot v0.9 — vingt-quatre, avec Immortalité et sa variante à 11 points.
// Lot v0.11 — soixante-douze : les vingt-quatre d'avant, puis les mêmes avec Lignées, et avec son module.
const COMBINAISONS = [
  ['jeu de base à 2', {}, 2, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    hagal-couleur hagal-deck base-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat
    base-influence base-garnison base-reserve-perso base-premier base-baron`],
  ['jeu de base à 3', {}, 3, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    base-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison base-reserve-perso base-premier base-baron`],
  ['jeu de base à 4', {}, 4, `
    base-plateau base-mentat base-alliances base-conflits base-intrigues base-imperium base-reserve base-banque
    base-chefs base-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence
    base-garnison base-reserve-perso base-premier base-baron`],
  ['avec Ix à 2', { ix: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-hagal-couleur ix-hagal-deck ix-chefs base-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['avec Ix à 3', { ix: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs base-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia
    ix-hundro base-baron`],
  ['avec Ix à 4', { ix: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs base-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia
    ix-hundro base-baron`],
  ['Partie Épique à 2', { ix: true, epique: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-hagal-couleur ix-hagal-deck ix-chefs epique-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo ix-cuirasses
    base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique à 3', { ix: true, epique: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs epique-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue
    base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique à 4', { ix: true, epique: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits ix-plateau ix-technologies ix-intrigues
    ix-imperium base-reserve base-banque ix-chefs epique-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue
    base-premier ix-tessia ix-hundro base-baron`],
  ['avec Immortalité à 2', { immortality: true }, 2, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee hagal-couleur hagal-deck base-chefs im-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso
    base-premier base-baron`],
  ['avec Immortalité à 3', { immortality: true }, 3, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['avec Immortalité à 4', { immortality: true }, 4, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['Immortalité, 11 points à 2', { immortality: true, onze: true }, 2, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee hagal-couleur hagal-deck base-chefs im-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso
    base-premier base-baron`],
  ['Immortalité, 11 points à 3', { immortality: true, onze: true }, 3, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['Immortalité, 11 points à 4', { immortality: true, onze: true }, 4, `
    base-plateau im-station base-mentat base-alliances base-conflits im-intrigues im-imperium base-reserve
    base-banque im-plateau im-rangee base-chefs im-paquets base-eau base-couleurs base-agents onze-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier base-baron`],
  ['Ix et Immortalité à 2', { ix: true, immortality: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck
    ix-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité à 3', { ix: true, immortality: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité à 4', { ix: true, immortality: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents base-score-1 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité, 11 points à 2', { ix: true, immortality: true, onze: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck
    ix-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité, 11 points à 3', { ix: true, immortality: true, onze: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Ix et Immortalité, 11 points à 4', { ix: true, immortality: true, onze: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-paquets base-eau
    base-couleurs base-agents onze-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro base-baron`],
  ['Partie Épique et Immortalité à 2', { ix: true, epique: true, immortality: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck
    ix-chefs im-epique-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    epique-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier
    ix-tessia ix-hundro base-baron`],
  ['Partie Épique et Immortalité à 3', { ix: true, epique: true, immortality: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-epique-paquets
    base-eau base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo
    ix-cuirasses im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro
    base-baron`],
  ['Partie Épique et Immortalité à 4', { ix: true, epique: true, immortality: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits ix-plateau ix-technologies
    ix-im-intrigues ix-im-imperium base-reserve base-banque im-plateau im-rangee ix-chefs im-epique-paquets
    base-eau base-couleurs base-agents base-score-1 base-combat base-influence epique-garnison ix-cargo
    ix-cuirasses im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro
    base-baron`],
  // Lot v0.11
  ['Lignées : jeu de base à 2', { bloodlines: true }, 2, `
    base-plateau base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-competences bl-intrigues
    bl-imperium base-reserve base-banque hagal-couleur hagal-deck bl-chefs base-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence base-garnison base-reserve-perso base-premier
    bl-dirigeants base-baron`],
  ['Lignées : jeu de base à 3', { bloodlines: true }, 3, `
    base-plateau base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-competences bl-intrigues
    bl-imperium base-reserve base-banque bl-chefs base-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison base-reserve-perso base-premier bl-dirigeants base-baron`],
  ['Lignées : jeu de base à 4', { bloodlines: true }, 4, `
    base-plateau base-mentat base-alliances bl-commandeurs-quatre base-conflits bl-tri bl-competences
    bl-intrigues bl-imperium base-reserve base-banque bl-chefs base-paquets base-eau base-couleurs base-agents
    base-score-1 base-combat base-influence base-garnison base-reserve-perso base-premier bl-dirigeants
    base-baron`],
  ['Lignées : Ix à 2', { ix: true, bloodlines: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-bl-intrigues ix-bl-imperium base-reserve base-banque ix-hagal-couleur
    ix-hagal-deck ix-bl-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat
    base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia ix-hundro
    bl-dirigeants base-baron`],
  ['Lignées : Ix à 3', { ix: true, bloodlines: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-bl-intrigues ix-bl-imperium base-reserve base-banque ix-bl-chefs
    base-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Ix à 4', { ix: true, bloodlines: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs-quatre
    ix-technologies bl-competences ix-bl-intrigues ix-bl-imperium base-reserve base-banque ix-bl-chefs
    base-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence base-garnison
    ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Partie Épique à 2', { ix: true, epique: true, bloodlines: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-bl-intrigues ix-bl-imperium base-reserve base-banque ix-hagal-couleur
    ix-hagal-deck ix-bl-chefs epique-paquets base-eau base-couleurs base-agents base-score-0 base-combat
    base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue base-premier
    ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Partie Épique à 3', { ix: true, epique: true, bloodlines: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-bl-intrigues ix-bl-imperium base-reserve base-banque ix-bl-chefs
    epique-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison
    ix-cargo ix-cuirasses base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro bl-dirigeants
    base-baron`],
  ['Lignées : Partie Épique à 4', { ix: true, epique: true, bloodlines: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits bl-tri ix-plateau ix-bl-commandeurs-quatre
    ix-technologies bl-competences ix-bl-intrigues ix-bl-imperium base-reserve base-banque ix-bl-chefs
    epique-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence epique-garnison
    ix-cargo ix-cuirasses base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro bl-dirigeants
    base-baron`],
  ['Lignées : Immortalité à 2', { immortality: true, bloodlines: true }, 2, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-competences
    im-bl-intrigues im-bl-imperium base-reserve base-banque im-plateau im-rangee hagal-couleur hagal-deck
    bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    im-jetons im-atomiques base-reserve-perso base-premier bl-dirigeants base-baron`],
  ['Lignées : Immortalité à 3', { immortality: true, bloodlines: true }, 3, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-competences
    im-bl-intrigues im-bl-imperium base-reserve base-banque im-plateau im-rangee bl-chefs im-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison im-jetons im-atomiques
    base-reserve-perso base-premier bl-dirigeants base-baron`],
  ['Lignées : Immortalité à 4', { immortality: true, bloodlines: true }, 4, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs-quatre base-conflits bl-tri bl-competences
    im-bl-intrigues im-bl-imperium base-reserve base-banque im-plateau im-rangee bl-chefs im-paquets base-eau
    base-couleurs base-agents base-score-1 base-combat base-influence base-garnison im-jetons im-atomiques
    base-reserve-perso base-premier bl-dirigeants base-baron`],
  ['Lignées : Immortalité, 11 points, à 2', { immortality: true, onze: true, bloodlines: true }, 2, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-competences
    im-bl-intrigues im-bl-imperium base-reserve base-banque im-plateau im-rangee hagal-couleur hagal-deck
    bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    im-jetons im-atomiques base-reserve-perso base-premier bl-dirigeants base-baron`],
  ['Lignées : Immortalité, 11 points, à 3', { immortality: true, onze: true, bloodlines: true }, 3, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-competences
    im-bl-intrigues im-bl-imperium base-reserve base-banque im-plateau im-rangee bl-chefs im-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison im-jetons im-atomiques
    base-reserve-perso base-premier bl-dirigeants base-baron`],
  ['Lignées : Immortalité, 11 points, à 4', { immortality: true, onze: true, bloodlines: true }, 4, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs-quatre base-conflits bl-tri bl-competences
    im-bl-intrigues im-bl-imperium base-reserve base-banque im-plateau im-rangee bl-chefs im-paquets base-eau
    base-couleurs base-agents onze-score-0 base-combat base-influence base-garnison im-jetons im-atomiques
    base-reserve-perso base-premier bl-dirigeants base-baron`],
  ['Lignées : Ix et Immortalité à 2', { ix: true, immortality: true, bloodlines: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve base-banque im-plateau
    im-rangee ix-hagal-couleur ix-hagal-deck ix-bl-chefs im-paquets base-eau base-couleurs base-agents
    base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques
    base-reserve-perso base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Ix et Immortalité à 3', { ix: true, immortality: true, bloodlines: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve base-banque im-plateau
    im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier ix-tessia
    ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Ix et Immortalité à 4', { ix: true, immortality: true, bloodlines: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau
    ix-bl-commandeurs-quatre ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve
    base-banque im-plateau im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents base-score-1
    base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso
    base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Ix et Immortalité, 11 points, à 2', { ix: true, immortality: true, onze: true, bloodlines: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve base-banque im-plateau
    im-rangee ix-hagal-couleur ix-hagal-deck ix-bl-chefs im-paquets base-eau base-couleurs base-agents
    base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques
    base-reserve-perso base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Ix et Immortalité, 11 points, à 3', { ix: true, immortality: true, onze: true, bloodlines: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve base-banque im-plateau
    im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier ix-tessia
    ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Ix et Immortalité, 11 points, à 4', { ix: true, immortality: true, onze: true, bloodlines: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau
    ix-bl-commandeurs-quatre ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve
    base-banque im-plateau im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents onze-score-0
    base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso
    base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Partie Épique et Immortalité à 2', { ix: true, epique: true, immortality: true, bloodlines: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits bl-tri ix-plateau
    ix-bl-commandeurs ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve
    base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck ix-bl-chefs im-epique-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo ix-cuirasses
    im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro bl-dirigeants
    base-baron`],
  ['Lignées : Partie Épique et Immortalité à 3', { ix: true, epique: true, immortality: true, bloodlines: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits bl-tri ix-plateau
    ix-bl-commandeurs ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve
    base-banque im-plateau im-rangee ix-bl-chefs im-epique-paquets base-eau base-couleurs base-agents
    base-score-0 base-combat base-influence epique-garnison ix-cargo ix-cuirasses im-jetons im-atomiques
    base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées : Partie Épique et Immortalité à 4', { ix: true, epique: true, immortality: true, bloodlines: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits bl-tri ix-plateau
    ix-bl-commandeurs-quatre ix-technologies bl-competences ix-im-bl-intrigues ix-im-bl-imperium base-reserve
    base-banque im-plateau im-rangee ix-bl-chefs im-epique-paquets base-eau base-couleurs base-agents
    base-score-1 base-combat base-influence epique-garnison ix-cargo ix-cuirasses im-jetons im-atomiques
    base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro bl-dirigeants base-baron`],
  ['Lignées et son module : jeu de base à 2', { bloodlines: true, tech: true }, 2, `
    base-plateau base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-ambassade bl-technologies
    bl-competences bl-tech-intrigues bl-tech-imperium base-reserve base-banque hagal-couleur hagal-deck bl-chefs
    base-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence base-garnison
    base-reserve-perso base-premier bl-tech-dirigeants base-baron`],
  ['Lignées et son module : jeu de base à 3', { bloodlines: true, tech: true }, 3, `
    base-plateau base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-ambassade bl-technologies
    bl-competences bl-tech-intrigues bl-tech-imperium base-reserve base-banque bl-chefs base-paquets base-eau
    base-couleurs base-agents base-score-0 base-combat base-influence base-garnison base-reserve-perso
    base-premier bl-tech-dirigeants base-baron`],
  ['Lignées et son module : jeu de base à 4', { bloodlines: true, tech: true }, 4, `
    base-plateau base-mentat base-alliances bl-commandeurs-quatre base-conflits bl-tri bl-ambassade
    bl-technologies bl-competences bl-tech-intrigues bl-tech-imperium base-reserve base-banque bl-chefs
    base-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence base-garnison
    base-reserve-perso base-premier bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix à 2', { ix: true, bloodlines: true, tech: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-bl-tech-intrigues ix-bl-tech-imperium base-reserve base-banque
    ix-hagal-couleur ix-hagal-deck ix-bl-chefs base-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia
    ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix à 3', { ix: true, bloodlines: true, tech: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-bl-tech-intrigues ix-bl-tech-imperium base-reserve base-banque
    ix-bl-chefs base-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia ix-hundro bl-tech-dirigeants
    base-baron`],
  ['Lignées et son module : Ix à 4', { ix: true, bloodlines: true, tech: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs-quatre
    ix-bl-technologies bl-competences ix-bl-tech-intrigues ix-bl-tech-imperium base-reserve base-banque
    ix-bl-chefs base-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence
    base-garnison ix-cargo ix-cuirasses base-reserve-perso base-premier ix-tessia ix-hundro bl-tech-dirigeants
    base-baron`],
  ['Lignées et son module : Partie Épique à 2', { ix: true, epique: true, bloodlines: true, tech: true }, 2, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-bl-tech-intrigues ix-bl-tech-imperium base-reserve base-banque
    ix-hagal-couleur ix-hagal-deck ix-bl-chefs epique-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue
    base-premier ix-tessia ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Partie Épique à 3', { ix: true, epique: true, bloodlines: true, tech: true }, 3, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-bl-tech-intrigues ix-bl-tech-imperium base-reserve base-banque
    ix-bl-chefs epique-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro
    bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Partie Épique à 4', { ix: true, epique: true, bloodlines: true, tech: true }, 4, `
    base-plateau ix-choam base-mentat base-alliances epique-conflits bl-tri ix-plateau ix-bl-commandeurs-quatre
    ix-bl-technologies bl-competences ix-bl-tech-intrigues ix-bl-tech-imperium base-reserve base-banque
    ix-bl-chefs epique-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence
    epique-garnison ix-cargo ix-cuirasses base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro
    bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Immortalité à 2', { immortality: true, bloodlines: true, tech: true }, 2, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-ambassade
    bl-technologies bl-competences im-bl-tech-intrigues im-bl-tech-imperium base-reserve base-banque im-plateau
    im-rangee hagal-couleur hagal-deck bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier
    bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Immortalité à 3', { immortality: true, bloodlines: true, tech: true }, 3, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-ambassade
    bl-technologies bl-competences im-bl-tech-intrigues im-bl-tech-imperium base-reserve base-banque im-plateau
    im-rangee bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison im-jetons im-atomiques base-reserve-perso base-premier bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Immortalité à 4', { immortality: true, bloodlines: true, tech: true }, 4, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs-quatre base-conflits bl-tri bl-ambassade
    bl-technologies bl-competences im-bl-tech-intrigues im-bl-tech-imperium base-reserve base-banque im-plateau
    im-rangee bl-chefs im-paquets base-eau base-couleurs base-agents base-score-1 base-combat base-influence
    base-garnison im-jetons im-atomiques base-reserve-perso base-premier bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Immortalité, 11 points, à 2', { immortality: true, onze: true, bloodlines: true, tech: true }, 2, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-ambassade
    bl-technologies bl-competences im-bl-tech-intrigues im-bl-tech-imperium base-reserve base-banque im-plateau
    im-rangee hagal-couleur hagal-deck bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0
    base-combat base-influence base-garnison im-jetons im-atomiques base-reserve-perso base-premier
    bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Immortalité, 11 points, à 3', { immortality: true, onze: true, bloodlines: true, tech: true }, 3, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs base-conflits bl-tri bl-ambassade
    bl-technologies bl-competences im-bl-tech-intrigues im-bl-tech-imperium base-reserve base-banque im-plateau
    im-rangee bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat base-influence
    base-garnison im-jetons im-atomiques base-reserve-perso base-premier bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Immortalité, 11 points, à 4', { immortality: true, onze: true, bloodlines: true, tech: true }, 4, `
    base-plateau im-station base-mentat base-alliances bl-commandeurs-quatre base-conflits bl-tri bl-ambassade
    bl-technologies bl-competences im-bl-tech-intrigues im-bl-tech-imperium base-reserve base-banque im-plateau
    im-rangee bl-chefs im-paquets base-eau base-couleurs base-agents onze-score-0 base-combat base-influence
    base-garnison im-jetons im-atomiques base-reserve-perso base-premier bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix et Immortalité à 2', { ix: true, immortality: true, bloodlines: true, tech: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium base-reserve base-banque
    im-plateau im-rangee ix-hagal-couleur ix-hagal-deck ix-bl-chefs im-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons
    im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix et Immortalité à 3', { ix: true, immortality: true, bloodlines: true, tech: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium base-reserve base-banque
    im-plateau im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat
    base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier
    ix-tessia ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix et Immortalité à 4', { ix: true, immortality: true, bloodlines: true, tech: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau
    ix-bl-commandeurs-quatre ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium
    base-reserve base-banque im-plateau im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents
    base-score-1 base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques
    base-reserve-perso base-premier ix-tessia ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix et Immortalité, 11 points, à 2', { ix: true, immortality: true, onze: true, bloodlines: true, tech: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium base-reserve base-banque
    im-plateau im-rangee ix-hagal-couleur ix-hagal-deck ix-bl-chefs im-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons
    im-atomiques base-reserve-perso base-premier ix-tessia ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix et Immortalité, 11 points, à 3', { ix: true, immortality: true, onze: true, bloodlines: true, tech: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau ix-bl-commandeurs
    ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium base-reserve base-banque
    im-plateau im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents base-score-0 base-combat
    base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques base-reserve-perso base-premier
    ix-tessia ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Ix et Immortalité, 11 points, à 4', { ix: true, immortality: true, onze: true, bloodlines: true, tech: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances ix-conflits bl-tri ix-plateau
    ix-bl-commandeurs-quatre ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium
    base-reserve base-banque im-plateau im-rangee ix-bl-chefs im-paquets base-eau base-couleurs base-agents
    onze-score-0 base-combat base-influence base-garnison ix-cargo ix-cuirasses im-jetons im-atomiques
    base-reserve-perso base-premier ix-tessia ix-hundro bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Partie Épique et Immortalité à 2', { ix: true, epique: true, immortality: true, bloodlines: true, tech: true }, 2, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits bl-tri ix-plateau
    ix-bl-commandeurs ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium
    base-reserve base-banque im-plateau im-rangee ix-hagal-couleur ix-hagal-deck ix-bl-chefs im-epique-paquets
    base-eau base-couleurs base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo
    ix-cuirasses im-jetons im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro
    bl-tech-dirigeants base-baron`],
  ['Lignées et son module : Partie Épique et Immortalité à 3', { ix: true, epique: true, immortality: true, bloodlines: true, tech: true }, 3, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits bl-tri ix-plateau
    ix-bl-commandeurs ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium
    base-reserve base-banque im-plateau im-rangee ix-bl-chefs im-epique-paquets base-eau base-couleurs
    base-agents base-score-0 base-combat base-influence epique-garnison ix-cargo ix-cuirasses im-jetons
    im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro bl-tech-dirigeants
    base-baron`],
  ['Lignées et son module : Partie Épique et Immortalité à 4', { ix: true, epique: true, immortality: true, bloodlines: true, tech: true }, 4, `
    base-plateau ix-choam im-station base-mentat base-alliances epique-conflits bl-tri ix-plateau
    ix-bl-commandeurs-quatre ix-bl-technologies bl-competences ix-im-bl-tech-intrigues ix-im-bl-tech-imperium
    base-reserve base-banque im-plateau im-rangee ix-bl-chefs im-epique-paquets base-eau base-couleurs
    base-agents base-score-1 base-combat base-influence epique-garnison ix-cargo ix-cuirasses im-jetons
    im-atomiques base-reserve-perso epique-intrigue base-premier ix-tessia ix-hundro bl-tech-dirigeants
    base-baron`],
].map(([nom, reste, joueurs, liste]) => ({ nom, combinaison: base(joueurs, reste), ids: liste.trim().split(/\s+/) }));

test('les axes : la boîte de base, les extensions, la Partie Épique, la variante, le module, deux à quatre joueurs', () => {
  assert.deepEqual(AXES, {
    boite: ['base'], ix: [false, true], epique: [false, true], immortality: [false, true], onze: [false, true],
    bloodlines: [false, true], tech: [false, true], joueurs: [2, 3, 4],
  });
  // Lot v0.11 — dans cet ordre.
  assert.deepEqual(Object.keys(AXES), ['boite', 'ix', 'epique', 'immortality', 'onze', 'bloodlines', 'tech', 'joueurs']);
});

test('72 combinaisons sur 192 : l\'Épique demande Ix, la variante Immortalité, et elles s\'excluent, le module Lignées', () => {
  assert.equal(COMBINAISONS.length, 72);
  assert.equal(new Set(COMBINAISONS.map(({ combinaison }) => JSON.stringify(combinaison))).size, 72);
  for (const { nom, combinaison } of COMBINAISONS) assert.equal(permise(combinaison), true, nom);
  const deux = [false, true];
  const toutes = deux.flatMap((ix) => deux.flatMap((epique) => deux.flatMap((immortality) => deux
    .flatMap((onze) => deux.flatMap((bloodlines) => deux.flatMap((tech) => [2, 3, 4]
      .map((joueurs) => base(joueurs, { ix, epique, immortality, onze, bloodlines, tech }))))))));
  assert.equal(toutes.length, 192);
  assert.equal(toutes.filter(permise).length, 72);
});

test('chacune des 72 combinaisons a ses étapes, dans l\'ordre de la table', () => {
  for (const { nom, combinaison, ids: attendus } of COMBINAISONS) {
    assert.deepEqual(miseEnPlace(combinaison).map((etape) => etape.id), attendus, nom);
  }
});

// Les étapes d'une même place : sans extension, puis ce qui la remplace.
// Lot v0.11 — un deck a douze étapes.
const deck = (nom) => ['base', 'ix', 'im', 'ix-im', 'bl', 'ix-bl', 'im-bl', 'ix-im-bl', 'bl-tech', 'ix-bl-tech',
  'im-bl-tech', 'ix-im-bl-tech'].map((prefixe) => `${prefixe}-${nom}`);
const REMPLACEMENTS = [
  ['base-conflits', 'ix-conflits', 'epique-conflits'],
  deck('intrigues'),
  deck('imperium'),
  ['hagal-couleur', 'ix-hagal-couleur'],
  ['hagal-deck', 'ix-hagal-deck'],
  ['base-chefs', 'ix-chefs', 'bl-chefs', 'ix-bl-chefs'],
  ['base-paquets', 'epique-paquets', 'im-paquets', 'im-epique-paquets'],
  ['base-garnison', 'epique-garnison'],
  ['base-score-0', 'base-score-1', 'onze-score-0'],
];

// Lot v0.11 — les familles qui ne sont pas de toutes les parties, et quand elles en sont.
const AU_BESOIN = [
  [['bl-commandeurs', 'bl-commandeurs-quatre', 'ix-bl-commandeurs', 'ix-bl-commandeurs-quatre'], ({ bloodlines }) => bloodlines],
  [['ix-technologies', 'bl-technologies', 'ix-bl-technologies'], ({ ix, tech }) => ix || tech],
  [['bl-dirigeants', 'bl-tech-dirigeants'], ({ bloodlines }) => bloodlines],
];

test('Commandeurs, tuiles et Dirigeants à préparer : une seule étape quand la boîte est là, aucune sinon', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    const presentes = miseEnPlace(combinaison).map((etape) => etape.id);
    for (const [famille, attendue] of AU_BESOIN) {
      assert.equal(famille.filter((id) => presentes.includes(id)).length, attendue(combinaison) ? 1 : 0,
        `${nom} : ${famille.join(', ')}`);
    }
  }
});

test('une étape et ce qui la remplace : jamais les deux, jamais aucune', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    const presentes = miseEnPlace(combinaison).map((etape) => etape.id);
    for (const famille of REMPLACEMENTS) {
      // La Maison Hagal n'est là qu'à deux.
      const attendu = famille[0].startsWith('hagal') && combinaison.joueurs !== 2 ? 0 : 1;
      assert.equal(famille.filter((id) => presentes.includes(id)).length, attendu, `${nom} : ${famille.join(', ')}`);
    }
  }
});

test('le deck Conflit : 1, 5 et 4 cartes ; en Partie Épique, 5 de niveau II et 5 de niveau III', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    const piles = miseEnPlace(combinaison).filter((etape) => etape.pile).map((etape) => etape.pile);
    const attendue = combinaison.epique
      ? [{ cartes: 5, niveau: 'II' }, { cartes: 5, niveau: 'III' }]
      : [{ cartes: 1, niveau: 'I' }, { cartes: 5, niveau: 'II' }, { cartes: 4, niveau: 'III' }];
    assert.deepEqual(piles, [attendue], nom);
  }
});

// La page qu'ouvre le lien d'une étape d'extension ; les autres « ix- » sont à la page 3.
const PAGES_IX = { 'ix-tessia': 2, 'ix-hagal-couleur': 8, 'ix-hagal-deck': 8, 'ix-hundro': 10 };
// Lot v0.9 — les étapes d'Immortalité, et la page de son livret.
const PAGES_IMMORTALITE = {
  'im-station': 5, 'im-intrigues': 5, 'im-paquets': 5, 'im-atomiques': 5,
  'im-imperium': 4, 'im-plateau': 4, 'im-rangee': 4, 'im-jetons': 4,
  'im-epique-paquets': 12, 'onze-score-0': 12,
  // Lot v0.11
  'im-bl-intrigues': 5, 'im-bl-tech-intrigues': 5, 'im-bl-imperium': 4, 'im-bl-tech-imperium': 4,
};

// Lot v0.11 — les étapes dont la première source est au livret de Lignées, et sa page.
const PAGES_LIGNEES = {
  'bl-commandeurs': 3, 'bl-commandeurs-quatre': 3, 'bl-tri': 3, 'ix-bl-commandeurs-quatre': 7, 'ix-bl-commandeurs': 7,
  'bl-ambassade': 6, 'bl-technologies': 6, 'ix-bl-technologies': 7, 'bl-competences': 3, 'bl-intrigues': 3,
  'bl-tech-intrigues': 3, 'bl-imperium': 3, 'bl-tech-imperium': 3, 'bl-chefs': 3, 'bl-dirigeants': 12,
  'bl-tech-dirigeants': 12,
};

test('la première source : le livret de l\'extension, à sa page, pour une étape d\'extension ; le livret de base pour les autres', () => {
  for (const id of [...Object.keys(PAGES_IMMORTALITE), ...Object.keys(PAGES_LIGNEES)]) {
    assert.ok(DONNEES.some((donnee) => donnee.id === id), id);
  }
  for (const { id, sources: [premiere] } of DONNEES) {
    if (id in PAGES_LIGNEES) assert.deepEqual(premiere, { livret: 'bloodlines', page: PAGES_LIGNEES[id] }, id); // Lot v0.11
    else if (id.startsWith('ix-')) assert.deepEqual(premiere, { livret: 'ix', page: PAGES_IX[id] ?? 3 }, id);
    else if (id.startsWith('epique-')) assert.deepEqual(premiere, { livret: 'ix', page: 10 }, id);
    else if (id in PAGES_IMMORTALITE) assert.deepEqual(premiere, { livret: 'immortality', page: PAGES_IMMORTALITE[id] }, id);
    else assert.equal(premiere.livret, 'base', id);
  }
});

// Lot v0.9 — les huit étapes des decks Intrigue et Imperium, composées (Lot v0.11 — vingt-quatre) : leur texte, les cartes que chaque boîte ajoute
// ([nombre, boîte en français, en anglais]) et leurs sources, écrits en clair.
const COMPOSEES = {
  'base-intrigues': {
    fr: 'Mélangé, face cachée.',
    en: 'Shuffled, face down.',
    ajouts: null,
    sources: 'base:4',
  },
  'ix-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix']],
    sources: 'ix:3 base:4',
  },
  'im-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[15, 'Immortalité', 'Immortality']],
    sources: 'immortality:5 base:4',
  },
  'ix-im-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix'], [15, 'Immortalité', 'Immortality']],
    sources: 'ix:3 immortality:5 base:4',
  },
  'base-imperium': {
    fr: 'Mélanger le deck, le poser face cachée, puis en aligner 5 cartes face visible.',
    en: 'Shuffle the deck, set it face down, then line up 5 of its cards face up.',
    ajouts: null,
    sources: 'base:4',
  },
  'ix-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix']],
    sources: 'ix:3 ix:2 base:4',
  },
  'im-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[30, 'Immortalité', 'Immortality']],
    sources: 'immortality:4 immortality:3 immortality:8 base:4',
  },
  'ix-im-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix'], [30, 'Immortalité', 'Immortality']],
    sources: 'ix:3 ix:2 immortality:4 immortality:3 immortality:8 base:4',
  },
  // Lot v0.11
  'bl-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[10, 'Lignées', 'Bloodlines']],
    sources: 'bloodlines:3 bloodlines:2 base:4',
  },
  'ix-bl-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix'], [10, 'Lignées', 'Bloodlines']],
    sources: 'ix:3 bloodlines:3 bloodlines:2 base:4',
  },
  'im-bl-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[15, 'Immortalité', 'Immortality'], [10, 'Lignées', 'Bloodlines']],
    sources: 'immortality:5 bloodlines:3 bloodlines:2 base:4',
  },
  'ix-im-bl-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix'], [15, 'Immortalité', 'Immortality'], [10, 'Lignées', 'Bloodlines']],
    sources: 'ix:3 immortality:5 bloodlines:3 bloodlines:2 base:4',
  },
  'bl-tech-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[10, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
  'ix-bl-tech-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix'], [10, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'ix:3 bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
  'im-bl-tech-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[15, 'Immortalité', 'Immortality'], [10, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'immortality:5 bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
  'ix-im-bl-tech-intrigues': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, face cachée.',
    en: 'First add the cards below. Shuffle it all, face down.',
    ajouts: [[17, 'L’Avènement d’Ix', 'Rise of Ix'], [15, 'Immortalité', 'Immortality'], [10, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'ix:3 immortality:5 bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
  'bl-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[18, 'Lignées', 'Bloodlines']],
    sources: 'bloodlines:3 bloodlines:2 base:4',
  },
  'ix-bl-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix'], [18, 'Lignées', 'Bloodlines']],
    sources: 'ix:3 ix:2 bloodlines:3 bloodlines:2 base:4',
  },
  'im-bl-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[30, 'Immortalité', 'Immortality'], [18, 'Lignées', 'Bloodlines']],
    sources: 'immortality:4 immortality:3 immortality:8 bloodlines:3 bloodlines:2 base:4',
  },
  'ix-im-bl-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix'], [30, 'Immortalité', 'Immortality'], [18, 'Lignées', 'Bloodlines']],
    sources: 'ix:3 ix:2 immortality:4 immortality:3 immortality:8 bloodlines:3 bloodlines:2 base:4',
  },
  'bl-tech-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[18, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
  'ix-bl-tech-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix'], [18, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'ix:3 ix:2 bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
  'im-bl-tech-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[30, 'Immortalité', 'Immortality'], [18, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'immortality:4 immortality:3 immortality:8 bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
  'ix-im-bl-tech-imperium': {
    fr: 'Ajouter d’abord les cartes ci-dessous. Les cartes Contrôler l’Épice n’en font pas partie. Laisser de côté les Expérimentation et les cartes dont le prix, en haut à droite, est en cubes verts : Forces Reconquises et les 18 Tleilaxu, à dos Imperium. Mélanger le tout, poser le deck face cachée, puis en aligner 5 cartes face visible.',
    en: 'First add the cards below. The Control the Spice cards are not among them. Leave aside the Experimentation cards and those with a cost in green cubes, top right: Reclaimed Forces and the 18 Tleilaxu cards, with Imperium backs. Shuffle it all, set the deck face down, then line up 5 of its cards face up.',
    ajouts: [[35, 'L’Avènement d’Ix', 'Rise of Ix'], [30, 'Immortalité', 'Immortality'], [18, 'Lignées', 'Bloodlines'], [2, 'Module Technologies', 'Tech Module']],
    sources: 'ix:3 ix:2 immortality:4 immortality:3 immortality:8 bloodlines:3 bloodlines:2 bloodlines:6 base:4',
  },
};

// Lot v0.10 — le titre de chaque deck ; les huit étapes sont au bord du plateau.
const TITRES_COMPOSES = {
  intrigues: { fr: 'Le deck Intrigue', en: 'The Intrigue Deck' },
  imperium: { fr: 'Le deck Imperium et sa Rangée', en: 'The Imperium Deck and Row' },
};

test('les decks composés : le titre et le groupe de chacune des vingt-quatre étapes', () => {
  // Lot v0.11 — vingt-quatre, pas trente-deux : le module n'entre jamais sans Lignées.
  assert.deepEqual(DONNEES.map(({ id }) => id).filter((id) => /-(intrigues|imperium)$/.test(id)),
    [...deck('intrigues'), ...deck('imperium')]);
  assert.equal(Object.keys(COMPOSEES).length, 24);
  for (const id of Object.keys(COMPOSEES)) {
    const etape = DONNEES.find((donnee) => donnee.id === id);
    assert.deepEqual([etape.titre, etape.groupe], [TITRES_COMPOSES[id.split('-').at(-1)], 'bord'], id);
  }
});

test('les decks composés : le texte, les cartes ajoutées et les sources de chacune des vingt-quatre étapes', () => {
  for (const [id, attendu] of Object.entries(COMPOSEES)) {
    const etape = DONNEES.find((donnee) => donnee.id === id);
    assert.ok(etape, id);
    assert.deepEqual(etape.texte, { fr: attendu.fr, en: attendu.en }, id);
    assert.deepEqual(etape.ajouts?.map(({ cartes, boite }) => [cartes, boite.fr, boite.en]) ?? null, attendu.ajouts, id);
    assert.equal(etape.sources.map(({ livret, page }) => `${livret}:${page}`).join(' '), attendu.sources, id);
    const prefixes = id.split('-').slice(0, -1);
    assert.deepEqual(etape.si, {
      ix: prefixes.includes('ix'), immortality: prefixes.includes('im'),
      bloodlines: prefixes.includes('bl'), tech: prefixes.includes('tech'),
    }, id);
  }
});

test('les notes de la Maison Hagal : avec Immortalité, aux pages 13 et 3 de son livret', () => {
  const notees = DONNEES.filter((donnee) => donnee.notes && donnee.id.endsWith('hagal-deck'));
  assert.deepEqual(notees.map(({ id }) => id), ['hagal-deck', 'ix-hagal-deck']);
  for (const { id, notes } of notees) {
    const [note] = notes;
    assert.ok(note.fr.trim() && note.en.trim(), id);
    assert.deepEqual(note.sources, [{ livret: 'immortality', page: 13 }, { livret: 'immortality', page: 3 }], id);
    assert.equal(vaut(note, base(2, { immortality: true })), true, id);
    assert.equal(vaut(note, base(2)), false, id);
  }
});

// Lot v0.11 — ce que chaque étape notée dit à une partie, au début de chaque note : rien sans Lignées, hors la note
// d'Immortalité.
const notesDe = (id, partie) => (DONNEES.find((donnee) => donnee.id === id).notes ?? [])
  .filter((note) => vaut(note, partie))
  .map(({ fr, sources }) => `${fr.split(' ').slice(0, 4).join(' ')} | ${sources.map(({ livret, page }) => `${livret}:${page}`).join(' ')}`);
const CONFLITS = 'Les 2 cartes Conflit | bloodlines:3';
const HAGAL_LIGNEES = 'Les 6 cartes Hagal | bloodlines:8';
const YRKOON = 'Le Timonier Y’rkoon part | bloodlines:2';
const KOTA = 'Avec le Module Technologies, | bloodlines:6';

test('les notes : sept étapes en portent ; celles de Lignées sont là avec elle, absentes sans', () => {
  assert.deepEqual(DONNEES.filter((donnee) => donnee.notes).map(({ id }) => id),
    ['base-conflits', 'ix-conflits', 'hagal-deck', 'ix-hagal-deck', 'bl-chefs', 'ix-bl-chefs', 'base-eau']);
  const avec = base(2, { bloodlines: true });
  for (const id of ['base-conflits', 'ix-conflits']) {
    assert.deepEqual(notesDe(id, avec), [CONFLITS], id);
    assert.deepEqual(notesDe(id, base(2)), [], id);
  }
  for (const id of ['hagal-deck', 'ix-hagal-deck']) {
    assert.deepEqual(notesDe(id, avec), [HAGAL_LIGNEES], id);
    assert.deepEqual(notesDe(id, base(2)), [], id);
  }
  for (const id of ['bl-chefs', 'ix-bl-chefs']) {
    assert.deepEqual(notesDe(id, avec), [YRKOON], id);
    assert.deepEqual(notesDe(id, base(2, { bloodlines: true, tech: true })), [YRKOON, KOTA], id);
  }
  for (const { notes } of DONNEES.filter((donnee) => donnee.notes)) {
    for (const note of notes) assert.ok(note.fr.trim() && note.en.trim());
  }
});

// Lot v0.12 — les exceptions à l'eau, en clair, selon les boîtes.
const RABBAN = {
  fr: 'Glossu « La Bête » Rabban prend aussi 1 Épice et 1 Solari.',
  en: 'Glossu “The Beast” Rabban also takes 1 spice and 1 Solari.',
};
const YUNA = { fr: '« Princesse » Yuna Moritani ne prend pas d’eau.', en: '“Princess” Yuna Moritani takes no water.' };
const YRKOON_EAU = { fr: 'Le Timonier Y’rkoon ne prend pas d’eau.', en: 'Steersman Y’rkoon takes no water.' };

test('les notes de « 1 eau » : Rabban toujours, Yuna avec Ix, Y’rkoon avec Lignées', () => {
  const parties = [
    ['jeu de base', {}, [RABBAN]],
    ['avec Ix', { ix: true }, [RABBAN, YUNA]],
    ['avec Lignées', { bloodlines: true }, [RABBAN, YRKOON_EAU]],
    ['avec Ix et Lignées', { ix: true, bloodlines: true }, [RABBAN, YUNA, YRKOON_EAU]],
  ];
  for (const [nom, boites, attendues] of parties) {
    const partie = base(3, boites);
    const etape = miseEnPlace(partie).find(({ id }) => id === 'base-eau');
    for (const langue of ['fr', 'en']) {
      assert.deepEqual(etape.notes.filter((note) => vaut(note, partie)).map((note) => note[langue]),
        attendues.map((note) => note[langue]), `${nom}, ${langue}`);
    }
  }
});

// Lot v0.11 — les lignes d'une étape, pour une partie, dans les deux langues.
const lignesDe = (partie, id, langue) => {
  const etape = miseEnPlace(partie).find((autre) => autre.id === id);
  assert.ok(etape, id);
  return etape.lignes.filter((ligne) => vaut(ligne, partie))
    .map((ligne) => (ligne.tete ? `${ligne.tete[langue]} ${ligne[langue]}` : ligne[langue]));
};

const CASES_DES_COMMANDEURS = [
  // [Ix, joueurs, l'étape, les lignes en français, en anglais]
  [false, 2, 'bl-commandeurs', [
    'Empereur : Conspirer, Richesse', 'Guilde Spatiale : Espace Plissé', 'Landsraad : Haut Conseil, Rallier des Troupes',
  ], ['Emperor: Conspire, Wealth', 'Spacing Guild: Foldspace', 'Landsraad: High Council, Rally Troops']],
  [false, 3, 'bl-commandeurs', [
    'Empereur : Conspirer, Richesse', 'Guilde Spatiale : Espace Plissé', 'Landsraad : Haut Conseil, Rallier des Troupes',
  ], ['Emperor: Conspire, Wealth', 'Spacing Guild: Foldspace', 'Landsraad: High Council, Rally Troops']],
  [false, 4, 'bl-commandeurs-quatre', [
    'Empereur : Conspirer, Richesse', 'Guilde Spatiale : Espace Plissé',
    'Landsraad : Haut Conseil, Rallier des Troupes, Hall de l’Oratoire',
  ], ['Emperor: Conspire, Wealth', 'Spacing Guild: Foldspace', 'Landsraad: High Council, Rally Troops, Hall of Oratory']],
  [true, 2, 'ix-bl-commandeurs', [
    'Empereur : Conspirer, Richesse', 'Guilde Spatiale : Espace Plissé', 'Landsraad : Haut Conseil', 'Plateau Ix : Cuirassé',
  ], ['Emperor: Conspire, Wealth', 'Spacing Guild: Foldspace', 'Landsraad: High Council', 'Ix board: Dreadnought']],
  [true, 3, 'ix-bl-commandeurs', [
    'Empereur : Conspirer, Richesse', 'Guilde Spatiale : Espace Plissé', 'Landsraad : Haut Conseil', 'Plateau Ix : Cuirassé',
  ], ['Emperor: Conspire, Wealth', 'Spacing Guild: Foldspace', 'Landsraad: High Council', 'Ix board: Dreadnought']],
  [true, 4, 'ix-bl-commandeurs-quatre', [
    'Empereur : Conspirer, Richesse', 'Guilde Spatiale : Espace Plissé', 'Landsraad : Haut Conseil',
    'Plateau Ix : Cuirassé, Négociation de Technologie',
  ], ['Emperor: Conspire, Wealth', 'Spacing Guild: Foldspace', 'Landsraad: High Council', 'Ix board: Dreadnought, Tech Negotiation']],
];

test('les lignes : les cases des Commandeurs à deux, trois et quatre, avec et sans Ix', () => {
  for (const [ix, joueurs, id, fr, en] of CASES_DES_COMMANDEURS) {
    const partie = base(joueurs, { ix, bloodlines: true });
    assert.deepEqual(lignesDe(partie, id, 'fr'), fr.map((ligne) => ligne.replace(' : ', '\u00a0: ')), `${id} à ${joueurs}`);
    assert.deepEqual(lignesDe(partie, id, 'en'), en, `${id} à ${joueurs}`);
  }
});

test('avec Ix, l\'étape des Commandeurs vient juste après le plateau Ix, qui porte une ou deux de leurs cases', () => {
  const avec = COMBINAISONS.filter(({ combinaison }) => combinaison.bloodlines && combinaison.ix);
  assert.equal(avec.length, 30);
  for (const { nom, combinaison } of avec) {
    const presentes = miseEnPlace(combinaison);
    const suivante = presentes[presentes.findIndex(({ id }) => id === 'ix-plateau') + 1];
    assert.equal(suivante.id, combinaison.joueurs === 4 ? 'ix-bl-commandeurs-quatre' : 'ix-bl-commandeurs', nom);
    const surIx = suivante.lignes.at(-1);
    assert.equal(surIx.tete.en, 'Ix board:', nom);
    assert.equal(surIx.en.split(', ').length, combinaison.joueurs === 4 ? 2 : 1, nom);
  }
});

test('les lignes du tri : deux intertitres, sans tête, et les autres avec', () => {
  const lignes = lignesDe(base(3, { bloodlines: true }), 'bl-tri', 'en');
  assert.equal(lignes.length, 11);
  const { lignes: donnees } = DONNEES.find(({ id }) => id === 'bl-tri');
  assert.deepEqual(donnees.filter(({ tete }) => !tete).map(({ en }) => en), ['To put away for good:', 'To keep in piles:']);
});

test('les lignes : Esmar Tuek selon le nombre de joueurs, Kota Odax avec le module seulement', () => {
  for (const tech of [false, true]) {
    for (const joueurs of [2, 3, 4]) {
      const partie = base(joueurs, { bloodlines: true, tech });
      const id = tech ? 'bl-tech-dirigeants' : 'bl-dirigeants';
      const lignes = lignesDe(partie, id, 'en');
      const noms = ['Chani:', 'Esmar Tuek:', 'Steersman Y’rkoon:', 'Piter De Vries:', ...(tech ? ['Kota Odax of Ix:'] : [])];
      assert.deepEqual(lignes.map((ligne) => ligne.slice(0, ligne.indexOf(':') + 1)), noms, `${id} à ${joueurs}`);
      assert.equal(lignes[1].includes('House Hagal'), joueurs === 2, `${id} à ${joueurs}`);
    }
  }
});

test('chaque ligne d\'étape a ses textes dans les deux langues', () => {
  for (const { id, lignes } of DONNEES.filter((donnee) => donnee.lignes)) {
    for (const ligne of lignes) {
      for (const langue of ['fr', 'en']) {
        assert.ok(ligne[langue]?.trim(), `${id} (${langue})`);
        if (ligne.tete) assert.ok(ligne.tete[langue]?.trim(), `${id} : tête (${langue})`);
      }
    }
  }
});

test('toute autre combinaison est refusée, et sa mise en place lève une exception', () => {
  for (const [nom, combinaison] of REFUSEES) {
    assert.equal(permise(combinaison), false, nom);
    assert.throws(() => miseEnPlace(combinaison), nom);
  }
});

test('une mise en place garde l\'ordre des données et ne prend que les étapes de ce nombre de joueurs et de ces boîtes', () => {
  for (const { nom, combinaison } of COMBINAISONS) {
    assert.deepEqual(miseEnPlace(combinaison), DONNEES.filter((donnee) => donnee.joueurs.includes(combinaison.joueurs)
      && Object.entries(donnee.si ?? {}).every(([axe, valeur]) => combinaison[axe] === valeur)), nom);
  }
});

// Lot v0.8
test('vaut : les nombres de joueurs nommés, et chaque axe de `si`', () => {
  const partie = { boite: 'base', ix: true, epique: false, joueurs: 3 };
  const CAS = [
    [{}, true],
    [{ joueurs: [2, 3] }, true],
    [{ joueurs: [4] }, false],
    [{ joueurs: [] }, false],
    [{ si: {} }, true],
    [{ si: { ix: true } }, true],
    [{ si: { ix: false } }, false],
    [{ si: { ix: true, epique: false } }, true],
    [{ si: { ix: true, epique: true } }, false],
    [{ si: { ix: true }, joueurs: [2] }, false],
    [{ si: { ix: false }, joueurs: [3] }, false],
    [{ si: { ix: true }, joueurs: [3] }, true],
  ];
  for (const [ligne, attendu] of CAS) assert.equal(vaut(ligne, partie), attendu, JSON.stringify(ligne));
});

test('la Maison Hagal n\'est là qu\'à deux', () => {
  const hagal = ['hagal-couleur', 'hagal-deck'];
  assert.deepEqual(ids(2).filter((id) => hagal.includes(id)), hagal);
  for (const joueurs of [3, 4]) assert.ok(!ids(joueurs).some((id) => hagal.includes(id)), `${joueurs} joueurs`);
});

test('le marqueur Score part de 0 à deux et trois, de 1 à quatre', () => {
  const score = (joueurs) => ids(joueurs).filter((id) => id.startsWith('base-score'));
  assert.deepEqual([score(2), score(3), score(4)], [['base-score-0'], ['base-score-0'], ['base-score-1']]);
  // Lot v0.9 — avec la variante, 0 à quatre aussi.
  const onze = (joueurs) => miseEnPlace(base(joueurs, { immortality: true, onze: true }))
    .map(({ id }) => id).filter((id) => id.includes('score'));
  assert.deepEqual([onze(2), onze(3), onze(4)], [['base-score-0'], ['base-score-0'], ['onze-score-0']]);
});

test('chaque étape a un titre et un texte dans les deux langues, et des pages qui existent', () => {
  for (const { id, titre, texte, sources } of DONNEES) {
    for (const langue of ['fr', 'en']) assert.ok(titre[langue]?.trim() && texte[langue]?.trim(), `${id} (${langue})`);
    assert.ok(sources.length > 0, id);
    for (const { livret, page } of sources) assert.ok(page >= 1 && page <= LIVRETS[livret].pages, id);
  }
});
