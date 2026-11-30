'use strict';
// after5.test — bigger moves, lane w2-night: the end of the night (js/ui/screens/night.js, ratings.js, money.js), mounted under the
// fake DOM of test/uismoke.js.
//   * the pay sheet counts the box before anybody is paid: short, "The door is $X. You promised $Y. $Z comes from you." with the three
//     figures before the rows; covered, "The box covers everybody you promised."; the rows are numbered in pay order, the player's row
//     reads "What's left is yours", and once the night is paid out each line is stamped PAID in the same order;
//   * the first ratings card prints the friend's calls once, and says where tonight's money went toward gear (made money, made none, a
//     ready goal whose button buys on the spot);
//   * THE NEXT ONE follows the last card when SB.Rooms.nextStarts has something: the band that wrote (OPEN THEIR MESSAGE), the room's
//     night (TAKE THAT NIGHT calls takeNext once and the row says it is booked; with the walkthrough on the card stays and says it is in
//     the notebook); nothing to take, no card;
//   * the money page marks the goal piece, SAVE FOR THIS calls setGoal, each piece shows what the box has, the pots say what they are
//     for, and a buy that is refused shows its why on the row.
// The game and the fake DOM load in a child process (the test is its own child), so this file leaves nothing global behind.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const MARK = '@@AFTER5@@';

