/**
 * The theme bank the level generator draws from.
 *
 * Each theme carries an authored clue and a *pool* of candidate words rather
 * than a fixed set of rows. The generator picks a subset of the pool that fits
 * a grid, which is what lets one theme yield many distinct levels — and it is
 * why the clue must not name any word in the pool, not just the ones a given
 * level happens to use. There are tests for that.
 *
 * Pool words must be 4-8 letters, A-Z only. Shorter words make a grid too
 * cramped to carve well; longer ones push tiles below a tappable size on a
 * phone.
 */
export interface ThemeSpec {
  id: string
  /** The answer. Hidden until the level is solved or given up on. */
  theme: string
  /** Shown while playing, in place of the theme. Must not leak the answers. */
  clue: string
  /** Shown on solving, to explain the clue's wordplay. */
  blurb: string
  pool: string[]
}

export const THEME_BANK: ThemeSpec[] = [
  {
    id: 'greek',
    theme: 'Greek letters',
    clue: 'The first and the last, with rays and river mouths in between.',
    blurb: 'Alpha opens the alphabet, omega closes it; gamma names a ray and delta a river mouth.',
    pool: ['ALPHA', 'GAMMA', 'DELTA', 'SIGMA', 'OMEGA', 'THETA', 'KAPPA', 'LAMBDA'],
  },
  {
    id: 'planets',
    theme: 'Planets',
    clue: 'A messenger, a beauty, a warrior and a farmer — all circling the same fire.',
    blurb: 'Named for Roman gods: the messenger, the goddess of beauty, the god of war, the god of farming.',
    pool: ['MERCURY', 'VENUS', 'EARTH', 'MARS', 'JUPITER', 'SATURN', 'URANUS', 'NEPTUNE'],
  },
  {
    id: 'weather',
    theme: 'Weather',
    clue: 'Four reasons to take the umbrella, in rising order of how little it will help.',
    blurb: 'Four ways the sky can ruin your afternoon.',
    pool: ['THUNDER', 'DRIZZLE', 'MONSOON', 'CYCLONE', 'BLIZZARD', 'SQUALL', 'DELUGE', 'HAILSTONE'],
  },
  {
    id: 'chess',
    theme: 'Chess',
    clue: 'Sixty-four squares, two armies, and one of them moves like the letter L.',
    blurb: 'The knight is the one that moves in an L.',
    pool: ['PAWN', 'ROOK', 'KNIGHT', 'BISHOP', 'QUEEN', 'KING', 'GAMBIT', 'ENDGAME', 'STALEMATE'],
  },
  {
    id: 'coffee',
    theme: 'Coffee',
    clue: 'Two ways to order it, and the two beans it is poured from.',
    blurb: 'What you ask for at the counter, and the species behind it.',
    pool: ['LATTE', 'MOCHA', 'ESPRESSO', 'ARABICA', 'ROBUSTA', 'CORTADO', 'AFFOGATO', 'BARISTA', 'CREMA'],
  },
  {
    id: 'instruments',
    theme: 'Instruments',
    clue: 'Some you pluck, some you bow, one you hit. All of them make a racket.',
    blurb: 'Strings, keys and percussion.',
    pool: ['GUITAR', 'VIOLIN', 'CELLO', 'PIANO', 'DRUMS', 'BANJO', 'HARP', 'OBOE'],
  },
  {
    id: 'oceans',
    theme: 'Oceans and seas',
    clue: 'Seventy per cent of the map — plus one impostor that is really a lake.',
    blurb: 'The great bodies of salt water. The Caspian is the impostor: it is landlocked.',
    pool: ['PACIFIC', 'ATLANTIC', 'INDIAN', 'ARCTIC', 'CASPIAN', 'BALTIC', 'AEGEAN', 'CORAL'],
  },
  {
    id: 'spices',
    theme: 'Spices',
    clue: 'Small jars at the back of the cupboard. One of them outprices gold by weight.',
    blurb: 'The back of the cupboard, in order of how long it has been there. Saffron is the costly one.',
    pool: ['PAPRIKA', 'CUMIN', 'NUTMEG', 'SAFFRON', 'CLOVES', 'GINGER', 'CARDAMOM', 'TURMERIC'],
  },
  {
    id: 'birds',
    theme: 'Birds',
    clue: 'Feathered. One is a notorious thief, another wears a bright bill out at sea.',
    blurb: 'The magpie is the thief of the group; the puffin is the one with the painted bill.',
    pool: ['FALCON', 'MAGPIE', 'HERON', 'ROBIN', 'FINCH', 'RAVEN', 'OSPREY', 'PUFFIN'],
  },
  {
    id: 'trees',
    theme: 'Trees',
    clue: 'They line the avenue and drop their leaves on it. One of them weeps.',
    blurb: 'The weeping one is the willow.',
    pool: ['WILLOW', 'BIRCH', 'ASPEN', 'CEDAR', 'MAPLE', 'POPLAR', 'ROWAN', 'ALDER'],
  },
  {
    id: 'rivers',
    theme: 'Rivers',
    clue: 'They run through capitals. One lends its name to a rainforest, another to a waltz.',
    blurb: 'The Amazon names the rainforest; the Danube names the waltz.',
    pool: ['DANUBE', 'THAMES', 'VOLGA', 'RHINE', 'SEINE', 'MEKONG', 'TIGRIS', 'AMAZON'],
  },
  {
    id: 'metals',
    theme: 'Metals',
    clue: 'Dug up and smelted. Two of them are also loose change.',
    blurb: 'Nickel and silver both double as coinage.',
    pool: ['COPPER', 'NICKEL', 'SILVER', 'COBALT', 'IRON', 'ZINC', 'TITANIUM', 'PLATINUM'],
  },
  {
    id: 'herbs',
    theme: 'Herbs',
    clue: 'Green, fragrant, and grown on a windowsill. One sounds like a measure of hours.',
    blurb: 'Thyme is the homophone.',
    pool: ['BASIL', 'SORREL', 'FENNEL', 'OREGANO', 'PARSLEY', 'CHIVES', 'ROSEMARY', 'TARRAGON'],
  },
  {
    id: 'dances',
    theme: 'Dances',
    clue: 'Counted in threes and fours across a ballroom. One shares its name with a spotted print.',
    blurb: 'The polka lends its name to polka dots.',
    pool: ['TANGO', 'SAMBA', 'WALTZ', 'RUMBA', 'MAMBO', 'POLKA', 'FOXTROT', 'BOLERO'],
  },
  {
    id: 'gems',
    theme: 'Gemstones',
    clue: 'Set into rings. One is fossilised sap, another is grown by an oyster.',
    blurb: 'Amber is the fossilised sap; the pearl comes from the oyster.',
    pool: ['GARNET', 'OPAL', 'TOPAZ', 'JADE', 'AMBER', 'PEARL', 'ONYX', 'PERIDOT'],
  },
  {
    id: 'sailing',
    theme: 'Sailing',
    clue: 'Words shouted on a deck. Two name the sides, one names the pointy end.',
    blurb: 'Port and starboard name the sides; the bow is the pointy end.',
    pool: ['ANCHOR', 'RUDDER', 'GALLEY', 'STARBOARD', 'KEEL', 'MAST', 'TILLER', 'JIBE'],
  },
  {
    id: 'cheeses',
    theme: 'Cheeses',
    clue: 'A board of them after dinner. One is riddled with holes, another with blue veins.',
    blurb: 'Emmental has the holes; stilton has the veins.',
    pool: ['STILTON', 'GOUDA', 'BRIE', 'FETA', 'EDAM', 'EMMENTAL', 'HALLOUMI', 'CHEDDAR'],
  },
  {
    id: 'mountains',
    theme: 'Mountains',
    clue: 'Places people die trying to stand on top of. One is called the roof of the world.',
    blurb: 'Everest is the roof of the world; Olympus was where the gods lived.',
    pool: ['EVEREST', 'EIGER', 'DENALI', 'ELBRUS', 'RAINIER', 'OLYMPUS', 'ARARAT', 'SNOWDON', 'KAILASH'],
  },
  {
    id: 'shakespeare',
    theme: 'Shakespeare plays',
    clue: 'Performed for four centuries. One ends with almost everyone dead.',
    blurb: 'Hamlet is the one that empties the stage.',
    pool: ['HAMLET', 'OTHELLO', 'MACBETH', 'TEMPEST', 'LEAR', 'TITUS', 'PERICLES', 'CYMBELINE'],
  },
  {
    id: 'fabrics',
    theme: 'Fabrics',
    clue: 'Bolts of it in a tailor’s shop. One is spun by a worm.',
    blurb: 'Silk is the one the worm spins.',
    pool: ['COTTON', 'VELVET', 'DENIM', 'LINEN', 'SILK', 'TWEED', 'CHIFFON', 'FLANNEL'],
  },
  {
    id: 'card-games',
    theme: 'Card games',
    clue: 'Played for matchsticks or for money. One is named after a river bend.',
    blurb: 'Bridge takes its name from the crossing.',
    pool: ['BRIDGE', 'POKER', 'RUMMY', 'WHIST', 'CANASTA', 'CRIBBAGE', 'PATIENCE', 'PIQUET'],
  },
  {
    id: 'volcanoes',
    theme: 'Volcanoes',
    clue: 'They buried towns and grounded aeroplanes. One has a Roman city underneath.',
    blurb: 'Vesuvius buried Pompeii.',
    pool: ['VESUVIUS', 'ETNA', 'KRAKATOA', 'FUJI', 'PINATUBO', 'HEKLA', 'TAMBORA', 'MERAPI', 'EREBUS', 'MAYON'],
  },
  {
    id: 'knots',
    theme: 'Knots',
    clue: 'Tied by sailors and scouts. One is named for a horned animal, one for a fish.',
    blurb: 'The sheep shank and the fisherman’s bend give it away.',
    pool: ['BOWLINE', 'CLOVE', 'SHEEPSHANK', 'HITCH', 'SPLICE', 'REEF', 'PRUSIK', 'BECKET'],
  },
  {
    id: 'winds',
    theme: 'Winds',
    clue: 'Named gusts. One dries out southern France, another warms an Alpine valley.',
    blurb: 'The mistral scours Provence; the foehn warms the Alps.',
    pool: ['MISTRAL', 'SIROCCO', 'MONSOON', 'CHINOOK', 'FOEHN', 'HARMATTAN', 'BORA', 'ZEPHYR'],
  },
  {
    id: 'constellations',
    theme: 'Constellations',
    clue: 'Joined-up dots with Latin names. One is a hunter, one is a scorpion.',
    blurb: 'Orion is the hunter; Scorpius the scorpion.',
    pool: ['ORION', 'LYRA', 'CYGNUS', 'DRACO', 'PERSEUS', 'PEGASUS', 'CARINA', 'AURIGA'],
  },
  {
    id: 'pasta',
    theme: 'Pasta shapes',
    clue: 'Italian for little tubes, little ears and little bows.',
    blurb: 'Penne are quills, orecchiette little ears, farfalle butterflies.',
    pool: ['PENNE', 'FUSILLI', 'RIGATONI', 'LINGUINE', 'FARFALLE', 'ORZO', 'CONCHIGLIE', 'BUCATINI'],
  },
  {
    id: 'sciences',
    theme: 'Sciences',
    clue: 'University departments. One studies rocks, another the very small.',
    blurb: 'Geology takes the rocks; physics the very small.',
    pool: ['GEOLOGY', 'PHYSICS', 'BIOLOGY', 'BOTANY', 'ZOOLOGY', 'ECOLOGY', 'ANATOMY', 'GENETICS'],
  },
  {
    id: 'fencing',
    theme: 'Fencing',
    clue: 'Dressed in white and wired to a scoreboard, advancing and retreating on a narrow strip.',
    blurb: 'The strip is the piste; the blades are foil, épée and sabre.',
    pool: ['PARRY', 'LUNGE', 'RIPOSTE', 'SABRE', 'FOIL', 'FEINT', 'PISTE', 'FLECHE', 'ATTACK'],
  },
  {
    id: 'bread',
    theme: 'Breads',
    clue: 'Out of the oven — except one that is boiled first. Another is plaited before baking.',
    blurb: 'Bagels are boiled before baking; challah is the plaited one.',
    pool: ['BRIOCHE', 'CIABATTA', 'FOCACCIA', 'BAGEL', 'CHALLAH', 'NAAN', 'BAGUETTE', 'PRETZEL', 'CRUMPET'],
  },
  {
    id: 'currencies',
    theme: 'Currencies',
    clue: 'What is in the wallet after the airport. One is also a weight of silver.',
    blurb: 'The pound doubles as a weight.',
    pool: ['DINAR', 'RUPEE', 'FORINT', 'KRONA', 'PESO', 'DIRHAM', 'SHEKEL', 'ZLOTY'],
  },
  {
    id: 'poisons',
    theme: 'Poisons',
    clue: 'Whodunnit staples. One is pressed from a castor bean, another finished off a philosopher.',
    blurb: 'Ricin comes from the castor bean; hemlock killed Socrates.',
    pool: ['ARSENIC', 'CYANIDE', 'RICIN', 'HEMLOCK', 'CURARE', 'ACONITE', 'THALLIUM', 'ANTIMONY'],
  },
  {
    id: 'printing',
    theme: 'Typography',
    clue: 'A printer’s vocabulary. One is the space between letters, one the tail on a stroke.',
    blurb: 'Kerning is the space; the serif is the tail.',
    pool: ['SERIF', 'KERNING', 'LIGATURE', 'ASCENDER', 'BASELINE', 'LEADING', 'GLYPH', 'ITALIC'],
  },
]
