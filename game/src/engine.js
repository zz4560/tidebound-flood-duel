// Tidebound Duel — game engine: campaign state, duel rules, the flood
// system, keyword resolution, rival AI, drafting and scoring.
// Pure logic with no DOM access, so Node tests can simulate whole
// campaigns headlessly. The renderer only reads this state.

import { CARDS, CARD_BY_ID, STARTER_DECK, SKILLS } from './cards.js';
import { rivalForDuel, TOTAL_DUELS } from './rivals.js';

export const LANES = [
  { id: 'shallows', name: 'Shallows', floodMark: 7 },
  { id: 'channel', name: 'Channel', floodMark: 9 },
  { id: 'deep', name: 'Deep', floodMark: 11 },
];
export const HAND_LIMIT = 7;
export const LANE_LIMIT = 4;

// Deterministic RNG (mulberry32) so screenshot modes and tests repeat.
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let uidCounter = 1;
function instance(cardId, owner) {
  const base = CARD_BY_ID[cardId];
  return { ...base, uid: uidCounter++, owner, health: base.power, bonusPower: 0 };
}
export const powerOf = c => c.power + (c.bonusPower || 0);

export function newCampaign(seed = 12345) {
  const rng = makeRng(seed);
  const state = {
    rng, seed,
    phase: 'title', // title | play | draft | skill | win | loss
    duel: 1, wins: 0, score: 0, floods: 0, floodDamageDealt: 0,
    cardsPlayed: 0, turnsTaken: 0,
    playerHp: 70, playerMaxHp: 70,
    deckList: [...STARTER_DECK],
    skills: [], secondWindUsed: false,
    draftChoices: [], skillChoices: [],
    log: [], lastEvent: null, banner: '',
    duelState: null,
  };
  startDuel(state, 1);
  state.phase = 'title';
  return state;
}

export function bonuses(state) {
  const b = { maxHp: 0, healOnWin: 0, tide: 0, drawBonus: 0, floodDamage: 0,
    startShield: 0, powerAura: 0, drainOnFlood: 0, handSize: 0, scoreMul: 0,
    cheapDiscount: 0, secondWind: 0 };
  for (const s of state.skills) b[s.key] += s.value;
  return b;
}

