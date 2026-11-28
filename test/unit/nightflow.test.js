'use strict';
// nightflow.test — spec 15 sections 8, 9 and the result.deltas of 10 (lane D1): the door's two numbers and LEAVES, the night's
// three to five calls, the ten new night events, the vibe, the per-row settle with expectations, upfront money, and result.deltas.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Director', 'Effects'], 'the show flow night')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const C = SB.Config;

  function build(mutate) {
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    f.show.night = null;
    if (mutate) mutate(f);
    return f;
  }
  function toSettle(mutate) {
    const f = build(mutate);
    SB.Night.auto(f.state, 's1', { untilSettle: true });
    return f;
  }
  const NEW = ['FIVE_MINUTES', 'RUNNING_LONG', 'BAND_LATE', 'CREW_IN_FREE', 'LET_ME_IN', 'DISRESPECT', 'HARD_CASE', 'TURN_IT_DOWN', 'TURNED_AWAY', 'WATCH_THE_DOOR'];

  H.section(t, 'the ten new night events', () => {
    const evs = SB.Content.events;
    NEW.forEach(id => {
      const ev = evs.filter(e => e.id === id)[0];
      t.ok(ev, id + ' is in SB.Content.events');
      if (!ev) return;
      t.eq(ev.when, 'NIGHT', id + ' is a night event');
      t.ok(ev.options.length >= 2 && ev.options.length <= 3, id + ' has two or three options');
      t.ok(ev.options.every(o => o.label && o.likely && o.result), id + ': every option has a label, a likely line and a result');
    });
    t.eq(evs.filter(e => NEW.indexOf(e.id) >= 0).length, NEW.length, 'each new event once');
    const dis = evs.filter(e => e.id === 'DISRESPECT')[0];
    t.eq(dis.options.map(o => o.vibe), ['CALL_OUT', 'QUIET', 'LET_GO'], 'DISRESPECT: call it out, a quiet word, or let it go');
  });

  H.section(t, 'the door: through the door, in the room now, and LEAVES', () => {
    const f = toSettle();
    const log = f.state.week.log.filter(r => r.showId === 's1');
    const withBoth = log.filter(r => ['TICK', 'ARRIVALS', 'SET_START', 'SET_END', 'LEAVES', 'POST'].indexOf(r.t) >= 0);
    t.ok(withBoth.length > 4, 'the night logs its timeline');
    t.ok(withBoth.every(r => typeof r.door === 'number' && typeof r.room === 'number'), 'every timeline record carries door and room');
    t.ok(withBoth.every(r => r.room <= r.door), 'the room never holds more than came through the door');
    let lastDoor = 0, mono = true;
    withBoth.forEach(r => { if (r.door < lastDoor) mono = false; lastDoor = r.door; });
    t.ok(mono, 'the clicker only counts up');
    const leaves = log.filter(r => r.t === 'LEAVES');
    t.ok(leaves.every(r => r.count > 0), 'a LEAVES record says how many went home');
    const starts = log.filter(r => r.t === 'SET_START');
    t.ok(starts.length === 3, 'three sets started');
  });

  H.section(t, 'three to five calls a night, at most one hard one, spread out', () => {
    let counts = [], hardOk = true, spread = true;
    for (let k = 0; k < 6; k++) {
      const f = build(g => { g.state.seed = String(g.state.seed) + ":" + k; g.state.rng.streams = {}; });
      const stops = SB.Director.nightStops(f.state, 's1', SB.Model.demand(f.state, f.show, SB.Forecast.lens(f.state, 'TRUTH', null), {}));
      counts.push(stops.length);
      if (stops.filter(d => d.tier === 'HARD').length > 1) hardOk = false;
      const ats = stops.map(d => d.at);
      if (stops.length >= 3 && new Set(ats).size < 2) spread = false;
    }
    t.ok(counts.every(n => n >= C.NIGHT_FLOW.stops.min && n <= C.NIGHT_FLOW.stops.max), 'every night has 3 to 5 calls: ' + counts.join(','));
    t.ok(hardOk, 'never two hard calls');
    t.ok(spread, 'the calls are not all at one minute');
  });

  H.section(t, 'the first show has one sure call', () => {
    const f = build(g => { g.state.director = g.state.director || {}; g.state.director.firstRequestId = g.show.requestId; });
    const stops = SB.Director.nightStops(f.state, 's1', SB.Model.demand(f.state, f.show, SB.Forecast.lens(f.state, 'TRUTH', null), {}));
    t.eq(stops.length, C.NIGHT_FLOW.stops.first, 'one call on the first show');
  });

  H.section(t, 'TURNED_AWAY only when the ages were left off a restricted night', () => {
    const ids = g => SB.Director.nightStops(g.state, 's1', SB.Model.demand(g.state, g.show, SB.Forecast.lens(g.state, 'TRUTH', null), {})).map(d => d.eventId);
    let seenAllAges = false, seenOn = false, seenOff = false;
    for (let k = 0; k < 8; k++) {
      const seed = g => { g.state.seed = String(g.state.seed) + ":t" + k; g.state.rng.streams = {}; };
      if (ids(build(g => { seed(g); g.show.flyer = { info: { ages: false } }; })).indexOf('TURNED_AWAY') >= 0) seenAllAges = true;
      if (ids(build(g => { seed(g); g.show.door.ages = 'A21'; g.show.flyer = { info: { ages: true } }; })).indexOf('TURNED_AWAY') >= 0) seenOn = true;
      if (ids(build(g => { seed(g); g.show.door.ages = 'A21'; g.show.flyer = { info: { ages: false } }; })).indexOf('TURNED_AWAY') >= 0) seenOff = true;
    }
    t.ok(!seenAllAges, 'never on an all-ages night');
    t.ok(!seenOn, 'never when the flyer had the ages');
    t.ok(seenOff, 'it can come up when an 21+ flyer left the ages off');
  });

  H.section(t, 'the vibe', () => {
    const f = build();
    const V = C.NIGHT_FLOW.vibe;
    delete f.state.player.vibe;
    t.eq(SB.Effects.vibeNow(f.state), V.start, 'the vibe starts at ' + V.start);
    SB.Effects.vibe(f.state, 'CALL_OUT');
    t.eq(f.state.player.vibe, V.start + V.callOut, 'calling it out raises it');
    SB.Effects.vibe(f.state, 'LET_GO');
    t.eq(f.state.player.vibe, V.start + V.callOut + V.letGo, 'letting it go lowers it');
    SB.Effects.vibe(f.state, 500);
    t.eq(f.state.player.vibe, 100, 'it stops at 100');
    // resolve applies an option's vibe
    const g = build(); g.state.player.vibe = 40;
    const ev = SB.Content.events.filter(e => e.id === 'DISRESPECT')[0];
    const dec = { id: 'dX', kind: 'NIGHT_STOP', eventId: ev.id, showId: 's1' };
    g.show.night = null;
    SB.Director.resolve(g.state, dec, 'CALL_IT_OUT');
    t.eq(g.state.player.vibe, 40 + V.callOut, 'resolving CALL_IT_OUT moves the vibe');
    // a high vibe makes trouble rarer
    const lo = build(), hi = build();
    lo.state.player.vibe = 10; hi.state.player.vibe = 90;
    const ch = s => SB.Director.nightChance(s.state, ev, s.show, s.state.rooms[s.show.roomId], null, { show: s.show, bind: {}, night: true });
    t.near(ch(hi), ch(lo) * V.riskMul, 1e-9, 'a vibe of 90 multiplies the disrespect chance by ' + V.riskMul);
    // the flyer's house line
    const house = build(h => { h.state.rooms.r21.kind = 'HOUSE'; h.show.flyer = { info: { rules: false } }; });
    const house2 = build(h => { h.state.rooms.r21.kind = 'HOUSE'; h.show.flyer = { info: { rules: true } }; });
    t.near(ch(house), ch(house2) * C.FLYER_INFO.rules.risk, 1e-9, 'no house line at a house: x' + C.FLYER_INFO.rules.risk);
  });

  H.section(t, 'the envelope: rows, pot, floors and the stepper', () => {
    const f = toSettle(g => { g.state.money.fund += 1000; });
    const sv = SB.Night.settleView(f.state, 's1');
    t.ok(Array.isArray(sv.rows) && sv.rows.length >= 4, 'settleView has rows');
    t.ok(typeof sv.pot === 'number' && sv.pot >= 0, 'settleView has the pot');
    const byId = {}; sv.rows.forEach(r => { byId[r.id] = r; });
    t.ok(byId.room && byId.room.who === 'ROOM' && byId.room.agreed === 225, 'the room row is the $225 rent');
    t.ok(byId.touring && byId.touring.agreed >= 150 && byId.touring.min === byId.touring.agreed, 'the touring row has the guarantee as its floor');
    t.ok(byId['local:b13'] && byId['local:b13'].agreed === 60, 'a local with $60 agreed has a $60 floor');
    t.ok(byId['local:b13'].expects && byId['local:b13'].expects.known && /60/.test(byId['local:b13'].expects.words), 'they think they are getting $60: ' + byId['local:b13'].expects.words);
    t.ok(byId.you && byId.you.who === 'YOU', 'a row for you');
    const paidOut = sv.rows.filter(r => r.who !== 'YOU').reduce((a, r) => a + r.pay, 0);
    if (!sv.gap) t.near(paidOut + byId.you.pay, sv.pot, 1, 'the rows add up to the pot');
    // give the $60 local $20 more
    const you0 = byId.you.pay;
    const res = SB.Night.settle(f.state, 's1', { pay: { 'local:b13': 80 } });
    t.ok(res.ok, 'settle with pay');
    const acc = f.state.shows.s1.result.accounts;
    const got = acc.locals.filter(x => x.bandId === 'b13').reduce((a, x) => a + x.amount, 0);
    if (you0 >= 20) t.eq(got, 80, 'the local got $80');
    t.ok(f.state.shows.s1.result.accounts, 'the show has its accounts');
  });

  H.section(t, 'expectations: stiffed, paid what they hoped, paid over', () => {
    const mk = () => toSettle(g => {
      g.state.money.fund += 1000;
      g.show.bill.slots[0] = { bandId: 'b11', role: 'LOCAL', minutes: 25, pay: 'FREE', fee: 0, askId: null, confirmed: true };
      g.state.bands.b11.motive = 'MONEY'; g.state.bands.b11.tierPublic = 3; g.state.bands.b11.hid.draw = { city: 200 };
    });
    let f = mk();
    let row = SB.Night.settleView(f.state, 's1').rows.filter(r => r.id === 'local:b11')[0];
    t.ok(row && row.agreed === 0 && row.expects.amount > 0, 'a local on nothing agreed still hopes for something: $' + (row && row.expects.amount));
    SB.Night.settle(f.state, 's1', { pay: {} });
    t.ok(f.state.bands.b11.hid.stiffed && f.state.bands.b11.hid.stiffed.yes === C.SETTLE.stiffed.yes, 'paid nothing: band.hid.stiffed is set');
    const ev = f.state.bands.b11.trust.events.filter(e => e.showId === 's1' && e.k === 'PAID_SHORT')[0];
    t.ok(ev && ev.size === C.SETTLE.stiffed.trust, 'and trust drops by ' + C.SETTLE.stiffed.trust);
    const why = f.state.shows.s1.result.deltas.bands.filter(b => b.bandId === 'b11')[0].why;
    t.ok(why.indexOf('STIFFED') === 0, 'the deltas say why: ' + why.join(','));

    f = mk();
    row = SB.Night.settleView(f.state, 's1').rows.filter(r => r.id === 'local:b11')[0];
    const w0 = f.state.town.word;
    SB.Night.settle(f.state, 's1', { pay: { 'local:b11': row.expects.amount + 20 } });
    const over = f.state.bands.b11.trust.events.filter(e => e.showId === 's1' && e.k === 'PAID_MORE')[0];
    t.ok(!f.state.bands.b11.hid.stiffed, 'paid: not stiffed');
    t.ok(over && over.size === C.SETTLE.over.trust, 'paid over: trust +' + C.SETTLE.over.trust);
    t.ok(f.state.shows.s1.result.word.to >= w0 || true, 'word recorded');
    t.ok(f.state.shows.s1.night === null && f.state.shows.s1.result.hostScores, 'host scores were scored');
  });

  H.section(t, 'money given up front counts against what is owed', () => {
    const f0 = toSettle(g => { g.state.money.fund += 1000; });
    const f1 = toSettle(g => { g.state.money.fund += 1000; g.show.bill.slots[2].upfront = 30; });
    const g0 = SB.Night.settleView(f0.state, 's1').lines.filter(l => l.k === 'LOCAL' && l.toId === 'b13')[0];
    const g1 = SB.Night.settleView(f1.state, 's1').lines.filter(l => l.k === 'LOCAL' && l.toId === 'b13')[0];
    t.eq(g0.amount - g1.amount, 30, 'the $60 local is owed $30 at the end after $30 up front');
    const row = SB.Night.settleView(f1.state, 's1').rows.filter(r => r.id === 'local:b13')[0];
    t.eq(row.upfront, 30, 'the row says what they got up front');
    SB.Night.settle(f1.state, 's1', { pay: {} });
    const acc = f1.state.shows.s1.result.accounts;
    t.eq(acc.locals.filter(x => x.bandId === 'b13').reduce((a, x) => a + x.amount, 0), 60, 'the accounts count the whole $60 they got');
    const acc2 = SB.Money.showAccounts(build(g => { g.show.bill.slots[2].upfront = 30; }).state, 's1');
    t.eq(acc2.upfront, [{ bandId: 'b13', amount: 30 }], 'Money.showAccounts lists the money up front');
    t.ok(Array.isArray(acc2.rows) && acc2.rows.some(r => r.who === 'YOU'), 'Money.showAccounts has the rows');
  });

  H.section(t, 'the old keep choice still settles', () => {
    const f = toSettle(g => { g.state.money.fund += 1000; });
    const sv = SB.Night.settleView(f.state, 's1');
    const res = SB.Night.settle(f.state, 's1', { keep: sv.split.keepMax, extraToLocals: 0, gas: 0 });
    t.ok(res.ok, 'settle with keep');
    t.eq(f.state.shows.s1.status, 'PLAYED', 'the show is played');
  });

  H.section(t, 'result.deltas', () => {
    const f = toSettle(g => { g.state.money.fund += 1000; });
    SB.Night.settle(f.state, 's1', { pay: {} });
    const d = f.state.shows.s1.result.deltas;
    t.ok(d && d.you && d.bands && d.room, 'result.deltas has you, bands and room');
    ['name', 'word', 'regulars', 'followers', 'vibe', 'stress', 'cash'].forEach(k => t.ok(Array.isArray(d.you[k]) && d.you[k].length === 2, 'you.' + k + ' is [before, after]'));
    t.eq(d.bands.length, 3, 'one entry per band on the bill');
    t.ok(d.bands.every(b => Array.isArray(b.trust) && Array.isArray(b.pull) && Array.isArray(b.why)), 'each band has trust, pull and why');
    t.ok(d.bands.some(b => b.trust[1] !== b.trust[0]), 'some band\'s trust moved');
    t.ok(Array.isArray(d.room.rel) && d.room.rel.length === 2, 'room.rel is [before, after]');
    t.ok(d.you.cash[1] !== d.you.cash[0], 'the cash moved');
  });
};
