# Le banc d'essai

Outillage du dépôt, hors de l'archive de déploiement (`.gitattributes`). Lot banc-v1.

## 1 · À quoi sert le banc

L'application est servie par GitHub Pages depuis `git archive` de `main`. Avant de croire qu'une version est bonne, on
mesure **cette archive, déballée, à froid** : combien de fichiers, si les tests passent, si les traductions se recoupent,
si chaque règle du jeu cite son livret et sa page, si chaque combinaison de boîtes aboutit à une mise en place, si rien ne
sort sur le réseau, si le cache hors ligne couvre tout, si l'écran tient à quatre tailles, deux langues et deux thèmes.

Le risque propre à cette application est une **règle fausse** ou une **mise en place incomplète** pour une combinaison
donnée : le banc le rend visible avant la mise en ligne.

Cinq instruments, chacun une commande `node …` :

| instrument | rôle |
|---|---|
| `rituel.mjs` | mesure un dossier : treize lignes |
| `ecart.mjs` | liste ce qui change entre deux dossiers (la base et la livraison) |
| `ecran.mjs` | rend l'application dans Chromium et vérifie l'écran |
| `secrets.mjs` | lit les lignes ajoutées dans un clone git et y cherche des secrets |
| `autotest.mjs` | prouve que les quatre autres attrapent chacun le défaut qu'ils doivent attraper |

**Un instrument ne juge pas** : il mesure. La comparaison aux valeurs attendues se fait hors de l'instrument. Le code de
sortie est `0` quand la mesure a pu se faire, quoi qu'elle mesure ; il est non nul (`2`) seulement quand l'instrument
lui-même échoue (dossier introuvable, Chromium qui ne démarre pas, fichier de contrôles illisible, `git` en échec), avec la
raison sur la sortie d'erreur.

Règles communes : sorties en français, déterministes (mêmes entrées, mêmes lignes, même ordre, sans chemin absolu, sans
date, sans durée) ; chemins relatifs au dossier mesuré, séparateur `/`, triés par ordre d'octets (comme `LC_ALL=C sort`) ;
**aucune écriture dans le dossier mesuré** (ce qui s'exécute, tests et modules de l'application, s'exécute sur une copie
temporaire, supprimée ensuite) ; aucun réseau à l'usage.

Le code mesuré (les tests, les modules du contrat) ne reçoit pas l'environnement de la session : il ne voit que `PATH`,
`HOME`, `TMPDIR` et `LANG`. La ligne par laquelle le processus fils rend sa mesure porte un marqueur tiré au hasard à chaque
exécution : ce qu'un module écrit sur sa sortie ne peut pas se faire passer pour elle.

## 2 · L'installation

Le banc s'installe **dans une copie, hors du clone** : jamais de `node_modules/` dans le clone ni dans l'archive.

```sh
cp -r <clone>/banc <dossier de travail>/banc
cd <dossier de travail>/banc && npm ci
```

Node 22 ou plus. Deux dépendances, épinglées à la version exacte (`package.json`) et figées (`package-lock.json`) :
`playwright-core` 1.64.1 et `@sparticuz/chromium` 153.0.0. Seuls `ecran.mjs` et `autotest.mjs` en ont besoin. `secrets.mjs`
et `autotest.mjs` demandent aussi `git`.

**La parade Chromium.** `npx playwright install` télécharge le navigateur depuis un CDN, refusé dans un bac à sable fermé :
ne pas l'essayer. Le navigateur vient du paquet npm `@sparticuz/chromium`, lancé par `playwright-core` avec
`executablePath: await chromium.executablePath()` et `args: chromium.args`, sans affichage. Ces arguments le font tourner
**en un seul processus** : fermer un contexte arrête alors tout le navigateur. Le contrôle d'écran lance donc **un
navigateur par rendu** et le ferme à la fin ; chaque rendu part ainsi d'un contexte neuf, stockage vide compris. Si
Chromium ne démarre pas, l'instrument s'arrête (code 2) avec la raison.

Les instruments se lancent ensuite depuis n'importe où, par le chemin du script :
`node <dossier de travail>/banc/rituel.mjs …`.

## 3 · Les cinq instruments

### Le rituel

```sh
node banc/rituel.mjs <dossier> [--sauvegardes <dossier>] [--combinaisons <dossier>] [--detail]
```

Mesure `<dossier>` (une archive déballée) et écrit **exactement** ces treize lignes, dans cet ordre (`<…>` = une valeur) :

