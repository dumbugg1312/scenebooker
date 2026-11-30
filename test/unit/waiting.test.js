'use strict';
// waiting.test — round 3, B2 c and d (design/playtest/round3/build-calls.md, "Waiting nights"), through SB.Director.due only:
//   * a small text: on a night when one of the player's asks is out and nothing waits for an answer, one small event may come
//     (C.SMALL_TEXTS.chance); never two in one night, never the same one twice, and none at all with no ask out;
//   * every small event in the content has exactly two answers, and each answer has an effect that does something;
//   * while the first show is walked through, no small text until SB.Tutorial.lets(state, 'SMALL') (missing lets: no);
//   * while walking, once SB.Tutorial.lets(state, 'REQUEST'), exactly one band request comes in, and none before.
// On the golden show (test/fixtures/golden.js): a booked show three days out, with an ask put out by hand.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Director', 'Effects', 'Mail', 'Requests'], 'waiting nights')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const EV = SB.Content.events || [];
  const small = EV.filter(e => e.small);

  function fixture(seed, opts) {
    opts = opts || {};
    const f = golden.build(SB, { notebook: true });
    f.state.seed = 'waiting-' + seed;
    f.state.rng = SB.rng.init();
    /* the golden fixture writes its ids by hand: start the counters past them, so a new request is not "q1" again */
    f.state.ids = Object.assign({}, f.state.ids || {}, { q: 50, m: 50, d: 50, b: 90, p: 200 });
    f.state.asks = f.state.asks || {};
    if (opts.ask !== false) {
      f.state.asks.aW = { id: 'aW', kind: 'BAND_PLAY', toId: 'b14', showId: 's1', status: 'SENT', sentDay: f.state.clock.day - 1,
                          window: { lo: 1, hi: 3 }, payload: {}, hid: {} };
    }
    const d = f.state.director = f.state.director || {};
    d.queue = []; d.later = []; d.followups = [];
    return f;
  }
  /* the nights from tonight on, the clock kept on tonight so the golden show stays ahead; each night asked for twice */
  function nights(f, n) {
    const out = [], d0 = f.state.clock.day;
    for (let i = 0; i < n; i++) {
      const got = [];
      for (let k = 0; k < 2; k++) {
        const dec = SB.Director.due(f.state, d0 + i, 'NIGHT');
        if (dec && dec.small) { got.push(dec.eventId); SB.Director.resolve(f.state, dec, dec.options[0].id); }
      }
      out.push(got);
    }
    return out;
  }
  const flat = a => [].concat.apply([], a);

  H.section(t, 'the small texts in the content', () => {
    t.ok(small.length >= 10, 'at least ten small texts (' + small.length + ')');
    const bad = [];
    small.forEach(ev => {
      if ((ev.options || []).length !== 2) bad.push(ev.id + ': ' + (ev.options || []).length + ' answers');
      (ev.options || []).forEach(o => {
        const real = (o.effects || []).filter(x => x && x.op && x.op !== 'NOTHING');
        if (!real.length) bad.push(ev.id + '.' + o.id + ': no effect');
        if (!o.result) bad.push(ev.id + '.' + o.id + ': says nothing about what it did');
      });
      if (ev.when !== 'WEEK') bad.push(ev.id + ': not a week event');
    });
    t.eq(bad, [], 'each has exactly two answers, and each answer has an effect and a line');
    t.ok(small.every(ev => /\b(hat|less)\b/i.test(JSON.stringify(ev.options.map(o => o.label))) === false), 'no answer passes a hat or asks a band to take less');
  });

  H.section(t, 'an ask out, nothing to answer: a small text comes, one a night at most', () => {
    let any = 0, twice = 0;
    const seen = [];
    for (let s = 0; s < 4; s++) {
      const f = fixture('on-' + s);
      t.eq(SB.Mail.needsYou(f.state).length, 0, 'seed ' + s + ': nothing waits for an answer');
      const per = nights(f, 20);
      per.forEach(g => { if (g.length > 1) twice++; });
      const ids = flat(per);
      any += ids.length;
      t.eq(new Set(ids).size, ids.length, 'seed ' + s + ': no small text twice (' + ids.join(', ') + ')');
      seen.push(ids.length);
      t.ok(typeof f.state.director.smallDay === 'number', 'seed ' + s + ': the night is remembered (director.smallDay)');
    }
    t.ok(any > 0, 'over 20 nights a small text came on some evening (' + seen.join(', ') + ' over four seeds)');
    t.eq(twice, 0, 'never two in one night');
  });

  H.section(t, 'no ask out: no small text', () => {
    let n = 0;
    for (let s = 0; s < 3; s++) n += flat(nights(fixture('off-' + s, { ask: false }), 20)).length;
    t.eq(n, 0, 'nothing comes when no ask is out');
  });

  H.section(t, 'something to answer: no small text', () => {
    const f = fixture('needs');
    const keep = SB.Mail.needsYou;
    SB.Mail.needsYou = () => [{ k: 'REQUEST', id: 'qX' }];
    let n;
    try { n = flat(nights(f, 20)).length; } finally { SB.Mail.needsYou = keep; }
    t.eq(n, 0, 'nothing comes while a message waits for the player');
  });

  H.section(t, 'an old save', () => {
    const f = fixture('old');
    delete f.state.director.smallDay; delete f.state.director.smallSeen; delete f.state.director.walkRequest;
    let ok = true;
    try { nights(f, 5); } catch (e) { ok = false; t.fail('due threw on a director without the new fields: ' + e.message); }
    t.ok(ok, 'a director with no smallDay, smallSeen or walkRequest goes on');
  });

  H.section(t, 'walked through: held until the walkthrough lets it', () => {
    const T = SB.Tutorial, w = T.walking, l = T.lets;
    try {
      T.walking = () => true;
      delete T.lets;
      t.eq(flat(nights(fixture('walk-none'), 20)).length, 0, 'no lets(): nothing while walking');
      T.lets = () => false;
      t.eq(flat(nights(fixture('walk-no'), 20)).length, 0, 'lets(SMALL) false: nothing while walking');
      T.lets = (s, what) => what === 'SMALL';
      let n = 0;
      for (let s = 0; s < 3; s++) n += flat(nights(fixture('walk-yes-' + s), 20)).length;
      t.ok(n > 0, 'lets(SMALL) true: a small text can come while walking (' + n + ')');
    } finally { T.walking = w; if (l) T.lets = l; else delete T.lets; }
  });

  H.section(t, 'walked through: one band request after the flyer, no more', () => {
    const T = SB.Tutorial, w = T.walking, l = T.lets;
    try {
      T.walking = () => true;
      T.lets = () => false;
      let f = fixture('req-no');
      let before = Object.keys(f.state.requests || {}).length;
      nights(f, 5);
      t.eq(Object.keys(f.state.requests || {}).length, before, 'before lets(REQUEST) no request comes in');
      t.ok(f.state.director.walkRequest == null, 'director.walkRequest stays empty');
      T.lets = (s, what) => what === 'REQUEST';
      f = fixture('req-yes');
      before = Object.keys(f.state.requests || {}).length;
      for (let i = 0; i < 6; i++) { SB.Director.due(f.state, f.state.clock.day + i, 'DAY'); SB.Director.due(f.state, f.state.clock.day + i, 'NIGHT'); }
      const ids = Object.keys(f.state.requests || {});
      t.eq(ids.length, before + 1, 'exactly one request came in while walking');
      const id = f.state.director.walkRequest;
      t.ok(!!id && !!f.state.requests[id], 'director.walkRequest holds its id');
      if (id && f.state.requests[id]) {
        t.eq(f.state.requests[id].status, 'NEW', 'it is an ordinary new request');
        t.ok(f.state.requests[id].dates[0] > f.state.clock.day, 'for a night ahead');
      }
    } finally { T.walking = w; if (l) T.lets = l; else delete T.lets; }
  });
};
