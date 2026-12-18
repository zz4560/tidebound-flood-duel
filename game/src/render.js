// Tidebound Duel — DOM renderer. Builds the whole table as HTML each
// state change: rival hand face-up, three flooding lanes with water
// gauges, player hand, score/HP, combat log and overlay screens.

import { KEYWORDS, suitOf } from './cards.js';
import { effectiveCost, lanePower, powerOf, LANE_LIMIT } from './engine.js';
import { TOTAL_DUELS } from './rivals.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function cardHtml(card, opts = {}) {
  const suit = suitOf(card);
  const kw = KEYWORDS[card.keyword];
  const cost = opts.cost ?? card.cost;
  const hurt = card.health < powerOf(card);
  const classes = ['card', opts.size || 'hand', opts.selected ? 'selected' : '',
    opts.playable === false ? 'unplayable' : '', opts.fresh ? 'fresh' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  return `<div class="${classes}" ${attrs} style="--suit:${suit.color};--deep:${suit.deep}"
      title="${esc(card.name)} — ${esc(kw.name)}: ${esc(kw.text)}">
    <div class="card-top">
      <span class="cost" title="Tide cost — also the water this card pours into its lane">${cost}</span>
      <span class="suit-glyph">${suit.glyph}</span>
      <span class="power" title="Power / health">${powerOf(card)}</span>
    </div>
    <div class="card-art art-${card.suit}"><span>${suit.glyph}</span></div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-meta">${suit.name} · ${kw.name}${hurt ? ` · <b class="hurt">${card.health} HP</b>` : ''}</div>
    ${opts.size === 'hand' || opts.size === 'draft' ? `<div class="card-text">${esc(kw.text)}</div>` : ''}
    ${opts.key ? `<div class="key-hint">${opts.key}</div>` : ''}
  </div>`;
}

function laneHtml(state, lane, li, opts) {
  const pct = Math.min(100, (lane.water / lane.floodMark) * 100);
  const near = lane.water >= lane.floodMark - 2;
  const pPow = lanePower(lane, 'player');
  const rPow = lanePower(lane, 'rival');
  const board = who => lane[who].length
    ? lane[who].map(c => cardHtml(c, { size: 'board', fresh: state.lastEvent?.uid === c.uid })).join('')
    : `<div class="empty-slot">${who === 'player' ? 'Your cards here' : 'Rival cards'}</div>`;
  return `<section class="lane ${near ? 'near-flood' : ''} ${state.lastEvent?.type === 'flood' && state.lastEvent.lane === li ? 'flooding' : ''}"
      data-action="lane" data-index="${li}">
    <div class="lane-water" style="height:${pct}%"></div>
    <header class="lane-head">
      <span class="lane-name">${lane.name}</span>
      <span class="lane-power rival-pow">⚔ ${rPow}</span>
      <span class="lane-power player-pow">⚔ ${pPow}</span>
    </header>
    <div class="gauge" title="Water ${lane.water} of ${lane.floodMark} — at the mark the lane floods">
      <div class="gauge-fill" style="width:${pct}%"></div>
      <span class="gauge-label">💧 ${lane.water}/${lane.floodMark}${near ? ' ⚠ FLOOD SOON' : ''}</span>
    </div>
    <div class="lane-row rival-row">${board('rival')}</div>
    <div class="lane-divider"><span>${near ? '⚠ FLOOD WARNING' : '— flood line —'}</span></div>
    <div class="lane-row player-row">${board('player')}</div>
    <div class="lane-foot">${lane.player.length}/${LANE_LIMIT} yours · click lane or press ${'QWE'[li]} to play selected card</div>
  </section>`;
}

