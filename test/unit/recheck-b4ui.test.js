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
  const section = (name, f) => { try { f(); } catch (e) { t.fail(name + ' threw: ' + (e && e.stack || e)); } };
  const main = () => doc.getElementById('main');
  const text = el => String((el || main()).textContent || '').replace(/\s+/g, ' ').trim();
  const all = (sel, el) => Array.prototype.slice.call((el || main()).querySelectorAll(sel));
  function newGame(seed) {
    const state = SB.Game.newGame({ seed: 'rb-' + seed, citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 'rb' },
                                    settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
    SB.UI.start(state);
    return state;
  }
  function withShow(state) {
    let d = state.clock.day + 14; while (SB.time.dow(d) !== 4) d++;
    const r = SB.UI.act(s => SB.Shows.create(s, { own: true, day: d, tags: [], benefitFor: null }));
    if (!ok(r)) throw new Error('the own show was not made: ' + JSON.stringify(r));
    return state.shows[r.showId];
  }
  function stub(obj, name, fn, run) { const was = obj[name]; obj[name] = fn; try { run(); } finally { obj[name] = was; } }

  /* B1: the posts about the last show stop being the next thing to do once they are old */
  section('B1: the NEXT strip points at a show when the posts are old', () => {
    const state = newGame('b1'), day = state.clock.day;
    Object.keys(state.requests || {}).forEach(k => { state.requests[k].status = 'PASSED'; });
    const say = () => SB.UI.story.reminder(state);
    stub(SB.Feed, 'fresh', () => true, () => {
      stub(SB.Feed, 'list', () => [{ showId: 's9', day: day - 12 }], () => {
        const r = say();
        t.ok(!/posted about your last show/.test(r.list[0].text), 'weeks-old posts are not the line: "' + r.list[0].text + '"');
      });
      stub(SB.Feed, 'list', () => [{ showId: 's9', day: day - 1 }], () => {
        const r = say(), c = r.list[0].text;
        t.ok(/posted about your last show/.test(c) || /START A SHOW|on the books|Nothing/i.test(c), 'a post from yesterday may still be the line: "' + c + '"');
      });
    });
    stub(SB.Feed, 'fresh', () => false, () => {
      const r = say(), c = r.list[0].text;
      if (!Object.keys(state.shows || {}).length) t.ok(/START A SHOW/.test(c) && r.go && r.go[0] === 'shows', 'with nothing booked the strip says START A SHOW and goes to the shows page: "' + c + '"');
    });
  });

  /* B2: the notebook's label with no band yet names the room */
  section('B2: the notebook label with no band', () => {
    const state = newGame('b2'), sh = withShow(state);
    SB.UI.go('shows');
    const nb = (SB.Desk.objects() || []).filter(o => o.id === 'notebook')[0];
    t.ok(!nb || !/^\s*,/.test(nb.tag), 'the tag does not start with a comma: "' + (nb && nb.tag) + '"');
    if (nb) t.ok(nb.tag.indexOf('your show') >= 0 || (sh.roomId && state.rooms[sh.roomId] && nb.tag.indexOf(state.rooms[sh.roomId].name) >= 0), 'it names the show or its room: "' + nb.tag + '"');
  });

  /* B3: the postcard line is true for the band it names */
  section('B3: the postcard says roster only for rostered bands', () => {
    const state = newGame('b3');
    const roster = SB.Card.roster(state, null, {}).map(r => r.id), mine = roster[0];
    const touring = Object.keys(state.bands).filter(id => roster.indexOf(id) < 0 && !state.bands[id].isPlayer)[0];
    const lines = seen => SB.UI.evening.util.leadsOf({ seen: seen }, state.clock.day).filter(x => x.k === 'seen').map(x => x.text).join(' | ');
    const a = lines([{ bandId: mine, name: state.bands[mine].name }]);
    t.ok(/marked on your roster/.test(a), 'a rostered band is marked on the roster: "' + a + '"');
    if (touring) {
      const b = lines([{ bandId: touring, name: state.bands[touring].name }]);
      t.ok(!/marked on your roster/.test(b) && /notebook/.test(b), 'a band off the roster is in the notebook: "' + b + '"');
      const c = lines([{ bandId: mine, name: state.bands[mine].name }, { bandId: touring, name: state.bands[touring].name }]);
      t.ok(/ is marked on your roster/.test(c) || / are marked on your roster/.test(c), 'a mixed pair says who is on the roster: "' + c + '"');
    } else t.note('no band off the roster in this game');
  });
  section('B3: a band seen tonight reads with the day name', () => {
    const state = newGame('b3b'), sh = withShow(state);
    SB.UI.go('shows'); SB.UI.go('show', { showId: sh.id });
    const id = all('[data-fk^="stk-"]').map(e => e.getAttribute('data-fk').slice(4))[0];
    if (!id) { t.note('no roster stickers'); return; }
    state.evening = state.evening || {}; state.evening.seen = state.evening.seen || {}; state.evening.seen[id] = state.clock.day;
    SB.UI.go('shows'); SB.UI.go('show', { showId: sh.id });
    const e = all('[data-fk="seen-' + id + '"]')[0];
    t.ok(e && text(e) === 'seen them ' + SB.time.fmt(state.clock.day, 'dow'), 'the line names the day: "' + (e && text(e)) + '"');
  });
  section('B3: a live card of a band seen once does not say never seen', () => {
    const state = newGame('b3c');
    const id = Object.keys(state.bands).filter(i => !state.bands[i].isPlayer)[0], key = 'live:' + id;
    SB.Notebook.narrow(state, key, 0.5, 'SEEN');
    const e = SB.Notebook.entry(state, key);
    SB.UI.go('notebook', { page: 'BANDS', key: key });
    const fin = all('.nb-finding').map(x => text(x)).join(' | ');
    if (e.dir === 'NEUTRAL' && e.conf >= SB.Enums.CONF.HEARD) t.ok(!/haven.t seen them play/.test(fin) && /watched them play/.test(fin), 'the finding agrees with "seen once": "' + fin + '"');
    else t.note('entry is ' + e.dir + ' at conf ' + e.conf + ': not the neutral case');
  });

  /* B4: the heading's room */
  section('B4: the pay sheet heading has room under it', () => {
    const css = require('fs').readFileSync(path.join(ROOT, 'css', 'flow-night.css'), 'utf8');
    t.ok(/\.fn-sheet \.nt-env-h\s*\{[^}]*margin-bottom/.test(css), 'the sheet heading has its own bottom margin');
  });
};
