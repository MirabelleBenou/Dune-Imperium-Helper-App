// Lot banc-v1 — l'auto-essai : la preuve que le banc mesure ce qu'il dit.
// Il passe les instruments sur la mini-application d'essai saine, puis sur des copies portant chacune
// un seul défaut planté (D1 à D16), et vérifie que la mesure visée bouge comme attendu, et elle seule.
// D17 et D18 : les liens déclarés de js/liens.js (LIENS) ne comptent pas dans « externes », ailleurs si.
// D19 à D25 : les données de règles et les combinaisons ; D26 : les secrets, sur des dépôts git d'essai.
// K01 et suivants : un contrôle par cause, sans rendu d'écran.
// Usage : node banc/autotest.mjs [--sortie <dossier>]   (captures de l'essai sain ; défaut banc/sorties/autotest)
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { echec, lireArguments } from './lib/args.mjs';
import { empreinteDossier } from './lib/fichiers.mjs';

const BANC = dirname(fileURLToPath(import.meta.url));
let args;
try {
  args = lireArguments(process.argv.slice(2), { sortie: 'valeur' });
} catch (e) {
  echec(`${e.message}\nusage : node banc/autotest.mjs [--sortie <dossier>]`);
}
if (args.positionnels.length !== 0) echec('usage : node banc/autotest.mjs [--sortie <dossier>]');
const sortieSain = args.options.sortie ? resolve(args.options.sortie) : join(BANC, 'sorties', 'autotest');
const CONTROLES = join(BANC, 'essai-controles.json');

const racine = mkdtempSync(join(tmpdir(), 'banc-autotest-'));
let total = 0;
let reussies = 0;

function verifier(id, description, condition, mesure) {
  total += 1;
  if (condition) reussies += 1;
  process.stdout.write(`${condition ? 'ok   ' : 'ECHEC'} ${id} ${description}${mesure !== undefined ? ` [${mesure}]` : ''}\n`);
  return condition;
}

// Une copie neuve de l'essai (et de ses pièces de référence) sous un nom donné.
function copier(nom) {
  const dossier = join(racine, nom);
  cpSync(join(BANC, 'essai'), join(dossier, 'app'), { recursive: true });
  cpSync(join(BANC, 'essai-sauvegardes'), join(dossier, 'sauvegardes'), { recursive: true });
  cpSync(join(BANC, 'essai-combinaisons'), join(dossier, 'combinaisons'), { recursive: true });
  return {
    app: join(dossier, 'app'), sauvegardes: join(dossier, 'sauvegardes'),
    combinaisons: join(dossier, 'combinaisons'), racine: dossier,
  };
}

