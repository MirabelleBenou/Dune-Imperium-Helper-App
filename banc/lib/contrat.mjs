// Lot banc-v1 — exécuté par le rituel dans un processus fils, avec pour dossier courant la COPIE
// temporaire de l'application : importe les modules du contrat (version, précache, sauvegarde, règles),
// relit les sauvegardes de référence, mesure les données de règles et les combinaisons.
// Reçoit sa commande sur l'entrée standard, lue avant tout import du code mesuré, marqueur compris ; écrit
// une ligne « <marqueur> {json} » sur la sortie. Les données et combinaisons fautives vont sur la sortie
// d'erreur.
// Lit aussi les liens déclarés (`LIENS` de js/liens.js) : les valeurs qui sont des chaînes.
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const COMBINAISONS_MAX = 200000;
const EXEMPLES_MAX = 20;

const { dossier, sauvegardes, combinaisons, marqueur } = JSON.parse(readFileSync(0, 'utf8'));
// Gardés avant tout import : le code mesuré ne peut pas les remplacer sous les pieds de la mesure.
const ecrire = process.stdout.write.bind(process.stdout);
const enJson = JSON.stringify;
const quitter = process.exit.bind(process);

// Une promesse rejetée par le code mesuré n'arrête pas la mesure.
process.on('unhandledRejection', () => {});

async function importer(chemin) {
  const complet = join(dossier, chemin);
  if (!existsSync(complet)) return null;
  try {
    return await import(pathToFileURL(complet).href);
  } catch (erreur) {
    process.stderr.write(`contrat : ${chemin} ne se charge pas (${erreur?.message ?? erreur})\n`);
    return null;
  }
}

// ---- Les règles ------------------------------------------------------------------------------------

const dire = (message) => process.stderr.write(`règles : ${message}\n`);
const estObjet = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const texteRempli = (v) => typeof v === 'string' && v.trim() !== '';

// Les compteurs de la ligne « regles: » et l'ensemble des id des données.
function mesurerDonnees(livrets, donnees) {
  const compte = { donnees: 0, sans_source: 0, sans_texte: 0, doublons: 0, non_precisees: 0 };
  const ids = new Set();
  const sourceValable = (s) => {
    if (!estObjet(s) || typeof s.livret !== 'string' || !Object.hasOwn(livrets, s.livret)) return false;
    const pages = livrets[s.livret]?.pages;
    return Number.isInteger(pages) && Number.isInteger(s.page) && s.page >= 1 && s.page <= pages;
  };
  compte.donnees = donnees.length;
  Array.from(donnees).forEach((donnee, rang) => {
    const d = estObjet(donnee) ? donnee : {};
    const idValable = texteRempli(d.id);
    const nom = idValable ? `« ${d.id} »` : `n° ${rang + 1}`;
    if (!idValable) {
      compte.doublons += 1;
      dire(`donnée ${nom} : sans id`);
    } else if (ids.has(d.id)) {
      compte.doublons += 1;
      dire(`donnée ${nom} : id déjà pris`);
    } else ids.add(d.id);

    const sansSources = d.sources === undefined || d.sources === null || (Array.isArray(d.sources) && d.sources.length === 0);
    let defaut = null;
    if (d.nonPrecise === true) {
      compte.non_precisees += 1;
      if (!sansSources) defaut = 'nonPrecise et sources à la fois';
    } else if (sansSources || !Array.isArray(d.sources)) defaut = 'sans source';
    else if (!Array.from(d.sources).every(sourceValable)) defaut = 'source invalide (livret inconnu ou page hors du livret)';
    if (defaut !== null) {
      compte.sans_source += 1;
      dire(`donnée ${nom} : ${defaut}`);
    }

    const muettes = ['fr', 'en'].filter((langue) => !texteRempli(d.texte?.[langue]));
    if (muettes.length > 0) {
      compte.sans_texte += 1;
      dire(`donnée ${nom} : texte vide ou absent (${muettes.join(', ')})`);
    }
  });
  return { compte, ids };
}

// Appelle une fonction de l'application sur une copie de la combinaison, sans laisser remonter ni une
// exception ni une promesse rejetée.
function appeler(fonction, combinaison) {
  try {
    const valeur = fonction({ ...combinaison });
    if (typeof valeur?.then === 'function') valeur.then(() => {}, () => {});
    return { leve: false, valeur };
  } catch (erreur) {
    return { leve: true, erreur };
  }
}

// Pourquoi une mise en place n'aboutit pas, ou null si elle aboutit.
function defautMiseEnPlace(resultat, ids) {
  if (resultat.leve) return `exception (${resultat.erreur?.message ?? resultat.erreur})`;
  const etapes = resultat.valeur;
  if (!Array.isArray(etapes) || etapes.length === 0) return 'pas une liste d’étapes, ou liste vide';
  const vus = new Set();
  for (const etape of etapes) {
    const id = etape?.id;
    if (typeof id !== 'string' || !ids.has(id)) return `étape inconnue de DONNEES (${String(id)})`;
    if (vus.has(id)) return `étape répétée (${id})`;
    vus.add(id);
  }
  return null;
}

