'use strict';
// ends4.test — round 4, lane w2-ends: five loose ends, mounted under the fake DOM of test/uismoke.js.
//   * G18  the money page: pressing a bill in the slider moves it between the piles with no error, both ways; 0 or too much does nothing;
//   * G20  the week close names where the money came from ("Your day job paid $440 this week.", or the parts when there are several);
//   * G25  THE NEXT ROOM UP: what is left first under STILL TO DO, what is met after, ticked, under DONE;
//   * G24  SKIP on the typed booking-name question takes the first idea (and a typed name, and a widget's own usual answer);
//   * G38  FIX IT on "the date is small" clears it in one press.
// The game and the fake DOM load in a child process (the test is its own child), so this file leaves nothing global behind.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const MARK = '@@ENDS4@@';

module.exports = function (t) {
  const smoke = path.join(ROOT, 'test', 'uismoke.js');
  if (!fs.existsSync(smoke) || !fs.existsSync(path.join(ROOT, 'js', 'ui', 'screens', 'money.js'))) { t.note('skipped: the interface files are not there'); return; }
  const r = cp.spawnSync(process.execPath, [__filename], { encoding: 'utf8', timeout: 170000, maxBuffer: 64 * 1024 * 1024, env: Object.assign({}, process.env, { ENDS4_CHILD: '1' }) });
  const line = String(r.stdout || '').split('\n').filter(l => l.indexOf(MARK) === 0).pop();
  if (!line) { t.fail('the child run gave no result: ' + String(r.stderr || r.error || '').slice(0, 600)); return; }
  const out = JSON.parse(line.slice(MARK.length));
  if (out.fatal) { t.fail('the child run threw: ' + out.fatal); return; }
  out.checks.forEach(c => { if (c.note) t.note(c.note); else t.ok(c.ok, c.msg + (c.ok ? '' : '  [' + (c.info || '') + ']')); });
};

/* ================================================================================================================== */
/* the child                                                                                                          */
/* ================================================================================================================== */

