'use strict';
// leftover4.test — four small things the browser playtesters found after round 4 (design/playtest/round4/bigger/new-lines.md, "leftover fixes"):
//   * a skipped setup stays skipped (the band and how-to-play questions are not asked again at the start of week 2);
//   * the patch card goes away once the show it came from is settled and the next day has started;
//   * the mixtape opens only when the player presses it (not when a card closes under a resting pointer or focus is put back on it);
//   * a cutscene says where you are ("2 of 3") and the last press reads DONE.
// The DOM stub is the one in test/uismoke.js (the part before its run is read and evaluated here, so the two never drift apart).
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
  return { SB, doc: D.fakeDocument, D };
}

module.exports = function (t) {
  let env;
  try { env = boot(); } catch (e) { t.fail('the fake DOM and the game would not load: ' + (e && e.stack || e)); return; }
  const SB = env.SB, doc = env.doc, D = env.D;
  const section = (name, f) => { try { f(); } catch (e) { t.fail(name + ' threw: ' + (e && e.stack || e)); } };
  const all = (sel, el) => Array.prototype.slice.call((el || doc.body).querySelectorAll(sel));
  function newGame(seed) {
    const state = SB.Game.newGame({ seed: 'lo-' + seed, citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 'lo' },
                                    settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
    state.story.cutscenes = [];            // nothing queued to play: the desk is what these look at
    SB.UI.start(state);
    return state;
  }

  const fire = (target, type, extra) => { const e = new D.FakeEvent(type, Object.assign({ bubbles: true }, extra || {})); target.dispatchEvent(e); return e; };
  const flush = () => { for (let r = 0; r < 60 && D.timers.length; r++) D.timers.splice(0).forEach(x => { if (!x.every && (x.ms || 0) <= 5000) try { x.fn(); } catch (e) { /* a timer of the page */ } }); };
  const make = (seed, o) => SB.Game.newGame(Object.assign({ seed: 'lo4-' + seed, citySlug: 'pensacola', bookingName: '', mark: { v: 1, seed: 'lo' },
                                    settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: true, setupLater: true }, o || {}));

  /* 1. a skip sticks */
  section('skip: a skipped opening settles the setup on the usual answers and nothing queues it', () => {
    const s = make('a');
    t.eq(SB.Chapters.setup(s), 'LATER', 'a first-timer game waits to ask');
    t.ok(SB.Chapters.skipSetup(s).changed, 'a skipped opening settles it');
    t.eq(SB.Chapters.setup(s), 'DONE', 'the setup is DONE');
    t.ok(!s.story.cutscenes.some(c => c.key === 'GOING_AWAY_setup'), 'the setup scene is not queued');
    t.ok(s.story.seen.indexOf('GOING_AWAY_setup') >= 0, 'and it is marked as read');
    t.ok(s.player.bookingName && s.player.bookingName.length > 0, 'the flyers have a name from the usual list, so the name sheet is not asked at the first flyer', s.player.bookingName);
    t.eq([s.settings.fog, s.settings.windows, s.settings.bills], ['NORMAL', 'NORMAL', true], 'how to play and the day job stay as the game was made (Settings has them)');
    SB.Tutorial.skip(s);                                   // and skipping the walkthrough after it does not bring it back
    for (let wk = 1; wk <= 3; wk++) { s.clock.week = wk; SB.Chapters.check(s); }
    t.ok(!s.story.cutscenes.some(c => c.key === 'GOING_AWAY_setup') && SB.Chapters.setup(s) === 'DONE', 'weeks later it is still not asked');
    const n = SB.Chapters.nextCutscene(s);
    t.ok(!n || n.key !== 'GOING_AWAY_setup', 'nothing offers it');
  });
  section('skip: a setup that is already waiting is left alone', () => {
    const s = make('b');
    s.story.setup = 'ASK';
    const r = SB.Chapters.skipSetup(s);
    t.ok(r.ok && r.changed === false && s.story.setup === 'ASK', 'skipSetup changes nothing once the scene is queued');
  });
  section('skip: skipping the opening of a first-timer settles it', () => {
    const draft = make('c', { setupLater: false });
    let got = null;
    SB.UI.story.openingAsk(draft, { widgets: {}, setup: false }, (a, bill) => make('c2'), st => { got = st; });
    flush();
    const sk = all('.cs-skip')[0];
    t.ok(sk, 'the opening has a skip button');
    if (!sk) return;
    t.ok(/Skip this scene/.test(sk.getAttribute('aria-label')), 'it says it skips the scene, not a question (a first-timer\'s opening asks none)', sk.getAttribute('aria-label'));
    sk.click(); flush();
    t.ok(got, 'the game was made');
    if (!got) return;
    t.eq(SB.Chapters.setup(got), 'DONE', 'skipping the opening means the setup is not asked later');
    t.ok(got.player.bookingName.length > 0, 'and the flyers have a name');
    t.ok(!got.story.cutscenes.some(c => c.key === 'GOING_AWAY_setup'), 'no setup scene in the queue');
  });
  section('skip: the setup scene itself, skipped, leaves a name and is not asked again', () => {
    const s = newGame('d');
    s.player.bookingName = ''; s.story.setup = 'ASK';
    s.story.cutscenes = [{ key: 'GOING_AWAY_setup', slots: { outgoing: 'Dana', after: false, cold: true } }];
    SB.UI.story.pump(); flush();
    for (let i = 0; i < 8 && all('.cs-skip')[0]; i++) { all('.cs-skip')[0].click(); flush(); }
    t.ok(s.story.seen.indexOf('GOING_AWAY_setup') >= 0 && SB.Chapters.setup(s) === 'DONE', 'the scene is read and the setup is DONE');
    t.ok(s.player.bookingName.length > 0, 'the name question is answered by the usual name');
    SB.UI.story.pump(); flush();
    t.eq(all('.cs-root').length, 0, 'and nothing plays again');
  });

  /* 2. the patch card goes once the player has gone on to something else, even when that press left the desk */
  section('card: a press that leaves the desk still files the card', () => {
    const s = newGame('e');
    s.story.toasts = ['COUNT_IT_TWICE'];
    SB.UI.story.pump();
    t.eq(all('.sy-card').length, 1, 'the card is on the desk');
    const was = Date.now; let clock = was(); Date.now = () => clock;
    try {
      clock += 1500;                                         // read, and a press on something else comes
      fire(doc, 'click');                                    // the press, caught on the way in (capture phase)
      SB.UI.go('inbox'); SB.UI.story.pump();                 // the press takes the player to the phone: the pump takes the card down
      flush();
    } finally { Date.now = was; }
    t.eq(s.story.toasts, [], 'the card is filed, not left in the queue');
    SB.UI.go('desk'); SB.UI.story.pump(); flush();
    t.eq(all('.sy-card').length, 0, 'back on the desk there is no card again');
  });

  /* 3. the mixtape opens when it is pressed or moved to, not when the page around it changes */
  section('mixtape: opens only when pressed', () => {
    const root = doc.querySelector('.mb');
    t.ok(root, 'the mixtape is on the page');
    if (!root) return;
    const open = () => root.classList.contains('is-open');
    SB.MusicBar.open(false);
    fire(root, 'pointerenter', { pointerType: 'mouse', bubbles: false });
    t.ok(!open(), 'a pointer that is just there (a card closed under it) does not open it');
    fire(root, 'pointermove', { pointerType: 'mouse' });
    t.ok(open(), 'the pointer moving over it does');
    SB.MusicBar.open(false);
    fire(root, 'pointerleave', { pointerType: 'mouse', bubbles: false });
    fire(root, 'pointermove', { pointerType: 'mouse' });
    t.ok(!open(), 'a move after it has left does not');
    const fi = (vis) => { const e = new D.FakeEvent('focusin', { bubbles: true }); e.target = { matches: () => vis }; root.dispatchEvent(e); };
    fi(false);
    t.ok(!open(), 'focus handed back to it by a card closing does not open it');
    fi(true);
    t.ok(open(), 'a keyboard arriving on it does');
    SB.MusicBar.open(false);
    const tape = root.querySelector('.mb-tape');
    tape.click();
    t.ok(open(), 'pressing the tape does');
  });

  /* 4. a cutscene says where you are and which press is the last */
  section('cutscene: n of N, pips, and the last press reads DONE', () => {
    let done = null;
    const cs = { key: 'T_COUNT', kind: 'SCENE', title: 'Count', frames: [1, 2, 3].map(n => ({ art: 'KITCHEN_FLOOR', caption: 'Frame ' + n + '.', lines: [] })) };
    SB.Cutscene.play(cs, {}, r => { done = r; }, {});
    flush();
    const txt = sel => String((all(sel)[0] || {}).textContent || '');
    const next = () => all('.cs-next')[0];
    t.eq(txt('.cs-count'), '1 of 3', 'it starts at 1 of 3');
    t.eq(all('.cs-pip').length, 3, 'one pip a press');
    t.eq(all('.cs-pip.is-done').length, 1, 'one filled in');
    t.eq(txt('.cs-next'), 'next', 'the button says NEXT');
    next().click(); flush();
    t.eq(txt('.cs-count'), '2 of 3', 'then 2 of 3');
    t.eq(all('.cs-pip.is-done').length, 2, 'two pips filled');
    t.ok(/1 more/.test(next().getAttribute('aria-label')), 'the button says how many are left', next().getAttribute('aria-label'));
    next().click(); flush();
    t.eq(txt('.cs-count'), '3 of 3', 'then 3 of 3');
    t.eq(txt('.cs-next'), 'done', 'the last press reads DONE');
    t.ok(/last/.test(next().getAttribute('aria-label')) && /last/.test(txt('.cs-hint')), 'and the strip and the button both say it is the last one', txt('.cs-hint'));
    t.eq(done, null, 'nothing has finished before that press');
    next().click(); flush();
    t.ok(done && done.skipped === false, 'DONE finishes the scene');
  });
};
