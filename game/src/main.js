// Tidebound Duel — entry point: input (mouse + keyboard), screen
// scaling, sound wiring, and deterministic screenshot setups
// (?shot=title|play|win|loss&seed=N). Normal load is the title screen
// over a live table; the campaign is playable start to finish.

import { CARD_BY_ID } from './cards.js';
import {
  newCampaign, startCampaign, startDuel, playCard, endTurn,
  chooseDraft, chooseSkill, canPlay,
} from './engine.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
let state = newCampaign(seed);
let selected = null;
let help = false;

const app = document.getElementById('app');

function draw() {
  app.innerHTML = render(state, { selected, help, muted: isMuted() });
  const log = document.getElementById('log');
  if (log) log.scrollTop = log.scrollHeight;
}

function fit() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  app.style.transform = `scale(${scale})`;
}
addEventListener('resize', fit);
fit();

// ---- screenshot / demo setups -----------------------------------------
let demoUid = 900000;
const demoCard = (id, owner) => ({
  ...CARD_BY_ID[id], uid: demoUid++, owner,
  health: CARD_BY_ID[id].power, bonusPower: 0,
});

function stageBoard() {
  const d = state.duelState;
  d.lanes[0].player = [demoCard('stone-6', 'player'), demoCard('wave-2', 'player')];
  d.lanes[0].rival = [demoCard('ember-5', 'rival')];
  d.lanes[0].water = 5;
  d.lanes[1].player = [demoCard('wave-9', 'player')];
  d.lanes[1].rival = [demoCard('gale-9', 'rival'), demoCard('ember-2', 'rival')];
  d.lanes[1].water = 8; // Channel mark is 9: one drop from flooding
  d.lanes[2].player = [demoCard('gale-7', 'player')];
  d.lanes[2].rival = [demoCard('stone-9', 'rival')];
  d.lanes[2].water = 4;
}

function setupShot(kind) {
  if (kind === 'title') {
    stageBoard();
    state.phase = 'title';
  } else if (kind === 'play') {
    // Mid-duel against the duel-12 boss, Channel about to flood.
    state.wins = 11; state.score = 2840; state.floods = 9;
    state.floodDamageDealt = 47; state.cardsPlayed = 63;
    state.playerHp = 38;
    state.skills = [
      { id: 'floodDamage-1', name: 'Flood Wrath I', key: 'floodDamage', value: 1, rank: 1, text: 'Your floods deal +1 damage.' },
      { id: 'tide-1', name: 'High Tide I', key: 'tide', value: 1, rank: 1, text: '+1 tide every turn.' },
      { id: 'startShield-1', name: 'Barnacled Hull I', key: 'startShield', value: 1, rank: 1, text: 'Your cards enter with +1 health.' },
    ];
    startDuel(state, 12);
    state.phase = 'play';
    const d = state.duelState;
    d.turn = 5; d.tide = 6; d.maxTide = 7; d.rivalHp = 41;
    d.playerHand = ['wave-13', 'ember-9', 'stone-4', 'gale-3', 'wave-5'].map(id => demoCard(id, 'player'));
    d.rivalHand = ['stone-10', 'wave-11', 'ember-7', 'gale-12'].map(id => demoCard(id, 'rival'));
    stageBoard();
    selected = 0;
    state.log.push(
      { text: '🌊 FLOOD in the Shallows! Drowned: Cinder Imp (rival). Rival takes 6 flood damage.', kind: 'flood' },
      { text: 'Channel water 8/9 — the next card played there floods it!', kind: 'effect' },
      { text: '— Turn 5: tide 6, your move. —', kind: 'turn' },
    );
  } else if (kind === 'win' || kind === 'loss') {
    startDuel(state, kind === 'win' ? 24 : 17);
    stageBoard();
    Object.assign(state, kind === 'win'
      ? { phase: 'win', wins: 24, score: 9120, floods: 31, floodDamageDealt: 168,
          cardsPlayed: 214, playerHp: 27, duel: 24 }
      : { phase: 'loss', wins: 16, score: 5210, floods: 22, floodDamageDealt: 104,
          cardsPlayed: 158, playerHp: 0, duel: 17 });
    const demoSkills = ['Flood Wrath I','High Tide I','Barnacled Hull I','Thick Hull II',
      'Warm Current I','Tailwind I','Salvage Rights II','Golden Wake I'];
    state.skills = demoSkills.slice(0, kind === 'win' ? 8 : 5).map((name, i) => ({
      id: `demo-${i}`, name, key: 'tide', value: 0, rank: 1, text: '',
    }));
    state.deckList = [...state.deckList, ...Array(kind === 'win' ? 24 : 16).fill('wave-0')];
  }
}
const shot = params.get('shot');
if (shot) setupShot(shot);

// ---- actions -----------------------------------------------------------
function afterAction(eventType) {
  if (state.phase === 'win') sfx.win();
  else if (state.phase === 'loss') sfx.lose();
  else if (state.lastEvent?.type === 'flood') sfx.flood();
  else if (eventType) sfx[eventType]?.();
  draw();
}

function tryPlay(laneIdx) {
  if (selected === null || state.phase !== 'play') return;
  const card = state.duelState.playerHand[selected];
  if (!card) { selected = null; draw(); return; }
  if (!canPlay(state, card, laneIdx)) { sfx.error(); return; }
  const handIdx = selected;
  selected = null;
  playCard(state, 'player', handIdx, laneIdx);
  afterAction('play');
}

function restart() {
  state = newCampaign(seed + Math.floor(Math.random() * 100000));
  selected = null; help = false;
  draw();
}

app.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const index = Number(el.dataset.index);
  if (action === 'start') { startCampaign(state); sfx.draft(); draw(); }
  else if (action === 'card') {
    if (state.phase !== 'play') return;
    selected = selected === index ? null : index;
    sfx.select(); draw();
  }
  else if (action === 'lane') tryPlay(index);
  else if (action === 'end') { selected = null; endTurn(state); afterAction('turn'); }
  else if (action === 'draft') { chooseDraft(state, index); afterAction('draft'); }
  else if (action === 'skill') { chooseSkill(state, index); afterAction('draft'); }
  else if (action === 'help') { help = !help; draw(); }
  else if (action === 'mute') { setMuted(!isMuted()); draw(); }
  else if (action === 'restart') restart();
});

addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (key === 'h') { help = !help; draw(); return; }
  if (key === 'm') { setMuted(!isMuted()); draw(); return; }
  if (help) return;
  if (state.phase === 'title' && (key === 'enter' || key === ' ')) {
    startCampaign(state); sfx.draft(); draw(); return;
  }
  if ((state.phase === 'win' || state.phase === 'loss') && key === 'r') { restart(); return; }
  if (state.phase === 'draft' && ['1', '2', '3'].includes(key)) {
    chooseDraft(state, Number(key) - 1); afterAction('draft'); return;
  }
  if (state.phase === 'skill' && ['1', '2', '3'].includes(key)) {
    chooseSkill(state, Number(key) - 1); afterAction('draft'); return;
  }
  if (state.phase !== 'play') return;
  if (/^[1-9]$/.test(key)) {
    const idx = Number(key) - 1;
    if (idx < state.duelState.playerHand.length) {
      selected = selected === idx ? null : idx;
      sfx.select(); draw();
    }
  } else if (key === 'q') tryPlay(0);
  else if (key === 'w') tryPlay(1);
  else if (key === 'e') tryPlay(2);
  else if (key === 'enter' || key === ' ') {
    e.preventDefault();
    selected = null; endTurn(state); afterAction('turn');
  }
});

draw();