function child() {
  const vm = require('vm');
  const checks = [];
  const ok = (cond, msg, info) => checks.push({ ok: !!cond, msg, info: info === undefined ? '' : String(info) });
  const note = (n) => checks.push({ note: n });
  try {
    const smoke = fs.readFileSync(path.join(ROOT, 'test', 'uismoke.js'), 'utf8');
    const a = smoke.indexOf('const listenersOf'), b = smoke.indexOf('const results = []');
    if (a < 0 || b < 0) throw new Error('test/uismoke.js no longer has the fake DOM where this test looks for it');
    vm.runInThisContext(smoke.slice(a, b), { filename: 'uismoke-dom' });
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    globalThis.__html = html;
    vm.runInThisContext('installGlobals(); buildBody(globalThis.__html);');
    const re = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi; let m;
    while ((m = re.exec(html))) {
      const rel = m[1].replace(/^\.\//, '').split('?')[0], abs = path.join(ROOT, rel);
      if (fs.existsSync(abs)) vm.runInThisContext(fs.readFileSync(abs, 'utf8'), { filename: rel });
    }
    const SB = globalThis.SB;
    SB.log.echo = false;
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js/cities/packs/pensacola.js'), 'utf8'), { filename: 'pensacola.js' });
    vm.runInThisContext("fakeDocument.readyState = 'interactive'; fakeDocument.dispatchEvent(new FakeEvent('DOMContentLoaded'));");
    SB.Cities.load('pensacola', function (e) { if (e) throw e; });
    const doc = vm.runInThisContext('fakeDocument');

    const golden = require(path.join(ROOT, 'test', 'fixtures', 'golden.js'));
    const f = golden.build(SB, { notebook: true }); f.withLuck();
    f.state.settings = Object.assign({}, f.state.settings, { noText: false });
    SB.UI.start(f.state);
    const state = f.state, K = SB.UI.screens;
    const mount = (name, params) => { const root = doc.createElement('main'); doc.body.appendChild(root); const hooks = K[name].mount(root, params) || {}; return { root, hooks, done() { if (hooks.unmount) hooks.unmount(); root.remove(); } }; };
    const byFk = (root, fk) => root.querySelector('[data-fk="' + fk + '"]');

    /* ------------------------------------------------------------------ G18: the money page's slider */
    state.money.fund = 500; state.money.bank = 800;
    let M = mount('money', {});
    const fundBtn = byFk(M.root, 'sl-FUND-0'), bankBtn = byFk(M.root, 'sl-BANK-0');
    ok(!!fundBtn && !!bankBtn, 'the money page has the $10 bill in both rows', 'bills: ' + !!fundBtn + ' ' + !!bankBtn);
    const bank0 = state.money.bank, fund0 = state.money.fund;
    let threw = null;
    try { bankBtn.click(); } catch (e) { threw = e; }
    ok(!threw, 'pressing a bill from the account to the cash box does not throw', threw && threw.message);
    ok(state.money.bank === bank0 - 10 && state.money.fund === fund0 + 10, 'the account went down $10 and the cash box up $10', state.money.bank + ' / ' + state.money.fund);
    M.done();
    M = mount('money', {});
    const bank1 = state.money.bank, fund1 = state.money.fund;
    threw = null;
    try { byFk(M.root, 'sl-FUND-0').click(); } catch (e) { threw = e; }
    ok(!threw, 'and the other way does not throw', threw && threw.message);
    ok(state.money.fund === fund1 - 10 && state.money.bank === bank1 + 10, 'the cash box went down $10 and the account up $10', state.money.bank + ' / ' + state.money.fund);
    const big = byFk(M.root, 'sl-BANK-3');
    state.money.bank = 40; state.money.fund = 500;
    M.done(); M = mount('money', {});
    ok(byFk(M.root, 'sl-BANK-3') && byFk(M.root, 'sl-BANK-3').disabled, 'a $100 bill the account cannot cover is greyed', '');
    state.money.bank = 800; state.money.fund = 500;
    M.done();

    /* ------------------------------------------------------------------ G20: the week close names the money's source */
    const KIT = SB.UI.closeKit;
    ok(KIT && typeof KIT.inSentence === 'function', 'the close page exports its sentence kit', '');
    const sent = KIT.inSentence({ in: 440, inLines: [{ cat: 'WAGES', amount: 440 }] });
    ok(sent === 'Your day job paid $440 this week.', 'the day job alone: "Your day job paid $440 this week."', sent);
    const sent2 = KIT.inSentence({ in: 498, inLines: [{ cat: 'WAGES', amount: 440 }, { cat: 'DOOR', amount: 58 }] });
    ok(sent2 === 'Money in this week: $498. the day job $440, your show $58.', 'several lines: the total, then each part by its label', sent2);
    const sent0 = KIT.inSentence({ in: 30, inLines: [] });
    ok(sent0 === 'Money in this week: $30.', 'no lines: the plain total', sent0);
    const sent1 = KIT.inSentence({ in: 58, inLines: [{ cat: 'DOOR', amount: 58 }] });
    ok(/your show/.test(sent1) && /\$58/.test(sent1), 'one other source is named', sent1);

    /* ------------------------------------------------------------------ G25: the next room up */
    const wants = [{ k: 'FILL', have: 48, need: 35, met: true, text: 'Hough wants to see you fill a room past 35. Your best is 48.', action: '' },
                   { k: 'RENT', have: 100, need: 300, met: false, text: 'It takes a $300 deposit and you have $100.', action: 'Put money in the cash box.' },
                   { k: 'SHOWS', have: 4, need: 3, met: true, text: 'x', action: '' },
                   { k: 'TRUST', have: 'a stranger', need: 'working', met: true, text: 'They know your name now.', action: '' }];
    const box = KIT.nextRoomWants({ wants });
    const heads = box.querySelectorAll('.cc-nr-head').map(x => x.textContent);
    ok(heads.join('|') === 'STILL TO DO|DONE', 'what is left comes first under STILL TO DO, what is met after under DONE', heads.join('|'));
    const left = box.querySelectorAll('.cc-nr-left li'), done = box.querySelectorAll('.cc-nr-done li');
    ok(left.length === 1 && left[0].getAttribute('data-want') === 'RENT' && /Put money in the cash box\./.test(left[0].textContent), 'the one thing left keeps its action', left.map(x => x.textContent).join(' / '));
    ok(done.length === 3 && done.every(x => /✓/.test(x.textContent)), 'every met want has a tick', done.map(x => x.textContent).join(' / '));
    const dt = done.map(x => x.textContent).join(' / ');
    ok(/You've filled a room past 35\. Your best is 48\./.test(dt), 'FILL says it is done, with the real numbers', dt);
    ok(/You have the 3 shows they ask for\./.test(dt), 'SHOWS says it is done', dt);
    ok(/They know your name now\./.test(dt), 'TRUST keeps the engine\'s own words and never a number', dt);
    const allMet = KIT.nextRoomWants({ wants: wants.map(w => Object.assign({}, w, { met: true })) });
    ok(allMet.querySelectorAll('.cc-nr-head').length === 1 && allMet.querySelectorAll('.cc-nr-left li').length === 0, 'with nothing left there is only DONE', '');

    /* ------------------------------------------------------------------ G24: SKIP on the typed name question */
    const cs = { kind: 'SCENE', title: 'A name', frames: [{ art: 'FLYER_WALL', caption: 'x', lines: [{ who: 'you', say: 'Hm.' }], ask: { id: 'name', kind: 'name', q: 'What name?', say: '{bookingName}.' } }] };
    /* the first picture's preload is a timer in the fake DOM: let it answer at once so the frame starts */
    const realPreload = SB.Scenes && SB.Scenes.preload;
    if (SB.Scenes) SB.Scenes.preload = (arts, cb) => { if (typeof cb === 'function') cb(); };
    function runName(widget, typed) {
      const got = [];
      const h = SB.Cutscene.play(cs, { bookingName: '' }, r => { got.push(r); }, { ask: true, widgets: { name: widget }, onAnswer: (id, v) => got.push(['answer', id, v]) });
      if (h && h.goTo) h.goTo(0);
      const skip = doc.body.querySelector('.cs-skip');
      const title = skip ? skip.title : null;
      if (typed) { const inp = doc.body.querySelector('.cs-ask input'); if (inp) inp.value = typed; }
      if (skip) skip.click();
      const ans = got.filter(x => Array.isArray(x) && x[0] === 'answer').map(x => x[2]);
      if (h && h.close) try { h.close(true); } catch (e) { /* closed */ }
      return { title, ans };
    }
    const idea = SB.Content.names.booking.whole[0];
    const widgetNone = (wrap) => { const inp = doc.createElement('input'); wrap.appendChild(inp); };
    let r1 = runName(widgetNone, null);
    ok(r1.title === 'Take the first idea', 'the SKIP button says what it takes: "Take the first idea"', r1.title);
    ok(r1.ans.length === 1 && r1.ans[0] === idea, 'SKIP with nothing typed answers with the first suggested name', JSON.stringify(r1.ans));
    r1 = runName(widgetNone, 'Porch Light Shows');
    ok(r1.ans.length === 1 && r1.ans[0] === 'Porch Light Shows', 'SKIP with a name typed takes what is typed', JSON.stringify(r1.ans));
    r1 = runName((wrap, ctx) => { widgetNone(wrap); ctx.usual = 'Hand Stamp Booking'; }, null);
    ok(r1.ans[0] === 'Hand Stamp Booking', 'a widget can hand back its own usual answer', JSON.stringify(r1.ans));
    r1 = runName((wrap) => { const bt = doc.createElement('button'); bt.className = 'st-idea'; bt.textContent = 'Box Fan Nights'; wrap.appendChild(bt); }, null);
    ok(r1.ans[0] === 'Box Fan Nights', 'the first idea the name sheet shows is the one taken', JSON.stringify(r1.ans));

    if (SB.Scenes && realPreload) SB.Scenes.preload = realPreload;

    /* ------------------------------------------------------------------ G38: one press of FIX IT clears "the date is small" */
    const spec = SB.Jobs.flyerSpec(state, f.show.id);
    let tried = 0, small = 0, cleared = 0, bad = [];
    const tpls = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9'];
    tpls.forEach(tp => {
      for (let v = 0; v < 3; v++) {
        let rec;
        try { rec = SB.Flyer.recipe(spec); rec.template = tp; rec.variant = v; rec = SB.Flyer.settle(rec, spec); } catch (e) { continue; }
        tried++;
        const c0 = SB.Flyer.check(rec, spec), w = c0.soft.filter(x => x.k === 'dateSmall' && x.fix)[0];
        if (!w) continue;
        small++;
        const after = SB.Flyer.check(SB.Flyer.settle(w.fix, spec), spec);
        if (after.soft.some(x => x.k === 'dateSmall')) bad.push(tp + '/' + v); else cleared++;
      }
    });
    note('flyer sheets tried ' + tried + ', date small on ' + small + ', cleared by one press on ' + cleared);
    ok(tried > 0, 'some flyer sheets could be built', tried);
    ok(bad.length === 0, 'one FIX IT press clears "the date is small" on every sheet that had it', bad.join(', '));
    /* a made-up small date on a plain sheet */
    const rec9 = SB.Flyer.settle(Object.assign(SB.Flyer.recipe(spec), { template: 'T9', variant: 0 }), spec);
    const rs = SB.Flyer.settle(Object.assign({}, rec9, { over: Object.assign({}, rec9.over || {}, { big: true }) }), spec);
    ok(!SB.Flyer.check(rs, spec).soft.some(x => x.k === 'dateSmall'), 'a sheet asked for a bigger date is settled until the warning is gone', '');
  } catch (e) {
    process.stdout.write(MARK + JSON.stringify({ fatal: String(e && e.stack || e).slice(0, 900), checks }) + '\n');
    return;
  }
  process.stdout.write(MARK + JSON.stringify({ checks }) + '\n');
}

if (process.env.ENDS4_CHILD === '1' && require.main === module) child();