function overlayHtml(state, opts) {
  if (opts.help) {
    return `<div class="overlay"><div class="panel help-panel">
      <h2>How to play Tidebound Duel</h2>
      <p><b>Every card you play floods a lane.</b> A card's tide cost is also the water it pours
      into its lane. When a lane's water reaches its flood mark, the lane <b>FLOODS</b>: the weakest
      card on <b>both</b> sides drowns (Anchor cards hold), and the side with less total power in
      that lane takes flood damage. Expensive cards are strong — and dangerous.</p>
      <p>At the end of your turn the rival plays, then lanes clash: the stronger side in each lane
      deals the power difference to the opposing hero. Your HP persists across all
      <b>24 duels</b> vs <b>18 rivals</b> and <b>6 bosses</b>; draft from <b>72 cards</b> and learn
      <b>36 skills</b> as you go. Lose all HP and the campaign ends.</p>
      <p class="keys">Mouse: click a card, then a lane &nbsp;·&nbsp; Keys <b>1–7</b> select card,
      <b>Q/W/E</b> play to Shallows/Channel/Deep, <b>Enter</b> end turn, <b>H</b> help,
      <b>M</b> mute, <b>R</b> restart on end screens.</p>
      <button class="big-btn" data-action="help">Back to the duel (H)</button>
    </div></div>`;
  }
  if (state.phase === 'title') {
    return `<div class="overlay title-overlay"><div class="panel title-panel">
      <div class="title-kicker">A FLOODING-LANE CARD DUEL</div>
      <h1>TIDEBOUND DUEL</h1>
      <p class="mechanic">Every card you play <b>floods a lane</b> — its cost pours water in,
      and at the flood mark the weakest cards <b>drown</b> and the weaker side takes the damage.</p>
      <div class="numbers">
        <span><b>24</b> duels</span><span><b>72</b> cards</span><span><b>18</b> rivals</span>
        <span><b>36</b> skills</span><span><b>6</b> bosses</span><span><b>3</b> lanes</span>
      </div>
      <button class="big-btn" data-action="start">▶ Start the 24-duel campaign</button>
      <p class="title-keys">Click card → click lane · Keys 1–7 + Q/W/E · Enter ends turn · H help · M mute</p>
    </div></div>`;
  }
  if (state.phase === 'draft') {
    return `<div class="overlay"><div class="panel draft-panel">
      <h2>🏆 Duel ${state.duel} won! Draft 1 of 3 cards</h2>
      <p>Your deck grows to ${state.deckList.length + 1} cards. Next: duel ${state.duel + 1} of ${TOTAL_DUELS}.</p>
      <div class="draft-row">${state.draftChoices.map((c, i) =>
        cardHtml({ ...c, health: c.power, bonusPower: 0 }, { size: 'draft', action: 'draft', index: i, key: i + 1 })).join('')}</div>
    </div></div>`;
  }
  if (state.phase === 'skill') {
    return `<div class="overlay"><div class="panel draft-panel">
      <h2>✨ Learn 1 of 3 skills <span class="dim">(36 in the pool)</span></h2>
      <div class="draft-row">${state.skillChoices.map((s, i) => `
        <div class="skill-card" data-action="skill" data-index="${i}">
          <div class="skill-rank">${'★'.repeat(s.rank)}</div>
          <div class="skill-name">${esc(s.name)}</div>
          <div class="skill-text">${esc(s.text)}</div>
          <div class="key-hint">${i + 1}</div>
        </div>`).join('')}</div>
    </div></div>`;
  }
  if (state.phase === 'win' || state.phase === 'loss') {
    const win = state.phase === 'win';
    return `<div class="overlay"><div class="panel end-panel ${win ? 'win' : 'loss'}">
      <div class="end-emoji">${win ? '👑🌊' : '🌊💀'}</div>
      <h1>${win ? 'QUEEN OF THE TIDE!' : 'THE TIDE TAKES YOU'}</h1>
      <p>${win
        ? 'All 24 duels won — 18 rivals and 6 bosses flooded out. The harbour is yours.'
        : `Your campaign ends at duel ${state.duel} of ${TOTAL_DUELS}, against ${esc(state.duelState.rival.name)}.`}</p>
      <div class="end-stats">
        <span>Score <b>${state.score}</b></span>
        <span>Duels won <b>${state.wins}/${TOTAL_DUELS}</b></span>
        <span>Floods <b>${state.floods}</b></span>
        <span>Flood damage <b>${state.floodDamageDealt}</b></span>
        <span>Cards played <b>${state.cardsPlayed}</b></span>
        <span>Skills <b>${state.skills.length}</b></span>
        <span>Deck <b>${state.deckList.length} cards</b></span>
        <span>HP left <b>${Math.max(0, state.playerHp)}</b></span>
      </div>
      <button class="big-btn" data-action="restart">↻ Play again (R)</button>
    </div></div>`;
  }
  return '';
}

