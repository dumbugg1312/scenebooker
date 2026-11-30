'use strict';
// test/yes-sim.js — how often a local band says yes to a booker it does not know (round 3: F3, F4, Q2).
//   node test/yes-sim.js [--seeds 48] [--city pensacola] [--quiet] [--set YES.base=.7,YES.billTouring=.3]
//
// One process, no workers. For each seed it starts a real game (test/helpers.js newGame), books a house show under a
// touring band 14 to 30 days out, sets every local band to trust 30 and asks each one to play in the slot it wants,
// through the engine's own SB.Bands.answerAsk(state, ask, 'SEND'). Every ask counts: a band that is not free that
// night and a band that never answers are in the totals. It prints the share of YES / NO / SILENT / COUNTER on fitting
// bills (genre affinity with the touring band .5 or more), poor fits (.25 or less) and all bills; the same at 6, 4 and
// 2 days out; how many asks it takes to land two locals asking the best roster word first; the configured drop-out
// rate; and whether an ask the guided first show rigs still comes back YES. Exit 1 when a target is missed.
//
// Targets (design/playtest/round3/build-calls.md, "Asks and answers"): a stranger gets a yes on 50 to 66% of asks on a
// fitting bill and about 35 to 45% on a poor fit; two locals in about four asks; inside 7 days the yes slopes down to
// about a quarter of normal at 1 to 2 days out, never zero; drop-outs after a yes stay 10 to 15%.
const H = require('./helpers.js');

const args = process.argv.slice(2);
function arg(name, dflt) { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : dflt; }
const SEEDS = Math.max(40, parseInt(arg('seeds', '48'), 10) || 48);
const CITY = arg('city', 'pensacola');
const QUIET = args.indexOf('--quiet') >= 0;

const TARGET = {
  fit: [.50, .66], poor: [.35, .45], asks: [2, 4.5], lateRatio: [.15, .35], dropOut: [.10, .15]
};
const FIT_AT = .5, POOR_AT = .25;
const TOURING_PER_SEED = 3;          // the request the game opens with, plus two more touring bands drawn the way requests are
const WORD_RANK = { LIKELY: 0, GOOD: 1, EVEN: 2, LONG: 3 };

const sim = H.fresh({ packs: [CITY] });
const C = sim.Config;
// --set YES.base=.7,YES.billTouring=.3 : try numbers without editing config.js (the run then says so and is not a pass)
const SET = String(arg('set', '')).split(',').filter(Boolean).map(kv => {
  const p = kv.split('='), ks = p[0].split('.'); let o = C;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = parseFloat(p[1]);
  return kv;
});

/* ---------------- building one case ---------------- */

function locals(state) {
  return Object.keys(state.bands).filter(id => { const b = state.bands[id]; return b.local && !b.isPlayer && b.stage !== 'ENDED' && b.stage !== 'ON_ICE'; });
}

// a booked show in a house under one touring band (the shape of test/fixtures/golden.js, nothing promoted yet)
function makeShow(state, id, day, roomId, touringId) {
  const room = state.rooms[roomId];
  state.shows[id] = {
    id: id, status: 'CONFIRMED', requestId: null, origin: state.clock.day, day: day, slot: 'EVENING', roomId: roomId, zoneId: room.zoneId || 'city',
    label: 'NORMAL', tags: [], benefitFor: null,
    deal: { shape: 'GUARANTEE', guarantee: 50, pct: 0, afterCosts: true, lodging: true, meal: false, written: true, agreedDay: state.clock.day },
    bill: { slots: [{ bandId: touringId, role: 'TOURING', minutes: 30, pay: null, fee: 0, askId: null, confirmed: true }],
            billing: [touringId], locked: false, lockedDay: null, doors: 1200, times: [1260], ends: 1380 },
    door: { price: 8, donation: false, suggested: null, ages: 'ALL', comps: 0, sheet: true, address: null },
    crew: { sound: null, security: null, floor: null, lodging: 'player' }, insure: false, hold: null, confirmedDay: state.clock.day,
    promo: { announce: null, announceHadFlyer: false, flyer: null, printed: null, print: null, runs: {}, listings: null, mail: null, push: null,
             dayOf: false, paid: null, ad: null, shares: {}, handouts: [], invites: [], roomPosted: false },
    prep: { advance: null, gear: null, neighbors: null, dayBefore: null, food: null, rules: null, lodging: null },
    flyer: null, mods: {}, jobs: [], cancelled: null, night: null, result: null
  };
  return state.shows[id];
}

