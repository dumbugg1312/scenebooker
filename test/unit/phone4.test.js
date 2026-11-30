'use strict';
// phone4.test — round 4, the phone (js/ui/screens/inbox.js): what is left before FIND A ROOM, a room ask that says what it
// needs, a way out of a dead end, PASS that stays where you were, the phone opening on what needs you, an offer that says who
// to tell and by which day, and one number for "if nobody comes you owe".
//
// The phone is interface code, so it runs under the fake DOM that test/uismoke.js builds. That file is a script, not a module,
// so this test lifts its fake DOM (everything above "const results") into a child node process, loads the files of index.html
// in order as the game does, starts a game and mounts the inbox screen for each case. The child prints one line of JSON; the
// assertions are made here. One child, one game: the machine has little memory and the cases build on each other.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const H = require('../helpers.js');

/* ---- the cases, run inside the child (they see SB, the fake document and nothing else) ---- */
function cases(env) {
  var SB = env.SB, doc = env.doc, out = {}, roots = [];
  function S() { return SB.UI.game(); }
  function mount(params) {
    var root = doc.createElement('main'), hooks;
    doc.body.appendChild(root);
    hooks = SB.UI.screens.inbox.mount(root, Object.assign({}, params || {}));
    roots.push({ root: root, hooks: hooks });
    return root;
  }
  function done() { roots.forEach(function (r) { try { r.hooks.unmount(); } catch (e) { /* fine */ } r.root.remove(); }); roots = []; }
  function one(root, sel) { return root.querySelector(sel); }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : null; }
  function tabOf(root, key) { return one(root, '[data-fk="tab-' + key + '"]'); }
  function newReq(dates, known) {
    var s = S(), r = SB.Requests.create(s, { kind: 'COLD', day: s.clock.day, dates: dates }), q = SB.Requests.get(s, r.requestId);
    if (known) SB.Vet.markKnown(s, q.bandId);
    return q;
  }
  var s = S(), d0 = s.clock.day, q, b, root, f, fd, r, a, sh, t, st, own;

  /* 1. what is left before FIND A ROOM */
  q = newReq([d0 + 14, d0 + 15], false); b = s.bands[q.bandId];
  SB.Vet.status(s, b.id);
  root = mount({ requestId: q.id });
  f = tabOf(root, 'find-room');
  out.left3 = f ? { off: f.disabled, text: txt(f), tut: f.getAttribute('data-tut') } : null;
  out.gateNote = txt(one(root, '.fp-dock-why'));
  done();
  b.vet.LISTEN = d0;
  root = mount({ requestId: q.id });
  f = tabOf(root, 'find-room'); fd = tabOf(root, 'find-room-dates');
  out.left2 = f ? { off: f.disabled, text: txt(f) } : null;
  out.left2dates = fd ? { off: fd.disabled, text: txt(fd) } : null;
  done();
  b.vet.PAGE = d0; b.vet.AROUND = d0; b.vet.aroundDue = d0 + 1;
  root = mount({ requestId: q.id });
  f = tabOf(root, 'find-room');
  out.wait = f ? { off: f.disabled, text: txt(f) } : null;
  done();

  /* 2. a room ask with nothing ticked says why */
  s.rooms.r8.ownerRel = 90;
  q = newReq([d0 + 14, d0 + 15], true);
  root = mount({ requestId: q.id });
  tabOf(root, 'find-room').click();
  tabOf(root, 'cal-r8').click();
  out.ticks = root.querySelectorAll('.fp-cal-tick').length;
  for (var g = 5; g-- && root.querySelectorAll('.fp-cal-tick.is-on').length;) root.querySelectorAll('.fp-cal-tick.is-on')[0].click();
  f = tabOf(root, 'ask-r8');
  out.tick = { off: f ? f.disabled : null, why: txt(one(root, '.fp-ask-why')) };
  done();
  s.rooms.r8.calendar = {};
  s.rooms.r8.calendar[d0 + 14] = { state: 'CONFIRMED', holds: [{ by: 'b-other', state: 'CONFIRMED', since: 0, expires: null, showId: 'o-x' }] };
  s.rooms.r8.calendar[d0 + 15] = { state: 'CONFIRMED', holds: [{ by: 'b-other', state: 'CONFIRMED', since: 0, expires: null, showId: 'o-y' }] };
  root = mount({ requestId: q.id });
  tabOf(root, 'find-room').click();
  tabOf(root, 'cal-r8').click();
  f = tabOf(root, 'ask-r8');
  out.noNight = { off: f ? f.disabled : null, why: txt(one(root, '.fp-ask-why')) };
  done();

  /* 3. every night is inside the lead: one line, one press */
  q = newReq([d0 + 3, d0 + 4], true);
  root = mount({ requestId: q.id });
  tabOf(root, 'find-room').click();
  out.dead = { on: !!one(root, '.fp-dead'), text: txt(one(root, '.fp-dead')), rows: root.querySelectorAll('.fp-room').length, btn: txt(tabOf(root, 'tell-no')) };
  tabOf(root, 'tell-no').click();
  out.deadOut = (s.mail.out || []).filter(function (o) { return o.requestId === q.id; }).map(function (o) { return [o.kind, o.action, o.args && o.args.tone]; });
  out.deadAfter = { page: !!one(root, '.ph-page'), rooms: !!one(root, '.fp-rooms'), dock: txt(one(root, '.fp-dock-passed')) };
  done();
  own = SB.Shows.create(s, { own: true, day: d0 + 3, tags: [], benefitFor: null });
  root = mount({ rooms: own.showId });
  out.ownDead = { on: !!one(root, '.fp-dead'), btn: txt(tabOf(root, 'pick-night')), tell: !!tabOf(root, 'tell-no') };
  done();

  /* 4. PASS stays where you were */
  q = newReq([d0 + 14, d0 + 15], true);
  root = mount({ requestId: q.id });
  out.passBefore = { page: !!one(root, '.ph-page'), pass: !!tabOf(root, 'PASS') };
  tabOf(root, 'PASS').click();
  out.passAfter = { page: !!one(root, '.ph-page'), thread: !!one(root, '.ph-thread'), dock: txt(one(root, '.fp-dock-passed')), pass: !!tabOf(root, 'PASS'), find: !!tabOf(root, 'find-room'),
                    sent: (s.mail.out || []).filter(function (o) { return o.requestId === q.id && o.action === 'PASS'; }).map(function (o) { return o.args && o.args.tone; }) };
  done();

  /* 5. the phone opens on what needs you */
  root = mount({ rooms: own.showId });   // the same show as case 3 (too close): used below for a fresh one
  done();
  own = SB.Shows.create(s, { own: true, day: d0 + 20, tags: [], benefitFor: null });
  root = mount({ rooms: own.showId });
  out.needsRoom = { rooms: !!one(root, '.fp-rooms'), list: !!one(root, '.ph-convs') };
  done();
  q = newReq([d0 + 14, d0 + 15], true);
  s.rooms.r1.ownerRel = 90; delete s.rooms.r1.calendar;
  r = SB.Rooms.askDates(s, 'r1', { requestId: q.id });
  a = s.asks[r.askId];
  SB.Mail.flush(s, s.clock.day, 'NIGHT'); SB.Mail.deliver(s, a.hid.answerDay);
  sh = s.shows[r.showId];
  root = mount({ rooms: r.showId });
  out.waiting = { rooms: !!one(root, '.fp-rooms'), page: !!one(root, '.ph-page'), until: txt(one(root, '.fp-offer-until')), offer: txt(one(root, '.fp-offer')), contact: (s.people[s.rooms.r1.ownerId] || {}).first || null };
  done();
  t = SB.Rooms.take(s, 'r1', r.showId, a.offer.open[0]);
  sh = s.shows[r.showId];
  out.booked = { ok: t.ok, status: sh.status, roomId: sh.roomId };
  root = mount({ rooms: r.showId });
  out.bookedOpen = { rooms: !!one(root, '.fp-rooms'), list: !!one(root, '.ph-convs') };
  done();
  root = mount({ view: 'rooms', showId: r.showId });
  out.bookedOpen2 = { rooms: !!one(root, '.fp-rooms') };
  done();

  /* 6. one number for what you owe if nobody comes */
  root = mount({ requestId: q.id });
  st = one(root, '.ph-stamps');
  out.stamp = st ? { total: st.getAttribute('data-total'), label: st.getAttribute('aria-label'), parts: txt(one(root, '.ph-owed-parts')) } : null;
  out.owe = SB.Forecast.owe(s, r.showId);
  done();
  return out;
}

