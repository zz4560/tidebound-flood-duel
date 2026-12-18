// Tidebound Duel — card & skill catalogue.
// 72 unique cards: 4 suits x 18 named designs. Every card carries a tide
// cost (which is also how much water it pours into its lane), a power
// value, and one of 8 keyword effects that the engine resolves for real.
// 36 passive skills: 12 families x 3 ranks, drafted during the campaign.

export const SUITS = [
  { id: 'wave',  name: 'Wave',  glyph: '≈', color: '#2fb7e8', deep: '#0b5f86' },
  { id: 'stone', name: 'Stone', glyph: '◆', color: '#c9a86a', deep: '#7a5c2e' },
  { id: 'ember', name: 'Ember', glyph: '✦', color: '#ff7a4d', deep: '#93350f' },
  { id: 'gale',  name: 'Gale',  glyph: '≋', color: '#7fe3b1', deep: '#1d7a4c' },
];

export const KEYWORDS = {
  splash: { name: 'Splash', text: 'Deal 2 damage to the weakest rival card in this lane.' },
  anchor: { name: 'Anchor', text: 'Cannot drown when its lane floods.' },
  surge:  { name: 'Surge',  text: 'Gain +1 tide this turn.' },
  shield: { name: 'Shield', text: 'Enters with +3 health.' },
  draw:   { name: 'Draw',   text: 'Draw a card.' },
  drain:  { name: 'Drain',  text: 'Deal 1 damage to the rival, heal 1 HP.' },
  rally:  { name: 'Rally',  text: 'Your other cards in this lane gain +1 power.' },
  undertow:{ name: 'Undertow', text: 'Lower this lane’s water by 2 after playing.' },
};

// [name, cost, power, keyword, flavour] — 18 per suit, costs 1..6.
const DESIGNS = {
  wave: [
    ['Puddle Sprite',1,2,'draw','Small, but already rising.'],
    ['Foam Runner',1,2,'surge','It arrives before the wave.'],
    ['Tide Pup',2,3,'splash','Barks at the shoreline.'],
    ['Reef Singer',2,3,'rally','The reef hums along.'],
    ['Brine Archer',2,4,'splash','Salt in every arrow.'],
    ['Current Dancer',3,4,'surge','Steps where water will be.'],
    ['Harbour Guard',3,4,'shield','No ship passes unpaid.'],
    ['Mistral Eel',3,5,'undertow','It drinks the flood.'],
    ['Wave Caller',4,5,'rally','The sea answers in chorus.'],
    ['Drowned Knight',4,6,'anchor','Still holding the gate.'],
    ['Storm Herald',4,5,'draw','Thunder, delivered early.'],
    ['Kelp Giant',5,7,'shield','A forest that walks.'],
    ['Tidal Serpent',5,7,'splash','Coils around the channel.'],
    ['Moonpool Oracle',5,6,'draw','She reads tomorrow’s tide.'],
    ['Leviathan Calf',6,9,'anchor','Only a calf. Only.'],
    ['The Ninth Wave',6,8,'splash','Eight were warnings.'],
    ['Abyssal Choir',6,8,'rally','You hear it in your ribs.'],
    ['Queen of the Deep',6,9,'drain','The deep pays her rent.'],
  ],
  stone: [
    ['Pebble Golem',1,2,'shield','Mostly enthusiasm.'],
    ['Dock Rat',1,2,'draw','Knows every crate.'],
    ['Barnacle Brute',2,3,'anchor','It is not moving. Ever.'],
    ['Quarry Hand',2,3,'rally','Lifts with the legs.'],
    ['Jetty Sentinel',2,4,'shield','Counts the waves.'],
    ['Crab Captain',3,4,'rally','Sideways, but in charge.'],
    ['Breakwater Ox',3,5,'anchor','The harbour breathes easy.'],
    ['Salt Miner',3,4,'drain','Sweat into silver.'],
    ['Cliff Warden',4,6,'shield','The drop is his argument.'],
    ['Anchor Saint',4,5,'anchor','Ships pray to her.'],
    ['Granite Fisher',4,6,'splash','Casts nets of gravel.'],
    ['Lighthouse Keeper',5,6,'draw','His lamp reads the dark.'],
    ['Bastion Turtle',5,8,'shield','A fortress with opinions.'],
    ['Tidewall Mason',5,7,'undertow','Builds the water down.'],
    ['Mountain’s Nephew',6,9,'anchor','Family resemblance.'],
    ['The Sunken Bell',6,8,'splash','It tolls underwater.'],
    ['Harbour Colossus',6,9,'rally','Straddles the whole port.'],
    ['First Stone',6,8,'drain','Older than the sea.'],
  ],
  ember: [
    ['Cinder Imp',1,2,'splash','Careful with the sails.'],
    ['Lantern Moth',1,2,'draw','Drawn to every light.'],
    ['Coal Slinger',2,3,'splash','Hot potato, weaponised.'],
    ['Forge Apprentice',2,3,'surge','Bellows for lungs.'],
    ['Ash Runner',2,4,'surge','Fast because burning.'],
    ['Boiler Crab',3,4,'shield','Steam-powered temper.'],
    ['Signal Flare',3,5,'splash','Seen from three ports.'],
    ['Ember Duelist',3,5,'drain','Fences with a torch.'],
    ['Magma Diver',4,6,'undertow','Swims where water boils.'],
    ['Cannon Saint',4,6,'splash','Blessed be the broadside.'],
    ['Phoenix Chick',4,5,'draw','Third time this week.'],
    ['Furnace Giant',5,7,'rally','The crew warms its hands.'],
    ['Volcano Widow',5,7,'drain','She keeps the mountain.'],
    ['Starfall Archer',5,8,'splash','Aims at the horizon.'],
    ['Dragon of the Shoals',6,9,'splash','The shallows steam.'],
    ['Heart of the Forge',6,8,'shield','It beats. Ships listen.'],
    ['Sunken Sun',6,9,'rally','Dawn, but underwater.'],
    ['The Last Lighthouse Fire',6,8,'anchor','It refuses to go out.'],
  ],
  gale: [
    ['Gust Sparrow',1,2,'surge','Here, gone, back again.'],
    ['Paper Kite',1,2,'draw','Flown by nobody.'],
    ['Sailor’s Ghost',2,3,'undertow','Still trimming sails.'],
    ['Wind Thief',2,4,'drain','Steals breath, sells it back.'],
    ['Cloud Shepherd',2,3,'rally','Herds the weather in.'],
    ['Storm Petrel',3,4,'draw','Bad news, delivered fast.'],
    ['Rigging Acrobat',3,5,'surge','The mast is a stage.'],
    ['Fog Walker',3,4,'shield','You saw nothing.'],
    ['Tempest Bard',4,5,'rally','Every verse a gust.'],
    ['Albatross Judge',4,6,'anchor','The verdict is final.'],
    ['Cyclone Dancer',4,6,'splash','Spins the harbour round.'],
    ['Sky Harbourmaster',5,6,'draw','Docks clouds by number.'],
    ['Hurricane’s Daughter',5,8,'splash','She inherited the wind.'],
    ['Zephyr Leviathan',5,7,'surge','A whale made of weather.'],
    ['The Monsoon',6,9,'splash','It has a schedule. You don’t.'],
    ['Eye of the Storm',6,8,'shield','Calm, surrounded by ruin.'],
    ['First Wind',6,8,'rally','It taught birds to fly.'],
    ['Queen of Gales',6,9,'drain','Every sail owes her.'],
  ],
};