// Un instrument dont on attend aussi les échecs : le code de sortie et les deux sorties.
function essayer(script, arguments_) {
  const r = spawnSync(process.execPath, [join(BANC, script), ...arguments_], { encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status, sortie: r.stdout ?? '', erreur: r.stderr ?? '' };
}

function lancer(script, arguments_) {
  const r = spawnSync(process.execPath, [join(BANC, script), ...arguments_], { encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${script} a échoué (code ${r.status}) : ${(r.stderr || '').trim()}`);
  return r.stdout;
}

// Une exécution de l'écran avec une variable d'échec de lancement posée pour elle seule.
function ecranAvecEchecs(c, echecs) {
  const r = spawnSync(process.execPath, [join(BANC, 'ecran.mjs'), c.app, CONTROLES, '--sortie', join(c.racine, 'sorties-echecs')],
    { encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, BANC_ECHECS_LANCEMENT: String(echecs) } });
  return { code: r.status, sortie: r.stdout ?? '', erreur: r.stderr ?? '' };
}

const argumentsRituel = (c) => [c.app, '--sauvegardes', c.sauvegardes, '--combinaisons', c.combinaisons];
const rituel = (c) => lancer('rituel.mjs', argumentsRituel(c));
const ecran = (c, sortie) => lancer('ecran.mjs', [c.app, CONTROLES, '--sortie', sortie ?? join(c.racine, 'sorties')]);

const lignesDe = (texte) => texte.split('\n').filter((l) => l !== '');
const cle = (ligne) => ligne.slice(0, ligne.indexOf(':'));
const parLigne = (texte) => Object.fromEntries(lignesDe(texte).map((l) => [cle(l), l]));
const entier = (ligne, champ) => Number(new RegExp(`${champ}=(\\d+)`).exec(ligne)[1]);
// Ajuste de « delta » les champs « nom=entier » d'une ligne.
const ajuster = (ligne, deltas) => Object.entries(deltas).reduce(
  (l, [champ, delta]) => l.replace(new RegExp(`${champ}=(\\d+)`), `${champ}=${entier(l, champ) + delta}`), ligne);

function lireEcran(texte) {
  const lignes = lignesDe(texte);
  const rendus = lignes.filter((l) => !l.startsWith(' ') && !l.startsWith('ecran:')).map((l) => {
    const m = /^(\S+) (\S+) (\S+) (\S+) verifs=(\d+)\/(\d+) console=(\d+) externes=(\d+) debord=(\d+)$/.exec(l);
    return { cas: m[1], largeur: m[2], langue: m[3], theme: m[4], ok: +m[5], n: +m[6], console: +m[7], externes: +m[8], debord: +m[9] };
  });
  const m = /^ecran: rendus=(\d+) verifs=(\d+)\/(\d+) console=(\d+) externes=(\d+) debords=(\d+) horsligne_reel=(\S+)$/.exec(lignes[lignes.length - 1]);
  return {
    rendus, lignes,
    resume: { rendus: +m[1], ok: +m[2], n: +m[3], console: +m[4], externes: +m[5], debords: +m[6], horsligne: m[7] },
  };
}

const lire = (c, chemin) => readFileSync(join(c.app, chemin), 'utf8');
const ecrire = (c, chemin, texte) => { mkdirSync(dirname(join(c.app, chemin)), { recursive: true }); writeFileSync(join(c.app, chemin), texte); };
function remplacer(c, chemin, avant, apres) {
  const texte = lire(c, chemin);
  if (!texte.includes(avant)) throw new Error(`plantation impossible : « ${avant} » absent de ${chemin}`);
  ecrire(c, chemin, texte.replace(avant, apres));
}

try {
  // ---- L'essai sain ------------------------------------------------------------------------------
  const sain = copier('sain');
  const empreinteAvant = empreinteDossier(sain.app);
  const sortieRituel = rituel(sain);
  const lignesSaines = parLigne(sortieRituel);
  const L = lignesSaines;

  verifier('sain', 'rituel : treize lignes', lignesDe(sortieRituel).length === 13, lignesDe(sortieRituel).length);
  verifier('sain', 'caches 0', L.caches === 'caches: 0', L.caches);
  const [, synOk, synTotal] = /^syntaxe: (\d+)\/(\d+)$/.exec(L.syntaxe);
  verifier('sain', 'syntaxe total/total', synOk === synTotal && +synTotal > 0, L.syntaxe);
  const mt = /^tests: (\d+) passed, (\d+) failed$/.exec(L.tests);
  verifier('sain', 'tests : au moins 2 passés, 0 échoué', !!mt && +mt[1] >= 2 && +mt[2] === 0, L.tests);
  const ms = /^sauvegardes: lues=(\d+)\/(\d+) schema=(\S+)$/.exec(L.sauvegardes);
  verifier('sain', 'sauvegardes : toutes lues, au moins une, schema=1', !!ms && ms[1] === ms[2] && +ms[2] >= 1 && ms[3] === '1', L.sauvegardes);
  verifier('sain', 'i18n : manquantes=0 orphelines=0 inconnues=0, au moins 3 clés',
    /manquantes=0 orphelines=0 inconnues=0$/.test(L.i18n) && entier(L.i18n, 'fr') >= 3 && entier(L.i18n, 'en') >= 3, L.i18n);
  verifier('sain', 'regles : sans_source=0 sans_texte=0 doublons=0, au moins 4 données et une non précisée',
    /sans_source=0 sans_texte=0 doublons=0 /.test(L.regles) && entier(L.regles, 'donnees') >= 4 && entier(L.regles, 'non_precisees') >= 1, L.regles);
  const mc = /^combinaisons: total=(\d+) permises=(\d+) abouties=(\d+) refusees=(\d+) indecises=(\d+) reference=(\d+)\/(\d+) couverture=(\d+)\/(\d+)$/.exec(L.combinaisons);
  const [total_, permises, abouties, refusees, indecises, tenues, referencees, couvertes, valeurs] = mc ? mc.slice(1).map(Number) : [];
  verifier('sain', 'combinaisons : indecises=0, couverture complète', indecises === 0 && couvertes === valeurs && valeurs >= 1, L.combinaisons);
  verifier('sain', 'combinaisons : abouties = permises, refusees = total - permises, au moins une de chaque',
    !!mc && abouties === permises && refusees === total_ - permises && permises >= 1 && refusees >= 1, L.combinaisons);
  const pieces = readdirSync(sain.combinaisons).map((f) => JSON.parse(readFileSync(join(sain.combinaisons, f), 'utf8')));
  verifier('sain', 'références : toutes tenues, au moins deux, dont une avec etapes et une non permise',
    !!mc && tenues === referencees && referencees === pieces.length && referencees >= 2
    && pieces.some((x) => x.permise && x.etapes) && pieces.some((x) => x.permise === false), L.combinaisons);
  verifier('sain', 'horsligne : externes=0 manquants=0 en_trop=0',
    entier(L.horsligne, 'externes') === 0 && entier(L.horsligne, 'manquants') === 0 && entier(L.horsligne, 'en_trop') === 0, L.horsligne);
  verifier('sain', 'version : coherente=oui', /coherente=oui$/.test(L.version), L.version);
  verifier('sain', 'changelog : a_completer=0', L.changelog === 'changelog: a_completer=0', L.changelog);

  rmSync(sortieSain, { recursive: true, force: true });
  mkdirSync(sortieSain, { recursive: true });
  const sortieEcran = ecran(sain, sortieSain);
  const e = lireEcran(sortieEcran);
  verifier('sain', 'écran : au moins 32 rendus', e.resume.rendus >= 32 && e.rendus.length === e.resume.rendus, e.resume.rendus);
  verifier('sain', 'écran : toutes les vérifications passées', e.resume.ok === e.resume.n && e.resume.n > 0, `${e.resume.ok}/${e.resume.n}`);
  verifier('sain', 'écran : console=0 externes=0 debords=0',
    e.resume.console === 0 && e.resume.externes === 0 && e.resume.debords === 0, `console=${e.resume.console} externes=${e.resume.externes} debords=${e.resume.debords}`);
  verifier('sain', 'écran : horsligne_reel=ok', e.resume.horsligne === 'ok', e.resume.horsligne);
  const attendues = e.rendus.map((r) => `${r.cas}_${r.largeur}_${r.langue}_${r.theme}.png`);
  const presentes = readdirSync(sortieSain).filter((f) => f.endsWith('.png'));
  verifier('sain', 'écran : une capture par rendu, nommée <cas>_<largeur>_<langue>_<theme>.png',
    presentes.length >= 32 && attendues.every((n) => presentes.includes(n)), `${presentes.length} captures`);
  // La largeur d'une capture PNG se lit dans son en-tête (octets 16 à 19).
  const largeurs = { tablette: 800, paysage: 1280, telephone: 412, etroit: 360 };
  verifier('sain', 'écran : chaque capture a la largeur de sa taille (800, 1280, 412, 360)',
    e.rendus.every((r, i) => readFileSync(join(sortieSain, attendues[i])).readUInt32BE(16) === largeurs[r.largeur]));
  verifier('sain', 'écran : rendus dans l\'ordre cas, largeur, langue, thème',
    e.rendus.map((r) => `${r.cas} ${r.largeur} ${r.langue} ${r.theme}`).join('|') ===
    ['accueil', 'partie'].flatMap((c) => ['tablette', 'paysage', 'telephone', 'etroit'].flatMap((w) => ['fr', 'en'].flatMap((l) => ['jour', 'nuit'].map((t) => `${c} ${w} ${l} ${t}`)))).join('|'));

  // Déterminisme et dossier mesuré intact.
  verifier('sain', 'rituel déterministe (deux exécutions identiques)', rituel(sain) === sortieRituel);
  verifier('sain', 'écran déterministe (lignes de rendu identiques sur deux exécutions)', ecran(sain) === sortieEcran);
  // La relance d'un lancement en échec, simulé par BANC_ECHECS_LANCEMENT (cette exécution seulement).
  {
    const r2 = ecranAvecEchecs(sain, 2);
    const lignesErreur = lignesDe(r2.erreur);
    const mr = /^ecran: relances=(\d+)$/.exec(lignesErreur[lignesErreur.length - 1] ?? '');
    verifier('sain', 'relance : 2 échecs de lancement simulés → sortie identique, relances>=2',
      r2.code === 0 && r2.sortie === sortieEcran && !!mr && +mr[1] >= 2, `code=${r2.code} ${lignesErreur[lignesErreur.length - 1] ?? ''}`);
    const r4 = ecranAvecEchecs(sain, 4);
    verifier('sain', 'relance : 4 échecs de lancement simulés → arrêt',
      r4.code !== 0 && r4.erreur.includes('Chromium ne démarre pas : lancement simulé en échec'), `code=${r4.code}`);
  }
  verifier('sain', 'mesure commune déterministe', lancer('ecart.mjs', [sain.app, sain.app]) === 'ecart: ajoutes=0 modifies=0 retires=0\n');
  verifier('sain', 'dossier mesuré intact (empreinte avant = après rituel et écran)', empreinteDossier(sain.app) === empreinteAvant);

  // ---- Les défauts du rituel (D1 à D10) : la ligne visée bouge, les autres non --------------------
  const defautsRituel = [
    { id: 'D1', cible: 'caches', nom: 'un fichier sous node_modules',
      planter: (c) => ecrire(c, 'node_modules/x/README.md', '# x\n'),
      attendu: (l) => `caches: ${Number(l.slice(8)) + 1}` },
    { id: 'D2', cible: 'syntaxe', nom: 'une erreur de syntaxe dans un .js de l\'application',
      planter: (c) => appendFileSync(join(c.app, 'js/app.js'), '\nconst = ;\n'),
      attendu: (l) => l.replace(/^syntaxe: (\d+)\/(\d+)$/, (_, a, b) => `syntaxe: ${a - 1}/${b}`) },
    { id: 'D3', cible: 'tests', nom: 'un test qui échoue',
      planter: (c) => appendFileSync(join(c.app, 'tests/partie.test.js'), "\ntest('échec planté', () => assert.equal(1, 2));\n"),
      attendu: (l) => l.replace(/^tests: (\d+) passed, (\d+) failed$/, (_, p, f) => `tests: ${p} passed, ${+f + 1} failed`) },
    { id: 'D4', cible: 'sauvegardes', nom: 'une sauvegarde de référence illisible',
      planter: (c) => writeFileSync(join(c.sauvegardes, 'illisible.json'), '{"schema": 99, "combinaison": {}}\n'),
      attendu: (l) => l.replace(/^sauvegardes: lues=(\d+)\/(\d+)/, (_, a, b) => `sauvegardes: lues=${a}/${+b + 1}`) },
    { id: 'D5', cible: 'i18n', nom: 'une clé retirée de en.json',
      planter: (c) => { const o = JSON.parse(lire(c, 'i18n/en.json')); delete o['partie.titre']; ecrire(c, 'i18n/en.json', `${JSON.stringify(o, null, 2)}\n`); },
      attendu: (l) => ajuster(l, { en: -1, manquantes: 1 }) },
    { id: 'D6', cible: 'i18n', nom: 'une clé utilisée dans le HTML et définie nulle part',
      planter: (c) => remplacer(c, 'index.html', '<main id="ecran"></main>', '<main id="ecran"></main>\n  <span data-i18n="inconnue.cle"></span>'),
      attendu: (l) => ajuster(l, { inconnues: 1 }) },
    { id: 'D7', cible: 'horsligne', nom: 'une URL https:// dans une feuille de style',
      planter: (c) => appendFileSync(join(c.app, 'css/style.css'), '\n.plante { background: url("https://exemple.invalid/fond.png"); }\n'),
      attendu: (l) => ajuster(l, { externes: 1 }) },
    { id: 'D8', cible: 'horsligne', nom: 'un fichier servi retiré de PRECACHE',
      planter: (c) => remplacer(c, 'js/precache.js', "  'css/style.css',\n", ''),
      attendu: (l) => ajuster(l, { precache: -1, manquants: 1 }) },
    { id: 'D9', cible: 'version', nom: 'VERSION changée sans le CHANGELOG',
      planter: (c) => remplacer(c, 'js/version.js', '"v0.0"', '"v0.1"'),
      attendu: () => 'version: code=v0.1 changelog=v0.0 cache=dih-v0.1 coherente=non' },
    { id: 'D10', cible: 'changelog', nom: 'à compléter ajouté au CHANGELOG',
      planter: (c) => appendFileSync(join(c.app, 'CHANGELOG.md'), '\n- Une ligne à compléter.\n'),
      attendu: (l) => ajuster(l, { a_completer: 1 }) },
    { id: 'D19', cible: 'regles', nom: 'une donnée sans sources ni nonPrecise',
      planter: (c) => remplacer(c, 'js/regles.js', "    sources: [{ livret: 'verger', page: 4 }],\n", ''),
      attendu: (l) => ajuster(l, { sans_source: 1 }) },
    { id: 'D20', cible: 'regles', nom: 'une page au-delà du livret',
      planter: (c) => remplacer(c, 'js/regles.js', "{ livret: 'brumes', page: 1 }", "{ livret: 'brumes', page: 5 }"),
      attendu: (l) => ajuster(l, { sans_source: 1 }) },
    { id: 'D21', cible: 'regles', nom: 'un texte anglais vide',
      planter: (c) => remplacer(c, 'js/regles.js', "en: 'Each player takes a basket.'", "en: '  '"),
      attendu: (l) => ajuster(l, { sans_texte: 1 }) },
    { id: 'D22', cible: 'regles', nom: 'une donnée ajoutée avec un id déjà pris',
      planter: (c) => appendFileSync(join(c.app, 'js/regles.js'), "\nDONNEES.push({ id: 'paniers', texte: { fr: 'Encore.', en: 'Again.' }, nonPrecise: false, sources: [{ livret: 'verger', page: 6 }] });\n"),
      attendu: (l) => ajuster(l, { donnees: 1, doublons: 1 }) },
    { id: 'D23', cible: 'combinaisons', nom: 'une combinaison permise dont la mise en place échoue',
      planter: (c) => remplacer(c, 'js/regles.js', "throw new Error('combinaison non permise');\n",
        "throw new Error('combinaison non permise');\n  if (c.boite === 'verger' && c.brumes && c.joueurs === 4) throw new Error('plantée');\n"),
      attendu: (l) => ajuster(l, { abouties: -1 }) },
    { id: 'D24', cible: 'combinaisons', nom: 'une combinaison non permise que miseEnPlace() accepte',
      planter: (c) => remplacer(c, 'js/regles.js', 'if (!permise(c)) throw', "if (!permise(c) && !(c.brumes && c.joueurs === 4)) throw"),
      attendu: (l) => ajuster(l, { refusees: -1 }) },
  ];
  const LIBRES = new Set(['fichiers', 'poids', 'empreinte']);
  for (const d of defautsRituel) {
    const c = copier(d.id);
    d.planter(c);
    const mesure = parLigne(rituel(c));
    const attendue = d.attendu(lignesSaines[d.cible]);
    verifier(d.id, `${d.nom} : ${d.cible}`, mesure[d.cible] === attendue, `${lignesSaines[d.cible]} -> ${mesure[d.cible]}`);
    const autres = Object.keys(lignesSaines).filter((k) => k !== d.cible && !LIBRES.has(k));
    const bougees = autres.filter((k) => mesure[k] !== lignesSaines[k]);
    verifier(d.id, 'seule cette ligne a bougé (hors fichiers, poids, empreinte)', bougees.length === 0, bougees.length === 0 ? 'aucune autre' : bougees.join(', '));
  }

  // ---- Les défauts de l'écran (D11 à D15) -----------------------------------------------------------
  const ajouterAApp = (c, code) => appendFileSync(join(c.app, 'js/app.js'), `\n${code}\n`);
  const rendusDuCas = (r, cas) => r.rendus.filter((x) => x.cas === cas);
  const defautsEcran = [
    { id: 'D11', nom: 'un élément de 2000 px de large sur l\'écran du cas « partie »',
      planter: (c) => ajouterAApp(c, "if (location.hash === '#/partie') { const large = document.createElement('div'); large.style.width = '2000px'; large.style.height = '10px'; document.body.append(large); }"),
      juger: (r) => {
        const partie = rendusDuCas(r, 'partie');
        verifier('D11', 'débords = rendus du cas', r.resume.debords === partie.length && partie.every((x) => x.debord > 0), `debords=${r.resume.debords} pour ${partie.length} rendus`);
        verifier('D11', 'les autres mesures sont saines',
          r.resume.ok === r.resume.n && r.resume.console === 0 && r.resume.externes === 0 && r.resume.horsligne === 'ok' && rendusDuCas(r, 'accueil').every((x) => x.debord === 0));
      } },
    { id: 'D12', nom: 'une erreur écrite en console au démarrage',
      planter: (c) => ajouterAApp(c, "console.error('erreur plantée par l\\'auto-essai');"),
      juger: (r) => {
        verifier('D12', 'console = nombre de rendus', r.resume.console === r.resume.rendus, `console=${r.resume.console} pour ${r.resume.rendus} rendus`);
        verifier('D12', 'les autres mesures sont saines',
          r.resume.ok === r.resume.n && r.resume.externes === 0 && r.resume.debords === 0 && r.resume.horsligne === 'ok');
      } },
    { id: 'D13', nom: 'une image chargée depuis un hôte extérieur',
      planter: (c) => ajouterAApp(c, "document.body.append(Object.assign(new Image(), { src: 'https://exemple.invalid/x.png', alt: '' }));"),
      juger: (r) => {
        verifier('D13', 'externes >= nombre de rendus', r.resume.externes >= r.resume.rendus, `externes=${r.resume.externes} pour ${r.resume.rendus} rendus`);
        verifier('D13', 'les autres mesures sont saines (la console peut signaler l\'échec du chargement)',
          r.resume.ok === r.resume.n && r.resume.debords === 0 && r.resume.horsligne === 'ok');
      } },
    { id: 'D14', nom: 'le service worker non enregistré',
      planter: (c) => remplacer(c, 'js/app.js', "navigator.serviceWorker.register('sw.js', { type: 'module' });", '/* service worker non enregistré */'),
      juger: (r) => {
        verifier('D14', 'horsligne_reel=sans-sw', r.resume.horsligne === 'sans-sw', r.resume.horsligne);
        verifier('D14', 'les autres mesures sont saines',
          r.resume.ok === r.resume.n && r.resume.console === 0 && r.resume.externes === 0 && r.resume.debords === 0);
      } },
    { id: 'D15', nom: 'un texte de l\'écran changé en FR',
      planter: (c) => remplacer(c, 'i18n/fr.json', '"Essai du banc"', '"Essai du banc (modifié)"'),
      juger: (r) => {
        const ratees = r.rendus.filter((x) => x.ok !== x.n);
        verifier('D15', 'vérifications ratées sur des rendus FR, et eux seuls',
          ratees.length > 0 && ratees.every((x) => x.langue === 'fr') && r.rendus.filter((x) => x.langue === 'en').every((x) => x.ok === x.n),
          `${ratees.length} rendus ratés, tous FR : ${ratees.every((x) => x.langue === 'fr')}`);
        verifier('D15', 'les autres mesures sont saines',
          r.resume.console === 0 && r.resume.externes === 0 && r.resume.debords === 0 && r.resume.horsligne === 'ok');
      } },
  ];
  for (const d of defautsEcran) {
    const c = copier(d.id);
    d.planter(c);
    d.juger(lireEcran(ecran(c)));
  }

  // ---- D17 et D18 : les liens déclarés (js/liens.js) ---------------------------------------------------
  // La référence : l'essai muni d'un js/liens.js à LIENS vide, déclaré dans PRECACHE ; D17 et D18 s'y comparent,
  // pour que seul le défaut planté puisse faire bouger une ligne.
  {
    const ADRESSE = 'https://exemple.invalid/fiche/';
    const avecLiens = (nom, liens) => {
      const c = copier(nom);
      ecrire(c, 'js/liens.js', `// Lien déclaré planté par l'auto-essai.\nexport const LIENS = ${liens};\n`);
      remplacer(c, 'js/precache.js', "  'js/i18n.js',\n", "  'js/i18n.js',\n  'js/liens.js',\n");
      return c;
    };
    const reference = parLigne(rituel(avecLiens('liens-reference', '{}')));
    verifier('D17', 'référence : l\'essai avec un js/liens.js à LIENS vide, horsligne à zéro',
      entier(reference.horsligne, 'externes') === 0 && entier(reference.horsligne, 'manquants') === 0 && entier(reference.horsligne, 'en_trop') === 0,
      reference.horsligne);
    const LIBRES_LIENS = new Set(['fichiers', 'poids', 'empreinte']);
    const autresBougees = (mesure, cible) => Object.keys(reference)
      .filter((k) => k !== cible && !LIBRES_LIENS.has(k) && mesure[k] !== reference[k]);

    const c17 = avecLiens('D17', `{ fiche: '${ADRESSE}' }`);
    const m17 = parLigne(rituel(c17));
    verifier('D17', 'une adresse ajoutée à LIENS dans js/liens.js : horsligne inchangé (externes reste à 0)',
      m17.horsligne === reference.horsligne && entier(m17.horsligne, 'externes') === 0, `${reference.horsligne} -> ${m17.horsligne}`);
    const b17 = autresBougees(m17, 'horsligne');
    verifier('D17', 'aucune autre ligne n\'a bougé (hors fichiers, poids, empreinte)', b17.length === 0, b17.length === 0 ? 'aucune autre' : b17.join(', '));

    const c18 = avecLiens('D18', `{ fiche: '${ADRESSE}' }`);
    appendFileSync(join(c18.app, 'js/app.js'), `\n// ${ADRESSE}\n`);
    const m18 = parLigne(rituel(c18));
    const attendue18 = ajuster(reference.horsligne, { externes: 1 });
    verifier('D18', 'la même adresse écrite dans un autre fichier : externes +1', m18.horsligne === attendue18, `${reference.horsligne} -> ${m18.horsligne}`);
    const b18 = autresBougees(m18, 'horsligne');
    verifier('D18', 'seule cette ligne a bougé (hors fichiers, poids, empreinte)', b18.length === 0, b18.length === 0 ? 'aucune autre' : b18.join(', '));
  }

  // ---- D16 : la mesure commune ---------------------------------------------------------------------
  {
    const c = copier('D16');
    ecrire(c, 'ajout.txt', 'fichier ajouté\n');
    appendFileSync(join(c.app, 'CHANGELOG.md'), '\n- Ligne modifiée.\n');
    rmSync(join(c.app, 'manifest.webmanifest'));
    const mesure = lancer('ecart.mjs', [sain.app, c.app]);
    verifier('D16', 'un ajouté, un modifié, un retiré : lignes A, M, D justes et résumé',
      mesure === 'M CHANGELOG.md\nA ajout.txt\nD manifest.webmanifest\necart: ajoutes=1 modifies=1 retires=1\n', mesure.trim().split('\n').join(' | '));
  }
  // ---- D25 : une référence fausse -------------------------------------------------------------------
  {
    const c = copier('D25');
    const juste = JSON.parse(readFileSync(join(c.combinaisons, 'verger-brumes-a-deux.json'), 'utf8'));
    writeFileSync(join(c.combinaisons, 'ordre-inverse.json'), JSON.stringify({ ...juste, etapes: [...juste.etapes].reverse() }));
    const mesure = parLigne(rituel(c));
    const attendue = lignesSaines.combinaisons.replace(/reference=(\d+)\/(\d+)/, (_, a, b) => `reference=${a}/${+b + 1}`);
    verifier('D25', 'une référence à l\'ordre inversé : reference total +1, tenues inchangées',
      mesure.combinaisons === attendue, `${lignesSaines.combinaisons} -> ${mesure.combinaisons}`);
    const bougees = Object.keys(lignesSaines).filter((k) => k !== 'combinaisons' && mesure[k] !== lignesSaines[k]);
    verifier('D25', 'seule cette ligne a bougé', bougees.length === 0, bougees.length === 0 ? 'aucune autre' : bougees.join(', '));
  }

  // ---- D26 : les secrets, sur des dépôts git d'essai -------------------------------------------------
  const envGit = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
  const gitDans = (dossier, ...arguments_) => {
    const r = spawnSync('git', ['-C', dossier, '-c', 'user.name=Essai', '-c', 'user.email=essai@exemple.invalid',
      '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...arguments_], { encoding: 'utf8', env: envGit });
    if (r.status !== 0) throw new Error(`git ${arguments_[0]} : ${(r.stderr || '').trim()}`);
    return r.stdout.trim();
  };
  // Un commit : les fichiers donnés (null = retiré), puis le message.
  const commettre = (dossier, fichiers, message) => {
    for (const [chemin, contenu] of Object.entries(fichiers)) {
      if (contenu === null) rmSync(join(dossier, chemin));
      else writeFileSync(join(dossier, chemin), contenu);
    }
    gitDans(dossier, 'add', '-A');
    gitDans(dossier, 'commit', '--quiet', '--allow-empty', '-m', message);
    return gitDans(dossier, 'rev-parse', 'HEAD');
  };
  const depot = (nom) => {
    const dossier = join(racine, nom);
    mkdirSync(dossier);
    gitDans(dossier, 'init', '--quiet', '--initial-branch=main');
    return { dossier, base: commettre(dossier, { 'notes.txt': 'Première ligne.\n' }, 'Base') };
  };
  const secrets = (dossier, base, ...options) => essayer('secrets.mjs', [dossier, base, ...options]);
  const compte = (r, champ) => entier(r.sortie, champ);
  const code2 = (r, raison) => r.code === 2 && r.sortie === '' && r.erreur.includes(raison);

  // Les faux secrets s'assemblent ici : aucun n'est écrit entier dans un fichier du banc.
  const coller = (...morceaux) => morceaux.join('');
  const V = coller('a1B2', 'c3D4', 'e5F6', 'g7H8', 'i9J0');
  const faux = {
    'clé AWS': coller('AK', 'IA', 'Z'.repeat(16)),
    'jeton GitHub': coller('gh', 'p_', 'a1'.repeat(18)),
    'jeton GitLab': coller('glp', 'at-', 'b2'.repeat(10)),
    'clé Anthropic': coller('sk', '-ant-', 'b2'.repeat(20)),
    'clé OpenAI': coller('sk', '-proj-', 'c3'.repeat(20)),
    'clé Google': coller('AI', 'za', 'd'.repeat(35)),
    'jeton Slack': coller('xo', 'xb-', '1234567890-abcdef'),
    'clé privée PEM': coller('-----BEGIN ', 'RSA PRIVATE', ' KEY-----'),
    'jeton Bearer': coller('Bear', 'er ', V),
    'identifiants dans une adresse': coller('https:', '//nom:', V, '@hote/'),
    'mot de passe, secret, jeton ou clé d’API affecté': coller('pass', 'word = "', V, '"'),
  };
  const discret = (r) => [...Object.values(faux), V].every((v) => !r.erreur.includes(v) && !r.sortie.includes(v));
  {
    const sainGit = depot('git-sain');
    commettre(sainGit.dossier, { 'notes.txt': 'Première ligne.\nSeconde ligne.\n' }, 'Ajout');
    const avantGit = empreinteDossier(sainGit.dossier);
    const s = secrets(sainGit.dossier, sainGit.base);
    verifier('D26', 'dépôt sain : secrets=0 (diff net, commit et message lus)',
      s.code === 0 && s.sortie === 'secrets: commits=1 lignes=3 secrets=0 motif=sans\n', s.sortie.trim());
    verifier('D26', 'le clone n\'est pas modifié', empreinteDossier(sainGit.dossier) === avantGit);

    const ajoute = depot('git-ajoute');
    const sha1 = commettre(ajoute.dossier, { 'reglage.txt': `${faux['mot de passe, secret, jeton ou clé d’API affecté']}\n` }, 'Réglage');
    const a = secrets(ajoute.dossier, ajoute.base);
    verifier('D26', 'un secret ajouté : secrets >= 1, dit par le diff et le commit, sans la valeur',
      a.code === 0 && compte(a, 'secrets') >= 1 && a.erreur.includes('alerte : diff reglage.txt : ')
      && a.erreur.includes(`alerte : ${sha1.slice(0, 7)} reglage.txt : `) && discret(a), a.sortie.trim());

    const retire = depot('git-retire');
    const sha2 = commettre(retire.dossier, { 'reglage.txt': `${faux['clé AWS']}\n` }, 'Réglage');
    commettre(retire.dossier, { 'reglage.txt': null }, 'Retrait');
    const b = secrets(retire.dossier, retire.base);
    verifier('D26', 'un secret ajouté puis retiré : secrets >= 1, par le commit seul',
      b.code === 0 && compte(b, 'secrets') >= 1 && b.erreur.includes(`alerte : ${sha2.slice(0, 7)} reglage.txt : clé AWS`)
      && !b.erreur.includes('alerte : diff') && discret(b), b.sortie.trim());

    const message = depot('git-message');
    commettre(message.dossier, {}, `Réglage\n\n${faux['jeton GitHub']}`);
    const m = secrets(message.dossier, message.base);
    verifier('D26', 'un secret dans un message de commit : secrets >= 1',
      m.code === 0 && compte(m, 'secrets') >= 1 && m.erreur.includes('alerte : message ') && discret(m), m.sortie.trim());

    const avecMotif = depot('git-motif');
    commettre(avecMotif.dossier, { 'notes.txt': 'Première ligne.\nUn zanzibar.\n' }, 'Ajout');
    const oui = secrets(avecMotif.dossier, avecMotif.base, '--motif', 'zanzibar');
    const casse = secrets(avecMotif.dossier, avecMotif.base, '--motif', 'Zanzibar');
    verifier('D26', 'un --motif présent : motif >= 1, sensible à la casse, secrets=0',
      compte(oui, 'motif') >= 1 && compte(casse, 'motif') === 0 && compte(oui, 'secrets') === 0 && !oui.erreur.includes('zanzibar'),
      `${oui.sortie.trim()} | autre casse ${casse.sortie.trim()}`);

    const inconnue = secrets(sainGit.dossier, '0123456789012345678901234567890123456789');
    verifier('D26', 'une base inconnue : code 2', code2(inconnue, 'base inconnue'), `code=${inconnue.code}`);
    const aparte = depot('git-aparte');
    gitDans(aparte.dossier, 'switch', '--quiet', '-c', 'autre');
    const autre = commettre(aparte.dossier, { 'autre.txt': 'x\n' }, 'Autre');
    gitDans(aparte.dossier, 'switch', '--quiet', 'main');
    const non = secrets(aparte.dossier, autre);
    verifier('D26', 'une base qui n\'est pas un ancêtre : code 2', code2(non, 'pas un ancêtre'), `code=${non.code}`);
    const horsDepot = secrets(join(racine, 'sain', 'app'), sainGit.base);
    const expression = secrets(sainGit.dossier, sainGit.base, '--motif', '(');
    verifier('D26', 'un dossier qui n\'est pas un dépôt, ou une expression invalide : code 2',
      horsDepot.code === 2 && horsDepot.sortie === '' && code2(expression, 'expression invalide'),
      `codes=${horsDepot.code},${expression.code}`);

    // Un clone peu profond : son commit de tête, sans parents connus, n'est pas relu comme un ajout de tout.
    const peu = join(racine, 'git-peu-profond');
    gitDans(racine, 'clone', '--quiet', '--depth', '1', `file://${sainGit.dossier}`, peu);
    const tete = gitDans(peu, 'rev-parse', 'HEAD');
    const rien = secrets(peu, tete);
    commettre(peu, { 'plus.txt': 'Une ligne.\n' }, 'Plus');
    const une = secrets(peu, tete);
    verifier('D26', 'clone peu profond : le commit de tête n\'est pas relu, seuls les commits suivants le sont',
      rien.sortie === 'secrets: commits=0 lignes=0 secrets=0 motif=sans\n' && une.sortie === 'secrets: commits=1 lignes=5 secrets=0 motif=sans\n',
      `${rien.sortie.trim()} | ${une.sortie.trim()}`);

    // Un commit à lire dont les parents manquent (fusion d'une branche tronquée) : refus, pas de relecture.
    const tronque = depot('git-tronque');
    const b1 = commettre(tronque.dossier, { 'un.txt': '1\n' }, 'Un');
    gitDans(tronque.dossier, 'switch', '--quiet', '-c', 'cote', tronque.base);
    const cote = commettre(tronque.dossier, { 'cote.txt': '2\n' }, 'Côté');
    gitDans(tronque.dossier, 'switch', '--quiet', 'main');
    gitDans(tronque.dossier, 'merge', '--quiet', '--no-ff', '-m', 'Fusion', 'cote');
    writeFileSync(join(tronque.dossier, '.git', 'shallow'), `${cote}\n`);
    const t2 = secrets(tronque.dossier, b1);
    verifier('D26', 'un commit à lire aux parents manquants : code 2', code2(t2, 'historique tronqué'), `code=${t2.code}`);
  }

  // ---- Les causes des règles : une copie neuve par cause, la ligne visée entière est comparée --------
  {
    const cause = (id, nom, planter, cible, attendue, environnement) => {
      const c = copier(id);
      planter(c);
      const r = spawnSync(process.execPath, [join(BANC, 'rituel.mjs'), ...argumentsRituel(c)],
        { encoding: 'utf8', timeout: 600000, env: { ...process.env, ...environnement } });
      const mesure = parLigne(r.stdout ?? '')[cible];
      verifier(id, nom, r.status === 0 && mesure === attendue(lignesSaines[cible]), mesure ?? `code=${r.status}`);
      return r.stderr ?? '';
    };
    const regles = (avant, apres) => (c) => remplacer(c, 'js/regles.js', avant, apres);
    const ajouter = (code) => (c) => appendFileSync(join(c.app, 'js/regles.js'), `\n${code}\n`);
    const PANIERS = "sources: [{ livret: 'verger', page: 4 }],";
    const UNE_SOURCE_FAUSSE = (l) => ajuster(l, { sans_source: 1 });

    cause('K01', 'livret inconnu', regles("{ livret: 'verger', page: 4 }", "{ livret: 'inconnu', page: 4 }"), 'regles', UNE_SOURCE_FAUSSE);
    cause('K02', 'page 0', regles("{ livret: 'verger', page: 4 }", "{ livret: 'verger', page: 0 }"), 'regles', UNE_SOURCE_FAUSSE);
    cause('K03', 'page non entière', regles("{ livret: 'verger', page: 4 }", "{ livret: 'verger', page: 2.5 }"), 'regles', UNE_SOURCE_FAUSSE);
    cause('K04', 'une source fausse parmi deux',
      regles(PANIERS, "sources: [{ livret: 'verger', page: 4 }, { livret: 'verger', page: 99 }],"), 'regles', UNE_SOURCE_FAUSSE);
    cause('K05', 'sources: []', regles(PANIERS, 'sources: [],'), 'regles', UNE_SOURCE_FAUSSE);
    cause('K06', 'texte fr vide', regles("fr: 'Chaque joueur prend un panier.'", "fr: ''"), 'regles', (l) => ajuster(l, { sans_texte: 1 }));
    cause('K07', 'données contradictoires : nonPrecise et des sources',
      regles('nonPrecise: true,', "nonPrecise: true,\n    sources: [{ livret: 'verger', page: 1 }],"), 'regles', UNE_SOURCE_FAUSSE);
    cause('K08', 'une donnée sans id', ajouter("DONNEES.push({ texte: { fr: 'Sans nom.', en: 'No name.' }, nonPrecise: true });"),
      'regles', (l) => ajuster(l, { donnees: 1, doublons: 1, non_precisees: 1 }));
    cause('K09', 'nonPrecise avec sources: [] reste admise', regles('nonPrecise: true,', 'nonPrecise: true,\n    sources: [],'), 'regles', (l) => l);

    // La combinaison plantée (verger, brumes, 4 joueurs) n'est prise par aucune référence ni aucun test.
    const SUR = "if (c.boite === 'verger' && c.brumes && c.joueurs === 4)";
    const LISTE = "  const ids = [`plateau-${c.boite}`, 'paniers'];\n";
    const miseEnPlaceRend = (quoi) => regles(LISTE, `  ${SUR} return ${quoi};\n${LISTE}`);
    const permiseFait = (quoi) => regles('export function permise(c) {\n', `export function permise(c) {\n  ${SUR} ${quoi};\n`);
    const NON_ABOUTIE = (l) => ajuster(l, { abouties: -1 });
    cause('K10', 'une étape inconnue de DONNEES', miseEnPlaceRend("[{ id: 'inconnue' }]"), 'combinaisons', NON_ABOUTIE);
    cause('K11', 'une étape répétée', miseEnPlaceRend('[DONNEES[2], DONNEES[2]]'), 'combinaisons', NON_ABOUTIE);
    cause('K12', 'une liste d\'étapes vide', miseEnPlaceRend('[]'), 'combinaisons', NON_ABOUTIE);
    cause('K13', 'des étapes rendues dans autre chose qu\'un tableau', miseEnPlaceRend('new Set([DONNEES[2]])'), 'combinaisons', NON_ABOUTIE);
    // Indécise : non permise ; miseEnPlace() la refuse seulement si permise() l'y conduit.
    const INDECISE = (refusees) => (l) => ajuster(l, { permises: -1, abouties: -1, indecises: 1, refusees });
    cause('K14', 'permise() rend une valeur vraie autre que true', permiseFait('return 1'), 'combinaisons', INDECISE(0));
    cause('K15', 'permise() lève', permiseFait("throw new Error('plantée')"), 'combinaisons', INDECISE(1));
    cause('K16', 'permise() ne rend rien', permiseFait('return'), 'combinaisons', INDECISE(1));
    cause('K17', 'permise() rend une promesse rejetée', permiseFait("return Promise.reject(new Error('plantée'))"), 'combinaisons', INDECISE(0));

    // Références : un fichier fautif de plus compte dans le total, pas dans les tenues.
    const UNE_DE_PLUS = (l) => l.replace(/reference=(\d+)\/(\d+)/, (_, a, b) => `reference=${a}/${+b + 1}`);
    const reference = (contenu) => (c) => writeFileSync(join(c.combinaisons, 'plantee.json'),
      typeof contenu === 'string' ? contenu : JSON.stringify(contenu));
    // Un permise() qui ne contrôle pas les valeurs : sans le contrôle des axes, la référence serait tenue.
    const laxiste = (contenu) => (c) => {
      regles(`  return AXES.boite.includes(c.boite) && AXES.brumes.includes(c.brumes) && AXES.joueurs.includes(c.joueurs)
    && !(c.brumes && c.boite === 'riviere');`, "  return !(c.brumes && c.boite === 'riviere');")(c);
      reference(contenu)(c);
    };
    const NON_PERMISE = { boite: 'riviere', brumes: true, joueurs: 3 };
    cause('K20', 'une référence illisible', reference('{'), 'combinaisons', UNE_DE_PLUS);
    cause('K21', 'référence permise, valeur hors d\'AXES',
      laxiste({ combinaison: { boite: 'verger', brumes: false, joueurs: 5 }, permise: true }), 'combinaisons', UNE_DE_PLUS);
    cause('K22', 'référence non permise, valeur hors d\'AXES',
      laxiste({ combinaison: { ...NON_PERMISE, joueurs: 5 }, permise: false }), 'combinaisons', UNE_DE_PLUS);
    cause('K23', 'référence à la combinaison incomplète',
      reference({ combinaison: { boite: 'riviere', brumes: true }, permise: false }), 'combinaisons', UNE_DE_PLUS);
    cause('K24', 'référence avec un axe en trop, inexistant',
      reference({ combinaison: { ...NON_PERMISE, saison: 'été' }, permise: false }), 'combinaisons', UNE_DE_PLUS);
    cause('K25', 'référence avec un axe inexistant à la place d\'un autre',
      reference({ combinaison: { boite: 'riviere', brumes: true, saison: 'été' }, permise: false }), 'combinaisons', UNE_DE_PLUS);
    cause('K26', 'référence avec un champ inconnu',
      reference({ combinaison: NON_PERMISE, permise: false, note: 'x' }), 'combinaisons', UNE_DE_PLUS);
    cause('K27', 'référence à qui manque la dernière étape', reference({
      combinaison: { boite: 'riviere', brumes: false, joueurs: 3 }, permise: true, etapes: ['plateau-riviere', 'paniers'],
    }), 'combinaisons', UNE_DE_PLUS);
    cause('K28', 'mise en place à qui manque la dernière étape d\'une référence',
      regles('  return ids.map(', `  if (c.boite === 'verger' && c.brumes && c.joueurs === 2) ids.pop();\n  return ids.map(`),
      'combinaisons', (l) => l.replace('reference=4/4', 'reference=3/4').replace('couverture=7/7', 'couverture=5/7'));
    cause('K29', 'référence qui contredit permise()',
      reference({ combinaison: NON_PERMISE, permise: true }), 'combinaisons', UNE_DE_PLUS);

    const QUATRE = 'verger-a-quatre.json';
    const retoucher = (changer) => (c) => {
      const piece = JSON.parse(readFileSync(join(c.combinaisons, QUATRE), 'utf8'));
      changer(piece);
      writeFileSync(join(c.combinaisons, QUATRE), JSON.stringify(piece));
    };
    const dite = cause('K30', 'couverture incomplète : la valeur que nulle référence ne prend est nommée',
      (c) => rmSync(join(c.combinaisons, QUATRE)), 'combinaisons',
      (l) => l.replace('reference=4/4', 'reference=3/3').replace('couverture=7/7', 'couverture=6/7'));
    verifier('K30', 'la valeur non couverte est sur la sortie d\'erreur', dite.includes('aucune référence avec etapes pour joueurs=4'));
    cause('K31', 'une référence non tenue ne couvre rien', retoucher((x) => { x.etapes.reverse(); }), 'combinaisons',
      (l) => l.replace('reference=4/4', 'reference=3/4').replace('couverture=7/7', 'couverture=6/7'));
    cause('K32', 'une référence sans etapes ne couvre rien', retoucher((x) => { delete x.etapes; }), 'combinaisons',
      (l) => l.replace('couverture=7/7', 'couverture=6/7'));

    // Règles présentes mais illisibles : code 2 avec la raison, jamais une ligne.
    const illisible = (id, nom, planter, raison) => {
      const c = copier(id);
      planter(c);
      const r = essayer('rituel.mjs', argumentsRituel(c));
      // La raison est lue sur la ligne d'erreur de l'instrument, pas dans un avertissement ou une trace.
      const dite = r.erreur.split('\n').find((l) => l.startsWith('erreur : règles : ')) ?? '';
      verifier(id, `${nom} : code 2, avec la raison`, r.code === 2 && r.sortie === '' && dite.includes(raison), `code=${r.code} ${dite}`);
    };
    illisible('K40', 'js/regles.js qui ne se charge pas', ajouter('const = ;'), 'ne se charge pas');
    illisible('K41', 'export LIVRETS manquant', regles('export const LIVRETS', 'const LIVRETS'), 'export LIVRETS');
    illisible('K42', 'export DONNEES manquant', regles('export const DONNEES', 'const DONNEES'), 'export DONNEES');
    illisible('K43', 'export AXES manquant', regles('export const AXES', 'const AXES'), 'export AXES');
    illisible('K44', 'export permise manquant', regles('export function permise(', 'function permise('), 'export permise');
    illisible('K45', 'export miseEnPlace manquant', regles('export function miseEnPlace(', 'function miseEnPlace('), 'export miseEnPlace');
    illisible('K46', 'LIVRETS pas un objet', regles('export const LIVRETS = {', 'export const LIVRETS = 3 || {'), 'export LIVRETS');
    illisible('K47', 'DONNEES pas un tableau', regles('export const DONNEES = [', 'export const DONNEES = {} || ['), 'export DONNEES');
    illisible('K48', 'AXES objet vide', regles('export const AXES = {', 'export const AXES = {} || {'), 'export AXES');
    illisible('K49', 'AXES pas un objet', regles('export const AXES = {', 'export const AXES = 1 || {'), 'export AXES');
    illisible('K50', 'un axe qui n\'est pas un tableau', regles("boite: ['verger', 'riviere'],", "boite: 'verger',"), 'pas un tableau');
    illisible('K51', 'un axe vide', regles("boite: ['verger', 'riviere'],", 'boite: [],'), '« boite » vide');
    illisible('K52', 'une valeur en double dans un axe', regles('joueurs: [2, 3, 4],', 'joueurs: [2, 3, 3],'), 'en double');
    illisible('K53', 'plus de 200000 combinaisons',
      regles('joueurs: [2, 3, 4],', 'joueurs: Array.from({ length: 60000 }, (_, i) => i),'), '240000 combinaisons');
    const absentes = copier('K54');
    rmSync(join(absentes.app, 'js/regles.js'));
    const essai = essayer('rituel.mjs', argumentsRituel(absentes));
    const sansModule = parLigne(essai.sortie);
    verifier('K54', 'sans js/regles.js : regles et combinaisons absentes',
      essai.code === 0 && sansModule.regles === 'regles: absentes' && sansModule.combinaisons === 'combinaisons: absentes',
      `code=${essai.code} ${sansModule.regles} | ${sansModule.combinaisons}`);

    // Le code mesuré : ni l'environnement de la session, ni le moyen de parler à la place de la mesure.
    const SESSION = { DIH_ESSAI_ENV: '1' };
    cause('K60', 'une variable posée au lancement n\'est pas vue par la lecture du contrat',
      ajouter('if (process.env.DIH_ESSAI_ENV !== undefined) DONNEES.push({});'), 'regles', (l) => l, SESSION);
    cause('K61', 'une variable posée au lancement n\'est pas vue par les tests',
      (c) => appendFileSync(join(c.app, 'tests/partie.test.js'),
        "\ntest('environnement', () => assert.equal(process.env.DIH_ESSAI_ENV, undefined));\n"),
      'tests', (l) => l.replace(/^tests: (\d+) passed/, (_, n) => `tests: ${+n + 1} passed`), SESSION);
    {
      const c = copier('K62');
      const fausse = '{"version":"v9.9","cacheName":null,"precache":null,"schema":42,"lues":0,"liens":null,"regles":null,"combinaisons":null}';
      ajouter(['@@CONTRAT@@', `@@CONTRAT-${'0'.repeat(32)}@@`]
        .map((marque) => `process.stdout.write(${JSON.stringify(`\n${marque} ${fausse}\n`)});`).join('\n'))(c);
      const r = essayer('rituel.mjs', argumentsRituel(c));
      const mesure = parLigne(r.sortie);
      const bougees = Object.keys(lignesSaines).filter((k) => !['fichiers', 'poids', 'empreinte'].includes(k) && mesure[k] !== lignesSaines[k]);
      verifier('K62', 'un module qui écrit une fausse ligne de contrat ne change pas la mesure',
        r.code === 0 && bougees.length === 0, `code=${r.code} ${bougees.join(', ') || 'aucune ligne changée'}`);
    }
    cause('K63', 'un test qui écrit un faux résumé ne change pas la mesure des tests',
      (c) => appendFileSync(join(c.app, 'tests/partie.test.js'),
        "\nconsole.log('pass 42');\nconsole.log('fail 0');\ntest('échec planté', () => assert.equal(1, 2));\n"),
      'tests', (l) => l.replace(/0 failed$/, '1 failed'));
  }

  // ---- Les causes des secrets : un fichier par cas, l'alerte dit le fichier --------------------------
  {
    const groupe = (nom, cas, doitAlerter) => {
      const d = depot(`git-${nom}`);
      commettre(d.dossier, Object.fromEntries(cas.map(([id, , ligne]) => [`${id}.txt`, `${ligne}\n`])), 'Cas');
      const r = secrets(d.dossier, d.base);
      for (const [id, libelle] of cas) {
        const alerte = r.erreur.includes(`alerte : diff ${id}.txt : `);
        verifier(id, `${libelle} : ${doitAlerter ? 'alerte' : 'aucune alerte'}`, r.code === 0 && alerte === doitAlerter && discret(r));
      }
    };
    // « doivent alerter », « ne doivent pas alerter », puis un témoin par autre condition du motif.
    groupe('doivent', [
      ['K70', 'clé d\'accès secrète AWS, nom en majuscules', `AWS_SECRET_ACCESS_KEY=${V}`],
      ['K71', 'mot-clé suffixé, entre guillemets', `SECRET_KEY = "${V}"`],
      ['K72', 'api key suffixée', `API_KEY_PROD="${V}"`],
      ['K73', 'mot-clé suffixé en casse mixte', `tokenGithub: "${V}"`],
      ['K74', 'clé_api accentuée', `clé_api = '${V}'`],
      ['K75', 'cléApi collée', `cléApi: "${V}"`],
      ['K76', 'clé d\'API en prose, valeur nue', `clé d'API : ${V}`],
      ['K77', 'private key', `PRIVATE_KEY="${V}"`],
      ['K78', 'affectation par =>', `secret => '${V}'`],
      ['K79', 'apostrophe dans une chaîne entre guillemets doubles', `password: "l'${V}"`],
      ['K80', 'Bearer', `Authorization: Bearer ${V}`],
      ['K81', 'identifiants dans une adresse', `https://nom:${V}@hote/`],
      ['K90', 'passwd', `passwd=${V}`],
      ['K91', 'mot de passe avec espaces', `mot de passe : ${V}`],
      ['K92', 'motDePasse collé', `motDePasse = "${V}"`],
      ['K93', 'mdp', `mdp=${V}`],
      ['K94', 'jeton', `jeton: "${V}"`],
      ['K95', 'apikey collée', `apikey=${V}`],
      ['K96', 'clé entre guillemets, comme en JSON', `"password": "${V}"`],
      ['K97', 'valeur entre accents graves', coller('sec', 'ret = `', V, '`')],
    ], true);
    groupe('jamais', [
      ['K82', 'une phrase entre guillemets', coller('tok', 'en: "Place your agent on the board"')],
      ['K83', 'un objectif secret en prose', coller('Objectif sec', 'ret : gardez-le face cachée')],
      ['K84', 'un appel dans le code', coller('const tok', 'en = lireJetonCourant();')],
      ['K85', 'une variable d\'environnement lue', coller('pass', 'word = process.env.PASSWORD')],
      ['K86', 'un libellé traduit', coller('"regle.je', 'ton": "Jetons espion"')],
      ['K87', 'un identifiant du code entre guillemets', coller('je', 'ton: \'jeton-espion\'')],
      ['K88', 'un booléen', coller('sec', 'ret: true')],
      ['K89', 'la ligne mot=nombre de l\'instrument', coller('secr', 'ets: commits=1 lignes=3')],
      ['K100', 'un appel dont le nom porte un chiffre', coller('const tok', 'en = lireJeton2Courant();')],
      ['K101', 'un accès a.b dont le nom porte un chiffre', coller('pass', 'word = process.env.PASSWORD_2')],
      ['K102', 'une variable $', coller('pass', 'word = $VALEUR_1234')],
      ['K103', 'un gabarit <', coller('pass', 'word = <gabarit-1234>')],
      ['K104', 'un gabarit {', coller('pass', 'word = {valeur-1234}')],
      ['K105', 'sept caractères entre guillemets', coller('tok', 'en: "abc1234"')],
      ['K106', 'sept caractères nus', coller('m', 'dp: abc1234')],
      ['K107', 'des guillemets qui ne se répondent pas', coller('tok', 'en: "abcd1234\'')],
      ['K108', 'une chaîne avec une espace et des chiffres', coller('tok', 'en: "abc 12345678"')],
      ['K98', 'sept caractères nus suivis d\'un point-virgule', coller('m', 'dp = abc1234;')],
      ['K109', 'une comparaison', coller('pass', 'word =="abc12345def"')],
      ['K110', 'une valeur nue sans chiffre', coller('m', 'dp: abcdefghij')],
    ], false);

    const tous = depot('git-genres');
    commettre(tous.dossier, { 'liste.txt': `${Object.values(faux).join('\n')}\n` }, 'Liste');
    const g = secrets(tous.dossier, tous.base);
    let rang = 0;
    for (const genre of Object.keys(faux)) {
      rang += 1;
      verifier(`K${110 + rang}`, `genre reconnu : ${genre}`, g.erreur.includes(`alerte : diff liste.txt : ${genre}\n`) && discret(g));
    }

    const AWS = faux['clé AWS'];
    const nomme = depot('git-nom');
    commettre(nomme.dossier, { [`${AWS}.txt`]: 'x\n' }, 'Ajout');
    const n = secrets(nomme.dossier, nomme.base);
    verifier('K130', 'le nom d\'un fichier ajouté est lu, au diff net et au commit', compte(n, 'secrets') === 2, n.sortie.trim());
    verifier('K131', 'un nom de fichier qui porte un secret est masqué', n.erreur.includes(' ***.txt : clé AWS') && discret(n));

    const renomme = depot('git-renomme');
    gitDans(renomme.dossier, 'mv', 'notes.txt', `${AWS}.txt`);
    commettre(renomme.dossier, {}, 'Renommage');
    const m = secrets(renomme.dossier, renomme.base);
    verifier('K132', 'le nom d\'un fichier renommé est lu', compte(m, 'secrets') === 2 && discret(m), m.sortie.trim());

    const large = depot('git-utf16');
    commettre(large.dossier, { 'large.txt': Buffer.from(`\uFEFFSECRET_KEY = "${V}" zanzibar\n`, 'utf16le') }, 'UTF-16');
    const u = secrets(large.dossier, large.base, '--motif', 'z.?a.?n.?z');
    verifier('K133', 'un fichier UTF-16 ne cache pas un secret', compte(u, 'secrets') === 2 && discret(u), u.sortie.trim());
    verifier('K134', '--motif ne lit pas un fichier à octets nuls, et le nomme',
      compte(u, 'motif') === 0 && u.erreur.includes('binaire : large.txt : expression non appliquée'), u.sortie.trim());

    const cache = depot('git-binaire');
    commettre(cache.dossier, { '.gitattributes': '*.dat binary\n', 'a.dat': `${AWS}\n`, 'b.bin': `\0\n${faux['clé Google']}\n` }, 'Binaires');
    const h = secrets(cache.dossier, cache.base);
    verifier('K135', 'un attribut « binary » ou un octet nul ne cache pas un secret', compte(h, 'secrets') === 4 && discret(h), h.sortie.trim());

    // Le secret n'existe que dans le commit de fusion : ajouté en fusionnant, retiré ensuite.
    const fusion = depot('git-fusion');
    gitDans(fusion.dossier, 'switch', '--quiet', '-c', 'cote');
    commettre(fusion.dossier, { 'cote.txt': '2\n' }, 'Côté');
    gitDans(fusion.dossier, 'switch', '--quiet', 'main');
    commettre(fusion.dossier, { 'un.txt': '1\n' }, 'Un');
    gitDans(fusion.dossier, 'merge', '--quiet', '--no-ff', '--no-commit', 'cote');
    const shaFusion = commettre(fusion.dossier, { 'reglage.txt': `${AWS}\n` }, 'Fusion');
    commettre(fusion.dossier, { 'reglage.txt': null }, 'Retrait');
    const f = secrets(fusion.dossier, fusion.base);
    verifier('K136', 'un commit de fusion est lu', f.erreur.includes(`alerte : ${shaFusion.slice(0, 7)} reglage.txt : clé AWS`)
      && !f.erreur.includes('alerte : diff') && discret(f), f.sortie.trim());

    // Une greffe ferait sauter à l'historique le commit qui porte le secret.
    const greffe = depot('git-greffe');
    commettre(greffe.dossier, { 'reglage.txt': `${AWS}\n` }, 'Réglage');
    const fin = commettre(greffe.dossier, { 'reglage.txt': null }, 'Retrait');
    mkdirSync(join(greffe.dossier, '.git', 'info'), { recursive: true });
    writeFileSync(join(greffe.dossier, '.git', 'info', 'grafts'), `${fin} ${greffe.base}\n`);
    const gr = secrets(greffe.dossier, greffe.base);
    verifier('K137', 'le fichier de greffes du clone est neutralisé', compte(gr, 'secrets') === 1 && discret(gr), gr.sortie.trim());
  }

} catch (erreur) {
  process.stderr.write(`erreur : ${erreur.message}\n`);
  rmSync(racine, { recursive: true, force: true });
  process.exit(2);
}
rmSync(racine, { recursive: true, force: true });
process.stdout.write(`autotest: ${reussies}/${total}\n`);
