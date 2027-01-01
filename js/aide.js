// Lot v0.3 — les données de l'aide de jeu : les cases du plateau, les symboles et les termes, avec leurs sources ;
// le filtre des cases et la recherche des symboles. Ce module s'importe dans Node : ni DOM, ni stockage.
// Lot v0.8 — l'aide suit les boîtes prises : une entrée que l'extension change est doublée, l'ancienne et la neuve
// portant chacune son `si`, et tout passe par vaut().
// Lot v0.10 — de même pour Immortalité, seule ou avec Ix.
import { vaut } from './regles.js';

// Les icônes d'Agent, dans l'ordre du plateau.
export const ICONES = ['empereur', 'guilde', 'bene', 'fremen', 'landsraad', 'cite', 'commerce'];

// Une case : `icone` (l'icône d'Agent) ; `combat` ; `cout` (une ressource et un nombre ; null : de 2 à 5, au choix) ;
// `gains` (des paires sorte, nombre) ; `requis` (la Faction dont il faut 2 Influence) ; `echange` (détruire 1 carte pour
// en piocher 2) ; `vente` (des paires Épice, Solari) ; `controle` (à qui tient la case) ; `note` ; `page` (la page du
// livret dans chaque langue) ; `sources` (le livret anglais et la FAQ).
// Lot v0.8 — `si` (ce que la partie doit porter) ; `choix` (deux gains dont on prend l'un ; un troisième terme baisse le
// prix) ; `renvoi` (l'encadré d'« Une manche » qui en dit plus). La première source dit le livret de la page.
export const CASES = [
  {
    id: 'conspirer',
    icone: 'empereur',
    nom: { fr: 'Conspirer', en: 'Conspire' },
    cout: ['epice', 4],
    gains: [['influence', 1], ['solari', 5], ['troupe', 2], ['intrigue', 1]],
    page: { fr: 17, en: 17 },
    sources: [{ livret: 'base', page: 17 }],
  },
  {
    id: 'richesse',
    icone: 'empereur',
    nom: { fr: 'Richesse', en: 'Wealth' },
    gains: [['influence', 1], ['solari', 2]],
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
  },
  {
    id: 'long-courrier',
    icone: 'guilde',
    nom: { fr: 'Long-Courrier', en: 'Heighliner' },
    combat: true,
    cout: ['epice', 6],
    gains: [['influence', 1], ['troupe', 5], ['eau', 2]],
    page: { fr: 18, en: 17 },
    sources: [{ livret: 'base', page: 17 }],
  },
  {
    id: 'espace-plisse',
    icone: 'guilde',
    nom: { fr: 'Espace Plissé', en: 'Foldspace' },
    gains: [['influence', 1], ['espace', 1]],
    note: {
      fr: 'La carte vient de la Réserve et va dans votre défausse.',
      en: 'The card comes from the Reserve and goes to your discard pile.',
    },
    page: { fr: 17, en: 17 },
    sources: [{ livret: 'base', page: 17 }, { livret: 'base', page: 11 }],
  },
  {
    id: 'selection-genetique',
    icone: 'bene',
    nom: { fr: 'Sélection Génétique', en: 'Selective Breeding' },
    cout: ['epice', 2],
    gains: [['influence', 1]],
    echange: true,
    note: {
      fr: 'L’échange est facultatif : sans carte détruite, pas de pioche.',
      en: 'The trade is optional: no card trashed, no cards drawn.',
    },
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }, { livret: 'base', page: 9 }, { livret: 'faq', page: 3 }],
  },
  {
    id: 'secrets',
    icone: 'bene',
    nom: { fr: 'Secrets', en: 'Secrets' },
    gains: [['influence', 1], ['intrigue', 1], ['vol', 1]],
    note: {
      fr: 'Chaque adversaire qui tient au moins 4 cartes Intrigue vous en cède une, prise au hasard.',
      en: 'Each opponent holding at least 4 Intrigue cards hands you one, picked at random.',
    },
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
  },
  {
    id: 'guerriers-endurcis',
    icone: 'fremen',
    nom: { fr: 'Guerriers Endurcis', en: 'Hardy Warriors' },
    combat: true,
    cout: ['eau', 1],
    gains: [['influence', 1], ['troupe', 2]],
    page: { fr: 17, en: 17 },
    sources: [{ livret: 'base', page: 17 }],
  },
  {
    id: 'distilles',
    icone: 'fremen',
    nom: { fr: 'Distilles', en: 'Stillsuits' },
    combat: true,
    gains: [['influence', 1], ['eau', 1]],
    page: { fr: 17, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
  },
  {
    id: 'haut-conseil',
    icone: 'landsraad',
    nom: { fr: 'Haut Conseil', en: 'High Council' },
    cout: ['solari', 5],
    gains: [['persuasion', 2]],
    note: {
      fr: 'Une seule fois par partie. Votre jeton Conseiller prend un siège libre ; la Persuasion revient à chacun de vos tours Révélation.',
      en: 'Once per game. Your Councilor token takes a free seat; the Persuasion comes back on each of your Reveal turns.',
    },
    page: { fr: 18, en: 17 },
    sources: [{ livret: 'base', page: 17 }],
  },
  {
    id: 'hall-oratoire',
    icone: 'landsraad',
    nom: { fr: 'Hall de l’Oratoire', en: 'Hall of Oratory' },
    gains: [['troupe', 1], ['persuasion', 1]],
    note: {
      fr: 'La Persuasion arrive à votre tour Révélation, si l’un de vos Agents est ici.',
      en: 'The Persuasion comes on your Reveal turn, if one of your Agents is here.',
    },
    page: { fr: 18, en: 17 },
    sources: [{ livret: 'base', page: 17 }],
    si: { ix: false },
  },
  {
    id: 'negociation-technologie',
    icone: 'landsraad',
    si: { ix: true },
    nom: { fr: 'Négociation de Technologie', en: 'Tech Negotiation' },
    choix: [['technologie', 1, -1], ['negociateur', 1]],
    gains: [['persuasion', 1]],
    note: {
      fr: 'Dans les deux cas, la Persuasion arrive à votre tour Révélation, si l’un de vos Agents est ici. Cette case est sur le plateau Ix.',
      en: 'Either way, the Persuasion comes on your Reveal turn, if one of your Agents is here. This space is on the Ix board.',
    },
    renvoi: 'technologies',
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 4 }],
    page: { fr: 12, en: 12 },
  },
  {
    id: 'mentat',
    icone: 'landsraad',
    nom: { fr: 'Mentat', en: 'Mentat' },
    cout: ['solari', 2],
    gains: [['carte', 1], ['mentat', 1]],
    note: {
      fr: 'S’il est sur sa case, le Mentat vous sert d’Agent de plus pour cette manche. Il y retourne au Rappel.',
      en: 'If it is on its space, the Mentat serves you as an extra Agent this round. It goes back at Recall.',
    },
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
  },
  {
    id: 'rallier-troupes',
    icone: 'landsraad',
    nom: { fr: 'Rallier des Troupes', en: 'Rally Troops' },
    cout: ['solari', 4],
    gains: [['troupe', 4]],
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
    si: { ix: false },
  },
  {
    id: 'cuirasse',
    icone: 'landsraad',
    si: { ix: true },
    nom: { fr: 'Cuirassé', en: 'Dreadnought' },
    cout: ['solari', 3],
    gains: [['cuirasse', 1], ['technologie', 1]],
    note: {
      fr: 'Les deux, ou un seul. La tuile se paie en plus, en Épice ; la case n’en baisse pas le prix. Cette case est sur le plateau Ix.',
      en: 'Both, or just one. You still pay for the tile in spice; this space takes nothing off its price. This space is on the Ix board.',
    },
    renvoi: 'technologies',
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 4 }],
    page: { fr: 12, en: 12 },
  },
  {
    id: 'maitre-armes',
    icone: 'landsraad',
    nom: { fr: 'Maître d’Armes', en: 'Swordmaster' },
    cout: ['solari', 8],
    gains: [['agent', 1]],
    note: {
      fr: 'Une seule fois par partie. Le troisième Agent sert dès cette manche, et jusqu’à la fin.',
      en: 'Once per game. The third Agent is ready this very round, and stays to the end.',
    },
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
  },
  {
    id: 'arrakeen',
    icone: 'cite',
    nom: { fr: 'Arrakeen', en: 'Arrakeen' },
    combat: true,
    gains: [['troupe', 1], ['carte', 1]],
    controle: ['solari', 1],
    page: { fr: 17, en: 17 },
    sources: [{ livret: 'base', page: 17 }, { livret: 'base', page: 10 }],
  },
  {
    id: 'carthag',
    icone: 'cite',
    nom: { fr: 'Carthag', en: 'Carthag' },
    combat: true,
    gains: [['troupe', 1], ['intrigue', 1]],
    controle: ['solari', 1],
    page: { fr: 17, en: 17 },
    sources: [{ livret: 'base', page: 17 }, { livret: 'base', page: 10 }],
  },
  {
    id: 'station-recherche',
    icone: 'cite',
    nom: { fr: 'Station de Recherche', en: 'Research Station' },
    combat: true,
    cout: ['eau', 2],
    gains: [['carte', 3]],
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
    si: { immortality: false },
  },
  {
    // Lot v0.10
    id: 'station-recherche-im',
    icone: 'cite',
    si: { immortality: true },
    nom: { fr: 'Station de Recherche', en: 'Research Station' },
    combat: true,
    cout: ['eau', 2],
    gains: [['carte', 2], ['recherche', 1]],
    renvoi: 'bene-tleilax',
    sources: [{ livret: 'immortality', page: 16 }, { livret: 'immortality', page: 6 }],
    page: { fr: 16, en: 16 },
  },
  {
    id: 'sietch-tabr',
    icone: 'cite',
    nom: { fr: 'Sietch Tabr', en: 'Sietch Tabr' },
    combat: true,
    requis: 'fremen',
    gains: [['troupe', 1], ['eau', 1]],
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }, { livret: 'base', page: 9 }],
  },
  {
    id: 'vendre-melange',
    icone: 'commerce',
    nom: { fr: 'Vendre le Mélange', en: 'Sell Melange' },
    cout: ['epice', null],
    gains: [],
    vente: [[2, 6], [3, 8], [4, 10], [5, 12]],
    note: {
      fr: 'Un seul échange par tour.',
      en: 'One trade per turn.',
    },
    page: { fr: 18, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
    si: { ix: false },
  },
  {
    id: 'contrebande',
    icone: 'commerce',
    si: { ix: true },
    nom: { fr: 'Contrebande', en: 'Smuggling' },
    gains: [['solari', 1], ['cargo', 1]],
    note: {
      fr: 'Un mouvement : une case vers le haut, ou retour en bas pour prendre les récompenses.',
      en: 'One move: one space up, or back to the bottom to collect the rewards.',
    },
    renvoi: 'cargo',
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 5 }],
    page: { fr: 12, en: 12 },
  },
  {
    id: 'conclure-contrat',
    icone: 'commerce',
    nom: { fr: 'Conclure un Contrat', en: 'Secure Contract' },
    gains: [['solari', 3]],
    page: { fr: 17, en: 18 },
    sources: [{ livret: 'base', page: 18 }],
    si: { ix: false },
  },
  {
    id: 'expedition-interstellaire',
    icone: 'commerce',
    si: { ix: true },
    requis: 'guilde',
    nom: { fr: 'Expédition Interstellaire', en: 'Interstellar Shipping' },
    gains: [['cargo', 2]],
    note: {
      fr: 'Deux mouvements, l’un après l’autre : chaque fois, monter ou rentrer.',
      en: 'Two moves, one after the other: each time, go up or go back.',
    },
    renvoi: 'cargo',
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 5 }],
    page: { fr: 12, en: 12 },
  },
  {
    id: 'bassin-imperial',
    icone: 'commerce',
    nom: { fr: 'Bassin Impérial', en: 'Imperial Basin' },
    combat: true,
    gains: [['epice', 1], ['bonus', 1]],
    controle: ['epice', 1],
    page: { fr: 17, en: 18 },
    sources: [{ livret: 'base', page: 18 }, { livret: 'base', page: 10 }],
  },
  {
    id: 'bassin-hagga',
    icone: 'commerce',
    nom: { fr: 'Bassin de Hagga', en: 'Hagga Basin' },
    combat: true,
    cout: ['eau', 1],
    gains: [['epice', 2], ['bonus', 1]],
    page: { fr: 17, en: 17 },
    sources: [{ livret: 'base', page: 17 }],
  },
  {
    id: 'grande-etendue',
    icone: 'commerce',
    nom: { fr: 'La Grande Étendue', en: 'The Great Flat' },
    combat: true,
    cout: ['eau', 2],
    gains: [['epice', 3], ['bonus', 1]],
    page: { fr: 17, en: 17 },
    sources: [{ livret: 'base', page: 17 }],
  },
];

