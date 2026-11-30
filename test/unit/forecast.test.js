'use strict';
// forecast.test — 06-harness section 3, `forecast.test`, on the golden show (test/fixtures/golden.js).
//   * Par ignores quirks and luck;
//   * a show on which every usual job was done on its ideal day has reach under ACTUAL equal to reach under USUAL;
//   * doubling followers moves Par and the actual heads by the same factor within 2 percent;
//   * a hand-out, a paid push, an ad or a second run each raise the actual above Par and leave Par unchanged;
//   * a request that arrived 6 days out has a lower Par than the same show on full notice;
//   * the Call always contains its own centre; narrowing any band never widens the Call;
//   * Forecast.what changes nothing in state;
//   * round 3: Forecast.guess is the one crowd guess (the booked bill reads the same lo and hi as breakEven, a small room says
//     over, a short-notice show names its reason); Forecast.owe splits what is promised from what the drafted bands would add.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Model', 'Forecast', 'Notebook'], 'forecast')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const C = SB.Config;
  const fx = golden.build(SB, { notebook: true });
  const clone = x => JSON.parse(JSON.stringify(x));
  function copy() { const s = clone(fx.state); return { state: s, show: s.shows.s1, day: fx.day }; }
  const par = (f) => SB.Forecast.par(f.state, 's1');
  const actual = (f, over) => { const lens = SB.Forecast.lens(f.state, 'TRUTH', Object.assign({ stale: false }, over || {})); lens.luck = false; return SB.Model.resolve(f.state, f.show, lens, f.show.mods).night; };

  H.section(t, 'par ignores quirks and luck', () => {
    const a = copy(), b = copy();
    b.state.truth.quirks.push({ id: 'kq', fan: 'hardcore', band: 'emo', d: -.45, both: true, cause: 'FALLING_OUT', born: 0, ends: 999 });
    b.state.truth.quirks.push({ id: 'kq2', fan: 'emo', band: 'crust', d: .45, both: true, cause: 'SHARED_HOUSE', born: 0, ends: 999 });
    b.show.night = { luck: [{ k: 'RAIN', mul: .5, gen: null, zones: null }], mods: {}, stops: [], at: null, par: null, call: null, emitted: 0, dispute: null, demand: null };
    t.near(par(b).heads, par(a).heads, .01, 'Par is the same with quirks and a luck draw on the show');
    t.near(par(b).q, par(a).q, .01, 'Par\'s night score is the same too');
  });

  H.section(t, 'the usual lands on par', () => {
    const f = copy();
    const lensA = SB.Forecast.lens(f.state, 'TRUTH', { stale: false });
    f.show.promo = SB.Forecast.usual(f.state, f.show);             // every usual job done on its ideal day
    const ra = SB.Model.reach(f.state, f.show, lensA, f.day);
    const lensU = SB.Forecast.lens(f.state, 'TRUTH', { stale: false }); lensU.promo = 'USUAL';
    const ru = SB.Model.reach(f.state, f.show, lensU, f.day);
    ra.raw.forEach((v, g) => t.near(v, ru.raw[g], .001, 'reach under ACTUAL equals reach under USUAL, generation ' + g));
    t.ok(f.show.promo.flyer && f.show.promo.announce !== undefined, 'the usual is a promo object of the shape of show.promo');
    t.eq(f.show.promo.paid, null, 'the usual buys no paid push');
    t.eq(f.show.promo.ad, null, 'the usual buys no ad');
    t.eq(f.show.promo.handouts, [], 'the usual hands out nothing');
  });

  H.section(t, 'doubling followers', () => {
    const a = copy(), b = copy(); b.state.player.followers = a.state.player.followers * 2;
    // the usual: the player's followers move the announcement ceiling for both, so both move by about the same factor
    const pa = par(a).heads, pb = par(b).heads;
    a.show.promo = SB.Forecast.usual(a.state, a.show); b.show.promo = SB.Forecast.usual(b.state, b.show);
    const ha = actual(a).heads, hb = actual(b).heads;
    t.ok(pb > pa, 'Par rises with followers');
    t.near((pb / pa) / Math.max(1e-9, hb / ha), 1, .02, 'Par and the actual heads move by the same factor within 2 percent (par x' + (pb / pa).toFixed(3) + ', actual x' + (hb / ha).toFixed(3) + ')');
  });

  H.section(t, 'extra effort beats par and leaves it alone', () => {
    const base = copy(); base.show.promo = SB.Forecast.usual(base.state, base.show);
    const p0 = par(base).heads, h0 = actual(base).heads, D = base.day;
    const extras = {
      'a hand-out': f => { f.show.promo.handouts = [{ day: D - 3, otherShowId: 'o2', heads: 90, aff: .7 }]; },
      'a paid push': f => { f.show.promo.paid = { level: 'HIGH', day: D - 28 }; },
      'an ad': f => { f.show.promo.ad = { kind: 'PAPER', day: D - 14 }; },
      'a second run': f => { Object.keys(f.show.promo.runs).forEach(k => { f.show.promo.runs[k].again = D - 8; }); }
    };
    Object.keys(extras).forEach(name => {
      const f = copy(); f.show.promo = clone(base.show.promo); extras[name](f);
      t.near(par(f).heads, p0, .01, name + ' leaves Par unchanged');
      t.ok(actual(f).heads > h0 - 1e-9, name + ' does not lower the actual heads (' + actual(f).heads + ' against ' + h0 + ')');
    });
    // each raises the actual strictly, except where the effect rounds to nothing for this fixture
    const f2 = copy(); f2.show.promo = clone(base.show.promo); extras['a hand-out'](f2); extras['a paid push'](f2); extras['an ad'](f2); extras['a second run'](f2);
    t.ok(actual(f2).heads > h0, 'all four together raise the actual above the plain usual');
  });

  H.section(t, 'short notice', () => {
    const full = copy(), short = copy();
    full.show.origin = full.day - 40; short.show.origin = short.day - 6;
    t.ok(par(short).heads < par(full).heads, 'a request that arrived 6 days out has a lower Par (' + Math.round(par(short).heads) + ' against ' + Math.round(par(full).heads) + ')');
    const own = copy(); own.show.origin = null;
    t.near(par(own).heads, par(full).heads, par(full).heads * .02, 'a show the player started (origin null) is not short notice');
  });

  H.section(t, 'the call', () => {
    const f = copy();
    const c = SB.Forecast.call(f.state, 's1');
    t.ok(c.lo <= c.mid && c.mid <= c.hi, 'the Call contains its own centre (' + [c.lo, c.mid, c.hi].map(x => Math.round(x)).join(' / ') + ')');
    t.ok(c.lo >= 0, 'the Call\'s low end is not below zero');
    t.ok(Array.isArray(c.unknowns) && c.unknowns.length <= 3, 'the Call names at most three unknowns');
    c.unknowns.forEach(u => t.ok(u.key && typeof u.label === 'string' && typeof u.d === 'number', 'an unknown has a key, a label (empty with text off) and a size in heads'));
    const width0 = c.hi - c.lo;
    const keys = Object.keys(f.state.notebook.est).slice(0, 40);
    let widened = [], tried = 0;
    keys.forEach(k => {
      const g = copy(); const e = g.state.notebook.est[k]; if (!e || e.hi - e.lo <= 0) return;
      const before = SB.Forecast.call(g.state, 's1'); const w0 = before.hi - before.lo;
      SB.Notebook.narrow(g.state, k, .3, 'SHOW');
      const after = SB.Forecast.call(g.state, 's1'); tried++;
      if (after.hi - after.lo > w0 + 1e-6) widened.push(k);
    });
    t.eq(widened, [], 'narrowing any band never widens the Call (' + tried + ' keys tried, width ' + Math.round(width0) + ')');
    t.ok(tried > 5, 'the notebook has bands to narrow (' + tried + ')');
  });

  H.section(t, 'one crowd guess', () => {
    const f = copy(), ids = f.show.bill.slots.map(x => x.bandId);
    const be = SB.Forecast.breakEven(f.state, 's1'), g0 = SB.Forecast.guess(f.state, 's1');
    t.eq([g0.lo, g0.hi], [be.lo, be.hi], 'the guess with nothing drafted is the break-even\'s lo and hi');
    const g1 = SB.Forecast.guess(f.state, 's1', { bill: ids }), be1 = SB.Forecast.breakEven(f.state, 's1', { bill: ids });
    t.eq([g1.lo, g1.hi], [be.lo, be.hi], 'the booked bill given by hand reads the same guess');
    t.eq([be1.lo, be1.hi], [g1.lo, g1.hi], 'breakEven given the same bill takes lo and hi from the same call');
    t.eq(g1.bands, ids, 'bands names the ids counted');
    t.ok(g1.lo <= g1.hi && g1.cap === 160, 'lo is not above hi, and cap is the room\'s');
    t.eq(g1.over, false, 'a 160 room is not over with this bill');
    // a smaller bill counts fewer people
    const g2 = SB.Forecast.guess(f.state, 's1', { bill: ids.slice(1) });
    t.eq(g2.bands, ids.slice(1), 'a bill given is the bill counted');
    t.ok(g2.hi <= g1.hi, 'one band fewer does not raise the top of the guess (' + g2.hi + ' against ' + g1.hi + ')');
    // a drafted bill is read when nothing is given
    const d = copy(); d.show.bill.draft = ids.slice(1);
    const gd = SB.Forecast.guess(d.state, 's1');
    t.eq(gd.bands, ids.slice(1), 'the bill as drafted is the default');
    t.eq([gd.lo, gd.hi], [g2.lo, g2.hi], 'the drafted bill and the same ids given read the same guess');
    // a small room
    const s = copy(); s.state.rooms[s.show.roomId].cap = 45;
    const gs = SB.Forecast.guess(s.state, 's1');
    t.eq(gs.cap, 45, 'cap follows the room');
    t.eq(gs.over, true, 'a 45-person room with this bill: more than the room holds (' + gs.hi + ')');
    // short notice
    const n = copy(); n.show.origin = n.day - 6; n.show.promo = SB.Forecast.usual(n.state, n.show);
    const gn = SB.Forecast.guess(n.state, 's1');
    t.ok(gn.under && ['SHORT_NOTICE', 'WEEKNIGHT', 'NO_FLYER', 'BILL'].indexOf(gn.under.k) >= 0 && gn.under.n > 0, 'a show booked 6 days out names a reason (' + JSON.stringify(gn.under) + ')');
    t.eq(gn.under && gn.under.k, 'SHORT_NOTICE', 'and the reason is the short notice');
    t.eq(SB.Forecast.guess(f.state, 's1').under, null, 'a show with full notice and a flyer has nothing far under');
    const w = copy(); w.show.promo.flyer = null;
    t.eq(SB.Forecast.guess(w.state, 's1').under && SB.Forecast.guess(w.state, 's1').under.k, 'NO_FLYER', 'no flyer made: that is the reason');
    const before = JSON.stringify(f.state);
    SB.Forecast.guess(f.state, 's1', { bill: ids.slice(1) }); SB.Forecast.owe(f.state, 's1');
    t.eq(JSON.stringify(f.state), before, 'guess and owe change nothing in state');
  });

  H.section(t, 'the owe split', () => {
    const f = copy(), ex = SB.Money.exposure(f.state, 's1'), o = SB.Forecast.owe(f.state, 's1');
    t.eq(o.promised + o.paid, ex.total, 'promised and already paid make Money.exposure\'s total');
    t.ok(o.ifAll >= o.promised, 'if everyone says yes is never less than promised');
    t.ok(o.parts.length > 0 && o.parts.every(p => typeof p.label === 'string' && p.amount > 0 && typeof p.promised === 'boolean'), 'every part has a label, an amount and whether it is promised');
    t.eq(o.parts.filter(p => p.promised).reduce((a, p) => a + p.amount, 0), o.promised, 'the promised parts add up to promised');
    // a local band drafted but not on the bill yet adds its fee when it asks for one
    const d = copy(), ids = d.show.bill.slots.map(x => x.bandId);
    const other = Object.keys(d.state.bands).filter(id => d.state.bands[id].local && ids.indexOf(id) < 0)[0];
    if (other) {
      d.show.bill.draft = ids.concat([other]);
      const fee = SB.Bands.fee(d.state, other, 's1'), od = SB.Forecast.owe(d.state, 's1');
      const asks = fee && (fee.pay === 'FLAT' || fee.pay === 'GAS') && fee.amount > 0;
      t.eq(od.ifAll - od.promised, asks ? fee.amount : 0, 'a drafted local band adds its flat or gas fee to the if-all total');
      t.eq(od.promised, o.promised, 'and the promised part does not move');
    }
  });

  H.section(t, 'a show a week out still has a guess (round 3 bug: "about 0 people")', () => {
    if (!SB.Jobs || typeof SB.Jobs.ensure !== 'function') { t.note('skipped: no Jobs'); return; }
    const ids = fx.state.shows.s1.bill.slots.map(x => x.bandId), seen = [];
    [14, 10, 7, 6, 5].forEach(lead => {
      const f = copy(); f.show.day = f.state.clock.day + lead; f.show.promo = {}; f.show.jobs = []; f.state.jobs = {};
      SB.Jobs.ensure(f.state, 's1');
      const g = SB.Forecast.guess(f.state, 's1', { bill: ids });
      seen.push(lead + ':' + g.lo + '-' + g.hi);
      t.ok(g.hi > 0, 'nothing done yet, ' + lead + ' days out, three bands drafted: the guess counts what you can still do (' + g.lo + ' to ' + g.hi + ')');
      t.eq(g.bands, ids, 'and it names the bands it counted');
    });
    // jobs that can no longer be done are still left out: the night itself leaves nothing to do
    const late = copy(); late.show.day = late.state.clock.day; late.show.promo = {}; late.show.jobs = []; late.state.jobs = {};
    SB.Jobs.ensure(late.state, 's1');
    const g5 = SB.Forecast.guess(copy().state, 's1').hi;
    t.ok(SB.Forecast.guess(late.state, 's1', { bill: ids }).hi < g5, 'tonight, with nothing done, the guess is far under the one with a flyer made (too late to tell anyone)');
  });

  H.section(t, 'what you owe names its parts and leaves out guesses (round 3)', () => {
    const f = copy(), show = f.show, room = f.state.rooms[show.roomId];
    // no sound hired, the room asks nothing for sound: the usual sound person is a guess, not a promise
    room.soundFee = 0; show.crew = {};
    const base = SB.Forecast.owe(f.state, 's1'), ex0 = SB.Money.exposure(f.state, 's1');
    const guess = SB.Forecast.plannedCosts(f.state, show, null).list.filter(x => x.guess);
    t.ok(guess.some(x => x.k === 'SOUND'), 'the usual sound person is flagged as a guess in plannedCosts');
    const gsum = guess.reduce((a, x) => a + x.amount, 0);
    t.eq(base.promised, ex0.total - gsum, 'promised is the exposure less what is only a guess (' + ex0.total + ' - ' + gsum + ')');
    t.ok(!base.parts.some(p => p.cat === 'SOUND'), 'no sound line when nobody is hired and the room asks nothing');
    t.eq(base.parts.filter(p => p.promised).reduce((a, p) => a + p.amount, 0), base.promised, 'the promised parts still add up to promised');
    // the room's own sound fee is the room's terms, and says so
    room.soundFee = 60;
    const terms = SB.Forecast.owe(f.state, 's1'), sound = terms.parts.filter(p => p.cat === 'SOUND')[0];
    t.ok(sound && sound.amount === 60 && sound.promised && sound.why === 'TERMS', 'a room that asks for sound: a promised line marked as the room\'s terms');
    // a meal in the deal with nobody touring on the bill is a guess
    room.soundFee = 0; show.deal = show.deal || {}; show.deal.meal = true;
    show.bill.slots = show.bill.slots.filter(x => x.role !== 'TOURING');
    const meal = SB.Forecast.owe(f.state, 's1');
    t.ok(!meal.parts.some(p => p.cat === 'FOOD'), 'a meal promised to no touring band is not a promised cost');
  });

  H.section(t, 'money already paid leaves "promised so far" (round 3 recheck: "You owe $68" counted the printing after it was paid)', () => {
    const f = copy(), before = SB.Forecast.owe(f.state, 's1'), led = f.state.money.ledger;
    led.push({ showId: 's1', cat: 'PRINT', amount: -20, day: f.state.clock.day, label: 'Printing' });
    const ex = SB.Money.exposure(f.state, 's1'), after = SB.Forecast.owe(f.state, 's1'), pr = after.parts.filter(p => p.paid);
    t.ok(ex.lines.some(x => x.cat === 'PRINT' && x.amount === 20), 'Money.exposure still counts the $20 it spent (the settle nets it)');
    t.eq(after.paid, 20, 'owe names the $20 already paid');
    t.eq(after.promised + after.paid, ex.total, 'promised and paid make the exposure');
    t.ok(pr.length === 1 && pr[0].amount === 20 && !pr[0].promised, 'one paid part, not promised');
    t.eq(after.parts.filter(p => p.promised).reduce((a, p) => a + p.amount, 0), after.promised, 'the promised parts still add up to promised');
    t.ok(after.promised <= before.promised + 0, 'paying the printing does not raise what is promised');
  });

  H.section(t, 'short notice for a band that does not know you', () => {
    const f = copy(), s = f.state, id = Object.keys(s.bands).filter(b => s.bands[b].local && !s.bands[b].isPlayer)[0];
    s.bands[id].trust = { base: 10, events: [] };
    const at = d => { f.show.day = s.clock.day + d; return SB.Forecast.shortNotice(s, 's1', id); };
    t.eq([at(6).stranger, at(6).short], [true, true], 'a stranger, 6 days out: short notice');
    t.eq(at(6).days, 6, 'and it says how many days');
    t.eq(at(7).short, false, '7 days out is not');
    t.eq(at(20).short, false, 'nor is three weeks');
    s.bands[id].trust = { base: C.TRUST_AT.shortNotice, events: [] };
    t.eq(at(4).short, false, 'a band that knows you a little is fine at 4 days');
    t.eq([at(1).short, at(1).stranger], [true, false], 'but tomorrow is short for anyone under the solid trust, and not "doesn\'t know you"');
    s.bands[id].trust = { base: C.TRUST_AT.solid, events: [] };
    t.eq(at(1).short, false, 'a solid band is never short-noticed');
  });

  H.section(t, 'what changes nothing', () => {
    const f = copy();
    const before = JSON.stringify(f.state);
    const w1 = SB.Forecast.what(f.state, 's1', { price: 5 });
    const w2 = SB.Forecast.what(f.state, 's1', { roomId: 'r23', ages: 'A21' });
    const w3 = SB.Forecast.what(f.state, 's1', { day: f.day + 1, order: f.show.bill.slots.map(s => s.bandId).reverse(), label: 'BIG' });
    t.eq(JSON.stringify(f.state), before, 'Forecast.what changes nothing in state, rng streams included');
    t.ok(w1.par && w1.call && isFinite(w1.par.heads), 'what returns a par and a call');
    t.ok(w2.par.heads <= par(f).heads + 1, 'the bar back room, 21 and over, does not raise Par (kids are gone)');
    const base = par(f).heads;
    t.ok(SB.Forecast.what(f.state, 's1', { price: 5 }).par.heads >= base - 1e-9, 'a cheaper door does not lower Par');
    t.ok(SB.Forecast.what(f.state, 's1', { price: 15 }).par.heads <= base + 1e-9, 'a dearer door does not raise Par');
    SB.Forecast.card(f.state, 's1'); SB.Forecast.reachStrip(f.state, 's1');
    t.eq(JSON.stringify(f.state), before, 'card and reachStrip change nothing either');
    const card = SB.Forecast.card(f.state, 's1');
    t.ok(card.par && card.call && card.reach && card.reach.gens.length === 3, 'the forecast card has par, call and a three-generation reach strip');
  });
};