```
fichiers: <n>
poids: <octets>
caches: <n>
syntaxe: <ok>/<total>
tests: <p> passed, <f> failed
sauvegardes: lues=<ok>/<total> schema=<SCHEMA|absent>
i18n: fr=<n> en=<n> manquantes=<n> orphelines=<n> inconnues=<n>
regles: donnees=<n> sans_source=<n> sans_texte=<n> doublons=<n> non_precisees=<n>
combinaisons: total=<n> permises=<n> abouties=<n> refusees=<n> indecises=<n> reference=<ok>/<n> couverture=<n>/<n>
horsligne: externes=<n> precache=<n|absent> manquants=<n> en_trop=<n>
version: code=<v|absente> changelog=<v|absente> cache=<nom|absent> coherente=<oui|non|sans-objet>
changelog: a_completer=<n>
empreinte: <sha256>
```

- **fichiers / poids** : tous les fichiers du dossier (récursif, fichiers réguliers), et la somme de leurs tailles.
- **caches** : les fichiers dont un segment de chemin est `node_modules`, `.npm` ou `__pycache__`, ou dont le nom est
  `.DS_Store`, `Thumbs.db`, se termine par `.log` ou `.pyc`.
- **syntaxe** : un contrôle de syntaxe sur chaque `.js` et `.mjs` du dossier, **lu comme un module ES** ; `ok` = ceux qui
  passent. Les échecs se listent sur la sortie d'erreur. *Piège connu : `node --check fichier.js`, sur un `.js` d'un dossier
  sans `package.json` à `"type": "module"`, laisse passer une erreur de syntaxe dès que le fichier utilise `import` ou
  `export`. Le rituel passe donc chaque fichier par l'entrée standard avec `--input-type=module --check`.*
- **tests** : `node --test` lancé sur une copie temporaire du dossier, sur `tests/**/*.test.js` ; nombres de tests passés et
  échoués (un fichier de test qui ne se charge pas compte pour un échec). Sans aucun fichier de test : `tests: aucun`. Les
  nombres sont lus dans le résumé final de `node --test` : un test qui écrit un faux résumé ne les change pas.
- **sauvegardes** : pour chaque `*.json` (premier niveau) du dossier des états de référence — par défaut
  `banc/sauvegardes/`, sinon `--sauvegardes` —, `lire()` du module `js/sauvegarde.js` **de la copie temporaire** ; `ok` =
  ceux lus sans exception. Sans module, `schema=absent` et `lues=0/<total>`.
- **i18n** : `fr`, `en` = nombre de clés ; `manquantes` = clés présentes dans une langue et pas dans l'autre (somme des deux
  sens) ; `orphelines` = clés de `fr.json` jamais utilisées ; `inconnues` = clés utilisées (distinctes) absentes de
  `fr.json`. Sans `i18n/fr.json` ni `i18n/en.json` : `i18n: absente`. Une clé utilisée est la valeur d'un attribut
  `data-i18n="…"` dans un `.html`, ou l'argument littéral d'un appel `t('…')` / `t("…")` dans un `.js`, hors de `tests/`.
- **regles** (le contrat est au §4) :
  - `donnees` : le nombre d'éléments de `DONNEES` ;
  - `sans_source` : les données sans `nonPrecise: true` dont `sources` est absente, vide, ou contient au moins une source
    invalide (livret inconnu, page non entière ou hors du livret) ; une donnée qui porte à la fois `nonPrecise: true` et des
    `sources` y compte aussi (contradictoire) ;
  - `sans_texte` : les données dont le texte manque, ou est vide une fois ôtés les espaces, dans au moins une langue ;
  - `doublons` : le nombre de données moins le nombre d'`id` distincts (une donnée sans `id` valable compte comme un
    doublon) ;
  - `non_precisees` : les données portant `nonPrecise: true`.

  Sans `js/regles.js` : `regles: absentes`. La sortie d'erreur dit l'`id` et la raison de chaque donnée fautive.
