// Lot banc-v1 — l'auto-essai : la preuve que le banc mesure ce qu'il dit.
// Il passe les instruments sur la mini-application d'essai saine, puis sur des copies portant chacune
// un seul défaut planté (D1 à D16), et vérifie que la mesure visée bouge comme attendu, et elle seule.
// D17 et D18 : les liens déclarés de js/liens.js (LIENS) ne comptent pas dans « externes », ailleurs si.
// D19 à D25 : les données de règles et les combinaisons ; D26 : les secrets, sur des dépôts git d'essai.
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
  const mc = /^combinaisons: total=(\d+) permises=(\d+) abouties=(\d+) refusees=(\d+) reference=(\d+)\/(\d+)$/.exec(L.combinaisons);
  const [total_, permises, abouties, refusees, tenues, referencees] = mc ? mc.slice(1).map(Number) : [];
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
    const attendue = lignesSaines.combinaisons.replace(/reference=(\d+)\/(\d+)$/, (_, a, b) => `reference=${a}/${+b + 1}`);
    verifier('D25', 'une référence à l\'ordre inversé : reference total +1, tenues inchangées',
      mesure.combinaisons === attendue, `${lignesSaines.combinaisons} -> ${mesure.combinaisons}`);
    const bougees = Object.keys(lignesSaines).filter((k) => k !== 'combinaisons' && mesure[k] !== lignesSaines[k]);
    verifier('D25', 'seule cette ligne a bougé', bougees.length === 0, bougees.length === 0 ? 'aucune autre' : bougees.join(', '));
  }

  // ---- Les règles aux bords : ce que les deux lignes disent quand le module est absent ou fautif -----
  {
    const sans = copier('regles-absentes');
    rmSync(join(sans.app, 'js/regles.js'));
    const absentes = parLigne(rituel(sans));
    verifier('regles', 'sans js/regles.js : regles et combinaisons absentes',
      absentes.regles === 'regles: absentes' && absentes.combinaisons === 'combinaisons: absentes', `${absentes.regles} | ${absentes.combinaisons}`);

    const casse = copier('regles-illisibles');
    appendFileSync(join(casse.app, 'js/regles.js'), '\nconst = ;\n');
    const illisibles = parLigne(rituel(casse));
    verifier('regles', 'un js/regles.js qui ne se charge pas n\'est pas dit absent : tout à zéro',
      illisibles.regles === 'regles: donnees=0 sans_source=0 sans_texte=0 doublons=0 non_precisees=0'
      && illisibles.combinaisons === 'combinaisons: total=0 permises=0 abouties=0 refusees=0 reference=0/3', `${illisibles.regles} | ${illisibles.combinaisons}`);

    const contraire = copier('regles-contradictoire');
    remplacer(contraire, 'js/regles.js', 'nonPrecise: true,', "nonPrecise: true,\n    sources: [{ livret: 'verger', page: 1 }],");
    appendFileSync(join(contraire.app, 'js/regles.js'), "\nDONNEES.push({ texte: { fr: 'Sans nom.', en: 'No name.' }, nonPrecise: true });\n");
    const mesure = parLigne(rituel(contraire));
    const attendue = ajuster(lignesSaines.regles, { sans_source: 1, donnees: 1, doublons: 1, non_precisees: 1 });
    verifier('regles', 'nonPrecise avec des sources compte dans sans_source ; une donnée sans id, dans doublons',
      mesure.regles === attendue, mesure.regles);

    const leve = copier('regles-exceptions');
    remplacer(leve, 'js/regles.js', 'export function permise(c) {\n', "export function permise(c) {\n"
      + "  if (c.boite === 'verger' && !c.brumes && c.joueurs === 4) throw new Error('plantée');\n"
      + "  if (c.boite === 'verger' && !c.brumes && c.joueurs === 3) return Promise.reject(new Error('plantée'));\n");
    const r = essayer('rituel.mjs', argumentsRituel(leve));
    const attendues = ajuster(lignesSaines.combinaisons, { permises: -2, abouties: -2, refusees: 1 });
    verifier('regles', 'une exception ou une promesse rejetée dans permise() : la mesure se fait, sans les compter permises',
      r.code === 0 && parLigne(r.sortie).combinaisons === attendues, `code=${r.code} ${parLigne(r.sortie).combinaisons}`);

    const vaste = copier('regles-trop');
    remplacer(vaste, 'js/regles.js', 'joueurs: [2, 3, 4],', 'joueurs: Array.from({ length: 60000 }, (_, i) => i),');
    const v = essayer('rituel.mjs', argumentsRituel(vaste));
    verifier('regles', 'plus de 200000 combinaisons : arrêt, code 2, avec la raison',
      v.code === 2 && v.sortie === '' && v.erreur.includes('240000 combinaisons'), `code=${v.code}`);
  }

  // ---- D26 : les secrets, sur des dépôts git d'essai -------------------------------------------------
  {
    const envGit = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
    const gitDans = (dossier, ...arguments_) => {
      const r = spawnSync('git', ['-C', dossier, '-c', 'user.name=Essai', '-c', 'user.email=essai@exemple.invalid',
        '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...arguments_], { encoding: 'utf8', env: envGit });
      if (r.status !== 0) throw new Error(`git ${arguments_[0]} : ${(r.stderr || '').trim()}`);
      return r.stdout.trim();
    };
    // Un commit : les fichiers donnés (null = retiré), puis le message.
    const commettre = (dossier, fichiers, message) => {
      for (const [chemin, texte] of Object.entries(fichiers)) {
        if (texte === null) rmSync(join(dossier, chemin));
        else writeFileSync(join(dossier, chemin), texte);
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

    // Les faux secrets s'assemblent ici : aucun n'est écrit entier dans un fichier du banc.
    const faux = {
      'clé AWS': ['AK', 'IA', 'Z'.repeat(16)].join(''),
      'jeton GitHub': ['gh', 'p_', 'a1'.repeat(18)].join(''),
      'clé Anthropic': ['sk', '-ant-', 'b2'.repeat(20)].join(''),
      'clé OpenAI': ['sk', '-proj-', 'c3'.repeat(20)].join(''),
      'clé Google': ['AI', 'za', 'd'.repeat(35)].join(''),
      'jeton Slack': ['xo', 'xb-', '1234567890-abcdef'].join(''),
      'clé privée PEM': ['-----BEGIN ', 'RSA PRIVATE', ' KEY-----'].join(''),
      'mot de passe, secret, jeton ou clé d’API affecté': ['pass', 'word = "', 'e'.repeat(12), '"'].join(''),
    };
    const AFFECTE = faux['mot de passe, secret, jeton ou clé d’API affecté'];
    const discret = (r) => Object.values(faux).every((v) => !r.erreur.includes(v) && !r.sortie.includes(v));

    const sainGit = depot('git-sain');
    commettre(sainGit.dossier, { 'notes.txt': 'Première ligne.\nSeconde ligne.\n' }, 'Ajout');
    const avantGit = empreinteDossier(sainGit.dossier);
    const s = secrets(sainGit.dossier, sainGit.base);
    verifier('D26', 'dépôt sain : secrets=0 (diff net, commit et message lus)',
      s.code === 0 && s.sortie === 'secrets: commits=1 lignes=3 secrets=0 motif=sans\n', s.sortie.trim());
    verifier('D26', 'le clone n\'est pas modifié', empreinteDossier(sainGit.dossier) === avantGit);

    const ajoute = depot('git-ajoute');
    const sha1 = commettre(ajoute.dossier, { 'reglage.txt': `${AFFECTE}\n` }, 'Réglage');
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

    const tous = depot('git-genres');
    commettre(tous.dossier, { 'liste.txt': `${Object.values(faux).join('\n')}\n` }, 'Liste');
    const g = secrets(tous.dossier, tous.base);
    verifier('D26', 'chaque genre de secret est reconnu',
      compte(g, 'secrets') === 2 * Object.keys(faux).length && Object.keys(faux).every((genre) => g.erreur.includes(` : ${genre}\n`)) && discret(g),
      g.sortie.trim());

    const cache = depot('git-binaire');
    commettre(cache.dossier, { '.gitattributes': '*.dat binary\n', 'a.dat': `${faux['clé AWS']}\n`, 'b.bin': `\0\n${faux['clé Google']}\n` }, 'Binaires');
    const h = secrets(cache.dossier, cache.base);
    verifier('D26', 'un attribut « binary » ou un octet nul ne cache pas un secret', compte(h, 'secrets') === 4 && discret(h), h.sortie.trim());

    const avecMotif = depot('git-motif');
    commettre(avecMotif.dossier, { 'notes.txt': 'Première ligne.\nUn zanzibar.\n' }, 'Ajout');
    const oui = secrets(avecMotif.dossier, avecMotif.base, '--motif', 'zanzibar');
    const casse = secrets(avecMotif.dossier, avecMotif.base, '--motif', 'Zanzibar');
    verifier('D26', 'un --motif présent : motif >= 1, sensible à la casse, secrets=0',
      compte(oui, 'motif') >= 1 && compte(casse, 'motif') === 0 && compte(oui, 'secrets') === 0 && !oui.erreur.includes('zanzibar'),
      `${oui.sortie.trim()} | autre casse ${casse.sortie.trim()}`);

    const code2 = (r, raison) => r.code === 2 && r.sortie === '' && r.erreur.includes(raison);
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
      rien.sortie === 'secrets: commits=0 lignes=0 secrets=0 motif=sans\n' && une.sortie === 'secrets: commits=1 lignes=3 secrets=0 motif=sans\n',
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

} catch (erreur) {
  process.stderr.write(`erreur : ${erreur.message}\n`);
  rmSync(racine, { recursive: true, force: true });
  process.exit(2);
}
rmSync(racine, { recursive: true, force: true });
process.stdout.write(`autotest: ${reussies}/${total}\n`);