export const RARITIES = ['Common', 'Rare', 'Epic', 'Legendary'];

function rarityFor(cost, power) {
  if (cost >= 6) return 3;
  if (cost >= 5) return 2;
  if (cost >= 3 || power >= 5) return 1;
  return 0;
}

export const CARDS = [];
for (const suit of SUITS) {
  DESIGNS[suit.id].forEach(([name, cost, power, keyword, flavour], i) => {
    CARDS.push({
      id: `${suit.id}-${i}`,
      name, cost, power, keyword, flavour,
      suit: suit.id,
      rarity: rarityFor(cost, power),
    });
  });
}
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const suitOf = card => SUITS.find(s => s.id === card.suit);

// Starter deck: 24 cards, mostly cheap so early turns always have plays.
export const STARTER_DECK = [
  'wave-0','wave-1','wave-2','wave-4','wave-5','wave-7',
  'stone-0','stone-1','stone-2','stone-4','stone-6','stone-9',
  'ember-0','ember-2','ember-3','ember-5','ember-7','ember-9',
  'gale-0','gale-1','gale-3','gale-5','gale-7','gale-9',
];

// ---- 36 passive skills: 12 families x 3 ranks -------------------------
// effect keys are read by the engine: maxHp, healOnWin, tide, drawBonus,
// floodDamage, startShield, powerAura, drainOnFlood, handSize, scoreMul,
// cheapDiscount, secondWind.
const SKILL_FAMILIES = [
  ['Thick Hull', 'maxHp', [6, 10, 16], v => `+${v} max HP, and heal that much now.`],
  ['Warm Current', 'healOnWin', [3, 5, 8], v => `Heal +${v} extra HP after each won duel.`],
  ['High Tide', 'tide', [1, 1, 2], v => `+${v} tide every turn.`],
  ['Charted Waters', 'drawBonus', [1, 1, 2], v => `Draw +${v} card at each duel’s start.`],
  ['Flood Wrath', 'floodDamage', [1, 2, 3], v => `Your floods deal +${v} damage.`],
  ['Barnacled Hull', 'startShield', [1, 2, 3], v => `Your cards enter with +${v} health.`],
  ['Tailwind', 'powerAura', [1, 1, 2], v => `Your cards have +${v} power in lanes you lead.`],
  ['Salvage Rights', 'drainOnFlood', [1, 2, 3], v => `Heal ${v} HP whenever a lane floods.`],
  ['Deep Pockets', 'handSize', [1, 1, 2], v => `Hand limit +${v}.`],
  ['Golden Wake', 'scoreMul', [10, 20, 35], v => `+${v}% score from everything.`],
  ['Favourable Winds', 'cheapDiscount', [1, 1, 2], v => `Your first card each turn costs ${v} less tide (min 1).`],
  ['Second Wind', 'secondWind', [8, 14, 22], v => `Once per campaign, survive death with ${v} HP.`],
];

export const SKILLS = [];
for (const [family, key, values, describe] of SKILL_FAMILIES) {
  values.forEach((value, rank) => {
    SKILLS.push({
      id: `${key}-${rank + 1}`,
      name: `${family} ${['I', 'II', 'III'][rank]}`,
      family, key, value, rank: rank + 1,
      text: describe(value),
    });
  });
}