function askFor(state, bandId, showId, extra) {
  const want = sim.Bands.judge(state, { toId: bandId, payload: { showId: showId } }).want;
  const fee = sim.Bands.fee(state, bandId, showId);
  const payload = Object.assign({ showId: showId, wantSlot: want, fee: fee.amount, pay: fee.pay }, extra || {});
  return { id: 'sim', kind: 'BAND_PLAY', toId: bandId, showId: showId, payload: payload, hid: {} };
}

function tally() { return { n: 0, YES: 0, NO: 0, SILENT: 0, COUNTER: 0 }; }
function add(t, will) { t.n++; t[will] = (t[will] || 0) + 1; }
function share(t, k) { return t.n ? t[k] / t.n : 0; }

// one game ready for show 2: the first show is behind the player, every local is a stranger at trust 30
function world(seed) {
  const state = H.newGame(sim, { seed: seed, citySlug: CITY });
  state.player.showsPlayed = 1;                       // the guided first show (and its rigged yeses) is over
  locals(state).forEach(id => { state.bands[id].trust = { base: 30, events: [] }; });
  const tour = Object.keys(state.bands).filter(id => !state.bands[id].local);
  while (tour.length < TOURING_PER_SEED) tour.push(sim.WorldGen.touringBand(state, { kind: 'CAREFUL' }));
  const houses = Object.keys(state.rooms).filter(id => state.rooms[id].kind === 'HOUSE' && state.rooms[id].open !== false);
  if (!houses.length) throw new Error('no house room in ' + CITY);
  return { state: state, tour: tour.slice(0, TOURING_PER_SEED), houses: houses };
}

/* ---------------- the runs ---------------- */

const T = { fit: tally(), poor: tally(), mid: tally(), all: tally(), d6: tally(), d4: tally(), d2: tally(), call: tally(), own: tally() };
const lateFit = { d6: tally(), d4: tally(), d2: tally() };
const asksAny = [], asksStack = [];
let stackFails = 0, stackRuns = 0, anyFails = 0, judged = [], zeroLate = 0, lateAsks = 0;

for (let i = 0; i < SEEDS; i++) {
  const w = world('yes-sim-' + i), state = w.state, today = state.clock.day;
  w.tour.forEach((tid, k) => {
    const lead = 14 + ((i * 7 + k * 5) % 17);         // 14 to 30 days out
    const roomId = w.houses[(i + k) % w.houses.length];
    const sid = 'sim' + k;
    makeShow(state, sid, today + lead, roomId, tid);

    /* 1 to 3: every local, in the slot it wants */
    const fitOf = {};
    locals(state).forEach(id => {
      const a = askFor(state, id, sid), j = sim.Bands.judge(state, a), aff = (j.bill + 1) / 2;
      const res = sim.Bands.answerAsk(state, a, 'SEND');
      fitOf[id] = aff;
      add(T.all, res.will);
      add(aff >= FIT_AT ? T.fit : (aff <= POOR_AT ? T.poor : T.mid), res.will);
      if (sim.Bands.isFreeExcept(state, id, state.shows[sid].day, sid)) judged.push(j.yes);
      /* a call: the same judge, and nobody goes silent */
      add(T.call, sim.Bands.answerAsk(state, askFor(state, id, sid, { call: true, inPerson: true }), 'SEND').will);
    });

    /* asks to land two locals, best roster word first (a band shown as BOOKED is not asked) */
    const order = sim.rng.make('yes-sim-order:' + i + ':' + k);
    function landTwo(pool) {
      const rows = order.shuffle(pool.slice()).map(id => ({ id: id, w: sim.Bands.yesWords(state, id, sid) }))
        .filter(r => r.w && WORD_RANK[r.w.k] !== undefined)
        .sort((a, b) => WORD_RANK[a.w.k] - WORD_RANK[b.w.k]);
      let yes = 0, n = 0;
      for (let x = 0; x < rows.length && yes < 2; x++) { n++; if (sim.Bands.answerAsk(state, askFor(state, rows[x].id, sid), 'SEND').will === 'YES') yes++; }
      return { n: n, ok: yes >= 2 };
    }
    const any = landTwo(locals(state));
    if (any.ok) asksAny.push(any.n); else anyFails++;
    /* the roster a new booker really has at show 2: the bands handed over, plus the two the first show's texts named */
    const cast = state.story && state.story.tutorial && state.story.tutorial.cast ? state.story.tutorial.cast : {};
    const stack = locals(state).filter(id => sim.Bands.inStack(state, id) || id === cast.closer || id === cast.kids);
    const st = landTwo(stack);
    stackRuns++;
    if (st.ok) asksStack.push(st.n); else stackFails++;

    /* the same show at 6, 4 and 2 days out */
    [6, 4, 2].forEach(d => {
      state.shows[sid].day = today + d;
      locals(state).forEach(id => {
        const a = askFor(state, id, sid), j = sim.Bands.judge(state, a), res = sim.Bands.answerAsk(state, a, 'SEND');
        add(T['d' + d], res.will);
        if (fitOf[id] >= FIT_AT) add(lateFit['d' + d], res.will);
        if (sim.Bands.isFreeExcept(state, id, today + d, sid)) { lateAsks++; if (!(j.yes > 0)) zeroLate++; }
      });
    });
    delete state.shows[sid];
  });

  /* for the record, no target: a bill of the player's own with no touring band, topped by a local from the starting roster
   * (there the bill term keeps its size part and C.YES.bill) */
  const tops = locals(state).filter(id => sim.Bands.inStack(state, id)).sort();
  if (tops.length) {
    const top = tops[i % tops.length];
    const own = makeShow(state, 'simown', today + 14 + (i % 17), w.houses[i % w.houses.length], top);
    own.bill.slots[0].role = 'LOCAL'; own.deal = null;
    locals(state).forEach(id => { if (id !== top) add(T.own, sim.Bands.answerAsk(state, askFor(state, id, 'simown'), 'SEND').will); });
    delete state.shows.simown;
  }
}

