'use strict';
// billpage4.test — round 4, lane w3-billpage: the bill page's numbers say their cause (Q6, G11), under the fake DOM of test/uismoke.js.
//   * a band put on the draft or taken off leaves ONE line under the new guess: the change at the middle of the range, signed, and its cause when
//     the page's own numbers back one (the room is passed, a crowd new to the bill, a crowd shared with a band already on, the mix hurts);
//   * a change of one or two people reads "no real change", never "about 1 fewer";
//   * the crowd guess and the break-even sit in one block: you need {n} paid, and when the low guess falls short the money from you,
//     worked with Night.figureAt (the settle's own sums); when the low guess covers it, it says so.
// The DOM stub is the one in test/uismoke.js: the part of that file before its run is read and evaluated here, so the two never drift apart.
// Everything runs in this one process (the runner gives each test file its own).
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');

function stub() {
  let src = fs.readFileSync(path.join(ROOT, 'test', 'uismoke.js'), 'utf8').replace(/^#!.*\n/, '');
  const cut = src.indexOf('const results = [];');
  if (cut < 0) throw new Error('test/uismoke.js has no "const results" line to cut the DOM stub at');
  const body = src.slice(0, cut) + '\nreturn { installGlobals, buildBody, fakeDocument, FakeEvent, timers };';
  return new Function('require', 'process', '__dirname', body)(require, process, path.join(ROOT, 'test'));
}

function boot() {
  const D = stub(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  D.installGlobals(); D.buildBody(html);
  const list = []; const re = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi; let m;
  while ((m = re.exec(html))) list.push(m[1].replace(/^\.\//, '').split('?')[0]);
  for (const rel of list) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    vm.runInThisContext(fs.readFileSync(abs, 'utf8'), { filename: rel });
    if (rel === 'js/core/sb.js' && globalThis.SB && globalThis.SB.log) globalThis.SB.log.echo = false;
  }
  const SB = globalThis.SB;
  SB.log.echo = false;
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js/cities/packs/pensacola.js'), 'utf8'), { filename: 'js/cities/packs/pensacola.js' });
  D.fakeDocument.readyState = 'interactive';
  D.fakeDocument.dispatchEvent(new D.FakeEvent('DOMContentLoaded'));
  SB.Cities.load('pensacola', function (err) { if (err) throw err; });
  return { SB, doc: D.fakeDocument };
}

module.exports = function (t) {
  let env;
  try { env = boot(); } catch (e) { t.fail('the fake DOM and the game would not load: ' + (e && e.stack || e)); return; }
  const SB = env.SB, doc = env.doc;
  const ok = r => r && r.ok !== false;

  /* a new game with the walkthrough off, at its first evening, and the desk up */
  function newGame(seed) {
    const state = SB.Game.newGame({ seed: 'nb4-' + seed, citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 'nb4' },
                                    settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
    SB.UI.start(state);
    return state;
  }
  const main = () => doc.getElementById('main');
  const text = el => String((el || main()).textContent || '').replace(/\s+/g, ' ').trim();
  const all = (sel, el) => Array.prototype.slice.call((el || main()).querySelectorAll(sel));
  const fk = k => (all('[data-fk="' + k + '"]')[0]) || null;
  const press = e => { e.click(); };
  const left = state => SB.Week.tonight(state).left + SB.Week.tonight(state).stay.left;

  /* an own show on a Friday two weeks out, a local band known to you, and the bill drafted with them */
  function withShow(state, o) {
    o = o || {};
    const day = o.day || (function () { let d = state.clock.day + 14; while (SB.time.dow(d) !== 4) d++; return d; })();
    const r = SB.UI.act(s => SB.Shows.create(s, { own: true, day: day, tags: [], benefitFor: null }));
    if (!ok(r)) throw new Error('the own show was not made: ' + JSON.stringify(r));
    const show = state.shows[r.showId];
    const locals = SB.Bands.list(state, { local: true, active: true }).filter(id => !state.bands[id].isPlayer);
    locals.forEach(id => SB.Vet.markKnown(state, id));
    return { show: show, showId: r.showId, locals: locals, day: day };
  }
  const draftBill = (state, g, ids) => SB.Card.setDraft(state, g.showId, ids);

  function open(g) { SB.UI.go('show', { showId: g.showId }); }

  const section = (name, f) => { try { f(); } catch (e) { t.fail(name + ' threw: ' + (e && e.stack || e)); } };
  const used = state => SB.Week.tonight(state).used;
  const aria = (e, k) => e ? e.getAttribute('aria-' + k) : null;
  const rowOf = (id) => all('.fs-ask[data-band="' + id + '"]')[0] || null;


  const block = () => text(all('.fs-guessblock')[0]);
  const why = () => { const e = all('.fs-guesswhy')[0]; return e ? text(e) : ''; };
  const mid = g => Math.round((g.lo + g.hi) / 2);

  /* a booked room, a drafted bill of the player's own band, and the page open; the roster's bands are the ones to put on */
  function scene(seed, o) {
    o = o || {};
    const state = newGame(seed), g = withShow(state);
    state.shows[g.showId].roomId = Object.keys(state.rooms)[0];
    if (o.hired !== false) state.shows[g.showId].crew.sound = 'player';
    draftBill(state, g, { order: [g.locals[0]] });
    open(g);
    const ids = all('[data-fk^="stk-"]').map(e => e.getAttribute('data-fk').slice(4));
    return { state, g, ids, sid: g.showId, base: g.locals[0] };
  }
  /* a guess that moves by a table, so a cause can be tested without the model's own noise */
  function stubGuess(f) {
    const real = SB.Forecast.guess;
    SB.Forecast.guess = function (st, id, o) { const r = f((o && o.bill) || [], o); return Object.assign({ cap: 400, over: false, under: null, bands: (o && o.bill) || [] }, r); };
    return () => { SB.Forecast.guess = real; };
  }

  section('putting a band on: one line, the signed change, the band', () => {
    const w = scene('bpadd'), { state, ids, base } = w;
    t.ok(!why(), 'no line before anything has moved');
    const g0 = SB.Forecast.guess(state, w.sid, { bill: [base] });
    press(fk('stk-' + ids[0]));
    const g1 = SB.Forecast.guess(state, w.sid, { bill: [base, ids[0]] });
    const d = mid(g1) - mid(g0), line = why();
    t.eq(all('.fs-guesswhy').length, 1, 'one line');
    t.ok(line.indexOf(state.bands[ids[0]].name) >= 0, 'it names the band: "' + line + '"');
    t.ok(line.indexOf((d > 0 ? '+' : '-') + Math.abs(d)) >= 0, 'it carries the signed change of the middle of the range (' + d + '): "' + line + '"');
    t.ok(Math.abs(d) >= 3, 'the first band moved the guess by more than a couple of people (' + d + ')');
    t.ok(all('.fs-guessblock .fs-guesswhy').length === 1, 'and the line sits in the guess block');
    /* it stays until the draft changes again */
    SB.UI.go('shows'); open(w.g);
    t.ok(!why(), 'a page opened afresh starts with no line');
  });

  section('taking a band off', () => {
    const w = scene('bpoff'), { state, ids } = w;
    const restore = stubGuess(b => ({ lo: 20 * b.length, hi: 20 * b.length + 10 }));
    try {
      SB.UI.go('shows'); open(w.g);
      press(fk('stk-' + ids[0])); press(fk('stk-' + ids[1]));
      t.ok(/^\+20/.test(why()), 'on: "' + why() + '"');
      press(fk('off-' + ids[1]));
      t.ok(/^-20: .* came off the bill\.$/.test(why()) && why().indexOf(state.bands[ids[1]].name) >= 0, 'off: "' + why() + '"');
      t.eq(all('.fs-guesswhy').length, 1, 'still one line');
    } finally { restore(); }
  });

  section('a change of one or two people is no real change', () => {
    [1, -2, 0].forEach(step => {
      const w = scene('bpsmall' + step), { state, ids } = w;
      const restore = stubGuess(b => ({ lo: 5 + (b.length > 1 ? step : 0), hi: 15 + (b.length > 1 ? step : 0) }));
      try {
        SB.UI.go('shows'); open(w.g);
        press(fk('stk-' + ids[0]));
        const line = why(), pg = text();
        t.ok(/^No real change with .* on the bill\.$/.test(line), 'step ' + step + ': "' + line + '"');
        t.ok(!/1 fewer|about 1 /i.test(pg) && !/[+-][12]:/.test(pg), 'and the page says nothing like "about 1 fewer": ' + (pg.match(/about \d+ (fewer|more)[^.]*/g) || []).join(' | '));
        t.ok(/no real change/i.test(text(all('.fs-together')[0] || null)), 'the all-together line reads no real change: "' + text(all('.fs-together')[0] || null) + '"');
      } finally { restore(); }
    });
    const w = scene('bpsmall-off'), { state, ids } = w;
    const restore = stubGuess(b => ({ lo: 20 * b.length - (b.length === 3 ? 1 : 0), hi: 20 * b.length + 10 }));
    try {
      SB.UI.go('shows'); open(w.g);
      press(fk('stk-' + ids[0])); press(fk('stk-' + ids[1])); press(fk('off-' + ids[1]));
      t.ok(/^-20: /.test(why()), 'a big drop is still said: "' + why() + '"');
    } finally { restore(); }
  });

  section('the causes', () => {
    /* the roster's crowds are what the player can know: give three bands known crowds and see which cause the page picks */
    const w = scene('bpcause'), { state, ids } = w, [a, b, c] = ids;
    const realRoster = SB.Card.roster;
    const crowds = {}; crowds[a] = [0.9, 0.2, 0.1]; crowds[b] = [0.9, 0.3, 0.1]; crowds[c] = [0.1, 0.2, 0.9];
    SB.Card.roster = function () { return realRoster.apply(SB.Card, arguments).map(r => crowds[r.id] ? Object.assign({}, r, { crowd: crowds[r.id], crowdKnown: true }) : r); };
    const restore = stubGuess(bl => ({ lo: 10 * bl.length, hi: 10 * bl.length + 10 }));
    try {
      SB.UI.go('shows'); open(w.g);
      press(fk('stk-' + a));
      t.ok(/share a lot of their crowd with|bring their own crowd|with .* on the bill/.test(why()), 'the first add: "' + why() + '"');
      press(fk('stk-' + b));
      t.ok(/^\+10: .* share a lot of their crowd with .*, so they add less than their draw\.$/.test(why()) && why().indexOf(state.bands[b].name) === 5 && why().indexOf(state.bands[a].name) > 0,
           'a band whose crowd is one already on: "' + why() + '"');
      press(fk('off-' + b)); press(fk('stk-' + c));
      t.ok(/^\+10: .* bring their own crowd, new to this bill\.$/.test(why()) && why().indexOf(state.bands[c].name) >= 0, 'a band whose crowd is new to the bill: "' + why() + '"');
    } finally { restore(); SB.Card.roster = realRoster; }
    /* the room passed: from under the room's cap to over it */
    const w2 = scene('bpover'), r2 = stubGuess(bl => ({ lo: 10 * bl.length, hi: 10 * bl.length + 10, over: bl.length >= 2 }));
    try {
      SB.UI.go('shows'); open(w2.g);
      press(fk('stk-' + w2.ids[0]));
      const room = state.rooms[Object.keys(state.rooms)[0]];
      t.ok(/^\+10: .* would fill .* past what it holds\.$/.test(why()), 'more than the room holds after the change: "' + why() + '"');
      t.ok(why().indexOf(w2.state.rooms[w2.state.shows[w2.sid].roomId].name) >= 0, 'it names the room');
      t.ok(!!room, 'a room');
    } finally { r2(); }
    /* the mix hurts: a drop on adding a band whose sound does not sit with one already on */
    const w3 = scene('bphurt'), r3 = stubGuess(bl => ({ lo: 40 - 10 * bl.length, hi: 50 - 10 * bl.length }));
    const realPair = SB.Card.pair;
    SB.Card.pair = function () { return { fit: 0.2, genre: 0.2, clash: false }; };
    try {
      SB.UI.go('shows'); open(w3.g);
      press(fk('stk-' + w3.ids[0]));
      t.ok(/^10 fewer: .* and .* don't pull the same people\.$/.test(why()), 'the mix hurts: "' + why() + '"');
    } finally { r3(); SB.Card.pair = realPair; }
    /* a drop with nothing the page can name says just the change */
    const w4 = scene('bpplain'), r4 = stubGuess(bl => ({ lo: 40 - 10 * bl.length, hi: 50 - 10 * bl.length }));
    SB.Card.pair = function () { return { fit: 0.9, genre: 0.9, clash: false }; };
    try {
      SB.UI.go('shows'); open(w4.g);
      press(fk('stk-' + w4.ids[0]));
      t.ok(/^-10 with .* on the bill\.$/.test(why()), 'nothing to name: just the change and the band: "' + why() + '"');
    } finally { r4(); SB.Card.pair = realPair; }
  });

  section('the break-even beside the guess, in people and in money', () => {
    const w = scene('bpeven'), { state, sid, base } = w;
    /* a sound person at $150 and a $4 door: the night costs more than the low guess brings in */
    state.people.p_sound = { id: 'p_sound', first: 'Sam', last: 'Ode', rate: 150, state: 'ACTIVE', roles: ['SOUND'], met: 0, rel: 50, skill: 0.7 };
    state.shows[sid].crew.sound = 'p_sound'; state.shows[sid].door.price = 4; SB.UI.go('shows'); open(w.g);
    const be = SB.Forecast.breakEven(state, sid, { bill: [base] }), gs = SB.Forecast.guess(state, sid, { bill: [base] }), show = state.shows[sid];
    const left = be.extras.reduce((n, x) => n + x.amount, 0);
    t.ok(be.extras.every(x => x.k !== 'SOUND'), 'sound is hired, so the only thing left to come is ' + JSON.stringify(be.extras));
    const lo = Math.round(gs.lo), hi = Math.round(gs.hi);
    t.ok(be.even > hi, 'the setup: the high guess (' + hi + ') is under the break-even (' + be.even + ')');
    const b = block();
    t.ok(b.indexOf('Crowd guess: ' + lo + ' to ' + hi + ' people') >= 0, 'the guess is in the block: "' + b + '"');
    t.ok(b.indexOf('You need ' + be.even + ' paid to cover what you\'ve promised.') >= 0, 'so is the break-even, in paid people');
    t.eq(all('.fs-guessblock [data-fk="guess"]').length + all('.fs-guessblock [data-fk="even-guess"]').length, 2, 'both are children of the one block');
    const fLo = SB.Night.figureAt(state, show, lo), fHi = SB.Night.figureAt(state, show, hi);
    t.ok(left - fLo.net > 0 && left - fHi.net > 0, 'the settle says you lose at both ends (' + fLo.net + ', ' + fHi.net + ' before the ' + left + ' still to come)');
    const money = n => SB.text.money(n);
    t.ok(b.indexOf('At the low guess, ' + money(left - fLo.net) + ' comes from you.') >= 0, 'the money at the low guess is minus the settle\'s net, plus what is still to come (' + money(left - fLo.net) + '): "' + b + '"');
    t.ok(b.indexOf('Even at the high guess, ' + money(left - fHi.net) + ' comes from you.') >= 0, 'and the high end says so plainly (' + money(left - fHi.net) + ')');
    t.ok(!/covers it/.test(b), 'and does not say it covers it');
    t.ok(text().indexOf('You owe ') >= 0 && /even if nobody comes/.test(text()), 'the owe line is still there');
    /* only the low guess falls short: the high end is not named */
    const restore = stubGuess(bl => ({ lo: be.even - 10, hi: be.even + 30 }));
    try {
      SB.UI.go('shows'); open(w.g);
      const f2 = SB.Night.figureAt(state, show, be.even - 10), b2 = block();
      t.ok(b2.indexOf('At the low guess, ' + money(Math.max(0, left - f2.net)) + ' comes from you.') >= 0 && !/Even at the high guess/.test(b2), 'only the low end short: "' + b2 + '"');
    } finally { restore(); }
    /* the low guess covers it */
    const r2 = stubGuess(bl => ({ lo: be.even + 5, hi: be.even + 40 }));
    try {
      SB.UI.go('shows'); open(w.g);
      const b3 = block();
      t.ok(b3.indexOf('You need ' + be.even + ' paid') >= 0 && b3.indexOf('Even the low guess covers it.') >= 0 && !/comes from you/.test(b3), 'covered: "' + b3 + '"');
    } finally { r2(); }
  });

  section('a bill with nothing promised', () => {
    const w = scene('bpfree'), { state, sid, base } = w;
    const room = state.rooms[state.shows[sid].roomId];
    ['rent', 'soundFee', 'hostCut', 'deposit', 'securityFee'].forEach(k => { if (typeof room[k] === 'number') room[k] = 0; });
    const be = SB.Forecast.breakEven(state, sid, { bill: [base] });
    SB.UI.go('shows'); open(w.g);
    const b = block();
    if (be.even === 0) {
      t.ok(/Nothing you've promised depends on the door, so even the low guess covers it\./.test(b), 'a free bill: "' + b + '"');
      t.ok(!/comes from you/.test(b), 'and nothing comes from you');
    } else {
      t.note('the pack\'s room still costs something (even ' + be.even + '); the free-bill line was checked through a stub instead');
      const real = SB.Forecast.breakEven;
      SB.Forecast.breakEven = function (s, id, o) { return Object.assign({}, real.apply(SB.Forecast, arguments), { even: 0, extras: [] }); };
      try { SB.UI.go('shows'); open(w.g); t.ok(/covers it/.test(block()), 'a free bill says the low guess covers it: "' + block() + '"'); }
      finally { SB.Forecast.breakEven = real; }
    }
  });

  section('a hat or a donation door has no paid count to say', () => {
    const w = scene('bphat'), { state, sid } = w;
    state.shows[sid].door.donation = true; state.shows[sid].door.suggested = 7;
    SB.UI.go('shows'); open(w.g);
    t.ok(!/You need \d+ paid/.test(text()), 'no paid count on a donation door');
  });
};
