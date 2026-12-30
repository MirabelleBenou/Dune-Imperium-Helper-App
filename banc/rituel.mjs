// Lot banc-v1 — le rituel : mesure un dossier (une archive déballée) et écrit treize lignes.
// Usage : node banc/rituel.mjs <dossier> [--sauvegardes <dossier>] [--combinaisons <dossier>] [--detail]
// horsligne : les liens déclarés de js/liens.js (son export LIENS) ne comptent pas dans « externes ».
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { echec, lireArguments } from './lib/args.mjs';
import { empreinte, lignesSha, lireTexte, lister, taille } from './lib/fichiers.mjs';

const BANC = dirname(fileURLToPath(import.meta.url));

const USAGE = 'usage : node banc/rituel.mjs <dossier> [--sauvegardes <dossier>] [--combinaisons <dossier>] [--detail]';
let args;
try {
  args = lireArguments(process.argv.slice(2), { sauvegardes: 'valeur', combinaisons: 'valeur', detail: 'drapeau' });
} catch (e) {
  echec(`${e.message}\n${USAGE}`);
}
if (args.positionnels.length !== 1) echec(USAGE);

const dossier = resolve(args.positionnels[0]);
if (!existsSync(dossier) || !statSync(dossier).isDirectory()) echec(`dossier introuvable : ${args.positionnels[0]}`);

// Les pièces de référence (sauvegardes, combinaisons) : les *.json du dossier donné par l'option, ou par
// défaut de celui du banc (premier niveau), par ordre d'octets.
function references(nom) {
  const donne = args.options[nom];
  const chemin = donne !== undefined ? resolve(donne) : join(BANC, nom);
  if (donne !== undefined && (!existsSync(chemin) || !statSync(chemin).isDirectory())) {
    echec(`dossier des ${nom} introuvable : ${donne}`);
  }
  return existsSync(chemin)
    ? readdirSync(chemin, { withFileTypes: true })
        .filter((e) => e.isFile() && e.name.endsWith('.json'))
        .map((e) => join(chemin, e.name))
        .sort()
    : [];
}
const sauvegardes = references('sauvegardes');
const combinaisons = references('combinaisons');

const chemins = lister(dossier);
const horsTests = (c) => !c.startsWith('tests/');
const lignes = [];

// fichiers, poids
lignes.push(`fichiers: ${chemins.length}`);
lignes.push(`poids: ${chemins.reduce((somme, c) => somme + taille(dossier, c), 0)}`);

// caches
const estCache = (c) => {
  const segments = c.split('/');
  const nom = segments[segments.length - 1];
  return (
    segments.some((s) => s === 'node_modules' || s === '.npm' || s === '__pycache__') ||
    nom === '.DS_Store' || nom === 'Thumbs.db' || nom.endsWith('.log') || nom.endsWith('.pyc')
  );
};
lignes.push(`caches: ${chemins.filter(estCache).length}`);

// syntaxe (node --check sur chaque .js et .mjs, lecture seule). Les fichiers sont lus comme des modules ES,
// par l'entrée standard (--input-type=module) : `node --check fichier.js` sur un .js sans package.json
// « type: module » laisse passer une erreur de syntaxe dans un fichier qui utilise import ou export.
const scripts = chemins.filter((c) => c.endsWith('.js') || c.endsWith('.mjs'));
let syntaxeOk = 0;
for (const script of scripts) {
  const r = spawnSync(process.execPath, ['--input-type=module', '--check'], {
    input: readFileSync(join(dossier, script)), encoding: 'utf8', timeout: 60000,
  });
  if (r.status === 0) syntaxeOk += 1;
  else {
    const raison = (r.stderr || '').split('\n').filter((l) => /Error/.test(l)).join(' ').trim();
    process.stderr.write(`syntaxe : échec ${script}${raison ? ` (${raison})` : ''}\n`);
  }
}
lignes.push(`syntaxe: ${syntaxeOk}/${scripts.length}`);

