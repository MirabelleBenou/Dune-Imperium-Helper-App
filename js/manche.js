// Lot v0.6 — les données d'« Une manche » : les cinq phases dans l'ordre, puis la fin de partie, avec leurs sources. Ce
// module s'importe dans Node : ni DOM, ni stockage.
// Lot v0.8 — les données suivent les boîtes prises : ce que l'extension ou la Partie Épique change est doublé, chacun
// avec son `si`. Ce qui vaut pour une partie se lit par vaut(), de js/regles.js.

// Une phase : `sceau` (le symbole s-<sceau>), `page`, `nom`, `court` (son nom dans la frise), `horsFrise` (la fin de
// partie), `intro`, `hagal`, `blocs`, `memo`. Un bloc : `nom`, `symbole` et `page` quand c'est un tour, et ses `gestes`.
// Un geste : `titre`, `texte`, `sources`, et selon le cas `rangs` (un rang, un prix), `lieux` (des id de CASES, dans
// js/aide.js : leur nom vient de là), `departage`, `apres`. `apres` et les `lignes` de `hagal` sont des listes de textes.
// Lot v0.8 — `si` sur un geste, un critère de départage, une ligne ou un encadré. `encadres` d'une phase : des blocs
// repliés, avec `id`, `symbole`, `page`, `sources`, `nom`, `lignes` (`tete`, s'il en faut une), `piste` (ses étages, du
// haut vers le départ : `etage`, `dessins`, `gains`) et `apres`.
// Lot v0.10 — `si` peut aussi nommer Immortalité et sa variante. Une ligne peut porter `dessin` (un symbole en tête de son
// paragraphe) ; un encadré, `rail` (la piste Tleilaxu : les dessins de chaque case, depuis la première) et `pages` (les
// pages de son livret à montrer, dans cet ordre).
export const PHASES = [
  {
    id: 'debut',
    sceau: 'aube',
    page: 8,
    nom: { fr: 'Début de Manche', en: 'Round Start' },
    court: { fr: 'Début', en: 'Start' },
    blocs: [
      {
        gestes: [
          {
            titre: { fr: 'Révélez un Conflit', en: 'Reveal a Conflict' },
            sources: [{ livret: 'base', page: 8 }],
            texte: {
              fr: 'La première carte du deck Conflit, face visible, sur celles des manches passées.',
              en: 'The top card of the Conflict Deck, face up, over those of past rounds.',
            },
          },
          {
            titre: { fr: 'Défendez votre lieu', en: 'Defend your place' },
            sources: [{ livret: 'base', page: 10 }],
            texte: {
              fr: 'Le Conflit porte sur un lieu que vous contrôlez ? Vous pouvez y déployer 1 troupe de votre réserve.',
              en: 'Is the Conflict over a place you control? You may deploy 1 troop to it from your supply.',
            },
            si: { ix: false },
          },
          {
            titre: { fr: 'Défendez votre lieu', en: 'Defend your place' },
            sources: [{ livret: 'ix', page: 6 }, { livret: 'base', page: 10 }],
            texte: {
              fr: 'Le Conflit porte sur un lieu que vous contrôlez, par votre cuirassé ou par un marqueur non recouvert ? Vous pouvez y déployer 1 troupe de votre réserve.',
              en: 'Is the Conflict over a place you control, with your dreadnought or an uncovered marker? You may deploy 1 troop to it from your supply.',
            },
            si: { ix: true },
          },
          {
            titre: { fr: 'Piochez 5 cartes', en: 'Draw 5 cards' },
            sources: [{ livret: 'base', page: 8 }],
            texte: { fr: 'Chacun, de son propre deck.', en: 'Everyone, from their own deck.' },
          },
          {
            si: { ix: true },
            titre: { fr: 'Redressez vos tuiles', en: 'Turn your tiles back up' },
            sources: [{ livret: 'ix', page: 4 }],
            texte: {
              fr: 'Vos tuiles Technologie retournées à la manche passée reviennent face visible. Certaines agissent à ce moment de la manche.',
              en: 'Your Tech tiles flipped last round go back face up. Some tiles act at this point of the round.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'tours',
    sceau: 'jour',
    page: 8,
    nom: { fr: 'Tours des Joueurs', en: 'Player Turns' },
    court: { fr: 'Tours', en: 'Turns' },
    intro: {
      sources: [{ livret: 'base', page: 8 }],
      fr: 'Un tour chacun, depuis le marqueur Premier Joueur, dans le sens horaire : tour Agent, ou tour Révélation, même s’il vous reste des Agents. La phase finit quand tout le monde a révélé.',
      en: 'One turn each, from the First Player marker, clockwise: an Agent turn, or a Reveal turn, even with Agents left. The phase ends once everyone has revealed.',
    },
    blocs: [
      {
        nom: { fr: 'Tour Agent', en: 'Agent turn' },
        symbole: 'agent',
        page: 9,
        gestes: [
          {
            titre: { fr: 'Jouez une carte', en: 'Play a card' },
            sources: [{ livret: 'base', page: 9 }],
            texte: {
              fr: 'Elle porte au moins une icône d’Agent. Une seule de ses icônes sert.',
              en: 'It shows at least one Agent icon. Only one of its icons is used.',
            },
            si: { immortality: false },
          },
          {
            // Lot v0.10
            titre: { fr: 'Jouez une carte', en: 'Play a card' },
            sources: [
              { livret: 'immortality', page: 10 },
              { livret: 'immortality', page: 14 },
              { livret: 'base', page: 9 },
            ],
            texte: {
              fr: 'Elle porte au moins une icône d’Agent, et une seule de ses icônes sert. Une carte à Greffe se joue avec une seconde carte ; l’icône de l’une des deux suffit.',
              en: 'It shows at least one Agent icon, and only one of its icons is used. A Graft card is played with a second card; an icon on either one is enough.',
            },
            si: { immortality: true },
          },
          {
            titre: { fr: 'Envoyez un Agent', en: 'Send an Agent' },
            sources: [{ livret: 'base', page: 9 }],
            texte: {
              fr: 'Sur une case libre à cette icône. Son coût ou sa condition d’abord, avant tout effet.',
              en: 'To a free space with that icon. Its cost or requirement comes first, before any effect.',
            },
            si: { ix: false },
          },
          {
            titre: { fr: 'Envoyez un Agent', en: 'Send an Agent' },
            sources: [{ livret: 'ix', page: 7 }, { livret: 'base', page: 9 }],
            texte: {
              fr: 'Sur une case libre à cette icône ; avec une Infiltration, des Agents adverses ne bloquent pas la case. Son coût ou sa condition d’abord, avant tout effet.',
              en: 'To a free space with that icon; with Infiltration, enemy Agents do not block the space. Its cost or requirement first, before any effect.',
            },
            si: { ix: true },
          },
          {
            titre: { fr: 'Appliquez les effets', en: 'Apply the effects' },
            sources: [{ livret: 'base', page: 9 }],
            texte: {
              fr: 'Ceux de la case et de la zone Agent de la carte, dans l’ordre voulu. Case de Faction : +1 Influence.',
              en: 'Those of the space and of the card’s Agent box, in any order. Faction space: +1 Influence.',
            },
            si: { immortality: false },
          },
          {
            // Lot v0.10
            titre: { fr: 'Appliquez les effets', en: 'Apply the effects' },
            sources: [{ livret: 'immortality', page: 10 }, { livret: 'base', page: 9 }],
            texte: {
              fr: 'Ceux de la case et de la zone Agent de la carte, ou des deux cartes greffées, dans l’ordre voulu. Case de Faction : +1 Influence.',
              en: 'Those of the space and of the Agent box of the card, or of both grafted cards, in any order. Faction space: +1 Influence.',
            },
            si: { immortality: true },
          },
          {
            titre: { fr: 'Déployez vos troupes', en: 'Deploy your troops' },
            sources: [{ livret: 'base', page: 10 }, { livret: 'faq', page: 4 }],
            texte: {
              fr: 'Sur une case de Combat seulement, et si vous le voulez : des troupes recrutées ce tour, sans limite, plus 2 au maximum de votre garnison.',
              en: 'On a Combat space only, and only if you wish: troops recruited this turn, no limit, plus 2 at most from your garrison.',
            },
            si: { ix: false, immortality: false },
          },
          {
            // Lot v0.10
            titre: { fr: 'Déployez vos troupes', en: 'Deploy your troops' },
            sources: [{ livret: 'immortality', page: 16 }, { livret: 'base', page: 10 }, { livret: 'faq', page: 4 }],
            texte: {
              fr: 'Sur une case de Combat, ou avec une carte qui donne l’icône Combat, et si vous le voulez : des troupes recrutées ce tour, sans limite, plus 2 au maximum de votre garnison.',
              en: 'On a Combat space, or with a card that gives the Combat icon, and only if you wish: troops recruited this turn, no limit, plus 2 at most from your garrison.',
            },
            si: { ix: false, immortality: true },
          },
          {
            titre: { fr: 'Déployez vos unités', en: 'Deploy your units' },
            sources: [{ livret: 'ix', page: 6 }, { livret: 'base', page: 10 }, { livret: 'faq', page: 4 }],
            texte: {
              fr: 'Sur une case de Combat seulement, et si vous le voulez : les troupes et cuirassés recrutés ce tour, sans limite, plus 2 unités au maximum de votre garnison.',
              en: 'On a Combat space only, and if you wish: any troops and dreadnoughts recruited this turn, plus up to 2 units from your garrison.',
            },
            si: { ix: true, immortality: false },
          },
          {
            // Lot v0.10
            titre: { fr: 'Déployez vos unités', en: 'Deploy your units' },
            sources: [
              { livret: 'ix', page: 6 },
              { livret: 'immortality', page: 16 },
              { livret: 'base', page: 10 },
              { livret: 'faq', page: 4 },
            ],
            texte: {
              fr: 'Sur une case de Combat, et si vous le voulez : les troupes et cuirassés recrutés ce tour, sans limite, plus 2 unités au maximum de votre garnison. Une carte à l’icône Combat le permet aussi, sans cette case ; le livret d’Immortalité ne parle alors que de troupes.',
              en: 'On a Combat space, and if you wish: troops and dreadnoughts recruited this turn, no limit, plus up to 2 units from your garrison. A card with the Combat icon allows it too, without that space; the Immortality rulebook then speaks only of troops.',
            },
            si: { ix: true, immortality: true },
          },
        ],
      },
      {
        nom: { fr: 'Tour Révélation', en: 'Reveal turn' },
        symbole: 'carte',
        page: 11,
        gestes: [
          {
            titre: { fr: 'Révélez votre main', en: 'Reveal your hand' },
            sources: [{ livret: 'base', page: 11 }],
            texte: {
              fr: 'Toutes les cartes qui restent. Ce tour est votre dernier de la phase.',
              en: 'All the cards left. This turn is your last of the phase.',
            },
          },
          {
            titre: { fr: 'Appliquez et achetez', en: 'Apply and buy' },
            sources: [{ livret: 'base', page: 11 }],
            texte: {
              fr: 'Les zones Révélation de ces cartes-là seulement, dans l’ordre voulu. Achetez quand vous voulez pendant ce tour ; la Persuasion qui reste est perdue.',
              en: 'The Reveal boxes of those cards only, in any order. Buy whenever you like during this turn; Persuasion left over is lost.',
            },
            si: { ix: false },
          },
          {
            titre: { fr: 'Appliquez et achetez', en: 'Apply and buy' },
            sources: [{ livret: 'ix', page: 4 }, { livret: 'ix', page: 12 }, { livret: 'base', page: 11 }],
            texte: {
              fr: 'Les zones Révélation de ces cartes, pas celles des cartes jouées en tour Agent ; vos tuiles Technologie de tour Révélation ; la Persuasion de vos cases. Dans l’ordre voulu. Achetez quand vous voulez pendant ce tour ; la Persuasion qui reste est perdue.',
              en: 'The Reveal boxes of those cards, not of cards played on Agent turns; your Tech tiles that work on a Reveal turn; the Persuasion from your spaces. In any order. Buy whenever you like during this turn; leftover Persuasion is lost.',
            },
            si: { ix: true },
          },
          {
            // Lot v0.10
            si: { immortality: true },
            titre: { fr: 'Prenez des cartes Tleilaxu', en: 'Acquire Tleilaxu cards' },
            sources: [
              { livret: 'immortality', page: 8 },
              { livret: 'immortality', page: 9 },
              { livret: 'immortality', page: 6 },
            ],
            texte: {
              fr: 'Pendant ce même tour, dans la Rangée Tleilaxu. Elles se paient en Spécimens, jamais en Persuasion, et vont à votre défausse ; dès le premier Marqueur Génétique, sur le dessus de votre deck si vous préférez.',
              en: 'During this same turn, from the Tleilaxu Row. You pay in specimens, never in Persuasion, and they go to your discard pile; from the first genetic marker on, on top of your deck if you prefer.',
            },
          },
          {
            titre: { fr: 'Réglez votre force', en: 'Set your strength' },
            sources: [{ livret: 'base', page: 11 }],
            texte: {
              fr: '2 par troupe engagée, 1 par épée révélée. Déplacez votre marqueur Combat.',
              en: '2 per troop in the Conflict, 1 per sword revealed. Move your Combat marker.',
            },
            si: { ix: false },
          },
          {
            titre: { fr: 'Réglez votre force', en: 'Set your strength' },
            sources: [{ livret: 'ix', page: 6 }, { livret: 'base', page: 11 }],
            texte: {
              fr: '3 par cuirassé engagé, 2 par troupe engagée, 1 par épée de vos cartes révélées ou de vos tuiles. Déplacez votre marqueur Combat.',
              en: '3 per dreadnought in the Conflict, 2 per troop there, 1 per sword on revealed cards or on your tiles. Move your Combat marker.',
            },
            si: { ix: true },
          },
          {
            titre: { fr: 'Défaussez', en: 'Clean up' },
            sources: [{ livret: 'base', page: 11 }],
            texte: {
              fr: 'Toutes les cartes devant vous, jouées et révélées.',
              en: 'Every card in front of you, played and revealed.',
            },
            si: { ix: false },
          },
          {
            titre: { fr: 'Rangez vos cartes', en: 'Clean up' },
            sources: [{ livret: 'ix', page: 7 }, { livret: 'faq', page: 2 }, { livret: 'base', page: 11 }],
            texte: {
              fr: 'Toutes les cartes devant vous, jouées et révélées, vont à votre défausse. Ce rangement ne déclenche pas Décharger.',
              en: 'Every card in front of you, played and revealed, goes to your discard pile. This does not trigger Unload.',
            },
            si: { ix: true },
          },
        ],
      },
    ],
    hagal: {
      joueurs: [2],
      sources: [
        { livret: 'base', page: 19 },
        { livret: 'ix', page: 8 },
        { livret: 'ix', page: 9 },
        { livret: 'faq', page: 3 },
      ],
      page: 19,
      lignes: [
        {
          fr: 'Après chaque tour Agent du Premier Joueur, elle joue un Agent, si elle en a encore un. Elle n’a pas de tour Révélation.',
          en: 'After each of the First Player’s Agent turns, it plays an Agent, if it still has one. It has no Reveal turn.',
        },
        {
          fr: 'Retournez une carte Hagal ; si la case est prise, la suivante. Appliquez ce que la carte montre, rien d’autre.',
          en: 'Turn over a Hagal card; if the space is taken, the next one. Apply what the card shows, nothing else.',
        },
        {
          fr: 'Sur une case de Combat, ses nouvelles troupes vont au Conflit, avec jusqu’à 2 de sa garnison ; ailleurs, en garnison.',
          en: 'On a Combat space, its new troops go to the Conflict, with up to 2 from its garrison; elsewhere, to the garrison.',
          si: { ix: false },
        },
        {
          fr: 'Sur une case de Combat, ses nouvelles unités vont au Conflit, avec jusqu’à 2 de sa garnison, les cuirassés d’abord ; ailleurs, en garnison.',
          en: 'On a Combat space, its new units go to the Conflict, with up to 2 from its garrison, dreadnoughts first; elsewhere, to the garrison.',
          si: { ix: true },
          sources: [],
        },
        {
          fr: 'Quand elle récolte de l’Épice, l’Épice bonus de la case retourne à la banque.',
          en: 'When it harvests spice, the bonus spice on the space goes back to the bank.',
        },
        {
          si: { ix: true },
          fr: 'Carte Cuirassé : si elle a déjà ses deux cuirassés, retournez la carte suivante. Carte Expédition Interstellaire : il lui faut 2 Influence avec la Guilde ; sinon, l’autre case de la carte ou, s’il n’y en a pas, la carte suivante.',
          en: 'Dreadnought card: if it already has both its dreadnoughts, turn over the next card. Interstellar Shipping card: it needs 2 Guild Influence; if not, use the card’s other space or, if there is none, the next card.',
        },
        {
          si: { ix: true },
          fr: 'Carte à deux cases : suivez la condition qu’elle montre ; si cette case est prise, carte suivante, jamais l’autre case.',
          en: 'Card with two spaces: follow the condition it shows; if that space is taken, next card, never the other space.',
        },
        {
          si: { ix: true },
          fr: 'Son Cargo monte d’une case par symbole ; une fois sur la deuxième, le symbole suivant le fait rentrer. En rentrant, elle recrute 2 troupes, gagne 1 Influence là où elle en a le moins, et prend les Dividendes : 1 Solari pour chacun de vous.',
          en: 'Its Freighter goes up one space per icon; once on the second space, the next icon brings it back. On its return, it recruits 2 troops, gains 1 Influence where it has the least, and takes Dividends: 1 Solari for each of you.',
        },
        {
          si: { ix: true },
          fr: 'À égalité d’Influence, c’est le Premier Joueur qui choisit la Faction. Elle ne prend jamais de tuile Technologie.',
          en: 'If its lowest Influence is tied, the First Player picks the Faction. It never takes Tech tiles.',
        },
        {
          fr: 'Paquet vide, ou carte Remélangez : mélangez toutes les cartes Hagal, puis continuez.',
          en: 'Deck empty, or Reshuffle card: shuffle all the Hagal cards, then carry on.',
        },
      ],
    },
    memo: [
      {
        sources: [{ livret: 'base', page: 8 }],
        fr: 'Vos Intrigues Complot se jouent pendant vos propres tours, quand vous voulez.',
        en: 'Your Plot Intrigue cards are for your own turns, whenever you like in them.',
      },
      {
        sources: [{ livret: 'base', page: 11 }],
        fr: 'Sans troupe engagée, la force reste à 0, même avec des épées.',
        en: 'With no troop in the Conflict, strength stays at 0, swords or not.',
        si: { ix: false },
      },
      {
        sources: [{ livret: 'ix', page: 6 }, { livret: 'base', page: 11 }],
        fr: 'Sans troupe ni cuirassé engagé, la force reste à 0, même avec des épées.',
        en: 'With no troop or dreadnought in the Conflict, strength stays at 0, swords or not.',
        si: { ix: true },
      },
      {
        sources: [{ livret: 'base', page: 11 }],
        fr: 'Une carte achetée va à votre défausse : elle ne sert pas tout de suite.',
        en: 'A card you buy goes to your discard pile: you cannot use it right away.',
        si: { immortality: false },
      },
      {
        // Lot v0.10
        si: { immortality: true },
        sources: [{ livret: 'base', page: 11 }],
        fr: 'Une carte achetée avec de la Persuasion va à votre défausse : elle ne sert pas tout de suite.',
        en: 'A card you buy with Persuasion goes to your discard pile: you cannot use it right away.',
      },
      {
        // Lot v0.10
        si: { immortality: true },
        sources: [{ livret: 'immortality', page: 12 }],
        fr: 'Vos Atomiques Familiaux servent une fois dans la partie, à l’un de vos tours : ils renouvellent toute la Rangée Imperium.',
        en: 'Your Family Atomics work once in the game, on one of your turns: they replace the whole Imperium Row.',
      },
    ],
    encadres: [
      {
        id: 'cargo',
        si: { ix: true },
        symbole: 'cargo',
        page: 5,
        sources: [{ livret: 'ix', page: 5 }],
        nom: { fr: 'Le Cargo', en: 'The Freighter' },
        lignes: [
          {
            fr: 'Chaque symbole Cargo vous laisse choisir : monter d’une case, ou rentrer tout en bas. Depuis le haut, il ne peut que rentrer.',
            en: 'Each Freighter icon lets you choose: go up one space, or go back to the bottom. From the top, it can only go back.',
          },
          {
            fr: 'En rentrant, prenez les récompenses de votre case et de toutes celles du dessous, dans l’ordre voulu.',
            en: 'When you go back, take the rewards of your space and of every space below, in any order.',
          },
        ],
        piste: [
          {
            etage: 3,
            gains: { fr: 'acheter une Technologie, 2 Épice de moins', en: 'buy a Tech tile for 2 spice less' },
            dessins: ['technologie-2'],
          },
          {
            etage: 2,
            gains: { fr: '2 troupes et 1 Influence au choix', en: '2 troops and 1 Influence of your choice' },
            dessins: ['troupe', 'choix-1'],
          },
          {
            etage: 1,
            gains: { fr: 'les Dividendes ou 2 Épice', en: 'Dividends or 2 spice' },
            dessins: ['dividendes', 'epice'],
          },
          { etage: 0, gains: { fr: 'le départ, sans récompense', en: 'the start, no reward' }, dessins: [] },
        ],
        apres: [
          {
            fr: 'Dividendes : 5 Solari pour vous, 1 pour chaque adversaire.',
            en: 'Dividends: 5 Solari for you, 1 for each opponent.',
          },
        ],
      },
      {
        id: 'technologies',
        si: { ix: true },
        symbole: 'technologie',
        page: 4,
        sources: [{ livret: 'ix', page: 4 }, { livret: 'faq', page: 1 }, { livret: 'faq', page: 4 }],
        nom: { fr: 'Les Technologies', en: 'Tech tiles' },
        lignes: [
          {
            fr: 'Il faut le symbole. Une tuile par symbole, parmi les visibles, à son prix en Épice. Son effet d’acquisition joue aussitôt ; découvrez la suivante de la pile.',
            en: 'You need the icon. One tile per icon, from the face-up ones, at its price in spice. Its acquire effect happens at once; turn up the next one in that stack.',
            tete: { fr: 'Acheter', en: 'Buying' },
          },
          {
            fr: '−1 ou −2 si le symbole le dit, et −1 par Négociateur que vous reprenez dans votre réserve. Jamais sous 0.',
            en: '-1 or -2 if the icon says so, and -1 per Negotiator you take back to your supply. Never below 0.',
            tete: { fr: 'Payer moins', en: 'Paying less' },
          },
          {
            fr: 'Une troupe de votre réserve, pas de votre garnison, part sur Ix comme Négociateur.',
            en: 'A troop from your supply, not your garrison, goes to Ix as a Negotiator.',
            tete: { fr: 'Négocier', en: 'Negotiating' },
          },
          {
            fr: 'Une tuile au symbole « Retourner la tuile » sert une fois par manche, à l’un de vos tours ; retournez-la alors. Les autres agissent au moment écrit dessus ; si rien n’est écrit, à l’un de vos tours.',
            en: 'A tile with the flip icon works once per round, on one of your turns; turn it over then. Others work at the time written on them; if none, on one of your turns.',
            tete: { fr: 'Utiliser', en: 'Using' },
          },
        ],
      },
      {
        // Lot v0.10
        id: 'greffe',
        si: { immortality: true },
        symbole: 'greffe',
        page: 10,
        pages: [10, 11],
        sources: [{ livret: 'immortality', page: 10 }, { livret: 'immortality', page: 11 }],
        nom: { fr: 'La Greffe', en: 'Graft' },
        lignes: [
          {
            tete: { fr: 'Jouer', en: 'Playing' },
            fr: 'Deux cartes de votre main au même tour Agent, ni plus ni moins. L’une au moins porte le mot Greffe.',
            en: 'Two cards from your hand on the same Agent turn, no more, no fewer. At least one shows the word Graft.',
          },
          {
            tete: { fr: 'Envoyer', en: 'Sending' },
            fr: 'Un seul Agent part, avec l’icône de la carte que vous voulez. Les deux cartes comptent comme l’ayant envoyé.',
            en: 'Only one Agent goes, using an icon from whichever card you like. Both cards count as having sent it.',
          },
          {
            tete: { fr: 'Appliquer', en: 'Applying' },
            fr: 'La zone Agent des deux cartes, et la case, dans l’ordre voulu.',
            en: 'The Agent boxes of both cards, and the space, in any order.',
          },
          {
            tete: { fr: 'Comprendre la carte', en: 'Reading the card' },
            fr: '« En cas de greffe » : un effet de plus, quand elle est jouée ainsi. « L’autre carte greffée » : celle que vous jouez avec elle.',
            en: '“If grafted”: one more effect, when it is played this way. “The other grafted card”: the one you play with it.',
          },
          {
            tete: { fr: 'Révéler', en: 'Revealing' },
            fr: 'Encore en main à votre tour Révélation, une carte à Greffe se révèle comme les autres, sans paire.',
            en: 'Still in hand on your Reveal turn, a Graft card is revealed like any other, with no pair needed.',
          },
        ],
      },
      {
        // Lot v0.10
        id: 'bene-tleilax',
        si: { immortality: true },
        symbole: 'tleilaxu',
        page: 6,
        pages: [8, 9, 6, 7],
        sources: [
          { livret: 'immortality', page: 6 },
          { livret: 'immortality', page: 7 },
          { livret: 'immortality', page: 8 },
          { livret: 'immortality', page: 9 },
          { livret: 'immortality', page: 16 },
          { livret: 'immortality', page: 4 },
          { livret: 'base', page: 11 },
        ],
        nom: { fr: 'Le Bene Tleilax', en: 'The Bene Tleilax' },
        lignes: [
          {
            tete: { fr: 'Les Spécimens', en: 'Specimens' },
            fr: 'Des troupes de votre réserve, placées dans les cuves Axlotl. Dépensées, elles reviennent à votre réserve ; vous pouvez aussi y en remettre quand vous voulez, par exemple s’il n’y reste plus de troupe à recruter.',
            en: 'Troops from your supply, placed in the Axolotl tanks. Once spent, they go back to your supply; you may also return some there whenever you like, for instance when it has no troop left to recruit.',
          },
          {
            tete: { fr: 'La Rangée Tleilaxu', en: 'The Tleilaxu Row' },
            fr: 'À votre tour Révélation, vous pouvez y prendre des cartes tant que vos Spécimens le permettent ; celle du dessus du deck remplace chacune. Un effet qui vise la Rangée Imperium ou un prix en Persuasion n’y sert pas. Forces Reconquises reste en place : 3 Spécimens pour 2 troupes, ou pour une case sur la piste Tleilaxu.',
            en: 'On your Reveal turn, you may take cards for as long as your specimens allow; the top card of the deck replaces each one. An effect aimed at the Imperium Row or at a Persuasion cost does not work here. Reclaimed Forces stays put: 3 specimens for 2 troops, or for one space along the Tleilaxu track.',
          },
          {
            tete: { fr: 'La piste Recherche', en: 'The research track' },
            fr: 'Par icône Recherche, une case vers la droite, en montant ou en descendant quand il y a le choix ; jamais à la verticale, jamais en arrière. Prenez aussitôt son bonus ; si c’est une icône Recherche, avancez encore.',
            en: 'Per Research icon, one space to the right, going up or down when there is a choice; never straight up or down, never back. Take its bonus at once; if it is a Research icon, move again.',
          },
          {
            tete: { fr: 'Au premier Marqueur', en: 'At the first marker' },
            fr: 'Dès que votre jeton entre dans sa colonne, à n’importe quelle hauteur : les effets à un Marqueur Génétique s’appliquent, et vos nouvelles cartes Tleilaxu peuvent aller sur le dessus de votre deck.',
            en: 'As soon as your token enters its column, at any height: effects with one genetic marker work, and your new Tleilaxu cards may go on top of your deck.',
            dessin: 'marqueur-1',
          },
          {
            tete: { fr: 'Au second', en: 'At the second' },
            fr: 'Dans la dernière colonne : les effets à deux Marqueurs s’appliquent aussi, et une icône Recherche fait désormais piocher 1 carte, sans avancer.',
            en: 'In the last column: effects with two markers work too, and a Research icon now draws 1 card, with no move.',
            dessin: 'marqueur-2',
          },
          {
            tete: { fr: 'La piste Tleilaxu', en: 'The Tleilaxu track' },
            fr: 'Une case par icône Tleilaxu ; prenez le bonus en arrivant.',
            en: 'One space per Tleilaxu icon; take the bonus when you get there.',
          },
        ],
        rail: [[], ['intrigue'], [], ['pv', 'epice'], [], ['intrigue'], ['pv']],
        apres: [
          {
            fr: 'Cases 2 et 6 : 1 Intrigue. Cases 4 et 7 : 1 Point de Victoire ; sur la 4, qui arrive en premier prend aussi les 2 Épice.',
            en: 'Spaces 2 and 6: 1 Intrigue card. Spaces 4 and 7: 1 Victory Point; on space 4, whoever gets there first also takes the 2 spice.',
          },
        ],
      },
    ],
  },
  {
    id: 'combat',
    sceau: 'couchant',
    page: 12,
    nom: { fr: 'Combat', en: 'Combat' },
    court: { fr: 'Combat', en: 'Combat' },
    hagal: {
      joueurs: [2],
      sources: [{ livret: 'base', page: 19 }, { livret: 'ix', page: 8 }],
      page: 19,
      lignes: [
        {
          fr: 'Avant les Intrigues, si elle a une troupe engagée, retournez une carte Hagal : ses épées s’ajoutent à sa force.',
          en: 'Before the Intrigue cards, if it has a troop in the Conflict, turn over a Hagal card: its swords add to its strength.',
          si: { ix: false },
        },
        {
          fr: 'Avant les Intrigues, si elle a une unité engagée, retournez une carte Hagal : ses épées s’ajoutent à sa force.',
          en: 'Before the Intrigue cards, if it has a unit in the Conflict, turn over a Hagal card: its swords add to its strength.',
          si: { ix: true },
          sources: [],
        },
        {
          fr: 'Elle peut gagner le Conflit, mais ne reçoit rien ; si elle gagne, le lieu disputé perd son marqueur Contrôle.',
          en: 'It can win the Conflict but receives nothing; if it wins, the disputed place loses its Control marker.',
        },
        {
          si: { ix: true },
          fr: 'Si elle gagne avec un cuirassé engagé, elle en pose un, là où il n’y a pas déjà de cuirassé : sur un marqueur Contrôle adverse d’abord ; à choix égal, Bassin Impérial, puis Arrakeen, puis Carthag.',
          en: 'If it wins with a dreadnought in the Conflict, it places one, where there is no dreadnought yet: over an opponent’s Control marker first; between equal choices, Imperial Basin, then Arrakeen, then Carthag.',
        },
      ],
    },
    blocs: [
      {
        gestes: [
          {
            titre: { fr: 'Jouez vos Intrigues Combat', en: 'Play your Combat Intrigue cards' },
            sources: [{ livret: 'base', page: 12 }],
            texte: {
              fr: 'Seulement si vous avez une troupe engagée. Chacun à son tour, depuis le Premier Joueur, en joue ou passe. On s’arrête quand tous passent à la suite.',
              en: 'Only if you have a troop in the Conflict. Each in turn, from the First Player, plays some or passes. It stops once all pass in a row.',
            },
            si: { ix: false },
          },
          {
            titre: { fr: 'Jouez vos Intrigues Combat', en: 'Play your Combat Intrigue cards' },
            sources: [{ livret: 'ix', page: 6 }, { livret: 'base', page: 12 }],
            texte: {
              fr: 'Seulement si vous avez une troupe ou un cuirassé engagé. Chacun à son tour, depuis le Premier Joueur, en joue ou passe. On s’arrête quand tous passent à la suite.',
              en: 'Only if you have a troop or a dreadnought in the Conflict. Each in turn, from the First Player, plays some or passes. It stops once all pass in a row.',
            },
            si: { ix: true },
          },
          {
            titre: { fr: 'Prenez les récompenses', en: 'Take the rewards' },
            sources: [{ livret: 'base', page: 12 }],
            texte: {
              fr: 'Par ordre de force. À 0, on ne reçoit rien.',
              en: 'In order of strength. At 0, you receive nothing.',
            },
            rangs: [
              { rang: { fr: 'La plus grande', en: 'Highest' }, prix: { fr: '1re récompense', en: '1st reward' } },
              { rang: { fr: 'La deuxième', en: 'Second' }, prix: { fr: '2e récompense', en: '2nd reward' } },
              {
                joueurs: [4],
                rang: { fr: 'La troisième', en: 'Third' },
                prix: { fr: '3e récompense', en: '3rd reward' },
              },
            ],
            si: { ix: false },
          },
          {
            titre: { fr: 'Prenez les récompenses', en: 'Take the rewards' },
            sources: [{ livret: 'ix', page: 4 }, { livret: 'base', page: 12 }],
            texte: {
              fr: 'Par ordre de force. À 0, on ne reçoit rien. Certaines tuiles Technologie agissent quand vous gagnez.',
              en: 'In order of strength. At 0, you receive nothing. Some Tech tiles work when you win.',
            },
            rangs: [
              { rang: { fr: 'La plus grande', en: 'Highest' }, prix: { fr: '1re récompense', en: '1st reward' } },
              { rang: { fr: 'La deuxième', en: 'Second' }, prix: { fr: '2e récompense', en: '2nd reward' } },
              {
                joueurs: [4],
                rang: { fr: 'La troisième', en: 'Third' },
                prix: { fr: '3e récompense', en: '3rd reward' },
              },
            ],
            si: { ix: true },
          },
          {
            titre: { fr: 'En cas d’égalité', en: 'If there is a tie' },
            sources: [{ livret: 'base', page: 12 }],
            rangs: [
              {
                rang: { fr: 'En tête', en: 'For first' },
                prix: {
                  fr: 'personne ne gagne, la 2e à chaque ex æquo',
                  en: 'no one wins, the 2nd to each tied player',
                },
              },
              {
                joueurs: [4],
                rang: { fr: 'En deuxième', en: 'For second' },
                prix: { fr: 'la 3e à chaque ex æquo', en: 'the 3rd to each tied player' },
              },
              { joueurs: [2, 3], rang: { fr: 'En deuxième', en: 'For second' }, prix: { fr: 'rien', en: 'nothing' } },
              { joueurs: [4], rang: { fr: 'En troisième', en: 'For third' }, prix: { fr: 'rien', en: 'nothing' } },
            ],
            apres: [
              {
                joueurs: [2, 3],
                fr: 'Si deux sont en tête, personne d’autre ne reçoit rien.',
                en: 'If two share the lead, no one else receives anything.',
              },
              {
                joueurs: [4],
                fr: 'Si deux sont en tête, la 3e se joue entre les deux autres.',
                en: 'If two share the lead, the 3rd is still open to the other two.',
              },
            ],
          },
          {
            si: { ix: true },
            titre: { fr: 'Posez le cuirassé vainqueur', en: 'Place the winning dreadnought' },
            sources: [{ livret: 'ix', page: 6 }],
            texte: {
              fr: 'Vous gagnez, sans égalité, avec un cuirassé engagé ? Vous devez en poser un sur Arrakeen, Carthag ou le Bassin Impérial, là où il n’y en a pas déjà un, même par-dessus un marqueur Contrôle. Il tient le lieu jusqu’à la fin de la phase Combat suivante : d’ici là, le bonus de contrôle est pour vous.',
              en: 'You win, with no tie, and with a dreadnought in the Conflict? You must place one on Arrakeen, Carthag or Imperial Basin, where there is not one already, even over a Control marker. It holds the place until the end of the next Combat phase: until then, the control bonus is yours.',
            },
          },
          {
            titre: { fr: 'Videz le Conflit', en: 'Clear the Conflict' },
            sources: [{ livret: 'base', page: 12 }],
            texte: {
              fr: 'Chacun remet ses troupes engagées dans sa réserve. Les marqueurs Combat reviennent à 0.',
              en: 'Everyone puts their troops from the Conflict in their supply. Combat markers return to 0.',
            },
            si: { ix: false },
          },
          {
            titre: { fr: 'Videz le Conflit', en: 'Clear the Conflict' },
            sources: [{ livret: 'ix', page: 6 }, { livret: 'base', page: 12 }],
            texte: {
              fr: 'Les troupes engagées retournent dans la réserve de chacun ; les autres cuirassés engagés, dans sa garnison. Les marqueurs Combat reviennent à 0.',
              en: 'Troops in the Conflict go back to each player’s supply; the other dreadnoughts there, to the garrison. Combat markers return to 0.',
            },
            si: { ix: true },
          },
          {
            si: { ix: true },
            titre: { fr: 'Reprenez les cuirassés posés', en: 'Take back placed dreadnoughts' },
            sources: [{ livret: 'ix', page: 6 }],
            texte: {
              fr: 'Ceux qui tenaient un lieu depuis la manche passée rentrent en garnison. Un marqueur Contrôle qu’ils couvraient reprend le lieu.',
              en: 'Those holding a place since last round go back to the garrison. A Control marker they were covering takes the place back.',
            },
          },
        ],
      },
    ],
    memo: [
      {
        sources: [{ livret: 'base', page: 12 }],
        fr: 'Les troupes engagées ne rentrent pas à la garnison : il faudra les recruter de nouveau.',
        en: 'Troops from the Conflict do not go back to the garrison: you will have to recruit them again.',
        si: { ix: false },
      },
      {
        sources: [{ livret: 'ix', page: 6 }, { livret: 'base', page: 12 }],
        fr: 'Après le Combat, les troupes engagées vont à la réserve. Les cuirassés engagés rentrent en garnison, sauf celui que l’on pose après une victoire.',
        en: 'After Combat, troops in the Conflict go to the supply. Dreadnoughts there go to the garrison, except the one placed after a win.',
        si: { ix: true },
      },
      {
        sources: [{ livret: 'base', page: 12 }, { livret: 'faq', page: 4 }],
        fr: 'Une Intrigue qui demande d’avoir gagné le Conflit se joue juste après la victoire. Une égalité en tête n’en est pas une.',
        en: 'An Intrigue card that asks you to have won the Conflict is played right after the win. A tie for first is not a win.',
      },
    ],
  },
  {
    id: 'faiseurs',
    sceau: 'ver',
    page: 13,
    nom: { fr: 'Faiseurs', en: 'Makers' },
    court: { fr: 'Faiseurs', en: 'Makers' },
    blocs: [
      {
        gestes: [
          {
            titre: { fr: 'Posez l’Épice', en: 'Place the spice' },
            sources: [{ livret: 'base', page: 13 }],
            texte: {
              fr: '1 Épice de la banque sur chacune de ces cases, si elle est sans Agent :',
              en: '1 spice from the bank on each of these spaces, if it has no Agent:',
            },
            lieux: ['grande-etendue', 'bassin-hagga', 'bassin-imperial'],
          },
        ],
      },
    ],
    memo: [
      {
        sources: [{ livret: 'base', page: 13 }],
        fr: 'Elle s’ajoute à l’Épice qui attend déjà sur la case.',
        en: 'It adds to the spice already waiting on the space.',
      },
    ],
  },
  {
    id: 'rappel',
    sceau: 'nuit',
    page: 13,
    nom: { fr: 'Rappel', en: 'Recall' },
    court: { fr: 'Rappel', en: 'Recall' },
    blocs: [
      {
        gestes: [
          {
            titre: { fr: 'Vérifiez la fin', en: 'Check for the end' },
            sources: [{ livret: 'base', page: 13 }],
            texte: {
              fr: 'Quelqu’un a 10 Points de Victoire ou plus, ou le deck Conflit est vide ? Passez à la Fin de Partie.',
              en: 'Does anyone have 10 or more Victory Points, or is the Conflict Deck empty? Go to the Endgame.',
            },
            si: { epique: false, onze: false },
          },
          {
            // Lot v0.10
            titre: { fr: 'Vérifiez la fin', en: 'Check for the end' },
            sources: [{ livret: 'immortality', page: 12 }, { livret: 'base', page: 13 }],
            texte: {
              fr: 'Quelqu’un a 11 Points de Victoire ou plus, ou le deck Conflit est vide ? Passez à la Fin de Partie.',
              en: 'Does anyone have 11 or more Victory Points, or is the Conflict Deck empty? Go to the Endgame.',
            },
            si: { onze: true },
            joueurs: [2, 3],
          },
          {
            // Lot v0.10
            titre: { fr: 'Vérifiez la fin', en: 'Check for the end' },
            sources: [{ livret: 'immortality', page: 12 }, { livret: 'base', page: 13 }],
            texte: {
              fr: 'Quelqu’un a 10 Points de Victoire ou plus, ou le deck Conflit est vide ? Passez à la Fin de Partie.',
              en: 'Does anyone have 10 or more Victory Points, or is the Conflict Deck empty? Go to the Endgame.',
            },
            si: { onze: true },
            joueurs: [4],
          },
          {
            titre: { fr: 'Vérifiez la fin', en: 'Check for the end' },
            sources: [{ livret: 'ix', page: 10 }, { livret: 'base', page: 13 }],
            texte: {
              fr: 'Quelqu’un a 12 Points de Victoire ou plus, ou le deck Conflit est vide ? Passez à la Fin de Partie.',
              en: 'Does anyone have 12 or more Victory Points, or is the Conflict Deck empty? Go to the Endgame.',
            },
            si: { epique: true },
          },
          {
            titre: { fr: 'Rappelez Agents et Mentat', en: 'Recall Agents and Mentat' },
            sources: [{ livret: 'base', page: 13 }, { livret: 'base', page: 16 }],
            texte: {
              fr: 'Les Agents sur leur Dirigeant, le Mentat sur sa case. S’il vient d’être gagné dans un Conflit, il reste chez qui l’a gagné pour la manche suivante.',
              en: 'Agents to their Leader, the Mentat to its space. If it was just won in a Conflict, it stays with its winner for the next round.',
            },
          },
          {
            titre: { fr: 'Passez le marqueur Premier Joueur', en: 'Pass the First Player marker' },
            sources: [{ livret: 'base', page: 13 }],
            texte: {
              fr: 'À la personne suivante, dans le sens horaire. Une nouvelle manche commence.',
              en: 'To the next person, clockwise. A new round begins.',
            },
          },
        ],
      },
    ],
    memo: [
      {
        sources: [{ livret: 'base', page: 13 }],
        fr: 'La fin se vérifie ici seulement : à 10 points, la manche va à son terme.',
        en: 'The end is checked only here: at 10 points, the round still plays out.',
        si: { epique: false, onze: false },
      },
      {
        // Lot v0.10
        sources: [{ livret: 'immortality', page: 12 }, { livret: 'base', page: 13 }],
        fr: 'La fin se vérifie ici seulement : à 11 points, la manche va à son terme.',
        en: 'The end is checked only here: at 11 points, the round still plays out.',
        si: { onze: true },
        joueurs: [2, 3],
      },
      {
        // Lot v0.10
        sources: [{ livret: 'immortality', page: 12 }, { livret: 'base', page: 13 }],
        fr: 'La fin se vérifie ici seulement : à 10 points, la manche va à son terme.',
        en: 'The end is checked only here: at 10 points, the round still plays out.',
        si: { onze: true },
        joueurs: [4],
      },
      {
        sources: [{ livret: 'ix', page: 10 }, { livret: 'base', page: 13 }],
        fr: 'La fin se vérifie ici seulement : à 12 points, la manche va à son terme.',
        en: 'The end is checked only here: at 12 points, the round still runs its course.',
        si: { epique: true },
      },
    ],
  },
  {
    id: 'final',
    sceau: 'victoire',
    page: 13,
    horsFrise: true,
    nom: { fr: 'Fin de Partie', en: 'Endgame' },
    blocs: [
      {
        gestes: [
          {
            titre: { fr: 'Jouez vos Intrigues Fin de Partie', en: 'Play your Endgame Intrigue cards' },
            sources: [{ livret: 'base', page: 13 }],
            texte: { fr: 'Celles que vous tenez encore, si vous le voulez.', en: 'Those you still hold, if you wish.' },
          },
          {
            titre: { fr: 'Comptez les Points de Victoire', en: 'Count the Victory Points' },
            sources: [{ livret: 'base', page: 13 }],
            texte: { fr: 'Le plus grand total l’emporte.', en: 'The highest total wins.' },
            si: { ix: false },
          },
          {
            titre: { fr: 'Comptez les Points de Victoire', en: 'Count the Victory Points' },
            sources: [
              { livret: 'ix', page: 4 },
              { livret: 'ix', page: 9 },
              { livret: 'faq', page: 4 },
              { livret: 'base', page: 13 },
            ],
            texte: {
              fr: 'Ajoutez ceux que donnent certaines tuiles Technologie en fin de partie. Le plus grand total l’emporte.',
              en: 'Add those that some Tech tiles give at the end of the game. The highest total wins.',
            },
            si: { ix: true },
          },
          {
            titre: { fr: 'Départagez une égalité', en: 'Break a tie' },
            sources: [{ livret: 'base', page: 13 }, { livret: 'faq', page: 2 }, { livret: 'faq', page: 1 }],
            texte: { fr: 'Le plus grand nombre gagne, dans cet ordre :', en: 'The most wins, in this order:' },
            departage: [
              {
                si: { ix: true },
                symbole: 'technologie',
                fr: 'la tuile Chaumurky, si l’un des ex æquo l’a',
                en: 'the Chaumurky tile, if a tied player has it',
              },
              { symbole: 'epice', fr: 'Épice', en: 'spice' },
              { symbole: 'solari', fr: 'Solari', en: 'Solari' },
              { symbole: 'eau', fr: 'eau', en: 'water' },
              { symbole: 'troupe', fr: 'troupes en garnison', en: 'garrisoned troops', si: { ix: false } },
              {
                symbole: 'troupe',
                fr: 'troupes en garnison, sans les cuirassés',
                en: 'garrisoned troops, not dreadnoughts',
                si: { ix: true },
              },
            ],
            apres: [
              {
                fr: 'Toujours à égalité ? Le tour Révélation le plus récent l’emporte.',
                en: 'Still tied? The most recent Reveal turn wins.',
              },
            ],
          },
        ],
      },
    ],
  },
];
