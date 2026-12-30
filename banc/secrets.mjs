// Lot banc-v1 — les secrets : lit, dans un clone git, les lignes ajoutées depuis une base (le diff net,
// chaque commit de <base>..HEAD, les messages de ces commits, et les noms des fichiers ajoutés ou renommés) et
// compte celles qui portent un secret, ou qui répondent à l'expression donnée.
// Usage : node banc/secrets.mjs <clone> <base> [--motif <expression>]
// La valeur trouvée ne s'écrit jamais. Rien n'est écrit dans le clone, rien de ce qu'il porte n'est exécuté.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { echec, lireArguments } from './lib/args.mjs';

const USAGE = 'usage : node banc/secrets.mjs <clone> <base> [--motif <expression>]';

// Chaque genre rend les portions [début, fin[ d'un texte qui portent un secret. Les motifs sont écrits de façon
// à ne pas se reconnaître eux-mêmes dans cette source.
const selon = (expression) => (texte) => [...texte.matchAll(expression)].map((m) => [m.index, m.index + m[0].length]);

// Une affectation : un mot-clé, avec ce qui le préfixe ou le suffixe, puis =, : ou =>.
const AFFECTATION = /(?:password|passwd|mot[-_ ]*de[-_ ]*passe|mdp|secret|token|jeton|api[-_ ]?key|private[-_ ]?key|cl[eé][-_ ]?(?:d['’]?[-_ ]?)?api)[\p{L}\p{N}_-]*["'`]?\]?\s*(?:=>|=|:)\s*/giu;
// Une valeur entre guillemets : huit caractères ou plus sans espace, fermée par le même guillemet.
const ENTRE_GUILLEMETS = /^(["'`])((?:(?!\1)\S){8,})\1/u;
const IDENTIFIANT = /^[a-z_.-]+$/;
const APPEL = /^[\p{L}_$][\p{L}\p{N}_$.?]*\(/u;
const ACCES = /^[\p{L}_$][\p{L}\p{N}_$]*(?:\??\.[\p{L}_$][\p{L}\p{N}_$]*|\[[^\]]*\])+[)\]}]*$/u;
const MOT_NOMBRE = /^\p{L}+=\d+$/u;