// tests, sauvegardes et modules du contrat : sur une copie temporaire, supprimée ensuite
const fichiersTests = chemins.filter((c) => c.startsWith('tests/') && c.endsWith('.test.js'));
let contrat = { version: null, cacheName: null, precache: null, schema: null, lues: 0, liens: null, regles: null, combinaisons: null, erreur: null };
let ligneTests = 'tests: aucun';
const racineTmp = mkdtempSync(join(tmpdir(), 'banc-rituel-'));
try {
  const copie = join(racineTmp, 'copie');
  cpSync(dossier, copie, { recursive: true });
  // Le code mesuré ne reçoit pas l'environnement de la session.
  const env = Object.fromEntries(['PATH', 'HOME', 'TMPDIR', 'LANG']
    .filter((nom) => process.env[nom] !== undefined)
    .map((nom) => [nom, process.env[nom]]));

  if (fichiersTests.length > 0) {
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...fichiersTests], {
      cwd: copie, encoding: 'utf8', env, timeout: 300000, maxBuffer: 64 * 1024 * 1024,
    });
    // La dernière occurrence : le résumé de node vient après tout ce que les tests ont pu écrire.
    const valeur = (nom) => {
      const m = [...(r.stdout || '').matchAll(new RegExp(`^# ${nom} (\\d+)$`, 'gm'))].at(-1);
      return m ? Number(m[1]) : 0;
    };
    ligneTests = `tests: ${valeur('pass')} passed, ${valeur('fail') + valeur('cancelled')} failed`;
  }

  // Le marqueur de la ligne de contrat est tiré au hasard : le code mesuré ne peut pas l'écrire à sa place.
  const marqueur = `@@CONTRAT-${randomBytes(16).toString('hex')}@@`;
  const r = spawnSync(process.execPath, [join(BANC, 'lib', 'contrat.mjs')], {
    cwd: copie, encoding: 'utf8', env, timeout: 300000, maxBuffer: 64 * 1024 * 1024,
    input: JSON.stringify({ dossier: copie, sauvegardes, combinaisons, marqueur }),
  });
  if (r.stderr) process.stderr.write(r.stderr);
  const ligne = (r.stdout || '').split('\n').find((l) => l.startsWith(`${marqueur} `));
  if (ligne) contrat = JSON.parse(ligne.slice(marqueur.length + 1));
  else process.stderr.write('contrat : lecture impossible\n');
} finally {
  rmSync(racineTmp, { recursive: true, force: true });
}
// Des règles présentes mais illisibles ou non mesurées : l'instrument échoue, il n'écrit ni « absentes » ni zéros.
const aDesRegles = chemins.includes('js/regles.js');
if (contrat.erreur) echec(contrat.erreur);
if (aDesRegles && contrat.regles === null) echec('règles : mesure impossible (voir ci-dessus)');
lignes.push(ligneTests);
lignes.push(`sauvegardes: lues=${contrat.schema === null ? 0 : contrat.lues}/${sauvegardes.length} schema=${contrat.schema === null ? 'absent' : contrat.schema}`);