module.exports = function (t) {
  const smoke = path.join(ROOT, 'test', 'uismoke.js');
  if (!fs.existsSync(smoke) || !fs.existsSync(path.join(ROOT, 'js', 'ui', 'screens', 'ratings.js'))) { t.note('skipped: the interface files are not there'); return; }
  const r = cp.spawnSync(process.execPath, [__filename], { encoding: 'utf8', timeout: 170000, maxBuffer: 64 * 1024 * 1024, env: Object.assign({}, process.env, { AFTER5_CHILD: '1' }) });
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
  const ok = (cond, msg, info) => checks.push({ ok: !!cond, msg, info: info === undefined ? '' : String(info).slice(0, 500) });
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
    const K = SB.UI.screens, $ = (n) => SB.text.money(n);
    const mount = (name, params) => { const root = doc.createElement('main'); doc.body.appendChild(root); const hooks = K[name].mount(root, params) || {}; return { root, hooks, done() { if (hooks.unmount) hooks.unmount(); root.remove(); } }; };
    const q = (root, sel) => root.querySelector(sel), qa = (root, sel) => Array.prototype.slice.call(root.querySelectorAll(sel));
    const text = (root, sel) => { const e = q(root, sel); return e ? e.textContent : ''; };
    const times = (s, part) => String(s).split(part).length - 1;
    const dollars = (s) => (String(s).match(/\$[\d,]+/g) || []).map(x => Number(x.replace(/[$,]/g, '')));
    const KEEP = [];      // what was stubbed, put back (last first) at the end of each part
    const stub = (obj, name, fn) => { KEEP.push([obj, name, obj[name]]); obj[name] = fn; };
    const unstub = () => { while (KEEP.length) { const [o, n, v] = KEEP.pop(); o[n] = v; } };

    /* ================================================================== the pay sheet */
    function scene(tweak) {
      const f = golden.build(SB, { notebook: true }); f.withLuck(); f.show.night = null;
      f.state.settings = Object.assign({}, f.state.settings, { noText: false });
      if (f.state.clock.day < f.show.day) f.state.clock.day = f.show.day;
      if (tweak) tweak(f);
      SB.UI.start(f.state);
      return f;
    }
    function toSheet(N) {
      const open = q(N.root, '[data-fk="open"]'); if (!open) throw new Error('no doors sign'); open.click(); N.hooks.flush();
      for (let i = 0; i < 40; i++) { const nt = q(N.root, '.nt-note'); if (!nt) break; q(nt, '.nt-tab:not([disabled])').click(); N.hooks.flush(); }
      const sk = q(N.root, '[data-fk="skip"]'); if (sk) { sk.click(); N.hooks.flush(); }
      if (!q(N.root, '.fn-sheet')) throw new Error('the night did not reach the pay sheet');
    }
    const U = SB.Content.ui.night;

    /* the box covers everybody */
    let f = scene(), N = mount('night', { showId: 's1' }); toSheet(N);
    let sheet = q(N.root, '.fn-sheet'), v = SB.Night.settleView(f.state, 's1');
    ok(!(v.gap > 0), 'the golden night covers its promises', v.gap);
    ok(text(sheet, '.fn-count') === 'The box covers everybody you promised.', 'a settle that covers: "The box covers everybody you promised."', text(sheet, '.fn-count'));
    ok(!/comes from you/.test(sheet.textContent), 'and nothing says what comes from you');
    let rows = qa(sheet, '.fn-row'), nums = qa(sheet, '.fn-row-n').map(e => e.textContent);
    ok(nums.length === rows.length - 1 && nums.every((x, i) => x === (i + 1) + '.'), 'the rows are numbered in pay order, 1. 2. 3. (every row but yours)', nums.join(' '));
    const you = q(sheet, '.fn-row.is-you');
    ok(you && /What.s left is yours/.test(you.textContent) && !!q(you, 'strong.fn-row-amt'), 'your own row reads "What\'s left is yours", with the amount in bold', you && you.textContent);
    ok(rows[rows.length - 1] === you, 'and it is the last row');
    ok(sheet.textContent.indexOf('The box covers') < sheet.textContent.indexOf(rows[0].textContent.slice(0, 12)), 'the box is counted before the first row');
    const stepBtns = qa(sheet, '.fn-step-btn').filter(b => b.textContent === '−');
    ok(stepBtns.length > 0 && stepBtns.every(b => b.disabled), 'no band can be stepped below what was promised (the floors keep)');
    /* PAY EVERYBODY: each line is stamped PAID, in the order the money goes out */
    q(sheet, '.fn-pay').click(); N.hooks.flush();
    let env = q(N.root, '.nt-envelope.is-done');
    ok(!!env && f.show.status === 'PLAYED', 'PAY EVERYBODY pays the night out');
    const lines = env ? qa(env, '.nt-env-line') : [], paid = env ? qa(env, '.nt-env-paid') : [];
    const payable = lines.filter(l => !l.classList.contains('is-you'));
    ok(paid.length > 0 && paid.length === payable.length && paid.every(p => p.textContent === 'PAID'), 'every paid line is stamped PAID', paid.length + ' of ' + payable.length);
    const idx = paid.map(p => Number(p.style.getPropertyValue ? p.style.getPropertyValue('--i') : (p.style['--i'])));
    ok(idx.every((x, i) => x === i), 'the stamps go down the sheet in order, one after another', idx.join(','));
    ok(paid.every(p => p.classList.contains('mv-stamp')), 'each stamp is one of the shared moves, which a reduced-motion setting turns off all at once');
    ok(!lines.some(l => l.classList.contains('is-you') && q(l, '.nt-env-paid')), 'what is left for you is not stamped');
    N.done();

    /* the box falls short */
    f = scene(f => { f.show.door.price = 1; f.show.deal = Object.assign({}, f.show.deal, { shape: 'GUARANTEE', guarantee: 400 }); });
    N = mount('night', { showId: 's1' }); toSheet(N);
    sheet = q(N.root, '.fn-sheet'); v = SB.Night.settleView(f.state, 's1');
    ok(v.gap > 0, 'the cheap door with a $400 guarantee falls short', v.gap);
    const cl = text(sheet, '.fn-count'), cd = dollars(cl);
    ok(cl === 'The door is ' + $(v.door.total) + '. You promised ' + $(Math.round(v.door.total + v.gap)) + '. ' + $(Math.round(v.gap)) + ' comes from you.', 'a short settle: "The door is $X. You promised $Y. $Z comes from you."', cl);
    ok(cd.length === 3 && cd[0] + cd[2] === cd[1], 'the three figures add up: the door and what comes from you make what you promised', cd.join(' '));
    const at = sheet.textContent, iLine = at.indexOf(cl), iRow = at.indexOf(text(sheet, '.fn-row-name')), iWays = at.indexOf(U.sheetShort);
    ok(iLine >= 0 && iLine < iRow && iLine < iWays, 'it comes before the rows and before the ways to cover it', iLine + ' ' + iRow + ' ' + iWays);
    ok(iWays > iRow && !!q(sheet, '.nt-tab[data-option="POCKET"]'), 'the ways to cover it follow, unchanged');
    ok(qa(sheet, '.fn-step-btn').length === 0, 'with a gap no band is offered a step at all (nobody is offered less than promised)');
    ok(qa(sheet, '.fn-row-n').length === qa(sheet, '.fn-row').length - 1, 'the rows are numbered on a short night too');
    N.done();
    unstub();

    /* ================================================================== the ratings */
    f = scene(); SB.Night.auto(f.state, 's1', { untilSettle: true });
    const st = SB.Night.settle(f.state, 's1', {});
    ok(st && st.ok, 'the golden night settles for the ratings', JSON.stringify(st).slice(0, 100));
    const state = f.state, show = f.show;
    SB.UI.start(state);
    const goes = [];
    stub(SB.UI, 'go', (name, params) => { goes.push([name, params]); });
    const CALL = 'The friend said to ask Paper Mill Stench. Glass Arcade would have brought about 6 more people.';
    const realBuild = SB.Ratings.build;
    stub(SB.Ratings, 'build', (s, id) => Object.assign({}, realBuild(s, id), { calls: [{ k: 'CLOSER', took: 'SAID', off: true, n: 6, text: CALL }, { k: 'CLOSER', took: 'SAID', off: true, n: 6, text: CALL }] }));
    const goal = { id: 'MICS', label: 'Mics, stands and cables', cost: 120, have: 61, left: 59, pct: 51, ready: false, picked: false };
    let tow = { made: 19, box: 61, goal };
    stub(SB.Gear, 'toward', () => tow);
    let bought = 0;
    stub(SB.Gear, 'buy', (s, id) => { bought++; return { ok: true, records: [], text: 'Mics: yours for $120.', cost: 120 }; });
    const press = (root) => { const b = q(root, '.rt-next'); if (!b) throw new Error('no GO ON button'); b.click(); };
    const cardNo = (root) => Number((/^(\d+) of/.exec(text(root, '.rt-count')) || [0, 0])[1]);
    const cardsN = (root) => Number((/of (\d+)$/.exec(text(root, '.rt-count')) || [0, 0])[1]);
    const toLast = (root) => { for (let i = 0; i < 12 && cardNo(root) < cardsN(root); i++) press(root); };

    stub(SB.Rooms, 'nextStarts', () => ({ night: null, band: null }));
    let R = mount('ratings', { showId: 's1' });
    const nCards = cardsN(R.root);
    ok(times(R.root.textContent, CALL) === 1, 'the first card prints the friend\'s call once (the same sentence twice is said once)', times(R.root.textContent, CALL));
    ok(qa(R.root, '.rt-callline').length === 1, 'as one typed line');
    let gl = text(R.root, '.rt-gear-l');
    ok(gl === '$19 tonight. $61 of $120 toward mics, stands and cables.', 'a show that made money: "$19 tonight. $61 of $120 toward ..."', gl);
    ok(!!q(R.root, '.rt-gear-track') && !q(R.root, '.rt-buy'), 'with the bar and no buy button while the box is short');
    ok(times(R.root.textContent, 'toward mics') === 1, 'the line is on the card once');
    R.done();
    /* a show that made nothing */
    tow = { made: 0, box: 61, goal };
    R = mount('ratings', { showId: 's1' });
    gl = text(R.root, '.rt-gear-l');
    ok(gl === 'Nothing for the box tonight. $61 of $120 toward mics, stands and cables.', 'a show that made nothing says so and still shows the bar', gl);
    R.done();
    tow = { made: -40, box: 61, goal };
    R = mount('ratings', { showId: 's1' });
    ok(/^Nothing for the box tonight\./.test(text(R.root, '.rt-gear-l')), 'a show that lost money says the same');
    R.done();
    /* the box has enough: the buy button is right there and buys on the spot */
    tow = { made: 80, box: 130, goal: Object.assign({}, goal, { have: 120, left: 0, pct: 100, ready: true }) };
    R = mount('ratings', { showId: 's1' });
    gl = text(R.root, '.rt-gear-l');
    ok(gl === 'There is enough in the box to buy mics, stands and cables.', 'a ready goal: "There is enough in the box to buy ..."', gl);
    let buy = q(R.root, '.rt-buy');
    ok(buy && /^BUY MICS, STANDS AND CABLES · \$120$/.test(buy.textContent), 'with BUY {PIECE} · {cost}', buy && buy.textContent);
    if (buy) { buy.click(); }
    ok(bought === 1 && !q(R.root, '.rt-buy') && /Bought\./.test(R.root.textContent), 'the button buys on the spot, through SB.Gear.buy, and says so', bought);
    R.done();
    /* no goal: everything owned, no line */
    tow = { made: 19, box: 61, goal: null };
    R = mount('ratings', { showId: 's1' });
    ok(!q(R.root, '.rt-gear') && !/toward/.test(R.root.textContent), 'nothing left to buy: no line');
    R.done();
    tow = { made: 19, box: 61, goal };

    /* no calls: nothing is drawn */
    unstub(); stub(SB.UI, 'go', (name, params) => { goes.push([name, params]); });
    stub(SB.Rooms, 'nextStarts', () => ({ night: null, band: null }));
    R = mount('ratings', { showId: 's1' });
    ok(!q(R.root, '.rt-callline'), 'a show with no calls draws no call line');
    const total = cardsN(R.root);
    toLast(R.root);
    ok(!q(R.root, '.rt-nextrows') && cardNo(R.root) === total && text(R.root, '.rt-title') !== 'The next one', 'no starts, no card: the last card is what it was', text(R.root, '.rt-title'));
    R.done();

    /* ================================================================== THE NEXT ONE */
    const day = show.day + 14, taken = [];
    const starts = () => ({ night: { roomId: show.roomId, room: 'The Test Room', day }, band: { requestId: 'q-test', bandId: 'b11', band: 'Paper Mill Stench', day: day + 1 } });
    stub(SB.Rooms, 'nextStarts', starts);
    stub(SB.Rooms, 'takeNext', (s, id) => { taken.push(id); return { ok: true, showId: 's-new', booked: true, held: false, needs: [], text: 'You took Friday at The Test Room. It\'s booked.', records: [] }; });
    let walking = null;
    stub(SB.Tutorial, 'current', () => walking);
    R = mount('ratings', { showId: 's1' });
    const base = total;
    ok(cardsN(R.root) === base + 1, 'THE NEXT ONE is one more card', cardsN(R.root) + ' vs ' + base);
    toLast(R.root);
    ok(cardNo(R.root) === cardsN(R.root) && text(R.root, '.rt-title').toUpperCase().indexOf('THE NEXT ONE') >= 0, 'it is the last card', text(R.root, '.rt-title'));
    const dowB = SB.time.fmt(day + 1, 'dow'), dB = SB.time.date(day + 1).d, dowN = SB.time.fmt(day, 'dow'), dN = SB.time.date(day).d;
    const ord = (n) => { const s = ['th', 'st', 'nd', 'rd'], v2 = n % 100; return n + (s[(v2 - 20) % 10] || s[v2] || s[0]); };
    ok(text(R.root, '.rt-next-band .rt-next-t') === 'Paper Mill Stench wrote about ' + dowB + ' the ' + ord(dB) + '.', 'a band row: "{band} wrote about {dow} the {d}."', text(R.root, '.rt-next-band .rt-next-t'));
    ok(text(R.root, '.rt-next-night .rt-next-t') === 'The Test Room has ' + dowN + ' the ' + ord(dN) + ' open, and they’d have you back.', 'a night row: "{room} has {dow} the {d} open, and they\'d have you back."', text(R.root, '.rt-next-night .rt-next-t'));
    const om = q(R.root, '.rt-openmsg');
    ok(om && om.textContent === 'OPEN THEIR MESSAGE', 'OPEN THEIR MESSAGE');
    om.click();
    ok(goes.length && goes[goes.length - 1][0] === 'inbox' && goes[goes.length - 1][1].requestId === 'q-test', 'it leaves the ratings for that message on the phone', JSON.stringify(goes[goes.length - 1]));
    goes.length = 0;
    const tk = q(R.root, '.rt-takenight');
    ok(tk && tk.textContent === 'TAKE THAT NIGHT', 'TAKE THAT NIGHT');
    /* the walkthrough is still on: the card stays and the notebook is promised */
    walking = { step: 'FEED' };
    tk.click();
    ok(taken.length === 1 && taken[0] === 's1', 'it calls SB.Rooms.takeNext once, for this show', taken.join(','));
    let rowT = text(R.root, '.rt-next-night');
    ok(rowT.indexOf('It’s booked: ' + dowN + ' the ' + ord(dN) + ' at The Test Room.') >= 0, 'the row then says it is booked', rowT);
    ok(rowT.indexOf('It’s in your notebook when you’re done here.') >= 0, 'with the walkthrough on it adds "It\'s in your notebook when you\'re done here."', rowT);
    ok(!q(R.root, '.rt-takenight') && goes.length === 0 && cardNo(R.root) === cardsN(R.root), 'and the screen does not change: the feed and the folder steps still come');
    R.done();
    /* a second look at the card still says it is booked (the engine has turned the night off) */
    R = mount('ratings', { showId: 's1' });
    R.done();
    /* the walkthrough is over: the press opens that show's page */
    taken.length = 0; goes.length = 0; walking = null;
    R = mount('ratings', { showId: 's1' });
    toLast(R.root);
    q(R.root, '.rt-takenight').click();
    ok(taken.length === 1 && goes.length === 1 && goes[0][0] === 'show' && goes[0][1].showId === 's-new', 'with no walkthrough the press opens the new show\'s page', JSON.stringify(goes));
    ok(text(R.root, '.rt-next-night').indexOf('It’s booked:') >= 0 && text(R.root, '.rt-next-night').indexOf('notebook when') < 0, 'and the row says it is booked without the notebook line');
    R.done();
    /* the room wants something first: takeNext's own words */
    stub(SB.Rooms, 'takeNext', () => ({ ok: true, showId: 's-held', booked: false, held: true, needs: [{ k: 'DEPOSIT', text: 'a deposit' }], text: 'The Test Room is holding Friday for you until you send a deposit.', records: [] }));
    goes.length = 0;
    R = mount('ratings', { showId: 's1' }); toLast(R.root);
    q(R.root, '.rt-takenight').click();
    ok(text(R.root, '.rt-next-night').indexOf('The Test Room is holding Friday for you until you send a deposit.') >= 0, 'a held night says what the room wants first, in takeNext\'s words');
    R.done();
    /* a refusal says its why and the button stays */
    stub(SB.Rooms, 'takeNext', () => ({ ok: false, code: 'TAKEN', why: 'That night has gone.' }));
    R = mount('ratings', { showId: 's1' }); toLast(R.root);
    q(R.root, '.rt-takenight').click();
    ok(text(R.root, '.rt-next-note').indexOf('That night has gone.') >= 0 && !!q(R.root, '.rt-takenight'), 'a night that has gone says so and the card stays');
    R.done();
    /* only a band, only a night */
    stub(SB.Rooms, 'nextStarts', () => ({ night: null, band: starts().band }));
    R = mount('ratings', { showId: 's1' }); toLast(R.root);
    ok(!!q(R.root, '.rt-next-band') && !q(R.root, '.rt-next-night'), 'with only a band, only the band\'s row');
    R.done();
    stub(SB.Rooms, 'nextStarts', () => ({ night: starts().night, band: null }));
    R = mount('ratings', { showId: 's1' }); toLast(R.root);
    ok(!q(R.root, '.rt-next-band') && !!q(R.root, '.rt-next-night'), 'with only a night, only the night\'s row');
    press(R.root);
    ok(goes.length && goes[goes.length - 1][0] === 'feed', 'GO ON on the last card still goes to the feed', JSON.stringify(goes[goes.length - 1]));
    R.done();
    unstub();

    /* ================================================================== the money page */
    f = scene(); f.state.money.fund = 70;
    SB.UI.start(f.state);
    stub(SB.UI, 'go', () => {});
    let M = mount('money', {});
    const rowsG = qa(M.root, '.p2m-gearrow'), list = SB.Gear.list(f.state), g0 = SB.Gear.goal(f.state);
    ok(rowsG.length === list.length && list.length > 2, 'the money page lists every piece of gear', rowsG.length);
    const saving = qa(M.root, '.p2m-gearsaving');
    ok(saving.length === 1 && saving[0].textContent === 'SAVING FOR THIS' && saving[0].getAttribute('data-saving') === g0.id, 'the goal piece is marked SAVING FOR THIS', saving.map(s => s.textContent).join('|'));
    const unowned = list.filter(x => !x.owned);
    ok(qa(M.root, '.p2m-gearsave').length === unowned.length - 1 && qa(M.root, '.p2m-gearsave').every(b => b.textContent === 'SAVE FOR THIS'), 'every other piece you do not own has SAVE FOR THIS');
    const row0 = q(M.root, '.p2m-gearrow[data-gear="' + unowned[0].id + '"]');
    ok(/\d of \$[\d,]+/.test(text(row0, '.p2m-gearn')) || /\$\d+ of \$[\d,]+/.test(text(row0, '.p2m-gearn')), 'each piece shows a bar and "{have} of {cost}" from the cash box', text(row0, '.p2m-gearn'));
    ok(!!q(row0, '.p2m-gearfill'), 'with its bar');
    const sayT = text(M.root, '.p2m-gearcard');
    ok(sayT.indexOf('Bought once and kept. Gear comes out of the cash box, and the cash box is what your shows make.') >= 0, 'the card says gear comes out of the cash box');
    ok(/CASH BOX/.test(text(M.root, '.p2m-env .p2m-envtag')) && /SHOW MONEY/.test(text(M.root, '.p2m-env .p2m-envtag')), 'the cash box tag says "show money"', text(M.root, '.p2m-env .p2m-envtag'));
    const bankTag = text(M.root, '.p2m-stmtwrap .p2m-envtag');
    ok(f.state.money.bank === null || f.state.money.bank === undefined || /THE DAY JOB, RENT AND BILLS/.test(bankTag), 'the account tag says "the day job, rent and bills"', bankTag);
    /* SAVE FOR THIS calls setGoal on the spot */
    const other = unowned.filter(x => x.id !== g0.id)[0], real = SB.Gear.setGoal; let setCalls = [];
    stub(SB.Gear, 'setGoal', (s, id) => { setCalls.push(id); return real(s, id); });
    q(M.root, '.p2m-gearrow[data-gear="' + other.id + '"] .p2m-gearsave').click(); M.hooks.update();
    ok(setCalls.length === 1 && setCalls[0] === other.id && f.state.gear.goal === other.id, 'SAVE FOR THIS calls SB.Gear.setGoal', setCalls.join(','));
    const saving2 = qa(M.root, '.p2m-gearsaving');
    ok(saving2.length === 1 && saving2[0].getAttribute('data-saving') === other.id && !!q(M.root, '.p2m-gearrow[data-gear="' + g0.id + '"] .p2m-gearsave'), 'the mark moves to the picked piece, and the old goal can be picked again');
    /* a buy that is refused shows the engine's why on the row */
    f.state.money.fund = 99999; M.hooks.update();
    const cheap = SB.Gear.list(f.state).filter(x => x.ok)[0];
    ok(!!cheap, 'with a full box something can be bought');
    if (cheap) {
      const why = 'The cash box is $5 short. Gear comes out of show money.';
      stub(SB.Gear, 'buy', () => ({ ok: false, code: 'NO_MONEY', why }));
      q(M.root, '.p2m-gearbtn[data-fk="gear-' + cheap.id + '"]').click();
      ok(text(q(M.root, '.p2m-gearrow[data-gear="' + cheap.id + '"]'), '.p2m-gearwhy') === why, 'a refused buy shows the engine\'s why on the row', text(q(M.root, '.p2m-gearrow[data-gear="' + cheap.id + '"]'), '.p2m-gearwhy'));
    }
    M.done();
    unstub();
  } catch (e) {
    process.stdout.write(MARK + JSON.stringify({ fatal: String(e && e.stack || e).slice(0, 1200), checks }) + '\n');
    return;
  }
  process.stdout.write(MARK + JSON.stringify({ checks }) + '\n');
}

if (process.env.AFTER5_CHILD === '1' && require.main === module) child();
