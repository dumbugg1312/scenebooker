'use strict';
// nightdoor.test — round 3, lane w1-night (fix list F8, F9, F11, Q7, B4): the engine side of a night that is played, not watched.
//   one receipt that adds up before and after the settle; the player's clicker beside the cash box; calling the night at the
//   doors and the tally the notebook keeps; a stamp and one true line for every set; the guided night's two or three calm calls;
//   the two bets from the second show on (more people in than the room holds, a free house PA); accounts.overBy; old saves.
// On the golden show (test/fixtures/golden.js).
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Director', 'Effects', 'Notebook'], 'the night door')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const SBt = H.fresh({ packs: ['pensacola'], text: true });

  function build(mutate, sb) {
    const f = golden.build(sb || SB, { notebook: true }); f.withLuck();
    f.show.night = null;
    if (mutate) mutate(f);
    return f;
  }
  function toSettle(mutate, sb) {
    const f = build(mutate, sb);
    (sb || SB).Night.auto(f.state, 's1', { untilSettle: true });
    return f;
  }
  const reseed = (g, k) => { g.state.seed = String(g.state.seed) + ':' + k; g.state.rng.streams = {}; };
  const demandOf = (sb, f) => sb.Model.demand(f.state, f.show, sb.Forecast.lens(f.state, 'TRUTH', null), {});
  /* a room the golden crowd overfills (the model reads the room's real number) */
  const small = g => { const r = g.state.rooms[g.show.roomId]; r.cap = 60; r.hid = r.hid || {}; r.hid.capReal = 60; };
  /* nobody on sound, the room charges nothing for it, and it has a PA */
  const freePA = g => { g.show.crew.sound = null; g.state.rooms[g.show.roomId].soundFee = 0; };
  /* the show the walkthrough walks: started guided, nothing played yet */
  const guided = g => { g.state.director = g.state.director || {}; g.state.director.guided = true; g.state.director.firstRequestId = g.show.requestId; g.state.player.showsPlayed = 0; };
  /* play the night through, answering each call with pick(decision) -> option id (the first open option when it gives none) */
  function play(sb, f, pick) {
    let step = sb.Night.begin(f.state, 's1'), guard = 0; const seen = [];
    while (step.stop && step.stop.kind === 'DECISION' && guard++ < 30) {
      const d = step.stop.decision, want = pick ? pick(d) : null;
      const opt = d.options.filter(o => o.id === want)[0] || d.options.filter(o => o.enabled !== false)[0] || d.options[0];
      seen.push({ eventId: d.eventId, optionId: opt.id, at: d.at, decision: d });
      step = sb.Night.next(f.state, 's1', { decisionId: d.id, optionId: opt.id });
    }
    return seen;
  }
  const sum = xs => xs.reduce((a, x) => a + x.amount, 0);
  /* run fn with the two hooks later lanes fill (SB.Bands.nightDetail, SB.Crowd.doorLines) taken out, so the night's own lines show */
  function plain(sb, fn) {
    const nd = sb.Bands.nightDetail, dl = sb.Crowd.doorLines;
    delete sb.Bands.nightDetail; delete sb.Crowd.doorLines;
    try { return fn(); } finally { if (nd !== undefined) sb.Bands.nightDetail = nd; if (dl !== undefined) sb.Crowd.doorLines = dl; }
  }

  H.section(t, 'one receipt', () => {
    t.ok(typeof SB.Night.receipt === 'function', 'Night.receipt exists');
    const none = build();
    t.eq(SB.Night.receipt(none.state, 's1'), null, 'no night, no receipt');
    t.eq(SB.Night.receipt(none.state, 'nope'), null, 'an unknown show has no receipt');

    const f = toSettle();
    const v = SB.Night.settleView(f.state, 's1'), before = JSON.stringify(f.state.rng.streams);
    const r = SB.Night.receipt(f.state, 's1');
    t.eq(JSON.stringify(f.state.rng.streams), before, 'asking for the receipt draws nothing');
    t.ok(r && r.settled === false, 'before the settle the receipt is not settled');
    t.eq(r.door - r.paidOut, r.share, 'door - paid out = your share');
    t.eq(r.share - r.spentBefore, r.made, 'your share - spent before = what you made');
    t.eq(r.made, v.net, 'what you made is the settle view\'s net (playerNet)');
    t.eq(r.door, v.door.gross + v.door.hat, 'the door is everything the door took, the hat included');
    t.eq(sum(r.parts), r.paidOut + r.pocket, 'the pay-outs add up to what was paid out');
    t.ok(r.parts.every(p => p.label && p.amount > 0), 'every pay-out has a label and an amount');
    t.eq(r.parts.filter(p => p.bandId).map(p => p.bandId).sort(), ['b11', 'b12', 'b13'], 'each band is a pay-out');
    t.ok(r.parts.some(p => p.who === 'ROOM') && r.parts.some(p => p.who === 'SOUND'), 'the room and the sound are pay-outs');
    t.eq(sum(r.spent), r.spentBefore, 'the spent list adds up to spent before');

    t.ok(SB.Night.settle(f.state, 's1', {}).ok, 'the settle goes through');
    const a = SB.Night.receipt(f.state, 's1');
    t.ok(a && a.settled === true, 'after the settle the receipt is settled');
    t.eq([a.door, a.paidOut, a.share, a.spentBefore, a.made], [r.door, r.paidOut, r.share, r.spentBefore, r.made], 'the same receipt before and after');
    t.eq([a.parts, a.spent, a.pocket], [r.parts, r.spent, r.pocket], 'the same pay-outs, in the same order, and the same spending');
    t.eq(a.made, f.show.result.playerNet, 'what you made is the result\'s playerNet');
    t.eq(a.door - a.paidOut, a.share, 'door - paid out = your share, after');
    t.eq(a.share - a.spentBefore, a.made, 'your share - spent before = what you made, after');
    a.door = -1;
    t.ok(SB.Night.receipt(f.state, 's1').door >= 0, 'the receipt handed out is a copy');

    /* money spent before the night, money up front and a gap covered from the pocket all land in spent before */
    const g = toSettle(h => {
      h.state.money.ledger.push({ day: h.day - 5, cat: 'PRINT', amount: -30, showId: 's1', memo: '' });
      h.show.bill.slots[2].upfront = 20;
      h.show.door.price = 2; h.state.money.fund = 900;
    });
    const gv = SB.Night.settleView(g.state, 's1'), gr = SB.Night.receipt(g.state, 's1');
    t.ok(gv.gap > 0, 'a $2 door leaves a gap');
    t.ok(gr.pocket > 0 && gr.share === 0, 'the gap comes out of the pocket and nothing is kept');
    t.ok(gr.spentBefore >= 30 + 20 + gr.pocket, 'printing, the money up front and the pocket money are all spent before');
    t.eq(gr.share - gr.spentBefore, gr.made, 'it still adds up');
    t.eq(gr.made, gv.net, 'and it is the settle view\'s net');
    t.ok(gr.made < 0, 'this one lost money');
    SB.Night.settle(g.state, 's1', {});
    const ga = SB.Night.receipt(g.state, 's1');
    t.eq(ga.made, g.show.result.playerNet, 'the losing night\'s receipt is its playerNet');
    t.eq([ga.door, ga.paidOut, ga.share, ga.spentBefore, ga.made, ga.pocket, ga.parts, ga.spent], [gr.door, gr.paidOut, gr.share, gr.spentBefore, gr.made, gr.pocket, gr.parts, gr.spent], 'and it reads the same after the settle as before it');
  });

  H.section(t, 'the clicker beside the cash box', () => {
    const f = toSettle();
    const v = SB.Night.settleView(f.state, 's1'), out = f.show.night.outcome;
    const log = f.state.week.log.filter(r => r.showId === 's1' && typeof r.door === 'number');
    const lastDoor = log.pop().door;
    t.eq(lastDoor, out.heads, 'the last THROUGH THE DOOR of the night is everybody who came (it was under the heads before)');
    t.eq(v.came, out.heads, 'the settle view says how many came through the door');
    t.eq(v.comps, out.comps, 'and how many of them were on the guest list');
    t.eq(v.paidHeads, out.paid, 'paidHeads is the cash box count');
    t.eq(v.came, v.paidHeads + v.comps, 'came = paid + guest list');
    const miss = v.came - v.clicker.n;
    t.ok(miss >= 1 && miss <= Math.ceil(v.came * 0.15), 'never pressed: the clicker is a few under the people who came (' + v.clicker.n + ' of ' + v.came + ')');
    t.eq(v.clicker, { n: v.came - miss, mine: false, pressed: false, presses: 0, caught: 0, missed: miss, auto: v.came - miss }, 'never pressed: the clicker counts on its own, a loose door');
    t.eq(v.clickerMiss, miss, 'clickerMiss is the people the clicker missed');
    t.eq(v.clickerGap, v.paidHeads - v.clicker.n, 'clickerGap is paid minus the clicker');
    t.ok(v.roomPeak > 0 && v.roomPeak <= v.came, 'the room at its fullest is more than nothing and no more than came');
    const same = JSON.stringify(SB.Night.settleView(f.state, 's1').clicker);
    t.eq(JSON.stringify(SB.Night.settleView(f.state, 's1').clicker), same, 'the same night misses the same people every time you look');

    /* the records carry the loose clicker beside the true door */
    const recs = f.state.week.log.filter(r => r.showId === 's1' && typeof r.door === 'number' && typeof r.click === 'number');
    t.ok(recs.length > 3 && recs.every(r => r.click === r.door - r.miss && r.miss >= 0 && r.click >= 0), 'every record with a door count carries click = door - miss');
    t.ok(recs.every((r, i) => !i || r.click >= recs[i - 1].click), 'the loose clicker never goes down');
    t.eq(recs[recs.length - 1].click, v.clicker.auto, 'and ends on the clicker\'s own count');

    /* presses: each one catches one missed person, the count never ends under its own count or over the people who came */
    t.eq(SB.Night.setClicker(f.state, 's1', 2), { n: 2, mine: true }, 'setClicker stores the player\'s presses');
    t.eq(f.show.night.clicker, { n: 2, mine: true }, 'on show.night.clicker');
    const v2 = SB.Night.settleView(f.state, 's1');
    t.eq([v2.clicker.n, v2.clicker.caught, v2.clicker.mine, v2.clicker.missed], [v.clicker.auto + 2, 2, true, miss - 2], 'two presses catch two of the missed');
    t.eq(v2.paidHeads, v.paidHeads, 'and the cash box count beside it, unchanged');
    t.ok(v2.clickerGap < v.clickerGap, 'a pressed clicker is closer to the cash box');
    SB.Night.setClicker(f.state, 's1', 500);
    const v3 = SB.Night.settleView(f.state, 's1');
    t.eq([v3.clicker.n, v3.clicker.missed], [v.came, 0], 'a lot of presses never take the clicker over the people who came');
    SB.Night.setClicker(f.state, 's1', 0, 3);
    const v4 = SB.Night.settleView(f.state, 's1');
    t.eq([v4.clicker.n, v4.clicker.pressed, v4.clicker.presses], [v.clicker.auto, true, 0], 'pressing with nobody to catch still counts as having pressed, and never takes it under its own count');
    SB.Night.setClicker(f.state, 's1', 2);
    SB.Night.settle(f.state, 's1', {});
    t.eq(f.show.result.clicker, v2.clicker, 'the result keeps the clicker');
    t.eq(f.show.result.paidHeads, f.show.result.paid, 'and the cash box count');
    t.eq([f.show.result.came, v.came], [f.show.result.heads, f.show.result.heads], 'came means the same in the result, the settle and the night\'s last count');
    t.eq(f.show.result.clickerGap, f.show.result.paidHeads - f.show.result.clicker.n, 'the result has the gap, paid minus clicker');
    t.eq(f.show.result.roomPeak, v.roomPeak, 'and the room at its fullest');
    const e = SB.Night.settleView(build().state, 's1');
    t.eq([e.clicker.n, e.clicker.mine, e.paidHeads, e.came, e.roomPeak], [0, false, 0, 0, 0], 'a show with no night has an empty clicker and no paid heads');
    t.eq(SB.Night.setClicker(build().state, 's1', 5), null, 'with no night on there is nothing to press');

    /* an older save: the player\'s own count was kept as { n, mine: true }; it reads as presses and the clicker is never under its own count */
    const o = toSettle(); o.show.night.clicker = { n: 7, mine: true };
    const ov = SB.Night.settleView(o.state, 's1');
    t.ok(ov.clicker.n >= ov.clicker.auto && ov.clicker.n <= ov.came, 'an old clicker count reads without breaking');
  });

  H.section(t, 'the door adds up', () => {
    const f = toSettle(), v = SB.Night.settleView(f.state, 's1'), d = v.door;
    t.eq(d.sale, d.paid * d.price, 'the sale is paid x price');
    t.eq(d.sale - d.slipped + d.hat - d.theft, d.total, 'sale - slipped + hat - theft = what the door took');
    t.eq(d.total, SB.Night.receipt(f.state, 's1').door, 'and that is the receipt\'s door');
    /* a door that leaks: 2% slips past while the player is off the door */
    const g = toSettle(h => { h.show.mods = h.show.mods || {}; h.show.mods.doorLeak = 0.02; h.show.door.price = 7; });
    const gd = SB.Night.settleView(g.state, 's1').door;
    t.ok(gd.slipped > 0, 'a leaky door has a named gap (' + gd.slipped + ')');
    t.eq(gd.sale - gd.slipped + gd.hat - gd.theft, gd.total, 'and it still adds up');
    t.eq(gd.total, SB.Night.receipt(g.state, 's1').door, 'to the receipt');
    /* gas money at the door and a theft */
    const h2 = toSettle(h => { h.show.mods = h.show.mods || {}; h.show.mods.hatBonus = 40; });
    h2.show.night.theft = 15;
    const hd = SB.Night.settleView(h2.state, 's1').door;
    t.eq([hd.hat >= 40, hd.theft], [true, 15], 'gas money and a theft are named');
    t.eq(hd.sale - hd.slipped + hd.hat - hd.theft, hd.total, 'and the door still adds up');
    SB.Night.settle(h2.state, 's1', {});
    const rd = h2.show.result.door;
    t.eq([rd.sale, rd.slipped, rd.theft], [hd.sale, hd.slipped, hd.theft], 'the result keeps the door\'s lines');
  });

  H.section(t, 'call the night', () => {
    const wOf = f => SB.Night.callWindow(f.state, 's1');
    t.ok(typeof SB.Night.callIt === 'function' && typeof SB.Notebook.callTally === 'function', 'Night.callIt and Notebook.callTally exist');
    t.ok(!SB.Night.callIt(build().state, 's1', 'ABOUT').ok, 'no call before the night has begun');
    /* the night came out inside the forecast's range (the golden show does): ABOUT is right */
    const call = (k, at) => { const f = toSettle(); const r = SB.Night.callIt(f.state, 's1', k, at === undefined ? wOf(f).from + 5 : at); return { f: f, r: r }; };
    let x = call('ABOUT');
    t.ok(x.r.ok, 'a call between the doors and the end of the first set is taken');
    const fund = x.f.state.money.fund, left = SB.Week && SB.Week.tonight ? JSON.stringify(SB.Week.tonight(x.f.state)) : '';
    t.eq(x.f.show.night.playerCall.k, 'ABOUT', 'it is kept on show.night.playerCall');
    t.eq(x.f.state.money.fund, fund, 'it costs no money');
    if (left) t.eq(JSON.stringify(SB.Week.tonight(x.f.state)), left, 'and no time');
    const w = wOf(x.f);
    t.ok(w && w.until > w.from, 'the window runs from the doors to the end of the first set');
    t.ok(!SB.Night.callIt(x.f.state, 's1', 'PACKED', w.until + 1).ok, 'no call after the first set has ended');
    t.ok(!SB.Night.callIt(x.f.state, 's1', 'PACKED', w.from - 1).ok, 'and none before the doors');
    t.eq(x.f.show.night.playerCall.k, 'ABOUT', 'a refused call changes nothing');
    SB.Night.settle(x.f.state, 's1', {});
    let dc = x.f.show.result.doorCall;
    const c = x.f.show.result.call, heads = x.f.show.result.heads;
    const was = heads < c.lo ? 'LIGHT' : (heads > c.hi ? 'PACKED' : 'ABOUT');
    t.eq(dc, { said: 'ABOUT', was: was, right: was === 'ABOUT', heads: heads, lo: c.lo, hi: c.hi }, 'the result says the call against the count');
    t.eq(SB.Notebook.callTally(x.f.state), { right: was === 'ABOUT' ? 1 : 0, of: 1 }, 'and the notebook counts it');
    const last = x.f.state.notebook.calls[x.f.state.notebook.calls.length - 1];
    t.eq([last.said, last.right], ['ABOUT', was === 'ABOUT'], 'the call record keeps said and right');

    /* each call judged against a count under, inside and over the range */
    [['LIGHT', -1], ['ABOUT', 0], ['PACKED', 1]].forEach(pair => {
      ['LIGHT', 'ABOUT', 'PACKED'].forEach(said => {
        const f = toSettle();
        SB.Night.callIt(f.state, 's1', said);
        const n = f.show.night, lo = n.call.lo, hi = n.call.hi;
        n.outcome.heads = pair[1] < 0 ? lo - 1 : (pair[1] > 0 ? hi + 1 : lo);
        SB.Night.settle(f.state, 's1', {});
        const d = f.show.result.doorCall;
        t.eq([d.was, d.right], [pair[0], said === pair[0]], 'said ' + said + ' on a ' + pair[0] + ' night: ' + (said === pair[0] ? 'right' : 'wrong'));
      });
    });

    /* no call: nothing judged, nothing counted */
    const q = toSettle(); SB.Night.settle(q.state, 's1', {});
    t.eq(q.show.result.doorCall, null, 'no call made: doorCall is null');
    t.eq(SB.Notebook.callTally(q.state), { right: 0, of: 0 }, 'and the tally is empty');
    const lastQ = q.state.notebook.calls[q.state.notebook.calls.length - 1];
    t.ok(lastQ && lastQ.said === undefined, 'the call record has no said');

    /* the tally is over the last n shows that have a call */
    const s = build();
    [true, false, null, true, true, false, true, null].forEach((right, i) => SB.Notebook.recordCall(s.state, { showId: 'x' + i, lo: 10, hi: 20, heads: 15, inside: true, week: i, said: right === null ? null : 'ABOUT', right: right }));
    t.eq(SB.Notebook.callTally(s.state), { right: 3, of: 5 }, 'the last five calls that were made: three right');
    t.eq(SB.Notebook.callTally(s.state, 2), { right: 1, of: 2 }, 'the last two');
    t.eq(SB.Notebook.callTally(s.state, 50), { right: 4, of: 6 }, 'all six');
    let threw = false; try { SB.Night.callIt(toSettle().state, 's1', 'HUGE'); } catch (e) { threw = true; }
    t.ok(threw, 'a call that is not LIGHT, ABOUT or PACKED is a programming error');
  });

  H.section(t, 'each set lands: a stamp and one true line', () => {
    const STAMPS = ['KILLED', 'GOOD', 'NOBODY'];
    const f = plain(SBt, () => toSettle(null, SBt));
    const ends = f.state.week.log.filter(r => r.showId === 's1' && r.t === 'SET_END');
    t.eq(ends.length, 3, 'three sets ended');
    t.ok(ends.every(r => STAMPS.indexOf(r.stamp) >= 0), 'every SET_END has a stamp: ' + ends.map(r => r.stamp).join(', '));
    t.ok(ends.every(r => typeof r.bandLine === 'string' && r.bandLine.length > 20), 'every SET_END has a line about the band');
    ends.forEach(r => t.ok(r.bandLine.indexOf(f.state.bands[r.bandId].name) >= 0, 'the line names the band: ' + r.bandLine));
    t.ok(ends.every(r => !/[{}\[\]]/.test(r.bandLine)), 'no slot is left unfilled');
    t.eq(new Set(ends.map(r => r.bandLine.replace(f.state.bands[r.bandId].name, '')).map(s => s.slice(0, 24))).size, 3, 'three sets, three different things said');
    t.eq(ends.map(r => r.stamp), ends.map(r => SBt.Night.stampOf(r)), 'the stamp is figured from what the record carries');
    SBt.Night.settle(f.state, 's1', {});
    t.eq(f.show.result.setStamps.map(s => [s.bandId, s.stamp, s.bandLine]), ends.map(r => [r.bandId, r.stamp, r.bandLine]), 'the result keeps each set\'s stamp and line');
    /* the thresholds */
    t.eq(SB.Night.stampOf({ energy: 0.8, fill: 0.5, peak: false }), 'KILLED', 'energy 80 kills');
    t.eq(SB.Night.stampOf({ energy: 0.55, fill: 0.5, peak: false }), 'GOOD', 'energy 55 in a half-full room is a good room');
    t.eq(SB.Night.stampOf({ energy: 0.3, fill: 0.5, peak: false }), 'NOBODY', 'energy 30: nobody watched');
    t.eq(SB.Night.stampOf({ energy: 0.6, fill: 0.2, peak: true }), 'NOBODY', 'a fifth of the room: nobody watched');
    t.eq(SB.Night.stampOf({ energy: 0.66, fill: 1, peak: true }), 'KILLED', 'a packed room for the biggest set lifts 66 over the line');
    /* every pool the engine can pick from exists, 4 to 6 lines a stamp */
    STAMPS.forEach(st => {
      const pool = SBt.Content.feedback.setEnd && SBt.Content.feedback.setEnd[st], n = pool ? Object.keys(pool).reduce((a, k) => a + pool[k].length, 0) : 0;
      t.ok(n >= 4 && n <= 6, st + ' has 4 to 6 lines (' + n + ')');
      t.ok(pool && Array.isArray(pool.ANY) && pool.ANY.length > 0, st + ' has a line that is always true');
    });
    /* with text off the stamp is still there */
    const g = plain(SB, () => toSettle());
    t.ok(g.state.week.log.filter(r => r.showId === 's1' && r.t === 'SET_END').every(r => STAMPS.indexOf(r.stamp) >= 0 && r.bandLine === ''), 'text off: stamps, no lines');
  });

  H.section(t, 'the two hooks later lanes fill', () => {
    const had = { nd: SBt.Bands.nightDetail, dl: SBt.Crowd.doorLines };
    t.ok(had.nd === undefined || typeof had.nd === 'function', 'Bands.nightDetail is absent or a function');
    const calls = [];
    try {
      SBt.Bands.nightDetail = (state, showId, bandId) => { calls.push(bandId); return bandId === 'b12' ? { text: 'A detail the band lane wrote.' } : null; };
      SBt.Crowd.doorLines = (state, showId) => [{ text: 'A regular is first through the door.', personId: 'p54' }, { text: '', personId: null }, null];
      const f = toSettle(null, SBt);
      const log = f.state.week.log.filter(r => r.showId === 's1');
      t.eq(calls, ['b11', 'b12', 'b13'], 'nightDetail is asked once as each set starts');
      const ends = log.filter(r => r.t === 'SET_END');
      t.eq(ends[1].bandLine, 'A detail the band lane wrote.', 'its text is that set\'s line');
      t.ok(ends[0].bandLine && ends[0].bandLine !== ends[1].bandLine, 'a set it says nothing about keeps the night\'s own line');
      const dl = log.filter(r => r.t === 'TICK' && r.doorLine);
      t.eq(dl.map(r => [r.text, r.personId]), [['A regular is first through the door.', 'p54']], 'each door line with words is a ticker line, with its person');
      const doors = log.filter(r => r.t === 'TICK')[1];
      t.ok(log.indexOf(dl[0]) === log.indexOf(doors) + 1 && typeof dl[0].door === 'number' && typeof dl[0].room === 'number', 'it follows the doors and carries the two counts');
    } finally {
      if (had.nd === undefined) delete SBt.Bands.nightDetail; else SBt.Bands.nightDetail = had.nd;
      if (had.dl === undefined) delete SBt.Crowd.doorLines; else SBt.Crowd.doorLines = had.dl;
    }
    const bare = plain(SBt, () => toSettle(null, SBt));
    t.ok(!bare.state.week.log.some(r => r.doorLine), 'with no hook installed nothing extra is said');
    t.ok(bare.state.week.log.filter(r => r.showId === 's1' && r.t === 'SET_END').every(r => r.bandLine), 'and every set still has its line');
  });

  H.section(t, 'the guided night: two or three calm calls', () => {
    const calm = id => { const ev = SB.Content.events.filter(e => e.id === id)[0]; return !!(ev && ev.calm === true); };
    const marked = SB.Content.events.filter(e => e.calm === true);
    t.ok(marked.length >= 5, 'calm stops are marked: ' + marked.map(e => e.id).join(', '));
    t.ok(marked.every(e => e.tier === 'GENTLE' && !(e.risk && e.risk.incident)), 'a calm stop is gentle and is never an incident');
    ['KNOCK_AT_THE_DOOR', 'A_FIGHT', 'SOMEONE_HURT', 'DISRESPECT', 'OVER_THE_NUMBER', 'PA_SQUEAL'].forEach(id => t.ok(!calm(id), id + ' is not calm'));
    let counts = [], allCalm = true, hooked = [];
    for (let k = 0; k < 24; k++) {
      const f = build(g => { reseed(g, 'g' + k); guided(g); if (k % 3 === 0) small(g); });
      t.ok(k > 0 || SB.Director.guidedShow(f.state, f.show), 'the fixture is being walked through');
      const stops = SB.Director.nightStops(f.state, 's1', demandOf(SB, f));
      counts.push(stops.length);
      stops.forEach(d => { if (!calm(d.eventId)) { allCalm = false; hooked.push(d.eventId); } });
      if (k % 3 === 0) t.ok(stops.some(d => d.eventId === 'DOORS_FULL'), 'seed ' + k + ': the full-room door choice still comes when the room fills');
      t.ok(!stops.some(d => d.eventId === 'PA_SQUEAL' || d.eventId === 'OVER_THE_NUMBER'), 'seed ' + k + ': no bet on the guided night');
    }
    t.ok(counts.every(n => n >= 2 && n <= 3), 'every guided night has 2 or 3 calls: ' + counts.join(','));
    t.ok(counts.indexOf(2) >= 0 && counts.indexOf(3) >= 0, 'some have two and some have three');
    t.ok(allCalm, 'all of them calm' + (hooked.length ? ' (not calm: ' + hooked.join(', ') + ')' : ''));
    /* the full-room choice on the guided night is the plain one: no bet, nothing extra let in */
    const g = build(h => { guided(h); small(h); }, SBt);
    const seen = play(SBt, g, d => d.eventId === 'DOORS_FULL' ? 'LET_A_FEW' : null);
    const full = seen.filter(s => s.eventId === 'DOORS_FULL')[0];
    t.ok(full, 'the guided night in a full room meets the door choice');
    if (full) {
      const o = full.decision.options.filter(x => x.id === 'LET_A_FEW')[0];
      t.ok(!/one time in four/.test(o.likely) && !o.bet, 'its "let a few more in" says nothing of a bet');
      t.ok(!g.show.night.overCap && !seen.some(s => s.eventId === 'OVER_THE_NUMBER'), 'and it is not one');
    }
    /* a first show that is not walked through keeps its one sure call */
    const one = build(h => { h.state.director = h.state.director || {}; h.state.director.firstRequestId = h.show.requestId; });
    t.eq(SB.Director.nightStops(one.state, 's1', demandOf(SB, one)).length, SB.Config.NIGHT_FLOW.stops.first, 'an unguided first show: ' + SB.Config.NIGHT_FLOW.stops.first);
  });

  H.section(t, 'bet one: let a few more in', () => {
    /* from the second show on the option says its risk and the extra people pay */
    const f = build(small, SBt);
    t.ok(SBt.Director.betsOn(f.state, f.show), 'the golden booker has shows behind them: bets are on');
    const seen = play(SBt, f, d => d.eventId === 'DOORS_FULL' ? 'LET_A_FEW' : null);
    const full = seen.filter(s => s.eventId === 'DOORS_FULL')[0];
    t.ok(full, 'a later show that fills the room meets the door choice too');
    if (!full) return;
    const o = full.decision.options.filter(x => x.id === 'LET_A_FEW')[0];
    t.ok(/one time in four/.test(o.likely), 'the option says its risk in its own words: ' + o.likely);
    t.eq([o.bet, full.decision.options.filter(x => x.id !== 'LET_A_FEW').some(x => x.bet)], ['MORE_IN', false], 'and the decision marks it, and only it, as a bet');
    /* a night played for the player (skipped, or handed over) never takes the bet */
    const auto = build(small, SBt);
    SBt.Night.auto(auto.state, 's1', { untilSettle: true });
    t.ok(auto.show.night.choices.some(c => c.eventId === 'DOORS_FULL') && !auto.show.night.overCap, 'Night.auto answers the full room without betting');
    t.ok(f.show.night.overCap === true, 'taking it sets show.night.overCap');
    const base = build(small, SBt);
    play(SBt, base, d => d.eventId === 'DOORS_FULL' ? 'STOP_AT_CAP' : null);
    t.ok(f.show.night.outcome.paid > base.show.night.outcome.paid, 'the extra heads pay at the door (' + f.show.night.outcome.paid + ' paid against ' + base.show.night.outcome.paid + ' at the number)');
    t.ok(!base.show.night.overCap, 'stopping at the number is no bet');
    const B = (SBt.Config.NIGHT_FLOW.bets && SBt.Config.NIGHT_FLOW.bets.moreIn && SBt.Config.NIGHT_FLOW.bets.moreIn.heads) || [3, 8];
    const more = Math.round((f.show.night.mods.capMul - 1) * SBt.Config.OVERSELL * 60);
    t.ok(more >= B[0] && more <= B[1], '"a few more" is ' + B[0] + ' to ' + B[1] + ' people past what the door lets in anyway: ' + more);
    SBt.Night.settle(f.state, 's1', {});
    t.eq(f.show.result.overCap, true, 'the result remembers the room went over');

    /* played through: the trouble stop comes later the same night, some nights */
    let hit = 0, later = true, n = 40;
    for (let k = 0; k < n; k++) {
      const g = build(h => { reseed(h, 'b' + k); small(h); });
      const s = play(SB, g, d => d.eventId === 'DOORS_FULL' || d.eventId === 'LINE_DOWN_THE_BLOCK' ? (d.eventId === 'DOORS_FULL' ? 'LET_A_FEW' : 'LET_IN') : null);
      const door = s.filter(x => x.eventId === 'DOORS_FULL' || x.eventId === 'LINE_DOWN_THE_BLOCK')[0], tr = s.filter(x => x.eventId === 'OVER_THE_NUMBER')[0];
      if (!door) { t.fail('seed ' + k + ': no full-room choice in an overfull room'); continue; }
      if (tr) { hit++; if (!(tr.at > door.at) || s.indexOf(tr) < s.indexOf(door)) later = false; }
      t.ok(s.filter(x => x.eventId === 'OVER_THE_NUMBER').length <= 1, 'seed ' + k + ': at most one trouble stop');
    }
    t.ok(hit >= 3 && hit <= 20, 'somebody notices on some of ' + n + ' played nights, not most: ' + hit);
    t.ok(later, 'and always later the same night than the door choice');

    /* the chance itself, over 400 seeded nights */
    const p = (SB.Config.NIGHT_FLOW.bets && SB.Config.NIGHT_FLOW.bets.moreIn && SB.Config.NIGHT_FLOW.bets.moreIn.trouble) || 0.25;
    const h = build(small); let hits = 0, quiet = 0;
    for (let k = 0; k < 400; k++) {
      reseed(h, 't' + k);
      h.show.night = { overCap: true, mods: {}, stops: [], idx: 0 };
      const d = SB.Director.overCapStop(h.state, 's1', 1200);
      if (d) { hits++; if (d.eventId !== 'OVER_THE_NUMBER' || !(d.at > 1200)) t.fail('the trouble stop is OVER_THE_NUMBER, after the door choice'); }
      h.show.night = { mods: {}, stops: [], idx: 0 };
      if (SB.Director.overCapStop(h.state, 's1', 1200)) quiet++;
    }
    t.ok(Math.abs(hits - 400 * p) <= 400 * 0.07, 'over 400 seeded nights the trouble stop comes about one time in four: ' + hits + ' (chance ' + p + ')');
    t.eq(quiet, 0, 'and never on a night nobody was let over');
    /* never on a first show */
    const first = build(g => { small(g); guided(g); });
    first.show.night = { overCap: true, mods: {}, stops: [], idx: 0 };
    let any = 0;
    for (let k = 0; k < 60; k++) { reseed(first, 'f' + k); if (SB.Director.overCapStop(first.state, 's1', 1200)) any++; }
    t.eq(any, 0, 'never on the guided show');
    /* the event itself */
    const ev = SB.Content.events.filter(e => e.id === 'OVER_THE_NUMBER')[0];
    t.ok(ev && ev.weight === 0 && ev.risk && ev.risk.base === 0, 'OVER_THE_NUMBER is never drawn on its own');
  });

  H.section(t, 'bet two: a free house PA', () => {
    t.ok(typeof SB.Director.paRisk === 'function', 'Director.paRisk exists');
    const chance = (SB.Config.NIGHT_FLOW.bets && SB.Config.NIGHT_FLOW.bets.housePA && SB.Config.NIGHT_FLOW.bets.housePA.squeal) || 0.2;
    t.eq(SB.Director.paRisk(build().state, 's1'), { risk: false, chance: 0 }, 'a paid sound person: no risk');
    t.eq(SB.Director.paRisk(build(freePA).state, 's1'), { risk: true, chance: chance }, 'a free house PA with nobody on it: the risk, and its chance');
    t.eq(SB.Director.paRisk(build(g => { freePA(g); g.state.rooms[g.show.roomId].soundFee = 40; }).state, 's1').risk, false, 'the room charges for sound: no risk');
    t.eq(SB.Director.paRisk(build(g => { freePA(g); g.state.gear = { owned: { PA: 1 } }; }).state, 's1').risk, false, 'the player owns a PA: no risk');
    t.eq(SB.Director.paRisk(build(g => { freePA(g); g.state.rooms[g.show.roomId].pa = 0; }).state, 's1').risk, false, 'no PA in the room: nothing to squeal');
    t.eq(SB.Director.paRisk(build(g => { freePA(g); guided(g); }).state, 's1').risk, false, 'never on the guided show');
    t.eq(SB.Director.paRisk(build().state, 'nope'), { risk: false, chance: 0 }, 'an unknown show: no risk');
    const before = build(freePA), streams = JSON.stringify(before.state.rng.streams);
    SB.Director.paRisk(before.state, 's1');
    t.eq(JSON.stringify(before.state.rng.streams), streams, 'asking draws nothing');

    const n = 120; let free = 0, paid = 0, owned = 0, mid = true;
    for (let k = 0; k < n; k++) {
      const squeal = m => { const f = build(g => { reseed(g, 'p' + k); m(g); }); return { f: f, d: SB.Director.nightStops(f.state, 's1', demandOf(SB, f)).filter(d => d.eventId === 'PA_SQUEAL')[0] }; };
      const a = squeal(freePA);
      if (a.d) {
        free++;
        const peak = SB.Model.night(a.f.state, a.f.show, demandOf(SB, a.f), {}, SB.Forecast.lens(a.f.state, 'TRUTH', null)).sets.filter(s => s.peak)[0];
        if (!(a.d.at > peak.start && a.d.at < peak.end)) mid = false;
      }
      if (squeal(() => {}).d) paid++;
      if (squeal(g => { freePA(g); g.state.gear = { owned: { PA: 1 } }; }).d) owned++;
    }
    t.eq(paid, 0, 'PA_SQUEAL never fires with paid sound (' + n + ' seeded nights)');
    t.eq(owned, 0, 'and never when the player owns a PA');
    t.ok(free >= 1 && Math.abs(free - n * chance) <= n * 0.12, 'with a free house PA it fires about one night in five: ' + free + ' of ' + n);
    t.ok(mid, 'in the middle of the biggest set');

    /* answering it costs that set some of its energy */
    const f = toSettle(freePA);
    const ev = SB.Content.events.filter(e => e.id === 'PA_SQUEAL')[0];
    t.ok(ev && ev.options.every(o => typeof o.setEnergy === 'number' && o.setEnergy > 0 && o.setEnergy < 1), 'every answer leaves the set with less than it had');
    const peak0 = f.show.night.outcome.sets.filter(s => s.peak)[0];
    f.show.night.outcome = null;                           // the night is figured again, as it is after every call
    SB.Director.resolve(f.state, { id: 'dSq', kind: 'NIGHT_STOP', eventId: 'PA_SQUEAL', showId: 's1' }, 'LEAVE_IT');
    t.near(f.show.night.setHits[peak0.bandId], 0.8, 1e-9, 'the hit is written on show.night.setHits for the biggest set\'s band');
    const peak1 = SB.Night.settleView(f.state, 's1') && SB.Night.receipt(f.state, 's1') && f.show.night;
    const after = SB.Model.night(f.state, f.show, f.show.night.demand, f.show.night.mods, SB.Forecast.lens(f.state, 'TRUTH', null)).sets.filter(s => s.peak)[0];
    SB.Night.settle(f.state, 's1', {});
    const got = f.show.result.sets.filter(s => s.bandId === peak0.bandId)[0];
    t.ok(peak1 && got.energy < peak0.energy, 'the biggest set ends with less energy (' + peak0.energy + ' -> ' + got.energy + ')');
    t.near(got.energy, Math.round(after.energy * 0.8 * 100) / 100, 0.011, 'by the share the answer names');
    const qCost = (SB.Config.NIGHT_FLOW.bets && SB.Config.NIGHT_FLOW.bets.housePA && SB.Config.NIGHT_FLOW.bets.housePA.q) || -6;
    const h = toSettle(freePA), q0 = h.show.night.mods.qAdd || 0;
    const recs = SB.Director.resolve(h.state, { id: 'dSq2', kind: 'NIGHT_STOP', eventId: 'PA_SQUEAL', showId: 's1' }, 'LEAVE_IT');
    t.eq((h.show.night.mods.qAdd || 0) - q0, qCost, 'leaving it costs the night the whole of the squeal (' + qCost + ' q)');
    t.ok(recs.some(r => r.t === 'CHOICE' && r.eventId === 'PA_SQUEAL' && r.optionId === 'LEAVE_IT'), 'and the choice is recorded');
  });

  H.section(t, 'accounts.overBy: what the bands were given beyond the usual split', () => {
    const usual = toSettle(); SB.Night.settle(usual.state, 's1', {});
    t.eq(usual.show.result.accounts.overBy, 0, 'the usual split: 0');
    t.eq(usual.show.result.accounts.overByBand, {}, 'and no band over');
    const over = toSettle();
    const rows = SB.Night.settleView(over.state, 's1').rows, row = rows.filter(r => r.id === 'local:b11')[0];
    const pay = {}; pay['local:b11'] = row.min + 20;
    SB.Night.settle(over.state, 's1', { pay: pay });
    t.eq(over.show.result.accounts.overBy, 20, '$20 over a local\'s agreed money: overBy 20');
    t.eq(over.show.result.accounts.overByBand, { b11: 20 }, 'and it says which band');
    const r = SB.Night.receipt(over.state, 's1');
    t.eq(r.share - r.spentBefore, over.show.result.playerNet, 'the receipt still adds up when the player gives more');
    t.eq(r.made, usual.show.result.playerNet - 20, 'and the player made $20 less');
    const less = toSettle();
    SB.Night.settle(less.state, 's1', { keep: 0 });   // the old way of settling: give everything that is left
    t.ok(less.show.result.accounts.overBy > 0, 'giving the bands everything that was left is over the usual split');
    t.eq(less.show.result.accounts.overBy, SB.Night.receipt(usual.state, 's1').share, 'by all of what the player would have kept');
  });

  H.section(t, 'old saves: a night and a result without the new fields', () => {
    /* a night begun before any of this existed */
    const f = plain(SB, () => toSettle());
    ['clicker', 'playerCall', 'setStamps', 'bandLines', 'factsUsed', 'setHits', 'overCap', 'overCapAsked', 'overCapStop'].forEach(k => { delete f.show.night[k]; });
    let threw = null, recs = null;
    try { recs = SB.Night.finish(f.state, 's1'); } catch (e) { threw = e; }
    t.ok(!threw, 'finish() runs through' + (threw ? ': ' + threw.message : ''));
    t.eq(f.show.status, 'PLAYED', 'the show is played');
    t.ok(Array.isArray(recs) && recs.length > 0, 'and its records come back');
    t.eq(f.show.result.doorCall, null, 'no call was made');
    t.eq(f.show.result.clicker.mine, false, 'the clicker is the automatic count');
    t.ok(f.show.result.setStamps.length === 3 && f.show.result.setStamps.every(s => s.stamp && s.bandLine === ''), 'the sets are stamped from how they came out, with no line');
    const r0 = SB.Night.receipt(f.state, 's1');
    t.ok(r0 && r0.door - r0.paidOut === r0.share && r0.share - r0.spentBefore === r0.made, 'a night finished without a settle still has a receipt that adds up');
    /* a result kept before the receipt was: a losing night, with printing, money up front and a gap covered from the pocket */
    const g = toSettle(h => { h.state.money.ledger.push({ day: h.day - 5, cat: 'PRINT', amount: -30, showId: 's1', memo: '' }); h.show.bill.slots[2].upfront = 20; h.show.door.price = 2; h.state.money.fund = 900; });
    SB.Night.settle(g.state, 's1', {});
    const kept = SB.Night.receipt(g.state, 's1');
    const acc = g.show.result.accounts;
    delete acc.pocket; delete acc.overBy; delete acc.overByBand; acc.offTop.forEach(o => { delete o.k; });
    ['clicker', 'paidHeads', 'doorCall', 'overCap', 'setStamps'].forEach(k => { delete g.show.result[k]; });
    const old = SB.Night.receipt(g.state, 's1');
    t.ok(old && old.settled, 'an older settled show still has a receipt');
    t.eq([old.door, old.share, old.spentBefore, old.made], [kept.door, kept.share, kept.spentBefore, kept.made], 'put together from its accounts, with the same four numbers');
    t.eq(old.door - old.paidOut, old.share, 'and it adds up');
    t.eq(sum(old.parts), sum(kept.parts), 'its pay-outs come to the same');
    /* a notebook from before the call existed */
    const n = build();
    n.state.notebook.calls = [{ showId: 'a', lo: 1, hi: 2, heads: 1, inside: true, week: 1 }, { showId: 'b', lo: 1, hi: 2, heads: 3, inside: false, week: 2 }];
    t.eq(SB.Notebook.callTally(n.state), { right: 0, of: 0 }, 'old call records count for nothing in the tally');
    delete n.state.notebook.calls;
    t.eq(SB.Notebook.callTally(n.state), { right: 0, of: 0 }, 'and a notebook with no calls at all is fine');
    t.ok(H.jsonIssues(f.state, 3).length === 0 && H.jsonIssues(g.state, 3).length === 0, 'the states stay JSON-safe');
  });

  /* round 4 (G27): "You turned people away" only where somebody was turned away, after the player's own choice at the full-room stop */
  H.section(t, 'turned away is counted after the choice at the full room', () => {
    const small = g => { const r = g.state.rooms[g.show.roomId]; r.cap = 60; r.hid = r.hid || {}; r.hid.capReal = 60; };
    const play = mutate => toSettle(g => { small(g); if (mutate) mutate(g); }, SBt);
    const stop = play(null);
    const stopTurned = stop.show.night.outcome.turnedAway;
    t.ok(stop.show.night.outcome.turnedAway > 0, 'a full room that is stopped at the number turns people away (' + stop.show.night.outcome.turnedAway + ')');
    SBt.Night.settle(stop.state, 's1', {});
    t.ok(/turned|couldn.t get in/i.test(stop.show.result.verdictLine), 'and the verdict says so: ' + stop.show.result.verdictLine);
    t.eq(stop.show.result.turnedAway, stopTurned, 'the result keeps the same count');
    const all = play(g => { g.show.mods = Object.assign({}, g.show.mods, { uncapped: true }); });
    t.eq(all.show.night.outcome.turnedAway, 0, 'everyone let in: nobody is turned away');
    SBt.Night.settle(all.state, 's1', {});
    t.eq(all.show.result.turnedAway, 0, 'the result counts none');
    t.ok(!/turned|couldn.t get in/i.test(all.show.result.verdictLine), 'and no line says people were turned away: ' + all.show.result.verdictLine);
    t.ok(!JSON.stringify(SBt.Ratings.build(all.state, 's1').screens[0]).match(/"turnedAway":[1-9]/), 'the ratings count none either');
  });
};