// i18n
const lireJson = (chemin) => {
  if (!chemins.includes(chemin)) return null;
  try {
    const objet = JSON.parse(lireTexte(dossier, chemin));
    return objet !== null && typeof objet === 'object' ? objet : {};
  } catch {
    process.stderr.write(`i18n : ${chemin} illisible, compté pour 0 clé\n`);
    return {};
  }
};
const fr = lireJson('i18n/fr.json');
const en = lireJson('i18n/en.json');
if (fr === null && en === null) lignes.push('i18n: absente');
else {
  const clesFr = new Set(Object.keys(fr ?? {}));
  const clesEn = new Set(Object.keys(en ?? {}));
  let manquantes = 0;
  for (const k of clesFr) if (!clesEn.has(k)) manquantes += 1;
  for (const k of clesEn) if (!clesFr.has(k)) manquantes += 1;
  const utilisees = new Set();
  for (const c of chemins.filter(horsTests)) {
    if (c.endsWith('.html')) {
      for (const m of lireTexte(dossier, c).matchAll(/\bdata-i18n\s*=\s*(["'])(.*?)\1/g)) utilisees.add(m[2]);
    } else if (c.endsWith('.js')) {
      for (const m of lireTexte(dossier, c).matchAll(/(?<![\w$])t\(\s*(["'])(.*?)\1/g)) utilisees.add(m[2]);
    }
  }
  let orphelines = 0;
  for (const k of clesFr) if (!utilisees.has(k)) orphelines += 1;
  let inconnues = 0;
  for (const k of utilisees) if (!clesFr.has(k)) inconnues += 1;
  lignes.push(`i18n: fr=${clesFr.size} en=${clesEn.size} manquantes=${manquantes} orphelines=${orphelines} inconnues=${inconnues}`);
}

// regles, combinaisons
if (!aDesRegles) lignes.push('regles: absentes', 'combinaisons: absentes');
else {
  const d = contrat.regles;
  lignes.push(`regles: donnees=${d.donnees} sans_source=${d.sans_source} sans_texte=${d.sans_texte} doublons=${d.doublons} non_precisees=${d.non_precisees}`);
  const c = contrat.combinaisons;
  lignes.push(`combinaisons: total=${c.total} permises=${c.permises} abouties=${c.abouties} refusees=${c.refusees} indecises=${c.indecises} reference=${c.ok}/${combinaisons.length} couverture=${c.couvertes}/${c.valeurs}`);
}

// horsligne. Une occurrence située dans js/liens.js et qui commence une des valeurs de son export
// LIENS (les adresses que l'utilisateur ouvre d'un toucher) ne compte pas ; la même adresse ailleurs compte.
const EXTENSIONS_EXTERNES = new Set(['.html', '.js', '.mjs', '.css', '.json', '.webmanifest']);
const liensDeclares = Array.isArray(contrat.liens) ? contrat.liens : [];
let externes = 0;
for (const c of chemins.filter(horsTests)) {
  if (!EXTENSIONS_EXTERNES.has(extname(c))) continue;
  const texte = lireTexte(dossier, c);
  for (const m of texte.matchAll(/https?:\/\//g)) {
    if (texte.startsWith('http://www.w3.org/', m.index)) continue;
    if (c === 'js/liens.js' && liensDeclares.some((lien) => texte.startsWith(lien, m.index))) continue;
    externes += 1;
  }
}
const aCouvrir = chemins.filter((c) => horsTests(c) && !c.endsWith('.md') && !basename(c).startsWith('LICENSE'));
const precache = contrat.precache === null ? null : new Set(contrat.precache);
const manquants = precache === null ? aCouvrir.length : aCouvrir.filter((c) => !precache.has(c)).length;
const present = new Set(chemins);
const enTrop = precache === null ? 0 : [...precache].filter((e) => !present.has(e)).length;
lignes.push(`horsligne: externes=${externes} precache=${precache === null ? 'absent' : contrat.precache.length} manquants=${manquants} en_trop=${enTrop}`);

// version
let versionChangelog = null;
if (chemins.includes('CHANGELOG.md')) {
  const m = lireTexte(dossier, 'CHANGELOG.md').match(/^## (v\d+\.\d+(?:\.\d+)?)(?!\d)/m);
  if (m) versionChangelog = m[1];
}
const code = contrat.version;
const cache = contrat.cacheName;
let coherente = 'sans-objet';
if (code !== null || versionChangelog !== null || cache !== null) {
  coherente = code !== null && versionChangelog !== null && cache !== null && code === versionChangelog && cache === `dih-${code}` ? 'oui' : 'non';
}
lignes.push(`version: code=${code ?? 'absente'} changelog=${versionChangelog ?? 'absente'} cache=${cache ?? 'absent'} coherente=${coherente}`);

// changelog
const aCompleter = chemins.includes('CHANGELOG.md')
  ? [...lireTexte(dossier, 'CHANGELOG.md').normalize('NFC').matchAll(/à compléter/giu)].length
  : 0;
lignes.push(`changelog: a_completer=${aCompleter}`);

// empreinte
const lignesDeSha = lignesSha(dossier, chemins);
lignes.push(`empreinte: ${empreinte(lignesDeSha)}`);

if (args.options.detail) {
  lignes.push('');
  lignes.push(...lignesDeSha);
}
process.stdout.write(`${lignes.join('\n')}\n`);
