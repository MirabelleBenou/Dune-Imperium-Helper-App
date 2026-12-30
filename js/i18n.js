// Lot v0.1 — les dictionnaires : chargement, langue courante, traduction d'une clé, application des data-i18n.
// Ce module s'importe dans Node : rien n'y touche window ou document au chargement.
export const LANGUES = ['fr', 'en'];

let dictionnaires = {};
let langue = 'fr';

// Pose les dictionnaires, { fr, en } (utilisé par chargerDictionnaires, et par les tests).
export function installerDictionnaires(nouveaux) {
  dictionnaires = nouveaux;
}

// Les deux langues d'un coup : en changer ne demande plus rien au réseau ni au cache. Rejette si l'une manque.
export async function chargerDictionnaires() {
  const [fr, en] = await Promise.all(LANGUES.map(async (code) => {
    const reponse = await fetch(`i18n/${code}.json`);
    if (!reponse.ok) throw new Error(`dictionnaire ${code} absent (${reponse.status})`);
    return reponse.json();
  }));
  installerDictionnaires({ fr, en });
}

export function poserLangue(code) {
  langue = code;
}

// La langue de l'appareil si elle est anglaise ou française, le français sinon.
export function choisirLangue(codeAppareil) {
  const code = String(codeAppareil ?? '').toLowerCase().split('-')[0];
  return LANGUES.includes(code) ? code : 'fr';
}

// Le texte d'une clé dans la langue courante ; chaque {nom} est remplacé par la valeur donnée.
// Clé inconnue : la clé elle-même.
export function t(cle, valeurs = {}) {
  let texte = dictionnaires[langue]?.[cle] ?? cle;
  for (const [nom, valeur] of Object.entries(valeurs)) {
    texte = texte.split(`{${nom}}`).join(String(valeur));
  }
  return texte;
}

// Remplit tous les éléments à data-i18n de la page.
export function traduirePage() {
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
}