/* the guided first show: an ask the texts told the player to send still comes back YES (SB.Tutorial.rig, mail.js send) */
function rigCheck() {
  const out = { rigged: 0, yes: 0, words: 0, call: 0, callYes: 0, n: 0 };
  for (let i = 0; i < 6; i++) {
    const state = H.newGame(sim, { seed: 'yes-sim-rig-' + i, citySlug: CITY });
    const cast = sim.Tutorial.cast(state);
    const req = cast.requestId && state.requests[cast.requestId];
    if (!req || !cast.touring || !cast.roomId || !cast.closer || !cast.kids) continue;
    const s = makeShow(state, 'sg', req.dates[0], cast.roomId, cast.touring);
    s.requestId = req.id;
    /* make the worst case: a few days out and both locals strangers, so only the rig can explain a yes */
    state.clock.day = Math.max(state.clock.day, s.day - 3);
    [cast.closer, cast.kids].forEach((bid, n) => {
      out.n++;
      if (sim.Tutorial.rig(state, { kind: 'BAND_PLAY', toId: bid, showId: 'sg' })) out.rigged++;
      const w = sim.Bands.yesWords(state, bid, 'sg');
      if (w && w.k === 'LIKELY' && Array.isArray(w.why) && w.why.length === 0) out.words++;
      const payload = { showId: 'sg', wantSlot: n ? 'OPEN' : 'CLOSE', fee: 0, noClock: true };
      if (n) { payload.call = true; out.call++; } else payload.inPerson = true;
      const r = sim.Mail.ask(state, 'BAND_PLAY', bid, payload);
      const a = r && r.askId ? state.asks[r.askId] : null;
      if (a && a.status === 'YES') { out.yes++; if (n) out.callYes++; }
    });
  }
  return out;
}
const rig = rigCheck();

/* ---------------- the report ---------------- */

const pct = x => (100 * x).toFixed(1).padStart(5) + '%';
const mean = xs => xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN;
const rows = [
  ['fitting bill (affinity >= .5)', T.fit], ['poor fit (affinity <= .25)', T.poor], ['in between', T.mid], ['all bills, 14 to 30 days out', T.all],
  ['all bills, 6 days out', T.d6], ['all bills, 4 days out', T.d4], ['all bills, 2 days out', T.d2], ['by phone, 14 to 30 days out', T.call],
  ['no touring band, a local on top', T.own]
];
const yesAll = share(T.all, 'YES'), late = { d6: share(T.d6, 'YES'), d4: share(T.d4, 'YES'), d2: share(T.d2, 'YES') };
const ratio = d => yesAll > 0 ? late[d] / yesAll : 0;
const meanAny = mean(asksAny), meanStack = mean(asksStack), drop = C.CARD.TROUBLE.DROP_OUT;

