'use strict';
// ratings4.test — round 4, lane w2-ratings: the ratings screens and the folder, mounted under the fake DOM of test/uismoke.js.
//   * GO ON always goes on: one press while the card is still landing moves to the next card;
//   * the first card never prints a number that is not the real one ("0", "$0"): the figure holds its final text, hidden, until it counts;
//   * the same count as the settle: the people who came through the door, "{paid} of them paid.", the settle's own sale line, and the
//     folder's row says how many paid (an old record says how many came);
//   * "call" is only the call at the door: the ratings never print "You called it.", a wrong call says what it ran, the folder's tally says "at the door";
//   * the cash bar names the gap; a bar that moved says why (and stress says which way is bad); a bar with no cause key has no cause line;
//   * a row with a lesson shows the post with KEEP IT, pressing it files the post and the folder lists it; with no post it files the lesson itself;
//   * a band paid what it was promised never reads "a rough night" as a short pay; the flyers' down line names both ways it can go wrong.
// The game and the fake DOM load in a child process (the test is its own child), so this file leaves nothing global behind.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const MARK = '@@RATINGS4@@';

module.exports = function (t) {
  const smoke = path.join(ROOT, 'test', 'uismoke.js');
  if (!fs.existsSync(smoke) || !fs.existsSync(path.join(ROOT, 'js', 'ui', 'screens', 'ratings.js'))) { t.note('skipped: the interface files are not there'); return; }
  const r = cp.spawnSync(process.execPath, [__filename], { encoding: 'utf8', timeout: 170000, maxBuffer: 64 * 1024 * 1024, env: Object.assign({}, process.env, { RATINGS4_CHILD: '1' }) });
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

    /* a played golden show, with the posts the night made */
    const golden = require(path.join(ROOT, 'test', 'fixtures', 'golden.js'));
    const f = golden.build(SB, { notebook: true }); f.withLuck(); f.show.night = null;
    f.state.money.ledger.push({ day: f.show.day - 5, cat: 'PRINT', amount: -30, showId: 's1', memo: '' });      // $30 went out before the night
    SB.Night.auto(f.state, 's1', { untilSettle: true });
    const st = SB.Night.settle(f.state, 's1', {});
    ok(st && st.ok, 'the golden night settles', JSON.stringify(st).slice(0, 120));
    if (f.state.clock.day < f.show.day) f.state.clock.day = f.show.day;      // the night is tonight: its posts are dated today
    f.state.settings = Object.assign({}, f.state.settings, { noText: false });      // the words are on
    SB.UI.start(f.state);
    const state = f.state, show = f.show, res = show.result, K = SB.UI.screens;

    const mount = (name, params) => { const root = doc.createElement('main'); doc.body.appendChild(root); const hooks = K[name].mount(root, params) || {}; return { root, hooks, done() { if (hooks.unmount) hooks.unmount(); root.remove(); } }; };
    const text = (root, sel) => { const e = root.querySelector(sel); return e ? e.textContent : null; };
    const press = (root) => { const b = root.querySelector('.rt-next'); if (!b) throw new Error('no GO ON button'); b.click(); };
    const cardOf = (root) => text(root, '.rt-count') || '';
    const cardNo = (root) => Number((/^(\d+) of/.exec(cardOf(root)) || [0, 0])[1]);
    const cardsN = (root) => Number((/of (\d+)$/.exec(cardOf(root)) || [0, 0])[1]);
    /* every card's text, by pressing GO ON from the first to the last */
    function walk(root) {
      const pages = [], n = cardsN(root);
      for (let i = 0; i < n; i++) { pages.push(root.textContent); if (i < n - 1) press(root); }
      return pages;
    }

    /* ------------------------------------------------------------------ the first card */
    let R = mount('ratings', { showId: 's1' });
    ok(cardNo(R.root) === 1 && cardsN(R.root) >= 6, 'the ratings open on card 1 of ' + cardsN(R.root), cardOf(R.root));
    const fig = R.root.querySelector('.rt-fig'), made = res.playerNet;
    ok(fig && fig.textContent === String(Math.round(res.heads)), 'the big figure holds the real count before it counts up, never "0"', fig && fig.textContent);
    ok(fig && fig.classList.contains('rt-wait'), 'and it is hidden until the count-up starts');
    const mf = R.root.querySelector('.rt-money-fig');
    if (Math.abs(made) > 0) {
      ok(mf && mf.textContent !== '$0' && /\d/.test(mf.textContent), 'the money figure is the real one, never "$0"', mf && mf.textContent);
      ok(mf && mf.classList.contains('rt-wait'), 'and hidden until its count-up starts');
    }
    ok(text(R.root, '.rt-heads-l') === 'came through the door', 'the label reads "came through the door"', text(R.root, '.rt-heads-l'));
    ok(text(R.root, '.rt-paidof') === Math.round(res.paidHeads) + ' of them paid.', 'under it: how many of them paid', text(R.root, '.rt-paidof'));
    const sale = text(R.root, '.rt-rc-sale');
    ok(sale && /^\d+ paid × \$[\d,]+ = \$[\d,]+$/.test(sale), 'the money scrap leads with the settle\'s sale line', sale);
    const rcs = R.root.querySelectorAll('.rt-rc');
    ok(rcs.length > 1 && rcs[0].classList.contains('rt-rc-sale') && /The door took/.test(rcs[1].textContent), 'above "The door took"', rcs.map(x => x.textContent).join(' | '));
    ok(!/people came/.test(R.root.textContent), 'nothing says "people came"');

    /* ------------------------------------------------------------------ GO ON always goes on */
    press(R.root);
    ok(cardNo(R.root) === 2, 'one press while the card is still landing goes on to card 2', cardOf(R.root));
    const n = cardsN(R.root);
    for (let i = 3; i <= n; i++) { press(R.root); ok(cardNo(R.root) === i, 'and one press goes to card ' + i, cardOf(R.root)); }
    R.done();

    /* ------------------------------------------------------------------ one meaning for "call" */
    R = mount('ratings', { showId: 's1' });
    const pages = walk(R.root), all = pages.join(' || ');
    ok(!/You called it/.test(all), 'the ratings never print "You called it."');
    ok(!/You were off\./.test(all) && !/Your guess/.test(all), 'nor "You were off." nor "Your guess"');
    ok(/The notebook guessed \d+ to \d+\./.test(pages[0]), 'the notebook\'s range is "The notebook guessed {lo} to {hi}."', pages[0].slice(0, 300));
    ok(/The guess (held|was off)\./.test(pages[0]), 'and it says "The guess held." or "The guess was off."');
    R.done();
    res.doorCall = { said: 'LIGHT', was: 'PACKED', right: false, heads: res.heads, lo: 70, hi: 108 };
    R = mount('ratings', { showId: 's1' });
    ok(/You said light\. It ran packed\./.test(R.root.textContent), 'a wrong call at the door says what it ran', R.root.textContent.slice(0, 200));
    ok(!/Good call/.test(R.root.textContent), 'and is not a good call');
    R.done();
    res.doorCall = { said: 'PACKED', was: 'PACKED', right: true, heads: res.heads, lo: 70, hi: 108 };
    R = mount('ratings', { showId: 's1' });
    ok(/Good call\./.test(R.root.textContent) && !/It ran/.test(R.root.textContent), 'a right call says "Good call." and nothing else about it');
    R.done();

    /* ------------------------------------------------------------------ the folder */
    state.notebook.calls = [{ said: 'LIGHT', right: false, week: 0, lo: 1, hi: 2 }];
    let Fo = mount('files', { tab: 'shows' });
    const facts = text(Fo.root, '.fl-facts') || '';
    ok(/paid/.test(facts) && !/came/.test(facts), 'the folder row says how many paid, not how many came', facts);
    ok(new RegExp('^' + Math.round(res.paidHeads) + ' paid').test(facts), 'and it is the settle\'s count', facts);
    ok(/0 of your last 1 calls at the door were right\./.test(text(Fo.root, '.fl-calls') || ''), 'the tally is about calls "at the door"', text(Fo.root, '.fl-calls'));
    Fo.done();
    const keepPaid = res.paidHeads; delete res.paidHeads;
    Fo = mount('files', { tab: 'shows' });
    ok(/came/.test(text(Fo.root, '.fl-facts') || ''), 'a record from before the count was kept still says how many came', text(Fo.root, '.fl-facts'));
    Fo.done();
    res.paidHeads = keepPaid;
    Fo = mount('files', { tab: 'lessons' });
    ok(/KEEP IT/.test(text(Fo.root, '.fl-none') || ''), 'the empty lessons page names KEEP IT', text(Fo.root, '.fl-none'));
    ok(/KEEP IT on a post in the feed or on the ratings/.test(Fo.root.textContent), 'and both places', '');
    Fo.done();

    /* ------------------------------------------------------------------ the lesson, kept from the card */
    const posts = state.feed.posts, withLesson = posts.filter(p => p.showId === 's1' && p.lessonKey && !p.filed);
    ok(withLesson.length > 0, 'the night made posts that carry a lesson', withLesson.length);
    R = mount('ratings', { showId: 's1' });
    let keepBtn = null, keepOn = 0;
    for (let i = 0, nn = cardsN(R.root); i < nn && !keepBtn; i++) { keepBtn = R.root.querySelector('[data-fk^="keep-"]'); if (!keepBtn && i < nn - 1) { press(R.root); keepOn = i + 1; } }
    ok(!!keepBtn, 'a row with a lesson shows KEEP IT', keepOn);
    if (keepBtn) {
      const box = R.root.querySelector('.rt-keep-t');
      const shown = box ? box.textContent : '';
      const post = withLesson.filter(p => shown.indexOf('@' + p.handle + ': “' + p.body + '”') >= 0)[0];
      ok(!!post, 'it shows the post itself, handle and line', shown);
      ok(!/There’s a lesson in this one/.test(R.root.textContent), 'not "There\'s a lesson in this one. Look for it in the feed."');
      keepBtn.click();
      ok(post && typeof post.filed === 'number', 'pressing it files the post (post.filed is set)', post && post.filed);
      ok(/Kept\. It’s in the folder\./.test(R.root.textContent), 'the button is replaced by "Kept. It\'s in the folder."');
      ok(!R.root.querySelector('[data-fk="' + keepBtn.getAttribute('data-fk') + '"]'), 'and the button is gone');
      if (post) {
        const tut = SB.Tutorial && SB.Tutorial.current ? 1 : 0; void tut;
        Fo = mount('files', { tab: 'lessons' });
        ok(Fo.root.querySelectorAll('.fl-lesson').length >= 1, 'the folder lists the lesson', Fo.root.querySelectorAll('.fl-lesson').length);
        ok(SB.IRL.isFiled(state, post.lessonKey), 'the lesson is on the cheat sheets');
        Fo.done();
      }
    }
    R.done();
    /* a lesson already kept shows that from the start */
    R = mount('ratings', { showId: 's1' });
    ok(walk(R.root).join(' ').indexOf('Kept. It’s in the folder.') >= 0, 'a post already kept says so from the start');
    R.done();
    /* no post written yet: the lesson's own sentence, and the lesson is filed straight to the folder */
    state.feed.posts = posts.filter(p => !(p.showId === 's1' && p.lessonKey && !p.filed));
    R = mount('ratings', { showId: 's1' });
    let kb2 = null;
    for (let i = 0, nn = cardsN(R.root); i < nn && !kb2; i++) { kb2 = R.root.querySelector('[data-fk^="keep-"]'); if (!kb2 && i < nn - 1) press(R.root); }
    if (kb2) {
      const sentence = (R.root.querySelector('.rt-keep-t') || { textContent: '' }).textContent;
      ok(sentence.length > 10 && sentence.indexOf('@') < 0, 'with no post yet the row shows the lesson\'s own sentence', sentence);
      const before = SB.IRL.learned(state).length;
      kb2.click();
      ok(SB.IRL.learned(state).length === before + 1, 'and KEEP IT files that lesson in the folder', SB.IRL.learned(state).length);
    } else note('every lesson of the golden night was already kept: the no-post path was not drawn');
    R.done();
    state.feed.posts = posts;

    /* ------------------------------------------------------------------ the YOU card: why, and which way is bad */
    const youBars = SB.Ratings.build(state, 's1').screens.filter(s => s.id === 'YOU')[0].bars;
    R = mount('ratings', { showId: 's1' });
    for (let i = 1, nn = cardsN(R.root); i <= nn && !R.root.querySelector('.rt-bars'); i++) press(R.root);
    ok(!!R.root.querySelector('.rt-bars'), 'the YOU card draws its bars');
    ok(R.root.querySelectorAll('.rt-bar-why').length === youBars.filter(x => x.whyKey).length, 'a bar has a cause line exactly when it has a cause key', R.root.querySelectorAll('.rt-bar-why').length + ' vs ' + youBars.filter(x => x.whyKey).length);
    R.done();
    const Y = res.deltas.you;
    Y.stress = [20, 29]; res.deltas.why = { stress: [{ k: 'OVERTIME', d: 3 }], name: [], word: [] };
    R = mount('ratings', { showId: 's1' });
    for (let i = 1, nn = cardsN(R.root); i <= nn && !R.root.querySelector('.rt-bars'); i++) press(R.root);
    let bt = R.root.textContent;
    ok(/Up 9\. Higher is worse\./.test(bt), 'stress up says "Higher is worse."', bt.slice(0, 300));
    ok(/You ran past your hours that night\./.test(bt), 'and the cause the game logged', '');
    R.done();
    Y.stress = [29, 20]; res.deltas.why = { stress: [{ k: 'GREAT_NIGHT', d: -9 }], name: [], word: [] };
    R = mount('ratings', { showId: 's1' });
    for (let i = 1, nn = cardsN(R.root); i <= nn && !R.root.querySelector('.rt-bars'); i++) press(R.root);
    bt = R.root.textContent;
    ok(/Down 9\. Lower is better\./.test(bt) && /The night went right\./.test(bt), 'stress down says "Lower is better." and why', '');
    R.done();
    delete res.deltas.why;
    R = mount('ratings', { showId: 's1' });
    for (let i = 1, nn = cardsN(R.root); i <= nn && !R.root.querySelector('.rt-bars'); i++) press(R.root);
    ok(R.root.querySelectorAll('.rt-bar-why').length === 0, 'with no cause logged there is no cause line: nothing is made up', R.root.querySelectorAll('.rt-bar-why').length);
    ok(/Lower is better\./.test(R.root.textContent) || /Higher is worse\./.test(R.root.textContent), 'but stress still says which way is bad');
    R.done();
    /* every key a bar can carry has words */
    const UI = SB.Content.ui.ratings, W = UI.youWhy;
    Object.keys(SB.Ratings.WHY_KEYS).forEach(k => SB.Ratings.WHY_KEYS[k].forEach(key => ok(W[k] && typeof W[k][key] === 'string' && W[k][key].length > 8, 'youWhy.' + k + '.' + key + ' has a line', '')));

    /* the cash gap */
    const rc = SB.Night.receipt(state, 's1');
    R = mount('ratings', { showId: 's1' });
    for (let i = 1, nn = cardsN(R.root); i <= nn && !R.root.querySelector('.rt-bars'); i++) press(R.root);
    if (rc && rc.spentBefore > 0 && res.deltas.you.cash) {
      ok(/came in tonight\. \$[\d,]+ had gone out before the night, so the show (made|lost) \$[\d,]+\./.test(R.root.textContent) || /so the show broke even\./.test(R.root.textContent), 'the cash bar names the gap: came in, went out before, so the show made', R.root.textContent.slice(-400));
    } else note('the golden night paid nothing before the night: the gap sentence was not drawn');
    R.done();

    /* ------------------------------------------------------------------ lines that contradict */
    const cs = res.causes || (res.causes = []);
    cs.push({ cause: 'PROMO_POSTERS', d: -3, hidden: false });
    R = mount('ratings', { showId: 's1' });
    const allT = walk(R.root).join(' ');
    ok(!/There weren’t enough flyers/.test(allT), 'the flyers\' down line no longer says "There weren\'t enough flyers"');
    ok(/Your flyers (went up late, or in too few places|only went up in part of town|went up, but late)\./.test(allT), 'it says late, or too few places', '');
    R.done();
    cs.pop();
    const bsc = SB.Ratings.build(state, 's1').screens.filter(s => s.id === 'BANDS')[0];
    const paidBand = (bsc.bands || []).filter(x => ['AGREED', 'SHARE', 'OVER'].indexOf(SB.Bands.settleKind(state, 's1', x.bandId)) >= 0)[0];
    if (paidBand) {
      const keepHs = JSON.stringify(res.hostScores);
      Object.keys(res.hostScores).forEach(k => { res.hostScores[k] = -1; });
      R = mount('ratings', { showId: 's1' });
      const bt2 = walk(R.root).join(' ');
      ok(/They were paid what you promised\. The night itself was rough for them\./.test(bt2), 'a band paid in full with a rough night says so', '');
      ok(!/They had a rough night\./.test(bt2), 'and never "They had a rough night."', '');
      R.done();
      res.hostScores = JSON.parse(keepHs);
    } else note('no band on the golden bill was paid in full: the paid-and-rough line was not drawn');
  } catch (e) {
    process.stdout.write(MARK + JSON.stringify({ fatal: String(e && e.stack || e).slice(0, 900), checks }) + '\n');
    return;
  }
  process.stdout.write(MARK + JSON.stringify({ checks }) + '\n');
}

if (process.env.RATINGS4_CHILD === '1' && require.main === module) child();
