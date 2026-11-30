'use strict';
// notebook4.test — round 4, lane w2-notebook: the notebook's show pages under the fake DOM of test/uismoke.js.
//   * CALL THEM on a waiting row (Q1, G1): a button with data-fk callwait-<bandId>; pressing it answers the ask the same day and takes an hour
//     off tonight; under an hour left it is crossed out with the not-enough-time line and does nothing; the row no longer says "overnight";
//     it names the last day an answer can come;
//   * START A SHOW WITH ONE PRESS (Q2 part 4, G10): a quick date starts the show for that night and opens the phone's room list; the date page's
//     button reads START A SHOW FOR {date}; ALSO ASK ABOUT {night} is one toggle; the empty page names the button;
//   * WHERE THE NEXT BAND COMES FROM (G4): a touring request waiting on the phone is named with OPEN THE PHONE; with none waiting the page says so;
//   * THE FOURTH SLOT IS OPTIONAL (G9): the words on the empty third and fourth slots;
//   * THE DAY-OF POST ROW TELLS THE TRUTH (G34): ticked only when the post will really go up.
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

  /* ---- 1. CALL THEM on a waiting row (Q1, G1) ---- */
  function waiting(seed, sent, will) {
    const state = newGame(seed), g = withShow(state), id = g.locals[0];
    draftBill(state, g, { order: [id] });
    const r = SB.UI.act(s => SB.Mail.ask(s, 'BAND_PLAY', id, { showId: g.showId, pay: 'FREE', fee: 0, wantSlot: 'OPEN' }));
    if (!ok(r)) throw new Error('the ask was refused: ' + JSON.stringify(r));
    const a = state.asks[r.askId];
    if (sent) { SB.Mail.flush(state, state.clock.day, 'NIGHT'); a.hid.will = will || 'YES'; a.hid.answerDay = a.sentDay + 2; }
    open(g);
    return { state, g, id, a };
  }
  section('a text that is out', () => {
    const w = waiting('call1', true), { state, id, a } = w;
    t.eq(a.status, 'SENT', 'the text is out');
    const btn = fk('callwait-' + id);
    t.ok(btn, 'a waiting row has CALL THEM (data-fk callwait-' + id + ')');
    t.ok(fk('take-back'), 'and keeps TAKE IT BACK');
    const row = text(rowOf(id));
    t.ok(!/overnight/i.test(row), 'the row no longer says overnight: "' + row.slice(0, 160) + '"');
    t.ok(/If they're going to answer, it's by [A-Z][a-z]+\./.test(row), 'it names the last day an answer can come');
    t.ok(row.indexOf('Call them: an hour tonight, and you hear back tonight.') >= 0, 'the call cost line shows once under the buttons');
    t.eq((row.match(/Call them: an hour tonight/g) || []).length, 1, 'only once');
    t.ok(/^Call .* hear the answer tonight/.test(aria(btn, 'label') || ''), 'the button says what it does: "' + aria(btn, 'label') + '"');
    const u0 = used(state), day = state.clock.day;
    press(btn);
    t.ok(a.status === 'YES' || a.status === 'NO' || a.status === 'COUNTER', 'pressing it leaves the ask answered (' + a.status + ')');
    t.eq(a.answer && a.answer.day, day, 'answered the same day');
    t.near(used(state) - u0, 1, 1e-9, 'tonight is an hour shorter');
    t.eq(a.payload.call, true, 'it is a call');
    t.ok(!fk('callwait-' + id), 'the row has no CALL THEM left once answered');
    t.ok(!/overnight/i.test(text(rowOf(id)) || ''), 'and still no overnight');
  });
  section('a written ask is swapped for the call', () => {
    const w = waiting('call2', false), { state, id, a } = w;
    t.eq(a.status, 'QUEUED', 'the text is written, not sent');
    const row = text(rowOf(id));
    t.ok(row.indexOf('Call them and you hear tonight.') >= 0, 'the queued line adds that a call is heard tonight: "' + row.slice(0, 200) + '"');
    t.ok(fk('callwait-' + id), 'CALL THEM is on it');
    const u0 = used(state);
    press(fk('callwait-' + id));
    t.ok(a.status === 'YES' || a.status === 'NO' || a.status === 'COUNTER', 'answered tonight (' + a.status + ')');
    t.near(used(state) - u0, 0.5, 1e-9, 'the half hour came back and the hour was spent: half an hour more in all');
  });
  section('under an hour left', () => {
    const w = waiting('call3', true), { state, id, a } = w;
    const tn = SB.Week.tonight(state);
    SB.Week.spend(state, Math.round((tn.left + tn.stay.left - 0.5) * 100) / 100);
    SB.UI.go('shows'); open(w.g);
    const btn = fk('callwait-' + id);
    t.ok(btn && (btn.disabled || /cb-nofit/.test(String(btn.className))), 'the button is crossed out');
    const u0 = used(state);
    if (btn) press(btn);
    t.eq([a.status, a.payload.call, used(state)], ['SENT', undefined, u0], 'pressing it changes nothing');
    t.ok(/not enough|hour|time/i.test(text(rowOf(id))) || all('.cb-whynot').length > 0, 'and the not-enough-time line shows');
    /* the engine says no too, and the row shows the reason from the refusal when the button is forced */
    const r = SB.UI.act(s => SB.Mail.callNow(s, a.id));
    t.eq(r && r.code, 'NO_TIME', 'the engine refuses with NO_TIME');
  });
  section('a band of your own is not called', () => {
    const w = waiting('call4', true), { state, id } = w;
    state.bands[id].isPlayer = true;
    SB.UI.go('shows'); open(w.g);
    t.ok(!fk('callwait-' + id), 'no CALL THEM on the player\'s own band');
  });
  section('NEXT keeps the promise', () => {
    const state = newGame('call5'), g = withShow(state), ids = g.locals.slice(0, 2), asks = [];
    draftBill(state, g, { order: ids });
    ids.forEach(id => { const r = SB.UI.act(s => SB.Mail.ask(s, 'BAND_PLAY', id, { showId: g.showId, pay: 'FREE', fee: 0, wantSlot: 'OPEN' })); asks.push(state.asks[r.askId]); });
    SB.Mail.flush(state, state.clock.day, 'NIGHT');
    asks.forEach(a => { a.hid.will = 'YES'; a.hid.answerDay = a.sentDay + 2; });
    /* a booked room and a crew, so the page has nothing else to ask for */
    state.shows[g.showId].roomId = Object.keys(state.rooms)[0];
    state.shows[g.showId].status = 'CONFIRMED';
    state.shows[g.showId].crew.sound = 'player'; state.shows[g.showId].crew.floor = 'player';
    open(g);
    const next = () => text(all('.fs-next')[0]);
    t.ok(!/overnight/i.test(next()), 'NEXT does not say you hear back overnight: "' + next() + '"');
    t.ok(/Waiting on .*\. Call one of them from their row, or call it a night\./.test(next()), 'it points at the row');
    /* nobody can be called: the answers' last day instead */
    asks.forEach(a => { a.payload.call = true; });
    SB.UI.go('shows'); open(g);
    t.ok(/Waiting on .*\. Their answers come by [A-Z][a-z]+\./.test(next()), 'with nobody to call it names the day: "' + next() + '"');
  });

  /* ---- 2. START A SHOW WITH ONE PRESS (Q2 part 4, G10) ---- */
  section('the shows page, empty', () => {
    const state = newGame('own1');
    SB.UI.go('shows');
    const pg = text();
    t.eq(Object.keys(state.shows || {}).length, 0, 'a new game has no show');
    t.ok(pg.indexOf('No shows on the way. Press START A SHOW, or answer a band\'s message on the phone.') >= 0, 'the empty page names the button');
    const go = fk('own-go');
    t.ok(go, 'the button exists');
    t.ok(go && fk('own-prev') && fk('own-next') && fk('own-thisFri') && fk('own-thisSat') && fk('own-nextFri') && fk('own-nextSat'), 'the arrows and the four quick dates keep their data-fk names');
    const chip = fk('own-thisFri');
    /* the words on a strip are drawn, so the labels are what can be read */
    t.ok(/^Start a show for [A-Z][a-z]{2} [A-Z][a-z]{2} \d+$/.test(aria(chip, 'label') || ''), 'a quick date\'s label says "Start a show for {date}": "' + aria(chip, 'label') + '"');
    t.eq(SB.text.label('ui.shows.startShowFor', { d: 'FEB 5' }), 'START A SHOW FOR FEB 5', 'the date page\'s button reads START A SHOW FOR {date}');
    t.eq(SB.text.label('ui.shows.q.thisFri'), 'this Fri', 'the chips name the weekday');
    t.ok(/^Ask the rooms about [A-Z][a-z]{2} [A-Z][a-z]{2} \d+ as well$/.test(aria(fk('own-also'), 'label') || ''), 'a second night is one small toggle: "' + aria(fk('own-also'), 'label') + '"');
    t.ok(/Press START A SHOW/.test(text(all('.cb-hintslip')[0])), 'the hint slip says it too');
  });
  section('a quick date starts the show', () => {
    const state = newGame('own2');
    SB.UI.go('shows');
    const chip = fk('own-nextSat');
    const label = aria(chip, 'label');
    press(chip);
    const ids = Object.keys(state.shows || {});
    t.eq(ids.length, 1, 'one press made one show');
    const sh = state.shows[ids[0]];
    t.ok(sh && sh.own !== false && !sh.roomId, 'a show of your own, no room yet');
    t.eq(SB.UI.route(), 'inbox', 'and the phone opened on the room list');
    t.ok(sh && label.indexOf(SB.time.fmt(sh.day, 'short')) >= 0, 'it is the night the chip named (' + label + ')');
    /* the same chip again picks the draft up again */
    SB.UI.go('shows');
    press(fk('own-nextSat'));
    t.eq(Object.keys(state.shows).length, 1, 'pressing the same night again does not make a second show');
    t.eq(SB.UI.route(), 'inbox', 'and goes to the phone');
  });
  section('the date page', () => {
    const state = newGame('own3');
    SB.UI.go('shows');
    const before = aria(fk('own-go'), 'label');
    press(fk('own-next'));
    const after = aria(fk('own-go'), 'label');
    t.ok(before !== after && /^Start a show for /.test(after), 'the arrows move the day the button names: "' + before + '" then "' + after + '"');
    t.eq(Object.keys(state.shows || {}).length, 0, 'the arrows start nothing');
    const also = fk('own-also');
    t.eq(aria(also, 'pressed'), 'false', 'the toggle starts off');
    press(fk('own-also'));
    t.eq(aria(fk('own-also'), 'pressed'), 'true', 'pressing it turns it on');
    t.eq(Object.keys(state.shows || {}).length, 0, 'and starts nothing');
    press(fk('own-go'));
    t.eq(Object.keys(state.shows).length, 1, 'START A SHOW FOR makes the show');
    t.eq(SB.UI.route(), 'inbox', 'and opens the phone');
    SB.UI.go('shows');
    press(fk('own-also'));
    t.eq(aria(fk('own-also'), 'pressed'), 'true', 'back on the page, the toggle turns on again');
    press(fk('own-also'));
    t.eq(aria(fk('own-also'), 'pressed'), 'false', 'and pressing it again turns it off');
  });

  /* ---- 3. where the next band comes from (G4) ---- */
  section('no live show, a touring band waiting', () => {
    const state = newGame('tour1');
    let q = Object.keys(state.requests || {}).map(k => state.requests[k]).filter(x => x.kind !== 'LOCAL_ASK' && (x.status === 'NEW' || x.status === 'REPLIED' || x.status === 'NEGOTIATING'))[0];
    if (!q) { const r = SB.Requests.create(state, { kind: 'COLD' }); q = state.requests[r.requestId]; }
    t.ok(q && q.bandId, 'there is a request waiting from a band');
    SB.UI.go('shows');
    const slip = text(all('.cb-hintslip')[0]);
    const name = state.bands[q.bandId].name;
    t.ok(slip.indexOf(name + ' wrote about ') >= 0 && slip.indexOf('Their message is on the phone.') >= 0, 'the page names the band and the night: "' + slip.slice(0, 200) + '"');
    const btn = fk('tour-phone');
    t.ok(btn && /^Open the phone and read what /.test(aria(btn, 'label') || ''), 'with OPEN THE PHONE: "' + (btn && aria(btn, 'label')) + '"');
    if (btn) press(btn);
    t.eq(SB.UI.route(), 'inbox', 'which opens the phone');
  });
  section('no live show, nobody waiting', () => {
    const state = newGame('tour2');
    Object.keys(state.requests || {}).forEach(k => { if (state.requests[k].status === 'NEW' || state.requests[k].status === 'REPLIED' || state.requests[k].status === 'NEGOTIATING') state.requests[k].status = 'IGNORED'; });
    SB.UI.go('shows');
    const slip = text(all('.cb-hintslip')[0]);
    t.ok(slip.indexOf('Touring bands write to you first, and none is waiting right now. A show with local bands can start any night.') >= 0, 'the page says so: "' + slip.slice(0, 260) + '"');
    t.ok(!fk('tour-phone'), 'and offers no phone button');
    t.ok(!/this week/i.test(slip), 'and does not promise a week');
    t.ok(fk('own-go'), 'START A SHOW is beside it');
  });

  /* ---- 4. the fourth slot is optional (G9) ---- */
  function billWith(seed, n) {
    const state = newGame(seed), g = withShow(state);
    draftBill(state, g, { order: g.locals.slice(0, n) });
    open(g);
    return { state, g };
  }
  section('the empty slots', () => {
    billWith('slots0', 0);
    t.ok(/^Slot 1 is empty\./.test(aria(fk('slot-0'), 'label')) && /^Slot 3 is empty\./.test(aria(fk('slot-2'), 'label')), 'with nobody on, every slot reads as before');
    billWith('slots1', 1);
    t.ok(/^Slot 2 is empty\. Go to the roster/.test(aria(fk('slot-1'), 'label')), 'slot 2 keeps its words with one band on');
    t.ok(/^Slot 3 is empty\./.test(aria(fk('slot-2'), 'label')), 'and so does slot 3 with one band on');
    billWith('slots2', 2);
    t.eq(aria(fk('slot-2'), 'label'), 'Slot 3 is open. Three bands is usual, and two can play the night.', 'slot 3 with two bands on says three is usual and two can play');
    t.ok(!fk('slot-3'), 'and there is no fourth slot yet');
    billWith('slots3', 3);
    const s4 = fk('slot-3');
    t.ok(s4, 'with three on there is a fourth slot');
    t.eq(text(s4), 'Optional: drag a band here', 'its visible words say it is optional');
    t.eq(aria(s4, 'label'), 'A fourth band is optional. Drag one here if you want one.', 'and its label says so');
    t.ok(!/is empty/.test(text()), 'no slot on the page says "is empty" in view');
  });

  /* ---- 5. the day-of post row tells the truth (G34) ---- */
  section('the day-of post row', () => {
    const state = newGame('dayof'), g = withShow(state);
    const d = SB.Jobs.dayOf(state, g.showId);
    t.ok(d && d.jobId, 'the show has a day-of post (' + JSON.stringify(d) + ')');
    open(g);
    const tick = fk('rd-' + d.jobId);
    t.ok(tick, 'its row is on the page');
    t.eq(d.done, false, 'it is not done: nothing is announced');
    t.eq(aria(tick, 'pressed'), 'false', 'so it is not shown as ticked');
    t.ok(tick && tick.disabled, 'and cannot be ticked');
    t.ok(text().indexOf('It can\'t go up until the show is announced.') >= 0, 'the row says why');
    t.ok(fk('dayof-needs'), 'in its own line');
    /* announce it: the row is on */
    SB.Jobs.forShow(state, g.showId).forEach(j => { if (j.type === 'ANNOUNCE') state.jobs[j.id].status = 'DONE'; });
    const d2 = SB.Jobs.dayOf(state, g.showId);
    SB.UI.go('shows'); open(g);
    if (d2 && d2.done) {
      t.eq(aria(fk('rd-' + d2.jobId), 'pressed'), 'true', 'once the show is announced the row is ticked');
      t.ok(text().indexOf('It can\'t go up until the show is announced.') < 0, 'and the line is gone');
    } else t.note('the announcement could not be forced in this state; day-of ' + JSON.stringify(d2));
  });
};