/* ---- the child process ---- */
function program() {
  const src = fs.readFileSync(path.join(H.ROOT, 'test/uismoke.js'), 'utf8'), cut = src.indexOf('const results = [];');
  if (cut < 0) return null;
  const pre = src.slice(0, cut).replace("const ROOT = path.join(__dirname, '..');", 'const ROOT = ' + JSON.stringify(H.ROOT) + ';');
  return pre + `
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
installGlobals(); buildBody(html);
(function () {
  const list = []; const re = /<script\\b[^>]*\\bsrc\\s*=\\s*["']([^"']+)["']/gi; let m;
  while ((m = re.exec(html))) list.push(m[1].replace(/^\\.\\//, '').split('?')[0]);
  for (const rel of list) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    vm.runInThisContext(fs.readFileSync(abs, 'utf8'), { filename: rel });
    if (rel === 'js/core/sb.js' && globalThis.SB && globalThis.SB.log) globalThis.SB.log.echo = false;
  }
})();
vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'js/cities/packs/pensacola.js'), 'utf8'), { filename: 'pensacola.js' });
const SB = globalThis.SB; SB.log.echo = false;
fakeDocument.readyState = 'interactive'; fakeDocument.dispatchEvent(new FakeEvent('DOMContentLoaded'));
SB.Cities.load('pensacola', function (err) { if (err) throw err; });
const state = SB.Game.newGame({ seed: 'phone4-a', citySlug: 'pensacola', bookingName: 'Carport Weather Collective', mark: { v: 1, seed: 'p4' },
                                settings: { bills: true, fog: 'NORMAL', windows: 'NORMAL' }, tune: null, tutorial: false });
SB.UI.start(state);
const out = (${cases.toString()})({ SB: SB, doc: fakeDocument });
console.log('@@RESULT@@' + JSON.stringify(out));
process.exit(0);
`;
}