const checks = [
  ['fitting bill: yes on 50 to 66% of asks', share(T.fit, 'YES') >= TARGET.fit[0] && share(T.fit, 'YES') <= TARGET.fit[1], pct(share(T.fit, 'YES'))],
  ['poor fit: yes on about 35 to 45% of asks', share(T.poor, 'YES') >= TARGET.poor[0] && share(T.poor, 'YES') <= TARGET.poor[1], pct(share(T.poor, 'YES'))],
  ['two locals in about four asks (best word first)', anyFails === 0 && meanAny >= TARGET.asks[0] && meanAny <= TARGET.asks[1], meanAny.toFixed(2) + ' asks' + (anyFails ? ', ' + anyFails + ' bills never got two' : '')],
  ['the yes falls from 6 to 4 to 2 days out', late.d6 < yesAll && late.d4 < late.d6 && late.d2 < late.d4, [yesAll, late.d6, late.d4, late.d2].map(pct).join(' >')],
  ['at 2 days out it is about a quarter of normal', ratio('d2') >= TARGET.lateRatio[0] && ratio('d2') <= TARGET.lateRatio[1], 'x' + ratio('d2').toFixed(2)],
  ['short notice is never zero', late.d2 > 0 && zeroLate === 0, T.d2.YES + ' yeses at 2 days; ' + zeroLate + ' of ' + lateAsks + ' free bands judged at 0'],
  ['on a call nobody goes silent', T.call.SILENT === 0, T.call.SILENT + ' silent of ' + T.call.n],
  ['drop-outs after a yes stay 10 to 15% (C.CARD.TROUBLE.DROP_OUT, not changed here)', drop >= TARGET.dropOut[0] && drop <= TARGET.dropOut[1], pct(drop)],
  ['the guided show\'s rigged asks still come back YES', rig.n > 0 && rig.rigged === rig.n && rig.yes === rig.n && rig.words === rig.n, rig.yes + ' of ' + rig.n + ' (' + rig.callYes + ' of ' + rig.call + ' by phone); the row reads LIKELY with no reasons on ' + rig.words]
];

if (!QUIET) {
  console.log('yes-sim: ' + SEEDS + ' seeds, ' + CITY + ', ' + TOURING_PER_SEED + ' touring bills a seed, every local at trust 30, asked in the slot it wants');
  console.log('C.YES base ' + C.YES.base + ', bill ' + C.YES.bill + ', billTouring ' + C.YES.billTouring + ', shortFloor ' + C.YES.shortFloor +
              ', shortDays ' + C.YES.shortDays + ', lastDays ' + C.YES.lastDays + '; C.WAIT.LOCAL_BAND.silent ' + C.WAIT.LOCAL_BAND.silent);
  console.log('');
  console.log('  ' + 'every ask counted'.padEnd(34) + 'asks'.padStart(6) + '    YES     NO  SILENT COUNTER');
  rows.forEach(r => console.log('  ' + r[0].padEnd(34) + String(r[1].n).padStart(6) + ' ' + ['YES', 'NO', 'SILENT', 'COUNTER'].map(k => pct(share(r[1], k))).join(' ')));
  console.log('');
  console.log('  fitting bills at short notice (yes): 6 days ' + pct(share(lateFit.d6, 'YES')) + ', 4 days ' + pct(share(lateFit.d4, 'YES')) + ', 2 days ' + pct(share(lateFit.d2, 'YES')));
  console.log('  share of normal: 6 days x' + ratio('d6').toFixed(2) + ', 4 days x' + ratio('d4').toFixed(2) + ', 2 days x' + ratio('d2').toFixed(2));
  console.log('  mean judged yes of a band that is free that night: ' + mean(judged).toFixed(3));
  console.log('  asks to land two locals, best word first: any local in town ' + meanAny.toFixed(2) + ' (' + asksAny.length + ' bills)' +
              '; the starting roster alone ' + (asksStack.length ? meanStack.toFixed(2) : 'n/a') + ' (' + asksStack.length + ' of ' + stackRuns + ' bills got two from it)');
  console.log('');
}
let bad = 0;
checks.forEach(c => { if (!c[1]) bad++; console.log('  ' + (c[1] ? 'ok  ' : 'MISS') + '  ' + c[0] + ': ' + c[2]); });
console.log('');
if (SET.length) console.log('yes-sim: run with --set ' + SET.join(',') + ' (not the numbers in js/core/config.js)');
console.log(bad ? 'yes-sim: ' + bad + ' target' + (bad > 1 ? 's' : '') + ' missed' : 'yes-sim: every target met');
process.exit(bad || SET.length ? 1 : 0);
