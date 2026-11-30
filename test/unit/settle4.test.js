'use strict';
// settle4.test — round 4, lane w2-night: the settle on the show night (js/ui/screens/night.js), mounted under the fake DOM of
// test/uismoke.js on the golden show.
//   * ONE line leads: the settle's first money line is "<paid> paid × $<price> = $<sale> in the box", with the receipt's own heads;
//   * every other count is in ONE note: "came through the door" and "fullest" are on the settle exactly once, inside it, and the note
//     always ends on the loose-door line; a count that is not known is left out;
//   * every band's row has a pay line with its sum (a promise, a promise plus a share, a share of what was left, nothing promised);
//   * a band paid part up front and the rest tonight is not short-paid: no "owed / paid" line, and it answers as paid in full;
//   * a losing settle says where the money went, biggest first, and the sentence adds up; the pocket money is part of that loss;
//   * a night that made money after spending joins "you keep" to "you made";
//   * an answer to a night card that does not go through leaves the card on the table with its tabs live, and says so;
//   * the slip of the last answer and the call strip do not lie over a card that needs an answer;
//   * the doors sign names load-in and doors.
// The game and the fake DOM load in a child process (the test is its own child), so this file leaves nothing global behind.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const MARK = '@@SETTLE4@@';

module.exports = function (t) {
  const smoke = path.join(ROOT, 'test', 'uismoke.js');
  if (!fs.existsSync(smoke) || !fs.existsSync(path.join(ROOT, 'js', 'ui', 'screens', 'night.js'))) { t.note('skipped: the interface files are not there'); return; }
  const r = cp.spawnSync(process.execPath, [__filename], { encoding: 'utf8', timeout: 170000, maxBuffer: 64 * 1024 * 1024, env: Object.assign({}, process.env, { SETTLE4_CHILD: '1' }) });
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
    const K = SB.UI.screens, NS = SB.NightSettle, $ = (n) => SB.text.money(n), U = SB.Content.ui.night;
    const LOOSE = U.looseDoor;

    /* the golden show on its night, with one thing changed; the interface started on it */
    function scene(tweak) {
      const f = golden.build(SB, { notebook: true }); f.withLuck(); f.show.night = null;
      f.state.settings = Object.assign({}, f.state.settings, { noText: false });      // the words are on
      if (f.state.clock.day < f.show.day) f.state.clock.day = f.show.day;
      if (tweak) tweak(f);
      SB.UI.start(f.state);
      return f;
    }
    const printing = (f, n) => f.state.money.ledger.push({ day: f.show.day - 5, cat: 'PRINT', amount: -n, showId: 's1', memo: '' });
    const mount = (params) => { const root = doc.createElement('main'); doc.body.appendChild(root); const hooks = K.night.mount(root, params) || {}; return { root, hooks, done() { if (hooks.unmount) hooks.unmount(); root.remove(); } }; };
    const q = (root, sel) => root.querySelector(sel), qa = (root, sel) => Array.prototype.slice.call(root.querySelectorAll(sel));
    const text = (root, sel) => { const e = q(root, sel); return e ? e.textContent : ''; };
    const times = (s, part) => String(s).split(part).length - 1;
    const toasts = () => { const b = doc.getElementById('toasts'); return b ? b.textContent : ''; };
    /* open the doors and answer every card with its first live answer, to the pay sheet */
    function openDoors(N) { const b = q(N.root, '[data-fk="open"]'); if (!b) throw new Error('no doors sign'); b.click(); N.hooks.flush(); }
    function toSheet(N, each) {
      openDoors(N);
      for (let i = 0; i < 40; i++) {
        const nt = q(N.root, '.nt-note'); if (!nt) break;
        if (each) each(nt);
        q(nt, '.nt-tab:not([disabled])').click(); N.hooks.flush();
      }
      const sk = q(N.root, '[data-fk="skip"]'); if (sk) { sk.click(); N.hooks.flush(); }
      if (!q(N.root, '.fn-sheet')) throw new Error('the night did not reach the pay sheet');
    }
    /* the first thing on a sheet that names money */
    const firstMoney = (sheet) => { const all = qa(sheet, 'p, li'); for (const e of all) if (/\$\d/.test(e.textContent)) return e; return null; };
    const dollars = (s) => (String(s).match(/\$[\d,]+/g) || []).map(x => Number(x.replace(/[$,]/g, '')));

    /* ------------------------------------------------------------------ the words by themselves */
    ok(NS && typeof NS.paidLine === 'function' && typeof NS.countsNote === 'function' && typeof NS.payLine === 'function' && typeof NS.whyLine === 'function', 'SB.NightSettle carries the settle\'s words');
    ok(NS.paidLine({ paid: 44, price: 7, sale: 308, donation: false }) === '44 paid × $7 = $308 in the box', 'the one line: "44 paid × $7 = $308 in the box"', NS.paidLine({ paid: 44, price: 7, sale: 308 }));
    const n3 = NS.countsNote({ paid: 44, clicker: 41, came: 46, comps: 0, peak: 39, donation: false }, true);
    ok(n3 === 'Your clicker says 41, 46 came through the door in all, and the room was fullest at 39. ' + LOOSE, 'the one note holds the three other counts and ends on the loose-door line', n3);
    ok(/^The clicker counted 41 on its own, /.test(NS.countsNote({ clicker: 41, came: 46, peak: 39 }, false)), 'a clicker nobody pressed keeps its own wording');
    const n1 = NS.countsNote({ paid: 44, clicker: null, came: 46, comps: null, peak: null }, false);
    ok(n1 === '46 came through the door in all. ' + LOOSE, 'a count that is not known is left out of the note', n1);
    ok(NS.countsNote({ paid: 44, clicker: null, came: null, peak: null }, false) === '' && NS.countsNote(null, true) === '', 'no counts, no note');
    ok(/9 on the guest list/.test(NS.countsNote({ clicker: 99, came: 109, comps: 9, peak: 91 }, false)), 'the guest list is named where it explains the gap');
    ok(!/nothing/.test(n3) && times(n3, 'came through the door') === 1 && times(n3, 'fullest') === 1, 'each count is said once');
    ok(NS.signTimes(19 * 60) === 'LOAD-IN 6:00 · DOORS 7:00', 'the sign\'s line: "LOAD-IN 6:00 · DOORS 7:00"', NS.signTimes(19 * 60));
    ok(NS.signTimes(null) === '', 'no doors time, no line');

    /* ------------------------------------------------------------------ the golden night: the sheet, then paid out */
    let f = scene(f => printing(f, 30)), N = mount({ showId: 's1' });
    const doors = f.show.bill.doors;
    ok(text(N.root, '.nc-sign').indexOf(NS.signTimes(doors)) >= 0 && /LOAD-IN \d+:\d\d · DOORS \d+:\d\d/.test(text(N.root, '.nc-sign')), 'the doors sign names load-in and doors', text(N.root, '.nc-sign'));
    let sawNoteUnderSlip = false, sawCallUnderNote = false, roomChip = 0, cards = 0;
    toSheet(N, () => { cards++; if (q(N.root, '.fn-slip')) sawNoteUnderSlip = true; if (q(N.root, '.nt-call')) sawCallUnderNote = true; if (q(N.root, '.fn-room')) roomChip++; });
    ok(cards === 0 || roomChip === cards, 'while the night is on, "in the room now" is on the table', roomChip + ' of ' + cards);
    ok(!q(N.root, '.fn-room') && !!q(N.root, '.nt-counter'), 'at the settle it is put away, and the clicker stays');
    ok(!sawNoteUnderSlip, 'the slip of the last answer is never left over a card that needs an answer');
    ok(!sawCallUnderNote, 'the call strip is put away while a card has the table');
    let sheet = q(N.root, '.fn-sheet'), rc = SB.Night.receipt(f.state, 's1'), v = SB.Night.settleView(f.state, 's1');
    ok(rc && rc.heads && Array.isArray(rc.went), 'the receipt carries heads and went (wave 1)', JSON.stringify(rc && rc.heads));
    const hd = rc.heads, want = hd.paid + ' paid × ' + $(hd.price) + ' = ' + $(hd.sale) + ' in the box';
    let fm = firstMoney(sheet);
    ok(fm && fm.textContent === want, 'the pay sheet\'s first money line is the paid line, with the receipt\'s heads', (fm && fm.textContent) + ' / ' + want);
    ok(/^\d+ paid × \$[\d,]+ = \$[\d,]+ in the box$/.test(fm ? fm.textContent : ''), 'it reads "<paid> paid × $<price> = $<sale> in the box"');
    let st = sheet.textContent, nt = text(sheet, '.fn-counts-note');
    ok(times(st, 'came through the door') === 1 && times(nt, 'came through the door') === 1, '"came through the door" is on the sheet exactly once, inside the note', times(st, 'came through the door'));
    ok(times(st, 'fullest') === 1 && times(nt, 'fullest') === 1, '"fullest" is on the sheet exactly once, inside the note', times(st, 'fullest'));
    ok(qa(sheet, '.fn-counts-note').length === 1 && nt.slice(-LOOSE.length) === LOOSE, 'there is one note and it ends on the loose-door line', nt);
    ok(nt === NS.countsNote(hd, false), 'the note holds the receipt\'s counts', nt);
    ok(times(st, 'loose') === 1 && !/in the room|On the clicker|cash box says/.test(st), 'no other head count is on the sheet');
    ok(f.state.story && f.state.story.seenLooseDoor === true, 'that the loose-door line was seen is still written to the save');
    ok(!!q(sheet, '[data-tut="settle-counts"]') && !!q(sheet, '[data-tut="settle-receipt"]') && !!q(sheet, '[data-tut="settle-pay"]'), 'the tours\' marks are still on the sheet (settle-counts, settle-receipt, settle-pay)');
    /* every band's row has its pay line */
    const bandRows = (sh) => qa(sh, '.fn-row').filter(r => !!q(r, '.fn-row-kind'));
    let rows = bandRows(sheet);
    ok(rows.length === f.show.bill.slots.length && rows.every(r => text(r, '.fn-row-sum').length > 0), 'every band on the bill has a row with a pay line', rows.map(r => text(r, '.fn-row-sum')).join(' | '));
    const tr = v.rows.filter(r => r.who === 'TOURING')[0], tSum = text(q(sheet, '.fn-row[data-row="touring"]'), '.fn-row-sum'), tD = dollars(tSum);
    ok(/^promised \$150, plus \$[\d,]+ as their share of what was left$/.test(tSum) && tD[0] + tD[1] === tr.agreed, 'a promise plus a share shows both, and they add up to the row', tSum + ' / ' + tr.agreed);
    ok(text(q(sheet, '.fn-row[data-row="local:b11"]'), '.fn-row-sum') === 'promised $20' && text(q(sheet, '.fn-row[data-row="local:b13"]'), '.fn-row-sum') === 'promised $60', 'a flat promise reads "promised $N"');
    ok(qa(sheet, '.fn-rc-row').length === 4 && /^You made \$/.test(text(sheet, '.fn-rc-made')), 'the receipt keeps its four rows and the bold line');
    const keepS = 'You keep ' + $(rc.share) + ' tonight. $30 had already gone out on printing, so the show made you ' + $(rc.made) + '.';
    ok(text(sheet, '.fn-rc-why') === keepS, 'made money after spending: "you keep" is joined to "you made"', text(sheet, '.fn-rc-why'));
    /* giving a band more moves the bold line and its sentence together */
    const more = qa(sheet, '.fn-step-btn').filter(b => b.textContent === '+' && !b.disabled)[0];
    if (more) {
      more.click();
      const step = v.step || 5;
      ok(text(sheet, '.fn-rc-made') === 'You made ' + $(rc.made - step) && text(sheet, '.fn-rc-why').indexOf('You keep ' + $(rc.share - step) + ' tonight.') === 0, 'a band given more: the bold line and the sentence under it move together', text(sheet, '.fn-rc-why'));
      qa(sheet, '.fn-step-btn').filter(b => b.textContent === '−' && !b.disabled)[0].click();
      ok(text(sheet, '.fn-rc-why') === keepS, 'and back');
    } else note('no band on the golden sheet could be given more');
    q(sheet, '.fn-pay').click(); N.hooks.flush();
    let env = q(N.root, '.nt-envelope.is-done');
    ok(!!env && f.show.status === 'PLAYED', 'PAY EVERYBODY pays the night out');
    rc = SB.Night.receipt(f.state, 's1');
    fm = env ? firstMoney(env) : null;
    ok(fm && fm.textContent === want && rc.heads.paid === hd.paid, 'paid out, the envelope leads with the same line', fm && fm.textContent);
    st = env.textContent;
    ok(times(st, 'came through the door') === 1 && times(st, 'fullest') === 1 && times(text(env, '.fn-counts-note'), 'fullest') === 1 && times(st, 'loose') === 1, 'and holds the other counts once, in the one note');
    ok(qa(env, '.fn-rc-row').length === 4 && text(env, '.nt-hero-n') === 'You made ' + $(rc.made), 'the receipt\'s four rows and the bold "You made"', text(env, '.nt-hero-n'));
    ok(text(env, '.fn-rc-why') === 'You keep ' + $(rc.share) + ' tonight. $30 had already gone out on printing, so the show made you ' + $(rc.made) + '.', 'the sentence under it joins "you keep" and "you made"', text(env, '.fn-rc-why'));
    ok(qa(env, '.nt-env-say').length >= f.show.bill.slots.length, 'the bands still say their piece as they are paid');
    N.done();
    /* the played show opened again */
    N = mount({ showId: 's1' });
    env = q(N.root, '.nt-envelope.is-done');
    fm = env ? firstMoney(env) : null;
    ok(fm && fm.textContent === want && times(env.textContent, 'came through the door') === 1 && times(env.textContent, 'fullest') === 1, 'a played show opened again reads the same', fm && fm.textContent);
    N.done();

    /* ------------------------------------------------------------------ money up front, the rest tonight */
    f = scene(f => { f.show.bill.slots[2].upfront = 30; });
    N = mount({ showId: 's1' }); toSheet(N);
    sheet = q(N.root, '.fn-sheet');
    const upSum = text(q(sheet, '.fn-row[data-row="local:b13"]'), '.fn-row-sum');
    ok(upSum === 'promised $60. Already paid up front: $30. Tonight: $30.', 'a band paid part up front: the promise, what it has had, what it gets tonight', upSum);
    q(sheet, '.fn-pay').click(); N.hooks.flush();
    env = q(N.root, '.nt-envelope.is-done');
    ok(!!env && qa(env, '.nt-env-line.is-short').length === 0 && qa(env, '.nt-env-owed').length === 0 && !/owed \$/.test(env.textContent), 'paid $30 before and $30 tonight on a $60 promise: no short-paid line');
    ok(SB.Bands.settleKind(f.state, 's1', 'b13') === 'AGREED', 'and the band counts as paid in full', SB.Bands.settleKind(f.state, 's1', 'b13'));
    const saidUp = SB.Bands.settleLine(f.state, 's1', 'b13', { paid: 30, agreed: 30 });
    ok(saidUp && env.textContent.indexOf(saidUp) >= 0, 'what it says as it is paid is the paid-in-full line', saidUp);
    rc = SB.Night.receipt(f.state, 's1');
    ok(text(env, '.fn-rc-why') === 'You keep ' + $(rc.share) + ' tonight. $30 had already gone to the bands up front, so the show made you ' + $(rc.made) + '.', 'the money up front is what joins "you keep" to "you made"', text(env, '.fn-rc-why'));
    N.done();

    /* ------------------------------------------------------------------ a share of the door shows its sum */
    f = scene(f => { f.show.deal = Object.assign({}, f.show.deal, { shape: 'DOOR', pct: 0.64, guarantee: 0 }); });
    N = mount({ showId: 's1' }); toSheet(N);
    sheet = q(N.root, '.fn-sheet'); v = SB.Night.settleView(f.state, 's1');
    const dr = v.rows.filter(r => r.who === 'TOURING')[0], dSum = text(q(sheet, '.fn-row[data-row="touring"]'), '.fn-row-sum'), dm = /^64% of the \$([\d,]+) left after the room and sound = \$([\d,]+)$/.exec(dSum);
    ok(!!dm, 'a share reads "{pct}% of the {base} left after the room and sound = {amount}"', dSum);
    if (dm) {
      const base = Number(dm[1].replace(/,/g, '')), amt = Number(dm[2].replace(/,/g, ''));
      ok(amt === dr.agreed && Math.round(0.64 * base) === amt && base === v.door.total - v.rows.filter(r => r.who === 'ROOM' || r.who === 'SOUND' || r.who === 'SECURITY').reduce((s, r) => s + r.agreed, 0), 'and the sum is the settle\'s own: the door less the room and sound, times the share, is the row', base + ' ' + amt + ' ' + dr.agreed);
    }
    ok(bandRows(sheet).every(r => text(r, '.fn-row-sum').length > 0), 'every band row has a pay line on a door deal too');
    /* a sum that would not come out to the row's own figure is not printed: the row keeps "as agreed" */
    const off = NS.payLine(v, Object.assign({}, dr, { agreed: dr.agreed + 7 }), f.show.deal, null, 'as agreed: the touring band\'s share');
    ok(off === 'as agreed: the touring band\'s share', 'a share the screen cannot reproduce to the dollar keeps "as agreed: {why}"', off);
    ok(NS.payLine(v, { who: 'LOCAL', agreed: 0, upfront: 0, expects: { agreed: false } }, f.show.deal, { pay: null, fee: 0 }, '') === U.payNothing, 'a band promised nothing still has a pay line', U.payNothing);
    ok(/64% of what was left after the room and sound, and nothing was left/.test(NS.payLine(v, { who: 'TOURING', agreed: 0, upfront: 0 }, f.show.deal, null, '')), 'a share of a door that left nothing says so (it is never "nothing was promised")');
    ok(NS.payLine(v, { who: 'LOCAL', agreed: 35, upfront: 0 }, f.show.deal, { pay: 'SHARE' }, '') === 'their cut of what was left after the promises = $35', 'a local on a cut shows its cut');
    N.done();

    /* ------------------------------------------------------------------ a loss says where the money went */
    f = scene(f => { f.show.door.price = 1; f.show.deal = Object.assign({}, f.show.deal, { shape: 'GUARANTEE', guarantee: 400 }); printing(f, 30); });
    N = mount({ showId: 's1' }); toSheet(N);
    sheet = q(N.root, '.fn-sheet'); rc = SB.Night.receipt(f.state, 's1');
    ok(rc.made < 0 && rc.went.length > 0, 'the night loses money', rc.made);
    let why = text(sheet, '.fn-rc-why'), big = rc.went[0];
    ok(/^You lost \$/.test(text(sheet, '.fn-rc-made')) && why.indexOf('The door took ' + $(rc.door) + '. ' + $(big.amount) + ' went to ' + big.label) === 0, 'under "You lost": the door, then the biggest part of where it went, by name', why);
    ok(why.indexOf('so ' + $(-rc.made) + ' came from you.') > 0, 'and it ends on what came from you', why);
    let d = dollars(why);
    ok(d.length >= 4 && d[0] - d.slice(1, -1).reduce((s, x) => s + x, 0) === -d[d.length - 1], 'the sentence adds up: the door less every part named is the loss', d.join(' '));
    ok(why.indexOf($(rc.went[1].amount)) > 0 && !/less|should have|could have/i.test(why), 'the second biggest is named too, and nothing says a band could have taken less', why);
    ok(!/own pocket/.test(why), 'before the gap is covered nothing says it came from your pocket yet');
    ok(bandRows(sheet).every(r => text(r, '.fn-row-sum').length > 0) && text(q(sheet, '.fn-row[data-row="touring"]'), '.fn-row-sum') === 'promised $400', 'every band row has its pay line on a short night', text(q(sheet, '.fn-row[data-row="touring"]'), '.fn-row-sum'));
    const cover = q(sheet, '.nt-tab[data-option="POCKET"]');
    ok(cover && !cover.disabled, 'the gap can be covered from your pocket');
    cover.click(); N.hooks.flush();
    env = q(N.root, '.nt-envelope.is-done'); rc = SB.Night.receipt(f.state, 's1');
    why = env ? text(env, '.fn-rc-why') : '';
    ok(rc.settled && rc.pocket > 0 && text(env, '.nt-hero-n') === 'You lost ' + $(-rc.made), 'paid out of pocket, the bold line is the loss', text(env, '.nt-hero-n'));
    ok(why.indexOf($(rc.went[0].amount) + ' went to ' + rc.went[0].label + ' as promised') > 0, 'the losing settle names the biggest part from receipt.went', why);
    d = dollars(why.split(' came from you.')[0]);
    ok(d[0] === rc.door && d[d.length - 1] === -rc.made && d[0] - d.slice(1, -1).reduce((s, x) => s + x, 0) === rc.made, 'and still adds up to the loss', d.join(' '));
    ok(why.indexOf($(rc.pocket) + ' of that came out of your own pocket to pay everybody what you promised.') > 0, 'the pocket money is said as part of the same loss, never as a second result', why);
    ok(times(env.textContent, 'You lost') === 1, '"You lost" is said once');
    N.done();

    /* ------------------------------------------------------------------ a card that will not move */
    f = scene(); N = mount({ showId: 's1' }); openDoors(N);
    let card = q(N.root, '.nt-note');
    if (!card) note('the golden night put no card on the table: the refused answer was not tried');
    else {
      const title = text(card, '.nt-note-title'), live = qa(card, '.nt-tab:not([disabled])').length, realNext = SB.Night.next, at = JSON.stringify(f.show.night.at);
      const again = (label, fake, wantToast) => {
        SB.Night.next = fake;
        try { q(N.root, '.nt-note .nt-tab:not([disabled])').click(); N.hooks.flush(); } finally { SB.Night.next = realNext; }
        const c2 = q(N.root, '.nt-note');
        ok(!!c2 && text(c2, '.nt-note-title') === title && qa(c2, '.nt-tab:not([disabled])').length === live && live > 0, label + ': the card is back on the table with its tabs live', c2 ? text(c2, '.nt-note-title') : 'no card');
        ok(toasts().indexOf(wantToast) >= 0, label + ': and a line says it did not go through', toasts());
        ok(JSON.stringify(f.show.night.at) === at, label + ': the night itself has not moved');
      };
      again('a refused answer', () => ({ ok: false, code: 'INVALID', why: 'Not while the band is loading in.' }), 'Not while the band is loading in.');
      again('an answer that comes back empty', () => ({ ok: true, records: [] }), U.noGo);
      again('an answer that throws', () => { throw new Error('boom'); }, U.noGo);
      again('the same card handed back', (s, id) => ({ ok: true, records: [], stop: JSON.parse(JSON.stringify(s.shows[id].night.at)) }), U.noGo);
      /* a table thing pressed while the card waits says its own line and that the note is waiting; the card stays */
      q(N.root, '.nt-watch').click();
      ok(text(N.root, '.nt-now-line').indexOf(U.cardWaits) > 0 && !!q(N.root, '.nt-note') && JSON.stringify(f.show.night.at) === at, 'the watch pressed while a card waits: its line, then "the note is still waiting"', text(N.root, '.nt-now-line'));
      /* a number key answers the card from anywhere on the night (here: with the keyboard on the watch) */
      const key = vm.runInThisContext('(function (k) { return new FakeEvent("keydown", { bubbles: true, key: k }); })');
      q(N.root, '.nt-watch').dispatchEvent(key('9')); q(N.root, '.nt-watch').dispatchEvent(key('x'));
      ok(JSON.stringify(f.show.night.at) === at, 'a key that is no answer does nothing');
      q(N.root, '.nt-watch').dispatchEvent(key('1')); N.hooks.flush();
      const cK = q(N.root, '.nt-note');
      ok(JSON.stringify(f.show.night.at) !== at, '"1" answers the card with the keyboard anywhere on the night', cK ? text(cK, '.nt-note-title') : 'no card');
      if (!cK) { N.done(); f = scene(); N = mount({ showId: 's1' }); openDoors(N); }
      /* and the real answer moves the night on */
      const at2 = JSON.stringify(f.show.night.at), id2 = f.show.night.at.decision ? f.show.night.at.decision.id : '';
      q(N.root, '.nt-note .nt-tab:not([disabled])').click(); N.hooks.flush();
      const c3 = q(N.root, '.nt-note'), now = f.show.night && f.show.night.at ? f.show.night.at : null;
      ok(JSON.stringify(now) !== at2 && !(now && now.decision && now.decision.id === id2), 'the real answer moves the night on', c3 ? text(c3, '.nt-note-title') : 'no card');
      ok(!(c3 && q(N.root, '.fn-slip')), 'and the slip of that answer is not left over the next card');
    }
    N.done();
  } catch (e) {
    process.stdout.write(MARK + JSON.stringify({ fatal: String(e && e.stack || e).slice(0, 1200), checks }) + '\n');
    return;
  }
  process.stdout.write(MARK + JSON.stringify({ checks }) + '\n');
}

if (process.env.SETTLE4_CHILD === '1' && require.main === module) child();