module.exports = function (t) {
  const prog = program();
  if (!prog) { t.note('skipped: test/uismoke.js has no "const results" marker to cut the fake DOM at'); return; }
  /* a script on disk, not stdin: the game's files declare their globals with var, which a stdin script does not share */
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phone4-')), file = path.join(dir, 'run.js');
  fs.writeFileSync(file, prog);
  const run = cp.spawnSync(process.execPath, [file], { cwd: H.ROOT, encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024 });
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* fine */ }
  const m = /@@RESULT@@(.*)/.exec(run.stdout || '');
  if (!m) { t.fail('the phone could not be mounted under the fake DOM: ' + String(run.stderr || run.stdout || run.error || '').split('\n').filter(l => !/^\s+at /.test(l)).slice(0, 8).join(' | ')); return; }
  const o = JSON.parse(m[1]);

  H.section(t, 'what is left before FIND A ROOM', () => {
    t.ok(o.left3 && o.left3.off, 'at the start FIND A ROOM is on the thread, greyed');
    t.ok(/3 left: listen, look at their page, ask around/.test(o.left3 && o.left3.text), 'it names all three checks in order: ' + (o.left3 && o.left3.text));
    t.eq(o.left3 && o.left3.tut, null, 'a greyed tab carries no tape hook');
    t.eq(o.gateNote, null, 'the gate\'s generic "not checked yet" note does not say it twice');
    t.ok(o.left2 && o.left2.off && /2 left: look at their page, ask around/.test(o.left2.text), 'one check done: "2 left" and the two names: ' + (o.left2 && o.left2.text));
    t.ok(o.left2dates && o.left2dates.off && /2 left/.test(o.left2dates.text), 'the date page has the same greyed button and line');
    t.ok(o.wait && o.wait.off && /Waiting on what you asked around\. It comes in the morning\./.test(o.wait.text), 'all three started, the answer pending: the morning line: ' + (o.wait && o.wait.text));
  });

  H.section(t, 'a room ask that cannot be pressed says why', () => {
    t.ok(o.ticks > 0, 'the bar\'s calendar offers its open nights to tick');
    t.ok(o.tick.off, 'with every night unticked the ask is greyed');
    t.eq(o.tick.why, 'Tick a night first.', 'and says what to do');
    t.ok(o.noNight.off, 'with no night of theirs open the ask is greyed');
    t.eq(o.noNight.why, 'None of those nights are open here. Try another room.', 'and says to try another room');
  });

  H.section(t, 'every night too close: one line and one press', () => {
    t.ok(o.dead.on && o.dead.rows === 0, 'the room list gives way to the line');
    t.ok(/Those nights are too close now\. A show needs at least \d+ days to come together\./.test(o.dead.text), 'one true line: ' + o.dead.text);
    t.eq(o.dead.btn, 'TELL THEM IT WON\'T WORK', 'a band\'s request gets TELL THEM IT WON\'T WORK');
    t.eq(o.deadOut, [['REPLY', 'PASS', 'SHORT']], 'pressing it queues the same short no PASS sends');
    t.ok(o.deadAfter.page && !o.deadAfter.rooms, 'and shows the band\'s page again');
    t.eq(o.deadAfter.dock, 'You said no. It goes out tonight.', 'with the no said at the top of the dock');
    t.ok(o.ownDead.on && o.ownDead.btn === 'PICK ANOTHER NIGHT' && !o.ownDead.tell, 'a show of your own gets PICK ANOTHER NIGHT instead');
  });

  H.section(t, 'PASS stays where you were', () => {
    t.ok(o.passBefore.page && o.passBefore.pass, 'the band\'s page has PASS');
    t.ok(o.passAfter.page && !o.passAfter.thread, 'after PASS the page is still the page, not the chat');
    t.eq(o.passAfter.dock, 'You said no. It goes out tonight.', 'the no is stamped at the top of the dock');
    t.ok(!o.passAfter.pass && !o.passAfter.find, 'in place of PASS, and nothing else is offered for a band you said no to');
    t.eq(o.passAfter.sent, ['SHORT'], 'one short no was queued');
  });

  H.section(t, 'the phone opens on what needs you', () => {
    t.ok(o.needsRoom.rooms && !o.needsRoom.list, 'a show with no room opens the room list');
    t.ok(!o.waiting.rooms && o.waiting.page, 'a show with a room\'s answer waiting opens the band\'s page, not the room list');
    t.eq(o.booked.status, 'CONFIRMED', 'taking the night books it');
    t.ok(!o.bookedOpen.rooms && o.bookedOpen.list, 'a booked show opens the message list, not the room list');
    t.ok(!o.bookedOpen2.rooms, 'also when the notebook asks for the room list by name');
  });

  H.section(t, 'the offer says who to tell and by which day', () => {
    t.ok(/^Tell .+ by (Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\.$/.test(o.waiting.until), 'reads "Tell {name} by {weekday}.": ' + o.waiting.until);
    t.ok(o.waiting.contact && o.waiting.until.indexOf(o.waiting.contact) >= 0, 'with the room\'s contact in it');
    t.ok(!/answer by/i.test(o.waiting.offer), 'and the card never says "Answer by"');
  });

  H.section(t, 'one number for what you owe if nobody comes', () => {
    t.ok(o.stamp, 'the band\'s page prints the stamp once the show has a room');
    if (!o.stamp) return;
    t.eq(Number(o.stamp.total), o.owe.promised, 'its number is Forecast.owe\'s promised, the notebook\'s "You owe"');
    t.ok(o.owe.promised > 0, 'and it is not zero');
    t.ok(/^if nobody comes you owe \$/.test(o.stamp.label), 'its top line says "if nobody comes you owe": ' + o.stamp.label);
    const parts = o.owe.parts.filter(p => p.promised).map(p => p.amount);
    t.ok(parts.every(n => o.stamp.parts.indexOf('$' + n) >= 0), 'the line under it prints what it is made of: ' + o.stamp.parts);
  });
};