- **combinaisons** :
  - `total` : le produit des `AXES`, énuméré en entier ;
  - `permises` : celles où `permise()` rend exactement `true` ;
  - `abouties` : parmi les permises, celles où `miseEnPlace()` rend un tableau non vide, sans `id` répété, dont chaque `id`
    existe dans `DONNEES` ;
  - `refusees` : parmi les non permises, celles où `miseEnPlace()` lève une exception ;
  - `indecises` : celles où `permise()` répond autre chose que `true` ou `false` (exception et promesse comprises) ; elles
    restent comptées comme non permises ;
  - `reference` : les combinaisons de référence tenues, sur le nombre de fichiers `*.json` (premier niveau) de
    `banc/combinaisons/`, ou du dossier de `--combinaisons`. Une référence est tenue si `permise()` rend la valeur dite et,
    quand elle porte `etapes`, si `miseEnPlace()` rend exactement ces `id`, dans cet ordre. Ne sont **pas tenus**, mais
    comptent dans le total : un fichier illisible ou mal formé, une combinaison qui n'a pas exactement les axes d'`AXES`,
    chacun avec une valeur qui y figure (même type), et un fichier qui porte un autre champ que `combinaison`, `permise`,
    `etapes` ;
  - `couverture` : les valeurs d'axe prises par au moins une référence tenue, permise et portant `etapes`, sur le nombre de
    valeurs d'axe au total.

  Sans `js/regles.js` : `combinaisons: absentes`. La sortie d'erreur donne les vingt premières combinaisons permises non
  abouties, indécises ou non permises acceptées, chaque référence non tenue et chaque valeur d'axe non couverte.

  **Deux limites de cette mesure.** `abouties` prouve que les étapes rendues existent, **pas qu'aucune ne manque** ; seules les
  références avec `etapes` le prouvent, et `couverture` dit combien de valeurs d'axe elles touchent — des valeurs, pas des
  combinaisons.
- **Des règles illisibles arrêtent le rituel** (code 2, avec la raison, jamais une ligne de zéros) : un `js/regles.js` présent
  qui ne se charge pas ; un export absent ou du mauvais type (`LIVRETS` objet, `DONNEES` tableau, `AXES` objet non vide,
  `permise` et `miseEnPlace` fonctions) ; un axe qui n'est pas un tableau, un axe vide ou une valeur en double dans un axe ;
  plus de 200 000 combinaisons. Une exception ou une promesse dans `permise()` ou `miseEnPlace()`, elle, ne fait pas échouer
  l'instrument : la combinaison est indécise, ou n'est pas aboutie.
- **horsligne** : `externes` = occurrences de `http://` ou `https://` dans les `.html`, `.js`, `.mjs`, `.css`, `.json`,
  `.webmanifest` hors de `tests/`, commentaires compris, sauf les espaces de noms commençant par `http://www.w3.org/` et,
  dans `js/liens.js` seulement, les occurrences qui commencent une des valeurs (chaînes) de son export `LIENS` (la même
  adresse dans un autre fichier compte) ; `precache` = longueur de `PRECACHE` (ou `absent`) ; `manquants` = fichiers à
  couvrir absents de `PRECACHE` (comptés aussi quand `PRECACHE` est absent) ; `en_trop` = entrées de `PRECACHE` absentes du
  dossier.
- **version** : `code` = `VERSION` ; `changelog` = la version du premier titre `## vX.Y` ou `## vX.Y.Z` de `CHANGELOG.md` ;
  `cache` = `CACHE_NAME`. `coherente` = `oui` si les trois existent, que `code` égale `changelog` et que `cache` égale
  `dih-` + `code` ; `non` si l'un existe sans que tout cela tienne ; `sans-objet` si aucun n'existe.
- **changelog** : occurrences de `à compléter` (insensible à la casse) dans `CHANGELOG.md` (0 sans `CHANGELOG.md`).
- **empreinte** : le sha256 du texte formé, pour chaque fichier trié par chemin, de la ligne
  `<sha256 du fichier><deux espaces><chemin>` suivie de `\n` — exactement la sortie de `sha256sum` sur les fichiers triés.
- **`--detail`** ajoute, après les treize lignes, une ligne vide puis les lignes `sha256  chemin`, une par fichier.

### La mesure commune

```sh
node banc/ecart.mjs <base> <livre>
```

Compare deux dossiers par le sha256 de chaque fichier. Une ligne par fichier qui diffère, triées par chemin :
`A <chemin>` (ajouté), `M <chemin>` (modifié), `D <chemin>` (retiré) ; puis la dernière ligne :

```
ecart: ajoutes=<n> modifies=<n> retires=<n>
```

### Le contrôle d'écran

```sh
node banc/ecran.mjs <dossier> <controles.json> [--sortie <dossier>]
```

Sert `<dossier>` par un serveur statique du banc (`node:http`, `127.0.0.1`, port libre ; `index.html` pour `/`) et rend
chaque cas **16 fois** : quatre tailles, dans cet ordre (`tablette` 800 × 1280, `paysage` 1280 × 800 — la tablette couchée à
côté du plateau —, `telephone` 412 × 915, `etroit` 360 × 800 ; pixel 1, écran tactile et mobile émulés), deux langues
(`fr`, `en`), deux thèmes (`jour`, `nuit`) ; mouvement réduit. Chaque rendu part d'un contexte de navigateur neuf (stockage
vide).

