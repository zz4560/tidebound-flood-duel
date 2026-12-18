// Tidebound Duel — the 18 rival archetypes and 6 bosses of the
// 24-duel campaign. Bosses land on duels 4, 8, 12, 16, 20 and 24 and
// each bends one rule of the flood, shown on screen during the duel.

export const RIVALS = [
  { name: 'Mina the Net-Mender', title: 'Harbour League · Rookie', suits: ['wave', 'stone'], aggression: 0.3, quote: 'Mind the puddles, dear.' },
  { name: 'Old Tam', title: 'Harbour League · Ferryman', suits: ['stone', 'gale'], aggression: 0.35, quote: 'I have ferried worse than you.' },
  { name: 'Pippa Quickfingers', title: 'Harbour League · Cardsharp', suits: ['gale', 'ember'], aggression: 0.55, quote: 'Pick a card. Any card. Mine.' },
  { name: 'Brother Anselm', title: 'Harbour League · Bell-Keeper', suits: ['stone', 'wave'], aggression: 0.4, quote: 'The bell tolls for your lane.' },
  { name: 'Captain Rook', title: 'Saltwind Circuit · Smuggler', suits: ['ember', 'gale'], aggression: 0.6, quote: 'No manifest, no mercy.' },
  { name: 'The Widow Cray', title: 'Saltwind Circuit · Crab Baroness', suits: ['stone', 'ember'], aggression: 0.5, quote: 'Sideways is still forwards.' },
  { name: 'Jun the Cartographer', title: 'Saltwind Circuit · Mapmaker', suits: ['wave', 'gale'], aggression: 0.45, quote: 'I have already mapped your defeat.' },
  { name: 'Sister Brine', title: 'Saltwind Circuit · Tide Nun', suits: ['wave', 'stone'], aggression: 0.5, quote: 'The sea provides. Mostly to me.' },
  { name: 'Admiral Voss', title: 'Deepwater Tour · Retired Admiral', suits: ['stone', 'ember'], aggression: 0.65, quote: 'Formations win wars, child.' },
  { name: 'Lio the Lantern Boy', title: 'Deepwater Tour · Signal Runner', suits: ['ember', 'wave'], aggression: 0.6, quote: 'I signalled your loss an hour ago.' },
  { name: 'Madame Undertow', title: 'Deepwater Tour · Salvage Queen', suits: ['wave', 'ember'], aggression: 0.7, quote: 'Everything sinks to me eventually.' },
  { name: 'The Glass Admiral', title: 'Deepwater Tour · Mirror Fleet', suits: ['gale', 'stone'], aggression: 0.65, quote: 'You are fighting your own reflection.' },
  { name: 'Kaito of the Ninth Pier', title: 'Storm League · Pier Champion', suits: ['wave', 'gale'], aggression: 0.75, quote: 'Nine piers. Nine undefeated.' },
  { name: 'General Emberline', title: 'Storm League · Siege Engineer', suits: ['ember', 'stone'], aggression: 0.8, quote: 'I besiege harbours for fun.' },
  { name: 'The Drowned Poet', title: 'Storm League · Verse & Wreck', suits: ['wave', 'ember'], aggression: 0.7, quote: 'Your epitaph rhymes beautifully.' },
  { name: 'High Cartographer Senn', title: 'Storm League · World-Mapper', suits: ['gale', 'wave'], aggression: 0.75, quote: 'This duel is a footnote.' },
  { name: 'Mother of Anchors', title: 'Storm League · Forge Matriarch', suits: ['stone', 'gale'], aggression: 0.85, quote: 'I forged every anchor in this sea.' },
  { name: 'The Tidebound One', title: 'Storm League · Final Challenger', suits: ['wave', 'ember'], aggression: 0.9, quote: 'The tide chose me. Prove it wrong.' },
];

export const BOSSES = [
  { name: 'BOSS · The Harbourmaster', title: 'Duel 4 Boss', suits: ['stone', 'wave'], aggression: 0.6,
    rule: 'Low Water: every flood mark is 2 lower. Lanes flood early!',
    ruleId: 'lowWater', quote: 'All berths are mine. All floods too.' },
  { name: 'BOSS · Captain Redwake', title: 'Duel 8 Boss', suits: ['ember', 'gale'], aggression: 0.75,
    rule: 'Burning Wake: floods deal +2 damage to whoever loses them.',
    ruleId: 'burningWake', quote: 'My wake is on fire. Yours will be too.' },
  { name: 'BOSS · The Sunken Court', title: 'Duel 12 Boss', suits: ['wave', 'stone'], aggression: 0.7,
    rule: 'Royal Decree: the Court draws an extra card each turn.',
    ruleId: 'royalDecree', quote: 'The court is in session. Drown quietly.' },
  { name: 'BOSS · Admiral Maelstrom', title: 'Duel 16 Boss', suits: ['gale', 'ember'], aggression: 0.85,
    rule: 'Maelstrom: at each turn’s end, the fullest lane gains +2 water.',
    ruleId: 'maelstrom', quote: 'I do not chase storms. I schedule them.' },
  { name: 'BOSS · The Ninth Wave', title: 'Duel 20 Boss', suits: ['wave', 'gale'], aggression: 0.9,
    rule: 'Relentless: the Wave starts every lane at 3 water.',
    ruleId: 'relentless', quote: 'Eight waves warned you. I am the ninth.' },
  { name: 'BOSS · Queen of the Deep', title: 'Duel 24 · Final Boss', suits: ['wave', 'ember'], aggression: 0.95,
    rule: 'The Deep Claims: floods drown the two weakest cards per side.',
    ruleId: 'deepClaims', quote: 'You flooded my lanes. Now swim.' },
];

export const TOTAL_DUELS = 24;
export const isBossDuel = duel => duel % 4 === 0;

// Rival for a 1-based duel number; non-boss rivals cycle the 18
// archetypes with rising strength, bosses come from the boss list.
export function rivalForDuel(duel) {
  if (isBossDuel(duel)) {
    const boss = BOSSES[duel / 4 - 1];
    return { ...boss, boss: true, hp: Math.round(18 + duel * 2) };
  }
  const base = RIVALS[(duel - 1) % RIVALS.length];
  return { ...base, boss: false, hp: Math.round(13 + duel * 1.5) };
}