// Les valeurs d'un axe portent-elles un doublon ?
function enDouble(valeurs) {
  const simples = new Set();
  const composees = [];
  for (const v of valeurs) {
    if (v !== null && typeof v === 'object') {
      if (composees.some((x) => isDeepStrictEqual(x, v))) return true;
      composees.push(v);
    } else if (simples.has(v)) return true;
    else simples.add(v);
  }
  return false;
}

// Pourquoi un js/regles.js chargé ne se mesure pas, ou null s'il se mesure.
function defautModule(module) {
  if (!estObjet(module.LIVRETS)) return 'export LIVRETS absent, ou pas un objet';
  if (!Array.isArray(module.DONNEES)) return 'export DONNEES absent, ou pas un tableau';
  if (!estObjet(module.AXES) || Object.keys(module.AXES).length === 0) return 'export AXES absent, ou pas un objet non vide';
  for (const nom of ['permise', 'miseEnPlace']) {
    if (typeof module[nom] !== 'function') return `export ${nom} absent, ou pas une fonction`;
  }
  for (const [nom, valeurs] of Object.entries(module.AXES)) {
    if (!Array.isArray(valeurs)) return `axe « ${nom} » : pas un tableau`;
    if (valeurs.length === 0) return `axe « ${nom} » vide`;
    if (enDouble(valeurs)) return `axe « ${nom} » : une valeur en double`;
  }
  return null;
}

// Pourquoi une combinaison de référence ne porte pas exactement les axes, avec leurs valeurs, ou null.
function horsAxes(combinaison, axes) {
  if (Object.keys(combinaison).length !== axes.length) return 'pas exactement les axes d’AXES';
  for (const [nom, valeurs] of axes) {
    if (!valeurs.some((v) => isDeepStrictEqual(v, combinaison[nom]))) return `axe « ${nom} » : absent, ou valeur hors d’AXES`;
  }
  return null;
}

// Une référence lue : { defaut } si elle n'est pas tenue (null si elle l'est), et son contenu.
function lireReference(fichier, axes, permise, miseEnPlace) {
  let reference;
  try {
    reference = JSON.parse(readFileSync(fichier, 'utf8'));
  } catch {
    return { defaut: 'fichier illisible' };
  }
  if (!estObjet(reference) || !estObjet(reference.combinaison) || typeof reference.permise !== 'boolean') {
    return { defaut: 'fichier mal formé' };
  }
  const inconnu = Object.keys(reference).find((champ) => !['combinaison', 'permise', 'etapes'].includes(champ));
  if (inconnu !== undefined) return { defaut: `fichier mal formé (champ inconnu : ${inconnu})` };
  const { etapes } = reference;
  if (etapes !== undefined && !(reference.permise && Array.isArray(etapes) && etapes.every((e) => typeof e === 'string'))) {
    return { defaut: 'fichier mal formé (etapes)' };
  }
  const ecart = horsAxes(reference.combinaison, axes);
  if (ecart !== null) return { defaut: `fichier mal formé (${ecart})` };
  const reponse = appeler(permise, reference.combinaison);
  if (reponse.leve || reponse.valeur !== reference.permise) return { defaut: `permise() ne rend pas ${reference.permise}` };
  if (etapes === undefined) return { defaut: null, reference };
  const resultat = appeler(miseEnPlace, reference.combinaison);
  if (resultat.leve || !Array.isArray(resultat.valeur)) return { defaut: 'miseEnPlace() ne rend pas de liste' };
  const rendus = Array.from(resultat.valeur, (etape) => etape?.id);
  if (rendus.length !== etapes.length || rendus.some((id, rang) => id !== etapes[rang])) {
    return { defaut: `étapes différentes (rendu : ${rendus.join(', ')})` };
  }
  return { defaut: null, reference };
}

// Ce que permise() a répondu, quand ce n'est ni true ni false.
function nommerReponse(reponse) {
  if (reponse.leve) return `exception : ${reponse.erreur?.message ?? reponse.erreur}`;
  if (typeof reponse.valeur?.then === 'function') return 'une promesse';
  return `rend ${reponse.valeur === null ? 'null' : typeof reponse.valeur}`;
}

