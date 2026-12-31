// Lot v0.6 — les données d'« Une manche » : les cinq phases dans l'ordre, puis la fin de partie, avec leurs sources ; et
// ce qui vaut pour un nombre de joueurs. Ce module s'importe dans Node : ni DOM, ni stockage.

// Une phase : `sceau` (le symbole s-<sceau>), `page`, `nom`, `court` (son nom dans la frise), `horsFrise` (la fin de
// partie), `intro`, `hagal`, `blocs`, `memo`. Un bloc : `nom`, `symbole` et `page` quand c'est un tour, et ses `gestes`.
// Un geste : `titre`, `texte`, `sources`, et selon le cas `rangs` (un rang, un prix), `lieux` (des id de CASES, dans
// js/aide.js : leur nom vient de là), `departage`, `apres`. `apres` et les `lignes` de `hagal` sont des listes de textes.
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
          },
          {
            titre: { fr: 'Piochez 5 cartes', en: 'Draw 5 cards' },
            sources: [{ livret: 'base', page: 8 }],
            texte: { fr: 'Chacun, de son propre deck.', en: 'Everyone, from their own deck.' },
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
          },
          {
            titre: { fr: 'Envoyez un Agent', en: 'Send an Agent' },
            sources: [{ livret: 'base', page: 9 }],
            texte: {
              fr: 'Sur une case libre à cette icône. Son coût ou sa condition d’abord, avant tout effet.',
              en: 'To a free space with that icon. Its cost or requirement comes first, before any effect.',
            },
          },
          {
            titre: { fr: 'Appliquez les effets', en: 'Apply the effects' },
            sources: [{ livret: 'base', page: 9 }],
            texte: {
              fr: 'Ceux de la case et de la zone Agent de la carte, dans l’ordre voulu. Case de Faction : +1 Influence.',
              en: 'Those of the space and of the card’s Agent box, in any order. Faction space: +1 Influence.',
            },
          },
          {
            titre: { fr: 'Déployez vos troupes', en: 'Deploy your troops' },
            sources: [{ livret: 'base', page: 10 }, { livret: 'faq', page: 4 }],
            texte: {
              fr: 'Sur une case de Combat seulement, et si vous le voulez : des troupes recrutées ce tour, sans limite, plus 2 au maximum de votre garnison.',
              en: 'On a Combat space only, and only if you wish: troops recruited this turn, no limit, plus 2 at most from your garrison.',
            },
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
          },
          {
            titre: { fr: 'Réglez votre force', en: 'Set your strength' },
            sources: [{ livret: 'base', page: 11 }],
            texte: {
              fr: '2 par troupe engagée, 1 par épée révélée. Déplacez votre marqueur Combat.',
              en: '2 per troop in the Conflict, 1 per sword revealed. Move your Combat marker.',
            },
          },
          {
            titre: { fr: 'Défaussez', en: 'Clean up' },
            sources: [{ livret: 'base', page: 11 }],
            texte: {
              fr: 'Toutes les cartes devant vous, jouées et révélées.',
              en: 'Every card in front of you, played and revealed.',
            },
          },
        ],
      },
    ],
    hagal: {
      joueurs: [2],
      sources: [{ livret: 'base', page: 19 }],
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
        },
        {
          fr: 'Quand elle récolte de l’Épice, l’Épice bonus de la case retourne à la banque.',
          en: 'When it harvests spice, the bonus spice on the space goes back to the bank.',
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
      },
      {
        sources: [{ livret: 'base', page: 11 }],
        fr: 'Une carte achetée va à votre défausse : elle ne sert pas tout de suite.',
        en: 'A card you buy goes to your discard pile: you cannot use it right away.',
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
      sources: [{ livret: 'base', page: 19 }],
      page: 19,
      lignes: [
        {
          fr: 'Avant les Intrigues, si elle a une troupe engagée, retournez une carte Hagal : ses épées s’ajoutent à sa force.',
          en: 'Before the Intrigue cards, if it has a troop in the Conflict, turn over a Hagal card: its swords add to its strength.',
        },
        {
          fr: 'Elle peut gagner le Conflit, mais ne reçoit rien ; si elle gagne, le lieu disputé perd son marqueur Contrôle.',
          en: 'It can win the Conflict but receives nothing; if it wins, the disputed place loses its Control marker.',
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
            titre: { fr: 'Videz le Conflit', en: 'Clear the Conflict' },
            sources: [{ livret: 'base', page: 12 }],
            texte: {
              fr: 'Chacun remet ses troupes engagées dans sa réserve. Les marqueurs Combat reviennent à 0.',
              en: 'Everyone puts their troops from the Conflict in their supply. Combat markers return to 0.',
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
          },
          {
            titre: { fr: 'Départagez une égalité', en: 'Break a tie' },
            sources: [{ livret: 'base', page: 13 }, { livret: 'faq', page: 2 }],
            texte: { fr: 'Le plus grand nombre gagne, dans cet ordre :', en: 'The most wins, in this order:' },
            departage: [
              { symbole: 'epice', fr: 'Épice', en: 'spice' },
              { symbole: 'solari', fr: 'Solari', en: 'Solari' },
              { symbole: 'eau', fr: 'eau', en: 'water' },
              { symbole: 'troupe', fr: 'troupes en garnison', en: 'garrisoned troops' },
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

// Une ligne sans `joueurs` vaut pour tous, sinon pour les nombres qu'elle nomme.
export const vaut = ({ joueurs }, n) => joueurs === undefined || joueurs.includes(n);
