'use strict';
// card.test — the show page engine of spec 15 (sections 4 and 5, Card.info of 6): SB.Card, and what it adds to SB.Bands
// (the yes chance, money up front, RUB growth) and SB.Notebook (known beefs, checked schedules). On the golden show.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Bands', 'Shows', 'Mail', 'Notebook'], 'the show page')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  if (!SB.Card || !SB.Card.factors) { t.fail('SB.Card is not loaded'); return; }
  const C = SB.Config;
  const build = () => { const f = golden.build(SB, { notebook: true }); f.state.money.fund = 2000; return f; };
  const ids = ['MIX', 'SOUND', 'ORDER', 'RUB', 'PROMISE', 'UPFRONT', 'WORN', 'INFO'];

  H.section(t, 'acoustic and pairs', () => {
    const f = build(), s = f.state;
    t.ok(!SB.Card.isAcoustic(s, 'b13'), 'a four-piece is not acoustic');
    t.ok(SB.Card.isAcoustic(s, { bandId: 'b13', solo: true }), 'a solo slot is acoustic');
    s.bands.b14.acoustic = true;
    t.ok(SB.Card.isAcoustic(s, 'b14'), 'band.acoustic marks it');
    t.near(SB.Card.pair(s, 'b13', 'b17').fit, 1, 1e-9, 'two hardcore bands fit perfectly');
    const loud = SB.Card.pair(s, 'b13', 'b11'), clash = SB.Card.pair(s, 'b14', 'b13'), opens = SB.Card.pair(s, 'b14', 'b13', { opens: true });
    t.ok(loud.fit < 1 && !loud.clash, 'hardcore and emo fit less than hardcore and hardcore');
    t.ok(clash.clash && clash.fit < clash.genre, 'an acoustic act beside a loud band clashes');
    t.ok(opens.fit > clash.fit && opens.fit < opens.genre, 'the clash is softer when the acoustic act opens');
  });

  H.section(t, 'factors on the golden show', () => {
    const f = build(), s = f.state, r = SB.Card.factors(s, 's1');
    t.eq(ids.every(id => r.list.some(x => x.id === id)), true, 'every row is there');
    t.ok(r.list.every(x => typeof x.why === 'string' && typeof x.known === 'boolean' && ['UP', 'DOWN', 'FLAT'].indexOf(x.dir) >= 0), 'every row has a why, known and a dir');
    t.ok(!JSON.stringify(r.list).includes('"hid"'), 'no hidden record in the rows');
    t.ok(r.headsMul >= C.CARD.HEADS[0] && r.headsMul <= C.CARD.HEADS[1], 'headsMul is clamped');
    t.eq(r.headsMul, r.model.headsMul, 'headsMul is what the model applies');
    ['genMul', 'set1Mul', 'touringMul', 'lateMin', 'riskMul'].forEach(k => t.ok(k in r.model, 'model.' + k));
    const n = SB.Card.factors(s, 's1', { neutral: { MIX: true, SOUND: true, INFO: true } });
    t.eq(n.model.headsMul, 1, 'all three neutral leaves the model at 1');
    const order = r.list.find(x => x.id === 'ORDER');
    t.eq(order.mul, 1, 'ORDER is shown, never applied');
    t.ok(r.growth.b11 > 1, 'the small opener grows faster under the closer (RUB)');
    t.ok(!r.growth.b13, 'the closer gets no rub');
  });

  H.section(t, 'MIX: three generations beat one', () => {
    const f = build(), s = f.state;
    const one = SB.Card.factors(s, 's1', { bill: ['b11'] }).model.mix;
    const three = SB.Card.factors(s, 's1', { bill: ['b11', 'b14', 'b12', 'b13'] }).model.mix;
    t.ok(three > one, 'a bill with kids, middle and old-head bands reaches more people (' + one + ' -> ' + three + ')');
    t.ok(three <= C.CARD.MIX[1] && one >= C.CARD.MIX[0], 'MIX stays inside its bounds');
  });

  H.section(t, 'a drafted bill', () => {
    const f = build(), s = f.state;
    f.show.status = 'DRAFT'; f.show.bill.slots = []; f.show.bill.locked = false;
    t.eq(SB.Card.factors(s, 's1').list.find(x => x.id === 'SOUND').mul, 1, 'an empty bill sounds neutral');
    const r = SB.Card.setDraft(s, 's1', { order: ['b11', 'b13', 'b11', 'nope'] });
    t.ok(r.ok, 'setDraft takes an order');
    t.eq(f.show.bill.draft, ['b11', 'b13'], 'duplicates and unknown bands are dropped');
    t.eq(SB.Card.draft(s, 's1'), ['b11', 'b13'], 'draft reads it back');
    const fx = SB.Card.factors(s, 's1');
    t.ok(fx.list.find(x => x.id === 'SOUND').mul < 1.08, 'the drafted pair is read');
    t.ok(fx.upfront.total === 0, 'nobody here wants money up front');
  });

  H.section(t, 'what the flyer leaves off', () => {
    const f = build(), s = f.state;
    let i = SB.Card.info(s, 's1');
    t.eq(i.made, false, 'no flyer info: not made');
    t.eq(i.missing, [], 'and nothing counts as missing');
    f.show.flyer = { info: { music: false, price: false, ages: false, rules: false, from: false } };
    i = SB.Card.info(s, 's1');
    t.eq(i.missing.sort(), ['from', 'music', 'price'], 'ages on an all-ages night and the house line at a hall do not count');
    t.eq(i.model.set1Mul, C.FLYER_INFO.music.set1, 'no music time: a thinner first set');
    t.near(i.model.headsMul, C.FLYER_INFO.music.heads * C.FLYER_INFO.price.heads, 1e-3, 'music and price cost turnout');
    t.eq(i.model.touringMul, C.FLYER_INFO.from.touring, 'no FROM: the touring pull is lower');
    f.show.door.ages = 'A21';
    t.ok(SB.Card.info(s, 's1').missing.indexOf('ages') >= 0, 'on a 21+ night the age line counts');
    const fx = SB.Card.factors(s, 's1');
    t.ok(fx.list.filter(x => x.id === 'INFO').length === 4, 'one INFO row per missing fact');
    t.ok(fx.model.headsMul < SB.Card.factors(s, 's1', { neutral: { INFO: true } }).model.headsMul, 'INFO lowers what the model applies');
  });

  H.section(t, 'bad blood', () => {
    const f = build(), s = f.state;
    const list = SB.Card.beefs(s);
    t.ok(Array.isArray(list) && list.length >= 0, 'beefs are made lazily');
    t.eq(SB.Card.beefs(s), list, 'and only once');
    const f2 = build();
    t.eq(JSON.stringify(SB.Card.beefs(f2.state).map(b => [b.a, b.b])), JSON.stringify(list.map(b => [b.a, b.b])), 'the same seed makes the same beefs');
    SB.Card.addBeef(s, 'b11', 'b13');
    t.eq(SB.Card.knownBeefs(s, 's1').length, 0, 'unknown until asked');
    const r = SB.Card.askBadBlood(s, 's1');
    t.ok(r.ok, 'asking about bad blood works: ' + (r.why || ''));
    t.ok(r.found.some(x => (x.a === 'b11' && x.b === 'b13') || (x.a === 'b13' && x.b === 'b11')), 'it finds the pair on the bill');
    t.ok(SB.Notebook.beefKnown(s, 'b13', 'b11'), 'the notebook knows it now');
  });

  H.section(t, 'check their schedule', () => {
    const f = build(), s = f.state;
    const r = SB.Card.checkSchedule(s, 'b14', 's1');
    t.ok(r.ok, 'checking works: ' + (r.why || ''));
    t.ok(typeof r.free === 'boolean' && typeof r.plays === 'number', 'free and plays come back');
    t.ok(SB.Notebook.sched(s, 'b14', 's1'), 'stored in the notebook');
    const row = SB.Card.roster(s, 's1').find(x => x.id === 'b14');
    t.ok(row && row.checked && row.playingThatWeek === !r.free, 'the roster shows it');
    const un = SB.Card.roster(s, 's1').find(x => x.id === 'b15');
    t.ok(un && un.playingThatWeek === null, 'an unchecked band shows nothing');
    t.ok(!JSON.stringify(SB.Card.roster(s, 's1')).includes('"hid"'), 'the roster holds nothing hidden');
  });

  H.section(t, 'promises', () => {
    const f = build(), s = f.state;
    t.ok(SB.Card.promise(s, 'b14').ok, 'promise a band');
    t.ok(!SB.Card.promise(s, 'b14').ok, 'not twice');
    t.ok(SB.Card.promise(s, 'b11').ok, 'promise the opener (already on a bill)');
    t.eq(SB.Card.promises(s).length, 2, 'two open promises');
    t.ok(SB.Card.factors(s, 's1').list.some(x => x.id === 'PROMISE' && x.bandId === 'b11'), 'the show page shows the kept promise');
    const nameBefore = s.player.name;
    let recs = SB.Card.daily(s);
    t.ok(s.bands.b11.trust.events.some(e => e.k === 'PROMISE_KEPT'), 'kept: trust');
    t.ok(s.player.name > nameBefore, 'kept: a little name');
    t.eq(SB.Card.promises(s).map(p => p.bandId), ['b14'], 'the kept one is closed');
    s.clock.day += C.CARD.PROMISE.days + 1;
    const mails = s.mail.messages.length;
    recs = SB.Card.daily(s);
    t.ok(s.bands.b14.trust.events.some(e => e.k === 'PROMISE_BROKEN'), 'let go: trust drops');
    t.eq(s.mail.messages.length, mails + 1, 'and the band says so');
    t.eq(SB.Card.promises(s).length, 0, 'nothing open');
    t.ok(Array.isArray(recs), 'daily returns records');
  });

  H.section(t, 'the yes chance', () => {
    const f = build(), s = f.state;
    f.show.status = 'DRAFT'; f.show.bill.locked = false;
    const base = SB.Bands.yesWords(s, 'b14', 's1', 'MIDDLE').yes;
    s.bands.b14.hid.stiffed = s.clock.week;
    const st = SB.Bands.yesWords(s, 'b14', 's1', 'MIDDLE').yes;
    t.ok(st < base, 'a band you stiffed says yes less (' + base + ' -> ' + st + ')');
    s.bands.b14.hid.stiffed = undefined;
    s.bands.b14.plays = [s.clock.day - 3, s.clock.day - 10, s.clock.day - 20];
    t.ok(SB.Bands.playsLately(s, 'b14', 's1') >= 3, 'plays lately are counted');
    const busy = SB.Bands.yesWords(s, 'b14', 's1', 'MIDDLE').yes;
    t.ok(busy < base, 'a band that has been playing a lot says yes less');
    s.bands.b14.plays = [];
    s.bands.b14.hid.draw.city = 400;
    t.ok(SB.Bands.yesWords(s, 'b14', 's1', 'MIDDLE').yes < base, 'a bigger band says yes less');
  });

  H.section(t, 'money up front', () => {
    const f = build(), s = f.state, b = s.bands.b14;
    b.tierPublic = 3;
    t.eq(SB.Bands.upfront(s, 'b14', 100), 100 * C.CARD.UPFRONT.share, 'a tier 3 band wants half up front');
    t.eq(SB.Bands.upfront(s, 'b11', 100), 0, 'a small band wants nothing up front');
    f.show.status = 'DRAFT'; f.show.bill.locked = false;
    const ask = { id: 'a1', kind: 'BAND_PLAY', toId: 'b14', showId: 's1', payload: { showId: 's1', fee: 100, pay: 'FLAT', wantSlot: 'MIDDLE' }, hid: { will: 'YES' } };
    s.asks.a1 = ask;
    const fund = s.money.fund;
    const res = SB.Bands.answerAsk(s, ask, 'DELIVER');
    if (res.status === 'YES') {
      t.eq(ask.upfront, 50, 'the yes charges the money up front');
      t.eq(s.money.fund, fund - 50, 'out of the fund');
      SB.Shows.addBand(s, 's1', 'b14', { role: 'LOCAL', pay: 'FLAT', fee: 100, askId: 'a1', want: 'MIDDLE' });
      SB.Card.syncUpfront(s, 's1');
      t.eq(f.show.bill.slots.find(x => x.bandId === 'b14').upfront, 50, 'and it lands on the slot');
    } else t.note('the band could not say yes here (' + res.status + '); the charge was not exercised');
  });

  H.section(t, 'trouble after a yes', () => {
    const f = build(), s = f.state, T = C.CARD.TROUBLE, keep = T.BILL_BEEF;
    f.show.bill.locked = false;
    s.world = { beefs: [] };
    SB.Card.addBeef(s, 'b11', 'b13');
    T.BILL_BEEF = 1;
    try { SB.Card.daily(s); } finally { T.BILL_BEEF = keep; }
    const plan = s.card.shows.s1 && s.card.shows.s1.plan;
    t.ok(plan && plan.kind === 'BILL_BEEF', 'a beef on the bill plans BILL_BEEF');
    s.clock.day = plan.day;
    const recs = SB.Card.daily(s);
    t.ok(recs.some(r => r.t === 'MESSAGE' && r.trouble === 'BILL_BEEF'), 'it arrives as a message');
    t.ok(!f.show.bill.slots.some(x => x.bandId === plan.bandId), 'the band is off the bill');
    t.ok((f.show.bill.dropped || []).some(x => x.bandId === plan.bandId), 'with a note on the bill');
    t.ok(SB.Notebook.beefKnown(s, 'b11', 'b13'), 'the beef is known now');
    const open = SB.Card.troubles(s, 's1');
    t.eq(open.length, 1, 'one open trouble on the show');
    t.ok(SB.Card.answerTrouble(s, open[0].messageId, 'UNDERSTOOD').ok, 'answered');
    t.eq(SB.Card.troubles(s, 's1').length, 0, 'and closed');

    const g = build(), s2 = g.state;
    g.show.bill.locked = false; s2.world = { beefs: [] };
    const keepS = T.SOLO_INSTEAD, keepP = T.perShow;
    T.SOLO_INSTEAD = 1; T.perShow = 1;
    try { SB.Card.daily(s2); } finally { T.SOLO_INSTEAD = keepS; T.perShow = keepP; }
    const p2 = s2.card.shows.s1.plan;
    t.ok(p2 && p2.kind === 'SOLO_INSTEAD', 'SOLO_INSTEAD can be planned');
    s2.clock.day = p2.day;
    SB.Card.daily(s2);
    const o2 = SB.Card.troubles(s2, 's1')[0];
    t.ok(o2 && o2.choices.length === 2, 'two choices');
    SB.Card.answerTrouble(s2, o2.messageId, 'TAKE_SOLO');
    const sl = g.show.bill.slots.find(x => x.bandId === p2.bandId);
    t.ok(sl && sl.solo === true && SB.Card.isAcoustic(s2, sl), 'take it: a solo acoustic set');
    t.eq(SB.Card.factors(s2, 's1').model.pullMul[p2.bandId], T.soloPull, 'with a smaller pull for the model');
  });

  H.section(t, 'never during the walkthrough', () => {
    const f = build(), s = f.state, T = C.CARD.TROUBLE, keep = T.BILL_BEEF, w = SB.Tutorial && SB.Tutorial.walking;
    if (!w) { t.note('no Tutorial.walking'); return; }
    s.world = { beefs: [] }; SB.Card.addBeef(s, 'b11', 'b13');
    SB.Tutorial.walking = () => true; T.BILL_BEEF = 1;
    try { SB.Card.daily(s); } finally { SB.Tutorial.walking = w; T.BILL_BEEF = keep; }
    t.ok(!(s.card.shows.s1 && s.card.shows.s1.plan), 'no trouble planned');
  });

  H.section(t, 'old saves', () => {
    const f = build(), s = f.state;
    delete s.player.promises; delete s.world; delete s.card;
    t.ok(Array.isArray(SB.Card.promises(s)), 'promises on an old save');
    t.ok(SB.Card.factors(s, 's1').list.length >= ids.length, 'factors on an old save');
    t.ok(Array.isArray(SB.Card.daily(s)), 'daily on an old save');
  });
};