// Les compteurs de la ligne « combinaisons: » ; { erreur } au-delà de la limite d'énumération.
function mesurerCombinaisons({ AXES, permise, miseEnPlace }, ids) {
  const axes = Object.entries(AXES);
  const total = axes.reduce((produit, [, valeurs]) => produit * valeurs.length, 1);
  if (total > COMBINAISONS_MAX) {
    return { erreur: `règles : ${total} combinaisons, au-delà de la limite de ${COMBINAISONS_MAX}` };
  }
  const compte = { total, permises: 0, abouties: 0, refusees: 0, indecises: 0, ok: 0, couvertes: 0, valeurs: 0 };
  let exemples = 0;
  const signaler = (quoi, combinaison) => {
    if (exemples >= EXEMPLES_MAX) return;
    exemples += 1;
    dire(`${quoi} : ${JSON.stringify(combinaison)}`);
  };
  for (let numero = 0; numero < total; numero += 1) {
    // Le numéro écrit en base mixte : un rang de valeur par axe, le premier axe variant le moins vite.
    const rangs = [];
    let reste = numero;
    for (let i = axes.length - 1; i >= 0; i -= 1) {
      rangs[i] = reste % axes[i][1].length;
      reste = Math.floor(reste / axes[i][1].length);
    }
    const combinaison = Object.fromEntries(axes.map(([nom, valeurs], i) => [nom, valeurs[rangs[i]]]));
    const reponse = appeler(permise, combinaison);
    if (!reponse.leve && reponse.valeur === true) {
      compte.permises += 1;
      let defaut;
      try {
        defaut = defautMiseEnPlace(appeler(miseEnPlace, combinaison), ids);
      } catch {
        defaut = 'étapes illisibles';
      }
      if (defaut === null) compte.abouties += 1;
      else signaler(`permise non aboutie, ${defaut}`, combinaison);
    } else {
      if (reponse.leve || reponse.valeur !== false) {
        compte.indecises += 1;
        signaler(`permise() indécise (${nommerReponse(reponse)})`, combinaison);
      }
      if (appeler(miseEnPlace, combinaison).leve) compte.refusees += 1;
      else signaler('non permise acceptée', combinaison);
    }
  }

  // Couverture : les valeurs d'axe qu'au moins une référence tenue, permise et portant etapes, prend.
  const couvertes = axes.map(() => new Set());
  for (const fichier of combinaisons) {
    let lue;
    try {
      lue = lireReference(fichier, axes, permise, miseEnPlace);
    } catch {
      lue = { defaut: 'étapes illisibles' };
    }
    if (lue.defaut !== null) {
      dire(`référence ${basename(fichier)} : ${lue.defaut}`);
      continue;
    }
    compte.ok += 1;
    const { reference } = lue;
    if (reference.permise && reference.etapes !== undefined) {
      axes.forEach(([nom, valeurs], i) => {
        couvertes[i].add(valeurs.findIndex((v) => isDeepStrictEqual(v, reference.combinaison[nom])));
      });
    }
  }
  const manquantes = [];
  axes.forEach(([nom, valeurs], i) => {
    compte.valeurs += valeurs.length;
    compte.couvertes += couvertes[i].size;
    valeurs.forEach((v, rang) => { if (!couvertes[i].has(rang)) manquantes.push(`${nom}=${JSON.stringify(v)}`); });
  });
  if (manquantes.length > 0) dire(`couverture : aucune référence avec etapes pour ${manquantes.join(', ')}`);
  return compte;
}

// ---- La lecture du contrat -------------------------------------------------------------------------

const resultat = {
  version: null, cacheName: null, precache: null, schema: null, lues: 0, liens: null,
  regles: null, combinaisons: null, erreur: null,
};

const mVersion = await importer('js/version.js');
if (mVersion && typeof mVersion.VERSION === 'string') resultat.version = mVersion.VERSION;

const mPrecache = await importer('js/precache.js');
if (mPrecache) {
  if (typeof mPrecache.CACHE_NAME === 'string') resultat.cacheName = mPrecache.CACHE_NAME;
  if (Array.isArray(mPrecache.PRECACHE)) resultat.precache = mPrecache.PRECACHE.filter((e) => typeof e === 'string');
}

const mLiens = await importer('js/liens.js');
if (mLiens && mLiens.LIENS !== null && typeof mLiens.LIENS === 'object') {
  resultat.liens = Object.values(mLiens.LIENS).filter((v) => typeof v === 'string');
}

const mSauvegarde = await importer('js/sauvegarde.js');
if (mSauvegarde && Number.isInteger(mSauvegarde.SCHEMA)) resultat.schema = mSauvegarde.SCHEMA;
if (mSauvegarde && typeof mSauvegarde.lire === 'function') {
  for (const fichier of sauvegardes) {
    try {
      await mSauvegarde.lire(JSON.parse(readFileSync(fichier, 'utf8')));
      resultat.lues += 1;
    } catch {
      // illisible : ne compte pas
    }
  }
}

// Des règles présentes mais illisibles arrêtent la mesure : jamais une ligne de zéros.
if (existsSync(join(dossier, 'js/regles.js'))) {
  const mRegles = await importer('js/regles.js');
  const defaut = mRegles === null ? 'js/regles.js ne se charge pas' : defautModule(mRegles);
  if (defaut !== null) resultat.erreur = `règles : ${defaut}`;
  else {
    const { compte, ids } = mesurerDonnees(mRegles.LIVRETS, mRegles.DONNEES);
    const mesure = mesurerCombinaisons(mRegles, ids);
    if (mesure.erreur) resultat.erreur = mesure.erreur;
    else {
      resultat.regles = compte;
      resultat.combinaisons = mesure;
    }
  }
}

// La sortie écrite, on quitte : une minuterie laissée par le code mesuré ne retient pas le processus.
ecrire(`\n${marqueur} ${enJson(resultat)}\n`, () => quitter(0));
