'use strict';
// notebook5.test — bigger moves, lane w2-notebook: the notebook's town, favours, worst case and next-start rows under the fake DOM of test/uismoke.js.
//   * THIS WEEK IN TOWN (B1): a stubbed week listed by name, a night on tonight said, the empty line, and "Same night" on a show's page;
//   * SEEN THEM (B1): the roster sticker and SB.UI.bandRead;
//   * WHO OFFERED (B2): an open offer's button calls takeUp once, a can-false offer is greyed with its why, a taken one has no button;
//   * THE WORST CASE (B3): "If only {n} come" in place of "If nobody comes" on a guarantee, nothing of either on a door deal;
//   * TWO WAYS TO START THE NEXT ONE (B5): the band row and the night row on the empty shows page, TAKE THAT NIGHT calls takeNext.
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

  function newGame(seed) {
    const state = SB.Game.newGame({ seed: 'nb5-' + seed, citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 'nb5' },
                                    settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
    SB.UI.start(state);
    return state;
  }
  const main = () => doc.getElementById('main');
  const text = el => String((el || main()).textContent || '').replace(/\s+/g, ' ').trim();
  const all = (sel, el) => Array.prototype.slice.call((el || main()).querySelectorAll(sel));
  const fk = k => (all('[data-fk="' + k + '"]')[0]) || null;
  const press = e => { e.click(); };
  const aria = (e, k) => e ? e.getAttribute('aria-' + k) : null;
  const section = (name, f) => { try { f(); } catch (e) { t.fail(name + ' threw: ' + (e && e.stack || e)); } };

  function withShow(state, o) {
    o = o || {};
    const day = o.day || (function () { let d = state.clock.day + 14; while (SB.time.dow(d) !== 4) d++; return d; })();
    const r = SB.UI.act(s => SB.Shows.create(s, { own: true, day: day, tags: [], benefitFor: null }));
    if (!ok(r)) throw new Error('the own show was not made: ' + JSON.stringify(r));
    const locals = SB.Bands.list(state, { local: true, active: true }).filter(id => !state.bands[id].isPlayer);
    locals.forEach(id => SB.Vet.markKnown(state, id));
    return { show: state.shows[r.showId], showId: r.showId, locals: locals, day: day };
  }
  function open(g) { SB.UI.go('show', { showId: g.showId }); }

  /* put a function on SB for one section and put it back after */
  function stub(obj, name, fn, run) {
    const was = obj[name];
    obj[name] = fn;
    try { run(); } finally { obj[name] = was; }
  }
  const week = (state, extra) => {
    const d = state.clock.day;
    return [
      { id: 'o1', day: d + 3, roomId: 'r1', room: 'The Yellow Garage', kind: 'DIY', bookerId: null, booker: '', headliner: 'Raw Pork Dare', bands: [], touring: false, status: 'CONFIRMED', played: false, heads: null },
      { id: 'o2', day: d + 9, roomId: 'r2', room: 'The Second Watch', kind: 'BAR', bookerId: null, booker: '', headliner: '', bands: [], touring: false, status: 'CONFIRMED', played: false, heads: null }
    ].concat(extra || []);
  };

  /* ---- 1. THIS WEEK IN TOWN (B1) ---- */
  section('the town block lists the week by name', () => {
    const state = newGame('town1');
    stub(SB.Rooms, 'townWeek', () => week(state), () => {
      SB.UI.go('shows');
      const pg = text();
      t.ok(pg.indexOf('THIS WEEK IN TOWN') >= 0, 'the block is headed THIS WEEK IN TOWN');
      const rows = all('.cb-townrow');
      t.eq(rows.length, 2, 'a line a show, and no line for the empty nights');
      const d3 = state.clock.day + 3, want = SB.time.fmt(d3, 'dow3') + ' ' + SB.time.date(d3).d + ' · Raw Pork Dare at The Yellow Garage';
      t.eq(text(rows[0]), want, 'the line is the night, the headliner and the room: "' + text(rows[0]) + '"');
      t.ok(/ · a show at The Second Watch$/.test(text(rows[1])), 'a show with no name says a show at the room: "' + text(rows[1]) + '"');
      t.ok(all('.cb-town button').length === 0, 'no buttons on these rows');
    });
  });
  section('a show on tonight says so', () => {
    const state = newGame('town2');
    stub(SB.Rooms, 'townWeek', () => [{ id: 'o9', day: state.clock.day, roomId: 'r1', room: 'The Yellow Garage', headliner: 'Raw Pork Dare', bands: [], status: 'CONFIRMED' }], () => {
      SB.UI.go('shows');
      const row = text(all('.cb-townrow')[0]);
      t.ok(/^Tonight · Raw Pork Dare at The Yellow Garage/.test(row), 'it opens with Tonight: "' + row + '"');
    });
  });
  section('nothing on in town', () => {
    const state = newGame('town3');
    stub(SB.Rooms, 'townWeek', () => [], () => {
      SB.UI.go('shows');
      t.ok(text().indexOf('Nothing is on in town for the next two weeks.') >= 0, 'the empty line');
      t.eq(all('.cb-townrow').length, 0, 'no rows');
    });
  });
  section('the real town reads without a stub', () => {
    const state = newGame('town4');
    SB.UI.go('shows');
    t.ok(text().indexOf('THIS WEEK IN TOWN') >= 0, 'the block draws from the engine');
  });
  section('same night on a show\'s page', () => {
    const state = newGame('same1'), g = withShow(state);
    stub(SB.Rooms, 'townWeek', (s, a, b) => (a === g.day && b === g.day) ? [{ id: 'o4', day: g.day, roomId: 'r1', room: 'The Yellow Garage', headliner: 'Raw Pork Dare', bands: [], status: 'CONFIRMED' }] : [], () => {
      open(g);
      t.eq(text(fk('same-night')), 'Same night: Raw Pork Dare at The Yellow Garage.', 'one line under the date');
    });
    stub(SB.Rooms, 'townWeek', () => [], () => { SB.UI.go('shows'); open(g); t.ok(!fk('same-night'), 'no line when nothing is on that night'); });
  });

  /* ---- 2. SEEN THEM (B1) ---- */
  section('a band you watched says so on the roster, and in bandRead', () => {
    const state = newGame('seen1'), g = withShow(state);
    stub(SB.Rooms, 'townWeek', () => [], () => { open(g); });
    const ids = all('[data-fk^="stk-"]').map(e => e.getAttribute('data-fk').slice(4)), id = ids[0], other = ids[1];
    t.ok(id && other, 'the roster shows bands');
    state.evening = state.evening || {};
    state.evening.seen = state.evening.seen || {};
    state.evening.seen[id] = state.clock.day - 3;
    SB.UI.go('shows'); open(g);
    const s = fk('seen-' + id);
    t.ok(s, 'the sticker carries a seen-them line');
    const w = SB.time.fmt(state.clock.day - 3, 'dow');
    t.eq(text(s), 'seen them ' + w, 'inside a week it names the day: "' + text(s) + '"');
    t.ok(!fk('seen-' + other), 'a band you have not watched has none');
    state.evening.seen[id] = state.clock.day - 21;
    SB.UI.go('shows'); open(g);
    t.eq(text(fk('seen-' + id)), 'seen them 3 weeks ago', 'then it says weeks');
    const read = SB.UI.bandRead(state, SB.Card.band ? SB.Card.band(state, id) : { id: id, name: state.bands[id].name, draw: null }, {});
    t.ok(read.plus.indexOf('you\'ve watched them play') >= 0, 'bandRead adds it as a plus: ' + JSON.stringify(read.plus));
    delete state.evening.seen[id];
    const read2 = SB.UI.bandRead(state, SB.Card.band ? SB.Card.band(state, id) : { id: id, name: state.bands[id].name, draw: null }, {});
    t.ok(read2.plus.indexOf('you\'ve watched them play') < 0, 'and not for a band you never saw');
  });

  /* ---- 3. WHO OFFERED (B2) ---- */
  section('an open offer, a greyed one and a taken one', () => {
    const state = newGame('offer1'), g = withShow(state);
    const rows = [
      { personId: 'pA', name: 'Debbie Moss', kind: 'DOOR', line: 'I can sit your door for the next one.', day: 1, state: 'OPEN', showId: null, can: true, why: '' },
      { personId: 'pB', name: 'Rex Hall', kind: 'SOUND', line: 'There is a PA in my garage.', day: 2, state: 'OPEN', showId: null, can: false, why: 'Rex is busy that night.' },
      { personId: 'pC', name: 'Ines Park', kind: 'BAND', line: 'My band has four songs.', day: 3, state: 'TAKEN', showId: g.showId, can: false, why: '' }
    ];
    state.people = state.people || {};
    state.people.pA = { id: 'pA', first: 'Debbie', last: 'Moss' }; state.people.pB = { id: 'pB', first: 'Rex', last: 'Hall' }; state.people.pC = { id: 'pC', first: 'Ines', last: 'Park' };
    let calls = 0, got = null;
    stub(SB.People, 'offers', () => rows, () => stub(SB.People, 'takeUp', (s, pid, sid) => { calls++; got = [pid, sid]; rows[0].state = 'TAKEN'; rows[0].showId = sid; return { ok: true, records: [], text: 'Debbie is sitting your door.', kind: 'DOOR', bandId: null }; }, () => {
      open(g);
            t.eq(aria(all('.fs-offers h2')[0], 'label'), 'WHO OFFERED', 'the block is headed WHO OFFERED');
      const btn = fk('take-offer-pA');
      t.ok(btn, 'an open offer has its button');
      t.ok(/^Let Debbie sit the door/.test(aria(btn, 'label') || ''), 'its label says what it does: "' + aria(btn, 'label') + '"');
      const row = text(fk('offer-pA'));
      t.ok(row.indexOf('“I can sit your door for the next one.”') >= 0, 'the person\'s line is in quotes: "' + row + '"');
      t.ok(row.indexOf('They\'ll ask you for something back later.') >= 0, 'and the row says they will ask for something back');
      const grey = fk('take-offer-pB');
      t.ok(grey && (grey.disabled || /cb-nofit/.test(String(grey.className))), 'a can-false offer is greyed');
      t.ok(text(fk('offer-pB')).indexOf('Rex is busy that night.') >= 0, 'with its why on the row');
      press(grey);
      t.eq(calls, 0, 'pressing the greyed one does nothing');
      t.ok(!fk('take-offer-pC'), 'a taken offer has no button');
      t.ok(/Ines's band opens\. You owe Ines one\./.test(text(fk('offer-pC'))), 'a taken row reads as done: "' + text(fk('offer-pC')) + '"');
      press(btn);
      t.eq(calls, 1, 'the press calls takeUp once');
      t.eq(got, ['pA', g.showId], 'for that person and that show');
      t.ok(!fk('take-offer-pA'), 'the page redraws with the button gone');
      t.ok(/Debbie is on your door\. You owe Debbie one\./.test(text(fk('offer-pA'))), 'and the row reads as done: "' + text(fk('offer-pA')) + '"');
    }));
  });
  section('a refusal shows its why on the row', () => {
    const state = newGame('offer2'), g = withShow(state);
    state.people = state.people || {};
    state.people.pD = { id: 'pD', first: 'Moe', last: 'Lane' };
    const rows = [{ personId: 'pD', name: 'Moe Lane', kind: 'FLOOR', line: 'I have a floor.', day: 1, state: 'OPEN', showId: null, can: true, why: '' }];
    stub(SB.People, 'offers', () => rows, () => stub(SB.People, 'takeUp', () => ({ ok: false, code: 'TAKEN', why: 'The floor is taken.' }), () => {
      open(g);
      press(fk('take-offer-pD'));
      t.ok(text(fk('offer-pD')).indexOf('The floor is taken.') >= 0, 'the refusal\'s why shows on the row: "' + text(fk('offer-pD')) + '"');
    }));
  });
  section('no offers, no block', () => {
    const state = newGame('offer3'), g = withShow(state);
    stub(SB.People, 'offers', () => [], () => { open(g); t.ok(!fk('offers'), 'the block is not drawn'); t.eq(all('.fs-offers').length, 0, 'and says nothing'); });
  });
  section('sound from a favour reads $0 on the sound row', () => {
    const state = newGame('offer4'), g = withShow(state);
    state.people = state.people || {};
    state.people.pE = { id: 'pE', first: 'Sam', last: 'Wu', offer: { kind: 'SOUND', state: 'TAKEN', showId: g.showId } };
    g.show.crew.sound = 'pE';
    open(g);
    t.ok((aria(fk('row-sound'), 'label') || '').indexOf('Sam · $0, a favour') >= 0, 'the row says "Sam · $0, a favour": ' + aria(fk('row-sound'), 'label'));
  });

  /* ---- 4. THE WORST CASE (B3) ---- */
  section('the offer says what you cover', () => {
    const state = newGame('few1'), g = withShow(state);
    const base = { even: 40, price: 10, owed: 100, lo: 20, hi: 60, hat: false, split: null, guess: { at: 40, band: 120, you: -20 }, nobody: -100, extras: [] };
    let line;
    stub(SB.Forecast, 'breakEven', () => Object.assign({ shape: 'GUARANTEE', few: { at: 10, cover: 95 } }, base), () => { line = SB.UI.offerLines(state, g.showId, { band: 'Glass Arcade', shape: 'GUARANTEE', guarantee: 100, pct: 1, says: 0 }).join(' '); });
    t.ok(line.indexOf('If only 10 come, you cover $95 yourself.') >= 0, 'a $100 guarantee says it: "' + line + '"');
    t.ok(line.indexOf('If nobody comes') < 0, 'and not the nobody sentence');
    stub(SB.Forecast, 'breakEven', () => Object.assign({ shape: 'VERSUS', few: { at: 15, cover: 0 } }, base), () => { line = SB.UI.offerLines(state, g.showId, { band: 'Glass Arcade', shape: 'VERSUS', guarantee: 100, pct: .5, says: 0 }).join(' '); });
    t.ok(line.indexOf('Even if only 15 come, the door covers it.') >= 0, 'when the door covers it, it says so: "' + line + '"');
    stub(SB.Forecast, 'breakEven', () => Object.assign({ shape: 'DOOR', few: { at: 10, cover: 0 }, nobody: 0 }, base), () => { line = SB.UI.offerLines(state, g.showId, { band: 'Glass Arcade', shape: 'DOOR', guarantee: 0, pct: 1, says: 0 }).join(' '); });
    t.ok(line.indexOf('If only') < 0 && line.indexOf('Even if only') < 0 && line.indexOf('If nobody comes') < 0, 'a door deal has neither: "' + line + '"');
  });
  section('the real forecast gives a few', () => {
    const state = newGame('few2'), g = withShow(state);
    g.show.roomId = Object.keys(state.rooms)[0];
    SB.Card.setDraft(state, g.showId, { order: g.locals.slice(0, 2) });
    const b = SB.Forecast.breakEven(state, g.showId, { shape: 'GUARANTEE', guarantee: 100, share: 1 });
    t.ok(!b || !b.guess || (b.few && typeof b.few.at === 'number'), 'breakEven carries few when it has a guess');
    const line = SB.UI.offerLines(state, g.showId, { band: 'Glass Arcade', shape: 'GUARANTEE', guarantee: 100, pct: 1, says: 0 }).join(' ');
    if (b && b.guess) {
      t.ok(/(If|Even if) only \d+ come/.test(line) && line.indexOf('If nobody comes') < 0, 'the real offer lines carry the bad night: "' + line + '"');
    } else t.note('no guess on this show: ' + line);
  });

  /* ---- 5. TWO WAYS TO START THE NEXT ONE (B5) ---- */
  function nextSetup(state, ns) {
    state.town = state.town || {};
    state.town.next = { showId: 'sx', roomId: 'r1', day: state.clock.day + 14, requestId: 'q1', took: null };
    return ns;
  }
  section('the two rows, and TAKE THAT NIGHT', () => {
    const state = newGame('next1'), d = state.clock.day;
    nextSetup(state);
    let q = Object.keys(state.requests || {}).map(k => state.requests[k]).filter(x => x.kind !== 'LOCAL_ASK' && x.bandId && x.dates && x.dates.length && (x.status === 'NEW' || x.status === 'REPLIED' || x.status === 'NEGOTIATING'))[0];
    if (!q) { const r = SB.Requests.create(state, { kind: 'COLD' }); q = state.requests[r.requestId]; }
    Object.keys(state.requests || {}).forEach(k => { const x = state.requests[k]; if (x !== q && (x.status === 'NEW' || x.status === 'REPLIED' || x.status === 'NEGOTIATING')) x.status = 'IGNORED'; });
    state.town.next.requestId = q.id;
    const ns = { night: { roomId: 'r1', room: 'The Rusty Cleat', day: d + 14 }, band: { requestId: q.id, bandId: q.bandId, band: 'Glass Arcade', day: d + 12 } };
    let took = 0, made = null;
    stub(SB.Rooms, 'nextStarts', () => ns, () => stub(SB.Rooms, 'takeNext', (s, sid) => {
      took++;
      const r = SB.Shows.create(s, { own: true, day: d + 14, tags: [], benefitFor: null });
      made = r.showId;
      return { ok: true, showId: r.showId, booked: false, held: true, needs: [], text: 'The Rusty Cleat wants a deposit first.', records: [] };
    }, () => {
      SB.UI.go('shows');
      const band = text(fk('next-band-row')), night = text(fk('next-night-row'));
      const b = d + 12, n = d + 14;
      t.ok(band.indexOf('Glass Arcade wrote about ' + SB.time.fmt(b, 'dow') + ' the ' + SB.time.date(b).d) === 0, 'the band row names the band and the night: "' + band + '"');
      t.ok(/OPEN THEIR MESSAGE|Open the phone and read what Glass Arcade wrote/.test(band + ' ' + aria(fk('next-band'), 'label')), 'with the open-message button');
      t.ok(night.indexOf('The Rusty Cleat has ' + SB.time.fmt(n, 'dow') + ' the ') === 0 && /and they'd have you back\./.test(night), 'the night row says what is open: "' + night + '"');
      t.ok(fk('own-go') && fk('own-thisFri'), 'START A SHOW and the chips stay under them');
      t.ok(all('.cb-hintslip').length === 1 && !fk('tour-phone'), 'the old phone button is not said twice');
      press(fk('next-band'));
      t.eq(SB.UI.route(), 'inbox', 'OPEN THEIR MESSAGE goes to the phone');
      SB.UI.go('shows');
      press(fk('next-night'));
      t.eq(took, 1, 'TAKE THAT NIGHT calls takeNext once');
      t.eq(SB.UI.route(), 'show', 'and opens the new show on the spot');
      t.ok(made && state.shows[made], 'on the show it made');
    }));
  });
  section('neither start, no rows', () => {
    const state = newGame('next2');
    stub(SB.Rooms, 'nextStarts', () => ({ night: null, band: null }), () => {
      SB.UI.go('shows');
      t.ok(!fk('next-band-row') && !fk('next-night-row') && !all('.cb-startnext').length, 'nothing is drawn');
      t.ok(fk('own-go'), 'START A SHOW is still there');
    });
  });
  section('with a live show the rows are not on the page', () => {
    const state = newGame('next3'), g = withShow(state), d = state.clock.day;
    nextSetup(state);
    stub(SB.Rooms, 'nextStarts', () => ({ night: { roomId: 'r1', room: 'The Rusty Cleat', day: d + 14 }, band: null }), () => {
      SB.UI.go('shows');
      t.ok(!fk('next-night-row'), 'they wait for the empty page');
    });
  });

  /* ---- 6. the bill page's "You owe" block ---- */
  section('a flat fee puts the bad night under You owe', () => {
    const state = newGame('owe1'), g = withShow(state), id = g.locals[0];
    SB.Card.setDraft(state, g.showId, { order: [id] });
    const sl = { bandId: id, role: 'LOCAL', minutes: 30, pay: 'FLAT', fee: 40, askId: null, confirmed: true };
    g.show.bill.slots = [sl];
    g.show.roomId = Object.keys(state.rooms)[0];
    stub(SB.Forecast, 'worstCase', () => ({ at: 10, cover: 60, price: 8 }), () => {
      open(g);
      const l = fk('owe-few');
      t.ok(l && text(l) === 'If only 10 come, you cover $60 yourself.', 'one line in the block: "' + (l && text(l)) + '"');
    });
    sl.pay = 'FREE'; sl.fee = 0;
    stub(SB.Forecast, 'worstCase', () => ({ at: 10, cover: 60, price: 8 }), () => { SB.UI.go('shows'); open(g); t.ok(!fk('owe-few'), 'no flat fee, no line'); });
  });
};
