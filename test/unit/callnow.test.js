'use strict';
// callnow.test — round 4 (Q1, G1): CALL THEM on a band whose text is still out.
//   * SB.Mail.callNow(state, askId) charges one hour and answers the same evening: a SENT ask keeps the band's mind (a yes is
//     a yes), a band that was going to stay silent picks up and gives a real answer, a written ask gets its half hour back;
//   * it refuses cleanly (OVER, INVALID, ALREADY, BURNT_OUT, NO_TIME) and changes nothing on a refusal;
//   * the guided show's rigged yes holds on a call;
//   * askView (Mail.waiting / Mail.outbox) carries dueDay and canCall for the screens.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Mail', 'Bands', 'Week', 'Shows', 'Rooms', 'Tutorial', 'Requests', 'Game'], 'callnow')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const ok = r => r && r.ok !== false;

  /* the golden show taken back to an open bill, on a Monday evening a week before it, with a band to ask (as silence.test) */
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
  /* a text that went out, with the band's mind made up as `will` */
  function sentWith(g, will) {
    const r = askOf(g);
    if (!ok(r)) return null;
    const a = g.state.asks[r.askId];
    SB.Mail.flush(g.state, g.state.clock.day, 'NIGHT');
    a.hid.will = will;
    a.hid.answerDay = a.sentDay + 2;
    return a;
  }

  H.section(t, 'a text that is out, answered by a call', () => {
    const g = build(), a = sentWith(g, 'YES');
    if (!a) { t.fail('the golden ask did not go out'); return; }
    t.eq(a.status, 'SENT', 'the text is out');
    const u0 = used(g.state), left0 = SB.Week.tonight(g.state).left;
    const r = SB.Mail.callNow(g.state, a.id);
    t.ok(ok(r) && r.askId === a.id && Array.isArray(r.records), 'callNow goes through: { askId, records }');
    t.eq(a.status, 'YES', 'a band that had decided yes says yes');
    t.eq(a.answer.day, g.state.clock.day, 'the answer is dated tonight');
    t.near(used(g.state) - u0, 1, 1e-9, 'the evening has one hour less');
    t.near(left0 - SB.Week.tonight(g.state).left, 1, 1e-9, 'the clock says so');
    t.eq(a.payload.callHours, 1, 'the ask remembers it was a call of an hour');
    t.ok(a.payload.call === true && a.payload.inPerson === true, 'and marks it a call, in person');
    t.eq(g.show.bill.slots.some(s => s.bandId === g.band.id), true, 'the yes put them on the bill');
    t.eq(SB.Mail.waiting(g.state).length, 0, 'nothing is left waiting');
    t.ok(SB.Mail.inbox(g.state).some(m => m.refs && m.refs.askId === a.id) || g.state.mail.messages.some(m => m.refs && m.refs.askId === a.id), 'the answer is in the band\'s own voice on the phone');
  });

  H.section(t, 'a band that was going to stay quiet picks up', () => {
    const seen = {};
    for (let i = 0; i < 24; i++) {
      const g = build();
      for (let k = 0; k < i; k++) SB.rng.stream(g.state, 'callnow' + k).next && SB.rng.stream(g.state, 'callnow' + k).next();
      g.state.bands.b14.hid.trust = i % 2 ? 5 : 0;
      const a = sentWith(g, 'SILENT');
      if (!a) continue;
      const r = SB.Mail.callNow(g.state, a.id);
      t.ok(ok(r), 'the call goes through (' + i + ')');
      seen[a.status] = true;
      t.ok(a.status === 'YES' || a.status === 'NO' || a.status === 'COUNTER', 'never left SENT or SILENT (' + a.status + ')');
      t.ok(!a.answer || a.answer.why !== 'NO_ANSWER', 'never NO_ANSWER');
      t.eq(a.hid.will === 'SILENT', false, 'the will is no longer silent');
    }
    t.note('answers seen: ' + Object.keys(seen).join(', '));
  });

  H.section(t, 'a written ask is swapped for the call', () => {
    const g = build(), u0 = used(g.state);
    const r = askOf(g), a = g.state.asks[r.askId];
    t.eq(a.status, 'QUEUED', 'the text is written, not sent');
    t.near(used(g.state) - u0, 0.5, 1e-9, 'it took a half hour');
    const v = SB.Mail.outbox(g.state).filter(x => x.id === a.id)[0];
    t.ok(v && v.canCall === true && v.dueDay === null, 'a written ask can be called and has no due day yet');
    const c = SB.Mail.callNow(g.state, a.id);
    t.ok(ok(c), 'callNow on a written ask goes through');
    t.near(used(g.state) - u0, 1, 1e-9, 'the half hour came back and the hour was charged: one hour in all');
    t.ok(a.status === 'YES' || a.status === 'NO' || a.status === 'COUNTER', 'answered tonight (' + a.status + ')');
    t.eq(SB.Mail.outbox(g.state).filter(x => x.id === a.id).length, 0, 'it is not in the outbox');
    SB.Mail.flush(g.state, g.state.clock.day, 'NIGHT');
    t.near(used(g.state) - u0, 1, 1e-9, 'and the evening send does not send it again');
  });

  H.section(t, 'a written ask has its half hour to spend on the call', () => {
    const g = build(), r = askOf(g), a = g.state.asks[r.askId];
    const tn = SB.Week.tonight(g.state);
    SB.Week.spend(g.state, Math.round((tn.left + tn.stay.left - 0.5) * 100) / 100);   // half an hour is left besides the written ask's own
    const c = SB.Mail.callNow(g.state, a.id);
    t.ok(ok(c), 'the hour fits because the written ask gives its half hour back (' + (c && c.code) + ')');
    t.ok(a.status === 'YES' || a.status === 'NO' || a.status === 'COUNTER', 'and it is answered tonight (' + a.status + ')');
    const h = build(), q = askOf(h), b = h.state.asks[q.askId];
    const tm = SB.Week.tonight(h.state);
    SB.Week.spend(h.state, Math.round((tm.left + tm.stay.left - 0.1) * 100) / 100);
    const u0 = used(h.state), rr = SB.Mail.callNow(h.state, b.id);
    t.ok(rr.ok === false && rr.code === 'NO_TIME', 'with too little even then it says NO_TIME (' + rr.code + ')');
    t.eq([b.status, b.payload.call, used(h.state)], ['QUEUED', undefined, u0], 'and the written ask and the clock are untouched');
  });

  H.section(t, 'refusals change nothing', () => {
    const g = build(), a = sentWith(g, 'YES');
    const tn = SB.Week.tonight(g.state);
    SB.Week.spend(g.state, Math.round((tn.left + tn.stay.left - 0.5) * 100) / 100);   // half an hour is all that is left, staying up included
    const u0 = used(g.state), left = SB.Week.tonight(g.state).left;
    const r = SB.Mail.callNow(g.state, a.id);
    t.ok(r.ok === false && r.code === 'NO_TIME', 'under an hour left it says NO_TIME (' + r.code + ', left ' + left + ')');
    t.ok(typeof r.why === 'string' && r.why.length > 0 || typeof r.text === 'string', 'with the usual why');
    t.eq([a.status, a.payload.call, a.payload.callHours], ['SENT', undefined, undefined], 'the ask is untouched');
    t.near(used(g.state), u0, 1e-9, 'and so is the clock');
    t.eq(a.hid.will, 'YES', 'and its will');

    const h = build(), b = sentWith(h, 'YES');
    h.state.player.burnoutUntil = h.state.clock.day + 2;
    const v0 = used(h.state), rb = SB.Mail.callNow(h.state, b.id);
    t.ok(rb.ok === false && rb.code === 'BURNT_OUT', 'burnt out says BURNT_OUT');
    t.eq([b.status, used(h.state)], ['SENT', v0], 'and changes nothing');

    const k = build(), c = sentWith(k, 'YES');
    c.payload.call = true;
    const rc = SB.Mail.callNow(k.state, c.id);
    t.ok(rc.ok === false && rc.code === 'ALREADY', 'a second call on an ask still open says ALREADY (' + rc.code + ')');
    c.payload.call = false;
    t.ok(ok(SB.Mail.callNow(k.state, c.id)), 'one call for each ask: the first goes through');
    const rd = SB.Mail.callNow(k.state, c.id);
    t.ok(rd.ok === false && rd.code === 'INVALID', 'on an answered ask it says INVALID (' + rd.code + ')');
    const re = SB.Mail.callNow(k.state, 'nope');
    t.ok(re.ok === false && re.code === 'INVALID', 'on no ask at all it says INVALID');

    const w = build(), wa = sentWith(w, 'YES');
    w.state.clock.phase = 'OVER';
    const ro = SB.Mail.callNow(w.state, wa.id);
    t.ok(ro.ok === false && ro.code === 'OVER', 'when the game is over it says OVER');
  });

  H.section(t, 'a call to a band the guided show rigged', () => {
    const g = build(), real = SB.Tutorial.rig;
    SB.Tutorial.rig = function (state, a) { return a.kind === 'BAND_PLAY' && a.toId === g.band.id ? { will: 'YES', days: 1 } : real.apply(this, arguments); };
    try {
      const a = sentWith(g, 'SILENT');
      a.hid.will = 'SILENT';
      const r = SB.Mail.callNow(g.state, a.id);
      t.ok(ok(r), 'the call goes through');
      t.eq(a.status, 'YES', 'the rigged band says yes on a call, even from silence');
      t.eq(g.show.bill.slots.some(s => s.bandId === g.band.id), true, 'and is on the bill');
    } finally { SB.Tutorial.rig = real; }
  });

  H.section(t, 'the row knows its last day and whether it can be called', () => {
    const g = build(), a = sentWith(g, 'YES');
    const row = SB.Mail.waiting(g.state).filter(x => x.id === a.id)[0];
    t.ok(!!row, 'the row is on the waiting list');
    t.eq(row.dueDay, a.sentDay + Math.ceil(row.window.hi), 'dueDay is the day it went out plus the long end of the window');
    t.eq(row.canCall, true, 'a sent text to another band can be called');
    a.payload.call = true;
    t.eq(SB.Mail.waiting(g.state)[0].canCall, false, 'not once it is a call');
    a.payload.call = false;
    g.state.bands.b14.isPlayer = true;
    t.eq(SB.Mail.waiting(g.state)[0].canCall, false, 'and never to the player\'s own band');
  });
};
