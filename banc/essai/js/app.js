// Lot banc-v1 — module principal de la mini-application d'essai.
import { chargerLangue, t, traduirePage } from './i18n.js';
import { lire } from './sauvegarde.js';
import { etapesDe, nombreDeJoueurs } from './partie.js';

const CLE = 'essai.etat';
const racine = document.documentElement;
const ecran = document.getElementById('ecran');
const parametres = new URLSearchParams(location.search);
const langue = parametres.get('langue') === 'en' ? 'en' : 'fr';
const theme = parametres.get('theme') === 'nuit' ? 'nuit' : 'jour';

racine.lang = langue;
racine.dataset.theme = theme;

function etatCourant() {
  try {
    return lire(JSON.parse(localStorage.getItem(CLE)));
  } catch {
    return null;
  }
}

function afficher() {
  const etat = etatCourant();
  if (location.hash === '#/partie') {
    ecran.innerHTML = '<h1 id="titre"></h1><ol id="etapes"></ol>';
    document.getElementById('titre').textContent = t('partie.titre');
    for (const etape of etapesDe(etat)) {
      const ligne = document.createElement('li');
      ligne.className = 'etape';
      ligne.textContent = etape.texte[langue];
      document.getElementById('etapes').append(ligne);
    }
  } else {
    ecran.innerHTML = '<h1 id="titre"></h1><p id="compteur"></p>';
    document.getElementById('titre').textContent = t('accueil.titre');
    document.getElementById('compteur').textContent = t('accueil.compteur', { n: nombreDeJoueurs(etat) });
  }
  racine.dataset.pret = '1';
}

// Ce que fait le bouton d'import d'un fichier de sauvegarde : lire, puis enregistrer.
window.__DIH__ = {
  importer(objet) {
    const donnees = lire(objet);
    localStorage.setItem(CLE, JSON.stringify(donnees));
    return Promise.resolve();
  },
};

await chargerLangue(langue);
traduirePage();
afficher();
window.addEventListener('hashchange', () => {
  racine.removeAttribute('data-pret');
  afficher();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { type: 'module' });
}