export function render(state, opts = {}) {
  const d = state.duelState;
  const rival = d.rival;
  const hpPct = Math.max(0, (state.playerHp / state.playerMaxHp) * 100);
  const rHpPct = Math.max(0, (d.rivalHp / d.rivalMaxHp) * 100);
  const tidePips = '💧'.repeat(Math.min(d.tide, 12)) || '—';
  const logHtml = state.log.slice(-6).map(l => `<div class="log-line log-${l.kind}">${esc(l.text)}</div>`).join('');
  return `
  <div id="table">
    <div id="main-col">
      <div class="hero-bar rival-bar">
        <div class="hero-id">
          <span class="hero-name">${rival.boss ? '👑 ' : ''}${esc(rival.name)}</span>
          <span class="hero-title">${esc(rival.title)} · Duel ${state.duel}/${TOTAL_DUELS}</span>
        </div>
        ${rival.boss ? `<div class="boss-rule">⚠ ${esc(rival.rule)}</div>` : `<div class="hero-quote">“${esc(rival.quote)}”</div>`}
        <div class="hp-box"><div class="hp-fill rival-hp" style="width:${rHpPct}%"></div>
          <span>❤ ${Math.max(0, d.rivalHp)}/${d.rivalMaxHp}</span></div>
        <div class="deck-count">Deck ${d.rivalDeck.length}</div>
      </div>
      <div class="hand rival-hand">
        <div class="hand-label">Rival hand (face-up)</div>
        ${d.rivalHand.map(c => cardHtml(c, { size: 'rival' })).join('') || '<div class="empty-slot">No cards</div>'}
      </div>
      <div id="lanes">${d.lanes.map((lane, i) => laneHtml(state, lane, i, opts)).join('')}</div>
      <div class="hero-bar player-bar">
        <div class="hero-id"><span class="hero-name">⚓ You, the Tidebound Duelist</span>
          <span class="hero-title">Turn ${d.turn} · Deck ${d.playerDeck.length} · Discard ${d.playerDiscard.length}</span></div>
        <div class="tide-box" title="Tide: spend it to play cards — but every cost pours water into a lane">
          Tide <b>${d.tide}/${d.maxTide}</b> <span class="pips">${tidePips}</span></div>
        <div class="hp-box"><div class="hp-fill player-hp" style="width:${hpPct}%"></div>
          <span>❤ ${Math.max(0, state.playerHp)}/${state.playerMaxHp}</span></div>
      </div>
      <div class="hand player-hand">
        ${d.playerHand.map((c, i) => cardHtml(c, {
          size: 'hand', action: 'card', index: i, key: i + 1,
          cost: effectiveCost(state, c),
          selected: opts.selected === i,
          playable: effectiveCost(state, c) <= d.tide,
        })).join('') || '<div class="empty-slot">No cards — end your turn</div>'}
      </div>
    </div>
    <aside id="sidebar">
      <div class="side-title">TIDEBOUND DUEL</div>
      <div class="side-sub">Every card you play floods a lane.<br>
        24 duels · 72 cards · 18 rivals · 36 skills · 6 bosses</div>
      <div class="score-grid">
        <div><span>Score</span><b>${state.score}</b></div>
        <div><span>Duels won</span><b>${state.wins}/${TOTAL_DUELS}</b></div>
        <div><span>Floods</span><b>${state.floods}</b></div>
        <div><span>Skills</span><b>${state.skills.length}</b></div>
      </div>
      ${state.skills.length ? `<div class="skill-list">${state.skills.map(s => `<span title="${esc(s.text)}">${esc(s.name)}</span>`).join('')}</div>` : ''}
      <button class="big-btn end-turn" data-action="end" ${state.phase !== 'play' ? 'disabled' : ''}>
        End turn ⏎<small>Rival plays, then lanes clash</small></button>
      <div class="side-btns">
        <button data-action="help">? Help (H)</button>
        <button data-action="mute">${opts.muted ? '🔇 Muted (M)' : '🔊 Sound (M)'}</button>
        <button data-action="restart">↻ Restart</button>
      </div>
      <div class="log-title">Combat log</div>
      <div id="log">${logHtml}</div>
      <div class="side-foot">Cost 💧 = water poured into the lane.<br>
        At the flood mark the weakest cards drown and the weaker side takes flood damage.</div>
    </aside>
    ${overlayHtml(state, opts)}
  </div>`;
}
