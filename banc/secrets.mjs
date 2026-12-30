// Lot banc-v1 — les secrets : lit, dans un clone git, les lignes ajoutées depuis une base (le diff net,
// chaque commit de <base>..HEAD, et les messages de ces commits) et compte celles qui portent un secret,
// ou qui répondent à l'expression donnée.
// Usage : node banc/secrets.mjs <clone> <base> [--motif <expression>]
// La valeur trouvée ne s'écrit jamais. Rien n'est écrit dans le clone, rien de ce qu'il porte n'est exécuté.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { echec, lireArguments } from './lib/args.mjs';

const USAGE = 'usage : node banc/secrets.mjs <clone> <base> [--motif <expression>]';

// Chaque motif est écrit de façon à ne pas se reconnaître lui-même dans cette source.
const GENRES = [
  ['clé AWS', /(?:AKIA|ASIA)[0-9A-Z]{16}/],
  ['jeton GitHub', /gh[pousr]_[A-Za-z0-9]{16,}|github[_]pat[_][A-Za-z0-9_]{20,}/],
  ['clé Anthropic', /sk-an[t]-[A-Za-z0-9_-]{16,}/],
  ['clé OpenAI', /(?<![A-Za-z0-9_-])sk-(?!an[t]-)(?:(?:proj|svcacct|admin)-[A-Za-z0-9_-]{20,}|[A-Za-z0-9]{32,})/],
  ['clé Google', /AIza[0-9A-Za-z_-]{35}|GOCSPX-[0-9A-Za-z_-]{20,}/],
  ['jeton Slack', /xox[abeoprs]-[A-Za-z0-9-]{10,}/],
  ['clé privée PEM', /-----BEGIN [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----/],
  // Une chaîne de huit caractères ou plus, entre guillemets ou non ; une valeur nue qui commence par $, <
  // ou { est une variable ou un gabarit.
  ['mot de passe, secret, jeton ou clé d’API affecté',
    /(?:password|passwd|mot[-_]?de[-_]?passe|mdp|secret|token|jeton|api[-_]?key|cle[-_]?api)["'`]?\s*[:=]\s*(?:["'`][^"'`]{8,}|[^\s$<{'"`][^\s]{7,})/i],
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
Object.assign(env, { GIT_NO_REPLACE_OBJECTS: '1', GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' });
const REGLAGES = ['-c', 'core.quotePath=false', '-c', 'core.fsmonitor=false', '-c', 'log.showSignature=false',
  '-c', 'protocol.allow=never'];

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

let lues = ajouts('diff', shaBase, 'HEAD');
for (const [sha, parent] of commits) {
  const court = sha.slice(0, 7);
  // Un commit de fusion est lu contre son premier parent : ce que la fusion apporte, résolutions comprises.
  lues = lues.concat(ajouts(court, parent ?? arbreVide, sha));
  const message = git(['log', '-1', '--encoding=UTF-8', '--format=%B', sha]).stdout.replace(/\n+$/, '');
  if (message !== '') {
    lues = lues.concat(message.split('\n').map((contenu) => ({ origine: 'message', fichier: court, contenu, binaire: false })));
  }
}

// Un nom de fichier peut lui-même porter la valeur : elle y est masquée avant d'écrire l'alerte.
const masquer = (nom) => [...GENRES.map(([, m]) => m), ...(motif ? [motif] : [])]
  .reduce((texte, m) => texte.replace(new RegExp(m.source, `${m.flags}g`), '***'), nom);
const alerter = ({ origine, fichier }, genre) => process.stderr.write(`alerte : ${origine} ${masquer(fichier)} : ${genre}\n`);

let secrets = 0;
let repondent = 0;
for (const l of lues) {
  const trouves = GENRES.filter(([, m]) => m.test(l.contenu));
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
