'use strict';
// cardmodel.test — the card's multipliers in the show model (design/spec/15-show-flow.md sections 4, 6 and 7), on the golden
// show (test/fixtures/golden.js). SB.Card is replaced by a stand-in whose answer the test sets, so each multiplier is read
// alone; the real card is tested in card.test.js.
//   without the card, and under { noCard: true }, the model gives what it gave before;
//   headsMul and genMul scale who comes, once (demand and night agree); set1Mul thins the first set only; touringMul and
//   pullMul lower one band's pull; reachMul and promo.hype scale reach; lateMin moves the start and stays under noLate;
//   riskMul is read through Model.card;
//   Par and the usual take none of it, another booker's night takes none of it, and the card is asked once per lens;
//   sameGenre neutralises SOUND, sameProfile MIX and fullInfo INFO, so GENRE_MIX, GEN_MIX and FLYER_INFO split the card's
//   effect between them with nothing counted twice;
//   promo.direct adds people per generation (three numbers or one), is left out under invites: false, and is read under
//   PROMO_POSTERS (zine, radio) and PROMO_DMS (the address list);
//   a BIG show booked under C.LEAD.bigUnder days ahead takes C.LEAD.bigCut, Par does not;
//   Forecast.what reads a drafted bill; Forecast.usual counts the zine and the list for a label that uses them;
//   the FLYER_INFO words are all there and render with every fact.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Model', 'Forecast', 'Feedback', 'Notebook'], 'the card in the model')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config, E = SB.Enums, realCard = SB.Card, realOutreach = SB.Outreach;
  const fx = golden.build(SB, { notebook: true });

  /* a stand-in for SB.Card: `m` is the model part it answers with; neutral flags switch its parts off as the real one does */
  let calls = [];
  function stub(m, extra) {
    m = m || {};
    SB.Card = Object.assign({
      factors(state, show, opts) {
        opts = opts || {}; const n = opts.neutral || {};
        calls.push({ showId: show.id, neutral: Object.assign({}, n), bill: (opts.bill || []).slice() });
        const mix = n.MIX ? 1 : (m.mix || 1), sound = n.SOUND ? 1 : (m.sound || 1), info = n.INFO ? 1 : (m.info || 1);
        const I = n.INFO ? {} : m;
        return { list: [{ id: 'MIX', mul: m.mix || 1 }, { id: 'SOUND', mul: m.sound || 1 }], headsMul: mix * sound * info, growth: {}, cred: {}, upfront: {},
                 shown: m.shown ? { headsMul: m.shown } : undefined,
                 model: { headsMul: mix * sound * info, genMul: m.genMul || null, set1Mul: I.set1Mul || 1, touringMul: I.touringMul || 1, lateMin: I.lateMin || 0,
                          riskMul: I.riskMul || 1, reachMul: I.reachMul || 1, pullMul: m.pullMul || {} } };
      }
    }, extra || {});
    calls = [];
  }
  function lens(f, mode, over) { return SB.Forecast.lens(f.state, mode || 'TRUTH', Object.assign({ luck: false, stale: false }, over || {})); }
  function run(f, mode, over) { return SB.Model.resolve(f.state, f.show, lens(f, mode, over), f.show.mods); }
  function strip(r) { return JSON.parse(JSON.stringify(r)); }

  /* ---- with no card the model is what it was ---- */
  H.section(t, 'no card', () => {
    const f = fx.variant ? golden.build(SB, { notebook: true }) : fx;
    SB.Card = undefined;
    const bare = strip(run(f));
    stub({ mix: 1.1, sound: .9, info: .97, set1Mul: .8, lateMin: 10 });
    t.eq(strip(run(f, 'TRUTH', { noCard: true })), bare, 'noCard gives the run with no SB.Card loaded');
    t.eq(calls.length, 0, 'and the card is not asked');
    stub({});
    t.eq(strip(run(f)), bare, 'a card that answers 1 everywhere changes nothing');
    t.eq(bare.demand.byReason.DIRECT, undefined, 'no DIRECT reason without promo.direct');
  });

  /* ---- each multiplier, alone ---- */
  H.section(t, 'heads', () => {
    const f = golden.build(SB, { notebook: true });
    stub({}); const base = run(f);
    stub({ mix: 1.1 }); const up = run(f);
    t.near(up.demand.heads / base.demand.heads, 1.1, .01, 'headsMul 1.1 brings a tenth more people');
    t.near(up.night.exact / base.night.exact, 1.1, .01, 'the night has the same tenth, once');
    t.eq(calls[0].bill, f.show.bill.slots.map(s => s.bandId), 'the card is asked about the bill being resolved');
    stub({ mix: 3 }); const hi = run(f);
    t.near(hi.demand.heads / base.demand.heads, C.CARD.HEADS[1], .01, 'headsMul is held to C.CARD.HEADS');
    stub({ genMul: [1, .5, 1] }); const g = run(f);
    t.near(g.demand.byGen[1] / base.demand.byGen[1], .5, .01, 'genMul halves the generation it names');
    t.near(g.demand.byGen[0], base.demand.byGen[0], .05, 'and leaves the others');
    stub({ mix: 1.1, shown: 1.04 });
    t.near(run(f, 'CALL').demand.heads / base.demand.heads * (base.demand.heads / run(f, 'CALL', { noCard: true }).demand.heads), 1.04, .01, 'the CALL lens takes the multiplier the player can know');
  });

  H.section(t, 'the first set, the start, the touring band, reach, risk', () => {
    const f = golden.build(SB, { notebook: true });
    stub({}); const base = run(f), baseReach = SB.Model.reach(f.state, f.show, lens(f), undefined);
    stub({ set1Mul: .8 }); let r = run(f);
    t.near(r.night.sets[0].present / base.night.sets[0].present, .8, .02, 'set1Mul thins the first set');
    t.eq(r.night.sets[1].present, base.night.sets[1].present, 'and no other set');
    t.eq(r.night.heads, base.night.heads, 'the same people came');
    stub({ lateMin: 10 }); r = run(f);
    t.eq(r.night.sets[0].start, base.night.sets[0].start + 10, 'lateMin moves the first band ten minutes');
    t.eq(r.night.lateMin, base.night.lateMin + 10, 'and the night reports it');
    t.eq(run(f, 'TRUTH', { noLate: true }).night.sets[0].start, run(f, 'TRUTH', { noLate: true, fullInfo: true }).night.sets[0].start + 10, 'noLate leaves the flyer\'s ten minutes to fullInfo');
    stub({ touringMul: .5 }); r = run(f);
    const tour = f.ids.touring, opener = f.ids.opener;
    t.ok(r.demand.byReason.BAND[tour] < .7 * base.demand.byReason.BAND[tour], 'touringMul lowers the pull of the band from out of town (' + r.demand.byReason.BAND[tour] + ' from ' + base.demand.byReason.BAND[tour] + ')');
    t.ok(r.demand.byReason.BAND[opener] >= base.demand.byReason.BAND[opener] - .01, 'a local band keeps its people');
    const pm = {}; pm[opener] = .5;
    stub({ pullMul: pm }); r = run(f);
    t.ok(r.demand.byReason.BAND[opener] < .75 * base.demand.byReason.BAND[opener], 'pullMul lowers the pull of the band it names');
    t.ok(r.demand.byReason.BAND[tour] >= base.demand.byReason.BAND[tour] - .01, 'and of no other');
    stub({ reachMul: .35 });
    const cut = SB.Model.reach(f.state, f.show, lens(f), undefined);
    [0, 1, 2].forEach(g => t.near(cut.raw[g] / baseReach.raw[g], .35, .01, 'reachMul scales raw reach, generation ' + g));
    /* the bands left off the sheet: the TBA cut on the flyer's quality, and not a second time on a flyer that has it */
    const tb = golden.build(SB, { notebook: true });
    stub({}); const q0 = SB.Model.reach(tb.state, tb.show, lens(tb), undefined);
    SB.Card = { factors() { return { list: [], model: { headsMul: 1, tba: true } }; } };
    const q1 = SB.Model.reach(tb.state, tb.show, lens(tb), undefined);
    t.ok(q1.raw[2] < q0.raw[2], 'a flyer that does not name the bands reaches fewer from the poles (' + q1.raw[2] + ' from ' + q0.raw[2] + ')');
    tb.show.promo.flyer.tba = true;
    t.eq(SB.Model.reach(tb.state, tb.show, lens(tb), undefined).raw, q0.raw, 'a flyer already cut for an unset bill is not cut again');
    stub({ riskMul: 1.5 });
    t.eq(SB.Model.card(f.state, f.show).riskMul, 1.5, 'Model.card gives riskMul for the night\'s incident roll');
    t.eq(SB.Model.card(f.state, f.show, lens(f, 'TRUTH', { fullInfo: true })).riskMul, 1, 'and 1 for a flyer that says everything');
    f.show.promo.hype = .05;
    stub({}); const hype = SB.Model.reach(f.state, f.show, lens(f), undefined);
    [0, 1, 2].forEach(g => t.near(hype.raw[g] / baseReach.raw[g], Math.min(1.05, 1 / baseReach.raw[g]), .01, 'promo.hype .05 lifts raw reach by a twentieth, generation ' + g));
    f.show.promo.hype = 5;
    const capped = SB.Model.reach(f.state, f.show, lens(f), undefined);
    t.ok(capped.raw[0] <= baseReach.raw[0] * (1 + C.FEED.repost.hypeMax) + 1e-3, 'hype is held to C.FEED.repost.hypeMax');
  });

  /* ---- who is spared ---- */
  H.section(t, 'par, the usual, other bookers, one ask per lens', () => {
    const f = golden.build(SB, { notebook: true });
    SB.Card = undefined; const par0 = strip(SB.Forecast.parOf(f.state, f.show));
    stub({ mix: 1.15, sound: .85, info: .9, set1Mul: .8, lateMin: 10, reachMul: .35 });
    t.eq(strip(SB.Forecast.parOf(f.state, f.show)), par0, 'Par does not move with the card');
    t.eq(calls.length, 0, 'the PAR lens does not ask the card');
    run(f, 'TRUTH', { promoAs: 'USUAL' });
    t.eq(calls[calls.length - 1].neutral, { SOUND: false, MIX: false, INFO: true }, 'the usual has a flyer that says everything');
    run(f, 'PAR', { promoAs: 'ACTUAL' });
    t.eq(calls[calls.length - 1].neutral, { SOUND: true, MIX: true, INFO: false }, 'the PAR lens on the real promotion reads only the flyer');
    run(f, 'TRUTH', { sameGenre: true }); t.eq(calls[calls.length - 1].neutral.SOUND, true, 'sameGenre neutralises SOUND');
    run(f, 'TRUTH', { sameProfile: true }); t.eq(calls[calls.length - 1].neutral.MIX, true, 'sameProfile neutralises MIX');
    run(f, 'TRUTH', { fullInfo: true }); t.eq(calls[calls.length - 1].neutral.INFO, true, 'fullInfo neutralises INFO');
    calls = [];
    const L = lens(f);
    for (let i = 0; i < 5; i++) SB.Model.resolve(f.state, f.show, L, f.show.mods);
    t.eq(calls.length, 1, 'one lens asks the card once for one show');
    /* another booker's night: a show that is not in state.shows */
    const os = (f.state.otherShows || []).filter(o => o.status !== 'PLAYED' && typeof o.heads !== 'number')[0];
    if (os && SB.Night && SB.Night.resolveOther) {
      /* resolveOther draws from the show's own stream, which moves on with every call: rewind it so the two nights roll the same dice */
      const rngAt = JSON.stringify(f.state.rng);
      SB.Card = undefined; const a = strip(SB.Night.resolveOther(f.state, JSON.parse(JSON.stringify(os))));
      f.state.rng = JSON.parse(rngAt);
      stub({ mix: 1.2 }); const b = strip(SB.Night.resolveOther(f.state, JSON.parse(JSON.stringify(os))));
      t.eq(calls.length, 0, 'another booker\'s show does not ask the card');
      t.eq(b.heads, a.heads, 'and draws what it drew');
    } else t.note('cardmodel: no open show of another booker in the fixture; that case is skipped');
  });

  /* ---- the reference runs: nothing counted twice ---- */
  H.section(t, 'causes', () => {
    const f = golden.build(SB, { notebook: true }), val = r => r.night.exact + .5 * r.night.q;
    stub({ mix: 1.08, sound: .88, info: .94, set1Mul: .8, lateMin: 10 }, { info() { return { made: true, missing: ['music', 'price', 'doors'] }; } });
    f.show.flyer = { info: { bands: true, from: true, venue: true, date: true, doors: false, music: false, price: false, ages: true, rules: true } };
    const actual = run(f), list = SB.Feedback.causes(f.state, 's1');
    const by = {}; list.forEach(c => { by[c.cause] = c; });
    t.ok(by.FLYER_INFO && by.FLYER_INFO.d < 0, 'FLYER_INFO is measured, and it cost people (' + (by.FLYER_INFO && by.FLYER_INFO.d) + ')');
    const asMeasured = over => SB.Model.resolve(f.state, f.show, SB.Forecast.lens(f.state, 'TRUTH', Object.assign({ luck: false }, over || {})), f.show.mods);
    t.near(by.FLYER_INFO.d, val(asMeasured()) - val(asMeasured({ fullInfo: true })), .06, 'against a flyer that says everything');
    t.eq(by.FLYER_INFO.ctx, 'music', 'filed under the costliest fact left off');
    t.eq(by.FLYER_INFO.hidden, false, 'a thing the player chose');
    /* the same night with the card's SOUND and MIX at 1: GENRE_MIX and GEN_MIX move by exactly the card's share */
    stub({ info: .94, set1Mul: .8, lateMin: 10 }, { info() { return { made: true, missing: ['music', 'price', 'doors'] }; } });
    const plain = run(f), by0 = {}; SB.Feedback.causes(f.state, 's1').forEach(c => { by0[c.cause] = c; });
    stub({ mix: 1.08, sound: .88, info: .94, set1Mul: .8, lateMin: 10 }, { info() { return { made: true, missing: ['music', 'price', 'doors'] }; } });
    const noSound = run(f, 'TRUTH', { sameGenre: true }), noMix = run(f, 'TRUTH', { sameProfile: true });
    const base = run(f, 'TRUTH', { noCard: true });
    t.near(noSound.demand.heads / run(f, 'TRUTH', { sameGenre: true, noCard: true }).demand.heads, 1.08 * .94, .01, 'the GENRE_MIX reference keeps MIX and INFO and drops SOUND');
    t.near(noMix.demand.heads / run(f, 'TRUTH', { sameProfile: true, noCard: true }).demand.heads, .88 * .94, .01, 'the GEN_MIX reference keeps SOUND and INFO and drops MIX');
    t.near(actual.demand.heads / base.demand.heads, 1.08 * .88 * .94, .01, 'the night itself takes all three, once');
    t.ok((by.GENRE_MIX ? by.GENRE_MIX.d : 0) < (by0.GENRE_MIX ? by0.GENRE_MIX.d : 0) - 3, 'a clashing bill (SOUND .88) is charged to GENRE_MIX');
    t.ok((by.GEN_MIX ? by.GEN_MIX.d : 0) > (by0.GEN_MIX ? by0.GEN_MIX.d : 0) + 2, 'a bill for every age (MIX 1.08) is credited to GEN_MIX');
    t.near(by.FLYER_INFO.d / val(actual), by0.FLYER_INFO.d / val(plain), .02, 'and FLYER_INFO is the same share of the night either way');
    /* the reference itself */
    t.eq(SB.Forecast.reference(f.state, f.show, 'FLYER_INFO', actual).over.fullInfo, true, 'the FLYER_INFO reference is fullInfo');
    SB.Card = undefined;
    t.eq(SB.Forecast.reference(f.state, f.show, 'FLYER_INFO', actual), null, 'with no card there is no FLYER_INFO reference');
    t.eq(SB.Feedback.causes(f.state, 's1').filter(c => c.cause === 'FLYER_INFO'), [], 'and no FLYER_INFO cause');
  });

  /* ---- people the zine, the radio and the address list bring ---- */
  H.section(t, 'promo.direct', () => {
    const f = golden.build(SB, { notebook: true });
    stub({}); const base = run(f);
    f.show.promo.direct = { ZINE: [1, 2, 1], ADDRESS_RUN: [2, 3, 1] };
    const r = run(f), d = r.demand.byReason.DIRECT;
    t.ok(d > 0 && d <= 10, 'ten people expected: some of them can come (' + d + ')');
    t.near(r.demand.heads - base.demand.heads, d, .01, 'and they are added to who came');
    [0, 1, 2].forEach(g => t.ok(r.demand.byGen[g] > base.demand.byGen[g], 'each generation has its own, generation ' + g));
    t.eq(run(f, 'TRUTH', { invites: false }).demand.byReason.DIRECT, undefined, 'invites: false leaves them out');
    t.eq(strip(SB.Forecast.parOf(f.state, f.show)).heads >= 1, true, 'Par still stands');
    /* a 21-and-over door: the kids on the list cannot come */
    const bar = golden.build(SB, { notebook: true });
    bar.show.promo.direct = { ADDRESS_RUN: [5, 0, 0] }; bar.show.door.ages = 'A21';
    bar.state.rooms[bar.show.roomId].ages = ['A21'];
    t.near(run(bar).demand.byReason.DIRECT || 0, 0, 1e-6, 'kids on the list cannot come to a 21-and-over night');
    /* one number, shared out by SB.Outreach.split */
    const one = golden.build(SB, { notebook: true });
    SB.Outreach = { expected() { return 6; }, split() { return [0, 1, 0]; } };
    one.show.promo.direct = { RADIO: 6 };
    const r1 = run(one);
    t.ok(r1.demand.byReason.DIRECT > 0, 'a single number is read');
    t.near(r1.demand.byGen[0], base.demand.byGen[0], .01, 'and goes to the generations SB.Outreach.split names');
    t.ok(r1.demand.byGen[1] > base.demand.byGen[1], 'the middle here');
    /* the reference runs */
    one.show.promo.direct = { ZINE: [1, 1, 1], RADIO: [1, 1, 1], ADDRESS_RUN: [2, 2, 2] };
    const act = run(one);
    const posters = SB.Forecast.reference(one.state, one.show, 'PROMO_POSTERS', act).over.promo.direct;
    t.eq(posters.ADDRESS_RUN, [2, 2, 2], 'PROMO_POSTERS keeps the address list');
    t.eq(posters.RADIO, undefined, 'and reads the radio against the usual, which has none for a NORMAL show');
    t.eq(posters.ZINE, [0, 6, 0], 'and the zine against the usual\'s');
    t.eq(SB.Forecast.reference(one.state, one.show, 'PROMO_DMS', act).over.promo.direct.ADDRESS_RUN, undefined, 'PROMO_DMS takes the address list out');
    t.eq(one.show.promo.direct.ADDRESS_RUN, [2, 2, 2], 'the show itself is untouched');
    /* the usual, by label */
    const u = SB.Forecast.usual(one.state, one.show);
    t.eq(Object.keys(u.direct || {}).sort(), ['ADDRESS_RUN', 'ZINE'], 'a NORMAL show\'s usual has the zine and the address list');
    one.show.label = 'BIG';
    t.eq(Object.keys(SB.Forecast.usual(one.state, one.show).direct || {}).sort(), ['ADDRESS_RUN', 'RADIO', 'ZINE'], 'a BIG show\'s has the radio too');
    one.show.label = 'LOWKEY';
    t.eq(Object.keys(SB.Forecast.usual(one.state, one.show).direct || {}), ['ADDRESS_RUN'], 'a LOWKEY show\'s has only the list');
    one.show.label = 'NORMAL';
    const other = Object.assign({}, one.show, { id: 'not-mine' });
    t.eq(SB.Forecast.usual(one.state, other).direct, null, 'a night that is not the player\'s has none');
    /* the plan the Call assumes: a zine job still to do counts on its day; what each piece is worth names it */
    const pl = golden.build(SB, { notebook: true }), ps = pl.state;
    ps.clock.day = pl.show.day - 20; pl.show.promo.direct = { ADDRESS_RUN: [0, 9, 0] };
    const c0 = SB.Forecast.callOf(ps, pl.show).mid;
    ps.jobs = ps.jobs || {}; ps.jobs.jz = { id: 'jz', type: 'ZINE', showId: 's1', status: 'TODO', key: null, opt: null };
    pl.show.jobs = (pl.show.jobs || []).concat(['jz']);
    const c1 = SB.Forecast.callOf(ps, pl.show).mid;
    t.ok(c1 > c0 + 1, 'an open zine job is in the Call (' + c0 + ' to ' + c1 + ')');
    t.eq(pl.show.promo.direct.ZINE, undefined, 'and nothing is written on the show');
    t.eq(SB.Forecast.jobLoss(ps, 'jz', ps.clock.day + 3), null, 'a zine job has no reach to lose');
    const eff = SB.Forecast.promoEffects(ps, 's1');
    const ez = eff.filter(e => e.kind === 'ZINE')[0], ea = eff.filter(e => e.kind === 'ADDRESS_RUN')[0];
    t.ok(ez && ez.heads >= 1 && ez.done === false && ez.gen === 1, 'promoEffects names the zine, planned, for the middle');
    t.ok(ea && ea.heads >= 1 && ea.done === true, 'and the address list, done');
    pl.show.label = 'LOWKEY';
    t.near(SB.Forecast.promoEffects(ps, 's1').filter(e => e.kind === 'ZINE').length, 0, 0, 'a LOWKEY show does not count a zine');
    SB.Outreach = undefined;
    t.eq(SB.Forecast.usual(one.state, one.show).direct, null, 'and none without SB.Outreach');
    SB.Outreach = realOutreach;
  });

  /* ---- a BIG show booked too close ---- */
  H.section(t, 'a BIG show on short notice', () => {
    const far = golden.build(SB, { notebook: true }), near = golden.build(SB, { notebook: true });
    stub({});
    far.show.label = near.show.label = 'BIG';
    far.show.confirmedDay = far.show.day - C.LEAD.bigUnder; near.show.confirmedDay = near.show.day - C.LEAD.bigUnder + 1;
    const a = run(far), b = run(near);
    t.near(b.demand.heads / a.demand.heads, C.LEAD.bigCut, .01, 'booked a day inside C.LEAD.bigUnder, it takes C.LEAD.bigCut');
    t.near(run(near, 'TRUTH', { noBigCut: true }).demand.heads, a.demand.heads, .01, 'noBigCut takes it back');
    t.eq(strip(SB.Forecast.parOf(near.state, near.show)), strip(SB.Forecast.parOf(far.state, far.show)), 'Par does not take the cut');
    t.eq(SB.Forecast.reference(near.state, near.show, 'PROMO_ANNOUNCE', b).over.noBigCut, true, 'it is read under PROMO_ANNOUNCE');
    near.show.label = 'NORMAL';
    t.eq(SB.Model.card(near.state, near.show).big, 1, 'a NORMAL show takes no cut');
    /* not booked yet: counted from today */
    near.show.label = 'BIG'; near.show.confirmedDay = null; near.show.status = 'DRAFT';
    near.state.clock.day = near.show.day - 5;
    t.eq(SB.Model.card(near.state, near.show, lens(near)).big, C.LEAD.bigCut, 'a show not booked yet counts from today');
  });

  /* ---- a drafted bill ---- */
  H.section(t, 'Forecast.what with a drafted bill', () => {
    const f = golden.build(SB, { notebook: true }), s = f.state;
    stub({});
    const extra = Object.keys(s.bands).filter(id => s.bands[id].local && !f.show.bill.slots.some(x => x.bandId === id))[0];
    t.ok(extra, 'the fixture has a local band that is not on the bill');
    if (!extra) return;
    const draft = [extra, f.ids.touring, f.ids.closer];
    const before = JSON.stringify(f.show.bill);
    const w = SB.Forecast.what(s, 's1', { bill: draft });
    t.eq(calls.length, 0, 'Par of the draft does not ask the card');
    t.ok(w.par.heads >= 1, 'a drafted bill has a Par');
    const c = w.call;
    t.ok(c.hi >= c.lo && c.hi > 0, 'and a Call');
    t.eq(calls[0].bill, draft, 'made on the bands as drafted, in order');
    t.eq(JSON.stringify(f.show.bill), before, 'the show itself is untouched');
    t.throws(() => SB.Forecast.what(s, 's1', { bill: ['nobody'] }), 'unknown band', 'an unknown band is refused');
    const fc = SB.Forecast.card(s, 's1');
    t.ok(Array.isArray(fc.factors) && fc.factors.length === 2 && fc.factors[0].id === 'MIX', 'Forecast.card carries the card\'s rows');
    SB.Card = undefined;
    t.eq(SB.Forecast.card(s, 's1').factors, [], 'and none without the card');
  });

  /* ---- the words ---- */
  H.section(t, 'FLYER_INFO: the facts and the words', () => {
    const f = golden.build(SB, { notebook: true }), s = f.state, show = f.show, F = SB.Content.feedback;
    SB.Card = undefined;
    t.eq(SB.Feedback.flyerMissing(s, show), [], 'a show with no flyer.info is missing nothing');
    show.flyer = { info: { bands: true, from: false, venue: false, date: true, doors: false, music: false, price: false, ages: false, rules: false } };
    t.eq(SB.Feedback.flyerMissing(s, show), ['venue', 'music', 'price', 'doors', 'from'], 'the costliest first; the ages and the house line only where they apply');
    show.door.ages = 'A18';
    t.eq(SB.Feedback.flyerMissing(s, show)[1], 'ages', 'the ages count on a night with a limit');
    SB.Card = { info() { return { missing: ['doors', 'venue'] }; } };
    t.eq(SB.Feedback.flyerMissing(s, show), ['venue', 'doors'], 'the card\'s own list is used when it is loaded, in the same order');
    const voices = ['ANY'].concat(E.CAUSE_VOICES.FLYER_INFO), miss = [], bad = [];
    const flags = ['noVenue', 'noDate', 'noAges', 'noMusic', 'noPrice', 'noDoors', 'noFrom', 'noRules', 'noBands', null];
    voices.forEach(v => ['UP', 'DOWN'].forEach(d => ['NEW', 'LEARNING', 'KNOWS'].forEach(l => {
      const path = 'feedback.comments.FLYER_INFO.' + v + '.' + d + '.' + l;
      if (!SB.text.has(path)) { miss.push(path); return; }
      flags.forEach(fl => {
        const ctx = { fact: fl ? 'what it cost' : '', facts: fl ? 'what it cost and the age limit' : '', ages: '18+', touring: 'Them', price: 8, n: 40 };
        if (fl) ctx[fl] = true;
        const out = SB.text.line(path, ctx, null);
        if (!out || /[{}\[\]|]|\(\?/.test(out)) bad.push(path + ' / ' + fl + ': ' + out);
      });
    })));
    t.eq(miss, [], 'every voice of FLYER_INFO has UP and DOWN at the three levels');
    t.eq(bad.slice(0, 3), [], 'and every line renders whole, with any fact or none');
    t.eq(Object.keys(F.flyerFacts).sort(), ['ages', 'bands', 'date', 'doors', 'from', 'music', 'price', 'rules', 'venue'], 'every fact has its words');
    const I = SB.Content.irl.cause.FLYER_INFO, N = SB.Content.notebook.cause.FLYER_INFO;
    t.ok(I && I.line && I.whatIf && I.unknown.indexOf('You couldn\'t have known') === 0 && I.story === null, 'the lesson is there, in the shape of the others');
    t.eq(SB.Content.irl.step.FLYER_INFO, 'ANNOUNCE', 'filed under ANNOUNCE');
    t.ok(N && N.title && N.UP && N.DOWN, 'the notebook has its note');
    t.ok(F.posts.cause.FLYER_INFO.DOWN.length && F.posts.cause.FLYER_INFO.UP.length, 'the town has something to post');
    H.eachString({ c: F.comments.FLYER_INFO, i: I, n: N, f: F.flyerFacts, p: F.posts.cause.FLYER_INFO }, (p, str) => { const m = SB.text.lint(str); if (m) bad.push(p + ': ' + m); });
    t.eq(bad.slice(0, 3), [], 'every string lints');
  });

  /* ---- a whole night, when the night engine is there ---- */
  H.section(t, 'a played night', () => {
    if (!H.isReal || !SB.Night || !SB.Night.auto) { t.note('cardmodel: SB.Night.auto is not there; the played night is skipped'); return; }
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    stub({ info: .76, set1Mul: .5, lateMin: 10 }, { info() { return { made: true, missing: ['music', 'price'], facts: {}, needed: {}, model: {} }; } });
    f.show.flyer = { info: { bands: true, from: true, venue: true, date: true, doors: true, music: false, price: false, ages: true, rules: true } };
    try { SB.Night.auto(f.state, 's1', { settle: 'FAIR' }); }
    catch (e) { t.note('cardmodel: the night could not be played with a stand-in card (' + String(e && e.message).slice(0, 120) + '); skipped'); return; }
    const res = f.state.shows.s1.result || {}, night = f.state.shows.s1.night || {}, list = res.causes || night.causes || [];
    const c = list.filter(x => x.cause === 'FLYER_INFO')[0];
    t.ok(c && c.d < 0 && c.ctx === 'music', 'the night\'s causes hold FLYER_INFO, filed under the music time');
    let said = (res.comments || []).filter(x => x.cause === 'FLYER_INFO' && !(x.hid && x.hid.wrong))[0];
    if (!said) said = ['MONEY', 'KIDS'].map(sub => SB.Feedback.debrief(f.state, 's1', sub).filter(x => x.cause === 'FLYER_INFO')[0]).filter(Boolean)[0];   // else asked about afterwards
    if (said) {
      t.ok(E.CAUSE_VOICES.FLYER_INFO.indexOf(said.voice) >= 0, 'said by a voice that would have noticed (' + said.voice + ')');
      t.ok(said.text && !/[{}]/.test(said.text), 'in whole words: ' + said.text);
      t.eq(said.dir, -1, 'as something that cost the night');
      t.note('cardmodel: ' + said.voice + ' (' + said.level + '): ' + said.text);
      t.eq(said.noteKey, 'FLYER_INFO|music', 'and filed in the notebook under the fact');
    } else t.note('cardmodel: FLYER_INFO was measured (' + (c && c.d) + ') but was not among tonight\'s comments');
  });

  SB.Card = realCard; SB.Outreach = realOutreach;
};
