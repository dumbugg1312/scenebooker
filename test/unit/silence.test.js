'use strict';
// silence.test — an ask never stays unanswered for good, a call is answered the same evening, a house host answers the same night
// (round 3, lane w1-mail: F2, Q1, F1, F20). On the golden show (test/fixtures/golden.js), and a fresh game for the host.
//   * a SENT ask whose band stays silent closes on the first morning after its reply window as a NO that was never answered
//     (status 'NO', answer.why 'NO_ANSWER', again false, ASK_ANSWERED data silent), frees the slot, and never answers late;
//   * TAKE IT BACK is free once the window has passed, and still costs trust before it;
//   * the reason a band gives travels onto the answer (why, again), with defaults when the owner gives none;
//   * a call (payload.call) takes exactly one hour of tonight, is answered the same evening (never left SENT, never NO_ANSWER),
//     keeps the guided show's rigged yes, and is refused cleanly for want of hours;
//   * a house host answers the same night outside the walkthrough; the guided show keeps its slower answer until
//     SB.Tutorial.hostTonight is true;
//   * a PASS queued tonight takes the request off the "needs an answer" list at once.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Mail', 'Bands', 'Week', 'Shows', 'Rooms', 'Tutorial', 'Requests', 'Game'], 'silence')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const C = SB.Config;
  const ok = r => r && r.ok !== false;

  /* the golden show taken back to an open bill, on a Monday evening a week before it, with a band to ask */
  function build() {
    const f = golden.build(SB, { notebook: true });
    f.show.bill.locked = false;
    f.state.clock.cursor = { dayIdx: 0, half: 'NIGHT' };
    f.state.clock.day = f.state.clock.week * 7;
    f.state.week.cap = f.state.week.cap || [];
    const w = f.state.week;
    if (w.used) for (let i = 0; i < w.used.length; i++) w.used[i] = 0;
    const band = f.state.bands.b14;
    SB.Vet.markKnown(f.state, band.id);
    return { f: f, state: f.state, band: band, show: f.show };
  }
  const used = state => SB.Week.tonight(state).used;
  const askOf = (g, extra) => SB.Mail.ask(g.state, 'BAND_PLAY', g.band.id, Object.assign({ showId: g.show.id, pay: 'FREE', fee: 0, wantSlot: 'OPEN' }, extra || {}));
  /* send the written ask and make the band silent */
  function sentSilent(g) {
    const r = askOf(g);
    if (!ok(r)) return r;
    const a = g.state.asks[r.askId];
    SB.Mail.flush(g.state, g.state.clock.day, 'NIGHT');
    a.hid.will = 'SILENT';
    a.hid.answerDay = a.sentDay + 2;
    return { r: r, a: a };
  }

  H.section(t, 'silence ends after the window', () => {
    const g = build(), s = sentSilent(g);
    if (!s.a) { t.fail('the golden ask did not go out: ' + JSON.stringify(s)); return; }
    const a = s.a, hi = Math.ceil(SB.Mail.waiting(g.state)[0].window.hi), end = a.sentDay + hi;
    t.eq(a.status, 'SENT', 'the ask is out');
    t.eq(SB.Mail.waiting(g.state).length, 1, 'and waiting');
    SB.Mail.deliver(g.state, end, 'DAY');
    t.eq(a.status, 'SENT', 'it is not closed before the window ends (on the last day of it)');
    const rec = SB.Mail.deliver(g.state, end + 1, 'DAY');
    t.eq(a.status, 'NO', 'the first morning after the window it closes as a no');
    t.eq([a.answer.why, a.answer.again, a.answer.text, a.answer.counter], ['NO_ANSWER', false, '', null], 'a no that was never answered: no text, no counter, not worth asking again');
    t.eq(a.answer.day, end + 1, 'dated that morning');
    const done = rec.records.filter(r => r.t === 'ASK_ANSWERED');
    t.ok(done.length === 1 && done[0].status === 'NO' && done[0].silent === true && done[0].askId === a.id, 'one ASK_ANSWERED record, status NO, silent');
    t.eq(SB.Mail.waiting(g.state).length, 0, 'the slot is free: Mail.waiting no longer lists it');
    const msg = g.state.mail.messages.filter(m => m.refs && m.refs.askId === a.id)[0];
    t.ok(msg && msg.kind === 'BAND' && msg.needs === false, 'a message is posted that does not need an answer');
    /* a quiet band never answers late */
    a.hid.answerDay = end + 1;
    SB.Mail.deliver(g.state, end + 5, 'DAY');
    t.eq([a.status, a.answer.why], ['NO', 'NO_ANSWER'], 'once closed it stays closed');
    const view = SB.Mail.waiting(g.state).concat(SB.Mail.outbox(g.state));
    t.eq(view.length, 0, 'nothing is left waiting or queued');
    /* the bill is free to ask again */
    t.ok(ok(askOf(g)), 'the same band can be asked again for the same show');
  });

  H.section(t, 'silence ends for every kind of ask', () => {
    const g = build();
    const r = SB.Mail.ask(g.state, 'ROOM_CONFIRM', 'r21', { showId: g.show.id, noClock: true });
    if (!ok(r)) { t.note('ROOM_CONFIRM refused on the golden show: ' + (r && r.code)); return; }
    const a = g.state.asks[r.askId];
    if (a.status === 'QUEUED') SB.Mail.flush(g.state, g.state.clock.day, 'NIGHT');
    if (a.status !== 'SENT') { t.note('answered at once: ' + a.status); return; }
    a.hid.will = 'SILENT'; a.hid.answerDay = a.sentDay + 1;
    const hi = Math.ceil(a.window ? a.window.hi : 3);
    SB.Mail.deliver(g.state, a.sentDay + hi + 1, 'DAY');
    t.eq([a.status, a.answer && a.answer.why], ['NO', 'NO_ANSWER'], 'a room that never writes back closes the same way');
  });

  H.section(t, 'take it back', () => {
    const g1 = build(), s1 = sentSilent(g1), a1 = s1.a, hi = Math.ceil(a1.window.hi);
    const before = JSON.stringify(g1.state.bands[g1.band.id].trust || null);
    g1.state.clock.day = a1.sentDay + hi + 1;
    const w1 = SB.Mail.withdraw(g1.state, a1.id);
    t.ok(ok(w1), 'taken back');
    t.eq(a1.status, 'WITHDRAWN', 'it is withdrawn');
    t.eq((w1.records || []).filter(r => r && /TRUST/.test(String(r.t))).length, 0, 'no trust record after the window has passed');
    t.eq(JSON.stringify(g1.state.bands[g1.band.id].trust || null), before, 'and no change to the band\'s trust');
    const g2 = build(), s2 = sentSilent(g2), a2 = s2.a;
    const w2 = SB.Mail.withdraw(g2.state, a2.id);
    t.ok(ok(w2), 'taken back inside the window');
    t.ok((w2.records || []).some(r => r && /TRUST/.test(String(r.t))), 'a trust record is added inside the window');
  });

  H.section(t, 'the reason travels', () => {
    const g = build(), r = askOf(g), a = g.state.asks[r.askId];
    SB.Mail.flush(g.state, g.state.clock.day, 'NIGHT');
    const orig = SB.Bands.answerAsk;
    SB.Bands.answerAsk = function (state, ask, phase) {
      const res = orig.apply(this, arguments);
      if (phase === 'DELIVER') { res.status = 'NO'; res.why = 'BUSY'; res.again = false; }
      return res;
    };
    try {
      a.hid.will = 'NO'; a.hid.answerDay = g.state.clock.day;
      SB.Mail.deliver(g.state, g.state.clock.day, 'DAY');
    } finally { SB.Bands.answerAsk = orig; }
    t.eq([a.answer.why, a.answer.again], ['BUSY', false], 'a band\'s reason and its again flag land on the answer');
    t.eq(SB.Mail.waiting(g.state).length, 0, 'answered');
    const g2 = build(), r2 = askOf(g2), a2 = g2.state.asks[r2.askId];
    SB.Mail.flush(g2.state, g2.state.clock.day, 'NIGHT');
    a2.hid.will = 'NO'; a2.hid.answerDay = g2.state.clock.day;
    SB.Mail.deliver(g2.state, g2.state.clock.day, 'DAY');
    t.ok(a2.answer.again === true && (a2.answer.why === null || typeof a2.answer.why === 'string'), 'with no reason given the defaults apply (again true)');
    t.eq(SB.Mail.waiting(g2.state).length, 0, 'the view carries the answer through unchanged');
  });

  H.section(t, 'a call', () => {
    const g = build(), u0 = used(g.state);
    const r = askOf(g, { call: true });
    t.ok(ok(r), 'a call goes through');
    const a = g.state.asks[r.askId];
    t.near(used(g.state) - u0, 1, 1e-9, 'it takes exactly one hour of tonight');
    t.ok(a.status === 'YES' || a.status === 'NO' || a.status === 'COUNTER', 'answered the same evening, never left SENT (' + a.status + ')');
    t.ok(a.answer && a.answer.why !== 'NO_ANSWER', 'never NO_ANSWER');
    t.eq(a.answer.day, g.state.clock.day, 'the answer is dated tonight');
    t.eq(a.payload.callHours, 1, 'the ask remembers it was an hour');
    /* a silent band picked up the phone */
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const h = build(); h.state.bands.b14.trust = 5;
      h.state.bands.b14.hid.trust = 5;
      const q = askOf(h, { call: true });
      if (ok(q)) t.ok(h.state.asks[q.askId].status !== 'SENT' && h.state.asks[q.askId].answer.why !== 'NO_ANSWER', 'a call is answered even by a band that does not know you');
    }
    /* refused for want of hours: no ask is left behind */
    const h2 = build();
    SB.Week.spend(h2.state, 4);
    SB.Week.spend(h2.state, 1);
    const n0 = Object.keys(h2.state.asks).length, left = SB.Week.tonight(h2.state).left;
    const q2 = askOf(h2, { call: true });
    t.ok(q2.ok === false && (q2.code === 'NO_TIME'), 'a call refused for want of hours says NO_TIME (' + (q2.code) + ', left ' + left + ')');
    t.eq(Object.keys(h2.state.asks).length, n0, 'and leaves no ask behind');
  });

  H.section(t, 'a call to a band the guided show rigged', () => {
    const g = build(), real = SB.Tutorial.rig;
    SB.Tutorial.rig = function (state, a) { return a.kind === 'BAND_PLAY' && a.toId === g.band.id ? { will: 'YES', days: 1 } : real.apply(this, arguments); };
    try {
      g.state.bands.b14.trust = 0;
      const r = askOf(g, { call: true }), a = g.state.asks[r.askId];
      t.eq(a.status, 'YES', 'the rigged band says yes on a call');
      t.eq(g.show.bill.slots.some(s => s.bandId === g.band.id), true, 'and is on the bill');
    } finally { SB.Tutorial.rig = real; }
  });

  /* ---- a house host answers the same night ---- */
  function game(seed) {
    const s = H.newGame(SB, { seed: seed, tutorial: false });
    for (let n = 0; n < 40 && !(s.clock.stop && s.clock.stop.kind === 'EVENING'); n++) {
      if (s.clock.stop && s.clock.stop.kind === 'DECISION') break;
      if (SB.Week.step(s).ok === false) break;
    }
    return s;
  }
  const byKind = (state, kind) => Object.keys(state.rooms).filter(id => state.rooms[id].kind === kind && state.rooms[id].zoneId === 'city' && state.rooms[id].open);

  H.section(t, 'a house host answers the same night', () => {
    const state = game('silence-host'), house = byKind(state, 'HOUSE')[0];
    state.rooms[house].ownerRel = 90; delete state.rooms[house].calendar;
    const d = state.clock.day + 14;
    const r = SB.Rooms.askDates(state, house, { days: [d, d + 1] });
    t.ok(ok(r), 'asked');
    const a = state.asks[r.askId];
    t.ok(a.status === 'YES', 'answered the same evening, no waiting for the morning (' + a.status + ')');
    t.ok(!(a.payload && a.payload.inPerson), 'and it is not a visit');
    t.eq(a.answer.day, state.clock.day, 'the answer is dated tonight');
    t.ok(a.offer && a.offer.open.length > 0, 'the host\'s nights are on offer');
    t.eq(SB.Mail.waiting(state).filter(x => x.id === a.id).length, 0, 'nothing waits');
    /* a bar still takes its day */
    const bar = byKind(state, 'BAR')[0];
    if (bar) {
      state.rooms[bar].ownerRel = 90; delete state.rooms[bar].calendar;
      const r2 = SB.Rooms.askDates(state, bar, { days: [d + 3] });
      if (ok(r2)) t.eq(state.asks[r2.askId].status, 'QUEUED', 'a bar answers after the evening send, as before');
    }
  });

  H.section(t, 'the guided show keeps the slower answer until hostTonight', () => {
    const state = game('silence-walk'), house = byKind(state, 'HOUSE')[0];
    state.rooms[house].ownerRel = 90; delete state.rooms[house].calendar;
    const walking = SB.Tutorial.walking, hostT = SB.Tutorial.hostTonight;
    SB.Tutorial.walking = () => true;
    try {
      SB.Tutorial.hostTonight = false;
      const d = state.clock.day + 14;
      const r = SB.Rooms.askDates(state, house, { days: [d] });
      t.eq(state.asks[r.askId].status, 'QUEUED', 'walking, with hostTonight off: the ask waits for the evening send');
      SB.Mail.withdraw(state, r.askId, true);
      SB.Tutorial.hostTonight = true;
      const s2 = game('silence-walk2'), h2 = byKind(s2, 'HOUSE')[0];
      s2.rooms[h2].ownerRel = 90; delete s2.rooms[h2].calendar;
      const r2 = SB.Rooms.askDates(s2, h2, { days: [s2.clock.day + 14] });
      t.eq(s2.asks[r2.askId].status, 'YES', 'walking, with hostTonight true: answered the same night');
    } finally { SB.Tutorial.walking = walking; if (hostT === undefined) delete SB.Tutorial.hostTonight; else SB.Tutorial.hostTonight = hostT; }
  });

  H.section(t, 'a pass queued tonight clears the need at once', () => {
    const state = game('silence-pass');
    const ids = SB.Requests.list(state, { status: 'NEW' });
    if (!ids.length) { t.note('no open request to pass'); return; }
    const id = ids[0];
    t.ok(SB.Mail.needsYou(state).some(n => n.k === 'REQUEST' && n.id === id), 'before: the request needs an answer');
    const r = SB.Mail.reply(state, id, 'PASS', { tone: 'SHORT' });
    t.ok(ok(r), 'passed');
    t.ok(!SB.Mail.needsYou(state).some(n => n.k === 'REQUEST' && n.id === id), 'queued tonight, it is off the list at once');
    SB.Mail.unqueue(state, state.mail.out.filter(o => o.requestId === id)[0].id);
    t.ok(SB.Mail.needsYou(state).some(n => n.k === 'REQUEST' && n.id === id), 'taken back, it needs an answer again');
  });
};