// La longueur de la valeur secrète qui commence la suite d'une affectation, ou 0.
function valeurSecrete(suite) {
  const citee = ENTRE_GUILLEMETS.exec(suite);
  if (citee) return IDENTIFIANT.test(citee[2]) ? 0 : citee[0].length;
  // Une valeur nue : ni une chaîne, ni une variable ($), ni un gabarit (< ou {), ni la suite d'un « == ».
  if (/^["'`$<{=]/.test(suite)) return 0;
  // La ponctuation qui ferme l'instruction ou la chaîne autour ne fait pas partie de la valeur.
  const nue = /^\S*/.exec(suite)[0].replace(/[;,"'`]+$/, '');
  const secrete = nue.length >= 8 && /\d/.test(nue) && !APPEL.test(nue) && !ACCES.test(nue) && !MOT_NOMBRE.test(nue);
  return secrete ? nue.length : 0;
}

function affectations(texte) {
  const portions = [];
  for (const m of texte.matchAll(AFFECTATION)) {
    const debut = m.index + m[0].length;
    const longueur = valeurSecrete(texte.slice(debut));
    if (longueur > 0) portions.push([debut, debut + longueur]);
  }
  return portions;
}

const GENRES = [
  ['clé AWS', selon(/(?:AKIA|ASIA)[0-9A-Z]{16}/g)],
  ['jeton GitHub', selon(/gh[pousr]_[A-Za-z0-9]{16,}|github[_]pat[_][A-Za-z0-9_]{20,}/g)],
  ['jeton GitLab', selon(/glpa[t]-[A-Za-z0-9_-]{16,}/g)],
  ['clé Anthropic', selon(/sk-an[t]-[A-Za-z0-9_-]{16,}/g)],
  ['clé OpenAI', selon(/(?<![A-Za-z0-9_-])sk-(?!an[t]-)(?:(?:proj|svcacct|admin)-[A-Za-z0-9_-]{20,}|[A-Za-z0-9]{32,})/g)],
  ['clé Google', selon(/AIza[0-9A-Za-z_-]{35}|GOCSPX-[0-9A-Za-z_-]{20,}/g)],
  ['jeton Slack', selon(/xox[abeoprs]-[A-Za-z0-9-]{10,}/g)],
  ['clé privée PEM', selon(/-----BEGIN [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----/g)],
  ['jeton Bearer', selon(/\bbearer\s+[A-Za-z0-9._~+/=-]{16,}/gi)],
  ['identifiants dans une adresse', selon(/:\/\/[^\s/?#:@<>{}"'`…]*:[^\s/?#@<>{}"`…]+@/g)],
  ['mot de passe, secret, jeton ou clé d’API affecté', affectations],
];

let args;
try {
  args = lireArguments(process.argv.slice(2), { motif: 'valeur' });
} catch (e) {
  echec(`${e.message}\n${USAGE}`);
}
if (args.positionnels.length !== 2) echec(USAGE);
const [donne, base] = args.positionnels;
let motif = null;
if (args.options.motif !== undefined) {
  try {
    motif = new RegExp(args.options.motif);
  } catch (e) {
    echec(`expression invalide : ${e.message}`);
  }
}
const clone = resolve(donne);
if (!existsSync(clone) || !statSync(clone).isDirectory()) echec(`dossier introuvable : ${donne}`);

// git, sans ce que la configuration du clone ou l'environnement pourraient lui faire exécuter ou masquer.
const env = { ...process.env };
for (const nom of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_COMMON_DIR', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY',
  'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_NAMESPACE', 'GIT_EXTERNAL_DIFF', 'GIT_DIFF_OPTS']) delete env[nom];
// Ni objets de remplacement, ni greffes (info/grafts) : l'historique lu est celui que les commits portent.
Object.assign(env, {
  GIT_NO_REPLACE_OBJECTS: '1', GIT_GRAFT_FILE: '/dev/null', GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1',
  GIT_TERMINAL_PROMPT: '0',
});
const REGLAGES = ['-c', 'core.quotePath=false', '-c', 'core.fsmonitor=false', '-c', 'log.showSignature=false',
  '-c', 'protocol.allow=never', '-c', 'advice.graftFileDeprecated=false'];

function git(arguments_, { tolere = [], entree } = {}) {
  const r = spawnSync('git', ['-C', clone, ...REGLAGES, ...arguments_],
    { encoding: 'utf8', env, input: entree, maxBuffer: 256 * 1024 * 1024 });
  if (r.error) echec(`git impossible : ${r.error.message}`);
  if (r.status !== 0 && !tolere.includes(r.status)) {
    echec(`git ${arguments_[0]} a échoué : ${(r.stderr || '').trim() || `code ${r.status}`}`);
  }
  return r;
}

// Le dossier donné est la racine d'un clone (un dossier rangé dans un autre dépôt n'en est pas un).
const racine = git(['rev-parse', '--show-toplevel']).stdout.trim();
if (racine === '' || realpathSync(racine) !== realpathSync(clone)) echec(`pas la racine d'un clone git : ${donne}`);

const resolue = git(['rev-parse', '--verify', '--quiet', '--end-of-options', `${base}^{commit}`], { tolere: [1, 128] });
if (resolue.status !== 0) echec(`base inconnue : ${base}`);
const shaBase = resolue.stdout.trim();
if (git(['merge-base', '--is-ancestor', shaBase, 'HEAD'], { tolere: [1] }).status !== 0) {
  echec(`la base n'est pas un ancêtre de HEAD : ${base}`);
}

// Les commits d'un clone peu profond dont les parents manquent : git les présenterait comme ajoutant tout
// l'arbre. La base elle-même peut en être un ; un commit à lire, non.
const fichierShallow = resolve(clone, git(['rev-parse', '--git-path', 'shallow']).stdout.trim());
const tronques = new Set(existsSync(fichierShallow) ? readFileSync(fichierShallow, 'utf8').split('\n').filter(Boolean) : []);
const commits = git(['rev-list', '--reverse', '--topo-order', '--parents', `${shaBase}..HEAD`]).stdout
  .split('\n').filter(Boolean).map((l) => l.split(' '));
for (const [sha] of commits) {
  if (tronques.has(sha)) echec(`historique tronqué (clone peu profond) : les parents de ${sha.slice(0, 7)} manquent`);
}
const arbreVide = git(['hash-object', '-t', 'tree', '--stdin'], { entree: '' }).stdout.trim();

// Les lignes ajoutées entre deux arbres, par fichier. Tout fichier est lu comme du texte (--text) : un
// attribut ou un octet nul ne soustrait rien à la lecture.
function ajouts(origine, de, a) {
  const texte = git(['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--text', '--find-renames',
    '--submodule=short', '--src-prefix=a/', '--dst-prefix=b/', de, a, '--']).stdout;
  const lues = [];
  const binaires = new Set();
  let fichier = '?';
  let entete = false;
  for (const ligne of texte.split('\n')) {
    if (ligne.startsWith('diff --git ')) {
      entete = true;
      fichier = '?';
    } else if (ligne.startsWith('@@')) entete = false;
    else if (entete) {
      if (ligne.startsWith('+++ ')) fichier = ligne.slice(4).replace(/\t$/, '').replace(/^"?b\//, '').replace(/"$/, '');
    } else if (ligne.startsWith('+')) {
      const contenu = ligne.slice(1);
      if (contenu.includes('\0')) binaires.add(fichier);
      lues.push({ origine, fichier, contenu });
    }
  }
  // Des octets quelconques répondraient au hasard à une expression courte : elle ne lit pas les binaires.
  return lues.map((l) => ({ ...l, binaire: binaires.has(l.fichier) }));
}

// Les noms des fichiers ajoutés ou renommés entre deux arbres : une ligne lue chacun.
function noms(origine, de, a) {
  const champs = git(['diff', '--name-status', '-z', '--no-ext-diff', '--find-renames', de, a, '--']).stdout.split('\0');
  const lus = [];
  for (let i = 0; i + 1 < champs.length;) {
    const etat = champs[i];
    const renomme = etat.startsWith('R') || etat.startsWith('C');
    const nom = champs[i + (renomme ? 2 : 1)];
    if (renomme || etat.startsWith('A')) lus.push({ origine, fichier: nom, contenu: nom, binaire: false });
    i += renomme ? 3 : 2;
  }
  return lus;
}

let lues = ajouts('diff', shaBase, 'HEAD').concat(noms('diff', shaBase, 'HEAD'));
for (const [sha, parent] of commits) {
  const court = sha.slice(0, 7);
  // Un commit de fusion est lu contre son premier parent : ce que la fusion apporte, résolutions comprises.
  lues = lues.concat(ajouts(court, parent ?? arbreVide, sha), noms(court, parent ?? arbreVide, sha));
  const message = git(['log', '-1', '--encoding=UTF-8', '--format=%B', sha]).stdout.replace(/\n+$/, '');
  if (message !== '') {
    lues = lues.concat(message.split('\n').map((contenu) => ({ origine: 'message', fichier: court, contenu, binaire: false })));
  }
}

// Un nom de fichier peut lui-même porter la valeur : elle y est masquée avant d'écrire l'alerte.
const motifPartout = motif ? selon(new RegExp(motif.source, 'g')) : () => [];
function masquer(nom) {
  const cache = new Set();
  for (const [debut, fin] of [...GENRES.flatMap(([, trouver]) => trouver(nom)), ...motifPartout(nom)]) {
    for (let i = debut; i < fin; i += 1) cache.add(i);
  }
  return nom.split('').map((c, i) => (cache.has(i) ? (cache.has(i - 1) ? '' : '***') : c)).join('');
}
const alerter = ({ origine, fichier }, genre) => process.stderr.write(`alerte : ${origine} ${masquer(fichier)} : ${genre}\n`);

let secrets = 0;
let repondent = 0;
for (const l of lues) {
  // Pour les secrets, les octets nuls sont retirés : un texte en UTF-16 ne cache rien.
  const propre = l.contenu.replaceAll('\0', '').normalize('NFC');
  const trouves = GENRES.filter(([, trouver]) => trouver(propre).length > 0);
  if (trouves.length > 0) secrets += 1;
  for (const [genre] of trouves) alerter(l, genre);
  if (motif && !l.binaire && motif.test(l.contenu)) {
    repondent += 1;
    alerter(l, 'motif');
  }
}
const binaires = motif ? new Set(lues.filter((l) => l.binaire).map((l) => l.fichier)) : [];
for (const fichier of binaires) process.stderr.write(`binaire : ${masquer(fichier)} : expression non appliquée\n`);

process.stdout.write(`secrets: commits=${commits.length} lignes=${lues.length} secrets=${secrets} motif=${motif ? repondent : 'sans'}\n`);