// Un symbole : `dessins`, `nom`, `texte`, `sources`, `mots` (des mots voisins, pour la recherche seulement, jamais
// affichés). Lot v0.8 — `si` et `renvoi`, comme pour une case.
export const SYMBOLES = [
  {
    id: 'acquerir',
    dessins: ['acquerir'],
    nom: { fr: 'Acquérir', en: 'Acquire' },
    texte: {
      fr: 'Un encadré sous le coût de la carte. Son effet joue une fois, au moment où vous prenez la carte ; il ne revient pas quand vous la jouez.',
      en: 'A box below the card’s cost. Its effect happens once, when you take the card; it does not come back when you play it.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'acheter buy',
    si: { ix: false },
  },
  {
    id: 'acquerir-ix',
    dessins: ['acquerir'],
    nom: { fr: 'Acquérir', en: 'Acquire' },
    texte: {
      fr: 'Un encadré sous le coût d’une carte, ou l’effet d’acquisition d’une tuile Technologie. Il joue une fois, au moment où vous la prenez ; il ne revient pas ensuite.',
      en: 'A box below a card’s cost, or the acquire effect of a Tech tile. It happens once, when you take it; it does not come back later.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'ix', page: 4 }],
    mots: 'acheter buy',
    si: { ix: true },
  },
  {
    id: 'espace',
    dessins: ['espace'],
    nom: { fr: 'Espace Plissé', en: 'Foldspace' },
    texte: {
      fr: 'Prenez une carte Espace Plissé à la Réserve. Seul ce symbole permet de l’avoir.',
      en: 'Take a Foldspace card from the Reserve. Only this symbol lets you have one.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'faq', page: 2 }],
    mots: 'spirale rouge red',
  },
  {
    id: 'agent',
    dessins: ['agent'],
    nom: { fr: 'Agent', en: 'Agent' },
    texte: {
      fr: 'Votre troisième Agent. Il se gagne sur la case Maître d’Armes et vous reste jusqu’à la fin de la partie.',
      en: 'Your third Agent. You gain it on the Swordmaster space and keep it to the end of the game.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'pion pawn gris plus grey',
  },
  {
    id: 'alliance',
    dessins: ['alliance'],
    nom: { fr: 'Alliance', en: 'Alliance' },
    texte: {
      fr: 'L’effet demande de détenir le jeton Alliance de la Faction montrée.',
      en: 'The effect needs you to hold the Alliance token of the Faction shown.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'jeton token',
  },
  {
    id: 'controle',
    dessins: ['controle'],
    nom: { fr: 'Contrôle', en: 'Control' },
    texte: {
      fr: 'Récompense d’un Conflit gagné pour Arrakeen, Carthag ou le Bassin Impérial : votre marqueur prend le drapeau de la case, même s’il y en avait un autre. Quand un Conflit revient sur un lieu à vous, vous pouvez y déployer 1 troupe de votre réserve.',
      en: 'The prize for winning a Conflict over Arrakeen, Carthag or Imperial Basin: your marker takes that space’s flag, even from someone else. When a new Conflict comes up over a place you hold, you may deploy 1 troop to it from your supply.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 10 }],
    mots: 'drapeau flag',
    si: { ix: false },
  },
  {
    id: 'controle-ix',
    dessins: ['controle'],
    nom: { fr: 'Contrôle', en: 'Control' },
    texte: {
      fr: 'Récompense d’un Conflit gagné pour Arrakeen, Carthag ou le Bassin Impérial : votre marqueur prend le drapeau de la case, même s’il y en avait un autre. Tant qu’un cuirassé est posé dessus, c’est lui qui contrôle le lieu. Quand un Conflit revient sur un lieu à vous, vous pouvez y déployer 1 troupe de votre réserve.',
      en: 'The prize for winning a Conflict over Arrakeen, Carthag or Imperial Basin: your marker takes that space’s flag, even from someone else. While a dreadnought sits on it, the dreadnought holds the place. When a new Conflict comes up over a place you hold, you may deploy 1 troop to it from your supply.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 10 }, { livret: 'ix', page: 6 }],
    mots: 'drapeau flag',
    si: { ix: true },
  },
  {
    id: 'carte',
    dessins: ['carte'],
    nom: { fr: 'Piocher une carte', en: 'Draw a card' },
    texte: {
      fr: 'De votre propre deck. S’il est vide, mélangez votre défausse pour en refaire un, puis continuez.',
      en: 'From your own deck. If it runs out, shuffle your discard pile into a new one and carry on.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'pioche vert verte green',
  },
  {
    id: 'intrigue',
    dessins: ['intrigue'],
    nom: { fr: 'Piocher une Intrigue', en: 'Draw an Intrigue card' },
    texte: {
      // Lot v0.9
      fr: 'Personne d’autre ne la voit avant que vous la jouiez ; vous, vous pouvez la relire quand vous voulez.',
      en: 'It stays face down until you play it. You can check it whenever you like.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'pioche noir noire or black gold',
  },
  {
    id: 'lien',
    dessins: ['lien'],
    nom: { fr: 'Lien Fremen', en: 'Fremen Bond' },
    texte: {
      fr: 'L’effet demande une autre carte Fremen en jeu devant vous. Deux cartes à Lien Fremen s’aident l’une l’autre, dans n’importe quel ordre.',
      en: 'The effect needs another Fremen card in play in front of you. Two Fremen Bond cards help each other, in either order.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: '',
  },
  {
    id: 'enjeu',
    dessins: ['enjeu'],
    nom: { fr: 'En jeu', en: 'In play' },
    texte: {
      fr: 'Les cartes que vous avez jouées ou révélées cette manche. Elles comptent comme en jeu jusqu’au nettoyage qui finit votre tour Révélation, sauf si on les détruit avant.',
      en: 'The cards you have played or revealed this round. They count as in play until the clean-up that ends your Reveal turn, unless trashed before.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: '',
  },
  {
    id: 'requis',
    dessins: ['requis'],
    nom: { fr: 'Influence requise', en: 'Influence needed' },
    texte: {
      fr: 'L’effet demande au moins ce niveau d’Influence avec la Faction montrée.',
      en: 'The effect needs at least that much Influence with the Faction shown.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'condition',
  },
  {
    id: 'influence',
    dessins: ['inf-empereur', 'inf-guilde', 'inf-bene', 'inf-fremen'],
    nom: { fr: 'Gagner de l’Influence', en: 'Gain Influence' },
    texte: {
      fr: 'Un cran de plus sur la piste de la Faction montrée : Empereur, Guilde Spatiale, Bene Gesserit ou Fremen.',
      en: 'One step up the track of the Faction shown: Emperor, Spacing Guild, Bene Gesserit or Fremen.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 7 }],
    mots: 'faction losange fleche diamond arrow',
  },
  {
    id: 'choix',
    dessins: ['choix-1', 'choix-2', 'choix-moins'],
    nom: { fr: 'Influence au choix', en: 'Influence of your choice' },
    texte: {
      fr: 'Une de plus, deux de plus ou une de moins, avec la Faction que vous voulez. Les deux de plus vont à la même.',
      en: 'One up, two up or one down, with any Faction you like. The two up go to the same one.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'faction losange fleche diamond arrow',
  },
  {
    id: 'perdre',
    dessins: ['perdre'],
    nom: { fr: 'Perdre une troupe', en: 'Lose a troop' },
    texte: {
      fr: 'Elle part dans votre réserve, pas dans la garnison.',
      en: 'It goes to your supply, not to your garrison.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: '',
  },
  {
    id: 'faiseur',
    dessins: ['faiseur'],
    nom: { fr: 'Faiseur', en: 'Maker' },
    texte: {
      fr: 'Il marque trois cases : La Grande Étendue, Bassin de Hagga, Bassin Impérial. Celle qui est sans Agent à la phase Faiseurs reçoit 1 Épice bonus. Qui y envoie un Agent ramasse tout le bonus.',
      en: 'It marks three spaces: The Great Flat, Hagga Basin, Imperial Basin. Each one with no Agent in the Makers phase receives 1 bonus spice. Whoever sends an Agent there collects the whole bonus.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 13 }],
    mots: 'ver worm epice spice',
  },
  {
    id: 'mentat',
    dessins: ['mentat'],
    nom: { fr: 'Mentat', en: 'Mentat' },
    texte: {
      fr: 'Prenez-le sur sa case, jamais ailleurs : il vous donne un tour Agent de plus. Gagné dans un Conflit, il vous attend pour la manche suivante au lieu de rentrer.',
      en: 'Take it from its own space, never from elsewhere: it gives you one more Agent turn. Won in a Conflict, it waits with you for the next round instead of going back.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'noir black silhouette',
  },
  {
    id: 'cout',
    dessins: ['cout'],
    nom: { fr: 'Payer un coût', en: 'Paying a cost' },
    texte: {
      fr: 'Avant la flèche, le coût ; après, l’effet. Vous pouvez refuser, et l’effet ne vient pas. Un même coût ne se paie qu’une fois. Une carte Intrigue, elle, ne se joue qu’en payant son coût.',
      en: 'Before the arrow, the cost; after it, the effect. You may decline, and the effect does not happen. You pay a given cost only once. An Intrigue card, though, can only be played by paying its cost.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'faq', page: 2 }, { livret: 'faq', page: 3 }],
    mots: 'fleche arrow triangle',
  },
  {
    id: 'persuasion',
    dessins: ['persuasion'],
    nom: { fr: 'Persuasion', en: 'Persuasion' },
    texte: {
      fr: 'De quoi acheter des cartes de la Rangée Imperium et de la Réserve, à votre tour Révélation. Le reste est perdu.',
      en: 'What you buy Imperium Row and Reserve cards with, on your Reveal turn. Any left over is lost.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 11 }],
    mots: 'acheter buy losange bleu diamond blue',
    si: { immortality: false },
  },
  {
    // Lot v0.10
    id: 'persuasion-im',
    dessins: ['persuasion'],
    nom: { fr: 'Persuasion', en: 'Persuasion' },
    texte: {
      fr: 'De quoi acheter des cartes de la Rangée Imperium et de la Réserve, à votre tour Révélation. Le reste est perdu. Les cartes de la Rangée Tleilaxu, elles, se paient en Spécimens.',
      en: 'What you buy Imperium Row and Reserve cards with, on your Reveal turn. Any left over is lost. Tleilaxu Row cards are paid for in specimens instead.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 11 }, { livret: 'immortality', page: 8 }],
    mots: 'acheter buy losange bleu diamond blue',
    si: { immortality: true },
  },
  {
    id: 'rappel',
    dessins: ['rappel'],
    nom: { fr: 'Rappeler un Agent', en: 'Recall an Agent' },
    texte: {
      fr: 'L’un de vos Agents revient sur votre Dirigeant, prêt à repartir dans la même manche.',
      en: 'One of your Agents comes back to your Leader, ready to go out again in the same round.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: '',
  },
  {
    id: 'ressources',
    dessins: ['solari', 'epice', 'eau'],
    nom: { fr: 'Solari, Épice, eau', en: 'Solari, spice, water' },
    texte: {
      fr: 'Les trois ressources. On les prend à la banque, on les y rend ; le chiffre dit combien.',
      en: 'The three resources. They come from the bank and go back to it; the number says how many.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'argent money rond gris hexagone orange goutte bleue coin drop',
  },
  {
    id: 'repli',
    dessins: ['repli'],
    nom: { fr: 'Replier une troupe', en: 'Retreat a troop' },
    texte: {
      fr: 'Elle quitte le Conflit et rentre dans votre garnison.',
      en: 'It leaves the Conflict and returns to your garrison.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: '',
  },
  {
    id: 'anneau',
    dessins: ['anneau'],
    nom: { fr: 'Chevalière', en: 'Signet Ring' },
    texte: {
      fr: 'Jouez votre carte Chevalière à un tour Agent : elle déclenche la capacité de votre Dirigeant qui porte ce symbole.',
      en: 'Play your Signet Ring card on an Agent turn: it sets off your Leader’s ability with this symbol.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'bague anneau ring',
  },
  {
    id: 'vol',
    dessins: ['vol'],
    nom: { fr: 'Vol d’Intrigue', en: 'Steal Intrigue' },
    texte: {
      fr: 'Chaque adversaire qui tient au moins 4 cartes Intrigue vous en cède une, prise au hasard.',
      en: 'Each opponent holding at least 4 Intrigue cards hands you one, picked at random.',
    },
    sources: [{ livret: 'base', page: 16 }],
    mots: 'voler',
  },
  {
    id: 'epee',
    dessins: ['epee'],
    nom: { fr: 'Épée', en: 'Sword' },
    texte: {
      fr: '+1 force par épée dans le Conflit. Sans troupe engagée, la force reste à 0.',
      en: '+1 strength per sword in the Conflict. With no troop there, your strength stays at 0.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 11 }],
    mots: 'combat rouge red',
    si: { ix: false },
  },
  {
    id: 'epee-ix',
    dessins: ['epee'],
    nom: { fr: 'Épée', en: 'Sword' },
    texte: {
      fr: '+1 force par épée dans le Conflit. Sans troupe ni cuirassé engagé, la force reste à 0.',
      en: '+1 strength per sword in the Conflict. With no troop or dreadnought there, your strength stays at 0.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'base', page: 11 }, { livret: 'ix', page: 6 }],
    mots: 'combat rouge red',
    si: { ix: true },
  },
  {
    id: 'detruire',
    dessins: ['detruire'],
    nom: { fr: 'Détruire une carte', en: 'Trash a card' },
    texte: {
      fr: 'Prise dans votre main, votre défausse ou en jeu, elle quitte la partie ; une carte de la Réserve rejoint sa pile. C’est facultatif, sauf pour payer un coût ou si la carte dit de se détruire elle-même.',
      en: 'Taken from your hand, your discard pile or in play, it leaves the game; a Reserve card rejoins its stack. It is optional, except to pay a cost or when a card says to trash itself.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'faq', page: 3 }],
    mots: 'supprimer remove croix cross',
  },
  {
    id: 'troupe',
    dessins: ['troupe'],
    nom: { fr: 'Troupe', en: 'Troop' },
    texte: {
      fr: 'Un cube passe de votre réserve à votre garnison. S’il arrive au tour où vous envoyez un Agent sur une case de Combat, il peut aller droit au Conflit.',
      en: 'One cube moves from your supply to your garrison. If it arrives on a turn when your Agent goes to a Combat space, it may go straight to the Conflict.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'faq', page: 4 }],
    mots: 'recruter recruit cube gris grey',
    si: { immortality: false },
  },
  {
    // Lot v0.10
    id: 'troupe-im',
    dessins: ['troupe'],
    nom: { fr: 'Troupe', en: 'Troop' },
    texte: {
      fr: 'Un cube passe de votre réserve à votre garnison. S’il arrive au tour où vous envoyez un Agent sur une case de Combat, ou jouez une carte à l’icône Combat, il peut aller droit au Conflit.',
      en: 'One cube moves from your supply to your garrison. If it arrives on a turn when your Agent goes to a Combat space, or you play a card with the Combat icon, it may go straight to the Conflict.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'faq', page: 4 }, { livret: 'immortality', page: 16 }],
    mots: 'recruter recruit cube gris grey',
    si: { immortality: true },
  },
  {
    id: 'pv',
    dessins: ['pv'],
    nom: { fr: 'Point de Victoire', en: 'Victory Point' },
    texte: {
      fr: 'Votre marqueur Score monte d’un cran, ou descend d’un cran si vous perdez le point. Au-delà de 12, continuez à compter.',
      en: 'Your Score marker goes up a step, or down a step if you lose the point. Past 12, keep counting.',
    },
    sources: [{ livret: 'base', page: 16 }, { livret: 'faq', page: 4 }],
    mots: 'score pv vp soleil or gold sun',
  },
  {
    id: 'technologie',
    si: { ix: true },
    dessins: ['technologie', 'technologie-1', 'technologie-2'],
    nom: { fr: 'Acquérir une Technologie', en: 'Acquire Tech' },
    texte: {
      fr: 'Vous pouvez prendre une tuile visible du plateau Ix en payant son prix en Épice ; découvrez ensuite la suivante de la pile. Le −1 ou le −2 baisse ce prix, sans passer sous 0 ; on ne cumule pas ceux de deux symboles.',
      en: 'You may take one face-up tile from the Ix board by paying its price in spice; then turn up the next one in that stack. The -1 or -2 lowers that price, never below 0; you cannot add up those of two icons.',
    },
    renvoi: 'technologies',
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 4 }],
    mots: 'tuile tile réduction discount ix acheter buy engrenage gear vert green',
  },
  {
    id: 'negociateur',
    si: { ix: true },
    dessins: ['negociateur'],
    nom: { fr: 'Négociation de Technologie', en: 'Tech Negotiation' },
    texte: {
      fr: 'Vous pouvez envoyer une troupe de votre réserve sur Ix : elle devient Négociateur. Plus tard, quand vous achetez une Technologie, reprenez-en autant que vous voulez dans votre réserve : 1 Épice de moins pour chacun.',
      en: 'You may send a troop from your supply to Ix as a Negotiator. Later, when you buy a Tech tile, take back as many of them as you like to your supply: 1 spice less for each.',
    },
    renvoi: 'technologies',
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 4 }],
    mots: 'négociateur négocier negotiator negotiate ix tuile tile engrenage gear vert green',
  },
  {
    id: 'cargo',
    si: { ix: true },
    dessins: ['cargo'],
    nom: { fr: 'Cargo', en: 'Freighter' },
    texte: {
      fr: 'Vous pouvez monter votre Cargo d’une case sur la piste d’Expédition, ou le ramener tout en bas : vous prenez alors les récompenses de sa case et de toutes celles du dessous, dans l’ordre voulu. Tout en haut, il ne peut que rentrer.',
      en: 'You may move your Freighter one space up the Shipping track, or bring it back to the bottom: you then take the rewards of its space and of every space below, in any order. From the top, it can only go back.',
    },
    renvoi: 'cargo',
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 5 }],
    mots: 'piste expédition shipping track ix bouclier shield',
  },
  {
    id: 'dividendes',
    si: { ix: true },
    dessins: ['dividendes'],
    nom: { fr: 'Dividendes', en: 'Dividends' },
    texte: {
      fr: '5 Solari pour vous, 1 Solari pour chaque adversaire.',
      en: '5 Solari for you, 1 Solari for each opponent.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 5 }],
    mots: 'chom choam solari cargo',
  },
  {
    id: 'cuirasse',
    si: { ix: true },
    dessins: ['cuirasse'],
    nom: { fr: 'Cuirassé', en: 'Dreadnought' },
    texte: {
      fr: 'Vous pouvez prendre un cuirassé de votre réserve : il va en garnison, ou droit au Conflit si votre Agent est parti sur une case de Combat ce tour-ci. Vous n’en avez que deux. Engagé, il vaut 3 de force.',
      en: 'You may take a dreadnought from your supply: it goes to your garrison, or straight to the Conflict if your Agent went to a Combat space this turn. You only have two. In the Conflict, it is worth 3 strength.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 6 }],
    mots: 'vaisseau ship force strength ix unité unit',
  },
  {
    id: 'unite',
    si: { ix: true },
    dessins: ['troupe', 'cuirasse'],
    nom: { fr: 'Unité', en: 'Unit' },
    texte: {
      fr: 'Une troupe ou un cuirassé. Une carte qui dit « troupe », du jeu de base ou d’Ix, ne concerne pas les cuirassés.',
      en: 'A troop or a dreadnought. A card that says “troop”, from the base game or from Ix, does not affect dreadnoughts.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 6 }],
    mots: '',
  },
  {
    id: 'defausser',
    si: { ix: true },
    dessins: ['defausser'],
    nom: { fr: 'Défausser une carte', en: 'Discard a card' },
    texte: {
      fr: 'Une carte de votre main, que vous choisissez ; pas une Intrigue. C’est le plus souvent le prix d’un autre effet : sans carte défaussée, pas d’effet.',
      en: 'A card from your hand, your choice; not an Intrigue card. It is mostly the price of another effect: no card discarded, no effect.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 7 }],
    mots: 'jeter main hand',
  },
  {
    id: 'decharger',
    si: { ix: true },
    dessins: ['decharger'],
    nom: { fr: 'Décharger', en: 'Unload' },
    texte: {
      fr: 'La zone Révélation de cette carte joue aussi quand vous la défaussez de votre main, même à cause d’un adversaire, ou quand vous la détruisez. Ce symbole ne permet pas, à lui seul, de le faire.',
      en: 'This card’s Reveal box also takes effect when you discard it from your hand, even because of an opponent, or when you trash it. The icon does not let you do so by itself.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 7 }],
    mots: 'révélation reveal',
  },
  {
    id: 'infiltration',
    si: { ix: true },
    dessins: ['infiltration'],
    nom: { fr: 'Infiltration', en: 'Infiltration' },
    texte: {
      fr: 'Votre Agent peut aller sur une case à cette icône même si des Agents adverses y sont déjà. Jamais sur une case où se trouve l’un des vôtres.',
      en: 'Your Agent may go to a space with this icon even if enemy Agents are already there. Never to a space that holds one of your own.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 7 }],
    mots: 'agent case prise occupied infiltrer infiltrate',
  },
  {
    id: 'retourner',
    si: { ix: true },
    dessins: ['retourner'],
    nom: { fr: 'Retourner la tuile', en: 'Flip the tile' },
    texte: {
      fr: 'Pour utiliser cet effet, à l’un de vos tours, retournez la tuile face cachée. Elle revient face visible au début de la manche suivante : l’effet sert donc une fois par manche.',
      en: 'To use this effect, on one of your turns, turn the tile face down. It goes back face up at the start of the next round, so the effect works once per round.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 4 }, { livret: 'faq', page: 1 }],
    mots: 'technologie tech flèche arrow',
  },
  {
    id: 'repere-ix',
    si: { ix: true },
    dessins: ['repere-ix'],
    nom: { fr: 'L’Avènement d’Ix', en: 'Rise of Ix' },
    texte: {
      fr: 'Il marque, en bas à droite, les cartes de l’extension. Il n’a aucun effet.',
      en: 'It marks the expansion’s cards, in the lower right corner. It has no effect.',
    },
    sources: [{ livret: 'ix', page: 12 }],
    mots: 'extension expansion',
  },
  {
    id: 'carte-epique',
    si: { ix: true },
    dessins: ['carte-epique'],
    nom: { fr: 'Partie Épique seulement', en: 'Epic Game Only' },
    texte: {
      fr: 'Cette carte ne sert qu’en Partie Épique.',
      en: 'This card is used only in the Epic Game.',
    },
    sources: [{ livret: 'ix', page: 12 }, { livret: 'ix', page: 10 }],
    mots: 'contrôler l\'épice control the spice',
  },
  {
    // Lot v0.10
    id: 'specimen',
    si: { immortality: true },
    dessins: ['specimen'],
    nom: { fr: 'Spécimen', en: 'Specimen' },
    texte: {
      fr: 'Une troupe de votre réserve, pas de votre garnison, va dans les cuves Axlotl. Elle y sert à payer les cartes Tleilaxu et certains effets, puis revient à votre réserve. Vous pouvez aussi la reprendre dans votre réserve quand vous voulez.',
      en: 'A troop from your supply, not your garrison, goes into the Axolotl tanks. It pays for Tleilaxu cards and some effects, then goes back to your supply. You may also take it back to your supply whenever you like.',
    },
    renvoi: 'bene-tleilax',
    sources: [{ livret: 'immortality', page: 16 }, { livret: 'immortality', page: 8 }],
    mots: 'cube vert green cuve tank axlotl axolotl générer generate',
  },
  {
    // Lot v0.10
    id: 'recherche',
    si: { immortality: true },
    dessins: ['recherche'],
    nom: { fr: 'Recherche', en: 'Research' },
    texte: {
      fr: 'Votre jeton Recherche avance d’une case vers la droite, et vous prenez aussitôt le bonus de cette case. Une fois au second Marqueur Génétique, piochez plutôt 1 carte.',
      en: 'Your research token goes one space to the right, and you take that space’s bonus at once. Once at the second genetic marker, draw 1 card instead.',
    },
    renvoi: 'bene-tleilax',
    sources: [{ livret: 'immortality', page: 16 }, { livret: 'immortality', page: 6 }],
    mots: 'piste track microscope jeton token',
  },
  {
    // Lot v0.10
    id: 'tleilaxu',
    si: { immortality: true },
    dessins: ['tleilaxu'],
    nom: { fr: 'Tleilaxu', en: 'Tleilaxu' },
    texte: {
      fr: 'Votre jeton Tleilaxu avance d’une case, et vous prenez son bonus s’il y en a un. Le Bene Tleilax n’est pas une Faction : gagner de l’Influence ne fait pas avancer ce jeton.',
      en: 'Your Tleilaxu token moves one space along its track, and you take its bonus if it has one. The Bene Tleilax is not a Faction: gaining Influence never moves this token.',
    },
    renvoi: 'bene-tleilax',
    sources: [{ livret: 'immortality', page: 16 }, { livret: 'immortality', page: 7 }, { livret: 'faq', page: 4 }],
    mots: 'piste track scarabée scarab beetle insecte insect or gold jaune yellow',
  },
  {
    // Lot v0.10
    id: 'marqueur',
    si: { immortality: true },
    dessins: ['marqueur-1', 'marqueur-2'],
    nom: { fr: 'Marqueur Génétique', en: 'Genetic marker' },
    texte: {
      fr: 'Un effet précédé de ce symbole ne s’applique que quand votre jeton Recherche est arrivé à la colonne qui le porte : la quatrième après le départ pour un Marqueur, la dernière pour deux. Ensuite, il s’applique jusqu’à la fin de la partie.',
      en: 'An effect after this icon does nothing until your research token has reached the column that shows it: the fourth after the start for one marker, the last for two. From then on, it works to the end of the game.',
    },
    renvoi: 'bene-tleilax',
    sources: [
      { livret: 'immortality', page: 16 },
      { livret: 'immortality', page: 6 },
      { livret: 'immortality', page: 3 },
    ],
    mots: 'adn dna hélice helix losange diamond rouge rose red pink',
  },
  {
    // Lot v0.10
    id: 'greffe',
    si: { immortality: true },
    dessins: ['greffe'],
    nom: { fr: 'Greffe', en: 'Graft' },
    texte: {
      fr: 'En tour Agent, cette carte se joue avec une seconde carte de votre main, jamais seule. Au tour Révélation, elle se révèle normalement.',
      en: 'On an Agent turn, this card is played with a second card from your hand, never alone. On your Reveal turn, it is revealed normally.',
    },
    renvoi: 'greffe',
    sources: [{ livret: 'immortality', page: 10 }, { livret: 'immortality', page: 11 }],
    mots: 'greffée greffées grafted greffer paire pair deux two',
  },
  {
    // Lot v0.10
    id: 'combat-carte',
    si: { ix: false, immortality: true },
    dessins: ['combat'],
    nom: { fr: 'Combat, sur une carte', en: 'Combat, on a card' },
    texte: {
      fr: 'Ce tour-ci, vous pouvez déployer même sans Agent sur une case de Combat : les troupes recrutées ce tour, et jusqu’à 2 de votre garnison.',
      en: 'This turn, you may deploy even with no Agent on a Combat space: troops recruited this turn, and up to 2 from your garrison.',
    },
    sources: [{ livret: 'immortality', page: 16 }, { livret: 'base', page: 10 }],
    mots: 'épées croisées crossed swords déployer deploy conflit conflict',
  },
  {
    // Lot v0.10
    id: 'combat-carte-ix',
    si: { ix: true, immortality: true },
    dessins: ['combat'],
    nom: { fr: 'Combat, sur une carte', en: 'Combat, on a card' },
    texte: {
      fr: 'Ce tour-ci, vous pouvez déployer même sans Agent sur une case de Combat : les troupes recrutées ce tour, et jusqu’à 2 de votre garnison. Le livret d’Immortalité ne parle que de troupes : il ne dit rien des cuirassés.',
      en: 'This turn, you may deploy even with no Agent on a Combat space: troops recruited this turn, and up to 2 from your garrison. The Immortality rulebook speaks only of troops: it says nothing of dreadnoughts.',
    },
    sources: [{ livret: 'immortality', page: 16 }, { livret: 'base', page: 10 }, { livret: 'ix', page: 6 }],
    mots: 'épées croisées crossed swords déployer deploy conflit conflict cuirassé dreadnought',
  },
  {
    // Lot v0.10
    id: 'detruire-intrigue',
    si: { immortality: true },
    dessins: ['detruire-intrigue'],
    nom: { fr: 'Détruire une Intrigue', en: 'Trash an Intrigue card' },
    texte: {
      fr: 'Une carte Intrigue de votre main, que vous choisissez.',
      en: 'One Intrigue card from your hand; you pick which.',
    },
    sources: [{ livret: 'immortality', page: 16 }],
    mots: 'supprimer remove croix cross noir black',
  },
  {
    // Lot v0.10
    id: 'atomiques',
    si: { immortality: true },
    dessins: ['atomiques'],
    nom: { fr: 'Atomiques Familiaux', en: 'Family Atomics' },
    texte: {
      fr: 'Une seule fois par partie, à l’un de vos tours, vous pouvez remettre votre jeton dans la boîte pour retirer les 5 cartes de la Rangée Imperium, puis en aligner 5 nouvelles, prises sur le dessus du deck. Le livret ne dit pas où vont les cartes retirées.',
      en: 'Just once per game, on one of your turns, you may put your token back in the box to take away the 5 Imperium Row cards, then lay out 5 new ones from the top of the deck. The rulebook does not say where the removed cards go.',
    },
    sources: [{ livret: 'immortality', page: 12 }, { livret: 'base', page: 11 }],
    mots: 'jeton token bombe bomb nucléaire nuclear rangée row',
  },
  {
    // Lot v0.10
    id: 'forces-reconquises',
    si: { immortality: true },
    dessins: ['troupe', 'tleilaxu'],
    nom: { fr: 'Forces Reconquises', en: 'Reclaimed Forces' },
    texte: {
      fr: 'La carte qui reste toujours dans la Rangée Tleilaxu. À votre tour Révélation, pour 3 Spécimens, choisissez : recruter 2 troupes, ou avancer d’une case sur la piste Tleilaxu. Vous ne prenez pas la carte.',
      en: 'The card that always stays in the Tleilaxu Row. On your Reveal turn, for 3 specimens, choose: recruit 2 troops, or go one space along the Tleilaxu track. You do not take the card.',
    },
    renvoi: 'bene-tleilax',
    sources: [{ livret: 'immortality', page: 9 }, { livret: 'immortality', page: 8 }],
    mots: 'rangée row acquérir acquire',
  },
  {
    // Lot v0.10
    id: 'repere-im',
    si: { immortality: true },
    dessins: ['repere-im'],
    nom: { fr: 'Immortalité', en: 'Immortality' },
    texte: {
      fr: 'Il marque, en bas à droite, les cartes de l’extension. Il n’a aucun effet.',
      en: 'It marks the expansion’s cards, in the lower right corner. It has no effect.',
    },
    sources: [{ livret: 'immortality', page: 16 }],
    mots: 'extension expansion',
  },
];

// Les choix du filtre « Je cherche… », dans l'ordre de l'écran.
export const RECHERCHES = [
  'solari', 'epice', 'eau', 'troupe', 'carte', 'intrigue', 'influence', 'persuasion', 'agent', 'detruire',
];

// Lot v0.10 — les choix propres à chaque extension, dans l'ordre de l'écran.
export const RECHERCHES_DES_BOITES = { ix: ['technologie', 'cargo', 'cuirasse'], immortality: ['recherche'] };

// Lot v0.8 — les choix que propose le filtre à cette partie : ceux d'une extension s'ajoutent quand elle est prise.
export const recherches = (partie) => [...RECHERCHES, ...Object.entries(RECHERCHES_DES_BOITES)
  .filter(([boite]) => partie[boite]).flatMap(([, choix]) => choix)];

// Lot v0.11 — au retour d'un renvoi, le choix du filtre que l'on avait, `quoi`, revient-il ? Seulement si la partie
// l'offre encore et si la boîte qui l'apporte n'a pas quitté la table depuis : `departs` dit quand chaque boîte est
// partie pour la dernière fois, `quand` le moment où le choix a été mis de côté.
export const choixRevient = (quoi, partie, departs, quand) => recherches(partie).includes(quoi)
  && Object.entries(RECHERCHES_DES_BOITES).every(([boite, choix]) => !choix.includes(quoi) || departs[boite] < quand);

// La quantité d'un choix qu'une case donne : la somme de ses gains de cette sorte. Le meilleur prix d'une vente compte
// en Solari ; l'échange compte 2 cartes et 1 carte détruite ; le Mentat compte comme un Agent. Le bonus de contrôle ne
// compte jamais.
export function quantite(lieu, quoi) {
  if (quoi === 'solari' && lieu.vente) return Math.max(...lieu.vente.map(([, solari]) => solari));
  if (quoi === 'carte' && lieu.echange) return 2;
  if (quoi === 'detruire') return lieu.echange ? 1 : 0;
  const sortes = quoi === 'agent' ? ['agent', 'mentat'] : [quoi];
  // Lot v0.8 — un gain à prendre au choix compte aussi.
  const donnes = [...lieu.gains, ...(lieu.choix ?? [])];
  return donnes.filter(([sorte]) => sortes.includes(sorte)).reduce((somme, [, n]) => somme + n, 0);
}

// Les cases qui donnent le choix (null : toutes), de Combat seulement si on le demande, de la plus à la moins
// généreuse ; à égalité, l'ordre de CASES (le tri est stable). Lot v0.8 — seules les cases de cette partie.
export function chercherCases(quoi, combat, partie) {
  const retenues = CASES.filter((lieu) => vaut(lieu, partie) && (!combat || lieu.combat)
    && (quoi === null || quantite(lieu, quoi) > 0));
  return quoi === null ? retenues : retenues.sort((a, b) => quantite(b, quoi) - quantite(a, quoi));
}

// Les mots d'un texte, sans accents ni casse : tout ce qui n'est ni lettre, ni chiffre, ni « + » les sépare, les
// apostrophes comprises.
const enMots = (texte) => texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .split(/[^a-z0-9+]+/).filter(Boolean);

// Les symboles dont chaque mot saisi commence un mot du nom (français ou anglais), du texte de la langue ou des mots
// voisins ; le « s » final d'un mot saisi de plus de trois lettres ne compte pas. Ceux dont le nom répond à tous les
// mots passent devant ; puis l'ordre alphabétique de la langue. Lot v0.8 — seuls les symboles de cette partie.
export function chercherSymboles(saisie, langue, partie) {
  const mots = enMots(saisie).map((mot) => (mot.length > 3 ? mot.replace(/s$/, '') : mot));
  const repond = (texte) => {
    const presents = enMots(texte);
    return mots.every((mot) => presents.some((present) => present.startsWith(mot)));
  };
  const nomme = ({ nom }) => repond(`${nom.fr} ${nom.en}`);
  return SYMBOLES
    .filter((symbole) => vaut(symbole, partie) && repond(`${symbole.nom.fr} ${symbole.nom.en} ${symbole.texte[langue]} ${symbole.mots}`))
    .sort((a, b) => nomme(b) - nomme(a) || a.nom[langue].localeCompare(b.nom[langue], langue));
}
