'use strict';
// remember.test — round 3 (B5), bands remember and the settle talks back:
//   * SB.Bands.settleLine picks SHORT, AGREED, SHARE or OVER from what was paid against what was promised, says the same
//     line every time it is asked, draws nothing from the game's streams, and says nothing for the player's own band;
//   * a yes after the player paid the band over uses people.band.ASK_YES_OVER;
//   * a night worth remembering is written to the band's page once, and told once in the band's next answer;
//   * the ask-around answer names a person, quotes them and keeps one detail; nightDetail gives that band a line, and only it;
//   * every new band pool has KIDS, MIDDLE and OLD where the band's other pools do.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Notebook', 'Bands'], 'bands remember')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const P = SB.Content.people.band, GENS = ['KIDS', 'MIDDLE', 'OLD'];
  const clone = x => JSON.parse(JSON.stringify(x));

  function played() {
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    f.show.night = null;
    SB.Night.auto(f.state, 's1', { untilSettle: true, settle: 'FAIR' });
    const sv = SB.Night.settleView(f.state, 's1');
    SB.Night.settle(f.state, 's1', { shortfall: null, keep: sv.split.keepMax, extraToLocals: 0, gas: 0 });   // the usual split: nothing over
    return f;
  }
  const accOf = show => (show.result && show.result.accounts) || (show.night && show.night.accounts);
  const inPool = (list, text) => list.some(l => text.indexOf(l) === 0);

  H.section(t, 'the settle talks back', () => {
    const f = played(), s = f.state, acc = accOf(f.show);
    t.ok(typeof SB.Bands.settleLine === 'function' && typeof SB.Bands.settleKind === 'function', 'settleLine and settleKind exist');
    t.ok(acc, 'the golden show settled and kept its accounts');
    t.eq(SB.Bands.settleKind(s, 's1', 'b13', { paid: 60, agreed: 60 }), 'AGREED', 'the closer paid its $60 is AGREED');
    t.eq(SB.Bands.settleKind(s, 's1', 'b13', { paid: 40, agreed: 60 }), 'SHORT', 'the closer paid $40 of $60 is SHORT');
    t.eq(SB.Bands.settleKind(s, 's1', 'b12'), 'SHARE', 'the touring band, its $150 and half of what was left, is SHARE (' + (acc.guarantee + acc.touringShare) + ')');
    t.eq(SB.Bands.settleKind(s, 's1', 'b12', { paid: 120, agreed: 150 }), 'SHORT', 'the touring band under its guarantee is SHORT');
    acc.overBy = 30; acc.overByBand = { b13: 30 };
    t.eq(SB.Bands.settleKind(s, 's1', 'b13', { paid: 90, agreed: 60 }), 'OVER', 'the closer given $30 on purpose is OVER');
    t.eq(SB.Bands.settleKind(s, 's1', 'b11', { paid: 20, agreed: 20 }), 'AGREED', 'paying over the closer does not make the opener OVER');
    acc.overBy = 0; acc.overByBand = {};

    const KIDS = s.people[s.bands.b11.contactId].gen === 0 ? 'KIDS' : 'MIDDLE';
    const text0 = JSON.stringify(s.rng.streams);
    const a = SB.Bands.settleLine(s, 's1', 'b13', { paid: 60, agreed: 60 }), b = SB.Bands.settleLine(s, 's1', 'b13', { paid: 60, agreed: 60 });
    t.ok(a.length > 0 && a === b, 'the line is the same each time the row redraws: ' + a);
    t.ok(inPool(P.SETTLE.AGREED.MIDDLE, a), 'and it is from SETTLE.AGREED for the closer\'s generation');
    t.eq(JSON.stringify(s.rng.streams), text0, 'saying it draws nothing from the game\'s streams');
    const short = SB.Bands.settleLine(s, 's1', 'b11', { paid: 5, agreed: 20 });
    t.ok(short.length > 0 && P.SETTLE.SHORT[KIDS].some(l => short.indexOf(l.slice(0, 8)) === 0), 'the opener paid short says a SHORT line: ' + short);
    const s2 = clone(s); s2.bands.b13.isPlayer = true;
    t.eq(SB.Bands.settleLine(s2, 's1', 'b13', { paid: 60, agreed: 60 }), '', 'the player\'s own band says nothing');
    t.eq(SB.Bands.settleLine(s, 's1', 'b99', { paid: 60, agreed: 60 }), '', 'a band not on the bill says nothing');
  });

  /* round 4 recheck (R6): on a share deal the sum is the deal, so "more than we talked about" is never said there */
  H.section(t, 'a share deal never says "more than we talked about"', () => {
    const f = played(), s = f.state, show = s.shows.s1;
    const SHARE_LINES = [].concat(...GENS.map(g => P.SETTLE.SHARE[g]));
    const isShareLine = text => SHARE_LINES.some(l => text.indexOf(l.slice(0, 12)) === 0);
    const ts = show.bill.slots.filter(x => x.role === 'TOURING')[0];
    // the golden deal: a guarantee and half of what is left. Over the guarantee through the share: the share line stands
    t.eq(SB.Bands.settleKind(s, 's1', ts.bandId), 'SHARE', 'a guarantee plus a share, paid over the guarantee, is SHARE');
    // a pure share of the door (73%): paid $101 on a promise of nothing is the deal, not a surprise
    ['DOOR', 'HAT', 'VERSUS'].forEach(shape => {
      show.deal = Object.assign({}, show.deal, { shape: shape, guarantee: shape === 'VERSUS' ? 40 : 0, pct: .73 });
      t.eq(SB.Bands.settleKind(s, 's1', ts.bandId, { paid: 101, agreed: 101 }), 'AGREED', shape + ': $101 on a share is AGREED');
      const line = SB.Bands.settleLine(s, 's1', ts.bandId, { paid: 101, agreed: 101 });
      t.ok(line.length > 0 && !isShareLine(line), shape + ': and the line is not "more than we talked about": ' + line);
    });
    show.deal = Object.assign({}, show.deal, { shape: 'DOOR', guarantee: 0, pct: .73 });
    t.eq(SB.Bands.settleKind(s, 's1', ts.bandId, { paid: 101, agreed: 150 }), 'SHORT', 'a share deal paid under what the settle says it was owed is still SHORT');
    // a local band paid by a share of the door
    const lo = show.bill.slots.filter(x => x.role !== 'TOURING')[1];
    lo.pay = 'SHARE'; lo.fee = 0;
    t.eq(SB.Bands.settleKind(s, 's1', lo.bandId, { paid: 80, agreed: 80 }), 'AGREED', 'a local paid a share of the door: $80 is AGREED');
  });

  /* round 4 (G13): the money a band was given up front counts as paid; only the opts.paid path adds it */
  H.section(t, 'money up front counts as paid', () => {
    const f = played(), s = f.state, show = s.shows.s1, sl = show.bill.slots.filter(x => x.bandId === 'b13')[0];
    const fee = sl.fee;
    t.eq(fee, 60, 'the closer is promised $60');
    sl.upfront = 30;
    t.eq(SB.Bands.settleKind(s, 's1', 'b13', { paid: 30, agreed: 30 }), 'AGREED', 'promised 60, 30 up front, 30 tonight is AGREED');
    const line = SB.Bands.settleLine(s, 's1', 'b13', { paid: 30, agreed: 30 });
    t.ok(line.length > 0 && inPool(P.SETTLE.AGREED.MIDDLE, line), 'and the line is an AGREED line, not a short one: ' + line);
    t.eq(SB.Bands.settleKind(s, 's1', 'b13', { paid: 20, agreed: 30 }), 'SHORT', 'promised 60, 30 up front, 20 tonight is SHORT');
    t.ok(SB.Bands.settleLine(s, 's1', 'b13', { paid: 20, agreed: 30 }).length > 0, 'and it says a short line');
    sl.upfront = 0;
    t.eq(SB.Bands.settleKind(s, 's1', 'b13', { paid: 30, agreed: 60 }), 'SHORT', 'no money up front: unchanged, 30 of 60 is SHORT');
    t.eq(SB.Bands.settleKind(s, 's1', 'b13', { paid: 60, agreed: 60 }), 'AGREED', 'no money up front: 60 of 60 is AGREED');
    /* the accounts path already holds the money up front: nothing is added there */
    sl.upfront = 30;
    const before = SB.Bands.settleKind(s, 's1', 'b13');
    sl.upfront = 0;
    t.eq(SB.Bands.settleKind(s, 's1', 'b13'), before, 'reading the accounts is not changed by the slot\'s up front');
  });

  H.section(t, 'paying the locals over at the settle', () => {
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    f.show.night = null;
    SB.Night.auto(f.state, 's1', { untilSettle: true, settle: 'FAIR' });
    const sv = SB.Night.settleView(f.state, 's1');
    SB.Night.settle(f.state, 's1', { shortfall: null, keep: sv.split.fairMax, extraToLocals: 0, gas: 0 });
    const acc = accOf(f.show), s = f.state;
    t.ok(acc.overBy > 0 && acc.overByBand && acc.overByBand.b13 > 0, 'keeping less than the most gives the locals more (' + JSON.stringify(acc.overByBand) + ')');
    t.eq([SB.Bands.settleKind(s, 's1', 'b13'), SB.Bands.settleKind(s, 's1', 'b12')], ['OVER', 'SHARE'], 'the closer was paid over; the touring band only got its share');
    t.ok(s.bands.b13.hid.paidOver && s.bands.b13.hid.paidOver.showId === 's1', 'and the closer remembers it (hid.paidOver)');
  });

  H.section(t, 'their yes remembers being paid over', () => {
    const f = golden.build(SB, { notebook: true }), s = f.state, b = s.bands.b13;
    b.memory = [];
    b.hid.paidOver = { week: s.clock.week, showId: 's1' };
    const ask = { id: 'a1', toId: 'b13', payload: {}, hid: { will: 'YES' } };
    let r = SB.Bands.answerAsk(s, ask, 'DELIVER');
    t.eq(r.status, 'YES', 'the band says yes');
    t.ok(P.ASK_YES_OVER.MIDDLE.indexOf(r.text) >= 0, 'with an ASK_YES_OVER line: ' + r.text);
    b.hid.paidOver = { week: s.clock.week - 40, showId: 's1' };
    r = SB.Bands.answerAsk(s, ask, 'DELIVER');
    t.ok(P.ASK_YES_OVER.MIDDLE.indexOf(r.text) < 0, 'after 26 weeks it is an ordinary yes again');
    delete b.hid.paidOver;
    r = SB.Bands.answerAsk(s, ask, 'DELIVER');
    t.eq(r.status, 'YES', 'an old save with no paidOver says an ordinary yes');
  });

  H.section(t, 'a night leaves a line on the band\'s page', () => {
    const f = golden.build(SB, { notebook: true }), s = f.state;
    f.show.night = { choices: [{ decisionId: 'd1', eventId: 'PA_DIED', optionId: 'X', text: '' }], incidents: [], setStamps: { b13: { stamp: 'KILLED' } } };
    const h0 = s.bands.b13.history.length;
    SB.Bands.afterShow(s, f.show, { heads: 80, sets: [] });
    const m = s.bands.b13.memory;
    t.ok(Array.isArray(m) && m.length === 1 && m[0].k === 'PA_DIED' && m[0].showId === 's1' && m[0].told === false, 'the closer remembers the PA dying first (' + JSON.stringify(m) + ')');
    const hm = s.bands.b13.history.slice(h0).filter(x => x.k === 'MEMORY');
    t.ok(hm.length === 1 && hm[0].showId === 's1' && /PA/.test(hm[0].text) && hm[0].text === m[0].text, 'and its page has the line: ' + (hm[0] || {}).text);
    t.ok(s.bands.b11.memory.length === 1 && s.bands.b11.memory[0].k === 'PA_DIED', 'every band on the bill was there for it');
    SB.Bands.afterShow(s, f.show, { heads: 80, sets: [] });
    t.eq(s.bands.b13.memory.length, 1, 'it is written once');
    t.eq(s.bands.b13.history.filter(x => x.k === 'MEMORY').length, 1, 'and its page has it once');

    const ask = { id: 'a1', toId: 'b13', payload: {}, hid: { will: 'YES' } };
    let r = SB.Bands.answerAsk(s, ask, 'DELIVER');
    t.ok(/PA/.test(r.text) && s.bands.b13.memory[0].told === true, 'the next answer remembers it: ' + r.text);
    r = SB.Bands.answerAsk(s, ask, 'DELIVER');
    t.ok(!/PA died|PA gave out|the PA/.test(r.text), 'and it is told once: ' + r.text);

    /* the set stamps, when nothing show-wide happened */
    const g = golden.build(SB, { notebook: true });
    g.show.night = { choices: [], incidents: [], setStamps: { b11: { stamp: 'NOBODY' }, b13: { stamp: 'KILLED' }, b12: { stamp: 'GOOD' } } };
    SB.Bands.afterShow(g.state, g.show, { heads: 80, sets: [] });
    t.eq([g.state.bands.b11.memory.map(x => x.k), g.state.bands.b13.memory.map(x => x.k), (g.state.bands.b12.memory || []).length], [['NOBODY'], ['KILLED'], 0],
         'a set nobody watched and a set that killed are remembered by their band; a good set is not');
    const o = golden.build(SB, { notebook: true });
    delete o.state.bands.b13.memory;
    let r2 = SB.Bands.answerAsk(o.state, { id: 'a2', toId: 'b13', payload: {}, hid: { will: 'NO' } }, 'DELIVER');
    t.ok(r2.status === 'NO' && typeof r2.text === 'string', 'an old save with no band.memory answers as before');
  });

  H.section(t, 'asking around returns a person and a quote', () => {
    const s = H.newGame(SB, { seed: 'remember-around', tutorial: false });
    for (let n = 0; n < 40 && !(s.clock.stop && s.clock.stop.kind === 'EVENING'); n++) {
      if (s.clock.stop && s.clock.stop.kind === 'DECISION') break;
      if (SB.Week.step(s).ok === false) break;
    }
    const rq = SB.Requests.create(s, { kind: 'COLD', day: s.clock.day, dates: [s.clock.day + 14] });
    const q = SB.Requests.get(s, rq.requestId), b = s.bands[q.bandId];
    b.hid.bad = null;
    ['LISTEN', 'PAGE', 'AROUND'].forEach(c => SB.Vet.run(s, q.bandId, c, { requestId: q.id }));
    t.eq(SB.Vet.around(s, q.bandId), null, 'nothing is known before the answer comes back');
    SB.Vet.daily(s, s.clock.day + 1);
    const a = SB.Vet.around(s, q.bandId), st = SB.Vet.status(s, q.bandId);
    t.ok(a && a.who && s.people[a.who] && a.whoName, 'a named person from town answered: ' + (a && a.whoName));
    t.ok(a && SB.Vet.DETAILS.indexOf(a.detail) >= 0, 'with one detail: ' + (a && a.detail));
    t.ok(a && typeof a.quote === 'string' && a.quote.indexOf(a.whoName) >= 0 && a.quote.indexOf(b.name) >= 0, 'and a quote that names them and the band: ' + (a && a.quote));
    t.ok(st.around && st.around.detail === a.detail, 'Vet.status carries it for the phone');
    const msg = s.mail.messages.filter(m => m.refs && m.refs.bandId === q.bandId && m.kind === 'SCENE').pop();
    t.ok(msg && msg.fromName === a.whoName && msg.body.indexOf(a.quote) >= 0, 'the morning message is from them and has the quote');

    /* the night */
    const f = golden.build(SB, { notebook: true });
    const v = f.state.bands.b13.vet = { LISTEN: 0, PAGE: 0, AROUND: 0, aroundDue: null, aroundBack: 1, detail: 'EARLY', who: null, quote: '' };
    const d = SB.Bands.nightDetail(f.state, 's1', 'b13');
    t.ok(d && P.NIGHT_DETAIL.EARLY.some(l => d.text === l.replace('{band}', f.state.bands.b13.name)), 'nightDetail gives the vetted band its EARLY line: ' + (d && d.text));
    t.eq(JSON.stringify(SB.Bands.nightDetail(f.state, 's1', 'b13')), JSON.stringify(d), 'the same line every time');
    t.eq(SB.Bands.nightDetail(f.state, 's1', 'b11'), null, 'a band with no detail gets nothing');
    t.eq(SB.Bands.nightDetail(f.state, 's1', 'b14'), null, 'nor does a band not on the bill');
    v.detail = 'NOT_A_DETAIL';
    t.eq(SB.Bands.nightDetail(f.state, 's1', 'b13'), null, 'an unknown detail gets nothing');
    delete f.state.bands.b13.vet;
    t.eq(SB.Bands.nightDetail(f.state, 's1', 'b13'), null, 'an old save with no vet record gets nothing');
  });

  H.section(t, 'the new pools', () => {
    const lines = x => (Array.isArray(x) ? x : []).filter(l => typeof l === 'string' && l.length);
    t.ok(GENS.every(g => lines(P.ASK_YES_OVER[g]).length === 2), 'ASK_YES_OVER has two lines for KIDS, MIDDLE and OLD');
    ['SHORT', 'AGREED', 'SHARE', 'OVER'].forEach(k => t.ok(GENS.every(g => lines(P.SETTLE[k][g]).length === 3), 'SETTLE.' + k + ' has three lines for KIDS, MIDDLE and OLD'));
    SB.Bands.MEMORY_ORDER.forEach(k => {
      t.ok(lines(P.MEMORY[k]).length >= 1 && lines(P.MEMORY[k]).length <= 2, 'MEMORY.' + k + ' has one or two lines');
      t.ok(GENS.every(g => lines(P.MEMORY_SAYS[k] && P.MEMORY_SAYS[k][g]).length >= 1), 'MEMORY_SAYS.' + k + ' has KIDS, MIDDLE and OLD');
    });
    t.eq(SB.Bands.MEMORY_ORDER.length, 8, 'eight events are remembered');
    SB.Vet.DETAILS.forEach(k => {
      t.ok(lines(P.AROUND[k]).length === 2, 'AROUND.' + k + ' has two lines');
      t.ok(lines(P.NIGHT_DETAIL[k]).length === 2, 'NIGHT_DETAIL.' + k + ' has two lines');
    });
    t.eq(JSON.stringify(SB.Vet.DETAILS), JSON.stringify(SB.Bands.DETAILS), 'Vet and Bands agree on the details');
    /* every template renders with its slots and flags, and none leaves a brace behind */
    const slots = { band: 'Test Band', room: 'the hall', dow: 'Friday', month: 'March', date: 14, paid: 60, agreed: 80, who: 'Dana', home: 'Mobile', genrePlain: 'punk' };
    const bad = [];
    function each(node, path) {
      if (typeof node === 'string') {
        [{}, { same: true, yes: true }, { same: false, yes: false }].forEach(fl => {
          const out = SB.text.render(node, Object.assign({}, slots, fl), SB.rng.make('x'));
          if (!out || /[{}\[\]]|\(\?/.test(out)) bad.push(path + ': ' + out);
        });
      } else if (Array.isArray(node)) node.forEach((x, i) => each(x, path + '.' + i));
      else if (node && typeof node === 'object') Object.keys(node).forEach(k => each(node[k], path + '.' + k));
    }
    ['ASK_YES_OVER', 'SETTLE', 'MEMORY', 'MEMORY_SAYS', 'AROUND', 'NIGHT_DETAIL'].forEach(k => each(P[k], k));
    t.eq(bad.slice(0, 5), [], 'every new line renders cleanly');
  });
};