**Le fichier de contrôles** (JSON) :

```json
{"cas": [{"nom": "accueil", "route": "#/", "etat": null, "verifs": [ … ]},
         {"nom": "partie", "route": "#/partie", "etat": "chemin/relatif/au/fichier-de-controles.json", "verifs": [ … ]}]}
```

Une vérification est l'une de :

```json
{"selecteur": "<css>", "compte": 2}
{"selecteur": "<css>", "texte": {"fr": "…", "en": "…"}}
{"selecteur": "<css>", "visible": true}
```

`compte` : nombre exact d'éléments. `texte` : texte du premier élément, espaces de bord retirés, égal à celui de la langue
du rendu. `visible` : le premier élément est visible. Le `nom` d'un cas ne doit pas contenir d'espace (il sert à lire les
lignes et à nommer les captures).

Si le cas a un `etat` (un état de partie, lu comme objet JSON), l'instrument charge la page, appelle
`window.__DIH__.importer(<objet>)`, attend la promesse, repart d'une page vierge, puis va sur la route avec
`?langue=…&theme=…` ; sinon il va directement sur la route. Il attend `data-pret="1"` sur `<html>` (10 s au plus ; au-delà,
toutes les vérifications du rendu comptent comme ratées). Les mesures de console et de requêtes sont celles de la page
rendue (après l'import, pas pendant).

**Mesures de chaque rendu** : les vérifications ; les messages de console de type `error` et les exceptions de page
(`console`) ; les adresses distinctes demandées à un autre hôte que le serveur du banc (`externes`) — une requête qui échoue
compte quand même ; le débord horizontal en pixels (`scrollWidth − clientWidth` de l'élément défilant du document, 0 au
mieux). Avant de mesurer, l'instrument laisse le réseau se calmer (au plus 5 s) pour que les erreurs tardives soient vues.

**Une ligne par rendu**, dans l'ordre cas → taille → langue → thème ; chaque vérification ratée est détaillée dessous, sur
une ligne en retrait de deux espaces :

```
<cas> <taille> <langue> <theme> verifs=<ok>/<n> console=<n> externes=<n> debord=<px>
  <selecteur> <détail de l'écart>
```

**Le hors-ligne réel**, une fois par exécution : contexte neuf, chargement de `/`, attente de
`navigator.serviceWorker.ready` (10 s au plus), passage hors ligne, rechargement, attente de `data-pret="1"` → `ok` ; pas de
service worker prêt → `sans-sw` ; rechargement en échec → `echec`.

**La dernière ligne** :

```
ecran: rendus=<n> verifs=<ok>/<n> console=<n> externes=<n> debords=<n> horsligne_reel=<ok|echec|sans-sw>
```

(`debords` = nombre de rendus au débord non nul ; `console` et `externes` sont des sommes.)

**Les relances** : le Chromium du paquet plante parfois à son lancement, sans lien avec l'application mesurée. Chaque
lancement se retente alors, jusqu'à 3 relances ; au-delà, l'instrument s'arrête en erreur. Le nombre de relances de
l'exécution s'écrit à la fin, sur la sortie d'erreur seulement, pour que la sortie standard reste identique d'une exécution à
l'autre : `ecran: relances=<n>`. La variable d'environnement `BANC_ECHECS_LANCEMENT=<n>` fait échouer les `<n>` premières
tentatives de lancement de l'exécution ; l'auto-essai s'en sert pour prouver la relance.

**Les captures** : une par rendu, page entière, en PNG, dans le dossier de sortie (par défaut `banc/sorties/`, ignoré par
git) : `<cas>_<taille>_<langue>_<theme>.png` (les caractères autres que lettres, chiffres, `.`, `_`, `-` du nom du cas y
sont remplacés par `_`). Elles se regardent à part ; le contrôle, lui, se lit sur les lignes.

### Les secrets

```sh
node banc/secrets.mjs <clone> <base> [--motif <expression>]
```

Lit, dans le clone git `<clone>` (sa racine), **les lignes ajoutées depuis le commit `<base>`** : le diff net
(`git diff <base> HEAD`), chaque commit de `<base>..HEAD` (un secret ajouté puis retiré se voit donc), les messages de ces
commits, et les noms des fichiers ajoutés ou renommés (une ligne lue chacun, au diff net et à chaque commit). Une ligne :

```
secrets: commits=<n> lignes=<n> secrets=<n> motif=<n|sans>
```

- `commits` : le nombre de commits de `<base>..HEAD` ;
- `lignes` : le nombre de lignes lues, messages et noms compris ; une même ligne vue au diff net et dans un commit compte
  deux fois, comme ses alertes ;
- `secrets` : les lignes qui portent un secret (ci-dessous) ;
- `motif` : les lignes qui répondent à l'expression régulière (JavaScript) de `--motif`, sensible à la casse ; `sans` si elle
  n'est pas donnée.

La sortie d'erreur dit chaque alerte par son commit court (ou `diff`, ou `message` suivi du commit), son fichier et le genre
du motif — **jamais la valeur trouvée** ; un nom de fichier qui la porte est masqué.

**Ce qui alerte** :

- par sa forme : l'identifiant d'une clé d'accès AWS (`AKIA…`, `ASIA…` — la clé secrète, elle, n'a pas de forme à elle : elle
  n'est vue que si elle est affectée à un mot-clé) ; les jetons GitHub, GitLab et Slack ; les clés Anthropic, OpenAI et
  Google ; une clé privée PEM ; `Bearer` suivi d'un jeton de 16 caractères ou plus ; des identifiants dans une adresse
  (`://<nom>:<valeur>@`) ;
- une affectation à un mot-clé, insensible à la casse : `password`, `passwd`, `mot de passe` (espaces, tirets ou soulignés),
  `mdp`, `secret`, `token`, `jeton`, `api key`, `clé api` ou `clé d'API` (avec ou sans accent), `private key`, avec ce qui le
  préfixe ou le suffixe. L'affectation est `=`, `:` ou `=>`. La valeur alerte :
  - entre guillemets : huit caractères ou plus sans espace, fermée par le même guillemet ;
  - nue : huit caractères ou plus sans espace, avec au moins un chiffre, ni appel de fonction, ni accès `a.b`, ne commençant
    ni par `$`, ni par `<`, ni par `{`, et pas de la forme `mot=nombre`. La ponctuation qui la ferme (`;`, `,`, guillemet)
    n'en fait pas partie.

**Angles morts assumés** : une valeur faite seulement de lettres minuscules sans accent, de tirets, de points et de soulignés
(un identifiant du code) n'alerte pas ; une valeur nue sans chiffre non plus, ni une valeur avec une espace. Un secret d'une
autre forme, coupé sur plusieurs lignes ou encodé, passe. C'est un filet, pas une preuve.

**Ce qu'il ne lit pas** : les étiquettes, les auteurs des commits, ce qui n'est pas commité.

Tout fichier est lu comme du texte pour les secrets, octets nuls retirés : ni un attribut `binary` ni un texte en UTF-16 n'y
soustraient les caractères ASCII (une lettre accentuée en UTF-16 n'est pas rétablie). L'expression de `--motif`, elle, ne lit
pas les fichiers dont les lignes ajoutées portent un octet nul (des octets quelconques répondraient au hasard) ; ils sont
nommés sur la sortie d'erreur. Un commit de fusion est lu contre son premier parent. Les greffes du clone (`info/grafts`) et
ses objets de remplacement sont ignorés.

**Code 2**, avec la raison, et jamais `secrets=0` par défaut : un `git` qui échoue (base inconnue, dossier qui n'est pas la
racine d'un clone), une `<base>` qui n'est pas un ancêtre de `HEAD`, une expression invalide, ou un commit à lire dont les
parents manquent (clone peu profond). Le commit de tête d'un clone peu profond, pris comme base, n'est pas relu.

L'instrument n'écrit rien dans le clone et n'exécute rien de ce qu'il porte (ni diff externe, ni conversion de texte, ni
transport). Ses motifs sont écrits de façon à ne pas se reconnaître eux-mêmes.

### L'auto-essai

```sh
node banc/autotest.mjs [--sortie <dossier>]
```

Voir le §5. Les captures de l'essai sain vont par défaut dans `banc/sorties/autotest/`.

## 4 · Le contrat entre le banc et l'application

Le banc mesure une application qui respecte ce contrat. Un élément absent du dossier mesuré n'est pas une erreur de
l'instrument : il s'affiche `absente`, `absent` ou `aucun` selon les lignes du §3.

1. **La version** : `js/version.js` exporte `VERSION`, une chaîne `vX.Y` ou `vX.Y.Z`.
2. **Le cache hors ligne** : `js/precache.js` exporte `CACHE_NAME` (chaîne) et `PRECACHE` (tableau de chemins relatifs à la
   racine, sans `./` ni `/` en tête). Règle de cohérence : `CACHE_NAME === "dih-" + VERSION`.
3. **Les fichiers que le cache doit couvrir** : tous les fichiers de l'archive **sauf** ceux sous `tests/`, les `*.md` et les
   fichiers dont le nom commence par `LICENSE`. Chacun figure dans `PRECACHE`, et `PRECACHE` ne nomme rien qui ne soit dans
   l'archive.
4. **L'état de la partie gardé sur l'appareil** : `js/sauvegarde.js` exporte `SCHEMA` (entier) et `lire(objet)`, qui prend
   l'objet JSON d'un état enregistré ou exporté et rend les données au schéma courant, ou lève une exception s'il est
   illisible. Les **états de référence** sont des fichiers `*.json` dans un dossier du banc (par défaut
   `banc/sauvegardes/`) : ils prouvent qu'une version neuve relit ceux d'avant.
5. **Les traductions** : `i18n/fr.json` et `i18n/en.json`, chacun un objet JSON plat `clé → texte`. Une clé utilisée est la
   valeur d'un attribut `data-i18n="…"` dans un `.html`, ou l'argument littéral d'un appel `t('…')` ou `t("…")` dans un `.js`
   hors de `tests/`. **Les clés dynamiques sont interdites** (le banc ne les voit pas).
6. **Les tests** : des fichiers `tests/**/*.test.js`, exécutables par `node --test` depuis la racine d'une copie du dossier
   (ils importent les modules de l'application par chemins relatifs).
7. **Le `CHANGELOG`** : `CHANGELOG.md` à la racine ; sa version est celle du **premier** titre de niveau 2 de la forme
   `## vX.Y` ou `## vX.Y.Z` (suivi de ce qu'on veut).
8. **L'écran** : la page est `index.html` à la racine ; les routes sont des ancres (`#/…`).
   - Langue et thème se forcent par l'adresse : `?langue=fr|en` et `?theme=jour|nuit`, sans être enregistrés.
   - **Prête** : quand l'écran demandé est rendu, l'application pose `data-pret="1"` sur `<html>`.
   - **Un état se pose** par `window.__DIH__.importer(objet)`, qui fait exactement ce que fait le bouton d'import d'un fichier
     d'état, et rend une promesse résolue quand c'est enregistré.
   - **Le hors-ligne** : un service worker (`sw.js` à la racine, enregistré par l'application) qui met en cache `PRECACHE`
     sous `CACHE_NAME`.
9. **Les liens déclarés** : `js/liens.js` exporte `LIENS`, un objet nom → adresse `https://…` : les adresses que
   l'utilisateur ouvre d'un toucher, jamais demandées par l'application ; le rituel ne les compte pas, le contrôle d'écran
   vérifie qu'aucune n'est demandée.
10. **Les règles du jeu** : `js/regles.js` exporte (lui-même ou par réexport) :
    - `LIVRETS` : un objet `code → { pages: <entier> }`, le nombre de pages de chaque livret officiel ;
    - `DONNEES` : un tableau de données. Chacune porte `id` (chaîne unique), `texte` (`{ fr, en }`, deux chaînes non vides)
      et **soit** `sources`, un tableau d'au moins un `{ livret, page }` — un code de `LIVRETS`, une page entière de 1 au
      nombre de pages du livret —, **soit** `nonPrecise: true`, quand aucun livret ne dit la règle (`sources` absent ou vide).
      Les autres champs sont libres : le banc les ignore ;
    - `AXES` : un objet non vide `nom → tableau de valeurs possibles`, non vide et sans doublon (la boîte de base, chaque
      extension, chaque module, le nombre de joueurs) ;
    - `permise(combinaison)` : `true` si la combinaison se joue ; une combinaison est un objet `nom d'axe → valeur` ;
    - `miseEnPlace(combinaison)` : la liste ordonnée des étapes, chacune un objet portant au moins `id`, celui d'une donnée
      de `DONNEES` ; elle **lève une exception** pour une combinaison non permise.

    Les **combinaisons de référence** sont des fichiers `*.json` dans un dossier du banc (par défaut `banc/combinaisons/`) :

    ```json
    {"combinaison": {"<axe>": "<valeur>"}, "permise": true, "etapes": ["<id>", "<id>"]}
    ```

    `combinaison` porte exactement les axes d'`AXES`. `etapes` est facultatif et réservé aux combinaisons permises.

Les fichiers `.js` sont des modules ES (le rituel les contrôle comme tels).

## 5 · L'auto-essai et ses défauts plantés

`banc/essai/` est une **mini-application d'essai** qui respecte tout le contrat et rien de plus : un jeu fictif de lanternes
(deux boîtes de base, une extension, de deux à quatre joueurs, une combinaison non permise, une règle non précisée, deux
livrets inventés), deux écrans (l'accueil avec un compteur, la partie avec sa mise en place), un service worker, un
manifeste, deux dictionnaires, deux thèmes, sept tests. Ce n'est pas l'application : elle n'est jamais copiée dans le code
servi. `banc/essai-sauvegardes/` porte son état de référence, `banc/essai-combinaisons/` ses combinaisons de référence,
`banc/essai-controles.json` ses deux cas d'écran (l'accueil sans état ; la la partie avec l'état de référence).

`node banc/autotest.mjs` copie l'essai dans un dossier temporaire et y passe le rituel et le contrôle d'écran : **l'essai
sain**. Il doit donner : `caches: 0` ; `syntaxe` total/total ; `tests` au moins 2 passés, 0 échoué ; états tous lus, au moins
un, `schema=1` ; `i18n` à zéro partout, au moins 3 clés ; `sans_source=0 sans_texte=0 doublons=0`, au moins quatre données et
une non précisée ; `abouties` = `permises`, `refusees` = `total` − `permises`, `indecises=0` ; références toutes tenues,
couverture complète ; `horsligne` à zéro partout ; `coherente=oui` ; `a_completer=0` ; à l'écran, toutes les vérifications
passées,
`console=0 externes=0 debords=0 horsligne_reel=ok`. Il vérifie aussi le déterminisme (deux exécutions identiques), la relance
d'un lancement en échec et que le dossier mesuré n'a pas bougé (empreinte avant = après).

Puis, pour chaque défaut, sur une **copie neuve de l'essai portant ce seul défaut**, il repasse l'instrument concerné et
vérifie que la mesure visée bouge comme attendu **et elle seule** (pour le rituel : toutes les autres lignes, hors
`fichiers`, `poids` et `empreinte`, restent égales à celles de l'essai sain ; pour l'écran : les autres compteurs de la ligne
`ecran:` restent à leur valeur saine). Une ligne par vérification, `ok` ou `ECHEC` avec la valeur mesurée entre crochets, et
la dernière ligne `autotest: <ok>/<n>`. Comme les autres instruments, il ne juge pas par son code de sortie : on lit la
dernière ligne et on cherche `ECHEC`. Il dure quelques minutes.

| # | défaut planté | ce qui doit bouger | où il est planté |
|---|---|---|---|
| D1 | un fichier sous `node_modules/` | `caches` +1 | `node_modules/x/README.md` (un `.js` ferait aussi bouger `syntaxe` et `manquants`) |
| D2 | une erreur de syntaxe dans un `.js` de l'application | `syntaxe` ok −1 | `js/app.js`, que les tests n'importent pas |
| D3 | un test qui échoue, ajouté | `tests` failed +1 | `tests/partie.test.js` (un nouveau fichier ferait bouger `syntaxe`) |
| D4 | un état de référence illisible (JSON valide que `lire()` refuse) | `sauvegardes` ok inchangé, total +1 | une copie du dossier des états |
| D5 | une clé retirée de `en.json` | `i18n` `manquantes` +1, `en` −1 | `i18n/en.json` |
| D6 | une clé utilisée dans le HTML et définie nulle part | `i18n` `inconnues` +1 | `index.html` |
| D7 | une URL `https://` dans une feuille de style | `horsligne` `externes` +1 | `css/style.css` |
| D8 | un fichier servi retiré de `PRECACHE` | `horsligne` `manquants` +1, `precache` −1 | `js/precache.js` |
| D9 | `VERSION` changée sans le `CHANGELOG` | `version` `coherente=non` | `js/version.js` |
| D10 | `à compléter` ajouté au `CHANGELOG` | `changelog` `a_completer` +1 | `CHANGELOG.md` |
| D11 | un élément de 2000 px de large sur l'écran du cas (plus large que la taille `paysage`) | écran : `debords` = rendus du cas | `js/app.js`, route `#/partie` |
| D12 | une erreur écrite en console au démarrage | écran : `console` = nombre de rendus | `js/app.js` |
| D13 | une image chargée depuis un hôte extérieur | écran : `externes` ≥ nombre de rendus | `js/app.js` ; Chromium signale aussi l'échec en console |
| D14 | le service worker non enregistré | écran : `horsligne_reel=sans-sw` | `js/app.js` |
| D15 | un texte de l'écran changé en FR | écran : vérifications ratées sur les rendus FR seuls | `i18n/fr.json` |
| D16 | (mesure commune) un fichier ajouté, un modifié, un retiré | `ecart: ajoutes=1 modifies=1 retires=1` et les trois lignes `A`, `M`, `D` justes | l'essai contre sa copie |
| D17 | une adresse déclarée dans `LIENS` | rien : `externes` reste à 0 | `js/liens.js` |
| D18 | la même adresse écrite dans un autre fichier | `horsligne` `externes` +1 | `js/app.js` |
| D19 | une donnée sans `sources` ni `nonPrecise` | `regles` `sans_source` +1 | `js/regles.js` |
| D20 | une page au-delà du livret | `regles` `sans_source` +1 | `js/regles.js` |
| D21 | un texte anglais vide | `regles` `sans_texte` +1 | `js/regles.js` |
| D22 | une donnée ajoutée avec un `id` déjà pris | `regles` `donnees` +1, `doublons` +1 | `js/regles.js` |
| D23 | une combinaison permise dont la mise en place échoue | `combinaisons` `abouties` −1 | `js/regles.js`, sur une combinaison qu'aucune référence ni aucun test ne prend |
| D24 | une combinaison non permise que `miseEnPlace()` accepte | `combinaisons` `refusees` −1 | `js/regles.js` |
| D25 | une référence fausse ajoutée (l'ordre des étapes inversé) | `combinaisons` `reference` total +1, tenues inchangées | une copie du dossier des combinaisons |
| D26 | des dépôts git d'essai : sain ; un secret ajouté ; ajouté puis retiré ; dans un message ; un `--motif` présent ; une base inconnue ; une base qui n'est pas un ancêtre | `secrets=0` ; puis au moins 1 pour chacun des trois ; `motif` au moins 1 ; code 2 pour les deux derniers | des dépôts temporaires ; les faux secrets sont assemblés à l'exécution |

**Un contrôle par cause** (`K…`), avec le rituel et l'instrument des secrets seulement, sans rendu d'écran :

| contrôles | ce qu'ils prouvent |
|---|---|
| K01 à K09 | chaque cause de `sans_source`, `sans_texte` et `doublons` ; `nonPrecise` avec `sources: []` reste admise |
| K10 à K17 | chaque cause d'une mise en place non aboutie et d'une réponse indécise de `permise()` |
| K20 à K32 | chaque cause d'une référence non tenue ; ce qui compte dans la couverture |
| K40 à K54 | chaque cause de règles illisibles (code 2) ; le module absent |
| K60 à K63 | l'environnement non transmis ; une fausse ligne de contrat et un faux résumé de tests sans effet |
| K70 à K110 | les affectations et les formes qui doivent alerter, et celles qui ne doivent pas |
| K111 à K121 | chaque genre de secret |
| K130 à K137 | les noms de fichiers, leur masquage, l'UTF-16, les binaires, les fusions, les greffes |

Le choix de **l'endroit** où planter un défaut est ce qui garantit « et elle seule » : un défaut qui ferait bouger une
deuxième ligne se replante ailleurs, on ne relâche pas la vérification.

## 6 · Le rituel de vérification

Pour un changement livré sur une branche, avec `base/` (l'archive de `main`) et `mesure/` (l'archive du commit de livraison,
`git archive HEAD`), déballées hors du clone :

1. **Le rituel, sur la base et sur la livraison.**
   ```sh
   node banc/rituel.mjs base
   node banc/rituel.mjs mesure
   ```
   La sortie sur `base/` égale les valeurs attendues de la base, ligne pour ligne ; celle sur `mesure/` se compare aux valeurs
   attendues après le changement.
2. **La mesure commune.**
   ```sh
   node banc/ecart.mjs base mesure
   ```
   La liste des fichiers ajoutés, modifiés, retirés égale celle qui est attendue.
3. **Le contrôle d'écran, avec les contrôles du changement.**
   ```sh
   node banc/ecran.mjs mesure <controles>.json --sortie <dossier hors du clone>
   ```
   Les lignes de rendu et la dernière ligne se comparent aux critères attendus ; les captures se regardent à part.
4. **Les secrets, sur le clone.**
   ```sh
   node banc/secrets.mjs <clone> <base>
   ```
   `secrets=0` attendu ; chaque alerte se lit et se traite avant de pousser.

Avant un premier usage, ou quand on doute du banc : `node banc/autotest.mjs` doit finir par `autotest: <n>/<n>`, sans aucune
ligne `ECHEC`.
