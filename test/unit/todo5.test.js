'use strict';
// todo5.test — bigger moves B1 and B2, lane w2-evening: the to-do sheet and the notebook's people page under the fake DOM of
// test/uismoke.js (the way test/unit/notebook4.test.js boots it, everything in this one process).
//   * IN TOWN TONIGHT: a row the engine marks lead is drawn first, under its own small head, and the rest keep their order;
//   * the postcard: the bands watched are named; a person met who made an offer is quoted in their own words, and one who made
//     none still gets the four old pools; a spare night draws TAKE THE NIGHT and NOT NOW, each calling SB.Rooms.answerDeal once;
//   * the people page: WHO OFFERED WHAT lists an offer with where it stands, and says the empty line with none.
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

  function newGame(seed) {
    const state = SB.Game.newGame({ seed: 'td5-' + seed, citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 'td5' },
                                    settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
    SB.UI.start(state);
    return state;
  }
  /* the newest sheet only: a card that has been put away stays in the page while it peels off */
  function root() { const l = doc.querySelectorAll('.sb-scrim'); return l.length ? l[l.length - 1] : doc; }
  const all = (sel) => Array.prototype.slice.call(root().querySelectorAll(sel));
  const one = (sel) => root().querySelector(sel);
  const txt = (el) => el ? el.textContent.replace(/\s+/g, ' ').trim() : null;
  const section = (name, f) => { try { f(); } catch (e) { t.fail(name + ' threw: ' + (e && e.stack || e)); } };
  const shut = () => { const b = one('[data-fk="ev-close"]'); if (b) b.click(); };

  /* a row the way SB.Evening.list gives it */
  const row = (id, o) => Object.assign({ id: id, type: id, key: null, where: 'HOME', hours: 1, cost: 0, factor: 1, opens: null, lead: false,
                                          label: 'Do ' + id, benefit: 'It helps with ' + id + '.', note: '', ok: true, code: null, why: '' }, o || {});
  const realList = SB.Evening.list, realDoIt = SB.Evening.doIt, realSpare = SB.Rooms && SB.Rooms.answerDeal;
  const restore = () => { SB.Evening.list = realList; SB.Evening.doIt = realDoIt; if (SB.Rooms) SB.Rooms.answerDeal = realSpare; };

  /* ---- 1. IN TOWN TONIGHT ---- */
  section('the lead row comes first', () => {
    newGame('lead');
    SB.Evening.list = () => [row('JOURNAL'), row('WORKOUT', { where: 'OUT' }), row('SHOW', { where: 'OUT', hours: 3, lead: true, label: 'Go see Raw Pork Dare at the Yellow Garage' }),
                             row('BED_EARLY'), row('FRIENDS', { where: 'OUT' })];
    try {
      SB.UI.evening.open();
      const head = one('.td-lead .td-sub');
      t.eq(txt(head), 'IN TOWN TONIGHT', 'the lead row sits under IN TOWN TONIGHT');
      t.eq(all('.td-lead [data-ev]').map(b => b.getAttribute('data-ev')), ['SHOW'], 'and only the lead row is under it');
      const ids = all('[data-ev]').map(b => b.getAttribute('data-ev'));
      t.eq(ids, ['SHOW', 'JOURNAL', 'BED_EARLY', 'WORKOUT', 'FRIENDS'], 'the lead row first, then home and out in the order they came');
      t.ok(/Go see Raw Pork Dare at the Yellow Garage/.test(txt(one('.td-lead'))), 'the row says which band');
      shut();
    } finally { restore(); }
  });
  section('no lead row, no head', () => {
    newGame('nolead');
    SB.Evening.list = () => [row('JOURNAL'), row('WORKOUT', { where: 'OUT' })];
    try {
      SB.UI.evening.open();
      t.ok(!one('.td-lead'), 'with no lead row there is no IN TOWN TONIGHT');
      t.eq(all('[data-ev]').map(b => b.getAttribute('data-ev')), ['JOURNAL', 'WORKOUT'], 'the rows are as before');
      shut();
    } finally { restore(); }
  });

  /* ---- 2. the postcard ---- */
  function press(card, extra) {
    const s = SB.UI.game();
    SB.Evening.list = () => [row('SHOW', { where: 'OUT', hours: 3, lead: true, label: 'Go see Raw Pork Dare at the Yellow Garage' })];
    SB.Evening.doIt = () => Object.assign({ ok: true, records: [], text: 'You went to the show.', hours: 3, factor: 1, callNight: false,
                                            card: Object.assign({ type: 'SHOW', where: 'OUT', met: null, nights: [], regulars: 0, seen: [], spare: null }, card) }, extra || {});
    SB.UI.evening.open();
    const b = one('[data-ev="SHOW"]');
    b.click();
    return s;
  }
  section('bands you watched', () => {
    newGame('seen2');
    try {
      /* two bands on the roster (the line says "marked on your roster" only for those: recheck B3) */
      const on = SB.Card.roster(SB.UI.game(), null, {}).map(r => r.id);
      press({ seen: [{ bandId: on[0], name: 'Raw Pork Dare' }, { bandId: on[1], name: 'Glass Arcade' }] });
      const lead = all('.ev-post-lead').map(txt);
      t.eq(lead[0], 'You watched Raw Pork Dare and Glass Arcade. They\'re marked on your roster, and your guess at what they draw is closer.', 'two bands are named');
      closeCard();
    } finally { restore(); }
    newGame('seen1');
    try {
      press({ seen: [{ bandId: 'b1', name: 'Raw Pork Dare' }] });
      t.ok(/^You watched Raw Pork Dare\. /.test(txt(all('.ev-post-lead')[0])), 'one band is named alone');
      closeCard();
    } finally { restore(); }
  });
  function closeCard() { const ok = one('[data-fk="ev-postcard-ok"]'); if (ok) ok.click(); shut(); }

  section('a person met with an offer', () => {
    newGame('offer');
    try {
      press({ met: { personId: 'p1', name: 'Ryan Castillo', role: 'sound', offer: { kind: 'SOUND', line: 'There is a PA in my garage and I can run it.' } } });
      const lead = all('.ev-post-lead').map(txt);
      t.eq(lead[0], 'Ryan Castillo: "There is a PA in my garage and I can run it."', 'the offer is quoted in their own words');
      t.eq(lead[1], 'It\'s on the people page, and it will be on your next show\'s page.', 'and says where it is kept');
      t.ok(!lead.some(l => /text before your next show|text them/i.test(l)), 'the general lines are not used for a person who offered');
      closeCard();
    } finally { restore(); }
  });
  section('a person met with no offer keeps the old pools', () => {
    newGame('plain');
    try {
      press({ met: { personId: 'p1', name: 'Dana Reyes', role: 'musician', offer: null } });
      const lead = all('.ev-post-lead').map(txt);
      t.eq(lead.length, 1, 'one line');
      t.ok(/Dana Reyes/.test(lead[0]) && /text/i.test(lead[0]) && /band/.test(lead[0]), 'it is one of the lines for a musician: "' + lead[0] + '"');
      const U = SB.UI.evening.util;
      t.eq(lead[0], U.leadOf({ met: { name: 'Dana Reyes', role: 'musician' } }, SB.Week.tonight(SB.UI.game()).day), 'the same line as before for the same person and day');
      closeCard();
    } finally { restore(); }
  });

  section('a spare night', () => {
    newGame('spare');
    const calls = [], day = SB.UI.game().clock.day + 9;
    const spare = { id: 'dl1', kind: 'SPARE_NIGHT', bookerId: 'bk1', booker: 'Mara Holt', roomId: 'r1', room: 'the Lodge', day: day, options: ['TAKE', 'PASS'] };
    SB.Rooms.answerDeal = (s, id, opt) => { calls.push([id, opt]); return { ok: true, records: [], text: 'You took Friday the 12th at the Lodge. It\'s booked.', showId: 'sh9', booked: true, held: false, needs: [] }; };
    try {
      press({ spare: spare });
      const line = txt(all('.ev-spare .ev-post-lead')[0]);
      t.ok(/^Mara Holt isn't using [A-Z][a-z]+ the \d+(st|nd|rd|th) at the Lodge\.$/.test(line), 'the night is named: "' + line + '"');
      t.eq(all('.ev-spare button').map(txt), ['TAKE THE NIGHT', 'NOT NOW'], 'two buttons');
      one('[data-fk="ev-spare-take"]').click();
      t.eq(calls, [['dl1', 'TAKE']], 'TAKE THE NIGHT answers the deal with TAKE');
      t.eq(txt(one('.ev-spare')), 'It\'s booked. A show of your own is in the notebook.', 'and says it is booked');
      t.ok(!one('[data-fk="ev-spare-take"]'), 'the buttons are gone');
      closeCard();
    } finally { restore(); }

    newGame('spare2');
    calls.length = 0;
    SB.Rooms.answerDeal = (s, id, opt) => { calls.push([id, opt]); return { ok: true, records: [], text: '', showId: null }; };
    try {
      press({ spare: spare });
      one('[data-fk="ev-spare-no"]').click();
      t.eq(calls, [['dl1', 'PASS']], 'NOT NOW answers the deal with PASS');
      t.ok(!one('[data-fk="ev-spare-take"]'), 'and the night is put away');
      closeCard();
    } finally { restore(); }

    newGame('spare3');
    calls.length = 0;
    SB.Rooms.answerDeal = (s, id, opt) => { calls.push([id, opt]); return { ok: true, records: [], text: 'The Lodge wants a deposit first, so it is held for you.', showId: 'sh9', booked: false, held: true, needs: [{ k: 'DEPOSIT', text: 'a deposit' }] }; };
    try {
      press({ spare: spare });
      const b = one('[data-fk="ev-spare-take"]'); b.click(); b.click();
      t.eq(calls.length, 1, 'a second press does not answer it twice');
      t.eq(txt(one('.ev-spare')), 'The Lodge wants a deposit first, so it is held for you.', 'a held night says what the engine said');
      closeCard();
    } finally { restore(); }

    newGame('spare4');
    calls.length = 0;
    try {
      press({ spare: spare });
      closeCard();
      t.eq(calls, [], 'GOT IT leaves an unanswered night alone');
    } finally { restore(); }
  });

  /* ---- 3. the people page ---- */
  section('WHO OFFERED WHAT', () => {
    const state = newGame('people');
    const real = { offers: SB.People.offers, card: SB.People.card, due: SB.People.paybackDue };
    const text = () => txt(root());
    try {
      SB.UI.go('notebook', { page: 'PEOPLE' });
      const main = doc.getElementById('main');
      const m = () => String(main.textContent || '').replace(/\s+/g, ' ').trim();
      t.ok(m().indexOf('Nobody has offered anything yet. People you meet on a night out sometimes do.') >= 0, 'with no offers the page says so in one line');
      t.ok(m().indexOf('WHO OFFERED WHAT') >= 0, 'under its heading');

      SB.People.offers = (s, showId) => showId ? [] : [{ personId: 'pX', name: 'Ryan Castillo', kind: 'SOUND', line: 'I have a PA in the garage.', day: 3, state: 'OPEN', showId: null, can: false, why: '' }];
      SB.People.card = (s, id) => ({ id: id, name: 'Ryan Castillo', owed: { favors: 0, text: 'You owe Ryan a favour.' }, offer: null, payback: null });
      SB.People.paybackDue = () => [{ personId: 'pX', name: 'Ryan Castillo', kind: 'HELP', due: 1, bandId: null, band: '', hours: 3 }];
      SB.UI.go('notebook', { page: 'PEOPLE' });
      const entry = main.querySelector('.nb-offer');
      t.ok(entry, 'an offer is listed');
      const e = String(entry.textContent || '').replace(/\s+/g, ' ').trim();
      t.ok(e.indexOf('Ryan Castillo') >= 0, 'with the name');
      t.ok(/PA and run sound/.test(e), 'what they offered in a few words: "' + e + '"');
      t.ok(e.indexOf('"I have a PA in the garage."') >= 0, 'their line in quotes');
      t.ok(e.indexOf('not taken up yet: it\'s on your next show\'s page') >= 0, 'where it stands');
      t.ok(e.indexOf('You owe Ryan a favour.') >= 0, 'the owed text under it');
      t.ok(e.indexOf('Ryan Castillo asked for something back.') >= 0, 'and that they asked for something back');
      t.ok(!entry.querySelector('button'), 'no buttons on the page');
      t.ok(m().indexOf('Nobody has offered anything yet') < 0, 'the empty line is gone');

      /* taken up on a show */
      const sid = Object.keys(state.shows)[0] || null;
      SB.People.offers = (s, showId) => showId ? [{ personId: 'pX', name: 'Ryan Castillo', kind: 'DOOR', line: 'I can sit your door.', day: 3, state: 'TAKEN', showId: 'sh0', can: false, why: '' }] : [];
      state.shows = state.shows || {};
      state.shows.sh0 = Object.assign({}, state.shows.sh0, { id: 'sh0', day: state.clock.day + 8, roomId: Object.keys(state.rooms)[0], status: 'CONFIRMED' });
      SB.People.paybackDue = () => [];
      SB.People.card = (s, id) => ({ id: id, name: 'Ryan Castillo', owed: { favors: 0, text: '' }, offer: null, payback: null });
      SB.UI.go('notebook', { page: 'PEOPLE' });
      const e2 = String((main.querySelector('.nb-offer') || {}).textContent || '').replace(/\s+/g, ' ').trim();
      t.ok(/on your show [A-Z][a-z]+ the \d+(st|nd|rd|th) at /.test(e2), 'a taken offer says which show: "' + e2 + '"');
      t.ok(e2.indexOf('sit your door') >= 0, 'and what it is');
      delete state.shows.sh0; void sid;
    } finally { SB.People.offers = real.offers; SB.People.card = real.card; SB.People.paybackDue = real.due; void text; }
  });
};