function shuffle(state, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function rivalDeck(state, rival) {
  const pool = CARDS.filter(c => rival.suits.includes(c.suit));
  const strength = Math.min(1, state.duel / TOTAL_DUELS + (rival.boss ? 0.25 : 0));
  const deck = [];
  for (let i = 0; i < 26; i++) {
    // Later rivals draft heavier cards: bias the pick by strength.
    const sorted = [...pool].sort((a, b) => a.cost - b.cost);
    const idx = Math.min(sorted.length - 1,
      Math.floor(Math.pow(state.rng(), 1.6 - strength) * sorted.length));
    deck.push(sorted[idx].id);
  }
  return deck;
}

export function startDuel(state, duel) {
  state.duel = duel;
  const rival = rivalForDuel(duel);
  const b = bonuses(state);
  const markDelta = rival.ruleId === 'lowWater' ? -2 : 0;
  const startWater = rival.ruleId === 'relentless' ? 3 : 0;
  const d = {
    rival, turn: 1,
    rivalHp: rival.hp, rivalMaxHp: rival.hp,
    tide: 0, maxTide: 0, rivalTide: 0, rivalMaxTide: 0,
    lanes: LANES.map(l => ({
      ...l, floodMark: l.floodMark + markDelta,
      water: startWater, player: [], rival: [],
    })),
    playerHand: [], rivalHand: [],
    playerDeck: shuffle(state, state.deckList.map(id => instance(id, 'player'))),
    rivalDeck: shuffle(state, rivalDeck(state, rival).map(id => instance(id, 'rival'))),
    playerDiscard: [], rivalDiscard: [],
    playedThisTurn: 0, over: false,
  };
  state.duelState = d;
  drawCards(state, 'player', 5 + b.drawBonus);
  drawCards(state, 'rival', 5);
  beginPlayerTurn(state, true);
  state.banner = rival.boss ? `${rival.name} — ${rival.rule}` : `Duel ${duel} vs ${rival.name}`;
  log(state, `Duel ${duel}/${TOTAL_DUELS}: ${rival.name} (${rival.hp} HP). “${rival.quote}”`);
  if (rival.boss) log(state, `Boss rule — ${rival.rule}`);
  return d;
}

export function log(state, text, kind = 'info') {
  state.log.push({ text, kind });
  if (state.log.length > 60) state.log.shift();
}

function drawCards(state, who, n) {
  const d = state.duelState;
  const hand = who === 'player' ? d.playerHand : d.rivalHand;
  const deck = who === 'player' ? d.playerDeck : d.rivalDeck;
  const discard = who === 'player' ? d.playerDiscard : d.rivalDiscard;
  const limit = HAND_LIMIT + (who === 'player' ? bonuses(state).handSize : 0);
  for (let i = 0; i < n; i++) {
    if (deck.length === 0 && discard.length > 0) {
      deck.push(...shuffle(state, discard.splice(0)));
      log(state, `${who === 'player' ? 'You reshuffle' : 'Rival reshuffles'} the discard pile.`);
    }
    if (deck.length === 0) {
      // Fatigue: an empty deck bites.
      damageHero(state, who, 1, 'fatigue');
      continue;
    }
    if (hand.length >= limit) { discard.push(deck.pop()); continue; }
    hand.push(deck.pop());
  }
}

function beginPlayerTurn(state, first = false) {
  const d = state.duelState;
  const b = bonuses(state);
  d.maxTide = Math.min(3 + d.turn - 1, 8) + b.tide;
  d.tide = d.maxTide;
  d.playedThisTurn = 0;
  if (!first) drawCards(state, 'player', 1);
}

export function effectiveCost(state, card) {
  const d = state.duelState;
  if (card.owner === 'player' && d.playedThisTurn === 0) {
    return Math.max(1, card.cost - bonuses(state).cheapDiscount);
  }
  return card.cost;
}

export function canPlay(state, card, laneIdx) {
  const d = state.duelState;
  if (!d || d.over || state.phase !== 'play') return false;
  const lane = d.lanes[laneIdx];
  const tide = card.owner === 'player' ? d.tide : d.rivalTide;
  return effectiveCost(state, card) <= tide && lane[card.owner].length < LANE_LIMIT;
}

// Play a card from a hand into a lane. Returns true if it happened.
// The card's cost pours that much water into the lane — expensive cards
// are strong, but they bring the flood closer for BOTH sides.
export function playCard(state, who, handIdx, laneIdx) {
  const d = state.duelState;
  const hand = who === 'player' ? d.playerHand : d.rivalHand;
  const card = hand[handIdx];
  if (!card || !canPlay(state, card, laneIdx)) return false;
  const cost = effectiveCost(state, card);
  if (who === 'player') { d.tide -= cost; d.playedThisTurn++; state.cardsPlayed++; }
  else d.rivalTide -= cost;
  hand.splice(handIdx, 1);
  const lane = d.lanes[laneIdx];
  if (who === 'player') card.health += bonuses(state).startShield;
  if (card.keyword === 'shield') card.health += 3;
  lane[who].push(card);
  lane.water += card.cost;
  state.lastEvent = { type: 'play', who, lane: laneIdx, card: card.name, uid: card.uid };
  log(state, `${who === 'player' ? 'You play' : d.rival.name + ' plays'} ${card.name} (${card.cost} tide, ${powerOf(card)} power) → ${lane.name}. Water ${lane.water}/${lane.floodMark}.`,
    who === 'player' ? 'player' : 'rival');
  resolveKeyword(state, who, card, laneIdx);
  checkFlood(state, laneIdx);
  checkDuelEnd(state);
  return true;
}

function resolveKeyword(state, who, card, laneIdx) {
  const d = state.duelState;
  const lane = d.lanes[laneIdx];
  const foe = who === 'player' ? 'rival' : 'player';
  switch (card.keyword) {
    case 'splash': {
      const targets = [...lane[foe]].sort((a, b) => a.health - b.health);
      if (targets[0]) {
        targets[0].health -= 2;
        log(state, `Splash: ${targets[0].name} takes 2 damage.`, 'effect');
        sweepDead(state, laneIdx);
      }
      break;
    }
    case 'surge':
      if (who === 'player') d.tide += 1; else d.rivalTide += 1;
      log(state, `Surge: +1 tide.`, 'effect');
      break;
    case 'draw':
      drawCards(state, who, 1);
      log(state, `Draw: ${who === 'player' ? 'you draw' : 'rival draws'} a card.`, 'effect');
      break;
    case 'drain':
      damageHero(state, foe, 1, card.name);
      healHero(state, who, 1);
      log(state, `Drain: ${card.name} siphons 1 HP.`, 'effect');
      break;
    case 'rally':
      for (const c of lane[who]) if (c !== card) c.bonusPower += 1;
      log(state, `Rally: allies in ${lane.name} gain +1 power.`, 'effect');
      break;
    case 'undertow':
      lane.water = Math.max(0, lane.water - 2);
      log(state, `Undertow: ${lane.name} water drops to ${lane.water}.`, 'effect');
      break;
    default: break; // anchor / shield are passive
  }
}

function sweepDead(state, laneIdx) {
  const d = state.duelState;
  const lane = d.lanes[laneIdx];
  for (const who of ['player', 'rival']) {
    const dead = lane[who].filter(c => c.health <= 0);
    for (const c of dead) log(state, `${c.name} is destroyed.`, 'effect');
    lane[who] = lane[who].filter(c => c.health > 0);
    (who === 'player' ? d.playerDiscard : d.rivalDiscard).push(...dead);
  }
}

export const lanePower = (lane, who) => lane[who].reduce((s, c) => s + powerOf(c), 0);

// The heart of the game. When water reaches the flood mark the lane
// floods: the weakest card on BOTH sides drowns (anchors hold), and the
// side with less total power in the lane takes flood damage.
export function checkFlood(state, laneIdx) {
  const d = state.duelState;
  const lane = d.lanes[laneIdx];
  if (lane.water < lane.floodMark || d.over) return false;
  const overflow = lane.water - lane.floodMark;
  const drownCount = d.rival.ruleId === 'deepClaims' ? 2 : 1;
  const pPower = lanePower(lane, 'player');
  const rPower = lanePower(lane, 'rival');
  const drowned = [];
  for (const who of ['player', 'rival']) {
    const victims = lane[who]
      .filter(c => c.keyword !== 'anchor')
      .sort((a, b) => powerOf(a) - powerOf(b) || a.health - b.health)
      .slice(0, drownCount);
    for (const v of victims) {
      lane[who] = lane[who].filter(c => c !== v);
      (who === 'player' ? d.playerDiscard : d.rivalDiscard).push(v);
      drowned.push(`${v.name} (${who === 'player' ? 'yours' : 'rival'})`);
    }
  }
  let dmg = 3 + overflow;
  if (d.rival.ruleId === 'burningWake') dmg += 2;
  state.floods++;
  let victimText = '';
  if (pPower < rPower) {
    damageHero(state, 'player', dmg, 'flood');
    victimText = `You take ${dmg} flood damage (${pPower} vs ${rPower} power).`;
  } else if (rPower < pPower) {
    const total = dmg + bonuses(state).floodDamage;
    damageHero(state, 'rival', total, 'flood');
    state.floodDamageDealt += total;
    addScore(state, total * 10);
    victimText = `${d.rival.name} takes ${total} flood damage (${rPower} vs ${pPower} power).`;
  } else {
    damageHero(state, 'player', 2, 'flood');
    damageHero(state, 'rival', 2, 'flood');
    victimText = `Tied power ${pPower}–${rPower}: both take 2 flood damage.`;
  }
  const heal = bonuses(state).drainOnFlood;
  if (heal) healHero(state, 'player', heal);
  lane.water = 0;
  state.lastEvent = { type: 'flood', lane: laneIdx };
  log(state, `🌊 FLOOD in the ${lane.name}! Drowned: ${drowned.length ? drowned.join(', ') : 'nobody (anchors held)'}. ${victimText}`, 'flood');
  return true;
}

function damageHero(state, who, amount, source) {
  const d = state.duelState;
  if (who === 'player') {
    state.playerHp -= amount;
    if (state.playerHp <= 0) {
      const sw = bonuses(state).secondWind;
      if (sw > 0 && !state.secondWindUsed) {
        state.secondWindUsed = true;
        state.playerHp = sw;
        log(state, `Second Wind! You survive with ${sw} HP.`, 'effect');
      }
    }
  } else {
    d.rivalHp -= amount;
    if (source !== 'flood') addScore(state, amount * 5);
  }
  state.lastEvent = { type: 'damage', who, amount, source };
}

function healHero(state, who, amount) {
  if (who === 'player') state.playerHp = Math.min(state.playerMaxHp, state.playerHp + amount);
  else state.duelState.rivalHp = Math.min(state.duelState.rivalMaxHp, state.duelState.rivalHp + amount);
}

function addScore(state, points) {
  state.score += Math.round(points * (1 + bonuses(state).scoreMul / 100));
}

// End the player's turn: rival plays, lanes clash, new turn begins.
export function endTurn(state) {
  const d = state.duelState;
  if (!d || d.over || state.phase !== 'play') return;
  state.turnsTaken++;
  rivalTurn(state);
  if (checkDuelEnd(state)) return;
  clashLanes(state);
  if (checkDuelEnd(state)) return;
  if (d.rival.ruleId === 'maelstrom') {
    const fullest = [...d.lanes].sort((a, b) => b.water - a.water)[0];
    fullest.water += 2;
    log(state, `Maelstrom: ${fullest.name} gains +2 water (${fullest.water}/${fullest.floodMark}).`, 'effect');
    checkFlood(state, d.lanes.indexOf(fullest));
    if (checkDuelEnd(state)) return;
  }
  d.turn++;
  beginPlayerTurn(state);
  log(state, `— Turn ${d.turn}: tide ${d.tide}, your move. —`, 'turn');
}

function rivalTurn(state) {
  const d = state.duelState;
  d.rivalMaxTide = Math.min(2 + d.turn, 7);
  d.rivalTide = d.rivalMaxTide;
  drawCards(state, 'rival', d.rival.ruleId === 'royalDecree' ? 2 : 1);
  let guard = 0;
  while (guard++ < 8) {
    const options = [];
    d.rivalHand.forEach((card, hi) => {
      d.lanes.forEach((lane, li) => {
        if (canPlay(state, card, li)) options.push({ hi, li, score: aiScore(state, card, li) });
      });
    });
    if (!options.length) break;
    options.sort((a, b) => b.score - a.score);
    const best = options[0];
    // Cautious rivals hold back rather than flood a lane they are losing.
    if (best.score < -4 && state.rng() > d.rival.aggression) break;
    if (!playCard(state, 'rival', best.hi, best.li)) break;
    if (d.over || state.playerHp <= 0 || d.rivalHp <= 0) break;
  }
}

function aiScore(state, card, laneIdx) {
  const d = state.duelState;
  const lane = d.lanes[laneIdx];
  const mine = lanePower(lane, 'rival');
  const theirs = lanePower(lane, 'player');
  let score = powerOf(card) * 2 - card.cost;
  if (mine < theirs) score += 3;                    // contest lost lanes
  if (lane.rival.length === 0 && lane.player.length > 0) score += 2;
  const floods = lane.water + card.cost >= lane.floodMark;
  if (floods) {
    // Flooding is great when ahead on power, terrible when behind.
    score += (mine + powerOf(card) > theirs) ? 9 : -11;
    if (card.keyword === 'anchor') score += 4;
  } else if (lane.water + card.cost >= lane.floodMark - 1) {
    score -= 2; // leaving the lane one drop from flooding is risky
  }
  if (card.keyword === 'splash' && lane.player.length) score += 2;
  if (card.keyword === 'draw' || card.keyword === 'surge') score += 1.5;
  return score + state.rng() * d.rival.aggression * 2;
}

// Lane combat: strongest cards pair off and wound each other; the side
// with more total power in a lane deals the difference to the rival hero.
function clashLanes(state) {
  const d = state.duelState;
  const aura = bonuses(state).powerAura;
  d.lanes.forEach((lane, li) => {
    const p = lanePower(lane, 'player');
    const r = lanePower(lane, 'rival');
    if (p === 0 && r === 0) return;
    const pSorted = [...lane.player].sort((a, b) => powerOf(b) - powerOf(a));
    const rSorted = [...lane.rival].sort((a, b) => powerOf(b) - powerOf(a));
    const pairs = Math.min(pSorted.length, rSorted.length);
    for (let i = 0; i < pairs; i++) {
      pSorted[i].health -= Math.ceil(powerOf(rSorted[i]) / 2);
      rSorted[i].health -= Math.ceil(powerOf(pSorted[i]) / 2);
    }
    sweepDead(state, li);
    if (p > r) {
      const dmg = Math.min(5, p - r + (aura && p > r ? aura : 0));
      damageHero(state, 'rival', dmg, 'clash');
      log(state, `${lane.name}: you win the clash ${p}–${r}, ${d.rival.name} takes ${dmg}.`, 'player');
    } else if (r > p) {
      const dmg = Math.min(5, r - p);
      damageHero(state, 'player', dmg, 'clash');
      log(state, `${lane.name}: rival wins the clash ${r}–${p}, you take ${dmg}.`, 'rival');
    } else {
      log(state, `${lane.name}: clash tied ${p}–${r}.`, 'info');
    }
  });
}

export function checkDuelEnd(state) {
  const d = state.duelState;
  if (!d || d.over) return d?.over ?? false;
  if (state.playerHp <= 0) {
    d.over = true;
    state.phase = 'loss';
    log(state, 'Your HP reached 0. The tide takes another duelist.', 'flood');
    return true;
  }
  if (d.rivalHp <= 0) {
    d.over = true;
    state.wins++;
    addScore(state, 100 + state.duel * 25 + (d.rival.boss ? 250 : 0));
    const heal = 13 + bonuses(state).healOnWin;
    healHero(state, 'player', heal);
    log(state, `Victory over ${d.rival.name}! +${heal} HP recovered.`, 'player');
    if (state.duel >= TOTAL_DUELS) {
      state.phase = 'win';
      addScore(state, state.playerHp * 10);
    } else {
      offerDraft(state);
      state.phase = 'draft';
    }
    return true;
  }
  return false;
}

function offerDraft(state) {
  const picks = new Set();
  while (picks.size < 3) {
    // Draft pool widens as the campaign deepens.
    const maxCost = Math.min(6, 3 + Math.floor(state.duel / 4));
    const pool = CARDS.filter(c => c.cost <= maxCost);
    picks.add(pool[Math.floor(state.rng() * pool.length)].id);
  }
  state.draftChoices = [...picks].map(id => CARD_BY_ID[id]);
}

export function chooseDraft(state, idx) {
  const card = state.draftChoices[idx];
  if (!card) return;
  state.deckList.push(card.id);
  log(state, `Drafted ${card.name} into your deck (${state.deckList.length} cards).`, 'effect');
  state.draftChoices = [];
  if (state.wins % 3 === 0) {
    const owned = new Set(state.skills.map(s => s.id));
    const pool = SKILLS.filter(s => !owned.has(s.id));
    const picks = new Set();
    while (picks.size < Math.min(3, pool.length)) {
      picks.add(pool[Math.floor(state.rng() * pool.length)]);
    }
    state.skillChoices = [...picks];
    state.phase = 'skill';
  } else {
    nextDuel(state);
  }
}

export function chooseSkill(state, idx) {
  const skill = state.skillChoices[idx];
  if (!skill) return;
  state.skills.push(skill);
  if (skill.key === 'maxHp') {
    state.playerMaxHp += skill.value;
    state.playerHp += skill.value;
  }
  log(state, `Skill learned: ${skill.name} — ${skill.text}`, 'effect');
  state.skillChoices = [];
  nextDuel(state);
}

function nextDuel(state) {
  startDuel(state, state.duel + 1);
  state.phase = 'play';
}

export function startCampaign(state) {
  state.phase = 'play';
  log(state, 'The campaign begins: 24 duels, 18 rivals, 6 bosses. Every card you play floods a lane.', 'turn');
}
